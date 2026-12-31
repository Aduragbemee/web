import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const setupPasswordSchema = z.object({
  token: z.string().trim().min(1, "Setup token is required."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = setupPasswordSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { token, password } = parsed.data;
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const inviteToken = await prisma.adminInviteToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (!inviteToken) {
      return NextResponse.json(
        {
          error:
            "This link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email: inviteToken.email.toLowerCase() },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Associated admin account was not found." },
        { status: 404 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();

    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: user.id },
        data: {
          passwordHash,
          isActive: true,
          tokenVersion: { increment: 1 },
        },
      }),
      prisma.adminInviteToken.update({
        where: { id: inviteToken.id },
        data: { usedAt: now },
      }),
    ]);

    const action =
      inviteToken.type === "PASSWORD_RESET"
        ? "PASSWORD_RESET_COMPLETED"
        : "INVITE_PASSWORD_SET";

    await prisma.auditLog.create({
      data: {
        actorEmail: user.email,
        actorRole: user.role,
        action,
        entityType: "AdminUser",
        entityId: user.id,
        summary:
          inviteToken.type === "PASSWORD_RESET"
            ? `Completed self-service password reset for ${user.email}`
            : `Completed invited account password setup for ${user.email}`,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to complete password setup:", err);
    return NextResponse.json(
      { error: "Unable to update password. Please try again." },
      { status: 500 }
    );
  }
}
