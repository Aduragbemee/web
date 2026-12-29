"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

export default function BookingsPage() {
  const [form, setForm] = useState({
    organizationName: "",
    contactName: "",
    email: "",
    phone: "",
    eventType: "Church Service",
    eventDate: "",
    city: "",
    country: "",
    expectedAttendance: "",
    ticketingType: "Free Entry",
    details: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [referenceCode, setReferenceCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setReferenceCode(data.referenceCode);
        setStatus("done");
      } else {
        setErrorMsg(data.error || "Please check all required fields.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-5xl mx-auto">
      <SectionHeading
        eyebrow="Official Booking Portal"
        title="Invite AduragbemeeSings"
        subtitle="For churches, worship concerts, conferences, and international ministrations. All invitations are reviewed directly by the management desk."
      />

      <FadeIn className="mt-12 bg-[#121216] gold-border p-6 sm:p-10">
        {status === "done" ? (
          <div className="py-12 text-center max-w-lg mx-auto">
            <CheckCircle2 className="w-12 h-12 text-[#D4AF37] mx-auto mb-4" />
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
              Invitation Received
            </p>
            <h2 className="mt-2 font-editorial text-4xl text-[#F5F2EB]">
              Thank You for Reaching Out
            </h2>
            <p className="mt-4 text-sm text-[#A19E95]">
              Your ministration request has been logged with our management
              team. Please keep your reference code for follow-up:
            </p>
            <div className="mt-6 inline-block px-6 py-3 bg-[#09090B] border border-[#D4AF37]/40 font-mono text-lg text-[#E8D08B] tracking-widest">
              {referenceCode}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Church / Organization Name *
                </label>
                <input
                  required
                  value={form.organizationName}
                  onChange={(e) =>
                    setForm({ ...form, organizationName: e.target.value })
                  }
                  placeholder="e.g. Grace Chapel International"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Contact Person *
                </label>
                <input
                  required
                  value={form.contactName}
                  onChange={(e) =>
                    setForm({ ...form, contactName: e.target.value })
                  }
                  placeholder="Pastor / Event Coordinator Name"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="events@church.org"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Phone / WhatsApp *
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+234 / +44 / +1..."
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Event Type *
                </label>
                <select
                  value={form.eventType}
                  onChange={(e) =>
                    setForm({ ...form, eventType: e.target.value })
                  }
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option>Church Service</option>
                  <option>Concert / Worship Night</option>
                  <option>Conference / Convention</option>
                  <option>International Tour</option>
                  <option>Private / Special Event</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Proposed Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) =>
                    setForm({ ...form, eventDate: e.target.value })
                  }
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  City *
                </label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Lagos / London / Houston"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Country *
                </label>
                <input
                  required
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  placeholder="Nigeria / United Kingdom / USA"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Expected Attendance *
                </label>
                <input
                  required
                  value={form.expectedAttendance}
                  onChange={(e) =>
                    setForm({ ...form, expectedAttendance: e.target.value })
                  }
                  placeholder="e.g. 1,500"
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                  Admission Structure *
                </label>
                <select
                  value={form.ticketingType}
                  onChange={(e) =>
                    setForm({ ...form, ticketingType: e.target.value })
                  }
                  className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option>Free Entry</option>
                  <option>Ticketed Event</option>
                  <option>Registration Required</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.2em] text-[#A19E95] mb-2">
                Event Vision &amp; Additional Details *
              </label>
              <textarea
                required
                rows={4}
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                placeholder="Share the theme of your program, expected ministration duration, and any travel/logistics notes..."
                className="w-full bg-[#09090B] border border-white/10 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-400">{errorMsg}</p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#A19E95] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                Direct management response within 48–72 hours.
              </p>
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#E8D08B] transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {status === "loading" ? "Submitting..." : "Submit Invitation"}
              </button>
            </div>
          </form>
        )}
      </FadeIn>
    </div>
  );
}
