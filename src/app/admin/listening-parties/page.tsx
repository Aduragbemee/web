"use client";

import React, { useEffect, useState } from "react";
import { Radio, Users } from "lucide-react";

interface Party {
  id: string;
  title: string;
  status: string;
  scheduledAt: string;
  hostMessage: string;
  rsvps: {
    id: string;
    fullName: string;
    email: string;
    city: string | null;
    passCode: string;
  }[];
  _count: { rsvps: number; messages: number };
}

export default function AdminListeningPartiesPage() {
  const [parties, setParties] = useState<Party[]>([]);

  async function load() {
    const res = await fetch("/api/admin/listening-parties");
    if (res.ok) {
      const data = await res.json();
      setParties(data.parties || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch("/api/admin/listening-parties", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          Release Launch Engine
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Listening Parties &amp; VIP RSVPs
        </h1>
      </div>

      {parties.map((p) => (
        <div key={p.id} className="bg-ink-surface gold-border p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-bone/12 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-clementine">
                <Radio className="w-3.5 h-3.5" />
                Status: {p.status}
              </span>
              <h2 className="mt-1 font-editorial text-3xl text-bone">
                {p.title}
              </h2>
              <p className="text-xs text-bone-muted mt-1">
                Scheduled: {new Date(p.scheduledAt).toLocaleString()} ·{" "}
                {p._count.rsvps} RSVPs · {p._count.messages} Wall Messages
              </p>
            </div>
            <div className="flex gap-2">
              {(["UPCOMING", "LIVE", "ENDED"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => updateStatus(p.id, st)}
                  className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] transition ${
                    p.status === st
                      ? "bg-clementine text-ink font-semibold"
                      : "bg-ink-deep text-bone-muted border border-bone/12 hover:text-bone"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-bone-muted flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-clementine" />
              Registered VIP Passes ({p.rsvps.length})
            </p>
            {p.rsvps.length === 0 ? (
              <p className="text-xs text-bone-muted">
                No RSVPs yet. Visitors can register on /listening-party.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-bone-muted border-b border-bone/12">
                    <tr>
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">City</th>
                      <th className="py-2">Pass Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bone/8">
                    {p.rsvps.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-4 text-bone">
                          {r.fullName}
                        </td>
                        <td className="py-2.5 pr-4 text-bone-muted">{r.email}</td>
                        <td className="py-2.5 pr-4 text-bone-muted">
                          {r.city || "—"}
                        </td>
                        <td className="py-2.5 font-mono text-lemon">
                          {r.passCode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
