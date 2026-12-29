import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const releases = await prisma.release.findMany({
    include: { tracks: { orderBy: { trackNumber: "asc" } } },
    orderBy: [{ isFeatured: "desc" }, { releaseYear: "desc" }],
  });
  return NextResponse.json({ releases });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const slug =
    body.slug ||
    String(body.title || "release")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

  if (body.isFeatured) {
    await prisma.release.updateMany({ data: { isFeatured: false } });
  }

  const release = await prisma.release.create({
    data: {
      slug,
      title: body.title,
      type: body.type || "SINGLE",
      releaseYear: Number(body.releaseYear) || new Date().getFullYear(),
      coverImage: body.coverImage || "/images/album-1.jpg",
      description: body.description || "",
      scriptureRef: body.scriptureRef || null,
      isFeatured: Boolean(body.isFeatured),
      isPreSave: Boolean(body.isPreSave),
      spotifyUrl: body.spotifyUrl || null,
      appleMusicUrl: body.appleMusicUrl || null,
      youtubeUrl: body.youtubeUrl || null,
      audiomackUrl: body.audiomackUrl || null,
    },
  });

  await logAudit(session, "CREATE", "Release", `Created release "${release.title}"`, release.id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ release }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (body.isFeatured) {
    await prisma.release.updateMany({ data: { isFeatured: false } });
  }

  const release = await prisma.release.update({
    where: { id: body.id },
    data: {
      title: body.title,
      type: body.type,
      releaseYear: body.releaseYear ? Number(body.releaseYear) : undefined,
      description: body.description,
      isFeatured: body.isFeatured,
      isPreSave: body.isPreSave,
    },
  });

  await logAudit(session, "UPDATE", "Release", `Updated release "${release.title}"`, release.id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ release });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.release.delete({ where: { id } });
  await logAudit(session, "DELETE", "Release", `Deleted release "${deleted.title}"`, id);
  revalidatePath("/");
  revalidatePath("/music");
  return NextResponse.json({ success: true });
}
