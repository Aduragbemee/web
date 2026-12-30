import React from "react";
import Link from "next/link";
import { ShieldAlert, Lock, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getEffectiveRole, requireAdmin } from "@/lib/auth";

export type GatedModuleKey =
  | "emailMarketing"
  | "liveSupport"
  | "store"
  | "listeningParties";

const MODULE_LABELS: Record<GatedModuleKey, string> = {
  emailMarketing: "Email Marketing & Broadcasts",
  liveSupport: "Live Support & Concierge",
  store: "Merchandise Store & Orders",
  listeningParties: "Listening Parties & Live Rooms",
};

interface ModuleGateProps {
  module: GatedModuleKey;
  children: React.ReactNode;
}

function parseFeatureFlags(raw: string | null | undefined): Record<GatedModuleKey, boolean> {
  const defaults: Record<GatedModuleKey, boolean> = {
    emailMarketing: true,
    liveSupport: true,
    store: true,
    listeningParties: true,
  };
  if (!raw) return defaults;
  try {
    const parsed = JSON.parse(raw) as Partial<Record<GatedModuleKey, boolean>>;
    return {
      emailMarketing: parsed.emailMarketing ?? true,
      liveSupport: parsed.liveSupport ?? true,
      store: parsed.store ?? true,
      listeningParties: parsed.listeningParties ?? true,
    };
  } catch {
    return defaults;
  }
}

export async function ModuleGate({ module, children }: ModuleGateProps) {
  const session = await requireAdmin();
  if (!session) {
    return <>{children}</>;
  }

  const [effectiveRole, subscription] = await Promise.all([
    getEffectiveRole(session),
    prisma.retainerSubscription.findUnique({ where: { id: "singleton" } }),
  ]);

  const flags = parseFeatureFlags(subscription?.featureFlags);
  const isRetainerPaused = subscription?.status === "PAUSED";
  const isModuleDisabled = isRetainerPaused || !flags[module];

  if (!isModuleDisabled) {
    return <>{children}</>;
  }

  // Super Admin always bypasses the gate with a subtle indicator
  if (effectiveRole === "AGENCY_ADMIN") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-clementine/30 bg-surface px-4 py-3 text-xs text-bone">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-clementine" />
            <span>
              <strong className="text-lemon">Super Admin Bypass:</strong>{" "}
              {MODULE_LABELS[module]} is currently{" "}
              {isRetainerPaused ? "paused (retainer status: PAUSED)" : "disabled"}{" "}
              for Artist Admin accounts.
            </span>
          </div>
          <Link
            href="/admin/retainer"
            className="inline-flex items-center gap-1.5 font-medium text-clementine hover:underline"
          >
            Manage Retainer
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {children}
      </div>
    );
  }

  // Calm, transparent Retainer Status card for Artist Admin
  return (
    <div className="mx-auto max-w-2xl py-12">
      <div className="rounded-xl border border-bone/15 bg-surface p-8 sm:p-10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink border border-bone/15 text-clementine">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-clementine font-medium">
              0906 Technologies · Retainer Status
            </p>
            <h1 className="font-editorial text-2xl text-bone mt-0.5">
              {MODULE_LABELS[module]} is Currently Paused
            </h1>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-bone-muted">
          {isRetainerPaused
            ? "Your digital retainer subscription is currently paused, so this module is temporarily unavailable. All of your historical records and data remain safely preserved."
            : "This module is currently paused on your active digital retainer plan. All existing data remains safely stored and can be resumed immediately once reactivated."}
        </p>

        <div className="mt-6 rounded-lg border border-bone/10 bg-ink p-4 text-xs text-bone-muted flex flex-wrap items-center justify-between gap-2">
          <span>
            Plan:{" "}
            <strong className="text-bone">
              {subscription?.planName ?? "Enterprise Digital Retainer"}
            </strong>
          </span>
          <span>
            Status:{" "}
            <strong className="text-lemon">
              {subscription?.status ?? "PAUSED"}
            </strong>
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/admin/retainer"
            className="inline-flex items-center gap-2 rounded-md bg-clementine px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition hover:opacity-90"
          >
            View &amp; Pay Invoice
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-md border border-bone/15 bg-ink px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-bone-muted transition hover:text-bone"
          >
            Back to Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
