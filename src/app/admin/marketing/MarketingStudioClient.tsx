"use client";

import React, { useEffect, useState } from "react";
import {
  Mail,
  Send,
  Save,
  Eye,
  Edit3,
  Users,
  Sparkles,
  ShoppingBag,
  HandHeart,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";

type MarketingSegment =
  | "ALL"
  | "NEWSLETTER"
  | "VIP_LISTENING"
  | "STORE_BUYERS"
  | "PARTNERS";

interface SegmentCounts {
  ALL: number;
  NEWSLETTER: number;
  VIP_LISTENING: number;
  STORE_BUYERS: number;
  PARTNERS: number;
}

interface EmailCampaign {
  id: string;
  subject: string;
  previewText: string | null;
  segment: string;
  bodyHtml: string;
  status: string;
  recipientCount: number;
  sentCount: number;
  openCount: number;
  sentAt: string | null;
  createdByEmail: string;
  createdAt: string;
}

interface EmailLogItem {
  id: string;
  campaignId: string | null;
  toEmail: string;
  subject: string;
  category: string;
  provider: string;
  status: string;
  openedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
}

const SEGMENT_META: Array<{
  key: MarketingSegment;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "ALL",
    label: "All Audiences",
    description: "Deduplicated union across every list",
    icon: Users,
  },
  {
    key: "NEWSLETTER",
    label: "Newsletter",
    description: "Active subscribed community members",
    icon: Mail,
  },
  {
    key: "VIP_LISTENING",
    label: "VIP Listening",
    description: "Listening party RSVP pass holders",
    icon: Sparkles,
  },
  {
    key: "STORE_BUYERS",
    label: "Store Buyers",
    description: "Verified merchandise & music customers",
    icon: ShoppingBag,
  },
  {
    key: "PARTNERS",
    label: "Ministry Partners",
    description: "Donors and ministry sponsors",
    icon: HandHeart,
  },
];

const INITIAL_COUNTS: SegmentCounts = {
  ALL: 0,
  NEWSLETTER: 0,
  VIP_LISTENING: 0,
  STORE_BUYERS: 0,
  PARTNERS: 0,
};

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatOpenRate(openCount: number, sentCount: number): string {
  if (sentCount <= 0) return "0.0%";
  const pct = (openCount / sentCount) * 100;
  return `${pct.toFixed(1)}%`;
}

export function MarketingStudioClient() {
  const [segmentCounts, setSegmentCounts] =
    useState<SegmentCounts>(INITIAL_COUNTS);
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [logs, setLogs] = useState<EmailLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [segment, setSegment] = useState<MarketingSegment>("ALL");
  const [bodyHtml, setBodyHtml] = useState(
    `<p style="margin:0 0 14px 0;">Grace and peace to you,</p>\n<p style="margin:0 0 14px 0;">We are thrilled to share what God is doing next in this season of worship.</p>\n<p style="margin:0;">With gratitude,<br/><strong>Aduragbemeee</strong></p>`
  );
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState<"DRAFT" | "SEND" | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadStudio() {
    try {
      const res = await fetch("/api/admin/marketing");
      if (res.ok) {
        const data = await res.json();
        setSegmentCounts(data.segmentCounts || INITIAL_COUNTS);
        setCampaigns(data.campaigns || []);
        setLogs(data.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudio();
  }, []);

  async function handleSubmit(sendNow: boolean) {
    setFeedback(null);
    if (!subject.trim() || !bodyHtml.trim()) {
      setFeedback({
        type: "error",
        message: "Please provide both a campaign subject and message body.",
      });
      return;
    }

    setSubmitting(sendNow ? "SEND" : "DRAFT");
    try {
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          previewText: previewText.trim() || undefined,
          segment,
          bodyHtml,
          sendNow,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Unable to save campaign.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: sendNow
          ? `Campaign dispatched to ${data.campaign.sentCount} of ${data.campaign.recipientCount} recipients.`
          : "Campaign draft saved successfully.",
      });
      setSubject("");
      setPreviewText("");
      await loadStudio();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while communicating with marketing API.",
      });
    } finally {
      setSubmitting(null);
    }
  }

  const selectedCount = segmentCounts[segment] ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          0906 Technologies · Audience Communications
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Email Marketing Studio
        </h1>
      </div>

      {/* Audience Segment Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {SEGMENT_META.map((item) => {
          const Icon = item.icon;
          const isSelected = segment === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSegment(item.key)}
              className={`text-left rounded-xl p-4 transition border ${
                isSelected
                  ? "bg-ink-surface border-clementine ring-1 ring-clementine/40"
                  : "bg-ink-surface gold-border hover:border-clementine/50"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <Icon
                  className={`w-4 h-4 ${
                    isSelected ? "text-clementine" : "text-bone-muted"
                  }`}
                />
                <span className="text-[10px] uppercase tracking-[0.18em] text-bone-muted">
                  {item.key.replace("_", " ")}
                </span>
              </div>
              <p className="font-editorial text-3xl text-bone">
                {loading ? "—" : segmentCounts[item.key].toLocaleString()}
              </p>
              <p className="text-xs font-medium text-bone mt-1">{item.label}</p>
              <p className="text-[11px] text-bone-muted mt-0.5 leading-snug">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Campaign Composer */}
      <section className="rounded-xl bg-ink-surface gold-border p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-bone/10 pb-4">
          <div>
            <h2 className="font-editorial text-2xl text-bone">
              Campaign Composer
            </h2>
            <p className="text-xs text-bone-muted">
              Target audience:{" "}
              <span className="text-clementine font-medium">
                {segment.replace("_", " ")}
              </span>{" "}
              ({selectedCount.toLocaleString()} deduplicated{" "}
              {selectedCount === 1 ? "recipient" : "recipients"})
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-bone/15 bg-ink-deep px-3.5 py-2 text-xs text-bone hover:border-clementine/60 transition self-start sm:self-auto"
          >
            {showPreview ? (
              <>
                <Edit3 className="w-3.5 h-3.5 text-clementine" />
                Back to Editor
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-clementine" />
                Live Preview
              </>
            )}
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-lg px-4 py-3 text-xs flex items-center gap-2 border ${
              feedback.type === "success"
                ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
                : "bg-red-950/40 border-red-500/30 text-red-200"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="campaign-subject"
              className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted"
            >
              Subject Line
            </label>
            <input
              id="campaign-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Crown of Mercy (Live) — Exclusive Listening Night"
              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone placeholder:text-bone-muted/50 focus:outline-none focus:border-clementine"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="campaign-segment"
              className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted"
            >
              Audience Segment
            </label>
            <select
              id="campaign-segment"
              value={segment}
              onChange={(e) => setSegment(e.target.value as MarketingSegment)}
              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
            >
              {SEGMENT_META.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label} ({segmentCounts[item.key]})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="campaign-preview"
            className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted"
          >
            Preview Text (Inbox Snippet)
          </label>
          <input
            id="campaign-preview"
            type="text"
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            placeholder="Short summary displayed next to the subject line in email clients"
            className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone placeholder:text-bone-muted/50 focus:outline-none focus:border-clementine"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="campaign-body"
            className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted"
          >
            {showPreview ? "Live Branded Preview" : "Campaign Body (HTML)"}
          </label>

          {showPreview ? (
            <div className="rounded-xl overflow-hidden border border-bone/15 bg-[#EAE4D7] p-6">
              <div className="max-w-xl mx-auto rounded-xl overflow-hidden border border-[#DFD7C5] bg-[#F3EEE3] text-[#061C1C]">
                <div className="bg-[#061C1C] px-6 py-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#F26B0F] font-semibold">
                    Official Communication
                  </p>
                  <p className="text-xl font-bold text-[#F3EEE3] mt-1">
                    Aduragbemeee
                  </p>
                </div>
                <div className="p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-[#061C1C]">
                    {subject || "Untitled Campaign"}
                  </h3>
                  <div
                    className="text-sm leading-relaxed text-[#162929] space-y-3"
                    dangerouslySetInnerHTML={{ __html: bodyHtml }}
                  />
                </div>
                <div className="px-6 py-4 border-t border-[#DFD7C5] text-[11px] text-[#6B7280]">
                  Managed by 0906 Technologies · Unsubscribe link appended
                  automatically
                </div>
              </div>
            </div>
          ) : (
            <textarea
              id="campaign-body"
              rows={8}
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              placeholder="<p>Write your HTML campaign message here...</p>"
              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-3 text-sm font-mono text-bone placeholder:text-bone-muted/50 focus:outline-none focus:border-clementine"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handleSubmit(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-bone/20 bg-ink-deep px-4 py-2.5 text-xs font-medium text-bone hover:border-bone/40 transition disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {submitting === "DRAFT" ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handleSubmit(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-clementine px-5 py-2.5 text-xs font-semibold text-white hover:bg-clementine/90 transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting === "SEND"
              ? "Sending Campaign..."
              : `Send Campaign (${selectedCount})`}
          </button>
        </div>
      </section>

      {/* Campaign History Table */}
      <section className="rounded-xl bg-ink-surface gold-border overflow-hidden">
        <div className="px-6 py-4 border-b border-bone/10">
          <h2 className="font-editorial text-2xl text-bone">
            Campaign History
          </h2>
        </div>

        {campaigns.length === 0 ? (
          <div className="p-8 text-xs text-bone-muted flex items-center gap-2">
            <Mail className="w-4 h-4 text-clementine" />
            No email campaigns created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ink-deep border-b border-bone/10 text-[10px] uppercase tracking-[0.2em] text-bone-muted">
                <tr>
                  <th className="py-3.5 px-5">Subject</th>
                  <th className="py-3.5 px-5">Segment</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Delivered</th>
                  <th className="py-3.5 px-5">Opens</th>
                  <th className="py-3.5 px-5">Open Rate</th>
                  <th className="py-3.5 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/8">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-ink-deep/40 transition">
                    <td className="py-3.5 px-5">
                      <p className="text-bone font-medium">{c.subject}</p>
                      {c.previewText && (
                        <p className="text-[11px] text-bone-muted truncate max-w-xs">
                          {c.previewText}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {c.segment.replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider ${
                          c.status === "SENT"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-bone">
                      {c.sentCount} / {c.recipientCount}
                    </td>
                    <td className="py-3.5 px-5 text-bone">{c.openCount}</td>
                    <td className="py-3.5 px-5 font-mono text-clementine">
                      {formatOpenRate(c.openCount, c.sentCount)}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {formatDateTime(c.sentAt || c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Delivery Log Table */}
      <section className="rounded-xl bg-ink-surface gold-border overflow-hidden">
        <div className="px-6 py-4 border-b border-bone/10">
          <h2 className="font-editorial text-2xl text-bone">
            Recent Delivery Log
          </h2>
        </div>

        {logs.length === 0 ? (
          <div className="p-8 text-xs text-bone-muted flex items-center gap-2">
            <Clock className="w-4 h-4 text-clementine" />
            No email deliveries logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ink-deep border-b border-bone/10 text-[10px] uppercase tracking-[0.2em] text-bone-muted">
                <tr>
                  <th className="py-3.5 px-5">Recipient</th>
                  <th className="py-3.5 px-5">Subject</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Provider</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Opened</th>
                  <th className="py-3.5 px-5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/8">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-ink-deep/40 transition">
                    <td className="py-3.5 px-5 text-bone font-mono text-[11px]">
                      {log.toEmail}
                    </td>
                    <td className="py-3.5 px-5 text-bone max-w-xs truncate">
                      {log.subject}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {log.category}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {log.provider}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider ${
                          log.status === "SENT"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : log.status === "FAILED"
                              ? "bg-red-500/15 text-red-300 border border-red-500/30"
                              : "bg-bone/10 text-bone-muted border border-bone/15"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {log.openedAt ? (
                        <span className="text-clementine">
                          {formatDateTime(log.openedAt)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {formatDateTime(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
