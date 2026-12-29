import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { coreApi } from "@/lib/core-api";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email address"),
  department: z
    .enum([
      "General Inquiry",
      "Press & Media",
      "Bookings Desk",
      "Ministry & Prayer",
    ])
    .default("General Inquiry"),
  message: z.string().min(10, "Please share a brief message"),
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
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact details" },
        { status: 400 }
      );
    }

    const deptMap: Record<string, "booking" | "press" | "management" | "other"> = {
      "Press & Media": "press",
      "Bookings Desk": "booking",
      "Ministry & Prayer": "management",
      "General Inquiry": "other",
    };

    try {
      const coreRes = await coreApi.submitBooking({
        inquiry_type: deptMap[parsed.data.department] || "other",
        full_name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        message: `[${parsed.data.department}] ${parsed.data.message}`,
      });
      return NextResponse.json(
        { success: true, id: coreRes.data.id, referenceCode: coreRes.data.reference_code, source: "core-api" },
        { status: 201 }
      );
    } catch (coreErr) {
      console.warn("Go core-api contact forward failed, falling back to local Prisma:", coreErr);
    }

    const record = await prisma.prayerRequest.create({
      data: {
        name: `${parsed.data.name} [${parsed.data.department}]`,
        email: parsed.data.email.toLowerCase(),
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
