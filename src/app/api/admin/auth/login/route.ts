import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: (user.role === "ARTIST_MANAGER"
        ? "ARTIST_MANAGER"
        : "AGENCY_ADMIN") as "AGENCY_ADMIN" | "ARTIST_MANAGER",
    };

    const token = await signAdminSession(session);
    await setAdminSessionCookie(token);
    await logAudit(session, "LOGIN", "AdminUser", `Signed into Admin Console`, user.id);

    return NextResponse.json({ success: true, user: session });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
