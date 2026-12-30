import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/mailer";
import { escapeHtml } from "@/lib/sanitize";

const MFA_COOKIE_NAME = "ags_mfa_challenge";
const MAX_ATTEMPTS = 5;

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin_mfa:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait and try again." },
      { status: 429 }
    );
  }

  try {
    const cookieStore = await cookies();
    const challengeId = cookieStore.get(MFA_COOKIE_NAME)?.value;
    if (!challengeId) {
      return NextResponse.json(
        { error: "Verification session expired. Please sign in again." },
        { status: 401 }
      );
    }

    const challenge = await prisma.adminMfaChallenge.findUnique({
      where: { id: challengeId },
    });

    if (!challenge || challenge.usedAt || challenge.expiresAt < new Date()) {
      cookieStore.delete(MFA_COOKIE_NAME);
      return NextResponse.json(
        { error: "Verification code expired. Please sign in again." },
        { status: 401 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { id: challenge.userId },
    });
    if (!user || !user.isActive) {
      cookieStore.delete(MFA_COOKIE_NAME);
      return NextResponse.json(
        { error: "Account is no longer active." },
        { status: 403 }
      );
    }

    const body = await req.json();

    // Handle Resend Code
    if (body?.action === "RESEND") {
      const code = String(crypto.randomInt(100000, 1000000));
      const codeHash = crypto.createHash("sha256").update(code).digest("hex");
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.adminMfaChallenge.update({
        where: { id: challenge.id },
        data: { codeHash, attempts: 0, expiresAt },
      });

      await sendEmail({
        to: user.email,
        subject: `${code} is your new Aduragbemeee verification code`,
        category: "TRANSACTIONAL",
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F3EEE3; padding:32px; color:#061C1C;">
            <div style="max-width:520px; margin:0 auto; background:#ffffff; border:1px solid rgba(6,28,28,0.12); padding:32px;">
              <p style="font-size:11px; letter-spacing:0.22em; text-transform:uppercase; color:#F26B0F; margin:0 0 10px;">Aduragbemeee · 2-Step Verification</p>
              <h2 style="margin:0 0 12px; font-weight:600; font-size:22px;">New Verification Code</h2>
              <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#3D5554;">
                Hello ${escapeHtml(user.name)}, here is your fresh 6-digit verification code. It expires in 10 minutes.
              </p>
              <div style="background:#061C1C; color:#F6EE8F; text-align:center; padding:18px; font-size:32px; font-weight:700; letter-spacing:0.35em; border-radius:8px;">
                ${code}
              </div>
            </div>
          </div>
        `,
      });

      return NextResponse.json({ ok: true, resent: true });
    }

    if (challenge.attempts >= MAX_ATTEMPTS) {
      cookieStore.delete(MFA_COOKIE_NAME);
      return NextResponse.json(
        { error: "Too many incorrect codes. Please sign in again." },
        { status: 401 }
      );
    }

    const submittedCode = String(body.code || "").replace(/\D/g, "");
    if (submittedCode.length !== 6) {
      return NextResponse.json(
        { error: "Please enter the 6-digit verification code." },
        { status: 400 }
      );
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(submittedCode)
      .digest("hex");

    const expectedBuf = Buffer.from(challenge.codeHash, "hex");
    const actualBuf = Buffer.from(submittedHash, "hex");
    const match =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!match) {
      const updated = await prisma.adminMfaChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      const remaining = Math.max(0, MAX_ATTEMPTS - updated.attempts);
      return NextResponse.json(
        {
          error:
            remaining > 0
              ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
              : "Too many incorrect codes. Please sign in again.",
        },
        { status: 401 }
      );
    }

    // Verified! Mark challenge used, update lastLoginAt, issue real session JWT
    await prisma.$transaction([
      prisma.adminMfaChallenge.update({
        where: { id: challenge.id },
        data: { usedAt: new Date() },
      }),
      prisma.adminUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    const role =
      user.role === "ARTIST_MANAGER" ? "ARTIST_MANAGER" : "AGENCY_ADMIN";
    const session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
      tokenVersion: user.tokenVersion,
    } as const;

    const token = await signAdminSession(session);
    await setAdminSessionCookie(token);
    cookieStore.delete(MFA_COOKIE_NAME);

    await logAudit(
      session,
      "LOGIN_MFA_VERIFIED",
      "AdminUser",
      "Signed in with 2-Step Verification (MFA)",
      user.id
    );

    return NextResponse.json({
      ok: true,
      user: { email: user.email, name: user.name, role },
    });
  } catch (err) {
    console.error("MFA verification error:", err);
    return NextResponse.json(
      { error: "Verification failed. Please try again." },
      { status: 500 }
    );
  }
}
