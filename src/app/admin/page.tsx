import React from "react";
import Link from "next/link";
import {
  MessageCircle,
  Mail,
  ShoppingBag,
  HandHeart,
  Disc3,
  Calendar,
  Plus,
  Send,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getEffectiveRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  const effectiveRole = session ? await getEffectiveRole(session) : "ARTIST_MANAGER";
  const isSuperAdmin = effectiveRole === "AGENCY_ADMIN";

  const [
    releasesCount,
    eventsCount,
    bookingsCount,
    pendingBookings,
    ordersCount,
    donationsCount,
    openSupportCount,
    subscribersCount,
    retainer,
    overdueInvoices,
    recentBookings,
    recentOrders,
    recentLogs,
  ] = await Promise.all([
    prisma.release.count(),
    prisma.event.count(),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.storeOrder.count(),
    prisma.ministryDonation.count(),
    prisma.supportConversation.count({ where: { status: "NEEDS_HUMAN" } }),
    prisma.newsletterSubscriber.count({ where: { unsubscribed: false } }),
    prisma.retainerSubscription.findUnique({ where: { id: "singleton" } }),
    prisma.retainerInvoice.count({ where: { status: "OVERDUE" } }),
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.storeOrder.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    {
      label: "Live Support Alerts",
      value: openSupportCount,
      href: "/admin/support",
      icon: MessageCircle,
      urgent: openSupportCount > 0,
    },
    {
      label: "Pending Bookings",
      value: `${pendingBookings} / ${bookingsCount}`,
      href: "/admin/bookings",
      icon: Mail,
      urgent: pendingBookings > 0,
    },
    {
      label: "Store Orders",
      value: ordersCount,
      href: "/admin/store",
      icon: ShoppingBag,
      urgent: false,
    },
    {
      label: "Partnerships",
      value: donationsCount,
      href: "/admin/partnerships",
      icon: HandHeart,
      urgent: false,
    },
    {
      label: "Releases",
      value: releasesCount,
      href: "/admin/releases",
      icon: Disc3,
      urgent: false,
    },
    {
      label: "Gatherings",
      value: eventsCount,
      href: "/admin/events",
      icon: Calendar,
      urgent: false,
    },
    {
      label: "Email Audience",
      value: subscribersCount,
      href: "/admin/marketing",
      icon: Send,
      urgent: false,
    },
    {
      label: "Retainer Status",
      value: retainer?.status ?? "ACTIVE",
      href: "/admin/retainer",
      icon: ShieldCheck,
      urgent: overdueInvoices > 0 || retainer?.status === "PAST_DUE" || retainer?.status === "PAUSED",
    },
  ];

  return (
    <div className="space-y-10">
      {/* Retainer Overdue / Paused Alert */}
      {(overdueInvoices > 0 || retainer?.status === "PAST_DUE" || retainer?.status === "PAUSED") && (
        <div className="rounded-xl border border-clementine/40 bg-clementine/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-clementine shrink-0 mt-0.5" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-clementine font-semibold">
                0906 Technologies Retainer Notice
              </p>
              <p className="text-sm text-bone/90 mt-0.5">
                {overdueInvoices > 0
                  ? `${overdueInvoices} retainer invoice${overdueInvoices > 1 ? "s are" : " is"} currently overdue.`
                  : `Retainer status is ${retainer?.status}. Review billing details to keep all modules active.`}
              </p>
            </div>
          </div>
          <Link
            href="/admin/retainer"
            className="inline-flex items-center justify-center rounded-md bg-clementine text-ink px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-glow transition shrink-0"
          >
            View &amp; Pay Invoice
          </Link>
        </div>
      )}

      {/* Header + Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-clementine font-medium">
            {isSuperAdmin
              ? "0906 Technologies · Super Admin Command Center"
              : "Aduragbemeee · Artist Management Portal"}
          </p>
          <h1 className="mt-1 font-editorial text-4xl text-bone">
            Platform Overview
          </h1>
          {retainer && (
            <p className="mt-1.5 text-xs text-bone/60">
              {retainer.planName} · {retainer.slaTarget}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/marketing"
            className="inline-flex items-center gap-1.5 rounded-md bg-clementine text-ink px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-glow transition"
          >
            <Send className="w-3.5 h-3.5" />
            Campaign
          </Link>
          <Link
            href="/admin/releases"
            className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-bone hover:border-lemon transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Release
          </Link>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-bone hover:border-lemon transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Gathering
          </Link>
          <Link
            href="/admin/store"
            className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-bone hover:border-lemon transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Product
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className={`rounded-xl p-5 bg-ink-surface border transition ${
                s.urgent
                  ? "border-clementine/60"
                  : "border-bone/12 hover:border-clementine/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.2em] text-bone-muted">
                  {s.label}
                </p>
                <Icon
                  className={`w-4 h-4 ${
                    s.urgent ? "text-clementine" : "text-bone-muted"
                  }`}
                />
              </div>
              <p className="mt-3 font-editorial text-4xl text-bone">
                {s.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Operational Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <div className="rounded-xl bg-ink-surface gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-bone">Bookings</h2>
            <Link
              href="/admin/bookings"
              className="text-xs text-clementine hover:underline"
            >
              View All
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-xs text-bone-muted py-4">No bookings yet.</p>
          ) : (
            <div className="divide-y divide-bone/8">
              {recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-bone font-medium truncate">
                      {b.organizationName}
                    </p>
                    <p className="text-xs text-bone-muted">
                      {b.city}, {b.country}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-clementine/15 text-clementine shrink-0">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Store Orders */}
        <div className="rounded-xl bg-ink-surface gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-bone">Store Orders</h2>
            <Link
              href="/admin/store"
              className="text-xs text-clementine hover:underline"
            >
              Manage
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-bone-muted py-4">No orders yet.</p>
          ) : (
            <div className="divide-y divide-bone/8">
              {recentOrders.map((o) => (
                <div
                  key={o.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-clementine">
                      {o.orderNumber}
                    </p>
                    <p className="text-xs text-bone truncate">
                      {o.customerName}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-bone/10 text-bone shrink-0">
                    {o.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 0906 Technologies Audit Log */}
        <div className="rounded-xl bg-ink-surface gold-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl text-bone">Audit Trail</h2>
            <Link
              href="/admin/settings"
              className="text-xs text-clementine hover:underline"
            >
              Full Log
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-xs text-bone-muted py-4">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-bone/8">
              {recentLogs.map((log) => (
                <div key={log.id} className="py-3">
                  <p className="text-xs text-bone">{log.summary}</p>
                  <p className="text-[11px] text-bone-muted mt-0.5">
                    {log.actorEmail} · {log.action}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
