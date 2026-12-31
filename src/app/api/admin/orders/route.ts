import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/mailer";
import { storeOrderStatusTemplate } from "@/lib/emailTemplates";

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.storeOrder.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const order = await prisma.storeOrder.update({
    where: { id: body.id },
    data: { status: body.status },
  });

  await logAudit(
    session,
    "UPDATE",
    "StoreOrder",
    `Updated order ${order.orderNumber} → ${order.status}`,
    order.id
  );

  try {
    const statusEmail = storeOrderStatusTemplate({
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      status: order.status,
      note: typeof body.note === "string" ? body.note : undefined,
    });

    await sendEmail({
      to: order.email,
      subject: statusEmail.subject,
      html: statusEmail.html,
      category: "STORE_ORDER_STATUS",
    });
  } catch (emailErr) {
    console.error("Store order status email error:", emailErr);
  }

  return NextResponse.json({ order });
}
