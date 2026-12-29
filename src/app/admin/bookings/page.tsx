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
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37]">
          Management Inbox
        </p>
        <h1 className="font-editorial text-4xl text-[#F5F2EB]">
          Ministration Bookings
        </h1>
      </div>

      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="bg-[#121216] gold-border p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-[#D4AF37]">
                  {b.referenceCode}
                </span>
                <h2 className="font-editorial text-2xl text-[#F5F2EB]">
                  {b.organizationName}
                </h2>
                <p className="text-xs text-[#A19E95]">
                  {b.contactName} · {b.email} · {b.phone}
                </p>
              </div>
              <select
                value={b.status}
                onChange={(e) =>
                  updateBooking(b.id, e.target.value, b.adminNotes || "")
                }
                className="bg-[#09090B] border border-[#D4AF37]/40 px-3.5 py-2 text-xs text-[#E8D08B]"
              >
                <option value="PENDING">PENDING</option>
                <option value="REVIEWING">REVIEWING</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="DECLINED">DECLINED</option>
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#D5D1C8] bg-[#09090B] p-3.5 border border-white/5">
              <div>
                <span className="text-[#A19E95] block">Type</span>
                {b.eventType}
              </div>
              <div>
                <span className="text-[#A19E95] block">Date</span>
                {b.eventDate}
              </div>
              <div>
                <span className="text-[#A19E95] block">Location</span>
                {b.city}, {b.country}
              </div>
              <div>
                <span className="text-[#A19E95] block">Attendance</span>
                {b.expectedAttendance}
              </div>
            </div>
            <p className="text-xs text-[#A19E95] leading-relaxed">{b.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
