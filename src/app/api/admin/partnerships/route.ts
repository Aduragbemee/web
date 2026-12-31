import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "COMPLETED"]),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const donations = await prisma.ministryDonation.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ donations });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const donation = await prisma.ministryDonation.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await logAudit(
    session,
    "UPDATE",
    "MinistryDonation",
    `Marked partnership ${donation.referenceCode} (${donation.partnerName}) → ${donation.status}`,
    donation.id
  );

  return NextResponse.json({ donation });
}
