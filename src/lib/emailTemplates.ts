interface EmailLayoutOptions {
  title: string;
  previewText?: string;
  logoUrl?: string;
  headerImageUrl?: string;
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
  logoUrl,
  headerImageUrl,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  unsubscribeUrl,
  includeTrackingPixel = false,
}: EmailLayoutOptions): string {
  const safePreview = previewText ? escapeHtml(previewText) : "";
  const logoLockup = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" alt="Aduragbemeee" style="display:inline-block;max-height:38px;width:auto;border:0;" />`
    : `<span style="display:inline-block;width:40px;height:40px;line-height:40px;border-radius:12px;background-color:#061C1C;color:#F6EE8F;font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:500;text-align:center;">A</span>`;

  const headerBanner = headerImageUrl
    ? `
      <tr>
        <td style="padding: 8px 36px 28px 36px;">
          <img
            src="${escapeHtml(headerImageUrl)}"
            alt="${escapeHtml(title)}"
            style="display: block; width: 100%; max-height: 360px; object-fit: cover; border-radius: 14px; border: 0;"
          />
        </td>
      </tr>
    `
    : "";
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `
        <div style="margin: 32px 0 8px 0; text-align: center;">
          <a
            href="${escapeHtml(ctaUrl)}"
            style="display: inline-block; background-color: #061C1C; color: #FFFFFF; text-decoration: none; font-weight: 500; font-size: 14px; letter-spacing: 0.01em; padding: 13px 30px; border-radius: 9999px;"
          >
            ${escapeHtml(ctaLabel)}
          </a>
        </div>
      `
      : "";

  const unsubscribeBlock = unsubscribeUrl
    ? `<p style="margin: 12px 0 0 0; font-size: 11px; color: #86868B;">
         <a href="${escapeHtml(unsubscribeUrl)}" style="color: #526766; text-decoration: underline;">Unsubscribe</a>
       </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #F5F5F7; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1D1D1F; -webkit-font-smoothing: antialiased;">
    ${
      safePreview
        ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreview}</div>`
        : ""
    }
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #F5F5F7; padding: 40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 640px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden;">
            <!-- Subtle Brand Accent Bar -->
            <tr>
              <td style="height: 3px; line-height: 3px; font-size: 0; background: linear-gradient(90deg, #061C1C 0%, #D95A06 55%, #E6B422 100%);">&nbsp;</td>
            </tr>
            <!-- Minimalist Floating Logo -->
            <tr>
              <td style="padding: 40px 36px 20px 36px; text-align: center;">
                ${logoLockup}
              </td>
            </tr>
            <!-- Hero Display Headline -->
            <tr>
              <td style="padding: 4px 44px 24px 44px; text-align: center;">
                <h1 style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', Georgia, serif; font-size: 34px; line-height: 1.15; font-weight: 600; letter-spacing: -0.025em; color: #061C1C;">
                  ${escapeHtml(title)}
                </h1>
                ${
                  safePreview
                    ? `<p style="margin: 12px auto 0 auto; max-width: 460px; font-size: 16px; line-height: 1.5; color: #6E6E73; font-weight: 400;">${safePreview}</p>`
                    : ""
                }
              </td>
            </tr>
            ${headerBanner}
            <!-- Editorial Body -->
            <tr>
              <td style="padding: 8px 44px 40px 44px; font-size: 16px; line-height: 1.7; color: #1D1D1F;">
                ${bodyHtml}
                ${ctaBlock}
              </td>
            </tr>
            <!-- Minimalist Footer -->
            <tr>
              <td style="padding: 28px 44px 36px 44px; border-top: 1px solid #F0F0F2; text-align: center;">
                <p style="margin: 0; font-size: 12px; color: #86868B;">
                  Aduragbemeee · Minister Aduragbemi Adekoya
                </p>
                <p style="margin: 6px 0 0 0; font-size: 11px; color: #A1A1A6;">
                  &copy; ${new Date().getFullYear()} Aduragbemeee Ministries. All rights reserved.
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
  headline?: string | null;
  previewText?: string | null;
  logoUrl?: string | null;
  headerImageUrl?: string | null;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl?: string;
}): { subject: string; html: string } {
  const html = renderBrandedEmail({
    title: params.headline?.trim() || params.subject,
    previewText: params.previewText ?? undefined,
    logoUrl: params.logoUrl ?? undefined,
    headerImageUrl: params.headerImageUrl ?? undefined,
    bodyHtml: params.bodyHtml,
    ctaLabel: params.ctaLabel,
    ctaUrl: params.ctaUrl,
    unsubscribeUrl: params.unsubscribeUrl,
    includeTrackingPixel: true,
  });
  return { subject: params.subject, html };
}
