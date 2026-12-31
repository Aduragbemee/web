import React from "react";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";
import { MusicClient } from "@/components/music/MusicClient";

export const dynamic = "force-dynamic";

export default async function MusicPage() {
  try {
    const coreRes = await coreApi.listReleases(1, 50);
    if (Array.isArray(coreRes.data) && coreRes.data.length > 0) {
      const mapped = coreRes.data.map((r) => ({
        id: r.id,
        title: r.title,
        type: (r.release_type || "SINGLE").toUpperCase(),
        releaseYear: Number(r.release_date?.slice(0, 4)) || new Date().getFullYear(),
        coverImage: r.cover_art_url || "/images/placeholder-cover.jpg",
        description: r.description || "",
        scriptureRef: null,
        spotifyUrl: r.streaming_links?.spotify || null,
        appleMusicUrl: r.streaming_links?.apple_music || null,
        youtubeUrl: r.streaming_links?.youtube || null,
        audiomackUrl: r.streaming_links?.audiomack || null,
        tracks: [],
      }));
      return <MusicClient releases={mapped} />;
    }
  } catch {
    // Fallback to local Prisma below
  }

  const releases = await prisma.release.findMany({
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
    orderBy: [{ isFeatured: "desc" }, { releaseYear: "desc" }],
  });

  return <MusicClient releases={releases} />;
}
