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
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Releases", value: releasesCount, href: "/admin/releases" },
    { label: "Tour Events", value: eventsCount, href: "/admin/events" },
    {
      label: "Pending Bookings",
      value: `${pendingBookings} / ${bookingsCount}`,
      href: "/admin/bookings",
    },
    { label: "Launch RSVPs", value: rsvpsCount, href: "/admin/listening-parties" },
    { label: "Subscribers", value: subscribersCount, href: "/admin/ministry" },
    { label: "Prayers & Reports", value: prayersCount, href: "/admin/ministry" },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]">
          0906 Technologies · Retainer Overview
        </p>
        <h1 className="mt-1 font-editorial text-4xl text-[#F5F2EB]">
          Platform Command Center
        </h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="p-5 bg-[#121216] gold-border gold-border-hover transition"
          >
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A19E95]">
              {s.label}
            </p>
            <p className="mt-2 font-editorial text-4xl text-[#E8D08B]">
              {s.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <div className="bg-[#121216] gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-[#F5F2EB]">
              Recent Booking Inquiries
            </h2>
            <Link
              href="/admin/bookings"
              className="text-xs text-[#D4AF37] hover:underline"
            >
              Manage All →
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentBookings.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[#F5F2EB] font-medium">
                    {b.organizationName}
                  </p>
                  <p className="text-xs text-[#A19E95]">
                    {b.city}, {b.country} · {b.eventDate}
                  </p>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#D4AF37]/15 text-[#E8D08B]">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 0906 Technologies Audit Log */}
        <div className="bg-[#121216] gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-[#F5F2EB]">
              Retainer Activity Log
            </h2>
            <Link
              href="/admin/settings"
              className="text-xs text-[#D4AF37] hover:underline"
            >
              Full Audit →
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-[#A19E95] py-4">
                No audit events recorded yet.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="py-3">
                  <p className="text-xs text-[#F5F2EB]">{log.summary}</p>
                  <p className="text-[11px] text-[#A19E95] mt-0.5">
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
