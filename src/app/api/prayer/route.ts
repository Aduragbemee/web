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

const prayerSchema = z.object({
  name: strictNameSchema,
  email: strictEmailSchema.optional().or(z.literal("")),
  category: z.enum(["PRAYER", "TESTIMONY"]).default("PRAYER"),
  message: strictTextSchema(10, 1500),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`prayer:${getClientIp(req)}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const bot = checkAntiBot(body);
    if (!bot.ok) {
      return NextResponse.json({ error: bot.message }, { status: 400 });
    }

    const parsed = prayerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields below.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const record = await prisma.prayerRequest.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email || null,
        category: parsed.data.category,
        message: parsed.data.message,
        isPublic: false,
      },
    });

    return NextResponse.json({ success: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error("Prayer request error:", err);
    return NextResponse.json(
      { error: "Unable to submit right now. Please try again." },
      { status: 500 }
    );
  }
}
