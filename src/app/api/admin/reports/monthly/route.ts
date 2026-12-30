import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { logAudit } from "@/lib/audit";

function formatCurrencyNGN(amount: number): string {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `NGN ${amount.toLocaleString()}`;
  }
}

function buildMonthlyExecutiveHtml(summary: {
  periodLabel: string;
  bookingsCount: number;
  storeOrdersCount: number;
  storeRevenue: number;
  platformFeeAmount: number;
  partnershipsCount: number;
  newSubscribersCount: number;
  maintenanceLogsCount: number;
  recentMaintenance: { title: string; category: string; status: string }[];
}): string {
  const maintenanceRows =
    summary.recentMaintenance.length > 0
      ? summary.recentMaintenance
          .map(
            (m) =>
              `<tr>
                <td style="padding:8px 12px;border-bottom:1px solid #262320;color:#F5F0E8;font-size:13px;">${m.title}</td>
                <td style="padding:8px 12px;border-bottom:1px solid #262320;color:#F2D27A;font-size:11px;text-transform:uppercase;">${m.category}</td>
                <td style="padding:8px 12px;border-bottom:1px solid #262320;color:#86EFAC;font-size:11px;text-transform:uppercase;text-align:right;">${m.status}</td>
              </tr>`
          )
          .join("")
      : `<tr><td colspan="3" style="padding:12px;color:#A8A095;font-size:13px;">No SLA maintenance logs recorded in the last 30 days.</td></tr>`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Monthly Executive Summary — Aduragbemeee</title>
</head>
<body style="margin:0;padding:0;background-color:#0F0D0B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F5F0E8;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0F0D0B;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background-color:#171412;border:1px solid #2A2520;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #2A2520;background-color:#1C1815;">
              <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#E87A3E;font-weight:600;">
                0906 Technologies · Monthly Executive Digest
              </p>
              <h1 style="margin:8px 0 4px;font-size:26px;font-weight:600;color:#F5F0E8;">
                Aduragbemeee Platform Summary
              </h1>
              <p style="margin:0;font-size:13px;color:#A8A095;">
                30-Day Performance &amp; SLA Report (${summary.periodLabel})
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:10px;">
                <tr>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">Bookings Inquiries</p>
                    <p style="margin:6px 0 0;font-size:24px;font-weight:700;color:#F5F0E8;">${summary.bookingsCount}</p>
                  </td>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">Store Orders</p>
                    <p style="margin:6px 0 0;font-size:24px;font-weight:700;color:#F5F0E8;">${summary.storeOrdersCount}</p>
                  </td>
                </tr>
                <tr>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">Store Revenue</p>
                    <p style="margin:6px 0 0;font-size:20px;font-weight:700;color:#F2D27A;">${formatCurrencyNGN(summary.storeRevenue)}</p>
                    <p style="margin:4px 0 0;font-size:11px;color:#A8A095;">Platform Fee: ${formatCurrencyNGN(summary.platformFeeAmount)}</p>
                  </td>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">Ministry Partnerships</p>
                    <p style="margin:6px 0 0;font-size:24px;font-weight:700;color:#F5F0E8;">${summary.partnershipsCount}</p>
                  </td>
                </tr>
                <tr>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">New Subscribers</p>
                    <p style="margin:6px 0 0;font-size:24px;font-weight:700;color:#F5F0E8;">${summary.newSubscribersCount}</p>
                  </td>
                  <td width="50%" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A8A095;">SLA Maintenance Logs</p>
                    <p style="margin:6px 0 0;font-size:24px;font-weight:700;color:#86EFAC;">${summary.maintenanceLogsCount}</p>
                  </td>
                </tr>
              </table>

              <h2 style="margin:24px 0 12px;font-size:14px;letter-spacing:0.14em;text-transform:uppercase;color:#E87A3E;">
                Recent SLA Maintenance Activity
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0F0D0B;border:1px solid #2A2520;border-radius:8px;border-collapse:collapse;">
                ${maintenanceRows}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 32px;border-top:1px solid #2A2520;background-color:#13110F;font-size:11px;color:#A8A095;">
              Prepared by <strong style="color:#F5F0E8;">0906 Technologies</strong> for Aduragbemeee Executive Leadership.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function POST() {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden: Super Admin access required." },
      { status: 403 }
    );
  }

  const now = new Date();
  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    bookingsCount,
    storeOrders,
    partnershipsCount,
    newSubscribersCount,
    maintenanceLogsCount,
    recentMaintenance,
    activeAdmins,
  ] = await Promise.all([
    prisma.booking.count({ where: { createdAt: { gte: since } } }),
    prisma.storeOrder.findMany({
      where: { createdAt: { gte: since } },
      select: { totalAmount: true, platformFeeAmount: true },
    }),
    prisma.ministryDonation.count({ where: { createdAt: { gte: since } } }),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gte: since } } }),
    prisma.maintenanceLog.count({ where: { performedAt: { gte: since } } }),
    prisma.maintenanceLog.findMany({
      where: { performedAt: { gte: since } },
      orderBy: { performedAt: "desc" },
      take: 5,
      select: { title: true, category: true, status: true },
    }),
    prisma.adminUser.findMany({
      where: { isActive: true },
      select: { email: true },
    }),
  ]);

  const storeOrdersCount = storeOrders.length;
  const storeRevenue = storeOrders.reduce(
    (sum, o) => sum + (o.totalAmount || 0),
    0
  );
  const platformFeeAmount = storeOrders.reduce(
    (sum, o) => sum + (o.platformFeeAmount || 0),
    0
  );

  const periodLabel = `${since.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} – ${now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

  const summary = {
    periodLabel,
    bookingsCount,
    storeOrdersCount,
    storeRevenue,
    platformFeeAmount,
    partnershipsCount,
    newSubscribersCount,
    maintenanceLogsCount,
  };

  const html = buildMonthlyExecutiveHtml({
    ...summary,
    recentMaintenance,
  });

  const recipients = activeAdmins.map((a) => a.email);
  const subject = `Monthly Executive Summary — Aduragbemeee (${periodLabel})`;

  await Promise.all(
    recipients.map((email) =>
      sendEmail({
        to: email,
        subject,
        html,
        category: "EXECUTIVE_REPORT",
      })
    )
  );

  await logAudit(
    session,
    "SEND_MONTHLY_EXECUTIVE_REPORT",
    "ExecutiveReport",
    `Sent 30-day Monthly Executive Summary (${bookingsCount} bookings, ${storeOrdersCount} orders, ${partnershipsCount} partnerships, ${newSubscribersCount} subscribers, ${maintenanceLogsCount} SLA logs) to ${recipients.length} admin(s).`
  );

  return NextResponse.json({
    ok: true,
    recipients,
    summary,
  });
}
