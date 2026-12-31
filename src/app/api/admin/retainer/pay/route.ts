import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { initializeCheckout } from "@/lib/payments";

interface PayRetainerBody {
  invoiceId?: string;
  provider?: "PAYSTACK" | "STRIPE";
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: PayRetainerBody;
  try {
    body = (await req.json()) as PayRetainerBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const invoiceId = body.invoiceId?.trim();
  const provider = body.provider;

  if (!invoiceId) {
    return NextResponse.json(
      { error: "invoiceId is required" },
      { status: 400 }
    );
  }

  if (provider !== "PAYSTACK" && provider !== "STRIPE") {
    return NextResponse.json(
      { error: "provider must be PAYSTACK or STRIPE" },
      { status: 400 }
    );
  }

  const invoice = await prisma.retainerInvoice.findUnique({
    where: { id: invoiceId },
  });

  if (!invoice) {
    return NextResponse.json(
      { error: "Retainer invoice not found" },
      { status: 404 }
    );
  }

  if (invoice.status === "PAID") {
    return NextResponse.json(
      { error: "Retainer invoice is already paid" },
      { status: 400 }
    );
  }

  try {
    const checkout = await initializeCheckout({
      provider,
      email: session.email,
      amount: invoice.amount,
      currency: invoice.currency,
      reference: invoice.invoiceNumber,
      callbackUrl: `${getSiteUrl()}/admin/retainer`,
      metadata: {
        type: "RETAINER_INVOICE",
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        title: invoice.title,
        reference: invoice.invoiceNumber,
      },
    });

    return NextResponse.json({
      mode: checkout.mode,
      authorizationUrl: checkout.authorizationUrl,
      reference: checkout.reference,
      message: checkout.message,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize checkout";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
