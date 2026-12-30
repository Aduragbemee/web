"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Send,
  Users,
  Eye,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  ImagePlus,
  Upload,
  Sparkles,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Trash2,
  Type,
  Columns2,
  Quote,
  MousePointerClick,
  Minus,
} from "lucide-react";

type MarketingSegment =
  | "ALL"
  | "NEWSLETTER"
  | "VIP_LISTENING"
  | "STORE_BUYERS"
  | "PARTNERS";

type EmailBlock =
  | { id: string; type: "text"; heading?: string; body: string }
  | { id: string; type: "image"; url: string; caption?: string }
  | { id: string; type: "split"; imageUrl: string; heading: string; body: string }
  | { id: string; type: "quote"; text: string; attribution?: string }
  | { id: string; type: "button"; label: string; url: string }
  | { id: string; type: "divider" };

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

interface EmailLog {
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

interface MarketingResponse {
  segmentCounts: Record<MarketingSegment, number>;
  campaigns: EmailCampaign[];
  logs: EmailLog[];
}

const SELECTABLE_SEGMENTS: Array<{
  key: MarketingSegment;
  label: string;
  description: string;
}> = [
  {
    key: "NEWSLETTER",
    label: "Newsletter Subscribers",
    description: "Website signups & imported lists",
  },
  {
    key: "PARTNERS",
    label: "Ministry Partners",
    description: "Financial supporters & seed partners",
  },
  {
    key: "VIP_LISTENING",
    label: "VIP Listening Party",
    description: "Exclusive listening room RSVPs",
  },
  {
    key: "STORE_BUYERS",
    label: "Store Supporters",
    description: "Official edition & apparel buyers",
  },
];

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function blocksToEmailHtml(blocks: EmailBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "text": {
          const heading = block.heading?.trim()
            ? `<h3 style="margin:20px 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:500;color:#061C1C;">${escapeHtml(block.heading)}</h3>`
            : "";
          const paragraphs = block.body
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map(
              (p) =>
                `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;color:#1F3333;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`
            )
            .join("");
          return `${heading}${paragraphs}`;
        }
        case "image": {
          if (!block.url) return "";
          const cap = block.caption?.trim()
            ? `<p style="margin:8px 0 0 0;font-size:12px;color:#526766;text-align:center;">${escapeHtml(block.caption)}</p>`
            : "";
          return `<div style="margin:22px 0;"><img src="${escapeHtml(block.url)}" alt="${escapeHtml(block.caption || "Aduragbemeee")}" style="display:block;width:100%;border-radius:8px;border:0;" />${cap}</div>`;
        }
        case "split": {
          return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0;background-color:#FAF8F4;border-radius:10px;border:1px solid #ECE6D9;overflow:hidden;">
            <tr>
              ${
                block.imageUrl
                  ? `<td width="42%" style="vertical-align:top;padding:0;"><img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.heading)}" style="display:block;width:100%;height:100%;object-fit:cover;border:0;" /></td>`
                  : ""
              }
              <td style="vertical-align:top;padding:18px 20px;">
                ${block.heading ? `<h3 style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:500;color:#061C1C;">${escapeHtml(block.heading)}</h3>` : ""}
                <p style="margin:0;font-size:14px;line-height:1.65;color:#1F3333;">${escapeHtml(block.body).replace(/\n/g, "<br/>")}</p>
              </td>
            </tr>
          </table>`;
        }
        case "quote": {
          return `<div style="margin:22px 0;padding:18px 22px;background-color:#FAF8F4;border-left:3px solid #F26B0F;border-radius:0 8px 8px 0;">
            <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.6;font-style:italic;color:#061C1C;">&ldquo;${escapeHtml(block.text)}&rdquo;</p>
            ${block.attribution ? `<p style="margin:8px 0 0 0;font-size:12px;color:#526766;">— ${escapeHtml(block.attribution)}</p>` : ""}
          </div>`;
        }
        case "button": {
          if (!block.label || !block.url) return "";
          return `<div style="margin:22px 0;text-align:left;">
            <a href="${escapeHtml(block.url)}" style="display:inline-block;background-color:#F26B0F;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;padding:13px 26px;border-radius:6px;">${escapeHtml(block.label)}</a>
          </div>`;
        }
        case "divider": {
          return `<hr style="margin:24px 0;border:0;border-top:1px solid #E5DFD2;" />`;
        }
      }
    })
    .join("\n");
}

const PRESET_TEMPLATES: Array<{
  id: string;
  label: string;
  subject: string;
  headline: string;
  previewText: string;
  blocks: EmailBlock[];
}> = [
  {
    id: "support",
    label: "Ministry Support & Partnership",
    subject: "Stand With Us in Carrying This Sound of Worship",
    headline: "Partner With Aduragbemeee Ministries",
    previewText:
      "Help us host free worship nights, campus revivals, and live recordings across the nations.",
    blocks: [
      {
        id: "t1",
        type: "text",
        body: "Grace and peace to you,\n\nEvery gathering we hold — from intimate rooms of prayer to citywide worship nights — is made possible by friends and partners who believe in creating unhurried spaces where hearts encounter God.",
      },
      {
        id: "t2",
        type: "quote",
        text: "Each one must give as he has decided in his heart, not reluctantly or under compulsion, for God loves a cheerful giver.",
        attribution: "2 Corinthians 9:7",
      },
      {
        id: "t3",
        type: "text",
        heading: "How Your Partnership Helps",
        body: "As we prepare for our upcoming live worship recordings and campus outreach gatherings, we warmly invite you to stand with us through a one-time seed or monthly partnership — whatever is laid on your heart.",
      },
      {
        id: "t4",
        type: "button",
        label: "Partner With the Ministry",
        url: "/store#partnership",
      },
      {
        id: "t5",
        type: "text",
        body: "Thank you for praying with us, worshipping with us, and helping carry this sound to the nations.\n\nWith gratitude,\nMinister Aduragbemi Adekoya & Team",
      },
    ],
  },
  {
    id: "release",
    label: "New Release Announcement",
    subject: "New Worship Sound Available Now",
    headline: "A New Sound of Intimacy Is Here",
    previewText:
      "Listen to our latest live worship recording across all streaming platforms.",
    blocks: [
      {
        id: "r1",
        type: "text",
        body: "Dear friend,\n\nOur newest worship recording is now available everywhere you listen. Recorded live in an atmosphere of deep reverence, our prayer is that these songs draw your heart into quiet intimacy with God.",
      },
      {
        id: "r2",
        type: "button",
        label: "Listen Now",
        url: "/music",
      },
    ],
  },
  {
    id: "gathering",
    label: "Worship Gathering Invite",
    subject: "Join Us for an Evening of Worship & Prayer",
    headline: "You Are Invited to Gather With Us",
    previewText: "Reserve your seat for our upcoming live worship night.",
    blocks: [
      {
        id: "g1",
        type: "text",
        body: "Dear friend,\n\nWe are gathering soon for an unhurried evening of worship, scripture, and prayer. Come expectant, bring a friend, and let us lift up the name of Jesus together.",
      },
      {
        id: "g2",
        type: "button",
        label: "View Gathering Details",
        url: "/events",
      },
    ],
  },
];

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MarketingStudioClient() {
  const [data, setData] = useState<MarketingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Campaign state
  const [subject, setSubject] = useState("");
  const [headline, setHeadline] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [headerImageUrl, setHeaderImageUrl] = useState("");
  const [selectedSegments, setSelectedSegments] = useState<MarketingSegment[]>([
    "NEWSLETTER",
  ]);
  const [blocks, setBlocks] = useState<EmailBlock[]>([
    {
      id: "init-1",
      type: "text",
      body: "Grace and peace to you,\n\nWrite your message here, or click any Quick Template or + Add Section below.",
    },
  ]);

  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState<"draft" | "send" | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Import contacts modal
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);

  const logoFileRef = useRef<HTMLInputElement>(null);
  const headerFileRef = useRef<HTMLInputElement>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);

  const compiledBodyHtml = useMemo(() => blocksToEmailHtml(blocks), [blocks]);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/marketing", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load marketing data.");
      const json = (await res.json()) as MarketingResponse;
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load marketing studio."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function toggleSegment(seg: MarketingSegment) {
    setSelectedSegments((prev) => {
      if (prev.includes(seg)) {
        if (prev.length === 1) return prev;
        return prev.filter((s) => s !== seg);
      }
      return [...prev, seg];
    });
  }

  function applyTemplate(tpl: (typeof PRESET_TEMPLATES)[number]) {
    setSubject(tpl.subject);
    setHeadline(tpl.headline);
    setPreviewText(tpl.previewText);
    setBlocks(tpl.blocks.map((b) => ({ ...b, id: uid() })));
    setFeedback(`Loaded "${tpl.label}" template. Add or reorder sections freely.`);
  }

  async function uploadImageFile(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok || !json.url) {
      throw new Error(json.error || "Image upload failed.");
    }
    return json.url as string;
  }

  async function handleAssetUpload(
    file: File | undefined,
    target: "logo" | "header" | string
  ) {
    if (!file) return;
    setUploadingId(target);
    setError("");
    try {
      const url = await uploadImageFile(file);
      if (target === "logo") setLogoUrl(url);
      else if (target === "header") setHeaderImageUrl(url);
      else {
        setBlocks((prev) =>
          prev.map((b) => {
            if (b.id !== target) return b;
            if (b.type === "image") return { ...b, url };
            if (b.type === "split") return { ...b, imageUrl: url };
            return b;
          })
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingId(null);
    }
  }

  function addBlock(type: EmailBlock["type"]) {
    const id = uid();
    const newBlock: EmailBlock =
      type === "text"
        ? { id, type: "text", heading: "", body: "" }
        : type === "image"
        ? { id, type: "image", url: "", caption: "" }
        : type === "split"
        ? { id, type: "split", imageUrl: "", heading: "", body: "" }
        : type === "quote"
        ? { id, type: "quote", text: "", attribution: "" }
        : type === "button"
        ? { id, type: "button", label: "Partner With Us", url: "/store#partnership" }
        : { id, type: "divider" };
    setBlocks((prev) => [...prev, newBlock]);
  }

  function moveBlock(index: number, dir: -1 | 1) {
    setBlocks((prev) => {
      const nextIndex = index + dir;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
  }

  function removeBlock(id: string) {
    setBlocks((prev) => (prev.length > 1 ? prev.filter((b) => b.id !== id) : prev));
  }

  function updateBlock(id: string, patch: Partial<EmailBlock>) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? ({ ...b, ...patch } as EmailBlock) : b))
    );
  }

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportText(await file.text());
    if (csvFileRef.current) csvFileRef.current.value = "";
  }

  async function handleImportContacts(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    setError("");
    setFeedback("");
    try {
      const lines = importText
        .split(/[\r\n]+/)
        .map((l) => l.trim())
        .filter(Boolean);
      const contacts: Array<{ email: string; name?: string }> = [];
      for (const line of lines) {
        const parts = line
          .split(/[,\t;]+/)
          .map((p) => p.trim().replace(/^"|"$/g, ""));
        const emailPart = parts.find((p) => p.includes("@"));
        if (!emailPart) continue;
        const namePart = parts.find((p) => p !== emailPart && p.length > 0);
        contacts.push({ email: emailPart, name: namePart });
      }
      if (contacts.length === 0) {
        setError("No valid email addresses found in the uploaded list.");
        return;
      }

      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "IMPORT_CONTACTS", contacts }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed.");

      setFeedback(
        `Imported ${json.imported} new contacts (${json.skipped} existing, ${json.invalid} skipped).`
      );
      setImportText("");
      setImportOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import contacts.");
    } finally {
      setImporting(false);
    }
  }

  async function handleSubmit(sendNow: boolean) {
    setError("");
    setFeedback("");
    if (!subject.trim() || !compiledBodyHtml.trim()) {
      setError("Please add a subject and at least one content section.");
      return;
    }

    setSubmitting(sendNow ? "send" : "draft");
    try {
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          headline: headline || subject,
          previewText,
          logoUrl: logoUrl || null,
          headerImageUrl: headerImageUrl || null,
          segments: selectedSegments,
          bodyHtml: compiledBodyHtml,
          sendNow,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save campaign.");

      setFeedback(
        sendNow
          ? `Campaign sent to ${json.campaign.sentCount} of ${json.campaign.recipientCount} recipients.`
          : `Draft "${json.campaign.subject}" saved.`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process campaign.");
    } finally {
      setSubmitting(null);
    }
  }

  const counts = data?.segmentCounts ?? {
    ALL: 0,
    NEWSLETTER: 0,
    VIP_LISTENING: 0,
    STORE_BUYERS: 0,
    PARTNERS: 0,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-bone/10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-clementine font-medium">
            Editorial Email Studio
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-4xl text-bone">
            Email Marketing
          </h1>
          <p className="mt-1 text-sm text-bone-muted">
            Build modular email layouts with custom logo, header banners, image + text sections, and multi-list targeting.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-ink-surface border border-bone/15 px-4 py-2.5 text-xs font-medium text-bone hover:border-clementine transition cursor-pointer shrink-0"
        >
          <Upload className="w-3.5 h-3.5 text-clementine" />
          Import Contact List (CSV)
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-400">
          {feedback}
        </div>
      )}

      {/* Multi-Select Audience Lists */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.2em] text-bone-muted font-medium">
            Select Audience Lists (Choose One or More)
          </h2>
          <span className="text-xs text-bone-muted">
            Unique contacts: <strong className="text-bone">{counts.ALL}</strong>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SELECTABLE_SEGMENTS.map((seg) => {
            const active = selectedSegments.includes(seg.key);
            return (
              <button
                key={seg.key}
                type="button"
                onClick={() => toggleSegment(seg.key)}
                className={`text-left rounded-xl p-4 border transition cursor-pointer ${
                  active
                    ? "bg-clementine/10 border-clementine/50"
                    : "bg-ink-surface border-bone/10 hover:border-bone/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-bone">
                    {seg.label}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                      active
                        ? "bg-clementine border-clementine text-ink"
                        : "border-bone/20"
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-bone">
                  {counts[seg.key]}
                </p>
                <p className="mt-0.5 text-[11px] text-bone-muted">
                  {seg.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modular Email Builder */}
      <section className="rounded-xl bg-ink-surface border border-bone/10 p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-bone/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-bone-muted mr-1">
              <Sparkles className="w-3.5 h-3.5 text-clementine" />
              Templates:
            </span>
            {PRESET_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="rounded-full border border-bone/15 bg-ink-deep px-3 py-1 text-[11px] text-bone hover:border-clementine hover:text-clementine transition cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 px-3.5 py-1.5 text-xs font-medium text-bone hover:border-clementine transition cursor-pointer shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-clementine" />
            {showPreview ? "Back to Builder" : "Live Email Preview"}
          </button>
        </div>

        {showPreview ? (
          <div className="rounded-xl bg-[#F5F5F7] p-6 sm:p-10">
            <div className="mx-auto max-w-160 bg-white rounded-3xl overflow-hidden text-[#1D1D1F] shadow-sm">
              {/* Subtle Brand Accent Bar */}
              <div className="h-0.75 w-full bg-linear-to-r from-[#061C1C] via-[#D95A06] to-[#E6B422]" />
              {/* Minimalist Floating Logo */}
              <div className="pt-10 pb-5 px-9 flex justify-center">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt="Brand Logo"
                    className="max-h-10 w-auto"
                  />
                ) : (
                  <span className="w-10 h-10 rounded-xl bg-[#061C1C] flex items-center justify-center font-editorial text-xl text-[#F6EE8F]">
                    A
                  </span>
                )}
              </div>

              {/* Hero Display Headline */}
              <div className="px-10 pb-6 text-center">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#061C1C] leading-tight">
                  {headline || subject || "Your Email Headline"}
                </h2>
                {previewText && (
                  <p className="mt-3 max-w-md mx-auto text-sm text-[#6E6E73] leading-relaxed">
                    {previewText}
                  </p>
                )}
              </div>

              {headerImageUrl && (
                <div className="px-9 pb-7">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={headerImageUrl}
                    alt={headline || subject}
                    className="w-full max-h-80 object-cover rounded-2xl block"
                  />
                </div>
              )}

              <div className="px-10 pb-10">
                <div
                  className="text-[15px] leading-relaxed text-[#1D1D1F]"
                  dangerouslySetInnerHTML={{ __html: compiledBodyHtml }}
                />
              </div>

              <div className="border-t border-[#F0F0F2] px-10 py-7 text-center text-[11px] text-[#86868B] space-y-1">
                <p>Aduragbemeee · Minister Aduragbemi Adekoya</p>
                <p>&copy; {new Date().getFullYear()} Aduragbemeee Ministries. All rights reserved.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Subject & Headline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Email Subject *
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Stand With Us in Carrying This Sound"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Main Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Partner With Aduragbemeee Ministries"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
            </div>

            {/* Brand Logo + Header Banner Uploaders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-ink-deep/60 border border-bone/12 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#061C1C] border border-clementine/30 flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="font-editorial text-lg text-[#F6EE8F]">A</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-bone">Brand Logo</p>
                    <p className="text-[11px] text-bone-muted truncate">
                      {logoUrl ? "Custom logo uploaded" : "Using monogram emblem"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    ref={logoFileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      handleAssetUpload(e.target.files?.[0], "logo");
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingId === "logo"}
                    onClick={() => logoFileRef.current?.click()}
                    className="rounded-md border border-bone/20 px-2.5 py-1.5 text-[11px] text-bone hover:border-clementine cursor-pointer"
                  >
                    {uploadingId === "logo" ? "..." : "Upload"}
                  </button>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl("")}
                      className="p-1.5 text-bone-muted hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-lg bg-ink-deep/60 border border-bone/12 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-ink-surface border border-bone/15 flex items-center justify-center overflow-hidden shrink-0">
                    {headerImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={headerImageUrl} alt="Banner" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-4 h-4 text-bone-muted" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-bone">Header Banner</p>
                    <p className="text-[11px] text-bone-muted truncate">
                      {headerImageUrl ? "Banner uploaded" : "Optional top cover photo"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    ref={headerFileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      handleAssetUpload(e.target.files?.[0], "header");
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingId === "header"}
                    onClick={() => headerFileRef.current?.click()}
                    className="rounded-md border border-bone/20 px-2.5 py-1.5 text-[11px] text-bone hover:border-clementine cursor-pointer"
                  >
                    {uploadingId === "header" ? "..." : "Upload"}
                  </button>
                  {headerImageUrl && (
                    <button
                      type="button"
                      onClick={() => setHeaderImageUrl("")}
                      className="p-1.5 text-bone-muted hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Modular Sections List */}
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted font-medium">
                Email Sections ({blocks.length})
              </p>

              {blocks.map((block, index) => (
                <div
                  key={block.id}
                  className="rounded-lg bg-ink-deep/70 border border-bone/12 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-clementine font-semibold">
                      {block.type === "text"
                        ? "Text Section"
                        : block.type === "image"
                        ? "Full Image"
                        : block.type === "split"
                        ? "Image + Text Split"
                        : block.type === "quote"
                        ? "Scripture / Quote"
                        : block.type === "button"
                        ? "Action Button"
                        : "Divider"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        className="p-1 text-bone-muted hover:text-bone disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === blocks.length - 1}
                        className="p-1 text-bone-muted hover:text-bone disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        disabled={blocks.length === 1}
                        className="p-1 text-bone-muted hover:text-red-400 disabled:opacity-30 cursor-pointer"
                        title="Remove Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {block.type === "text" && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={block.heading || ""}
                        onChange={(e) =>
                          updateBlock(block.id, { heading: e.target.value })
                        }
                        placeholder="Optional section subheading"
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                      />
                      <textarea
                        rows={4}
                        value={block.body}
                        onChange={(e) =>
                          updateBlock(block.id, { body: e.target.value })
                        }
                        placeholder="Write your message paragraph here..."
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-sm text-bone focus:outline-none focus:border-clementine"
                      />
                    </div>
                  )}

                  {block.type === "image" && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-clementine" />
                          {uploadingId === block.id ? "Uploading..." : "Upload Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              handleAssetUpload(e.target.files?.[0], block.id);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                        {block.url && (
                          <span className="text-[11px] text-emerald-400 truncate max-w-xs">
                            Uploaded: {block.url}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={block.caption || ""}
                        onChange={(e) =>
                          updateBlock(block.id, { caption: e.target.value })
                        }
                        placeholder="Optional image caption"
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                      />
                    </div>
                  )}

                  {block.type === "split" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-clementine" />
                          {uploadingId === block.id ? "Uploading..." : "Upload Side Image"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              handleAssetUpload(e.target.files?.[0], block.id);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                        {block.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={block.imageUrl}
                            alt="Side preview"
                            className="h-24 w-full object-cover rounded-md border border-bone/10"
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={block.heading}
                          onChange={(e) =>
                            updateBlock(block.id, { heading: e.target.value })
                          }
                          placeholder="Section heading"
                          className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                        />
                        <textarea
                          rows={3}
                          value={block.body}
                          onChange={(e) =>
                            updateBlock(block.id, { body: e.target.value })
                          }
                          placeholder="Text beside the image..."
                          className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                        />
                      </div>
                    </div>
                  )}

                  {block.type === "quote" && (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={block.text}
                        onChange={(e) =>
                          updateBlock(block.id, { text: e.target.value })
                        }
                        placeholder="Scripture or highlight quote..."
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-sm text-bone focus:outline-none focus:border-clementine"
                      />
                      <input
                        type="text"
                        value={block.attribution || ""}
                        onChange={(e) =>
                          updateBlock(block.id, { attribution: e.target.value })
                        }
                        placeholder="Reference (e.g. Psalm 27:4)"
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                      />
                    </div>
                  )}

                  {block.type === "button" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={block.label}
                        onChange={(e) =>
                          updateBlock(block.id, { label: e.target.value })
                        }
                        placeholder="Button text (e.g. Partner With Us)"
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                      />
                      <input
                        type="text"
                        value={block.url}
                        onChange={(e) =>
                          updateBlock(block.id, { url: e.target.value })
                        }
                        placeholder="Link (e.g. /store#partnership)"
                        className="w-full rounded-md bg-ink-surface border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                      />
                    </div>
                  )}
                </div>
              ))}

              {/* + Add Section Toolbar */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] text-bone-muted mr-1">+ Add Section:</span>
                <button
                  type="button"
                  onClick={() => addBlock("text")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <Type className="w-3.5 h-3.5 text-clementine" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("image")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-clementine" />
                  Image
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("split")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <Columns2 className="w-3.5 h-3.5 text-clementine" />
                  Image + Text
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("quote")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <Quote className="w-3.5 h-3.5 text-clementine" />
                  Quote
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("button")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <MousePointerClick className="w-3.5 h-3.5 text-clementine" />
                  Button
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("divider")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-bone/15 bg-ink-deep px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5 text-clementine" />
                  Divider
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-bone/10">
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handleSubmit(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-bone/20 px-4 py-2.5 text-xs font-medium text-bone hover:border-clementine transition cursor-pointer disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            {submitting === "draft" ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handleSubmit(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-clementine text-ink px-5 py-2.5 text-xs font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting === "send"
              ? "Sending Campaign..."
              : `Send to ${selectedSegments.length} Selected List${selectedSegments.length > 1 ? "s" : ""}`}
          </button>
        </div>
      </section>

      {/* Campaign History */}
      <section className="rounded-xl bg-ink-surface border border-bone/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-bone/10 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-bone flex items-center gap-2">
            <Mail className="w-4 h-4 text-clementine" />
            Campaign History
          </h2>
          <span className="text-xs text-bone-muted">
            {data?.campaigns.length ?? 0} campaigns
          </span>
        </div>
        {loading ? (
          <p className="p-6 text-xs text-bone-muted">Loading campaigns...</p>
        ) : !data?.campaigns.length ? (
          <p className="p-6 text-xs text-bone-muted">No campaigns sent yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-bone/10 text-[10px] uppercase tracking-[0.18em] text-bone-muted">
                <tr>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Audience</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Delivered</th>
                  <th className="px-5 py-3">Open Rate</th>
                  <th className="px-5 py-3">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/10">
                {data.campaigns.map((c) => {
                  const rate =
                    c.sentCount > 0
                      ? Math.round((c.openCount / c.sentCount) * 100)
                      : 0;
                  return (
                    <tr key={c.id} className="hover:bg-bone/5">
                      <td className="px-5 py-3.5 font-medium text-bone">
                        {c.subject}
                      </td>
                      <td className="px-5 py-3.5 text-bone-muted">
                        {c.segment}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-clementine/12 text-clementine px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-bone">
                        {c.sentCount} / {c.recipientCount}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-bone">
                        {rate}%
                      </td>
                      <td className="px-5 py-3.5 text-bone-muted">
                        {formatDate(c.sentAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Delivery Logs */}
      <section className="rounded-xl bg-ink-surface border border-bone/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-bone/10 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-bone flex items-center gap-2">
            <Users className="w-4 h-4 text-clementine" />
            Recent Delivery Log
          </h2>
          <div className="flex items-center gap-3">
            {data?.logs.some((l) => l.status === "FAILED") && (
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin/marketing?action=clear-failed", {
                    method: "DELETE",
                  });
                  await loadData();
                }}
                className="text-[11px] text-red-400 hover:underline cursor-pointer"
              >
                Clear Failed
              </button>
            )}
            <Clock className="w-3.5 h-3.5 text-bone-muted" />
          </div>
        </div>
        {!data?.logs.length ? (
          <p className="p-6 text-xs text-bone-muted">No deliveries logged yet.</p>
        ) : (
          <div className="divide-y divide-bone/10">
            {data.logs.slice(0, 12).map((log) => (
              <div
                key={log.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-medium text-bone truncate">{log.toEmail}</p>
                  <p className="text-bone-muted truncate">{log.subject}</p>
                  {log.status === "FAILED" && log.errorMessage && (
                    <p className="text-[11px] text-red-400 truncate">
                      Error: {log.errorMessage}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      log.status === "SENT"
                        ? "bg-emerald-500/12 text-emerald-500"
                        : "bg-red-500/12 text-red-400"
                    }`}
                  >
                    {log.status === "SENT" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {log.status}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-bone-muted">
                    {log.provider}
                  </span>
                  <span className="text-[10px] text-bone-muted/70">
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Import Contacts Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-ink-surface border border-bone/15 p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-2xl text-bone">
                  Import Contact List
                </h3>
                <p className="text-xs text-bone-muted mt-0.5">
                  Upload a CSV file or paste email addresses (one per line or comma-separated).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="p-1.5 rounded-lg text-bone-muted hover:text-bone cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleImportContacts} className="space-y-4">
              <div>
                <input
                  ref={csvFileRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleCsvFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvFileRef.current?.click()}
                  className="w-full rounded-lg border border-dashed border-bone/25 py-4 text-xs text-bone-muted hover:border-clementine hover:text-bone transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-clementine" />
                  Choose .CSV or .TXT File
                </button>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Or Paste Contacts
                </label>
                <textarea
                  rows={5}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder={"ada@example.com, Ada Obi\ndavid@example.com, David Adekoya"}
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-xs text-bone font-mono focus:outline-none focus:border-clementine"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="rounded-lg border border-bone/15 px-4 py-2 text-xs text-bone-muted hover:text-bone cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importing || !importText.trim()}
                  className="rounded-lg bg-clementine text-ink px-4 py-2 text-xs font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                >
                  {importing ? "Importing..." : "Import Contacts"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
