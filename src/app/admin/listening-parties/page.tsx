"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Radio,
  Upload,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Users,
  MessageSquare,
  Download,
  Trash2,
  X,
  Calendar,
} from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface RsvpItem {
  id: string;
  fullName: string;
  email: string;
  city: string | null;
  passCode: string;
  createdAt: string;
}

interface ListeningPartyItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  releaseId: string | null;
  release: { id: string; title: string } | null;
  scheduledAt: string;
  status: "UPCOMING" | "LIVE" | "ENDED";
  coverImage: string;
  streamEmbedUrl: string | null;
  hostMessage: string;
  capacity: number;
  rsvps: RsvpItem[];
  _count: { rsvps: number; messages: number };
}

interface ReleaseOption {
  id: string;
  title: string;
}

export default function AdminListeningPartiesPage() {
  const [parties, setParties] = useState<ListeningPartyItem[]>([]);
  const [releases, setReleases] = useState<ReleaseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [releaseId, setReleaseId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [capacity, setCapacity] = useState(500);
  const [status, setStatus] = useState<"UPCOMING" | "LIVE" | "ENDED">("UPCOMING");
  const [coverImage, setCoverImage] = useState("");
  const [streamEmbedUrl, setStreamEmbedUrl] = useState("");
  const [hostMessage, setHostMessage] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ListeningPartyItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/listening-parties", {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load listening parties.");
      const data = await res.json();
      setParties(data.parties || []);
      setReleases(data.releases || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Banner upload failed.");
      }
      setCoverImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingCover(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    if (!title.trim() || !scheduledAt) {
      setError("Title and scheduled date/time are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/listening-parties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          releaseId: releaseId || null,
          scheduledAt,
          capacity,
          status,
          coverImage: coverImage || null,
          streamEmbedUrl: streamEmbedUrl || null,
          hostMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create room.");

      setFeedback(
        `Created "${data.party.title}". It is now live at /listening-party for VIP RSVPs & ad campaigns.`
      );
      setTitle("");
      setSubtitle("");
      setReleaseId("");
      setScheduledAt("");
      setCoverImage("");
      setStreamEmbedUrl("");
      setHostMessage("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create party.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    id: string,
    nextStatus: "UPCOMING" | "LIVE" | "ENDED"
  ) {
    await fetch("/api/admin/listening-parties", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    await loadData();
  }

  async function confirmDeleteParty() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(
        `/api/admin/listening-parties?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      setFeedback(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadData();
    } finally {
      setDeleting(false);
    }
  }

  function copyAdLink(party: ListeningPartyItem) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/listening-party?utm_source=ad&utm_campaign=${encodeURIComponent(
      party.slug
    )}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(party.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function exportGuestlistCsv(party: ListeningPartyItem) {
    const header = "Full Name,Email,City,VIP Pass Code,Registered At\n";
    const rows = party.rsvps
      .map(
        (r) =>
          `"${r.fullName.replace(/"/g, '""')}","${r.email}","${(
            r.city || ""
          ).replace(/"/g, '""')}","${r.passCode}","${r.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${party.slug}-vip-guestlist.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-bone/10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-clementine font-medium">
            Release Launch Engine
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-4xl text-bone">
            Listening Parties &amp; VIP RSVPs
          </h1>
          <p className="mt-1 text-sm text-bone-muted">
            Create interactive release listening rooms, copy ad-ready registration links, go live, and export your VIP guestlist.
          </p>
        </div>

        <Link
          href="/listening-party"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-lg bg-ink-surface border border-bone/15 px-4 py-2.5 text-xs font-medium text-bone hover:border-clementine transition shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 text-clementine" />
          Open Public Room
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-500">
          {feedback}
        </div>
      )}

      {/* Create Listening Party Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl bg-ink-surface border border-bone/12 p-6 space-y-6"
      >
        <div className="flex items-center gap-2 border-b border-bone/10 pb-4">
          <Radio className="w-4 h-4 text-clementine" />
          <h2 className="text-sm font-semibold text-bone">
            Create Listening Party Room
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Event Artwork Uploader */}
          <div className="lg:col-span-4 space-y-3">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted">
              Room Banner / Cover Art
            </label>
            <div className="aspect-video w-full rounded-xl bg-ink-deep border border-dashed border-bone/20 overflow-hidden flex flex-col items-center justify-center relative">
              {coverImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Listening party cover"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-500 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="text-center p-4 space-y-1.5">
                  <Radio className="w-7 h-7 text-bone-muted/40 mx-auto" />
                  <p className="text-xs text-bone-muted">
                    Upload 16:9 launch banner
                  </p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingCover}
              onClick={() => fileRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-bone/20 px-4 py-2 text-xs font-medium text-bone hover:border-clementine transition cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 text-clementine" />
              {uploadingCover ? "Uploading..." : "Upload Banner"}
            </button>
          </div>

          {/* Room Details */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Crown of Mercy — Exclusive Listening Night"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. First listen with live worship & Q&A"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Scheduled Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3 py-2.5 text-xs text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  VIP Capacity
                </label>
                <input
                  type="number"
                  min={10}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Room Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "UPCOMING" | "LIVE" | "ENDED")
                  }
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                >
                  <option value="UPCOMING">Upcoming (RSVP Open)</option>
                  <option value="LIVE">Live Now</option>
                  <option value="ENDED">Ended</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Linked Release (Optional)
                </label>
                <select
                  value={releaseId}
                  onChange={(e) => setReleaseId(e.target.value)}
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                >
                  <option value="">None</option>
                  {releases.map((rel) => (
                    <option key={rel.id} value={rel.id}>
                      {rel.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Live Stream Embed URL (Optional)
                </label>
                <input
                  type="url"
                  value={streamEmbedUrl}
                  onChange={(e) => setStreamEmbedUrl(e.target.value)}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                Host Welcome Message
              </label>
              <textarea
                rows={2}
                value={hostMessage}
                onChange={(e) => setHostMessage(e.target.value)}
                placeholder="A personal note shown to VIP attendees inside the listening room..."
                className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-bone/10">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-clementine text-ink px-6 py-2.5 text-xs font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saving ? "Launching Room..." : "Create Listening Party"}
          </button>
        </div>
      </form>

      {/* Active & Past Listening Parties */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-bone flex items-center gap-2">
          <Calendar className="w-4 h-4 text-clementine" />
          Listening Rooms ({parties.length})
        </h2>

        {loading ? (
          <p className="text-xs text-bone-muted">Loading rooms...</p>
        ) : parties.length === 0 ? (
          <div className="rounded-xl bg-ink-surface border border-bone/10 p-12 text-center space-y-2">
            <Radio className="w-8 h-8 text-bone-muted/40 mx-auto" />
            <p className="text-sm font-medium text-bone">
              No listening parties created yet
            </p>
            <p className="text-xs text-bone-muted max-w-md mx-auto">
              Create your first VIP Listening Party above to unlock a shareable ad-campaign registration page at /listening-party with automated VIP pass emails.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {parties.map((party) => {
              const fillPct = Math.min(
                100,
                Math.round((party._count.rsvps / Math.max(1, party.capacity)) * 100)
              );
              const isExpanded = expandedId === party.id;
              return (
                <div
                  key={party.id}
                  className="rounded-xl bg-ink-surface border border-bone/12 overflow-hidden"
                >
                  <div className="p-5 flex flex-col lg:flex-row gap-5 justify-between">
                    <div className="flex flex-col sm:flex-row gap-4 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={party.coverImage || "/images/album-1.jpg"}
                        alt={party.title}
                        className="w-full sm:w-36 h-24 rounded-lg object-cover border border-bone/10 shrink-0"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                              party.status === "LIVE"
                                ? "bg-emerald-500/15 text-emerald-500"
                                : party.status === "UPCOMING"
                                ? "bg-clementine/15 text-clementine"
                                : "bg-bone/10 text-bone-muted"
                            }`}
                          >
                            {party.status}
                          </span>
                          <span className="text-xs text-bone-muted">
                            {new Date(party.scheduledAt).toLocaleString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <h3 className="font-editorial text-xl text-bone">
                          {party.title}
                        </h3>
                        <p className="text-xs text-bone-muted">
                          {party.subtitle}
                        </p>

                        {/* Capacity Bar */}
                        <div className="pt-1.5 max-w-xs space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-bone-muted">
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3 text-clementine" />
                              {party._count.rsvps} / {party.capacity} VIP RSVPs
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {party._count.messages} wall notes
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-bone/10 overflow-hidden">
                            <div
                              style={{ width: `${fillPct}%` }}
                              className="h-full bg-clementine rounded-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap lg:flex-col items-start lg:items-end justify-between gap-2 shrink-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(["UPCOMING", "LIVE", "ENDED"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleStatusChange(party.id, st)}
                            className={`rounded-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] border transition cursor-pointer ${
                              party.status === st
                                ? "bg-clementine text-ink border-clementine"
                                : "border-bone/15 text-bone-muted hover:text-bone"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyAdLink(party)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-bone/15 px-3 py-1.5 text-[11px] text-bone hover:border-clementine cursor-pointer"
                        >
                          {copiedId === party.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              Copied Ad Link
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-clementine" />
                              Copy Ad Link
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : party.id)
                          }
                          className="rounded-md border border-bone/15 px-3 py-1.5 text-[11px] text-bone hover:border-clementine cursor-pointer"
                        >
                          {isExpanded ? "Hide Guestlist" : `Guestlist (${party.rsvps.length})`}
                        </button>
                        {party.rsvps.length > 0 && (
                          <button
                            type="button"
                            onClick={() => exportGuestlistCsv(party)}
                            className="inline-flex items-center gap-1 rounded-md border border-bone/15 px-2.5 py-1.5 text-[11px] text-bone hover:border-clementine cursor-pointer"
                            title="Export VIP Guestlist CSV"
                          >
                            <Download className="w-3 h-3 text-clementine" />
                            CSV
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(party)}
                          className="p-1.5 rounded-md border border-bone/15 text-bone-muted hover:text-red-400 cursor-pointer"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable VIP Guestlist */}
                  {isExpanded && (
                    <div className="border-t border-bone/10 bg-ink-deep/40 px-5 py-4">
                      {party.rsvps.length === 0 ? (
                        <p className="text-xs text-bone-muted">
                          No VIP RSVPs yet. Share your Ad Link to start registering attendees.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-bone/10 text-[10px] uppercase tracking-[0.16em] text-bone-muted">
                              <tr>
                                <th className="py-2 pr-4">Name</th>
                                <th className="py-2 pr-4">Email</th>
                                <th className="py-2 pr-4">City</th>
                                <th className="py-2 pr-4">VIP Pass</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-bone/10">
                              {party.rsvps.map((r) => (
                                <tr key={r.id}>
                                  <td className="py-2.5 pr-4 font-medium text-bone">
                                    {r.fullName}
                                  </td>
                                  <td className="py-2.5 pr-4 text-bone-muted">
                                    {r.email}
                                  </td>
                                  <td className="py-2.5 pr-4 text-bone-muted">
                                    {r.city || "—"}
                                  </td>
                                  <td className="py-2.5 pr-4 font-mono text-clementine">
                                    {r.passCode}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ""}"?`}
        description="This listening party room, its VIP RSVP guestlist, and live wall messages will be permanently removed. This action cannot be undone."
        confirmLabel="Delete Room"
        tone="danger"
        loading={deleting}
        onConfirm={confirmDeleteParty}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
