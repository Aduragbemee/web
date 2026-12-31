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
  MessageCircle,
  CreditCard,
  Users,
  Eye,
  EyeOff,
  Menu,
  X,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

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

const workspaceLinks = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/support", label: "Live Support", icon: MessageCircle },
  { href: "/admin/bookings", label: "Bookings Inbox", icon: Mail },
  { href: "/admin/marketing", label: "Email Marketing", icon: Send },
];

const catalogLinks = [
  { href: "/admin/releases", label: "Releases", icon: Disc3 },
  { href: "/admin/listening-parties", label: "Listening Party", icon: Radio },
  { href: "/admin/events", label: "Gatherings", icon: Calendar },
  { href: "/admin/store", label: "Store & Orders", icon: ShoppingBag },
  { href: "/admin/partnerships", label: "Partnerships", icon: HandHeart },
  { href: "/admin/ministry", label: "Prayers & Fans", icon: Heart },
];

export function AdminSidebar({
  user,
  realRole,
  effectiveRole,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [togglingPreview, setTogglingPreview] = useState(false);

  const isPreviewingAsArtist =
    realRole === "AGENCY_ADMIN" && effectiveRole === "ARTIST_MANAGER";

  const managementLinks =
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

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

  function renderNavGroup(
    title: string,
    items: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]
  ) {
    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-[10px] uppercase tracking-[0.2em] text-bone-muted/70 font-medium">
          {title}
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-all ${
                isActive
                  ? "bg-clementine/12 text-clementine font-medium border border-clementine/25"
                  : "text-bone/75 hover:text-bone hover:bg-bone/5 border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive
                    ? "text-clementine"
                    : "text-bone-muted group-hover:text-bone"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-ink-surface border-b lg:border-b-0 lg:border-r border-bone/10 flex flex-col justify-between lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div className="p-4 lg:p-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-4 border-b border-bone/10">
          <Link href="/admin" className="group flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#061C1C] border border-clementine/30 flex items-center justify-center text-[#F6EE8F] font-editorial text-lg shrink-0">
              A
            </div>
            <div>
              <p className="font-editorial text-xl text-bone leading-none">
                Aduragbemeee
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-bone-muted">
                {effectiveRole === "AGENCY_ADMIN"
                  ? "Super Admin"
                  : "Artist Portal"}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="lg:hidden p-2 rounded-lg border border-bone/15 text-bone-muted hover:text-bone cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Preview Mode Banner */}
        {isPreviewingAsArtist && (
          <div className="mt-4 rounded-lg border border-clementine/30 bg-clementine/10 px-3 py-2 text-[11px] text-clementine flex items-center justify-between">
            <span>Previewing Artist View</span>
            <button
              type="button"
              onClick={handleTogglePreview}
              className="underline font-medium cursor-pointer"
            >
              Exit
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav
          className={`mt-5 space-y-5 ${
            mobileOpen ? "block" : "hidden lg:block"
          }`}
        >
          {renderNavGroup("Workspace", workspaceLinks)}
          {renderNavGroup("Catalog & Ministry", catalogLinks)}
          {renderNavGroup(
            effectiveRole === "AGENCY_ADMIN" ? "Governance" : "Retainer",
            managementLinks
          )}
        </nav>
      </div>

      {/* Footer Profile & Utilities */}
      <div
        className={`p-4 border-t border-bone/10 space-y-3 ${
          mobileOpen ? "block" : "hidden lg:block"
        }`}
      >
        {realRole === "AGENCY_ADMIN" && (
          <button
            type="button"
            disabled={togglingPreview}
            onClick={handleTogglePreview}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-bone/15 px-3 py-2 text-xs text-bone/80 hover:border-clementine/50 hover:text-bone transition cursor-pointer disabled:opacity-50"
          >
            {isPreviewingAsArtist ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-clementine" />
                Exit Artist Preview
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-clementine" />
                Preview as Artist
              </>
            )}
          </button>
        )}

        {/* Explicit 3-Way Theme Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-ink-deep border border-bone/10">
          {(
            [
              { id: "light", label: "Light", icon: Sun },
              { id: "dark", label: "Dark", icon: Moon },
              { id: "system", label: "Auto", icon: Monitor },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? "bg-ink-surface text-bone shadow-xs border border-bone/12"
                    : "text-bone-muted hover:text-bone"
                }`}
              >
                <Icon className="w-3 h-3" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs text-bone-muted hover:text-clementine transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Website
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg bg-ink-deep/60 border border-bone/10 px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-clementine/15 border border-clementine/30 flex items-center justify-center text-[11px] font-semibold text-clementine shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-bone truncate">
                {user.name}
              </p>
              <p className="text-[10px] text-bone-muted truncate">
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="p-1.5 rounded-md text-bone-muted hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
