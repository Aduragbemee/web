import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sanitizeText } from "@/lib/sanitize";

const partySchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Title is required").max(160),
  subtitle: z.string().trim().max(240).optional().default(""),
  releaseId: z.string().trim().optional().nullable(),
  scheduledAt: z.string().min(1, "Scheduled date & time is required"),
  status: z.enum(["UPCOMING", "LIVE", "ENDED"]).default("UPCOMING"),
  coverImage: z.string().trim().max(500).optional().nullable(),
  streamEmbedUrl: z.string().trim().max(500).optional().nullable(),
  hostMessage: z.string().trim().max(2000).optional().default(""),
  capacity: z.coerce.number().int().min(10).max(100000).default(500),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [parties, releases] = await Promise.all([
    prisma.listeningParty.findMany({
      include: {
        release: { select: { id: true, title: true } },
        rsvps: { orderBy: { createdAt: "desc" } },
        _count: { select: { rsvps: true, messages: true } },
      },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.release.findMany({
      select: { id: true, title: true },
      orderBy: { releaseYear: "desc" },
    }),
  ]);

  return NextResponse.json({ parties, releases });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = partySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid listening party data." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const cleanTitle = sanitizeText(data.title, 160);
  const slug =
    cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const party = await prisma.listeningParty.create({
    data: {
      slug,
      title: cleanTitle,
      subtitle: sanitizeText(data.subtitle || "Exclusive Live Listening Room", 240),
      releaseId: data.releaseId || null,
      scheduledAt: new Date(data.scheduledAt),
      status: data.status,
      coverImage: data.coverImage?.trim() || "/images/album-1.jpg",
      streamEmbedUrl: data.streamEmbedUrl?.trim() || null,
      hostMessage: sanitizeText(
        data.hostMessage ||
          "Welcome to the room. Let us listen, pray, and worship together.",
        2000
      ),
      capacity: data.capacity,
    },
    include: {
      release: { select: { id: true, title: true } },
      rsvps: true,
      _count: { select: { rsvps: true, messages: true } },
    },
  });

  await logAudit(
    session,
    "CREATE",
    "ListeningParty",
    `Created Listening Party "${party.title}"`,
    party.id
  );
  revalidatePath("/");
  revalidatePath("/listening-party");
  return NextResponse.json({ party }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id) {
    return NextResponse.json({ error: "Party ID is required." }, { status: 400 });
  }

  const party = await prisma.listeningParty.update({
    where: { id },
    data: {
      status: body.status,
      title: body.title ? sanitizeText(body.title, 160) : undefined,
      subtitle:
        body.subtitle !== undefined ? sanitizeText(body.subtitle, 240) : undefined,
      coverImage: body.coverImage !== undefined ? body.coverImage : undefined,
      hostMessage:
        body.hostMessage !== undefined
          ? sanitizeText(body.hostMessage, 2000)
          : undefined,
      streamEmbedUrl:
        body.streamEmbedUrl !== undefined ? body.streamEmbedUrl || null : undefined,
      capacity: body.capacity ? Number(body.capacity) : undefined,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : undefined,
    },
    include: {
      release: { select: { id: true, title: true } },
      rsvps: { orderBy: { createdAt: "desc" } },
      _count: { select: { rsvps: true, messages: true } },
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

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.listeningParty.delete({ where: { id } });
  await logAudit(
    session,
    "DELETE",
    "ListeningParty",
    `Deleted Listening Party "${deleted.title}"`,
    id
  );
  revalidatePath("/");
  revalidatePath("/listening-party");
  return NextResponse.json({ success: true });
}
