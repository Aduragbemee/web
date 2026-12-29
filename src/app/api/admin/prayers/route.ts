import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const [prayers, subscribers] = await Promise.all([
    prisma.prayerRequest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return NextResponse.json({ prayers, subscribers });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const prayer = await prisma.prayerRequest.update({
    where: { id: body.id },
    data: { isPublic: Boolean(body.isPublic) },
  });

  await logAudit(
    session,
    "UPDATE",
    "PrayerRequest",
    `Set ${prayer.category} from ${prayer.name} to ${prayer.isPublic ? "Public" : "Private"}`,
    prayer.id
  );
  revalidatePath("/ministry");
  return NextResponse.json({ prayer });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.prayerRequest.delete({ where: { id } });
  await logAudit(session, "DELETE", "PrayerRequest", `Removed prayer/testimony entry`, id);
  revalidatePath("/ministry");
  return NextResponse.json({ success: true });
}
