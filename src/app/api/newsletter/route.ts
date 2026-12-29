import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    try {
      await coreApi.subscribeNewsletter({
        email: parsed.data.email.toLowerCase(),
        full_name: parsed.data.name,
        source: "web_newsletter",
      });
      return NextResponse.json({ success: true, source: "core-api" });
    } catch (coreErr) {
      console.warn("Go core-api newsletter forward failed, falling back to local Prisma:", coreErr);
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email.toLowerCase() },
      update: { name: parsed.data.name || undefined },
      create: {
        email: parsed.data.email.toLowerCase(),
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
