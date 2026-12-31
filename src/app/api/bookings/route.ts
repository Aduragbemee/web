import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  requiredPhoneSchema,
  strictNameSchema,
  strictEmailSchema,
  strictTextSchema,
  checkAntiBot,
} from "@/lib/validation";
import { coreApi } from "@/lib/core-api";
import { sendEmail } from "@/lib/mailer";
import {
  bookingConfirmationTemplate,
  bookingAdminAlertTemplate,
} from "@/lib/emailTemplates";

const bookingSchema = z.object({
  organizationName: strictNameSchema,
  contactName: strictNameSchema,
  email: strictEmailSchema,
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
  details: strictTextSchema(15, 2000),
});

type BookingInput = z.infer<typeof bookingSchema>;

async function sendBookingEmails(referenceCode: string, data: BookingInput) {
  try {
    const requesterEmail = data.email.toLowerCase();
    const settings = await prisma.siteSettings.findFirst({
      select: { bookingEmail: true },
    });
    const adminEmail = settings?.bookingEmail || "bookings@aduragbemeesings.com";

    const confirmation = bookingConfirmationTemplate({
      contactName: data.contactName,
      organizationName: data.organizationName,
      referenceCode,
      eventType: data.eventType,
      eventDate: data.eventDate,
      city: data.city,
      country: data.country,
    });

    const adminAlert = bookingAdminAlertTemplate({
      referenceCode,
      organizationName: data.organizationName,
      contactName: data.contactName,
      email: requesterEmail,
      phone: data.phone,
      eventType: data.eventType,
      eventDate: data.eventDate,
      city: data.city,
      country: data.country,
      expectedAttendance: data.expectedAttendance,
    });

    await Promise.allSettled([
      sendEmail({
        to: requesterEmail,
        subject: confirmation.subject,
        html: confirmation.html,
        category: "BOOKING_CONFIRMATION",
      }),
      sendEmail({
        to: adminEmail,
        subject: adminAlert.subject,
        html: adminAlert.html,
        category: "BOOKING_ADMIN_ALERT",
      }),
    ]);
  } catch (emailErr) {
    console.error("Booking notification email error:", emailErr);
  }
}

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
    const bot = checkAntiBot(body);
    if (!bot.ok) {
      return NextResponse.json({ error: bot.message }, { status: 400 });
    }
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
      await sendBookingEmails(coreRes.data.reference_code, parsed.data);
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

    await sendBookingEmails(booking.referenceCode, parsed.data);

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
