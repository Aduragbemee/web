import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    releasesCount,
    eventsCount,
    bookingsCount,
    pendingBookings,
    rsvpsCount,
    subscribersCount,
    prayersCount,
    ordersCount,
    donationsCount,
    openSupportCount,
    recentBookings,
    recentLogs,
  ] = await Promise.all([
    prisma.release.count(),
    prisma.event.count(),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.listeningPartyRsvp.count(),
    prisma.newsletterSubscriber.count(),
    prisma.prayerRequest.count(),
    prisma.storeOrder.count(),
    prisma.ministryDonation.count(),
    prisma.supportConversation.count({ where: { status: "NEEDS_HUMAN" } }),
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Live Support Alerts", value: openSupportCount, href: "/admin/support" },
    {
      label: "Pending Bookings",
      value: `${pendingBookings} / ${bookingsCount}`,
      href: "/admin/bookings",
    },
    { label: "Store Orders", value: ordersCount, href: "/admin/store" },
    { label: "Partnerships", value: donationsCount, href: "/admin/store" },
    { label: "Releases", value: releasesCount, href: "/admin/releases" },
    { label: "Tour Events", value: eventsCount, href: "/admin/events" },
    { label: "Launch RSVPs", value: rsvpsCount, href: "/admin/listening-parties" },
    { label: "Subscribers", value: subscribersCount, href: "/admin/ministry" },
    { label: "Prayers & Reports", value: prayersCount, href: "/admin/ministry" },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.26em] text-clementine">
          0906 Technologies · Retainer Overview
        </p>
        <h1 className="mt-1 font-editorial text-4xl text-bone">
          Platform Command Center
        </h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="p-5 bg-ink-surface gold-border gold-border-hover transition"
          >
            <p className="text-[11px] uppercase tracking-[0.2em] text-bone-muted">
              {s.label}
            </p>
            <p className="mt-2 font-editorial text-4xl text-lemon">
              {s.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <div className="bg-ink-surface gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-bone">
              Recent Booking Inquiries
            </h2>
            <Link
              href="/admin/bookings"
              className="text-xs text-clementine hover:underline"
            >
              Manage All →
            </Link>
          </div>
          <div className="divide-y divide-bone/8">
            {recentBookings.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-bone font-medium">
                    {b.organizationName}
                  </p>
                  <p className="text-xs text-bone-muted">
                    {b.city}, {b.country} · {b.eventDate}
                  </p>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-clementine/15 text-lemon">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 0906 Technologies Audit Log */}
        <div className="bg-ink-surface gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-bone">
              Retainer Activity Log
            </h2>
            <Link
              href="/admin/settings"
              className="text-xs text-clementine hover:underline"
            >
              Full Audit →
            </Link>
          </div>
          <div className="divide-y divide-bone/8">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-bone-muted py-4">
                No audit events recorded yet.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="py-3">
                  <p className="text-xs text-bone">{log.summary}</p>
                  <p className="text-[11px] text-bone-muted mt-0.5">
                    {log.actorEmail} · {log.action}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
