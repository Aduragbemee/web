import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaystackSignature } from "@/lib/payments";
import { sendEmail } from "@/lib/mailer";
import {
  partnershipReceiptTemplate,
  storeOrderStatusTemplate,
} from "@/lib/emailTemplates";

interface PaystackWebhookPayload {
  event?: string;
  data?: {
    reference?: string;
    amount?: number;
    currency?: string;
  };
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid Paystack webhook signature" },
      { status: 401 }
    );
  }

  let payload: PaystackWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PaystackWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  if (payload.event === "charge.success") {
    const reference = payload.data?.reference?.trim();
    if (reference) {
      const siteUrl = getSiteUrl();

      // 1. Reconcile StoreOrder
      const storeOrder = await prisma.storeOrder.findUnique({
        where: { orderNumber: reference },
      });

      if (storeOrder) {
        if (storeOrder.status !== "PAID") {
          await prisma.storeOrder.update({
            where: { id: storeOrder.id },
            data: { status: "PAID" },
          });

          const template = storeOrderStatusTemplate({
            customerName: storeOrder.customerName,
            orderNumber: storeOrder.orderNumber,
            status: "PAID",
            note: "Your payment via Paystack has been confirmed.",
            storeUrl: `${siteUrl}/store`,
          });

          await sendEmail({
            to: storeOrder.email,
            subject: template.subject,
            html: template.html,
            category: "STORE_ORDER",
          });

          await prisma.auditLog.create({
            data: {
              actorEmail: "webhook@paystack.co",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "STORE_ORDER",
              entityId: storeOrder.id,
              summary: `Paystack charge.success settled StoreOrder ${storeOrder.orderNumber}`,
            },
          });
        }

        return NextResponse.json({ received: true });
      }

      // 2. Reconcile MinistryDonation
      const donation = await prisma.ministryDonation.findUnique({
        where: { referenceCode: reference },
      });

      if (donation) {
        if (donation.status !== "COMPLETED") {
          await prisma.ministryDonation.update({
            where: { id: donation.id },
            data: { status: "COMPLETED" },
          });

          const template = partnershipReceiptTemplate({
            partnerName: donation.partnerName,
            referenceCode: donation.referenceCode,
            tier: donation.tier,
            frequency: donation.frequency,
            currency: donation.currency,
            amount: donation.amount,
            portalUrl: `${siteUrl}/partnership`,
          });

          await sendEmail({
            to: donation.email,
            subject: template.subject,
            html: template.html,
            category: "PARTNERSHIP",
          });

          await prisma.auditLog.create({
            data: {
              actorEmail: "webhook@paystack.co",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "MINISTRY_DONATION",
              entityId: donation.id,
              summary: `Paystack charge.success settled MinistryDonation ${donation.referenceCode}`,
            },
          });
        }

        return NextResponse.json({ received: true });
      }

      // 3. Reconcile RetainerInvoice
      const invoice = await prisma.retainerInvoice.findUnique({
        where: { invoiceNumber: reference },
      });

      if (invoice) {
        if (invoice.status !== "PAID") {
          await prisma.retainerInvoice.update({
            where: { id: invoice.id },
            data: {
              status: "PAID",
              paidAt: new Date(),
              paymentMethod: "PAYSTACK",
              paymentRef: reference,
            },
          });

          await prisma.auditLog.create({
            data: {
              actorEmail: "webhook@paystack.co",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "RETAINER_INVOICE",
              entityId: invoice.id,
              summary: `Paystack charge.success settled RetainerInvoice ${invoice.invoiceNumber}`,
            },
          });
        }

        return NextResponse.json({ received: true });
      }
    }
  }

  return NextResponse.json({ received: true });
}
