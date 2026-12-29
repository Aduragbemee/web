import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const chatSchema = z.object({
  listeningPartyId: z.string().min(1),
  authorName: z.string().min(2, "Name is required").max(60),
  message: z.string().min(2, "Message is required").max(400),
  type: z.enum(["COMMENT", "PRAYER", "AMEN"]).default("COMMENT"),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const listeningPartyId = searchParams.get("listeningPartyId");
  if (!listeningPartyId) {
    return NextResponse.json({ messages: [] });
  }

  const messages = await prisma.listeningPartyMessage.findMany({
    where: { listeningPartyId },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
        { status: 400 }
      );
    }

    const msg = await prisma.listeningPartyMessage.create({
      data: parsed.data,
    });

    return NextResponse.json({ success: true, message: msg }, { status: 201 });
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json(
      { error: "Unable to post message" },
      { status: 500 }
    );
  }
}
