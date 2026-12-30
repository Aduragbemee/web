import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { requiredPhoneSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/mailer";
import { storeOrderReceiptTemplate } from "@/lib/emailTemplates";

const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: requiredPhoneSchema,
  address: z.string().trim().min(5, "Shipping address is required."),
  city: z.string().trim().min(2, "City is required."),
  country: z.string().trim().min(2, "Country is required."),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  notes: z.string().trim().max(400).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your bag is empty."),
});

const TAX_RATE = 0.075; // 7.5% VAT
const FREE_SHIPPING_THRESHOLD = 100;

export async function POST(req: Request) {
  const rl = checkRateLimit(`orders:${getClientIp(req)}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted checkout fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { items, shippingMethod, ...customer } = parsed.data;
    const productIds = items.map((i) => i.productId);
    const dbProducts = await prisma.storeProduct.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Authoritative server-side pricing & stock verification
    let subtotal = 0;
    const resolvedItems: {
      productId: string;
      productTitle: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }[] = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more items in your bag are no longer available." },
          { status: 400 }
        );
      }
      if (!product.inStock) {
        return NextResponse.json(
          { error: `"${product.title}" is currently out of stock.` },
          { status: 400 }
        );
      }
      const lineTotal = Number((product.price * item.quantity).toFixed(2));
      subtotal += lineTotal;
      resolvedItems.push({
        productId: product.id,
        productTitle: product.title,
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const shippingFee =
      shippingMethod === "EXPRESS"
        ? 28
        : subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : 12;
    const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
    const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AGS-ORD-${new Date().getFullYear()}-${randomCode}`;

    const order = await prisma.storeOrder.create({
      data: {
        orderNumber,
        customerName: customer.customerName,
        email: customer.email.toLowerCase(),
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        country: customer.country,
        shippingMethod,
        subtotal,
        shippingFee,
        taxAmount,
        totalAmount,
        notes: customer.notes || null,
        items: {
          create: resolvedItems,
        },
      },
      include: { items: true },
    });

    try {
      const receipt = storeOrderReceiptTemplate({
        customerName: order.customerName,
        orderNumber: order.orderNumber,
        items: order.items.map((item) => ({
          title: item.productTitle,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        taxAmount: order.taxAmount,
        totalAmount: order.totalAmount,
      });

      await sendEmail({
        to: order.email,
        subject: receipt.subject,
        html: receipt.html,
        category: "STORE_ORDER_RECEIPT",
      });
    } catch (emailErr) {
      console.error("Store order receipt email error:", emailErr);
    }

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (err) {
    console.error("Store checkout error:", err);
    return NextResponse.json(
      { error: "Unable to complete checkout right now." },
      { status: 500 }
    );
  }
}
