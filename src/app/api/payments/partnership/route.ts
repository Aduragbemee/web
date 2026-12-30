import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { optionalPhoneSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/mailer";
import { partnershipReceiptTemplate } from "@/lib/emailTemplates";

const partnershipSchema = z.object({
  partnerName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: optionalPhoneSchema,
  tier: z.string().trim().min(2),
  frequency: z.enum(["MONTHLY", "ONE_TIME"]).default("MONTHLY"),
  currency: z.enum(["NGN", "USD", "GBP", "EUR"]).default("NGN"),
  amount: z.number().positive("Please enter a valid amount.").max(100_000_000, "Amount exceeds maximum allowed."),
  paymentMethod: z
    .enum(["PAYSTACK", "BANK_TRANSFER", "CARD_INTERNATIONAL"])
    .default("PAYSTACK"),
  note: z.string().trim().max(300).optional(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`partnership:${getClientIp(req)}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = partnershipSchema.safeParse({
      ...body,
      amount: Number(body.amount),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const referenceCode = `AGS-GIV-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;

    const donation = await prisma.ministryDonation.create({
      data: {
        referenceCode,
        partnerName: parsed.data.partnerName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        tier: parsed.data.tier,
        frequency: parsed.data.frequency,
        currency: parsed.data.currency,
        amount: parsed.data.amount,
        paymentMethod: parsed.data.paymentMethod,
        note: parsed.data.note || null,
      },
    });

    // Live Paystack initialization when PAYSTACK_SECRET_KEY is configured
    let authorizationUrl: string | null = null;
    if (
      parsed.data.paymentMethod === "PAYSTACK" &&
      process.env.PAYSTACK_SECRET_KEY
    ) {
      try {
        const psRes = await fetch(
          "https://api.paystack.co/transaction/initialize",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: donation.email,
              amount: Math.round(donation.amount * 100), // kobo / cents
              currency: donation.currency,
              reference: donation.referenceCode,
              metadata: {
                partnerName: donation.partnerName,
                tier: donation.tier,
                frequency: donation.frequency,
              },
            }),
          }
        );
        const psData = await psRes.json();
        if (psRes.ok && psData?.data?.authorization_url) {
          authorizationUrl = psData.data.authorization_url;
        }
      } catch (psErr) {
        console.error("Paystack init warning:", psErr);
      }
    }

    try {
      const receipt = partnershipReceiptTemplate({
        partnerName: donation.partnerName,
        referenceCode: donation.referenceCode,
        tier: donation.tier,
        frequency: donation.frequency,
        currency: donation.currency,
        amount: donation.amount,
      });

      await sendEmail({
        to: donation.email,
        subject: receipt.subject,
        html: receipt.html,
        category: "PARTNERSHIP_RECEIPT",
      });
    } catch (emailErr) {
      console.error("Partnership receipt email error:", emailErr);
    }

    return NextResponse.json(
      {
        success: true,
        referenceCode: donation.referenceCode,
        authorizationUrl,
        donation,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Partnership payment error:", err);
    return NextResponse.json(
      { error: "Unable to process partnership right now." },
      { status: 500 }
    );
  }
}
