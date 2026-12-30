import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { marketingCampaignTemplate } from "@/lib/emailTemplates";

const SEGMENTS = [
  "ALL",
  "NEWSLETTER",
  "VIP_LISTENING",
  "STORE_BUYERS",
  "PARTNERS",
] as const;

type MarketingSegment = (typeof SEGMENTS)[number];

const createCampaignSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required").max(200),
  previewText: z.string().trim().max(300).optional().nullable(),
  segment: z.enum(SEGMENTS).default("ALL"),
  bodyHtml: z.string().trim().min(1, "Campaign body is required"),
  sendNow: z.boolean().default(false),
});

function normalizeEmails(emails: Array<string | null | undefined>): string[] {
  const unique = new Set<string>();
  for (const raw of emails) {
    if (!raw) continue;
    const normalized = raw.trim().toLowerCase();
    if (normalized) {
      unique.add(normalized);
    }
  }
  return Array.from(unique);
}

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

async function resolveSegmentAudiences(): Promise<
  Record<MarketingSegment, string[]>
> {
  const [subscribers, rsvps, orders, donations] = await Promise.all([
    prisma.newsletterSubscriber.findMany({
      where: { unsubscribed: false },
      select: { email: true },
    }),
    prisma.listeningPartyRsvp.findMany({
      select: { email: true },
    }),
    prisma.storeOrder.findMany({
      select: { email: true },
    }),
    prisma.ministryDonation.findMany({
      select: { email: true },
    }),
  ]);

  const newsletter = normalizeEmails(subscribers.map((s) => s.email));
  const vipListening = normalizeEmails(rsvps.map((r) => r.email));
  const storeBuyers = normalizeEmails(orders.map((o) => o.email));
  const partners = normalizeEmails(donations.map((d) => d.email));
  const all = normalizeEmails([
    ...newsletter,
    ...vipListening,
    ...storeBuyers,
    ...partners,
  ]);

  return {
    NEWSLETTER: newsletter,
    VIP_LISTENING: vipListening,
    STORE_BUYERS: storeBuyers,
    PARTNERS: partners,
    ALL: all,
  };
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [audiences, campaigns, logs] = await Promise.all([
    resolveSegmentAudiences(),
    prisma.emailCampaign.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.emailLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const segmentCounts: Record<MarketingSegment, number> = {
    ALL: audiences.ALL.length,
    NEWSLETTER: audiences.NEWSLETTER.length,
    VIP_LISTENING: audiences.VIP_LISTENING.length,
    STORE_BUYERS: audiences.STORE_BUYERS.length,
    PARTNERS: audiences.PARTNERS.length,
  };

  return NextResponse.json({
    segmentCounts,
    campaigns,
    logs,
  });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid campaign payload.",
      },
      { status: 400 }
    );
  }

  const { subject, previewText, segment, bodyHtml, sendNow } = parsed.data;
  const audiences = await resolveSegmentAudiences();
  const recipients = audiences[segment];

  let campaign = await prisma.emailCampaign.create({
    data: {
      subject,
      previewText: previewText || null,
      segment,
      bodyHtml,
      status: "DRAFT",
      recipientCount: recipients.length,
      sentCount: 0,
      openCount: 0,
      createdByEmail: session.email,
    },
  });

  if (sendNow) {
    const baseUrl = getAppBaseUrl();
    let sentCount = 0;

    for (const recipientEmail of recipients) {
      const unsubscribeUrl = `${baseUrl}/api/email/unsubscribe?email=${encodeURIComponent(
        recipientEmail
      )}`;
      const { subject: renderedSubject, html } = marketingCampaignTemplate({
        subject,
        previewText: previewText ?? undefined,
        bodyHtml,
        unsubscribeUrl,
      });

      const result = await sendEmail({
        to: recipientEmail,
        subject: renderedSubject,
        html,
        category: "MARKETING",
        campaignId: campaign.id,
      });

      if (result.ok) {
        sentCount += 1;
      }
    }

    campaign = await prisma.emailCampaign.update({
      where: { id: campaign.id },
      data: {
        status: "SENT",
        sentCount,
        sentAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action: "SEND_CAMPAIGN",
        entityType: "EmailCampaign",
        entityId: campaign.id,
        summary: `Sent email campaign "${campaign.subject}" to ${segment} (${sentCount}/${recipients.length} delivered)`,
      },
    });
  } else {
    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action: "CREATE_DRAFT",
        entityType: "EmailCampaign",
        entityId: campaign.id,
        summary: `Saved draft email campaign "${campaign.subject}" for segment ${segment}`,
      },
    });
  }

  return NextResponse.json({ campaign }, { status: 201 });
}
