import React from "react";
import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredRelease, activeListeningParty, videos, events, products] =
    await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
      prisma.release.findFirst({
        where: { isFeatured: true },
        include: { tracks: { orderBy: { trackNumber: "asc" } } },
      }),
      prisma.listeningParty.findFirst({
        where: { status: { in: ["LIVE", "UPCOMING"] } },
        orderBy: { scheduledAt: "asc" },
      }),
      prisma.video.findMany({ orderBy: { isFeatured: "desc" }, take: 3 }),
      prisma.event.findMany({ orderBy: { date: "asc" }, take: 4 }),
      prisma.storeProduct.findMany({
        where: { inStock: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    ]);

  return (
    <HomeClient
      settings={{
        artistName: settings?.artistName || "AduragbemeeSings",
        heroTitle: settings?.heroTitle || "Sound of Heaven. Crafted in Worship.",
        heroSubtitle:
          settings?.heroSubtitle ||
          "Contemporary Gospel Minister, Songwriter & Worship Leader carrying an authentic sound of revival across nations.",
        heroCtaLabel: settings?.heroCtaLabel || "Listen to Latest Release",
        spotifyUrl: settings?.spotifyUrl || "https://open.spotify.com",
        appleMusicUrl: settings?.appleMusicUrl || "https://music.apple.com",
        youtubeUrl: settings?.youtubeUrl || "https://youtube.com",
        audiomackUrl: settings?.audiomackUrl || "https://audiomack.com",
      }}
      featuredRelease={featuredRelease}
      activeListeningParty={
        activeListeningParty
          ? {
              id: activeListeningParty.id,
              title: activeListeningParty.title,
              status: activeListeningParty.status,
              scheduledAt: activeListeningParty.scheduledAt.toISOString(),
            }
          : null
      }
      videos={videos}
      events={events.map((e) => ({
        ...e,
        date: e.date.toISOString(),
      }))}
      products={products}
    />
  );
}
