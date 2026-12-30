import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/auth";

const BLOCKED_UA_REGEX =
  /(sqlmap|nikto|nessus|masscan|zgrab|acunetix|wpscan|dirbuster|gobuster|nmap|hydra|burpsuite|metasploit)/i;

const BLOCKED_PROBE_PATHS = [
  "/.env",
  "/.git",
  "/wp-admin",
  "/wp-login",
  "/xmlrpc.php",
  "/phpmyadmin",
  "/config.php",
  "/backup.sql",
];

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get("user-agent") || "";

  // 1. Block known automated vulnerability scanners
  if (BLOCKED_UA_REGEX.test(userAgent)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // 2. Immediately drop common hacker exploit probes
  const lowerPath = pathname.toLowerCase();
  if (BLOCKED_PROBE_PATHS.some((p) => lowerPath.startsWith(p))) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // 3. Same-Origin CSRF guard on mutating API endpoints (skip cryptographic webhooks)
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/webhooks/") &&
    MUTATING_METHODS.has(request.method.toUpperCase())
  ) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json(
            { error: "Cross-site request blocked." },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid request origin." },
          { status: 403 }
        );
      }
    }
  }

  // 4. Allow login, password setup, and auth endpoints
  if (
    pathname === "/admin/login" ||
    pathname === "/admin/setup-password" ||
    pathname.startsWith("/api/admin/auth")
  ) {
    return NextResponse.next();
  }

  // 5. Protect /admin/* and /api/admin/* with signed HTTP-only JWT session + idle timeout
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = request.cookies.get("ags_admin_session")?.value;
    const session = token ? await verifyAdminSession(token) : null;

    if (!session) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Server-side inactivity enforcement (default 15 minutes)
    const idleLimitMs =
      Number(process.env.ADMIN_IDLE_TIMEOUT_MINUTES || 15) * 60 * 1000;
    const lastActiveRaw = request.cookies.get("ags_admin_last_active")?.value;
    const lastActive = lastActiveRaw ? Number(lastActiveRaw) : null;

    if (lastActive && !Number.isNaN(lastActive) && Date.now() - lastActive > idleLimitMs) {
      const expiredResponse = pathname.startsWith("/api/admin")
        ? NextResponse.json(
            { error: "Session expired due to inactivity." },
            { status: 401 }
          )
        : NextResponse.redirect(
            new URL("/admin/login?reason=timeout", request.url)
          );
      expiredResponse.cookies.delete("ags_admin_session");
      expiredResponse.cookies.delete("ags_admin_last_active");
      return expiredResponse;
    }

    // Slide the server-side activity timestamp forward
    const response = NextResponse.next();
    response.cookies.set("ags_admin_last_active", String(Date.now()), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|images/|uploads/).*)"],
};
