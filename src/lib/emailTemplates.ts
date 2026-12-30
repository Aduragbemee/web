interface EmailLayoutOptions {
  title: string;
  previewText?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl?: string;
  includeTrackingPixel?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderBrandedEmail({
  title,
  previewText,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  unsubscribeUrl,
  includeTrackingPixel = false,
}: EmailLayoutOptions): string {
  const safePreview = previewText ? escapeHtml(previewText) : "";
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `
        <div style="margin: 28px 0 12px 0; text-align: left;">
          <a
            href="${escapeHtml(ctaUrl)}"
            style="display: inline-block; background-color: #F26B0F; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; letter-spacing: 0.04em; padding: 13px 26px; border-radius: 9999px;"
          >
            ${escapeHtml(ctaLabel)}
          </a>
        </div>
      `
      : "";

  const unsubscribeBlock = unsubscribeUrl
    ? `<p style="margin: 8px 0 0 0; font-size: 11px; color: #6B7280;">
         Prefer fewer emails? <a href="${escapeHtml(unsubscribeUrl)}" style="color: #061C1C; text-decoration: underline;">Unsubscribe</a>
       </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #EAE4D7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #061C1C;">
    ${
      safePreview
        ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreview}</div>`
        : ""
    }
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #EAE4D7; padding: 32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #F3EEE3; border-radius: 16px; overflow: hidden; border: 1px solid #DFD7C5;">
            <tr>
              <td style="background-color: #061C1C; padding: 28px 32px; text-align: left;">
                <p style="margin: 0; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #F26B0F; font-weight: 600;">
                  Official Communication
                </p>
                <h1 style="margin: 8px 0 0 0; font-size: 26px; line-height: 1.2; font-weight: 700; color: #F3EEE3; letter-spacing: 0.02em;">
                  Aduragbemeee
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px; font-size: 15px; line-height: 1.65; color: #162929;">
                <h2 style="margin: 0 0 16px 0; font-size: 20px; line-height: 1.3; color: #061C1C;">
                  ${escapeHtml(title)}
                </h2>
                ${bodyHtml}
                ${ctaBlock}
              </td>
            </tr>
            <tr>
              <td style="padding: 20px 32px 28px 32px; border-top: 1px solid #DFD7C5; text-align: left;">
                <p style="margin: 0; font-size: 12px; color: #4B5563;">
                  &copy; ${new Date().getFullYear()} Aduragbemeee. All rights reserved.
                </p>
                <p style="margin: 4px 0 0 0; font-size: 11px; color: #6B7280;">
                  Managed by 0906 Technologies
                </p>
                ${unsubscribeBlock}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
    ${includeTrackingPixel ? "{{TRACK_PIXEL}}" : ""}
  </body>
</html>`;
}

export function bookingConfirmationTemplate(params: {
  contactName: string;
  organizationName: string;
  referenceCode: string;
  eventType: string;
  eventDate: string;
  city: string;
  country: string;
  portalUrl?: string;
}): { subject: string; html: string } {
  const subject = `Booking Request Received (${params.referenceCode}) — Aduragbemeee`;
  const html = renderBrandedEmail({
    title: "We have received your ministry booking request",
    previewText: `Reference ${params.referenceCode} for ${params.organizationName}`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">Dear ${escapeHtml(params.contactName)},</p>
      <p style="margin: 0 0 16px 0;">
        Thank you for inviting <strong>Aduragbemeee</strong> to minister with <strong>${escapeHtml(params.organizationName)}</strong>.
        Our management team has received your inquiry and will review your schedule details shortly.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #FFFFFF; border: 1px solid #E5DEC9; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Reference Code</td><td style="padding: 4px 0; font-size: 14px; font-weight: 700; text-align: right;">${escapeHtml(params.referenceCode)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Event Type</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.eventType)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Date</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.eventDate)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Location</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.city)}, ${escapeHtml(params.country)}</td></tr>
      </table>
      <p style="margin: 0;">Please keep your reference code handy for any follow-up communication.</p>
    `,
    ctaLabel: params.portalUrl ? "Visit Official Site" : undefined,
    ctaUrl: params.portalUrl,
  });
  return { subject, html };
}

export function bookingAdminAlertTemplate(params: {
  referenceCode: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  city: string;
  country: string;
  expectedAttendance: string;
  adminUrl?: string;
}): { subject: string; html: string } {
  const subject = `[New Booking] ${params.organizationName} (${params.referenceCode})`;
  const html = renderBrandedEmail({
    title: "New Booking Request Submitted",
    previewText: `${params.organizationName} — ${params.eventDate} in ${params.city}`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">A new booking inquiry has been logged in the Aduragbemeee platform.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #FFFFFF; border: 1px solid #E5DEC9; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Reference</td><td style="padding: 4px 0; font-size: 14px; font-weight: 700; text-align: right;">${escapeHtml(params.referenceCode)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Organization</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.organizationName)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Contact</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.contactName)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Email / Phone</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.email)} · ${escapeHtml(params.phone)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Event</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.eventType)} on ${escapeHtml(params.eventDate)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Location</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.city)}, ${escapeHtml(params.country)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Attendance</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.expectedAttendance)}</td></tr>
      </table>
    `,
    ctaLabel: params.adminUrl ? "Review in Admin Console" : undefined,
    ctaUrl: params.adminUrl,
  });
  return { subject, html };
}

export function storeOrderReceiptTemplate(params: {
  customerName: string;
  orderNumber: string;
  items: Array<{ title: string; quantity: number; lineTotal: number }>;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  currency?: string;
  storeUrl?: string;
}): { subject: string; html: string } {
  const currency = params.currency || "NGN";
  const formatAmount = (amount: number) =>
    `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const itemRows = params.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 6px 0; font-size: 14px; border-bottom: 1px solid #EFE9DC;">
            ${escapeHtml(item.title)} &times; ${item.quantity}
          </td>
          <td style="padding: 6px 0; font-size: 14px; text-align: right; border-bottom: 1px solid #EFE9DC;">
            ${formatAmount(item.lineTotal)}
          </td>
        </tr>
      `
    )
    .join("");

  const subject = `Order Confirmation #${params.orderNumber} — Aduragbemeee Store`;
  const html = renderBrandedEmail({
    title: "Thank you for your order",
    previewText: `Order #${params.orderNumber} confirmed`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">Hello ${escapeHtml(params.customerName)},</p>
      <p style="margin: 0 0 16px 0;">
        We have received your order <strong>#${escapeHtml(params.orderNumber)}</strong>. Here is a summary of your purchase:
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #FFFFFF; border: 1px solid #E5DEC9; border-radius: 12px; padding: 16px; margin: 16px 0;">
        ${itemRows}
        <tr><td style="padding: 8px 0 2px 0; font-size: 13px; color: #6B7280;">Subtotal</td><td style="padding: 8px 0 2px 0; font-size: 13px; text-align: right;">${formatAmount(params.subtotal)}</td></tr>
        <tr><td style="padding: 2px 0; font-size: 13px; color: #6B7280;">Shipping</td><td style="padding: 2px 0; font-size: 13px; text-align: right;">${formatAmount(params.shippingFee)}</td></tr>
        <tr><td style="padding: 2px 0; font-size: 13px; color: #6B7280;">Tax</td><td style="padding: 2px 0; font-size: 13px; text-align: right;">${formatAmount(params.taxAmount)}</td></tr>
        <tr><td style="padding: 10px 0 0 0; font-size: 15px; font-weight: 700;">Total</td><td style="padding: 10px 0 0 0; font-size: 15px; font-weight: 700; text-align: right; color: #F26B0F;">${formatAmount(params.totalAmount)}</td></tr>
      </table>
      <p style="margin: 0;">We will notify you again as soon as your order status is updated.</p>
    `,
    ctaLabel: params.storeUrl ? "Visit Store" : undefined,
    ctaUrl: params.storeUrl,
  });
  return { subject, html };
}

export function storeOrderStatusTemplate(params: {
  customerName: string;
  orderNumber: string;
  status: string;
  note?: string;
  storeUrl?: string;
}): { subject: string; html: string } {
  const subject = `Order #${params.orderNumber} Update: ${params.status}`;
  const html = renderBrandedEmail({
    title: `Your order is now ${params.status}`,
    previewText: `Order #${params.orderNumber} status updated to ${params.status}`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">Hello ${escapeHtml(params.customerName)},</p>
      <p style="margin: 0 0 16px 0;">
        Your Aduragbemeee Store order <strong>#${escapeHtml(params.orderNumber)}</strong> has been updated to
        <strong style="color: #F26B0F;">${escapeHtml(params.status)}</strong>.
      </p>
      ${
        params.note
          ? `<div style="background-color: #FFFFFF; border-left: 3px solid #F26B0F; padding: 12px 16px; border-radius: 8px; margin: 16px 0;">
               <p style="margin: 0; font-size: 14px;">${escapeHtml(params.note)}</p>
             </div>`
          : ""
      }
      <p style="margin: 0;">Thank you for supporting the ministry and music.</p>
    `,
    ctaLabel: params.storeUrl ? "Back to Store" : undefined,
    ctaUrl: params.storeUrl,
  });
  return { subject, html };
}

export function partnershipReceiptTemplate(params: {
  partnerName: string;
  referenceCode: string;
  tier: string;
  frequency: string;
  currency: string;
  amount: number;
  portalUrl?: string;
}): { subject: string; html: string } {
  const formattedAmount = `${params.currency} ${params.amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  const subject = `Ministry Partnership Receipt (${params.referenceCode}) — Aduragbemeee`;
  const html = renderBrandedEmail({
    title: "Thank you for partnering with the ministry",
    previewText: `Partnership receipt ${params.referenceCode} — ${formattedAmount}`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">Dear ${escapeHtml(params.partnerName)},</p>
      <p style="margin: 0 0 16px 0;">
        We are deeply grateful for your generosity and partnership in advancing the sound of worship.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #FFFFFF; border: 1px solid #E5DEC9; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Reference</td><td style="padding: 4px 0; font-size: 14px; font-weight: 700; text-align: right;">${escapeHtml(params.referenceCode)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Tier</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.tier)}</td></tr>
        <tr><td style="padding: 4px 0; font-size: 13px; color: #6B7280;">Frequency</td><td style="padding: 4px 0; font-size: 14px; text-align: right;">${escapeHtml(params.frequency)}</td></tr>
        <tr><td style="padding: 6px 0 0 0; font-size: 15px; font-weight: 700;">Amount</td><td style="padding: 6px 0 0 0; font-size: 15px; font-weight: 700; text-align: right; color: #F26B0F;">${formattedAmount}</td></tr>
      </table>
      <p style="margin: 0;">May the Lord bless and multiply your seed richly.</p>
    `,
    ctaLabel: params.portalUrl ? "Visit Ministry Hub" : undefined,
    ctaUrl: params.portalUrl,
  });
  return { subject, html };
}

export function listeningPartyPassTemplate(params: {
  fullName: string;
  partyTitle: string;
  scheduledAt: string;
  passCode: string;
  partyUrl?: string;
}): { subject: string; html: string } {
  const subject = `Your Listening Party Pass: ${params.partyTitle}`;
  const html = renderBrandedEmail({
    title: `You're on the list for ${params.partyTitle}`,
    previewText: `Pass code: ${params.passCode}`,
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">Hello ${escapeHtml(params.fullName)},</p>
      <p style="margin: 0 0 16px 0;">
        Your RSVP for <strong>${escapeHtml(params.partyTitle)}</strong> is confirmed. We cannot wait to worship and listen with you.
      </p>
      <div style="background-color: #061C1C; color: #F3EEE3; border-radius: 14px; padding: 20px 24px; margin: 20px 0; text-align: center;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #F26B0F;">
          Exclusive Access Pass
        </p>
        <p style="margin: 10px 0 6px 0; font-size: 28px; font-weight: 700; letter-spacing: 0.14em; color: #FFFFFF;">
          ${escapeHtml(params.passCode)}
        </p>
        <p style="margin: 0; font-size: 13px; color: #D1D5DB;">
          Scheduled: ${escapeHtml(params.scheduledAt)}
        </p>
      </div>
    `,
    ctaLabel: params.partyUrl ? "Enter Listening Party" : undefined,
    ctaUrl: params.partyUrl,
  });
  return { subject, html };
}

export function newsletterWelcomeTemplate(params: {
  name?: string | null;
  siteUrl?: string;
  unsubscribeUrl?: string;
}): { subject: string; html: string } {
  const greeting = params.name ? `Welcome, ${escapeHtml(params.name)}` : "Welcome to the Aduragbemeee Community";
  const subject = "Welcome to the Aduragbemeee Community";
  const html = renderBrandedEmail({
    title: greeting,
    previewText: "You're subscribed for new music, worship nights, and listening parties.",
    bodyHtml: `
      <p style="margin: 0 0 16px 0;">
        Thank you for joining the official <strong>Aduragbemeee</strong> mailing list.
      </p>
      <p style="margin: 0 0 16px 0;">
        You'll be the first to hear about new releases, exclusive listening parties, live worship gatherings, and ministry updates.
      </p>
    `,
    ctaLabel: params.siteUrl ? "Explore Latest Music" : undefined,
    ctaUrl: params.siteUrl,
    unsubscribeUrl: params.unsubscribeUrl,
  });
  return { subject, html };
}

export function marketingCampaignTemplate(params: {
  subject: string;
  previewText?: string | null;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl?: string;
}): { subject: string; html: string } {
  const html = renderBrandedEmail({
    title: params.subject,
    previewText: params.previewText ?? undefined,
    bodyHtml: params.bodyHtml,
    ctaLabel: params.ctaLabel,
    ctaUrl: params.ctaUrl,
    unsubscribeUrl: params.unsubscribeUrl,
    includeTrackingPixel: true,
  });
  return { subject: params.subject, html };
}
