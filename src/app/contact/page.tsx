"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send, CheckCircle2, ArrowUpRight, ShieldCheck } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "General Inquiry",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("done");
        setForm({
          name: "",
          email: "",
          department: "General Inquiry",
          message: "",
        });
      } else {
        setErrorMsg(data.error || "Please check all fields.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-6xl mx-auto">
      <SectionHeading
        eyebrow="Contact & Management"
        title="Connect With Aduragbemeee"
        subtitle="Reach Minister Aduragbemi Adekoya's management desk for general inquiries, press & media, collaborations, or ministry support."
      />

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Direct Channels */}
        <FadeIn className="lg:col-span-5 space-y-5">
          <div className="rounded-xl bg-ink-surface gold-border p-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-clementine">
              Bookings &amp; Invitations
            </p>
            <h2 className="mt-1 font-editorial text-2xl text-bone">
              Church &amp; Event Ministrations
            </h2>
            <p className="mt-2 text-xs text-bone-muted leading-relaxed">
              For formal church services, worship concerts, and international
              conferences, please use our structured invitation portal.
            </p>
            <Link
              href="/bookings"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-clementine text-ink px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-glow transition"
            >
              Open Booking Portal
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-xl bg-ink-surface gold-border p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-glow mt-1 shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-bone-muted">
                  Direct Management Email
                </p>
                <a
                  href="mailto:bookings@aduragbemeesings.com"
                  className="text-sm text-bone hover:text-lemon transition"
                >
                  bookings@aduragbemeesings.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 border-t border-bone/10">
              <ShieldCheck className="w-4 h-4 text-glow mt-1 shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-bone-muted">
                  Digital &amp; Platform Management
                </p>
                <p className="text-sm text-bone">0906 Technologies</p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Right: Direct Contact Form */}
        <FadeIn
          delay={0.1}
          className="lg:col-span-7 rounded-xl bg-ink-surface gold-border p-6 sm:p-9"
        >
          {status === "done" ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-glow mx-auto mb-3" />
              <h2 className="font-editorial text-3xl text-bone">
                Message Received
              </h2>
              <p className="mt-2 text-sm text-bone-muted max-w-sm mx-auto">
                Thank you for reaching out. Our management desk will respond
                shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-2">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your Name"
                    className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-2">
                  Department
                </label>
                <select
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                >
                  <option>General Inquiry</option>
                  <option>Press &amp; Media</option>
                  <option>Bookings Desk</option>
                  <option>Ministry &amp; Prayer</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-2">
                  Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="How can our team assist you?"
                  className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                />
              </div>

              {errorMsg && <p className="text-xs text-clementine">{errorMsg}</p>}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-clementine text-ink px-8 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {status === "loading" ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
