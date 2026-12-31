import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  category?: string;
  campaignId?: string;
}

export interface SendEmailResult {
  ok: boolean;
  logId: string;
  provider: "RESEND" | "SMTP";
  error?: string;
}

function getFromAddress(): string {
  return (
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM ||
    "Aduragbemeee <noreply@aduragbemeesings.com>"
  );
}

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export async function sendEmail({
  to,
  subject,
  html,
  category = "TRANSACTIONAL",
  campaignId,
}: SendEmailParams): Promise<SendEmailResult> {
  const useResend = Boolean(process.env.RESEND_API_KEY);
  const provider: "RESEND" | "SMTP" = useResend ? "RESEND" : "SMTP";

  const log = await prisma.emailLog.create({
    data: {
      toEmail: to,
      subject,
      category,
      campaignId: campaignId ?? null,
      provider,
      status: "PENDING",
    },
  });

  const trackingPixelUrl = `${getAppBaseUrl()}/api/email/track/open/${log.id}`;
  const trackingPixelTag = `<img src="${trackingPixelUrl}" alt="" width="1" height="1" style="display:none;width:1px;height:1px;border:0;" />`;
  const finalHtml = html.includes("{{TRACK_PIXEL}}")
    ? html.replaceAll("{{TRACK_PIXEL}}", trackingPixelTag)
    : html;

  try {
    if (useResend) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getFromAddress(),
          to: [to],
          subject,
          html: finalHtml,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Resend API error (${response.status}): ${errorText}`);
      }
    } else {
      const configuredHost = process.env.SMTP_HOST || "mailpit";
      const port = Number(process.env.SMTP_PORT || 1025);
      const secure = process.env.SMTP_SECURE === "true";
      const auth = process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined;

      // Try configured host first, then dev fallbacks (mailpit, host.docker.internal, 127.0.0.1)
      const candidateHosts = Array.from(
        new Set(
          process.env.NODE_ENV === "production"
            ? [configuredHost]
            : [configuredHost, "mailpit", "host.docker.internal", "127.0.0.1"]
        )
      );

      let lastErr: unknown = null;
      let delivered = false;
      for (const host of candidateHosts) {
        try {
          const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            connectionTimeout: 4000,
            auth,
          });
          await transporter.sendMail({
            from: getFromAddress(),
            to,
            subject,
            html: finalHtml,
          });
          delivered = true;
          break;
        } catch (e) {
          lastErr = e;
        }
      }

      if (!delivered) {
        throw lastErr instanceof Error
          ? lastErr
          : new Error("Unable to connect to SMTP server (Mailpit). Run `make dev-up` to start Mailpit.");
      }
    }

    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: "SENT", errorMessage: null },
    });

    return { ok: true, logId: log.id, provider };
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Unknown email delivery error";

    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: "FAILED", errorMessage },
    });

    return { ok: false, logId: log.id, provider, error: errorMessage };
  }
}
