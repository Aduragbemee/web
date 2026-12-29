import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const booking = await prisma.booking.update({
    where: { id: body.id },
    data: {
      status: body.status,
      adminNotes: body.adminNotes,
    },
  });

  await logAudit(
    session,
    "UPDATE",
    "Booking",
    `Updated booking ${booking.referenceCode} (${booking.organizationName}) → ${booking.status}`,
    booking.id
  );
  return NextResponse.json({ booking });
}
