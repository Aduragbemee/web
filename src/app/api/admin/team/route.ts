import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/mailer";

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
} as const;

const createUserSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["AGENCY_ADMIN", "ARTIST_MANAGER"]),
});

const patchUserSchema = z
  .object({
    id: z.string().min(1, "User ID is required."),
    isActive: z.boolean().optional(),
    role: z.enum(["AGENCY_ADMIN", "ARTIST_MANAGER"]).optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .optional(),
  })
  .refine(
    (data) =>
      data.isActive !== undefined ||
      data.role !== undefined ||
      data.password !== undefined,
    { message: "Provide at least one field to update." }
  );

export async function GET() {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "0906 Technologies Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const [users, pendingRequests] = await Promise.all([
      prisma.adminUser.findMany({
        select: USER_SELECT,
        orderBy: { createdAt: "desc" },
      }),
      prisma.adminAccessRequest.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      users,
      pendingRequests,
      currentUserId: session.userId,
    });
  } catch (err) {
    console.error("Failed to fetch admin team:", err);
    return NextResponse.json(
      { error: "Failed to load team directory." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "0906 Technologies Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();

    // Handle Pending Access Request Approval / Decline
    if (body?.action === "APPROVE_REQUEST" || body?.action === "DECLINE_REQUEST") {
      const requestId = String(body.requestId || "");
      if (!requestId) {
        return NextResponse.json({ error: "Request ID is required." }, { status: 400 });
      }

      const accessReq = await prisma.adminAccessRequest.findUnique({
        where: { id: requestId },
      });
      if (!accessReq || accessReq.status !== "PENDING") {
        return NextResponse.json(
          { error: "Access request not found or already processed." },
          { status: 404 }
        );
      }

      if (body.action === "DECLINE_REQUEST") {
        await prisma.adminAccessRequest.update({
          where: { id: requestId },
          data: {
            status: "DECLINED",
            reviewedByEmail: session.email,
            reviewedAt: new Date(),
          },
        });
        await logAudit(
          session,
          "DECLINE_ACCESS_REQUEST",
          "AdminAccessRequest",
          `Declined access request from ${accessReq.fullName} (${accessReq.email})`,
          requestId
        );
        return NextResponse.json({ ok: true, status: "DECLINED" });
      }

      // APPROVE_REQUEST: create AdminUser with random placeholder password + 24h signed invite link
      const placeholderHash = await bcrypt.hash(
        crypto.randomBytes(24).toString("hex"),
        10
      );

      const existingUser = await prisma.adminUser.findUnique({
        where: { email: accessReq.email.toLowerCase() },
        select: USER_SELECT,
      });

      const createdUser = existingUser
        ? await prisma.adminUser.update({
            where: { id: existingUser.id },
            data: {
              isActive: true,
              passwordHash: placeholderHash,
              role: accessReq.requestedRole,
              tokenVersion: { increment: 1 },
            },
            select: USER_SELECT,
          })
        : await prisma.adminUser.create({
            data: {
              email: accessReq.email.toLowerCase(),
              name: accessReq.fullName,
              passwordHash: placeholderHash,
              role: accessReq.requestedRole,
              isActive: true,
            },
            select: USER_SELECT,
          });

      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await prisma.adminInviteToken.create({
        data: {
          email: createdUser.email,
          tokenHash,
          type: "INVITE",
          expiresAt,
        },
      });

      const baseUrl = (
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        "http://localhost:3000"
      ).replace(/\/+$/, "");
      const setupUrl = `${baseUrl}/admin/setup-password?token=${rawToken}`;

      await prisma.adminAccessRequest.update({
        where: { id: requestId },
        data: {
          status: "APPROVED",
          reviewedByEmail: session.email,
          reviewedAt: new Date(),
        },
      });

      await logAudit(
        session,
        "APPROVE_ACCESS_REQUEST",
        "AdminUser",
        `Approved access request and issued 24h invite link for ${createdUser.name} (${createdUser.email})`,
        createdUser.id
      );

      try {
        await sendEmail({
          to: createdUser.email,
          subject: "Your Aduragbemeee Team Portal Invite is Ready",
          category: "TRANSACTIONAL",
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F3EEE3; padding:32px; color:#061C1C;">
              <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid rgba(6,28,28,0.12); padding:28px;">
                <p style="font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#F26B0F; margin:0 0 8px;">Aduragbemeee · Team Portal</p>
                <h2 style="margin:0 0 14px; font-weight:600;">Welcome, ${createdUser.name}</h2>
                <p style="margin:0 0 16px; font-size:14px; line-height:1.6;">
                  Your access request has been approved. Click the secure link below within the next <strong>24 hours</strong> to set your password and activate your account:
                </p>
                <div style="margin:0 0 20px;">
                  <a href="${setupUrl}" style="display:inline-block; background:#F26B0F; color:#061C1C; text-decoration:none; font-size:12px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; padding:12px 22px; border-radius:4px;">
                    Set Your Password
                  </a>
                </div>
                <p style="margin:0 0 14px; font-size:12px; color:#3D5554; word-break:break-all;">
                  Or copy and paste this link into your browser:<br />
                  <a href="${setupUrl}" style="color:#061C1C;">${setupUrl}</a>
                </p>
                <p style="margin:0; font-size:12px; color:#3D5554;">
                  This link expires in 24 hours and can only be used once. Powered by 0906 Technologies.
                </p>
              </div>
            </div>
          `,
        });
      } catch {
        // Non-blocking
      }

      return NextResponse.json({
        ok: true,
        status: "APPROVED",
        user: createdUser,
        setupUrl,
      });
    }

    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.adminUser.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await prisma.adminUser.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        role: parsed.data.role,
        isActive: true,
      },
      select: USER_SELECT,
    });

    await logAudit(
      session,
      "CREATE_ADMIN_USER",
      "AdminUser",
      `Created ${created.role} account for ${created.name} (${created.email})`,
      created.id
    );

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Failed to create admin user:", err);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "0906 Technologies Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid update.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { id, isActive, role, password } = parsed.data;

    if (id === session.userId && isActive === false) {
      return NextResponse.json(
        { error: "You cannot suspend your own Super Admin account." },
        { status: 400 }
      );
    }

    const target = await prisma.adminUser.findUnique({
      where: { id },
      select: USER_SELECT,
    });
    if (!target) {
      return NextResponse.json(
        { error: "Team member not found." },
        { status: 404 }
      );
    }

    const updateData: {
      isActive?: boolean;
      role?: string;
      passwordHash?: string;
      tokenVersion?: { increment: number };
    } = {};
    const changes: string[] = [];

    if (isActive !== undefined && isActive !== target.isActive) {
      updateData.isActive = isActive;
      changes.push(isActive ? "reactivated account" : "suspended account");
    }

    if (role !== undefined && role !== target.role) {
      updateData.role = role;
      changes.push(`changed role to ${role}`);
    }

    if (password !== undefined) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
      changes.push("reset password");
    }

    if (password !== undefined || isActive === false) {
      updateData.tokenVersion = { increment: 1 };
    }

    const updated = await prisma.adminUser.update({
      where: { id },
      data: updateData,
      select: USER_SELECT,
    });

    if (changes.length > 0) {
      await logAudit(
        session,
        "UPDATE_ADMIN_USER",
        "AdminUser",
        `Updated ${updated.email}: ${changes.join(", ")}`,
        updated.id
      );
    }

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Failed to update admin user:", err);
    return NextResponse.json(
      { error: "Failed to update account." },
      { status: 500 }
    );
  }
}
