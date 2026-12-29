import React from "react";
import Link from "next/link";
import { MapPin, Calendar, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
  });

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <SectionHeading
          eyebrow="Tour & Ministrations"
          title="Upcoming Dates & Gatherings"
          subtitle="Experience live worship concerts, international tours, and church ministrations with AduragbemeeSings."
        />
        <Link
          href="/bookings"
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#E8D08B] transition shrink-0"
        >
          Invite to Your City
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-white/10 border-y border-white/10">
        {events.map((ev, i) => {
          const dt = new Date(ev.date);
          return (
            <FadeIn
              key={ev.id}
              delay={i * 0.05}
              className="py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-white/[0.02] px-4 transition-colors"
            >
              <div className="flex items-start gap-6">
                <div className="w-24 shrink-0 border-r border-white/10 pr-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                    {dt.toLocaleDateString("en-US", { month: "short" })}{" "}
                    {dt.getFullYear()}
                  </p>
                  <p className="font-editorial text-4xl text-[#F5F2EB]">
                    {dt.toLocaleDateString("en-US", { day: "2-digit" })}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]/80">
                    {ev.category.replace("_", " ")}
                  </span>
                  <h2 className="mt-1 font-editorial text-3xl text-[#F5F2EB]">
                    {ev.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#A19E95] flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {ev.city}, {ev.country}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {ev.venue}
                    </span>
                  </p>
                  {ev.description && (
                    <p className="mt-2 text-xs text-[#A19E95]/80 max-w-2xl">
                      {ev.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {ev.status === "SOLD_OUT" ? (
                  <span className="inline-block px-6 py-3 text-xs uppercase tracking-[0.2em] border border-white/15 text-[#A19E95]">
                    Sold Out
                  </span>
                ) : (
                  <Link
                    href={ev.ticketUrl || "/bookings"}
                    className="inline-block px-6 py-3 text-xs uppercase tracking-[0.2em] border border-[#D4AF37]/70 text-[#E8D08B] hover:bg-[#D4AF37] hover:text-[#09090B] transition"
                  >
                    {ev.status === "FREE_RSVP" ? "Free RSVP" : "Get Tickets"}
                  </Link>
                )}
              </div>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
