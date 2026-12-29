import React from "react";
import { prisma } from "@/lib/prisma";
import { MusicClient } from "@/components/music/MusicClient";

export const dynamic = "force-dynamic";

export default async function MusicPage() {
  const releases = await prisma.release.findMany({
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
    orderBy: [{ isFeatured: "desc" }, { releaseYear: "desc" }],
  });

  return <MusicClient releases={releases} />;
}
