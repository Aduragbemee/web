import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { strictEmailSchema, checkAntiBot } from "@/lib/validation";

const newsletterSchema = z.object({
  email: strictEmailSchema,
  name: z.string().trim().max(100).optional(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `newsletter:${getClientIp(req)}`,
    10,
    10 * 60 * 1000
  );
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

    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      update: { name: parsed.data.name || undefined },
      create: {
        email: parsed.data.email,
        name: parsed.data.name || null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json(
      { error: "Unable to subscribe right now" },
      { status: 500 }
    );
  }
}
