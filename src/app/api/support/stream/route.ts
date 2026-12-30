import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionToken = searchParams.get("sessionToken");

  if (!sessionToken) {
    return new Response("Missing sessionToken", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let lastCount = -1;
      let closed = false;

      const sendSnapshot = async () => {
        if (closed) return;
        try {
          const conv = await prisma.supportConversation.findUnique({
            where: { sessionToken },
            include: { messages: { orderBy: { createdAt: "asc" } } },
          });
          const msgs = conv?.messages || [];
          if (msgs.length !== lastCount) {
            lastCount = msgs.length;
            const payload = JSON.stringify({
              status: conv?.status || "BOT_ACTIVE",
              messages: msgs,
            });
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          }
        } catch {
          // ignore transient read errors
        }
      };

      await sendSnapshot();
      const interval = setInterval(sendSnapshot, 2000);

      req.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          // ignore
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
