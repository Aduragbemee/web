"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Star } from "lucide-react";

interface Release {
  id: string;
  title: string;
  type: string;
  releaseYear: number;
  description: string;
  isFeatured: boolean;
}

export default function AdminReleasesPage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [form, setForm] = useState({
    title: "",
    type: "SINGLE",
    releaseYear: new Date().getFullYear(),
    description: "",
    isFeatured: false,
  });

  async function load() {
    const res = await fetch("/api/admin/releases");
    if (res.ok) {
      const data = await res.json();
      setReleases(data.releases || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/releases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        title: "",
        type: "SINGLE",
        releaseYear: new Date().getFullYear(),
        description: "",
        isFeatured: false,
      });
      load();
    }
  }

  async function setFeatured(id: string) {
    await fetch("/api/admin/releases", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isFeatured: true }),
    });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/releases?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37]">
          Discography Manager
        </p>
        <h1 className="font-editorial text-4xl text-[#F5F2EB]">
          Music &amp; Releases
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-[#121216] gold-border p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Release Title"
          className="bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
        />
        <div className="flex gap-3">
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="flex-1 bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
          >
            <option value="ALBUM">ALBUM</option>
            <option value="EP">EP</option>
            <option value="SINGLE">SINGLE</option>
            <option value="LIVE">LIVE</option>
          </select>
          <input
            type="number"
            value={form.releaseYear}
            onChange={(e) =>
              setForm({ ...form, releaseYear: Number(e.target.value) })
            }
            className="w-28 bg-[#09090B] border border-white/10 px-3 py-2.5 text-sm text-[#F5F2EB]"
          />
        </div>
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short release description"
          className="md:col-span-2 bg-[#09090B] border border-white/10 px-4 py-2.5 text-sm text-[#F5F2EB]"
        />
        <div className="md:col-span-2 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-[#A19E95]">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
            />
            Feature on Home Page
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.2em] font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Release
          </button>
        </div>
      </form>

      <div className="bg-[#121216] gold-border divide-y divide-white/5">
        {releases.map((r) => (
          <div
            key={r.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-[#D4AF37]">
                {r.type} · {r.releaseYear} {r.isFeatured ? "· FEATURED" : ""}
              </p>
              <h2 className="font-editorial text-2xl text-[#F5F2EB]">
                {r.title}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {!r.isFeatured && (
                <button
                  onClick={() => setFeatured(r.id)}
                  className="inline-flex items-center gap-1.5 text-xs border border-[#D4AF37]/40 px-3 py-1.5 text-[#E8D08B] hover:bg-[#D4AF37] hover:text-[#09090B] transition"
                >
                  <Star className="w-3.5 h-3.5" />
                  Feature
                </button>
              )}
              <button
                onClick={() => handleDelete(r.id)}
                className="p-2 text-[#A19E95] hover:text-red-400"
                aria-label="Delete release"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
