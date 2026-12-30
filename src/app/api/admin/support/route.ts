import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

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
  if (!body.conversationId || !body.content?.trim()) {
    return NextResponse.json(
      { error: "Conversation ID and reply content are required." },
      { status: 400 }
    );
  }

  const message = await prisma.supportMessage.create({
    data: {
      conversationId: body.conversationId,
      sender: "AGENT",
      content: String(body.content).trim(),
    },
  });

  await prisma.supportConversation.update({
    where: { id: body.conversationId },
    data: { status: "NEEDS_HUMAN", updatedAt: new Date() },
  });

  await logAudit(
    session,
    "REPLY",
    "SupportConversation",
    `Sent live support reply`,
    body.conversationId
  );

  return NextResponse.json({ message }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const conversation = await prisma.supportConversation.update({
    where: { id: body.id },
    data: { status: body.status },
  });

  await logAudit(
    session,
    "UPDATE",
    "SupportConversation",
    `Updated support conversation status → ${conversation.status}`,
    conversation.id
  );

  return NextResponse.json({ conversation });
}
