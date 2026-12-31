import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ settings, logs });
}

export async function PATCH(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "AGENCY_ADMIN") {
    return NextResponse.json(
      { error: "Only 0906 Technologies Agency Admins can modify global site settings." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const settings = await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {
      heroTitle: body.heroTitle,
      heroSubtitle: body.heroSubtitle,
      heroCtaLabel: body.heroCtaLabel,
      announcementText: body.announcementText,
      announcementLink: body.announcementLink,
      showAnnouncement: Boolean(body.showAnnouncement),
      spotifyUrl: body.spotifyUrl,
      appleMusicUrl: body.appleMusicUrl,
      youtubeUrl: body.youtubeUrl,
      audiomackUrl: body.audiomackUrl,
      instagramUrl: body.instagramUrl,
      bookingEmail: body.bookingEmail,
    },
    create: {
      id: "singleton",
      heroTitle: body.heroTitle || "Sound of Heaven. Crafted in Worship.",
    },
  });

  await logAudit(session, "UPDATE", "SiteSettings", "Updated global site settings & hero copy", "singleton");
  revalidatePath("/", "layout");
  return NextResponse.json({ settings });
}
