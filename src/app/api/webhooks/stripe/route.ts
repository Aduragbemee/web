import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyStripeSignature } from "@/lib/payments";
import { sendEmail } from "@/lib/mailer";
import {
  partnershipReceiptTemplate,
  storeOrderStatusTemplate,
} from "@/lib/emailTemplates";

interface StripeWebhookPayload {
  type?: string;
  data?: {
    object?: {
      client_reference_id?: string | null;
      metadata?: Record<string, string | undefined>;
    };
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
  const signature = req.headers.get("stripe-signature");

  if (!verifyStripeSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature" },
      { status: 401 }
    );
  }

  let event: StripeWebhookPayload;
  try {
    event = JSON.parse(rawBody) as StripeWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const sessionObj = event.data?.object;
    const reference = (
      sessionObj?.client_reference_id ||
      sessionObj?.metadata?.reference ||
      ""
    ).trim();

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
            note: "Your payment via Stripe has been confirmed.",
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
              actorEmail: "webhook@stripe.com",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "STORE_ORDER",
              entityId: storeOrder.id,
              summary: `Stripe checkout.session.completed settled StoreOrder ${storeOrder.orderNumber}`,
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
              actorEmail: "webhook@stripe.com",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "MINISTRY_DONATION",
              entityId: donation.id,
              summary: `Stripe checkout.session.completed settled MinistryDonation ${donation.referenceCode}`,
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
              paymentMethod: "STRIPE",
              paymentRef: reference,
            },
          });

          await prisma.auditLog.create({
            data: {
              actorEmail: "webhook@stripe.com",
              actorRole: "SYSTEM",
              action: "PAYMENT_SETTLED",
              entityType: "RETAINER_INVOICE",
              entityId: invoice.id,
              summary: `Stripe checkout.session.completed settled RetainerInvoice ${invoice.invoiceNumber}`,
            },
          });
        }

        return NextResponse.json({ received: true });
      }
    }
  }

  return NextResponse.json({ received: true });
}
