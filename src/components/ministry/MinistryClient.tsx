"use client";

import React, { useState } from "react";
import { Heart, Send, CheckCircle2, BookOpen } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

interface Testimony {
  id: string;
  name: string;
  category: string;
  message: string;
  createdAt: string;
}

const devotionals = [
  {
    title: "The Altar of Unhurried Worship",
    scripture: "Psalm 27:4",
    excerpt:
      "True revival begins not on a crowded stage, but in the quiet consistency of a heart that refuses to rush past the presence of God.",
  },
  {
    title: "Singing at Midnight",
    scripture: "Acts 16:25",
    excerpt:
      "Praise before the breakthrough is the highest expression of faith. When Paul and Silas sang in chains, heaven answered with an earthquake.",
  },
  {
    title: "Crowned With Lovingkindness",
    scripture: "Psalm 103:4",
    excerpt:
      "Mercy is not merely the absence of judgment; it is the active, tender embrace of a Father who restores what the years tried to steal.",
  },
];

export function MinistryClient({ testimonies }: { testimonies: Testimony[] }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "PRAYER" as "PRAYER" | "TESTIMONY",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/prayer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("done");
        setForm({ name: "", email: "", category: "PRAYER", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Worship & Intercession"
        title="Ministry, Devotionals & Prayer"
        subtitle="Walk deeper in the Word, share what God has done through the music, or submit a confidential prayer request."
      />

      {/* Devotionals */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        {devotionals.map((dev, i) => (
          <FadeIn
            key={dev.title}
            delay={i * 0.08}
            className="p-7 bg-[#121216] gold-border flex flex-col justify-between"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#D4AF37]">
                <BookOpen className="w-3.5 h-3.5" />
                {dev.scripture}
              </p>
              <h2 className="mt-3 font-editorial text-2xl sm:text-3xl text-[#F5F2EB]">
                {dev.title}
              </h2>
              <p className="mt-3 text-sm text-[#A19E95] leading-relaxed">
                {dev.excerpt}
              </p>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* Prayer Form + Testimonies */}
      <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <FadeIn className="lg:col-span-6 bg-[#121216] gold-border p-7 sm:p-9">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37]">
            Intercession Desk
          </p>
          <h3 className="mt-1 font-editorial text-3xl text-[#F5F2EB]">
            Submit a Prayer Request or Testimony
          </h3>

          {status === "done" ? (
            <div className="mt-6 p-6 bg-[#09090B] border border-[#D4AF37]/30 text-center">
              <CheckCircle2 className="w-9 h-9 text-[#D4AF37] mx-auto mb-3" />
              <p className="font-editorial text-2xl text-[#F5F2EB]">
                Received in Faith
              </p>
              <p className="mt-2 text-xs text-[#A19E95]">
                Our prayer team is standing in agreement with you.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="flex gap-2">
                {(["PRAYER", "TESTIMONY"] as const).map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`flex-1 py-2.5 text-[11px] uppercase tracking-[0.2em] transition ${
                      form.category === cat
                        ? "bg-[#D4AF37] text-[#09090B] font-semibold"
                        : "bg-[#09090B] text-[#A19E95] border border-white/10"
                    }`}
                  >
                    {cat === "PRAYER" ? "Prayer Request" : "Share Testimony"}
                  </button>
                ))}
              </div>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email (optional)"
                className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share your prayer need or testimony..."
                className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#E8D08B] transition"
              >
                <Send className="w-4 h-4" />
                {status === "loading" ? "Sending..." : "Submit"}
              </button>
            </form>
          )}
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-6 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37] flex items-center gap-2">
            <Heart className="w-3.5 h-3.5" />
            Praise Reports &amp; Testimonies
          </p>
          {testimonies.map((t) => (
            <div key={t.id} className="p-6 bg-[#121216] gold-border">
              <p className="font-editorial italic text-xl text-[#F5F2EB] leading-relaxed">
                &ldquo;{t.message}&rdquo;
              </p>
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                — {t.name}
              </p>
            </div>
          ))}
        </FadeIn>
      </div>
    </div>
  );
}
