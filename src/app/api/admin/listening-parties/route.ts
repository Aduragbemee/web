import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const parties = await prisma.listeningParty.findMany({
    include: {
      release: true,
      rsvps: { orderBy: { createdAt: "desc" } },
      _count: { select: { rsvps: true, messages: true } },
    },
    orderBy: { scheduledAt: "desc" },
  });
  return NextResponse.json({ parties });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const party = await prisma.listeningParty.update({
    where: { id: body.id },
    data: {
      status: body.status,
      title: body.title,
      hostMessage: body.hostMessage,
      streamEmbedUrl: body.streamEmbedUrl,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : undefined,
    },
  });

  await logAudit(
    session,
    "UPDATE",
    "ListeningParty",
    `Updated Listening Party "${party.title}" → ${party.status}`,
    party.id
  );
  revalidatePath("/");
  revalidatePath("/listening-party");
  return NextResponse.json({ party });
}
