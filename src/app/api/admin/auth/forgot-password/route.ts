import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/mailer";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for that email, a password reset link has been sent.";

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  const rateLimit = checkRateLimit(
    `admin-forgot-password:${clientIp}`,
    5,
    15 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please try again in ${rateLimit.retryAfterSec} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSec) },
      }
    );
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message || "Please enter a valid email address.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.adminUser.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, isActive: true },
    });

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.adminInviteToken.create({
        data: {
          email: user.email,
          tokenHash,
          type: "PASSWORD_RESET",
          expiresAt,
        },
      });

      const resetUrl = `${getBaseUrl()}/admin/setup-password?token=${rawToken}`;

      try {
        await sendEmail({
          to: user.email,
          subject: "Reset Your Aduragbemeee Team Portal Password",
          category: "TRANSACTIONAL",
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F3EEE3; padding:32px; color:#061C1C;">
              <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid rgba(6,28,28,0.12); padding:28px;">
                <p style="font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#F26B0F; margin:0 0 8px;">Aduragbemeee · Team Portal</p>
                <h2 style="margin:0 0 14px; font-weight:600;">Password Reset Request</h2>
                <p style="margin:0 0 16px; font-size:14px; line-height:1.6;">
                  Hello ${user.name}, we received a request to reset your management portal password. Use the secure link below within the next <strong>1 hour</strong> to set a new password:
                </p>
                <div style="margin:0 0 20px;">
                  <a href="${resetUrl}" style="display:inline-block; background:#F26B0F; color:#061C1C; text-decoration:none; font-size:12px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; padding:12px 22px; border-radius:4px;">
                    Reset Password
                  </a>
                </div>
                <p style="margin:0 0 14px; font-size:12px; color:#3D5554; word-break:break-all;">
                  Or copy and paste this link into your browser:<br />
                  <a href="${resetUrl}" style="color:#061C1C;">${resetUrl}</a>
                </p>
                <p style="margin:0; font-size:12px; color:#3D5554;">
                  If you did not request this reset, you can safely ignore this email. Powered by 0906 Technologies.
                </p>
              </div>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Failed to send password reset email:", emailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (err) {
    console.error("Failed to process forgot-password request:", err);
    return NextResponse.json(
      { error: "Unable to process request. Please try again." },
      { status: 500 }
    );
  }
}
