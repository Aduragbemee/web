import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { requiredPhoneSchema } from "@/lib/validation";
import { coreApi } from "@/lib/core-api";

const bookingSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, "Please enter the church or organization name."),
  contactName: z
    .string()
    .trim()
    .min(2, "Please enter the primary contact person's name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: requiredPhoneSchema,
  eventType: z.enum([
    "Church Service",
    "Concert / Worship Night",
    "Conference / Convention",
    "International Tour",
    "Private / Special Event",
  ]),
  eventDate: z
    .string()
    .trim()
    .min(4, "Please select a proposed event date.")
    .refine((val) => {
      const parsed = new Date(val);
      if (Number.isNaN(parsed.getTime())) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return parsed >= today;
    }, "Event date must be today or a future date."),
  city: z.string().trim().min(2, "Please enter the event city."),
  country: z.string().trim().min(2, "Please enter the event country."),
  expectedAttendance: z
    .string()
    .trim()
    .min(1, "Please provide an estimated attendance.")
    .regex(/^[\d,.\s+-]+$/, "Please enter a numeric attendance estimate (e.g. 500 or 1,500)."),
  ticketingType: z.enum([
    "Free Entry",
    "Ticketed Event",
    "Registration Required",
  ]),
  details: z
    .string()
    .trim()
    .min(15, "Please share at least 15 characters describing the event vision."),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`bookings:${getClientIp(req)}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields below.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Forward to Go core-api first; fall back to local Prisma if core-api is offline
    try {
      const eventDateISO = new Date(parsed.data.eventDate).toISOString().slice(0, 10);
      const coreRes = await coreApi.submitBooking({
        inquiry_type: "booking",
        full_name: parsed.data.contactName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        organization: parsed.data.organizationName,
        event_date: eventDateISO,
        event_location: `${parsed.data.city}, ${parsed.data.country}`,
        budget_range: `${parsed.data.ticketingType} | Est. Attendance: ${parsed.data.expectedAttendance}`,
        message: `[${parsed.data.eventType}] ${parsed.data.details}`,
      });
      return NextResponse.json(
        {
          success: true,
          referenceCode: coreRes.data.reference_code,
          id: coreRes.data.id,
          source: "core-api",
        },
        { status: 201 }
      );
    } catch (coreErr) {
      console.warn("Go core-api booking forward failed, falling back to local Prisma:", coreErr);
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const referenceCode = `AGS-${new Date().getFullYear()}-${randomNum}`;

    const booking = await prisma.booking.create({
      data: {
        ...parsed.data,
        email: parsed.data.email.toLowerCase(),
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
      { error: "Unable to submit booking request right now. Please try again." },
      { status: 500 }
    );
  }
}
