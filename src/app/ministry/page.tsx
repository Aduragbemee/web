import React from "react";
import { prisma } from "@/lib/prisma";
import { MinistryClient } from "@/components/ministry/MinistryClient";

export const dynamic = "force-dynamic";

export default async function MinistryPage() {
  const testimonies = await prisma.prayerRequest.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <MinistryClient
      testimonies={testimonies.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
      }))}
    />
  );
}
