import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  strictNameSchema,
  strictEmailSchema,
  strictTextSchema,
  checkAntiBot,
} from "@/lib/validation";

const contactSchema = z.object({
  name: strictNameSchema,
  email: strictEmailSchema,
  department: z
    .enum([
      "General Inquiry",
      "Press & Media",
      "Bookings Desk",
      "Ministry & Prayer",
    ])
    .default("General Inquiry"),
  message: strictTextSchema(10, 1500),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`contact:${getClientIp(req)}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const bot = checkAntiBot(body);
    if (!bot.ok) {
      return NextResponse.json({ error: bot.message }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid contact details",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const record = await prisma.prayerRequest.create({
      data: {
        name: `${parsed.data.name} [${parsed.data.department}]`,
        email: parsed.data.email,
        category: "PRAYER",
        message: parsed.data.message,
        isPublic: false,
      },
    });

    return NextResponse.json({ success: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Unable to send message right now" },
      { status: 500 }
    );
  }
}
