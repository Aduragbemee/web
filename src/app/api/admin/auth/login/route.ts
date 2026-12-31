import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/mailer";
import { escapeHtml } from "@/lib/sanitize";

const MFA_COOKIE_NAME = "ags_mfa_challenge";

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin_login:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "This account has been suspended. Please contact your administrator." },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Generate cryptographically secure 6-digit MFA code
    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = crypto.createHash("sha256").update(code).digest("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate any prior pending challenges for this user
    await prisma.adminMfaChallenge.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const challenge = await prisma.adminMfaChallenge.create({
      data: {
        userId: user.id,
        codeHash,
        expiresAt,
      },
    });

    // Email the 6-digit code (routes to Mailpit in dev, Resend in prod)
    await sendEmail({
      to: user.email,
      subject: `${code} is your Aduragbemeee verification code`,
      category: "TRANSACTIONAL",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F3EEE3; padding:32px; color:#061C1C;">
          <div style="max-width:520px; margin:0 auto; background:#ffffff; border:1px solid rgba(6,28,28,0.12); padding:32px;">
            <p style="font-size:11px; letter-spacing:0.22em; text-transform:uppercase; color:#F26B0F; margin:0 0 10px;">Aduragbemeee · 2-Step Verification</p>
            <h2 style="margin:0 0 12px; font-weight:600; font-size:22px;">Verify Your Sign-In</h2>
            <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#3D5554;">
              Hello ${escapeHtml(user.name)}, enter the 6-digit code below to finish signing in to your management portal. This code expires in 10 minutes.
            </p>
            <div style="background:#061C1C; color:#F6EE8F; text-align:center; padding:18px; font-size:32px; font-weight:700; letter-spacing:0.35em; border-radius:8px; margin:0 0 20px;">
              ${code}
            </div>
            <p style="margin:0; font-size:12px; color:#526766;">
              If you did not try to sign in, you can safely ignore this email and consider updating your password.
            </p>
          </div>
        </div>
      `,
    });

    const cookieStore = await cookies();
    cookieStore.set(MFA_COOKIE_NAME, challenge.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 10 * 60, // 10 minutes
    });

    return NextResponse.json({
      mfaRequired: true,
      maskedEmail: maskEmail(user.email),
    });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Sign-in failed. Please try again." },
      { status: 500 }
    );
  }
}
