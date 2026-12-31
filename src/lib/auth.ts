import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "ags_admin_session";
export const PREVIEW_COOKIE_NAME = "ags_preview_artist";

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set and at least 32 characters in production");
    }
    return new TextEncoder().encode("dev-only-insecure-session-secret-change-me-32chars");
  }
  return new TextEncoder().encode(secret);
}

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: "AGENCY_ADMIN" | "ARTIST_MANAGER";
  tokenVersion?: number;
}

export async function signAdminSession(payload: AdminSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminSession(
  token: string
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role:
        payload.role === "ARTIST_MANAGER" ? "ARTIST_MANAGER" : "AGENCY_ADMIN",
      tokenVersion:
        typeof payload.tokenVersion === "number"
          ? payload.tokenVersion
          : undefined,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSession(token);
}

export async function setAdminSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isPreviewingAsArtist(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(PREVIEW_COOKIE_NAME)?.value === "1";
}

export async function getEffectiveRole(
  session: AdminSession
): Promise<"AGENCY_ADMIN" | "ARTIST_MANAGER"> {
  if (session.role === "AGENCY_ADMIN" && (await isPreviewingAsArtist())) {
    return "ARTIST_MANAGER";
  }
  return session.role;
}

export async function requireAdmin(): Promise<AdminSession | null> {
  const session = await getAdminSession();
  if (!session) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: session.userId },
    select: { isActive: true, role: true, tokenVersion: true },
  });

  if (!user || !user.isActive) return null;
  if (
    session.tokenVersion !== undefined &&
    session.tokenVersion !== user.tokenVersion
  ) {
    return null;
  }

  return {
    ...session,
    role: user.role === "ARTIST_MANAGER" ? "ARTIST_MANAGER" : "AGENCY_ADMIN",
    tokenVersion: user.tokenVersion,
  };
}

export async function requireSuperAdmin(): Promise<AdminSession | null> {
  const session = await requireAdmin();
  if (!session || session.role !== "AGENCY_ADMIN") return null;
  return session;
}
