import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bookingSchema = z.object({
  organizationName: z.string().min(2, "Organization or church name is required"),
  contactName: z.string().min(2, "Contact person is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(6, "Phone number is required"),
  eventType: z.string().min(2, "Event type is required"),
  eventDate: z.string().min(4, "Event date is required"),
  city: z.string().min(2, "City is required"),
  country: z.string().min(2, "Country is required"),
  expectedAttendance: z.string().min(1, "Expected attendance is required"),
  ticketingType: z.string().min(2, "Ticketing type is required"),
  details: z.string().min(10, "Please share brief details about the event"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const referenceCode = `AGS-${new Date().getFullYear()}-${randomNum}`;

    const booking = await prisma.booking.create({
      data: {
        ...parsed.data,
        referenceCode,
      },
    });

    return NextResponse.json(
      {
        success: true,
        referenceCode: booking.referenceCode,
        id: booking.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Booking submission error:", err);
    return NextResponse.json(
      { error: "Unable to submit booking request" },
      { status: 500 }
    );
  }
}
