import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { marketingCampaignTemplate } from "@/lib/emailTemplates";
import { sanitizeEmailHtml, sanitizeText } from "@/lib/sanitize";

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
  headline: z.string().trim().max(200).optional().nullable(),
  previewText: z.string().trim().max(300).optional().nullable(),
  logoUrl: z.string().trim().max(500).optional().nullable(),
  headerImageUrl: z.string().trim().max(500).optional().nullable(),
  ctaLabel: z.string().trim().max(80).optional().nullable(),
  ctaUrl: z.string().trim().max(500).optional().nullable(),
  segment: z.enum(SEGMENTS).optional(),
  segments: z.array(z.enum(SEGMENTS)).min(1).optional(),
  bodyHtml: z.string().trim().min(1, "Campaign body is required"),
  sendNow: z.boolean().default(false),
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmails(emails: Array<string | null | undefined>): string[] {
  const unique = new Set<string>();
  for (const raw of emails) {
    if (!raw) continue;
    const normalized = raw.trim().toLowerCase();
    if (normalized && EMAIL_REGEX.test(normalized)) {
      unique.add(normalized);
    }
  }
  return Array.from(unique);
}

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3005"
  ).replace(/\/+$/, "");
}

function toAbsoluteUrl(url: string | null | undefined, baseUrl: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${baseUrl}${trimmed}`;
  }
  return `${baseUrl}/${trimmed}`;
}

async function resolveSegmentAudiences(): Promise<
  Record<MarketingSegment, string[]>
> {
  const [subscribers, unsubscribedRows, rsvps, orders, donations] =
    await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where: { unsubscribed: false },
        select: { email: true },
      }),
      prisma.newsletterSubscriber.findMany({
        where: { unsubscribed: true },
        select: { email: true },
      }),
      prisma.listeningPartyRsvp.findMany({ select: { email: true } }),
      prisma.storeOrder.findMany({ select: { email: true } }),
      prisma.ministryDonation.findMany({ select: { email: true } }),
    ]);

  const unsubscribedSet = new Set(
    unsubscribedRows.map((u) => u.email.trim().toLowerCase())
  );
  const filterActive = (list: string[]) =>
    list.filter((e) => !unsubscribedSet.has(e));

  const newsletter = normalizeEmails(subscribers.map((s) => s.email));
  const vipListening = filterActive(normalizeEmails(rsvps.map((r) => r.email)));
  const storeBuyers = filterActive(normalizeEmails(orders.map((o) => o.email)));
  const partners = filterActive(normalizeEmails(donations.map((d) => d.email)));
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
    prisma.emailCampaign.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  const segmentCounts: Record<MarketingSegment, number> = {
    ALL: audiences.ALL.length,
    NEWSLETTER: audiences.NEWSLETTER.length,
    VIP_LISTENING: audiences.VIP_LISTENING.length,
    STORE_BUYERS: audiences.STORE_BUYERS.length,
    PARTNERS: audiences.PARTNERS.length,
  };

  return NextResponse.json({ segmentCounts, campaigns, logs });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Handle CSV / Bulk Contact List Import
  if (body?.action === "IMPORT_CONTACTS") {
    const rawContacts = Array.isArray(body.contacts) ? body.contacts : [];
    let imported = 0;
    let skipped = 0;
    let invalid = 0;

    for (const item of rawContacts.slice(0, 2000)) {
      const email = sanitizeText(
        typeof item === "string" ? item : (item as { email?: string })?.email,
        160
      ).toLowerCase();
      const name =
        typeof item === "object" && item !== null
          ? sanitizeText((item as { name?: string }).name || "", 120) || null
          : null;

      if (!EMAIL_REGEX.test(email)) {
        invalid += 1;
        continue;
      }

      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { email },
        select: { id: true, unsubscribed: true },
      });

      if (existing) {
        skipped += 1;
        continue;
      }

      await prisma.newsletterSubscriber.create({
        data: { email, name, unsubscribed: false },
      });
      imported += 1;
    }

    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action: "IMPORT_EMAIL_CONTACTS",
        entityType: "NewsletterSubscriber",
        summary: `Imported ${imported} email contacts (${skipped} existing, ${invalid} invalid)`,
      },
    });

    return NextResponse.json({ ok: true, imported, skipped, invalid });
  }

  const parsed = createCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid campaign payload." },
      { status: 400 }
    );
  }

  const {
    subject,
    headline,
    previewText,
    logoUrl,
    headerImageUrl,
    ctaLabel,
    ctaUrl,
    segment,
    segments,
    bodyHtml,
    sendNow,
  } = parsed.data;

  const selectedSegments: MarketingSegment[] =
    segments && segments.length > 0 ? segments : [segment || "ALL"];
  const segmentLabel = selectedSegments.join(", ");

  const audiences = await resolveSegmentAudiences();
  const recipients = normalizeEmails(
    selectedSegments.flatMap((seg) => audiences[seg] || [])
  );

  const baseUrl = getAppBaseUrl();
  const cleanBodyHtml = sanitizeEmailHtml(bodyHtml).replace(
    /src="(\/uploads\/[^"]+)"/g,
    `src="${baseUrl}$1"`
  );

  let campaign = await prisma.emailCampaign.create({
    data: {
      subject: sanitizeText(subject, 200),
      previewText: previewText ? sanitizeText(previewText, 300) : null,
      segment: segmentLabel,
      bodyHtml: cleanBodyHtml,
      status: "DRAFT",
      recipientCount: recipients.length,
      sentCount: 0,
      openCount: 0,
      createdByEmail: session.email,
    },
  });

  if (sendNow) {
    let sentCount = 0;
    let lastError: string | undefined;
    const absLogoUrl = toAbsoluteUrl(logoUrl, baseUrl);
    const absHeaderImg = toAbsoluteUrl(headerImageUrl, baseUrl);
    const absCtaUrl = toAbsoluteUrl(ctaUrl, baseUrl);

    for (const recipientEmail of recipients) {
      const unsubscribeUrl = `${baseUrl}/api/email/unsubscribe?email=${encodeURIComponent(
        recipientEmail
      )}`;
      const { subject: renderedSubject, html } = marketingCampaignTemplate({
        subject: campaign.subject,
        headline: headline ? sanitizeText(headline, 200) : campaign.subject,
        previewText: campaign.previewText,
        logoUrl: absLogoUrl,
        headerImageUrl: absHeaderImg,
        bodyHtml: cleanBodyHtml,
        ctaLabel: ctaLabel ? sanitizeText(ctaLabel, 80) : undefined,
        ctaUrl: absCtaUrl,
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
      } else if (result.error) {
        lastError = result.error;
      }
    }

    const finalStatus =
      recipients.length > 0 && sentCount === 0 ? "FAILED" : "SENT";

    campaign = await prisma.emailCampaign.update({
      where: { id: campaign.id },
      data: {
        status: finalStatus,
        sentCount,
        sentAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action: "SEND_EMAIL_CAMPAIGN",
        entityType: "EmailCampaign",
        entityId: campaign.id,
        summary: `Campaign "${campaign.subject}" ${finalStatus.toLowerCase()} (${sentCount}/${recipients.length} delivered · ${segmentLabel})`,
      },
    });

    if (finalStatus === "FAILED") {
      return NextResponse.json(
        {
          error: `Email delivery failed: ${lastError || "SMTP server unreachable"}. Run "make dev-up" to start Mailpit or set RESEND_API_KEY.`,
          campaign,
        },
        { status: 502 }
      );
    }
  } else {
    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action: "CREATE_EMAIL_CAMPAIGN_DRAFT",
        entityType: "EmailCampaign",
        entityId: campaign.id,
        summary: `Saved draft campaign "${campaign.subject}" (${segmentLabel})`,
      },
    });
  }

  return NextResponse.json({ campaign }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");
  const id = searchParams.get("id");

  if (action === "clear-failed") {
    const [logs, camps] = await Promise.all([
      prisma.emailLog.deleteMany({ where: { status: "FAILED" } }),
      prisma.emailCampaign.deleteMany({ where: { status: "FAILED" } }),
    ]);
    return NextResponse.json({
      ok: true,
      clearedLogs: logs.count,
      clearedCampaigns: camps.count,
    });
  }

  if (id) {
    await prisma.emailCampaign.delete({ where: { id } }).catch(() => null);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Provide id or action=clear-failed." }, { status: 400 });
}
