import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";
import { sendEmail } from "@/lib/mailer";
import { listeningPartyPassTemplate } from "@/lib/emailTemplates";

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

    // Sync RSVP attendee into Go core-api fan club (non-blocking)
    try {
      await coreApi.subscribeNewsletter({
        email: parsed.data.email.toLowerCase(),
        full_name: parsed.data.fullName,
        source: "listening_party_rsvp",
      });
    } catch (coreErr) {
      console.warn("Go core-api RSVP subscriber sync skipped:", coreErr);
    }

    const rsvp = await prisma.listeningPartyRsvp.create({
      data: {
        listeningPartyId: parsed.data.listeningPartyId,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        city: parsed.data.city || null,
        passCode,
      },
    });

    try {
      const party = await prisma.listeningParty.findUnique({
        where: { id: rsvp.listeningPartyId },
        select: { title: true, scheduledAt: true },
      });

      const scheduledAt = party?.scheduledAt
        ? party.scheduledAt.toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : "Upcoming";

      const passEmail = listeningPartyPassTemplate({
        fullName: rsvp.fullName,
        partyTitle: party?.title || "Exclusive Listening Party",
        scheduledAt,
        passCode: rsvp.passCode,
      });

      await sendEmail({
        to: rsvp.email,
        subject: passEmail.subject,
        html: passEmail.html,
        category: "LISTENING_PARTY_PASS",
      });
    } catch (emailErr) {
      console.error("Listening party pass email error:", emailErr);
    }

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
