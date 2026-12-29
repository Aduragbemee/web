import React from "react";
import { prisma } from "@/lib/prisma";
import { VideosClient } from "@/components/videos/VideosClient";

export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const videos = await prisma.video.findMany({
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
  });

  return <VideosClient videos={videos} />;
}
