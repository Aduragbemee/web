import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/mailer";
import { sanitizeText, escapeHtml } from "@/lib/sanitize";

const requestSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  requestedRole: z.enum(["ARTIST_MANAGER", "AGENCY_ADMIN"]).default("ARTIST_MANAGER"),
  note: z.string().trim().max(500).optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin_access_req:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Please check your details.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const fullName = sanitizeText(parsed.data.fullName, 120);
    const email = sanitizeText(parsed.data.email, 160);
    const requestedRole = parsed.data.requestedRole;
    const note = sanitizeText(parsed.data.note || "", 500);
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, isActive: true },
    });

    if (existing) {
      return NextResponse.json({
        ok: true,
        message:
          "If this email is eligible, 0906 Technologies has received your request and will reach out shortly.",
      });
    }

    const existingPending = await prisma.adminAccessRequest.findFirst({
      where: { email: normalizedEmail, status: "PENDING" },
      select: { id: true },
    });

    if (!existingPending) {
      await prisma.adminAccessRequest.create({
        data: {
          fullName,
          email: normalizedEmail,
          requestedRole,
          note: note || null,
          status: "PENDING",
        },
      });
    }

    const roleLabel =
      requestedRole === "AGENCY_ADMIN"
        ? "0906 Technologies Team"
        : "Aduragbemeee Artist Team";

    await prisma.auditLog.create({
      data: {
        actorEmail: normalizedEmail,
        actorRole: "ACCESS_REQUEST",
        action: "REQUEST_ADMIN_ACCESS",
        entityType: "AdminUser",
        summary: `Access request from ${fullName} (${normalizedEmail}) for ${roleLabel}${note ? ` — "${note}"` : ""}`,
      },
    });

    try {
      await sendEmail({
        to: process.env.ADMIN_ALERT_EMAIL || "admin@0906technologies.com",
        subject: `New Team Access Request · ${fullName}`,
        category: "TRANSACTIONAL",
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F3EEE3; padding:32px; color:#061C1C;">
            <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid rgba(6,28,28,0.12); padding:28px;">
              <p style="font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#F26B0F; margin:0 0 8px;">0906 Technologies · Team Access</p>
              <h2 style="margin:0 0 16px; font-weight:600;">New Account Access Request</h2>
              <p style="margin:0 0 12px; font-size:14px; line-height:1.6;">
                <strong>${escapeHtml(fullName)}</strong> (${escapeHtml(normalizedEmail)}) has requested access to the Aduragbemeee Management Portal as <strong>${escapeHtml(roleLabel)}</strong>.
              </p>
              ${note ? `<p style="margin:0 0 16px; font-size:13px; color:#3D5554; background:#F3EEE3; padding:12px;">${escapeHtml(note)}</p>` : ""}
              <p style="margin:0; font-size:13px; color:#3D5554;">
                Sign in as a 0906 Technologies Super Admin and open <strong>Team &amp; Access</strong> (/admin/team) to create and activate this account.
              </p>
            </div>
          </div>
        `,
      });
    } catch {
      // Never block request if mail transport is offline
    }

    return NextResponse.json({
      ok: true,
      message:
        "Your access request has been sent to 0906 Technologies. Once approved, you will receive your sign-in details.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit your request right now. Please try again." },
      { status: 500 }
    );
  }
}
