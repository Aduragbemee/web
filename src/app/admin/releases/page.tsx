"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Disc3,
  Upload,
  Plus,
  Trash2,
  Star,
  Music,
  ExternalLink,
  Pencil,
  X,
  Sparkles,
} from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface TrackItem {
  id?: string;
  title: string;
  duration: string;
  audioUrl?: string | null;
}

interface ReleaseItem {
  id: string;
  slug: string;
  title: string;
  type: "ALBUM" | "EP" | "SINGLE" | "LIVE";
  releaseYear: number;
  coverImage: string;
  description: string;
  scriptureRef: string | null;
  isFeatured: boolean;
  isPreSave: boolean;
  preSaveUrl: string | null;
  spotifyUrl: string | null;
  appleMusicUrl: string | null;
  youtubeUrl: string | null;
  audiomackUrl: string | null;
  tracks: TrackItem[];
}

export default function AdminReleasesPage() {
  const [releases, setReleases] = useState<ReleaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"ALBUM" | "EP" | "SINGLE" | "LIVE">("SINGLE");
  const [releaseYear, setReleaseYear] = useState(new Date().getFullYear());
  const [coverImage, setCoverImage] = useState("");
  const [description, setDescription] = useState("");
  const [scriptureRef, setScriptureRef] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPreSave, setIsPreSave] = useState(false);
  const [preSaveUrl, setPreSaveUrl] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [appleMusicUrl, setAppleMusicUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [audiomackUrl, setAudiomackUrl] = useState("");
  const [tracks, setTracks] = useState<TrackItem[]>([]);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ReleaseItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadReleases = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/releases", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load releases.");
      const data = await res.json();
      setReleases(data.releases || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load releases.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReleases();
  }, [loadReleases]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setType("SINGLE");
    setReleaseYear(new Date().getFullYear());
    setCoverImage("");
    setDescription("");
    setScriptureRef("");
    setIsFeatured(false);
    setIsPreSave(false);
    setPreSaveUrl("");
    setSpotifyUrl("");
    setAppleMusicUrl("");
    setYoutubeUrl("");
    setAudiomackUrl("");
    setTracks([]);
  }

  function startEdit(r: ReleaseItem) {
    setEditingId(r.id);
    setTitle(r.title);
    setType(r.type);
    setReleaseYear(r.releaseYear);
    setCoverImage(r.coverImage || "");
    setDescription(r.description || "");
    setScriptureRef(r.scriptureRef || "");
    setIsFeatured(r.isFeatured);
    setIsPreSave(r.isPreSave);
    setPreSaveUrl(r.preSaveUrl || "");
    setSpotifyUrl(r.spotifyUrl || "");
    setAppleMusicUrl(r.appleMusicUrl || "");
    setYoutubeUrl(r.youtubeUrl || "");
    setAudiomackUrl(r.audiomackUrl || "");
    setTracks(
      r.tracks.map((t) => ({
        title: t.title,
        duration: t.duration,
        audioUrl: t.audioUrl || "",
      }))
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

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
        throw new Error(data.error || "Cover art upload failed.");
      }
      setCoverImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingCover(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    if (!title.trim()) {
      setError("Release title is required.");
      return;
    }

    setSaving(true);
    try {
      const cleanTracks = tracks
        .filter((t) => t.title.trim().length > 0)
        .map((t) => ({
          title: t.title.trim(),
          duration: t.duration.trim() || "4:00",
          audioUrl: t.audioUrl?.trim() || null,
        }));

      const res = await fetch("/api/admin/releases", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          title,
          type,
          releaseYear,
          coverImage: coverImage || null,
          description,
          scriptureRef: scriptureRef || null,
          isFeatured,
          isPreSave,
          preSaveUrl: preSaveUrl || null,
          spotifyUrl: spotifyUrl || null,
          appleMusicUrl: appleMusicUrl || null,
          youtubeUrl: youtubeUrl || null,
          audiomackUrl: audiomackUrl || null,
          tracks: cleanTracks,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save release.");

      setFeedback(
        editingId
          ? `Updated "${data.release.title}".`
          : `Published "${data.release.title}" to your discography.`
      );
      resetForm();
      await loadReleases();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save release.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFeatured(r: ReleaseItem) {
    await fetch("/api/admin/releases", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: r.id,
        quickToggle: true,
        isFeatured: !r.isFeatured,
      }),
    });
    await loadReleases();
  }

  async function confirmDeleteRelease() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/releases?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setFeedback(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadReleases();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-bone/10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-clementine font-medium">
            Discography Studio
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-4xl text-bone">
            Music &amp; Releases
          </h1>
          <p className="mt-1 text-sm text-bone-muted">
            Upload cover art, manage tracklists, connect streaming platforms, and feature releases on your home page.
          </p>
        </div>
        <span className="text-xs text-bone-muted">
          {releases.length} {releases.length === 1 ? "release" : "releases"} in catalog
        </span>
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

      {/* Release Composer Card */}
      <form
        onSubmit={handleSave}
        className="rounded-xl bg-ink-surface border border-bone/12 p-6 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-bone/10 pb-4">
          <div className="flex items-center gap-2">
            <Disc3 className="w-4 h-4 text-clementine" />
            <h2 className="text-sm font-semibold text-bone">
              {editingId ? "Edit Release" : "Add New Release"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-bone-muted hover:text-bone cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        {/* Cover Art + Core Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Square Album Art Uploader */}
          <div className="lg:col-span-4 space-y-3">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted">
              Cover Artwork (1:1 Square)
            </label>
            <div className="aspect-square w-full max-w-64 rounded-xl bg-ink-deep border border-dashed border-bone/20 overflow-hidden flex flex-col items-center justify-center relative group">
              {coverImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt={title || "Release cover"}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-500 transition cursor-pointer"
                    title="Remove artwork"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="text-center p-5 space-y-2">
                  <Disc3 className="w-8 h-8 text-bone-muted/40 mx-auto" />
                  <p className="text-xs text-bone-muted">
                    Upload high-res album or single cover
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
              className="w-full max-w-64 inline-flex items-center justify-center gap-2 rounded-lg border border-bone/20 px-4 py-2 text-xs font-medium text-bone hover:border-clementine transition cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 text-clementine" />
              {uploadingCover ? "Uploading Artwork..." : "Upload Cover Art"}
            </button>
          </div>

          {/* Core Fields */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-6">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Release Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Crown of Mercy (Live)"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Format
                </label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "ALBUM" | "EP" | "SINGLE" | "LIVE")
                  }
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                >
                  <option value="SINGLE">Single</option>
                  <option value="ALBUM">Album</option>
                  <option value="EP">EP</option>
                  <option value="LIVE">Live Recording</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Year
                </label>
                <input
                  type="number"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(Number(e.target.value))}
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                Story &amp; Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share the inspiration, recording atmosphere, or ministry story behind this release..."
                className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Scripture Anchor (Optional)
                </label>
                <input
                  type="text"
                  value={scriptureRef}
                  onChange={(e) => setScriptureRef(e.target.value)}
                  placeholder="e.g. Psalm 27:4"
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-5">
                <label className="inline-flex items-center gap-2 text-xs text-bone cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-clementine w-4 h-4"
                  />
                  Feature on Home Page
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-bone cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPreSave}
                    onChange={(e) => setIsPreSave(e.target.checked)}
                    className="accent-clementine w-4 h-4"
                  />
                  Pre-Save / Upcoming
                </label>
              </div>
            </div>

            {isPreSave && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-1.5">
                  Pre-Save Link
                </label>
                <input
                  type="url"
                  value={preSaveUrl}
                  onChange={(e) => setPreSaveUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>
            )}
          </div>
        </div>

        {/* Streaming Platforms */}
        <div className="pt-4 border-t border-bone/10 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted font-medium">
            Streaming Platform Links (Optional)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="url"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              placeholder="Spotify URL"
              className="rounded-lg bg-ink-deep border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
            />
            <input
              type="url"
              value={appleMusicUrl}
              onChange={(e) => setAppleMusicUrl(e.target.value)}
              placeholder="Apple Music URL"
              className="rounded-lg bg-ink-deep border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
            />
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="YouTube URL"
              className="rounded-lg bg-ink-deep border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
            />
            <input
              type="url"
              value={audiomackUrl}
              onChange={(e) => setAudiomackUrl(e.target.value)}
              placeholder="Audiomack URL"
              className="rounded-lg bg-ink-deep border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
            />
          </div>
        </div>

        {/* Tracklist Builder */}
        <div className="pt-4 border-t border-bone/10 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.18em] text-bone-muted font-medium">
              Tracklist ({tracks.length})
            </p>
            <button
              type="button"
              onClick={() =>
                setTracks((prev) => [...prev, { title: "", duration: "5:00" }])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-clementine hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Track
            </button>
          </div>
          {tracks.length > 0 && (
            <div className="space-y-2">
              {tracks.map((t, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center bg-ink-deep/60 p-2 rounded-lg border border-bone/10"
                >
                  <span className="col-span-1 text-center text-xs text-bone-muted font-mono">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={t.title}
                    onChange={(e) =>
                      setTracks((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Track title"
                    className="col-span-7 rounded-md bg-ink-surface border border-bone/12 px-3 py-1.5 text-xs text-bone focus:outline-none focus:border-clementine"
                  />
                  <input
                    type="text"
                    value={t.duration}
                    onChange={(e) =>
                      setTracks((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, duration: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="5:42"
                    className="col-span-3 rounded-md bg-ink-surface border border-bone/12 px-3 py-1.5 text-xs text-bone font-mono focus:outline-none focus:border-clementine"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setTracks((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 flex justify-center text-bone-muted hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t border-bone/10">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-clementine text-ink px-6 py-2.5 text-xs font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saving
              ? "Saving..."
              : editingId
              ? "Save Changes"
              : "Publish Release"}
          </button>
        </div>
      </form>

      {/* Catalog Grid */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-bone flex items-center gap-2">
          <Music className="w-4 h-4 text-clementine" />
          Published Discography
        </h2>

        {loading ? (
          <p className="text-xs text-bone-muted">Loading releases...</p>
        ) : releases.length === 0 ? (
          <div className="rounded-xl bg-ink-surface border border-bone/10 p-12 text-center space-y-2">
            <Disc3 className="w-8 h-8 text-bone-muted/40 mx-auto" />
            <p className="text-sm font-medium text-bone">No releases published yet</p>
            <p className="text-xs text-bone-muted max-w-sm mx-auto">
              Upload your first single, EP, or live worship album above to showcase it on the public Music page and Home hero.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {releases.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-ink-surface border border-bone/12 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-square bg-ink-deep overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.coverImage || "/images/album-1.jpg"}
                      alt={r.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-black/70 backdrop-blur-xs text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                        {r.type} · {r.releaseYear}
                      </span>
                      {r.isFeatured && (
                        <span className="rounded-full bg-clementine text-ink px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="font-editorial text-xl text-bone">
                      {r.title}
                    </h3>
                    {r.description && (
                      <p className="text-xs text-bone-muted line-clamp-2 leading-relaxed">
                        {r.description}
                      </p>
                    )}
                    <p className="text-[11px] text-bone-muted/80 pt-1">
                      {r.tracks.length}{" "}
                      {r.tracks.length === 1 ? "track" : "tracks"}
                      {r.scriptureRef ? ` · ${r.scriptureRef}` : ""}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-bone/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(r)}
                      title={r.isFeatured ? "Unfeature" : "Feature on Home"}
                      className={`p-1.5 rounded-md border transition cursor-pointer ${
                        r.isFeatured
                          ? "border-clementine/40 bg-clementine/15 text-clementine"
                          : "border-bone/15 text-bone-muted hover:text-bone"
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(r)}
                      className="p-1.5 rounded-md border border-bone/15 text-bone-muted hover:text-bone hover:border-clementine transition cursor-pointer"
                      title="Edit release"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      className="p-1.5 rounded-md border border-bone/15 text-bone-muted hover:text-red-400 hover:border-red-400/40 transition cursor-pointer"
                      title="Delete release"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {r.spotifyUrl && (
                    <a
                      href={r.spotifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-clementine hover:underline"
                    >
                      Stream
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ""}"?`}
        description="This release and its associated tracks will be permanently removed from your public discography. This action cannot be undone."
        confirmLabel="Delete Release"
        tone="danger"
        loading={deleting}
        onConfirm={confirmDeleteRelease}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
