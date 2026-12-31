import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const SUPPORT_COOKIE = "ags_support_sid";
const MAX_STREAM_MS = 5 * 60 * 1000;

export async function GET(req: Request) {
  const rl = checkRateLimit(
    `support-sse:${getClientIp(req)}`,
    20,
    5 * 60 * 1000
  );
  if (!rl.allowed) {
    return new Response("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": String(rl.retryAfterSec) },
    });
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SUPPORT_COOKIE)?.value;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let lastSignature = "";
      let closed = false;

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(interval);
        clearTimeout(ttlTimer);
        try {
          controller.close();
        } catch {
          // ignore
        }
      };

      const sendSnapshot = async () => {
        if (closed || !sessionToken) return;
        try {
          const conv = await prisma.supportConversation.findUnique({
            where: { sessionToken },
            include: { messages: { orderBy: { createdAt: "asc" } } },
          });
          const msgs = conv?.messages || [];
          const sig = `${conv?.status || "BOT_ACTIVE"}:${msgs.length}:${
            conv?.assignedAgentName || ""
          }`;
          if (sig !== lastSignature) {
            lastSignature = sig;
            const payload = JSON.stringify({
              status: conv?.status || "BOT_ACTIVE",
              assignedAgentName: conv?.assignedAgentName || null,
              visitorEmail: conv?.visitorEmail || null,
              messages: msgs,
            });
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          }
        } catch {
          // ignore transient read errors
        }
      };

      const interval = setInterval(sendSnapshot, 2000);
      const ttlTimer = setTimeout(cleanup, MAX_STREAM_MS);

      await sendSnapshot();
      req.signal.addEventListener("abort", cleanup);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
