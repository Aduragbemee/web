import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const replySchema = z.object({
  conversationId: z.string().min(1),
  content: z.string().trim().min(1).max(2000),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["BOT_ACTIVE", "NEEDS_HUMAN", "RESOLVED"]).optional(),
  claim: z.boolean().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.supportConversation.findMany({
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: [{ updatedAt: "desc" }],
  });

  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = replySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Conversation ID and reply content are required." },
      { status: 400 }
    );
  }

  const exists = await prisma.supportConversation.findUnique({
    where: { id: parsed.data.conversationId },
  });
  if (!exists) {
    return NextResponse.json(
      { error: "Conversation not found." },
      { status: 404 }
    );
  }

  const message = await prisma.supportMessage.create({
    data: {
      conversationId: parsed.data.conversationId,
      sender: "AGENT",
      content: parsed.data.content,
    },
  });

  await prisma.supportConversation.update({
    where: { id: parsed.data.conversationId },
    data: {
      status: "NEEDS_HUMAN",
      assignedAgentEmail: session.email,
      assignedAgentName: session.name,
      updatedAt: new Date(),
    },
  });

  await logAudit(
    session,
    "REPLY",
    "SupportConversation",
    `Sent live support reply`,
    parsed.data.conversationId
  );

  return NextResponse.json({ message }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const exists = await prisma.supportConversation.findUnique({
    where: { id: parsed.data.id },
  });
  if (!exists) {
    return NextResponse.json(
      { error: "Conversation not found." },
      { status: 404 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.status) data.status = parsed.data.status;
  if (parsed.data.claim) {
    data.assignedAgentEmail = session.email;
    data.assignedAgentName = session.name;
  }

  const conversation = await prisma.supportConversation.update({
    where: { id: parsed.data.id },
    data,
  });

  await logAudit(
    session,
    "UPDATE",
    "SupportConversation",
    `Updated support conversation → ${conversation.status}`,
    conversation.id
  );

  return NextResponse.json({ conversation });
}
