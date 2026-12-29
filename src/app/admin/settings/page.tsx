"use client";

import React, { useEffect, useState } from "react";
import { Save, CheckCircle2, ShieldCheck } from "lucide-react";

interface AuditEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  summary: string;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    heroTitle: "",
    heroSubtitle: "",
    heroCtaLabel: "",
    announcementText: "",
    announcementLink: "",
    showAnnouncement: true,
    bookingEmail: "",
    spotifyUrl: "",
    appleMusicUrl: "",
    youtubeUrl: "",
    audiomackUrl: "",
    instagramUrl: "",
  });
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      setLogs(data.logs || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    setError("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      load();
    } else {
      const data = await res.json();
      setError(data.error || "Unable to save settings");
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37]">
          0906 Technologies · Global Configuration
        </p>
        <h1 className="font-editorial text-4xl text-[#F5F2EB]">
          Site Settings &amp; Retainer Audit Trail
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#121216] gold-border p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-1.5">
              Hero Headline
            </label>
            <input
              value={settings.heroTitle}
              onChange={(e) =>
                setSettings({ ...settings, heroTitle: e.target.value })
              }
              className="w-full bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-1.5">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={settings.heroSubtitle}
              onChange={(e) =>
                setSettings({ ...settings, heroSubtitle: e.target.value })
              }
              className="w-full bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-1.5">
              Top Announcement Ribbon
            </label>
            <input
              value={settings.announcementText}
              onChange={(e) =>
                setSettings({ ...settings, announcementText: e.target.value })
              }
              className="w-full bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-1.5">
              Booking Email
            </label>
            <input
              value={settings.bookingEmail}
              onChange={(e) =>
                setSettings({ ...settings, bookingEmail: e.target.value })
              }
              className="w-full bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-xs text-[#D5D1C8] pb-3">
              <input
                type="checkbox"
                checked={settings.showAnnouncement}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    showAnnouncement: e.target.checked,
                  })
                }
              />
              Show Top Announcement Banner
            </label>
          </div>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}
        {saved && (
          <p className="text-xs text-[#E8D08B] inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Settings published live!
          </p>
        )}

        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#E8D08B] transition"
          >
            <Save className="w-4 h-4" />
            Publish Settings
          </button>
        </div>
      </form>

      {/* 0906 Technologies Audit Log */}
      <div className="bg-[#121216] gold-border p-6">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          <h2 className="font-editorial text-2xl text-[#F5F2EB]">
            0906 Technologies Retainer Audit Trail
          </h2>
        </div>
        <div className="divide-y divide-white/5 text-xs">
          {logs.map((log) => (
            <div
              key={log.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="text-[#F5F2EB]">{log.summary}</span>
                <span className="text-[#A19E95] block">
                  {log.actorEmail} ({log.actorRole}) · {log.entityType}
                </span>
              </div>
              <span className="text-[#A19E95] shrink-0">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
