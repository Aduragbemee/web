"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Send,
  ShieldCheck,
  Clock,
  FileText,
  Mail,
  ArrowRight,
} from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";
import { PhoneInput } from "@/components/ui/PhoneInput";

const initialForm = {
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
};

type FieldErrors = Partial<Record<keyof typeof initialForm, string[]>>;

export default function BookingsPage() {
  const [form, setForm] = useState(initialForm);
  const [honeypot, setHoneypot] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [referenceCode, setReferenceCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function updateField(key: keyof typeof initialForm, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, _hp: honeypot, _ts: mountedAt }),
      });
      const data = await res.json();
      if (res.ok) {
        setReferenceCode(data.referenceCode);
        setStatus("done");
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

  const inputBase =
    "w-full rounded-md bg-ink-deep border px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none transition-colors";

  function inputClass(key: keyof typeof initialForm) {
    return `${inputBase} ${
      fieldErrors[key]?.length
        ? "border-clementine"
        : "border-bone/12 focus:border-clementine"
    }`;
  }

  return (
    <div className="pt-32 sm:pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Official Booking Portal"
        title="Invite Minister Aduragbemi Adekoya"
        subtitle="For churches, worship nights, conferences, and international ministrations. Every invitation is prayerfully reviewed by the management desk."
      />

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Editorial Process & Management Sidebar */}
        <FadeIn className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
          <div className="rounded-xl bg-ink-surface border border-bone/12 p-6 sm:p-7 space-y-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
              Invitation Process
            </p>
            <div className="space-y-5">
              {[
                {
                  title: "Submit Event Details",
                  desc: "Share your proposed date, venue, and ministry vision using this portal.",
                },
                {
                  title: "Schedule & Prayerful Review",
                  desc: "Our management desk responds within 48–72 hours regarding availability.",
                },
                {
                  title: "Logistics & Technical Rider",
                  desc: "Upon confirmation, our team coordinates travel, sound, and stage requirements.",
                },
              ].map((item) => (
                <div key={item.title} className="border-l-2 border-clementine/40 pl-4">
                  <h3 className="text-sm font-medium text-bone">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-bone-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-ink-surface border border-bone/12 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-xs text-bone">
              <Clock className="w-4 h-4 text-glow shrink-0" />
              <span>Typical response: 48–72 business hours</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-bone">
              <Mail className="w-4 h-4 text-glow shrink-0" />
              <a
                href="mailto:bookings@aduragbemeesings.com"
                className="hover:text-clementine transition"
              >
                bookings@aduragbemeesings.com
              </a>
            </div>
            <div className="pt-3 border-t border-bone/10">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-clementine hover:text-glow transition"
              >
                <FileText className="w-3.5 h-3.5" />
                View Electronic Press Kit
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </FadeIn>

        {/* Right: Structured 3-Section Form (100% Backend Validated) */}
        <FadeIn
          delay={0.08}
          className="lg:col-span-8 rounded-xl bg-ink-surface border border-bone/12 p-6 sm:p-10"
        >
          {status === "done" ? (
            <div className="py-12 text-center max-w-lg mx-auto">
              <CheckCircle2 className="w-12 h-12 text-glow mx-auto mb-4" />
              <p className="text-[11px] uppercase tracking-[0.26em] text-clementine">
                Invitation Logged
              </p>
              <h2 className="mt-2 font-editorial text-4xl text-bone">
                Thank You for Reaching Out
              </h2>
              <p className="mt-4 text-sm text-bone-muted leading-relaxed">
                Your ministration request for{" "}
                <strong className="text-bone">{form.organizationName}</strong>{" "}
                has been received by our management desk. Please keep your
                reference code for follow-up:
              </p>
              <div className="mt-6 inline-block rounded-md px-6 py-3 bg-ink-deep border border-clementine/40 font-mono text-lg text-clementine tracking-widest">
                {referenceCode}
              </div>
              <div className="mt-8">
                <button
                  onClick={() => {
                    setForm(initialForm);
                    setStatus("idle");
                  }}
                  className="rounded-md border border-bone/20 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-bone hover:border-clementine transition cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-9">
              {/* Invisible Anti-Bot Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="sr-only"
              />
              {/* Section 01: Organizer Details */}
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-clementine mb-4">
                  Organizer &amp; Contact Information
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Church / Organization Name *
                    </label>
                    <input
                      value={form.organizationName}
                      onChange={(e) =>
                        updateField("organizationName", e.target.value)
                      }
                      placeholder="e.g. Grace Chapel International"
                      className={inputClass("organizationName")}
                    />
                    {fieldErrors.organizationName?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.organizationName[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Contact Person *
                    </label>
                    <input
                      value={form.contactName}
                      onChange={(e) =>
                        updateField("contactName", e.target.value)
                      }
                      placeholder="Pastor / Event Coordinator"
                      className={inputClass("contactName")}
                    />
                    {fieldErrors.contactName?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.contactName[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="events@church.org"
                      className={inputClass("email")}
                    />
                    {fieldErrors.email?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Phone / WhatsApp *
                    </label>
                    <PhoneInput
                      value={form.phone}
                      onChange={(val) => updateField("phone", val)}
                      hasError={Boolean(fieldErrors.phone?.length)}
                    />
                    {fieldErrors.phone?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.phone[0]}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 02: Event Logistics */}
              <div className="pt-7 border-t border-bone/10">
                <p className="text-[10px] uppercase tracking-[0.26em] text-clementine mb-4">
                  Event &amp; Venue Logistics
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Event Type *
                    </label>
                    <select
                      value={form.eventType}
                      onChange={(e) => updateField("eventType", e.target.value)}
                      className={inputClass("eventType")}
                    >
                      <option>Church Service</option>
                      <option>Concert / Worship Night</option>
                      <option>Conference / Convention</option>
                      <option>International Tour</option>
                      <option>Private / Special Event</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Proposed Event Date *
                    </label>
                    <input
                      type="date"
                      value={form.eventDate}
                      onChange={(e) => updateField("eventDate", e.target.value)}
                      className={inputClass("eventDate")}
                    />
                    {fieldErrors.eventDate?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.eventDate[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      City *
                    </label>
                    <input
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      placeholder="Lagos / London / Houston"
                      className={inputClass("city")}
                    />
                    {fieldErrors.city?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.city[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Country *
                    </label>
                    <input
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      placeholder="Nigeria / United Kingdom / USA"
                      className={inputClass("country")}
                    />
                    {fieldErrors.country?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.country[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Expected Attendance *
                    </label>
                    <input
                      value={form.expectedAttendance}
                      onChange={(e) =>
                        updateField("expectedAttendance", e.target.value)
                      }
                      placeholder="e.g. 1,500"
                      className={inputClass("expectedAttendance")}
                    />
                    {fieldErrors.expectedAttendance?.[0] && (
                      <p className="mt-1.5 text-xs text-clementine">
                        {fieldErrors.expectedAttendance[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                      Admission Structure *
                    </label>
                    <select
                      value={form.ticketingType}
                      onChange={(e) =>
                        updateField("ticketingType", e.target.value)
                      }
                      className={inputClass("ticketingType")}
                    >
                      <option>Free Entry</option>
                      <option>Ticketed Event</option>
                      <option>Registration Required</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 03: Ministry Vision */}
              <div className="pt-7 border-t border-bone/10">
                <p className="text-[10px] uppercase tracking-[0.26em] text-clementine mb-4">
                  Ministry Vision &amp; Details
                </p>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-bone-muted mb-2">
                  Event Theme, Ministration Duration &amp; Notes *
                </label>
                <textarea
                  rows={4}
                  value={form.details}
                  onChange={(e) => updateField("details", e.target.value)}
                  placeholder="Share the spiritual theme of your gathering, expected ministration duration, and any travel or hospitality notes..."
                  className={inputClass("details")}
                />
                {fieldErrors.details?.[0] && (
                  <p className="mt-1.5 text-xs text-clementine">
                    {fieldErrors.details[0]}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="rounded-md bg-clementine/10 border border-clementine/35 px-4 py-3 text-xs text-clementine">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-bone-muted flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-glow shrink-0" />
                  Validated &amp; logged directly with management.
                </p>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-clementine text-ink px-8 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {status === "loading" ? "Submitting..." : "Submit Invitation"}
                </button>
              </div>
            </form>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
