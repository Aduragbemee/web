"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Disc3,
  Radio,
  Calendar,
  Mail,
  Send,
  ShoppingBag,
  Heart,
  HandHeart,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  MessageCircle,
  CreditCard,
  Users,
  Eye,
  EyeOff,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type AdminRole = "AGENCY_ADMIN" | "ARTIST_MANAGER";

interface AdminSidebarProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  realRole: AdminRole;
  effectiveRole: AdminRole;
}

const operationsLinks = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/support", label: "Live Support", icon: MessageCircle },
  { href: "/admin/bookings", label: "Bookings Inbox", icon: Mail },
  { href: "/admin/marketing", label: "Email Marketing", icon: Send },
  { href: "/admin/releases", label: "Releases", icon: Disc3 },
  { href: "/admin/listening-parties", label: "Listening Party", icon: Radio },
  { href: "/admin/events", label: "Gatherings", icon: Calendar },
  { href: "/admin/store", label: "Store & Orders", icon: ShoppingBag },
  { href: "/admin/partnerships", label: "Partnerships", icon: HandHeart },
  { href: "/admin/ministry", label: "Prayers & Fans", icon: Heart },
];

export function AdminSidebar({
  realRole,
  effectiveRole,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [togglingPreview, setTogglingPreview] = useState(false);

  const isPreviewingAsArtist =
    realRole === "AGENCY_ADMIN" && effectiveRole === "ARTIST_MANAGER";

  const agencyLinks =
    effectiveRole === "AGENCY_ADMIN"
      ? [
          {
            href: "/admin/retainer",
            label: "Retainer & Billing",
            icon: CreditCard,
          },
          { href: "/admin/team", label: "Team & Access", icon: Users },
          { href: "/admin/settings", label: "Site Settings", icon: Settings },
        ]
      : [
          {
            href: "/admin/retainer",
            label: "Retainer & Invoices",
            icon: CreditCard,
          },
        ];

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleTogglePreview() {
    if (togglingPreview) return;
    setTogglingPreview(true);
    try {
      const res = await fetch("/api/admin/preview-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enable: !isPreviewingAsArtist }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setTogglingPreview(false);
    }
  }

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-ink-surface border-b lg:border-b-0 lg:border-r border-bone/12 flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between pb-4 lg:pb-5 border-b border-bone/10">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-clementine font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              0906 Technologies
            </p>
            <p className="mt-1 font-editorial text-2xl text-bone leading-none">
              Aduragbemeee
            </p>
            <p className="text-[11px] text-bone-muted truncate mt-1 max-w-44">
              {effectiveRole === "AGENCY_ADMIN"
                ? "Agency Admin"
                : isPreviewingAsArtist
                  ? "Artist Preview"
                  : "Artist Team"}
            </p>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle admin menu"
              className="p-2 rounded-md border border-bone/15 text-bone"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav
          className={`mt-4 space-y-5 ${
            mobileOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="space-y-1">
            {operationsLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] transition ${
                    active
                      ? "bg-clementine text-ink font-semibold"
                      : "text-bone-muted hover:text-bone hover:bg-ink-deep/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-bone/10 space-y-1">
            <p className="px-3.5 pb-1.5 text-[10px] uppercase tracking-[0.22em] text-bone-muted/80 font-medium">
              {effectiveRole === "AGENCY_ADMIN" ? "0906 Agency" : "Retainer"}
            </p>
            {agencyLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] transition ${
                    active
                      ? "bg-clementine text-ink font-semibold"
                      : "text-bone-muted hover:text-bone hover:bg-ink-deep/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      <div
        className={`mt-6 pt-5 border-t border-bone/10 space-y-2 ${
          mobileOpen ? "block" : "hidden lg:block"
        }`}
      >
        {realRole === "AGENCY_ADMIN" && (
          <button
            type="button"
            onClick={handleTogglePreview}
            disabled={togglingPreview}
            className={`w-full flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs font-medium transition cursor-pointer disabled:opacity-50 ${
              isPreviewingAsArtist
                ? "bg-clementine/15 text-clementine border border-clementine/40 hover:bg-clementine/25"
                : "border border-bone/15 text-bone-muted hover:text-bone hover:bg-ink-deep/60"
            }`}
          >
            {isPreviewingAsArtist ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 shrink-0" />
            )}
            {togglingPreview
              ? "Switching..."
              : isPreviewingAsArtist
                ? "Exit Artist Preview"
                : "Preview as Artist"}
          </button>
        )}
        <div className="hidden lg:flex items-center justify-between px-3.5 pb-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-bone-muted">
            Theme
          </span>
          <ThemeToggle />
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs text-lemon hover:bg-ink-deep/60 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Live Platform
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs text-bone-muted hover:text-clementine hover:bg-ink-deep/60 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
