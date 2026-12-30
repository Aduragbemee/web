"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Copy,
  Check,
  X,
  Sliders,
  FileText,
  Building2,
  Printer,
  Send,
} from "lucide-react";

type FeatureFlags = {
  emailMarketing: boolean;
  liveSupport: boolean;
  store: boolean;
  listeningParties: boolean;
};

interface RetainerSubscription {
  id: string;
  clientName: string;
  planName: string;
  tier: string;
  monthlyFee: number;
  currency: string;
  status: string;
  billingCycle: string;
  renewalDate: string;
  slaTarget: string;
  featureFlags: string;
  updatedAt: string;
}

interface RetainerInvoice {
  id: string;
  invoiceNumber: string;
  title: string;
  amount: number;
  currency: string;
  status: string;
  dueDate: string;
  paidAt: string | null;
  paymentMethod: string | null;
  paymentRef: string | null;
  notes: string | null;
  createdAt: string;
}

interface MaintenanceLog {
  id: string;
  title: string;
  category: string;
  status: string;
  performedBy: string;
  summary: string;
  performedAt: string;
}

interface RetainerResponse {
  subscription: RetainerSubscription;
  invoices: RetainerInvoice[];
  maintenanceLogs: MaintenanceLog[];
  effectiveRole: "AGENCY_ADMIN" | "ARTIST_MANAGER";
  realRole: "AGENCY_ADMIN" | "ARTIST_MANAGER";
}

const MODULE_META: { key: keyof FeatureFlags; label: string; desc: string }[] = [
  {
    key: "emailMarketing",
    label: "Email Marketing",
    desc: "Campaign broadcasts & subscriber automation",
  },
  {
    key: "liveSupport",
    label: "Live Support",
    desc: "Concierge chat inbox & visitor routing",
  },
  {
    key: "store",
    label: "Store & Orders",
    desc: "Merchandise storefront & fulfillment",
  },
  {
    key: "listeningParties",
    label: "Listening Parties",
    desc: "Live album rooms, RSVPs & moderation",
  },
];

function parseFlags(raw: string | undefined): FeatureFlags {
  const defaults: FeatureFlags = {
    emailMarketing: true,
    liveSupport: true,
    store: true,
    listeningParties: true,
  };
  if (!raw) return defaults;
  try {
    const parsed = JSON.parse(raw) as Partial<FeatureFlags>;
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

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeClass(status: string) {
  switch (status.toUpperCase()) {
    case "ACTIVE":
    case "PAID":
    case "COMPLETED":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "PAST_DUE":
    case "OVERDUE":
    case "IN_PROGRESS":
      return "bg-clementine/15 text-clementine border-clementine/35";
    case "PAUSED":
    case "CANCELLED":
      return "bg-red-500/15 text-red-300 border-red-500/30";
    default:
      return "bg-lemon/15 text-lemon border-lemon/30";
  }
}

export default function AdminRetainerPage() {
  const [data, setData] = useState<RetainerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Super Admin subscription edit state
  const [planName, setPlanName] = useState("");
  const [tier, setTier] = useState("FLAGSHIP");
  const [monthlyFee, setMonthlyFee] = useState("450000");
  const [currency, setCurrency] = useState("NGN");
  const [status, setStatus] = useState("ACTIVE");
  const [billingCycle, setBillingCycle] = useState("MONTHLY");
  const [renewalDate, setRenewalDate] = useState("");
  const [slaTarget, setSlaTarget] = useState("");
  const [flags, setFlags] = useState<FeatureFlags>({
    emailMarketing: true,
    liveSupport: true,
    store: true,
    listeningParties: true,
  });
  const [savingPlan, setSavingPlan] = useState(false);

  // Create invoice form
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [invTitle, setInvTitle] = useState("Monthly Digital Retainer");
  const [invAmount, setInvAmount] = useState("450000");
  const [invCurrency, setInvCurrency] = useState("NGN");
  const [invDueDate, setInvDueDate] = useState("");
  const [invNotes, setInvNotes] = useState("");
  const [creatingInvoice, setCreatingInvoice] = useState(false);

  // Create maintenance log form
  const [showMaintForm, setShowMaintForm] = useState(false);
  const [maintTitle, setMaintTitle] = useState("");
  const [maintCategory, setMaintCategory] = useState("INFRASTRUCTURE");
  const [maintStatus, setMaintStatus] = useState("COMPLETED");
  const [maintSummary, setMaintSummary] = useState("");
  const [creatingMaint, setCreatingMaint] = useState(false);

  // Artist Admin pay modal
  const [payInvoice, setPayInvoice] = useState<RetainerInvoice | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [payingOnline, setPayingOnline] = useState<string | null>(null);
  const [payFallbackMsg, setPayFallbackMsg] = useState<string | null>(null);
  const [payModalError, setPayModalError] = useState<string | null>(null);

  // Super Admin monthly executive report
  const [sendingReport, setSendingReport] = useState(false);
  const [reportBanner, setReportBanner] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchRetainer = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/retainer", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Unable to load retainer data.");
      }
      const json: RetainerResponse = await res.json();
      setData(json);
      setPlanName(json.subscription.planName);
      setTier(json.subscription.tier);
      setMonthlyFee(String(json.subscription.monthlyFee));
      setCurrency(json.subscription.currency);
      setStatus(json.subscription.status);
      setBillingCycle(json.subscription.billingCycle);
      setRenewalDate(
        json.subscription.renewalDate
          ? new Date(json.subscription.renewalDate).toISOString().slice(0, 10)
          : ""
      );
      setSlaTarget(json.subscription.slaTarget);
      setFlags(parseFlags(json.subscription.featureFlags));
      setInvAmount(String(json.subscription.monthlyFee));
      setInvCurrency(json.subscription.currency);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRetainer();
  }, [fetchRetainer]);

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault();
    setSavingPlan(true);
    try {
      const res = await fetch("/api/admin/retainer", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName,
          tier,
          monthlyFee: Number(monthlyFee),
          currency,
          status,
          billingCycle,
          renewalDate,
          slaTarget,
          featureFlags: flags,
        }),
      });
      if (!res.ok) throw new Error("Failed to save retainer settings.");
      await fetchRetainer();
      showToast("Retainer plan & feature gates updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    setCreatingInvoice(true);
    try {
      const res = await fetch("/api/admin/retainer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_INVOICE",
          title: invTitle,
          amount: Number(invAmount),
          currency: invCurrency,
          dueDate: invDueDate || undefined,
          notes: invNotes || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to issue invoice.");
      setShowInvoiceForm(false);
      setInvNotes("");
      await fetchRetainer();
      showToast("Invoice issued successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to issue invoice.");
    } finally {
      setCreatingInvoice(false);
    }
  }

  async function handleUpdateInvoiceStatus(
    invoiceId: string,
    nextStatus: "PAID" | "OVERDUE" | "SENT"
  ) {
    try {
      const res = await fetch("/api/admin/retainer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_INVOICE_STATUS",
          invoiceId,
          status: nextStatus,
        }),
      });
      if (!res.ok) throw new Error("Failed to update invoice status.");
      await fetchRetainer();
      showToast(`Invoice marked as ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function handleCreateMaintenance(e: React.FormEvent) {
    e.preventDefault();
    setCreatingMaint(true);
    try {
      const res = await fetch("/api/admin/retainer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_MAINTENANCE_LOG",
          title: maintTitle,
          category: maintCategory,
          status: maintStatus,
          summary: maintSummary,
        }),
      });
      if (!res.ok) throw new Error("Failed to add maintenance log.");
      setShowMaintForm(false);
      setMaintTitle("");
      setMaintSummary("");
      await fetchRetainer();
      showToast("SLA maintenance log recorded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to log maintenance.");
    } finally {
      setCreatingMaint(false);
    }
  }

  function handleCopy(label: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  }

  async function handleSendMonthlyReport() {
    setSendingReport(true);
    setError(null);
    setReportBanner(null);
    try {
      const res = await fetch("/api/admin/reports/monthly", {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        recipients?: string[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to send monthly executive report.");
      }
      const count = json.recipients?.length ?? 0;
      setReportBanner(
        `Monthly Executive Summary sent to ${count} active admin${count === 1 ? "" : "s"} (${(json.recipients ?? []).join(", ")}).`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send monthly executive report."
      );
    } finally {
      setSendingReport(false);
    }
  }

  async function handlePayOnline(provider: "PAYSTACK" | "STRIPE") {
    if (!payInvoice) return;
    setPayingOnline(provider);
    setPayFallbackMsg(null);
    setPayModalError(null);
    try {
      const res = await fetch("/api/admin/retainer/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: payInvoice.id,
          provider,
        }),
      });
      const json = (await res.json()) as {
        mode?: "LIVE" | "MANUAL_FALLBACK";
        authorizationUrl?: string | null;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || "Unable to initialize online payment.");
      }
      if (json.mode === "LIVE" && json.authorizationUrl) {
        window.location.href = json.authorizationUrl;
        return;
      }
      setPayFallbackMsg(
        json.message ||
          "Online gateway is in manual fallback mode. Please complete settlement using the Direct Bank Transfer details below."
      );
    } catch (err) {
      setPayModalError(
        err instanceof Error ? err.message : "Online payment initialization failed."
      );
    } finally {
      setPayingOnline(null);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-bone-muted">
        Loading 0906 Technologies Retainer Suite...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-bone/15 bg-surface p-8 text-sm text-clementine">
        {error ?? "Unable to load retainer overview."}
      </div>
    );
  }

  const isSuperAdmin = data.effectiveRole === "AGENCY_ADMIN";
  const sub = data.subscription;
  const parsedFlags = parseFlags(sub.featureFlags);
  const outstandingCount = data.invoices.filter(
    (inv) => inv.status === "SENT" || inv.status === "OVERDUE"
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bone/12 pb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-clementine font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            0906 Technologies · Retainer &amp; SLA Suite
          </p>
          <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl text-bone">
            Digital Retainer &amp; Billing
          </h1>
          <p className="mt-1 text-sm text-bone-muted">
            {isSuperAdmin
              ? "Manage client subscription terms, module feature gates, invoices, and SLA maintenance logs."
              : "Transparent overview of your active digital retainer, SLA coverage, and billing history."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleSendMonthlyReport}
              disabled={sendingReport}
              className="inline-flex items-center gap-2 rounded-md border border-clementine/40 bg-clementine/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-clementine transition hover:bg-clementine hover:text-ink disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {sendingReport ? "Sending Report..." : "Send Monthly Executive Report"}
            </button>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${statusBadgeClass(
              sub.status
            )}`}
          >
            {sub.status === "ACTIVE" ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {sub.status}
          </span>
        </div>
      </div>

      {reportBanner && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {reportBanner}
          </span>
          <button
            type="button"
            onClick={() => setReportBanner(null)}
            aria-label="Dismiss report confirmation"
            className="text-emerald-300/80 hover:text-emerald-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {toast && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-clementine/40 bg-clementine/10 px-4 py-3 text-xs text-clementine">
          {error}
        </div>
      )}

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-bone/12 bg-surface p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted">
            Active Plan
          </p>
          <p className="mt-2 font-editorial text-xl text-bone">{sub.planName}</p>
          <p className="mt-1 text-xs text-lemon">
            {sub.tier} · {sub.billingCycle}
          </p>
        </div>

        <div className="rounded-xl border border-bone/12 bg-surface p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted">
            Retainer Fee
          </p>
          <p className="mt-2 font-editorial text-2xl text-bone">
            {formatMoney(sub.monthlyFee, sub.currency)}
          </p>
          <p className="mt-1 text-xs text-bone-muted">
            {outstandingCount > 0
              ? `${outstandingCount} open invoice${outstandingCount > 1 ? "s" : ""}`
              : "All invoices settled"}
          </p>
        </div>

        <div className="rounded-xl border border-bone/12 bg-surface p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted">
            Next Renewal
          </p>
          <p className="mt-2 font-editorial text-2xl text-bone">
            {formatDate(sub.renewalDate)}
          </p>
          <p className="mt-1 text-xs text-bone-muted flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-clementine" />
            Auto-tracked cycle
          </p>
        </div>

        <div className="rounded-xl border border-bone/12 bg-surface p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted">
            SLA Target
          </p>
          <p className="mt-2 text-sm font-medium text-bone leading-snug">
            {sub.slaTarget}
          </p>
          <p className="mt-1.5 text-xs text-lemon">
            Managed by 0906 Technologies
          </p>
        </div>
      </div>

      {/* Super Admin Plan & Feature Gate Controls OR Artist Admin Active Modules */}
      {isSuperAdmin ? (
        <form
          onSubmit={handleSavePlan}
          className="rounded-xl border border-bone/12 bg-surface p-6 space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-bone/10 pb-4">
            <div className="flex items-center gap-2.5">
              <Sliders className="h-4 w-4 text-clementine" />
              <h2 className="font-editorial text-xl text-bone">
                Retainer Configuration &amp; Module Gates
              </h2>
            </div>
            <button
              type="submit"
              disabled={savingPlan}
              className="rounded-md bg-clementine px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {savingPlan ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Plan Name
              </label>
              <input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="PAST_DUE">PAST_DUE</option>
                <option value="PAUSED">PAUSED</option>
                <option value="TRIAL">TRIAL</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Tier
              </label>
              <input
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Fee Amount
              </label>
              <input
                type="number"
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Currency &amp; Cycle
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                </select>
                <select
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value)}
                  className="rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
                >
                  <option value="MONTHLY">MONTHLY</option>
                  <option value="QUARTERLY">QUARTERLY</option>
                  <option value="ANNUAL">ANNUAL</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
                Renewal Date
              </label>
              <input
                type="date"
                value={renewalDate}
                onChange={(e) => setRenewalDate(e.target.value)}
                className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-1.5">
              SLA Target
            </label>
            <input
              value={slaTarget}
              onChange={(e) => setSlaTarget(e.target.value)}
              className="w-full rounded-md border border-bone/15 bg-ink px-3 py-2 text-sm text-bone focus:border-clementine focus:outline-none"
            />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-bone-muted mb-3">
              Client Module Feature Gates
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {MODULE_META.map((mod) => {
                const enabled = flags[mod.key];
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() =>
                      setFlags((prev) => ({
                        ...prev,
                        [mod.key]: !prev[mod.key],
                      }))
                    }
                    className={`rounded-lg border p-3.5 text-left transition cursor-pointer ${
                      enabled
                        ? "border-clementine/40 bg-ink"
                        : "border-bone/10 bg-ink/50 opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-bone">
                        {mod.label}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-[0.14em] font-semibold ${
                          enabled ? "text-lemon" : "text-bone-muted"
                        }`}
                      >
                        {enabled ? "ON" : "PAUSED"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-bone-muted">{mod.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-bone/12 bg-surface p-6">
          <h2 className="font-editorial text-xl text-bone">Active Modules</h2>
          <p className="mt-1 text-xs text-bone-muted">
            Modules currently provisioned under your 0906 Technologies retainer.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MODULE_META.map((mod) => {
              const active = sub.status !== "PAUSED" && parsedFlags[mod.key];
              return (
                <div
                  key={mod.key}
                  className="rounded-lg border border-bone/10 bg-ink p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-bone">
                      {mod.label}
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-[0.14em] font-semibold ${
                        active ? "text-emerald-300" : "text-clementine"
                      }`}
                    >
                      {active ? "Active" : "Paused"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-bone-muted">{mod.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Invoices Section */}
      <div className="rounded-xl border border-bone/12 bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-clementine" />
            <h2 className="font-editorial text-xl text-bone">
              Retainer Invoices
            </h2>
          </div>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowInvoiceForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md bg-clementine px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Issue Invoice
            </button>
          )}
        </div>

        {isSuperAdmin && showInvoiceForm && (
          <form
            onSubmit={handleCreateInvoice}
            className="rounded-lg border border-bone/12 bg-ink p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              required
              placeholder="Invoice title"
              value={invTitle}
              onChange={(e) => setInvTitle(e.target.value)}
              className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Amount"
              value={invAmount}
              onChange={(e) => setInvAmount(e.target.value)}
              className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
            />
            <input
              type="date"
              value={invDueDate}
              onChange={(e) => setInvDueDate(e.target.value)}
              className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
            />
            <button
              type="submit"
              disabled={creatingInvoice}
              className="rounded-md bg-clementine px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink disabled:opacity-50 cursor-pointer"
            >
              {creatingInvoice ? "Issuing..." : "Create Invoice"}
            </button>
            <input
              placeholder="Optional notes"
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              className="sm:col-span-2 lg:col-span-4 rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
            />
          </form>
        )}

        {data.invoices.length === 0 ? (
          <p className="text-sm text-bone-muted py-4">
            No invoices have been issued yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bone/12 text-[11px] uppercase tracking-[0.16em] text-bone-muted">
                  <th className="py-3 pr-4">Invoice</th>
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/10">
                {data.invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-ink/40 transition">
                    <td className="py-3.5 pr-4 font-mono text-bone">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 pr-4 text-bone">
                      <p className="font-medium">{inv.title}</p>
                      {inv.notes && (
                        <p className="text-[11px] text-bone-muted mt-0.5">
                          {inv.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-lemon">
                      {formatMoney(inv.amount, inv.currency)}
                    </td>
                    <td className="py-3.5 pr-4 text-bone-muted">
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${statusBadgeClass(
                          inv.status
                        )}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/admin/retainer/invoices/${inv.id}`}
                          className="inline-flex items-center gap-1 rounded border border-bone/20 px-2.5 py-1 text-[11px] text-bone hover:border-clementine hover:text-clementine transition"
                        >
                          <Printer className="h-3 w-3" />
                          Print / PDF
                        </Link>
                        {isSuperAdmin ? (
                          <>
                            {inv.status !== "PAID" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateInvoiceStatus(inv.id, "PAID")
                                }
                                className="rounded border border-emerald-500/40 px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            )}
                            {inv.status !== "OVERDUE" && inv.status !== "PAID" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateInvoiceStatus(inv.id, "OVERDUE")
                                }
                                className="rounded border border-clementine/40 px-2.5 py-1 text-[11px] text-clementine hover:bg-clementine/15 cursor-pointer"
                              >
                                Mark Overdue
                              </button>
                            )}
                          </>
                        ) : inv.status !== "PAID" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPayFallbackMsg(null);
                              setPayModalError(null);
                              setPayInvoice(inv);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md bg-clementine px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink hover:opacity-90 cursor-pointer"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Pay Invoice
                          </button>
                        ) : (
                          <span className="text-[11px] text-bone-muted">
                            Paid {formatDate(inv.paidAt)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SLA Maintenance History */}
      <div className="rounded-xl border border-bone/12 bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Wrench className="h-4 w-4 text-clementine" />
            <h2 className="font-editorial text-xl text-bone">
              SLA Maintenance History
            </h2>
          </div>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowMaintForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-bone/15 bg-ink px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-bone hover:border-clementine cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-clementine" />
              Log Maintenance
            </button>
          )}
        </div>

        {isSuperAdmin && showMaintForm && (
          <form
            onSubmit={handleCreateMaintenance}
            className="rounded-lg border border-bone/12 bg-ink p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Maintenance title"
                value={maintTitle}
                onChange={(e) => setMaintTitle(e.target.value)}
                className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
              />
              <select
                value={maintCategory}
                onChange={(e) => setMaintCategory(e.target.value)}
                className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
              >
                <option value="INFRASTRUCTURE">INFRASTRUCTURE</option>
                <option value="SECURITY">SECURITY</option>
                <option value="PERFORMANCE">PERFORMANCE</option>
                <option value="FEATURE_UPDATE">FEATURE_UPDATE</option>
              </select>
              <select
                value={maintStatus}
                onChange={(e) => setMaintStatus(e.target.value)}
                className="rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
              >
                <option value="COMPLETED">COMPLETED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="SCHEDULED">SCHEDULED</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Summary of work completed..."
              value={maintSummary}
              onChange={(e) => setMaintSummary(e.target.value)}
              className="w-full rounded-md border border-bone/15 bg-surface px-3 py-2 text-xs text-bone focus:border-clementine focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={creatingMaint}
                className="rounded-md bg-clementine px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink disabled:opacity-50 cursor-pointer"
              >
                {creatingMaint ? "Logging..." : "Save Log"}
              </button>
            </div>
          </form>
        )}

        {data.maintenanceLogs.length === 0 ? (
          <p className="text-sm text-bone-muted py-4">
            No maintenance logs recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {data.maintenanceLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-bone/10 bg-ink p-4 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-bone">
                      {log.title}
                    </span>
                    <span className="rounded bg-surface px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-lemon">
                      {log.category}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${statusBadgeClass(
                        log.status
                      )}`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-bone-muted leading-relaxed">
                    {log.summary}
                  </p>
                </div>
                <div className="text-right text-[11px] text-bone-muted">
                  <p className="text-bone">{log.performedBy}</p>
                  <p>{formatDate(log.performedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1-Click Pay Invoice Modal (Artist Admin) */}
      {payInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-bone/15 bg-surface p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-bone/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-clementine font-medium">
                  0906 Technologies · Invoice Settlement
                </p>
                <h3 className="mt-1 font-editorial text-2xl text-bone">
                  Pay {payInvoice.invoiceNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPayInvoice(null)}
                aria-label="Close payment modal"
                className="rounded-md p-1.5 text-bone-muted hover:text-bone cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-lg border border-bone/10 bg-ink p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-bone-muted">{payInvoice.title}</p>
                <p className="text-[11px] text-bone-muted mt-0.5">
                  Due {formatDate(payInvoice.dueDate)}
                </p>
              </div>
              <p className="font-editorial text-2xl text-lemon">
                {formatMoney(payInvoice.amount, payInvoice.currency)}
              </p>
            </div>

            {/* Option 1: Pay Online (Paystack / Stripe) */}
            <div className="rounded-lg border border-clementine/30 bg-ink p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-bone">
                <CreditCard className="h-4 w-4 text-clementine" />
                Pay Online (Paystack / Stripe)
              </div>
              <p className="text-xs text-bone-muted">
                Pay securely with card, bank transfer, or USSD using invoice
                reference{" "}
                <strong className="text-bone">{payInvoice.invoiceNumber}</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={payingOnline !== null}
                  onClick={() => handlePayOnline("PAYSTACK")}
                  className="inline-flex items-center gap-2 rounded-md bg-clementine px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {payingOnline === "PAYSTACK"
                    ? "Connecting..."
                    : "Pay with Paystack"}
                </button>
                <button
                  type="button"
                  disabled={payingOnline !== null}
                  onClick={() => handlePayOnline("STRIPE")}
                  className="inline-flex items-center gap-2 rounded-md border border-bone/20 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-bone hover:border-clementine disabled:opacity-50 cursor-pointer"
                >
                  {payingOnline === "STRIPE"
                    ? "Connecting..."
                    : "Pay with Stripe"}
                </button>
              </div>
              {payFallbackMsg && (
                <div className="rounded-md border border-lemon/35 bg-lemon/10 px-3 py-2.5 text-xs text-lemon">
                  {payFallbackMsg}
                </div>
              )}
              {payModalError && (
                <div className="rounded-md border border-clementine/40 bg-clementine/10 px-3 py-2.5 text-xs text-clementine">
                  {payModalError}
                </div>
              )}
            </div>

            {/* Option 2: Direct Bank Transfer */}
            <div className="rounded-lg border border-bone/12 bg-ink p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-bone">
                <Building2 className="h-4 w-4 text-lemon" />
                Direct Bank Transfer (NGN)
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-bone-muted">Bank Name</span>
                  <span className="font-medium text-bone">Providus Bank</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-bone-muted">Account Name</span>
                  <span className="font-medium text-bone">
                    0906 Technologies Ltd
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-bone-muted">Account Number</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("acct", "1304906090")}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-lemon hover:underline cursor-pointer"
                  >
                    1304906090
                    {copiedField === "acct" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-bone-muted">Narration / Reference</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("ref", payInvoice.invoiceNumber)}
                    className="inline-flex items-center gap-1.5 font-mono text-bone hover:underline cursor-pointer"
                  >
                    {payInvoice.invoiceNumber}
                    {copiedField === "ref" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-bone-muted pt-1">
                Once transferred, your 0906 Technologies account manager will
                reconcile and mark the invoice as PAID within 4 SLA hours.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
