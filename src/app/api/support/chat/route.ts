import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { strictTextSchema, strictEmailSchema } from "@/lib/validation";
import { generateConciergeReply } from "@/lib/supportEngine";
import { notifyOnCallAgents } from "@/lib/agentAlerts";

const SUPPORT_COOKIE = "ags_support_sid";

const messageSchema = z.object({
  content: strictTextSchema(1, 1000).optional(),
  visitorName: z.string().trim().max(80).optional(),
  visitorEmail: strictEmailSchema.optional().or(z.literal("")),
});

export async function GET() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SUPPORT_COOKIE)?.value;
  if (!sessionToken) {
    return NextResponse.json({ conversation: null, messages: [] });
  }

  const conversation = await prisma.supportConversation.findUnique({
    where: { sessionToken },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({
    conversation: conversation
      ? {
          id: conversation.id,
          status: conversation.status,
          topic: conversation.topic,
          visitorEmail: conversation.visitorEmail,
          assignedAgentName: conversation.assignedAgentName,
        }
      : null,
    messages: conversation?.messages || [],
  });
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(SUPPORT_COOKIE);
  return res;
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
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const { content, visitorName, visitorEmail } = parsed.data;
    if (!content && !visitorEmail && !visitorName) {
      return NextResponse.json(
        { error: "Message or contact info is required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    let sessionToken = cookieStore.get(SUPPORT_COOKIE)?.value;
    let issuedNewCookie = false;

    if (!sessionToken) {
      sessionToken = `ags-${randomUUID()}`;
      issuedNewCookie = true;
    }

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

    let visitorMsg = null;
    let botMsg = null;
    let nextStatus = conversation.status;

    if (content) {
      visitorMsg = await prisma.supportMessage.create({
        data: {
          conversationId: conversation.id,
          sender: "VISITOR",
          content,
        },
      });

      if (conversation.status !== "NEEDS_HUMAN") {
        const ai = await generateConciergeReply(content);
        botMsg = await prisma.supportMessage.create({
          data: {
            conversationId: conversation.id,
            sender: "BOT",
            content: ai.reply,
          },
        });

        nextStatus = ai.escalateToHuman ? "NEEDS_HUMAN" : "BOT_ACTIVE";
        await prisma.supportConversation.update({
          where: { id: conversation.id },
          data: { topic: ai.topic, status: nextStatus },
        });

        if (ai.escalateToHuman) {
          void notifyOnCallAgents({
            conversationId: conversation.id,
            topic: ai.topic,
            visitorName: conversation.visitorName,
            message: content,
          });
        }
      } else {
        await prisma.supportConversation.update({
          where: { id: conversation.id },
          data: { updatedAt: new Date() },
        });
        void notifyOnCallAgents({
          conversationId: conversation.id,
          topic: conversation.topic,
          visitorName: conversation.visitorName,
          message: content,
        });
      }
    }

    const res = NextResponse.json(
      {
        success: true,
        status: nextStatus,
        visitorMessage: visitorMsg,
        botMessage: botMsg,
      },
      { status: 201 }
    );

    if (issuedNewCookie) {
      res.cookies.set(SUPPORT_COOKIE, sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return res;
  } catch (err) {
    console.error("Support chat error:", err);
    return NextResponse.json(
      { error: "Unable to send message right now." },
      { status: 500 }
    );
  }
}
