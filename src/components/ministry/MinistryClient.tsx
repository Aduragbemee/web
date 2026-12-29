"use client";

import React, { useState } from "react";
import {
  Heart,
  Send,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  X,
  ArrowUpRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

interface Testimony {
  id: string;
  name: string;
  category: string;
  message: string;
  createdAt: string;
}

interface Devotional {
  num: string;
  title: string;
  scripture: string;
  excerpt: string;
  fullText: string[];
}

const devotionals: Devotional[] = [
  {
    num: "01",
    title: "The Altar of Unhurried Worship",
    scripture: "Psalm 27:4",
    excerpt:
      "True revival begins not on a crowded stage, but in the quiet consistency of a heart that refuses to rush past the presence of God.",
    fullText: [
      "In a world obsessed with speed and noise, the secret place invites us to slow down. David's singular desire was not merely to visit the house of the Lord, but to dwell there—to behold His beauty and inquire in His temple.",
      "When we linger in worship without an agenda, our hearts align with heaven's pace. Before a single note is sung in public, intimacy is forged in private stillness.",
    ],
  },
  {
    num: "02",
    title: "Singing at Midnight",
    scripture: "Acts 16:25",
    excerpt:
      "Praise before the breakthrough is the highest expression of faith. When Paul and Silas sang in chains, heaven answered.",
    fullText: [
      "Midnight represents the darkest hour—the moment when circumstances offer no visible reason to rejoice. Yet Acts 16 records that Paul and Silas were praying and singing hymns to God while the other prisoners listened.",
      "Worship in the valley is not denial of pain; it is the declaration that God's sovereignty is greater than our present trial.",
    ],
  },
  {
    num: "03",
    title: "Crowned With Lovingkindness",
    scripture: "Psalm 103:4",
    excerpt:
      "Mercy is not merely the absence of judgment; it is the active, tender embrace of a Father who restores what the years tried to steal.",
    fullText: [
      "Scripture reminds us to bless the Lord and forget not all His benefits—He redeems our life from destruction and crowns us with lovingkindness and tender mercies.",
      "Let your worship today flow from gratitude. Every breath is evidence of His sustaining grace.",
    ],
  },
];

type FieldErrors = Partial<Record<"name" | "email" | "message", string[]>>;

export function MinistryClient({ testimonies }: { testimonies: Testimony[] }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "PRAYER" as "PRAYER" | "TESTIMONY",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [activeDevotional, setActiveDevotional] = useState<Devotional | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    setFieldErrors({});
    try {
      const res = await fetch("/api/prayer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("done");
        setForm({ name: "", email: "", category: "PRAYER", message: "" });
      } else {
        setFieldErrors(data.fieldErrors || {});
        setErrorMsg(data.error || "Please review the highlighted fields.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="pt-32 sm:pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Worship & Intercession"
        title="Ministry, Devotionals & Prayer"
        subtitle="Walk deeper in the Word, share what God has done through the music, or submit a confidential prayer request to our intercession team."
      />

      {/* Devotionals Grid */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        {devotionals.map((dev, i) => (
          <FadeIn
            key={dev.title}
            delay={i * 0.08}
            className="rounded-xl p-7 bg-ink-surface border border-bone/12 hover:border-clementine/40 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em]">
                <span className="inline-flex items-center gap-1.5 text-clementine font-medium">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  {dev.scripture}
                </span>
                <span className="font-mono text-bone-muted">{dev.num}</span>
              </div>
              <h2 className="mt-4 font-editorial text-2xl sm:text-3xl text-bone leading-snug">
                {dev.title}
              </h2>
              <p className="mt-3 text-sm text-bone-muted leading-relaxed">
                {dev.excerpt}
              </p>
            </div>

            <button
              onClick={() => setActiveDevotional(dev)}
              className="mt-6 pt-4 border-t border-bone/10 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-bone hover:text-clementine transition cursor-pointer"
            >
              Read Reflection
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </FadeIn>
        ))}
      </div>

      {/* Intercession Form + Praise Reports */}
      <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <FadeIn className="lg:col-span-7 rounded-xl bg-ink-surface border border-bone/12 p-6 sm:p-10">
          <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
            Intercession Desk
          </p>
          <h3 className="mt-1 font-editorial text-3xl sm:text-4xl text-bone">
            Submit a Prayer Request or Testimony
          </h3>
          <p className="mt-2 text-sm text-bone-muted">
            Our prayer team stands in agreement with every request submitted
            here.
          </p>

          {status === "done" ? (
            <div className="mt-8 rounded-lg p-8 bg-ink-deep border border-bone/12 text-center">
              <CheckCircle2 className="w-10 h-10 text-glow mx-auto mb-3" />
              <p className="font-editorial text-3xl text-bone">
                Received in Faith
              </p>
              <p className="mt-2 text-sm text-bone-muted max-w-sm mx-auto">
                Thank you for sharing. Our intercession team is praying with
                you.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-6 rounded-md border border-bone/20 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-bone hover:border-clementine transition cursor-pointer"
              >
                Submit Another
              </button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="mt-7 space-y-5"
            >
              <div className="grid grid-cols-2 gap-3">
                {(["PRAYER", "TESTIMONY"] as const).map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`rounded-md py-3 text-[11px] uppercase tracking-[0.2em] transition cursor-pointer ${
                      form.category === cat
                        ? "bg-clementine text-ink font-semibold"
                        : "bg-ink-deep text-bone-muted border border-bone/12 hover:text-bone"
                    }`}
                  >
                    {cat === "PRAYER" ? "Prayer Request" : "Share Testimony"}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                    Your Name *
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      setFieldErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="Full Name"
                    className={`w-full rounded-md bg-ink-deep border px-4 py-3 text-sm text-bone focus:outline-none ${
                      fieldErrors.name
                        ? "border-clementine"
                        : "border-bone/12 focus:border-clementine"
                    }`}
                  />
                  {fieldErrors.name?.[0] && (
                    <p className="mt-1.5 text-xs text-clementine">
                      {fieldErrors.name[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      setFieldErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className={`w-full rounded-md bg-ink-deep border px-4 py-3 text-sm text-bone focus:outline-none ${
                      fieldErrors.email
                        ? "border-clementine"
                        : "border-bone/12 focus:border-clementine"
                    }`}
                  />
                  {fieldErrors.email?.[0] && (
                    <p className="mt-1.5 text-xs text-clementine">
                      {fieldErrors.email[0]}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                  {form.category === "PRAYER"
                    ? "Prayer Request *"
                    : "Your Testimony *"}
                </label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    setFieldErrors((p) => ({ ...p, message: undefined }));
                  }}
                  placeholder={
                    form.category === "PRAYER"
                      ? "How can we stand in prayer with you today?"
                      : "Share what God has done in your life..."
                  }
                  className={`w-full rounded-md bg-ink-deep border px-4 py-3 text-sm text-bone focus:outline-none ${
                    fieldErrors.message
                      ? "border-clementine"
                      : "border-bone/12 focus:border-clementine"
                  }`}
                />
                {fieldErrors.message?.[0] && (
                  <p className="mt-1.5 text-xs text-clementine">
                    {fieldErrors.message[0]}
                  </p>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs text-clementine">{errorMsg}</p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-bone-muted flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-glow shrink-0" />
                  Prayer requests remain strictly confidential.
                </p>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-clementine text-ink px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  {status === "loading" ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          )}
        </FadeIn>

        {/* Right: Praise Reports & Testimonies */}
        <FadeIn delay={0.1} className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-clementine font-medium">
            <Heart className="w-4 h-4 shrink-0" />
            Praise Reports &amp; Testimonies
          </div>

          {testimonies.length === 0 ? (
            <div className="rounded-xl p-8 bg-ink-surface border border-bone/12">
              <p className="font-editorial italic text-2xl text-bone leading-relaxed">
                &ldquo;Let the redeemed of the Lord say so, whom He has redeemed
                from the hand of the enemy.&rdquo;
              </p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-clementine">
                Psalm 107:2
              </p>
              <p className="mt-4 text-sm text-bone-muted leading-relaxed">
                Approved praise reports shared by worshippers around the world
                will appear here. Use the form to share your testimony.
              </p>
            </div>
          ) : (
            testimonies.map((t) => (
              <div
                key={t.id}
                className="rounded-xl p-6 bg-ink-surface border border-bone/12"
              >
                <p className="font-editorial italic text-xl text-bone leading-relaxed">
                  &ldquo;{t.message}&rdquo;
                </p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-clementine">
                  — {t.name}
                </p>
              </div>
            ))
          )}
        </FadeIn>
      </div>

      {/* Devotional Reading Modal */}
      <AnimatePresence>
        {activeDevotional && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveDevotional(null)}
            className="fixed inset-0 z-50 bg-ink-deep/85 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-xl bg-ink border border-bone/12 p-7 sm:p-9 shadow-lg"
            >
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-bone/10">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
                    {activeDevotional.scripture}
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl text-bone">
                    {activeDevotional.title}
                  </h2>
                </div>
                <button
                  onClick={() => setActiveDevotional(null)}
                  aria-label="Close devotional"
                  className="text-bone-muted hover:text-bone p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 space-y-4 text-sm sm:text-base text-bone/85 leading-relaxed">
                {activeDevotional.fullText.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
