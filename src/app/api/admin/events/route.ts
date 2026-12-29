import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const events = await prisma.event.findMany({ orderBy: { date: "asc" } });
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const event = await prisma.event.create({
    data: {
      title: body.title,
      date: new Date(body.date),
      city: body.city,
      country: body.country,
      venue: body.venue,
      category: body.category || "WORSHIP_NIGHT",
      status: body.status || "TICKETS",
      ticketUrl: body.ticketUrl || "/bookings",
      isFeatured: Boolean(body.isFeatured),
      description: body.description || null,
    },
  });

  await logAudit(session, "CREATE", "Event", `Created tour event "${event.title}" in ${event.city}`, event.id);
  revalidatePath("/");
  revalidatePath("/events");
  return NextResponse.json({ event }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const event = await prisma.event.update({
    where: { id: body.id },
    data: {
      status: body.status,
      isFeatured: body.isFeatured,
      title: body.title,
      venue: body.venue,
    },
  });

  await logAudit(session, "UPDATE", "Event", `Updated event "${event.title}" (${event.status})`, event.id);
  revalidatePath("/");
  revalidatePath("/events");
  return NextResponse.json({ event });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.event.delete({ where: { id } });
  await logAudit(session, "DELETE", "Event", `Deleted event "${deleted.title}"`, id);
  revalidatePath("/");
  revalidatePath("/events");
  return NextResponse.json({ success: true });
}
