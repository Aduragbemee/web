"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface EventItem {
  id: string;
  title: string;
  date: string;
  city: string;
  country: string;
  venue: string;
  status: string;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState({
    title: "",
    date: "",
    city: "",
    country: "",
    venue: "",
    status: "TICKETS",
  });

  async function load() {
    const res = await fetch("/api/admin/events");
    if (res.ok) {
      const data = await res.json();
      setEvents(data.events || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        title: "",
        date: "",
        city: "",
        country: "",
        venue: "",
        status: "TICKETS",
      });
      load();
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/events?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          Tour Desk
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Tour &amp; Ministration Events
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-ink-surface gold-border p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Event Title"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <input
          type="date"
          required
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        >
          <option value="TICKETS">TICKETS</option>
          <option value="FREE_RSVP">FREE RSVP</option>
          <option value="SOLD_OUT">SOLD OUT</option>
        </select>
        <input
          required
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          placeholder="City"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <input
          required
          value={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
          placeholder="Country"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <input
          required
          value={form.venue}
          onChange={(e) => setForm({ ...form, venue: e.target.value })}
          placeholder="Venue"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <div className="md:col-span-3 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Tour Date
          </button>
        </div>
      </form>

      <div className="bg-ink-surface gold-border divide-y divide-bone/8">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs text-clementine">
                {new Date(ev.date).toLocaleDateString()} · {ev.city},{" "}
                {ev.country}
              </p>
              <h2 className="font-editorial text-2xl text-bone">
                {ev.title}
              </h2>
              <p className="text-xs text-bone-muted">{ev.venue}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={ev.status}
                onChange={(e) => updateStatus(ev.id, e.target.value)}
                className="bg-ink-deep border border-bone/15 px-3 py-1.5 text-xs text-lemon"
              >
                <option value="TICKETS">TICKETS</option>
                <option value="FREE_RSVP">FREE RSVP</option>
                <option value="SOLD_OUT">SOLD OUT</option>
              </select>
              <button
                onClick={() => handleDelete(ev.id)}
                className="p-2 text-bone-muted hover:text-red-400"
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
