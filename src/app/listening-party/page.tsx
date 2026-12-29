import React from "react";
import { prisma } from "@/lib/prisma";
import { ListeningPartyClient } from "@/components/listening-party/ListeningPartyClient";

export const dynamic = "force-dynamic";

export default async function ListeningPartyPage() {
  const party = await prisma.listeningParty.findFirst({
    include: {
      release: {
        include: { tracks: { orderBy: { trackNumber: "asc" } } },
      },
      messages: { orderBy: { createdAt: "desc" }, take: 30 },
      _count: { select: { rsvps: true } },
    },
    orderBy: { scheduledAt: "desc" },
  });

  if (!party) {
    return (
      <div className="pt-40 pb-28 text-center px-5">
        <h1 className="font-editorial text-4xl text-[#F5F2EB]">
          No Active Release Launch
        </h1>
        <p className="mt-3 text-sm text-[#A19E95]">
          Check back soon for the next album listening experience.
        </p>
      </div>
    );
  }

  return (
    <ListeningPartyClient
      party={{
        id: party.id,
        title: party.title,
        subtitle: party.subtitle,
        scheduledAt: party.scheduledAt.toISOString(),
        status: party.status,
        coverImage: party.coverImage,
        streamEmbedUrl: party.streamEmbedUrl,
        hostMessage: party.hostMessage,
        rsvpCount: party._count.rsvps,
        release: party.release,
        messages: party.messages.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        })),
      }}
    />
  );
}
