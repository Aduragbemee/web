import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";

const prayerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  category: z.enum(["PRAYER", "TESTIMONY"]).default("PRAYER"),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters for your prayer or testimony."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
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

    try {
      const coreRes = await coreApi.submitBooking({
        inquiry_type: "other",
        full_name: parsed.data.name,
        email: parsed.data.email ? parsed.data.email.toLowerCase() : "prayer@aduragbemeesings.com",
        message: `[${parsed.data.category}] ${parsed.data.message}`,
      });
      return NextResponse.json(
        { success: true, id: coreRes.data.id, referenceCode: coreRes.data.reference_code, source: "core-api" },
        { status: 201 }
      );
    } catch (coreErr) {
      console.warn("Go core-api prayer forward failed, falling back to local Prisma:", coreErr);
    }

    const record = await prisma.prayerRequest.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email ? parsed.data.email.toLowerCase() : null,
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
