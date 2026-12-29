import React from "react";
import Link from "next/link";
import { MapPin, Calendar, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  let events: Array<{
    id: string;
    title: string;
    category: string;
    date: Date;
    city: string;
    country: string;
    venue: string;
    description: string | null;
    status: string;
    ticketUrl: string | null;
  }> = [];

  try {
    const coreRes = await coreApi.listEvents(1, 50);
    if (Array.isArray(coreRes.data) && coreRes.data.length > 0) {
      events = coreRes.data.map((ev) => ({
        id: ev.id,
        title: ev.title,
        category: "LIVE_EVENT",
        date: new Date(ev.event_date),
        city: ev.city,
        country: ev.country,
        venue: ev.venue_name,
        description: ev.description || null,
        status: ev.status === "sold_out" ? "SOLD_OUT" : "TICKETS_AVAILABLE",
        ticketUrl: ev.ticket_url || null,
      }));
    }
  } catch {
    // Fallback to local Prisma below
  }

  if (events.length === 0) {
    events = await prisma.event.findMany({
      orderBy: { date: "asc" },
    });
  }

  return (
    <div className="pt-28 sm:pt-36 pb-24 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
        <SectionHeading
          eyebrow="Tour & Ministrations"
          title="Upcoming Dates & Gatherings"
          subtitle="Experience live worship concerts, international tours, and church ministrations with Aduragbemeee."
        />
        <Link
          href="/bookings"
          className="hidden md:inline-flex items-center gap-2 rounded-md px-6 py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition shrink-0"
        >
          Invite to Your City
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-bone/12 border-y border-bone/12">
        {events.map((ev, i) => {
          const dt = new Date(ev.date);
          return (
            <FadeIn
              key={ev.id}
              delay={i * 0.05}
              className="py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-white/[0.02] px-4 transition-colors"
            >
              <div className="flex items-start gap-6">
                <div className="w-24 shrink-0 border-r border-bone/12 pr-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-clementine">
                    {dt.toLocaleDateString("en-US", { month: "short" })}{" "}
                    {dt.getFullYear()}
                  </p>
                  <p className="font-editorial text-4xl text-bone">
                    {dt.toLocaleDateString("en-US", { day: "2-digit" })}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-clementine/80">
                    {ev.category.replace("_", " ")}
                  </span>
                  <h2 className="mt-1 font-editorial text-3xl text-bone">
                    {ev.title}
                  </h2>
                  <p className="mt-2 text-sm text-bone-muted flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-clementine" />
                      {ev.city}, {ev.country}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-clementine" />
                      {ev.venue}
                    </span>
                  </p>
                  {ev.description && (
                    <p className="mt-2 text-xs text-bone-muted/80 max-w-2xl">
                      {ev.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {ev.status === "SOLD_OUT" ? (
                  <span className="inline-block px-6 py-3 text-xs uppercase tracking-[0.2em] border border-bone/15 text-bone-muted">
                    Sold Out
                  </span>
                ) : (
                  <Link
                    href={ev.ticketUrl || "/bookings"}
                    className="inline-block px-6 py-3 text-xs uppercase tracking-[0.2em] border border-clementine/70 text-lemon hover:bg-clementine hover:text-ink transition"
                  >
                    {ev.status === "FREE_RSVP" ? "Free RSVP" : "Get Tickets"}
                  </Link>
                )}
              </div>
            </FadeIn>
          );
        })}
      </div>

      {/* Mobile Bottom Action */}
      <div className="md:hidden mt-8">
        <Link
          href="/bookings"
          className="w-full inline-flex items-center justify-center gap-2 rounded-md px-6 py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition"
        >
          Invite to Your City
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
