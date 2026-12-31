import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PREVIEW_COOKIE_NAME, requireSuperAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "0906 Technologies Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const cookieStore = await cookies();
    const currentlyPreviewing =
      cookieStore.get(PREVIEW_COOKIE_NAME)?.value === "1";

    let nextState = !currentlyPreviewing;
    try {
      const body = (await req.json()) as { enable?: unknown };
      if (typeof body?.enable === "boolean") {
        nextState = body.enable;
      }
    } catch {
      // Empty body defaults to toggling the current preview state
    }

    if (nextState) {
      cookieStore.set(PREVIEW_COOKIE_NAME, "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    } else {
      cookieStore.delete(PREVIEW_COOKIE_NAME);
    }

    return NextResponse.json({
      previewingAsArtist: nextState,
      effectiveRole: nextState ? "ARTIST_MANAGER" : "AGENCY_ADMIN",
    });
  } catch (err) {
    console.error("Failed to toggle preview role:", err);
    return NextResponse.json(
      { error: "Failed to update preview mode." },
      { status: 500 }
    );
  }
}
