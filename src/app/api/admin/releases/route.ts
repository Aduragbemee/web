import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sanitizeText } from "@/lib/sanitize";

const trackSchema = z.object({
  title: z.string().trim().min(1).max(160),
  duration: z.string().trim().min(1).max(20).default("4:00"),
  audioUrl: z.string().trim().max(500).optional().nullable(),
});

const releaseSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Release title is required").max(160),
  type: z.enum(["ALBUM", "EP", "SINGLE", "LIVE"]).default("SINGLE"),
  releaseYear: z.coerce.number().int().min(1990).max(2100).default(new Date().getFullYear()),
  coverImage: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(2000).optional().default(""),
  scriptureRef: z.string().trim().max(120).optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  isPreSave: z.boolean().optional().default(false),
  preSaveUrl: z.string().trim().max(500).optional().nullable(),
  spotifyUrl: z.string().trim().max(500).optional().nullable(),
  appleMusicUrl: z.string().trim().max(500).optional().nullable(),
  youtubeUrl: z.string().trim().max(500).optional().nullable(),
  audiomackUrl: z.string().trim().max(500).optional().nullable(),
  tracks: z.array(trackSchema).optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const releases = await prisma.release.findMany({
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
    orderBy: [{ isFeatured: "desc" }, { releaseYear: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ releases });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = releaseSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid release payload." },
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

  if (data.isFeatured) {
    await prisma.release.updateMany({ data: { isFeatured: false } });
  }

  const release = await prisma.release.create({
    data: {
      slug,
      title: cleanTitle,
      type: data.type,
      releaseYear: data.releaseYear,
      coverImage: data.coverImage?.trim() || "/images/album-1.jpg",
      description: sanitizeText(data.description, 2000),
      scriptureRef: data.scriptureRef ? sanitizeText(data.scriptureRef, 120) : null,
      isFeatured: data.isFeatured,
      isPreSave: data.isPreSave,
      preSaveUrl: data.preSaveUrl?.trim() || null,
      spotifyUrl: data.spotifyUrl?.trim() || null,
      appleMusicUrl: data.appleMusicUrl?.trim() || null,
      youtubeUrl: data.youtubeUrl?.trim() || null,
      audiomackUrl: data.audiomackUrl?.trim() || null,
      tracks:
        data.tracks && data.tracks.length > 0
          ? {
              create: data.tracks.map((t, idx) => ({
                trackNumber: idx + 1,
                title: sanitizeText(t.title, 160),
                duration: sanitizeText(t.duration, 20),
                audioUrl: t.audioUrl?.trim() || null,
              })),
            }
          : undefined,
    },
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
  });

  await logAudit(session, "CREATE", "Release", `Created release "${release.title}"`, release.id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ release }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id) {
    return NextResponse.json({ error: "Release ID is required." }, { status: 400 });
  }

  // Quick toggle (e.g. Featured / PreSave)
  if (body.quickToggle) {
    if (body.isFeatured) {
      await prisma.release.updateMany({ data: { isFeatured: false } });
    }
    const release = await prisma.release.update({
      where: { id },
      data: {
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        isPreSave: body.isPreSave !== undefined ? Boolean(body.isPreSave) : undefined,
      },
      include: { tracks: { orderBy: { trackNumber: "asc" } } },
    });
    await logAudit(session, "UPDATE", "Release", `Updated status for "${release.title}"`, release.id);
    revalidatePath("/");
    revalidatePath("/music");
    return NextResponse.json({ release });
  }

  const parsed = releaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid release payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.isFeatured) {
    await prisma.release.updateMany({ data: { isFeatured: false } });
  }

  const release = await prisma.release.update({
    where: { id },
    data: {
      title: sanitizeText(data.title, 160),
      type: data.type,
      releaseYear: data.releaseYear,
      coverImage: data.coverImage?.trim() || "/images/album-1.jpg",
      description: sanitizeText(data.description, 2000),
      scriptureRef: data.scriptureRef ? sanitizeText(data.scriptureRef, 120) : null,
      isFeatured: data.isFeatured,
      isPreSave: data.isPreSave,
      preSaveUrl: data.preSaveUrl?.trim() || null,
      spotifyUrl: data.spotifyUrl?.trim() || null,
      appleMusicUrl: data.appleMusicUrl?.trim() || null,
      youtubeUrl: data.youtubeUrl?.trim() || null,
      audiomackUrl: data.audiomackUrl?.trim() || null,
      tracks: data.tracks
        ? {
            deleteMany: {},
            create: data.tracks.map((t, idx) => ({
              trackNumber: idx + 1,
              title: sanitizeText(t.title, 160),
              duration: sanitizeText(t.duration, 20),
              audioUrl: t.audioUrl?.trim() || null,
            })),
          }
        : undefined,
    },
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
  });

  await logAudit(session, "UPDATE", "Release", `Updated release "${release.title}"`, release.id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ release });
}

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.release.delete({ where: { id } });
  await logAudit(session, "DELETE", "Release", `Deleted release "${deleted.title}"`, id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ success: true });
}
