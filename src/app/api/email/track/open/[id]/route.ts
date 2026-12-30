import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const TRANSPARENT_GIF = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (id) {
    try {
      const log = await prisma.emailLog.findUnique({
        where: { id },
        select: { id: true, openedAt: true, campaignId: true },
      });

      if (log && log.openedAt === null) {
        await prisma.emailLog.update({
          where: { id: log.id },
          data: { openedAt: new Date() },
        });

        if (log.campaignId) {
          await prisma.emailCampaign.update({
            where: { id: log.campaignId },
            data: { openCount: { increment: 1 } },
          });
        }
      }
    } catch {
      // Tracking pixel must always return cleanly even if DB lookup fails
    }
  }

  return new NextResponse(TRANSPARENT_GIF, {
    status: 200,
    headers: {
      "Content-Type": "image/gif",
      "Content-Length": String(TRANSPARENT_GIF.length),
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
