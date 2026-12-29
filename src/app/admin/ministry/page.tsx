"use client";

import React, { useEffect, useState } from "react";

interface Prayer {
  id: string;
  name: string;
  category: string;
  message: string;
  isPublic: boolean;
}

interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export default function AdminMinistryPage() {
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  async function load() {
    const res = await fetch("/api/admin/prayers");
    if (res.ok) {
      const data = await res.json();
      setPrayers(data.prayers || []);
      setSubscribers(data.subscribers || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function togglePublic(p: Prayer) {
    await fetch("/api/admin/prayers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, isPublic: !p.isPublic }),
    });
    load();
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4AF37]">
          Community &amp; Intercession
        </p>
        <h1 className="font-editorial text-4xl text-[#F5F2EB]">
          Prayers, Testimonies &amp; Subscribers
        </h1>
      </div>

      <div className="bg-[#121216] gold-border p-6 space-y-4">
        <h2 className="font-editorial text-2xl text-[#F5F2EB]">
          Prayer Requests &amp; Testimonies ({prayers.length})
        </h2>
        <div className="divide-y divide-white/5">
          {prayers.map((p) => (
            <div
              key={p.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs text-[#D4AF37]">
                  {p.category} · {p.name}
                </p>
                <p className="text-sm text-[#D5D1C8] mt-1">{p.message}</p>
              </div>
              <button
                onClick={() => togglePublic(p)}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider border shrink-0 ${
                  p.isPublic
                    ? "bg-[#D4AF37] text-[#09090B] font-semibold border-[#D4AF37]"
                    : "border-white/15 text-[#A19E95]"
                }`}
              >
                {p.isPublic ? "Public on Site" : "Private"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#121216] gold-border p-6">
        <h2 className="font-editorial text-2xl text-[#F5F2EB] mb-4">
          Newsletter Subscribers ({subscribers.length})
        </h2>
        {subscribers.length === 0 ? (
          <p className="text-xs text-[#A19E95]">No subscribers yet.</p>
        ) : (
          <div className="divide-y divide-white/5 text-xs">
            {subscribers.map((s) => (
              <div key={s.id} className="py-2.5 flex justify-between">
                <span className="text-[#F5F2EB]">{s.email}</span>
                <span className="text-[#A19E95]">
                  {new Date(s.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
