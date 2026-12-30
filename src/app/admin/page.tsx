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
  ArrowRight,
  Heart,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getEffectiveRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  const effectiveRole = session
    ? await getEffectiveRole(session)
    : "ARTIST_MANAGER";
  const isSuperAdmin = effectiveRole === "AGENCY_ADMIN";

  const [
    releasesCount,
    eventsCount,
    productsCount,
    prayersCount,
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
    prisma.storeProduct.count(),
    prisma.prayerRequest.count(),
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
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const primaryKpis = [
    {
      label: "Live Support",
      value: openSupportCount,
      sublabel: openSupportCount > 0 ? "Needs attention" : "All caught up",
      href: "/admin/support",
      icon: MessageCircle,
      urgent: openSupportCount > 0,
    },
    {
      label: "Ministry Bookings",
      value: bookingsCount,
      sublabel: `${pendingBookings} pending review`,
      href: "/admin/bookings",
      icon: Mail,
      urgent: pendingBookings > 0,
    },
    {
      label: "Store & Partners",
      value: ordersCount + donationsCount,
      sublabel: `${ordersCount} orders · ${donationsCount} partners`,
      href: "/admin/store",
      icon: ShoppingBag,
      urgent: false,
    },
    {
      label: "Email Audience",
      value: subscribersCount,
      sublabel: "Active subscribers",
      href: "/admin/marketing",
      icon: Send,
      urgent: false,
    },
  ];

  const catalogStrip = [
    { label: "Releases", value: releasesCount, href: "/admin/releases", icon: Disc3 },
    { label: "Gatherings", value: eventsCount, href: "/admin/events", icon: Calendar },
    { label: "Store Items", value: productsCount, href: "/admin/store", icon: ShoppingBag },
    { label: "Prayers & Notes", value: prayersCount, href: "/admin/ministry", icon: Heart },
  ];

  const renewalFormatted = retainer?.renewalDate
    ? new Date(retainer.renewalDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <div className="space-y-8">
      {/* Retainer Overdue / Paused Alert */}
      {(overdueInvoices > 0 ||
        retainer?.status === "PAST_DUE" ||
        retainer?.status === "PAUSED") && (
        <div className="rounded-xl border border-clementine/40 bg-clementine/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-clementine shrink-0 mt-0.5" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-clementine font-semibold">
                Retainer Notice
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
            className="inline-flex items-center justify-center rounded-lg bg-clementine text-ink px-4 py-2 text-xs font-semibold hover:bg-glow transition shrink-0"
          >
            View &amp; Pay Invoice
          </Link>
        </div>
      )}

      {/* Executive Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-bone/10">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-[11px] font-medium text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Platform Live · All Systems Operational
          </div>
          <h1 className="mt-3 font-editorial text-3xl sm:text-4xl text-bone tracking-tight">
            {isSuperAdmin ? "Executive Command Center" : "Ministry & Brand Overview"}
          </h1>
          <p className="mt-1 text-sm text-bone-muted">
            Welcome back, {session?.name || "Team"}. Here is your real-time pulse across music, bookings, store, and audience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/marketing"
            className="inline-flex items-center gap-2 rounded-lg bg-clementine text-ink px-4 py-2.5 text-xs font-semibold hover:bg-glow transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            New Campaign
          </Link>
          <Link
            href="/admin/releases"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink-surface border border-bone/15 px-3.5 py-2.5 text-xs font-medium text-bone hover:border-clementine/50 transition"
          >
            <Plus className="w-3.5 h-3.5 text-clementine" />
            Release
          </Link>
          <Link
            href="/admin/store"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink-surface border border-bone/15 px-3.5 py-2.5 text-xs font-medium text-bone hover:border-clementine/50 transition"
          >
            <Plus className="w-3.5 h-3.5 text-clementine" />
            Product
          </Link>
        </div>
      </header>

      {/* 4-Column Symmetrical Primary KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {primaryKpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const bars = [
            [35, 50, 42, 68, 60, 85],
            [25, 40, 55, 48, 72, 64],
            [40, 32, 58, 74, 65, 90],
            [30, 45, 52, 66, 78, 95],
          ][idx % 4];
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`group relative overflow-hidden rounded-xl bg-ink-surface p-5 border transition-all duration-200 hover:-translate-y-0.5 shadow-[0_1px_2px_rgba(6,28,28,0.04),0_8px_20px_-14px_rgba(6,28,28,0.12)] ${
                kpi.urgent
                  ? "border-clementine/50"
                  : "border-bone/10 hover:border-clementine/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-bone-muted">
                    {kpi.label}
                  </span>
                  <p className="mt-2.5 text-3xl font-semibold tabular-nums tracking-tight text-bone">
                    {kpi.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    kpi.urgent
                      ? "bg-clementine/15 text-clementine border border-clementine/30"
                      : "bg-ink-deep text-bone-muted border border-bone/10 group-hover:text-clementine group-hover:border-clementine/30"
                  } transition-colors`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Micro Activity Bars + Status */}
              <div className="mt-5 pt-3.5 border-t border-bone/8 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                      kpi.urgent ? "text-clementine" : "text-bone-muted"
                    }`}
                  >
                    {kpi.sublabel}
                  </span>
                </div>
                <div className="flex items-end gap-1 h-5 shrink-0" aria-hidden="true">
                  {bars.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${Math.max(22, h)}%` }}
                      className={`w-1 rounded-full transition-colors ${
                        i === bars.length - 1
                          ? "bg-clementine"
                          : "bg-bone/15 group-hover:bg-clementine/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main 12-Column Asymmetric Executive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Catalog Pulse + Bookings + Store Orders */}
        <div className="lg:col-span-8 space-y-6">
          {/* Compact Catalog Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {catalogStrip.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-xl bg-ink-surface border border-bone/10 px-4 py-3.5 flex items-center gap-3 hover:border-clementine/35 transition"
                >
                  <Icon className="w-4 h-4 text-clementine shrink-0" />
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-bone leading-none">
                      {item.value}
                    </p>
                    <p className="mt-1 text-[11px] text-bone-muted truncate">
                      {item.label}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Recent Bookings */}
          <section className="rounded-xl bg-ink-surface border border-bone/10 overflow-hidden">
            <div className="px-5 py-4 border-b border-bone/10 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-bone">
                  Recent Ministry Bookings
                </h2>
                <p className="text-xs text-bone-muted mt-0.5">
                  Latest invitations and ministry inquiries
                </p>
              </div>
              <Link
                href="/admin/bookings"
                className="inline-flex items-center gap-1 text-xs font-medium text-clementine hover:underline"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentBookings.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Mail className="w-6 h-6 text-bone-muted/40 mx-auto mb-2.5" />
                <p className="text-sm font-medium text-bone">
                  No booking requests yet
                </p>
                <p className="text-xs text-bone-muted mt-1 max-w-xs mx-auto">
                  When churches or event hosts submit an invitation at /bookings, it will appear here for review.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-bone/10">
                {recentBookings.map((b) => (
                  <Link
                    key={b.id}
                    href="/admin/bookings"
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-bone/5 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-bone truncate">
                        {b.organizationName}
                      </p>
                      <p className="text-xs text-bone-muted truncate">
                        {b.city}, {b.country} · {b.eventDate}
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-clementine/12 text-clementine font-medium shrink-0">
                      {b.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Recent Store Orders */}
          <section className="rounded-xl bg-ink-surface border border-bone/10 overflow-hidden">
            <div className="px-5 py-4 border-b border-bone/10 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-bone">
                  Recent Store Orders
                </h2>
                <p className="text-xs text-bone-muted mt-0.5">
                  Official editions, apparel, and fulfillment status
                </p>
              </div>
              <Link
                href="/admin/store"
                className="inline-flex items-center gap-1 text-xs font-medium text-clementine hover:underline"
              >
                Manage store
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <ShoppingBag className="w-6 h-6 text-bone-muted/40 mx-auto mb-2.5" />
                <p className="text-sm font-medium text-bone">
                  No store orders yet
                </p>
                <p className="text-xs text-bone-muted mt-1 max-w-xs mx-auto">
                  Add products in Store &amp; Orders to start accepting local and international orders.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-bone/10">
                {recentOrders.map((o) => (
                  <Link
                    key={o.id}
                    href="/admin/store"
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-bone/5 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-bone truncate">
                        {o.customerName}
                      </p>
                      <p className="text-xs text-bone-muted truncate">
                        {o.orderNumber} · {o.city}, {o.country}
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-bone/10 text-bone font-medium shrink-0">
                      {o.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Columns: Flagship Retainer Card + Activity Timeline */}
        <div className="lg:col-span-4 space-y-6">
          {/* Dark Ink Contrast Retainer Card */}
          <section className="rounded-xl bg-[#061C1C] text-[#F3EEE3] p-6 border border-[#F3EEE3]/12 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-clementine font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Retainer Plan
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {retainer?.status ?? "ACTIVE"}
              </span>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#F3EEE3]">
                {retainer?.planName ?? "Enterprise Digital Retainer"}
              </h2>
              <p className="mt-1 text-xs text-[#9CB0AF]">
                Managed by 0906 Technologies
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F3EEE3]/10 text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#9CB0AF]">
                  Next Renewal
                </p>
                <p className="mt-1 font-medium text-[#F3EEE3]">
                  {renewalFormatted}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#9CB0AF]">
                  Care Level
                </p>
                <p className="mt-1 font-medium text-[#F3EEE3]">
                  24/7 Priority
                </p>
              </div>
            </div>

            <Link
              href="/admin/retainer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-clementine text-[#061C1C] px-4 py-2.5 text-xs font-semibold hover:bg-glow transition"
            >
              <HandHeart className="w-3.5 h-3.5" />
              {isSuperAdmin ? "Manage Retainer & Billing" : "View Retainer & Invoices"}
            </Link>
          </section>

          {/* Recent Activity Timeline */}
          <section className="rounded-xl bg-ink-surface border border-bone/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-bone">
                Recent Activity
              </h2>
              <Clock className="w-3.5 h-3.5 text-bone-muted" />
            </div>

            {recentLogs.length === 0 ? (
              <p className="text-xs text-bone-muted py-4">
                No recent activity recorded.
              </p>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="relative pl-4 border-l border-bone/15 space-y-0.5"
                  >
                    <span className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-clementine" />
                    <p className="text-xs text-bone leading-snug">
                      {log.summary}
                    </p>
                    <p className="text-[10px] text-bone-muted">
                      {log.actorEmail} ·{" "}
                      {new Date(log.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
