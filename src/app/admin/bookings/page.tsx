"use client";

import React, { useEffect, useState } from "react";

interface Booking {
  id: string;
  referenceCode: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  city: string;
  country: string;
  expectedAttendance: string;
  details: string;
  status: string;
  adminNotes: string | null;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  async function load() {
    const res = await fetch("/api/admin/bookings");
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateBooking(id: string, status: string, adminNotes?: string) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminNotes }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          Management Inbox
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Ministration Bookings
        </h1>
      </div>

      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="bg-ink-surface gold-border p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-clementine">
                  {b.referenceCode}
                </span>
                <h2 className="font-editorial text-2xl text-bone">
                  {b.organizationName}
                </h2>
                <p className="text-xs text-bone-muted">
                  {b.contactName} · {b.email} · {b.phone}
                </p>
              </div>
              <select
                value={b.status}
                onChange={(e) =>
                  updateBooking(b.id, e.target.value, b.adminNotes || "")
                }
                className="bg-ink-deep border border-clementine/40 px-3.5 py-2 text-xs text-lemon"
              >
                <option value="PENDING">PENDING</option>
                <option value="REVIEWING">REVIEWING</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="DECLINED">DECLINED</option>
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-bone/80 bg-ink-deep p-3.5 border border-bone/8">
              <div>
                <span className="text-bone-muted block">Type</span>
                {b.eventType}
              </div>
              <div>
                <span className="text-bone-muted block">Date</span>
                {b.eventDate}
              </div>
              <div>
                <span className="text-bone-muted block">Location</span>
                {b.city}, {b.country}
              </div>
              <div>
                <span className="text-bone-muted block">Attendance</span>
                {b.expectedAttendance}
              </div>
            </div>
            <p className="text-xs text-bone-muted leading-relaxed">{b.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
