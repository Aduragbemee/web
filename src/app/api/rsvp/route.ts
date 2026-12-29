import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const rsvpSchema = z.object({
  listeningPartyId: z.string().min(1),
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  city: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RSVP details" },
        { status: 400 }
      );
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const passCode = `AGS-LP-${randomCode}`;

    const rsvp = await prisma.listeningPartyRsvp.create({
      data: {
        listeningPartyId: parsed.data.listeningPartyId,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        city: parsed.data.city || null,
        passCode,
      },
    });

    return NextResponse.json(
      { success: true, passCode: rsvp.passCode, rsvp },
      { status: 201 }
    );
  } catch (err) {
    console.error("RSVP error:", err);
    return NextResponse.json(
      { error: "Unable to complete RSVP" },
      { status: 500 }
    );
  }
}
