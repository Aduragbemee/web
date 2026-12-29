import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const prayerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  category: z.enum(["PRAYER", "TESTIMONY"]).default("PRAYER"),
  message: z.string().min(8, "Please share your prayer request or testimony"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = prayerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission" },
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
      { error: "Unable to submit right now" },
      { status: 500 }
    );
  }
}
