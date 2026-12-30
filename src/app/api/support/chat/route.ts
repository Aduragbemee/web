import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { generateConciergeReply } from "@/lib/supportEngine";

const messageSchema = z.object({
  sessionToken: z.string().min(8).max(120),
  content: z.string().trim().min(1, "Please enter a message.").max(1000),
  visitorName: z.string().trim().max(80).optional(),
  visitorEmail: z.string().trim().email().optional().or(z.literal("")),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionToken = searchParams.get("sessionToken");
  if (!sessionToken) {
    return NextResponse.json({ conversation: null, messages: [] });
  }

  const conversation = await prisma.supportConversation.findUnique({
    where: { sessionToken },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({
    conversation,
    messages: conversation?.messages || [],
  });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`support:${getClientIp(req)}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message." },
        { status: 400 }
      );
    }

    const { sessionToken, content, visitorName, visitorEmail } = parsed.data;

    let conversation = await prisma.supportConversation.findUnique({
      where: { sessionToken },
    });

    if (!conversation) {
      conversation = await prisma.supportConversation.create({
        data: {
          sessionToken,
          visitorName: visitorName || null,
          visitorEmail: visitorEmail || null,
        },
      });
    } else if (visitorName || visitorEmail) {
      conversation = await prisma.supportConversation.update({
        where: { id: conversation.id },
        data: {
          visitorName: visitorName || conversation.visitorName,
          visitorEmail: visitorEmail || conversation.visitorEmail,
        },
      });
    }

    const visitorMsg = await prisma.supportMessage.create({
      data: {
        conversationId: conversation.id,
        sender: "VISITOR",
        content,
      },
    });

    let botMsg = null;

    // If a live human agent has already taken over (NEEDS_HUMAN), don't spam bot replies
    if (conversation.status !== "NEEDS_HUMAN") {
      const ai = await generateConciergeReply(content);
      botMsg = await prisma.supportMessage.create({
        data: {
          conversationId: conversation.id,
          sender: "BOT",
          content: ai.reply,
        },
      });

      await prisma.supportConversation.update({
        where: { id: conversation.id },
        data: {
          topic: ai.topic,
          status: ai.escalateToHuman ? "NEEDS_HUMAN" : "BOT_ACTIVE",
        },
      });
    } else {
      await prisma.supportConversation.update({
        where: { id: conversation.id },
        data: { updatedAt: new Date() },
      });
    }

    return NextResponse.json(
      {
        success: true,
        visitorMessage: visitorMsg,
        botMessage: botMsg,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Support chat error:", err);
    return NextResponse.json(
      { error: "Unable to send message right now." },
      { status: 500 }
    );
  }
}
