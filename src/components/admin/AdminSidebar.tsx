"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Disc3,
  Radio,
  Calendar,
  Mail,
  ShoppingBag,
  Heart,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";

interface AdminSidebarProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/releases", label: "Releases", icon: Disc3 },
  { href: "/admin/listening-parties", label: "Listening Party", icon: Radio },
  { href: "/admin/events", label: "Tour & Events", icon: Calendar },
  { href: "/admin/bookings", label: "Bookings Inbox", icon: Mail },
  { href: "/admin/support", label: "Live Support", icon: MessageCircle },
  { href: "/admin/store", label: "Store", icon: ShoppingBag },
  { href: "/admin/ministry", label: "Prayers & Fans", icon: Heart },
  { href: "/admin/settings", label: "Settings & Audit", icon: Settings },
];

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-ink-surface border-b lg:border-b-0 lg:border-r border-clementine/15 flex flex-col justify-between p-5">
      <div>
        <div className="pb-5 border-b border-bone/12">
          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-clementine">
            <ShieldCheck className="w-3.5 h-3.5" />
            0906 Technologies
          </p>
          <p className="mt-1 font-editorial text-2xl text-bone">
            Aduragbemeee
          </p>
          <p className="text-[11px] text-bone-muted truncate mt-0.5">
            {user.email} · {user.role === "AGENCY_ADMIN" ? "Agency" : "Artist Team"}
          </p>
        </div>

        <nav className="mt-5 space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] transition ${
                  active
                    ? "bg-clementine text-ink font-semibold"
                    : "text-bone-muted hover:text-bone hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 pt-5 border-t border-bone/12 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-lemon hover:bg-white/5 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Live Platform
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bone-muted hover:text-red-400 hover:bg-white/5 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
