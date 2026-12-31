import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawEmail = searchParams.get("email")?.trim().toLowerCase() ?? "";

  if (rawEmail) {
    await prisma.newsletterSubscriber.updateMany({
      where: { email: rawEmail },
      data: { unsubscribed: true },
    });
  }

  const displayEmail = rawEmail ? escapeHtml(rawEmail) : null;

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Unsubscribed — Aduragbemeee</title>
  </head>
  <body style="margin:0;padding:0;min-height:100vh;background-color:#EAE4D7;color:#061C1C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;justify-content:center;">
    <main style="max-width:480px;width:90%;background-color:#F3EEE3;border:1px solid #DFD7C5;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(6,28,28,0.08);">
      <div style="background-color:#061C1C;padding:24px 28px;">
        <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#F26B0F;font-weight:600;">
          Email Preferences
        </p>
        <h1 style="margin:8px 0 0 0;font-size:22px;color:#F3EEE3;font-weight:600;">
          Aduragbemeee
        </h1>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 12px 0;font-size:19px;color:#061C1C;">
          You have been unsubscribed
        </h2>
        <p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#2E3F3F;">
          ${
            displayEmail
              ? `<strong>${displayEmail}</strong> has been removed from our newsletter mailing list.`
              : "Your email address has been removed from our newsletter mailing list."
          }
        </p>
        <p style="margin:0 0 22px 0;font-size:13px;line-height:1.6;color:#5B6B6B;">
          You will no longer receive promotional or newsletter updates. Essential transactional receipts for orders, bookings, or partnerships will still be delivered when needed.
        </p>
        <a
          href="/"
          style="display:inline-block;background-color:#061C1C;color:#F3EEE3;text-decoration:none;font-size:13px;font-weight:600;padding:11px 22px;border-radius:9999px;"
        >
          Return to Official Site
        </a>
      </div>
    </main>
  </body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
