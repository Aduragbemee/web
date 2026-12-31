"use client";

import React, { useEffect, useState } from "react";
import { HandHeart } from "lucide-react";

interface Donation {
  id: string;
  referenceCode: string;
  partnerName: string;
  email: string;
  phone: string | null;
  tier: string;
  frequency: string;
  currency: string;
  amount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export default function AdminPartnershipsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);

  async function load() {
    const res = await fetch("/api/admin/partnerships");
    if (res.ok) {
      const data = await res.json();
      setDonations(data.donations || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: "PENDING" | "COMPLETED") {
    await fetch("/api/admin/partnerships", {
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
          0906 Technologies · Ministry Finance
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Partnerships &amp; Sponsorships
        </h1>
      </div>

      <div className="rounded-xl bg-ink-surface gold-border overflow-hidden">
        {donations.length === 0 ? (
          <div className="p-8 text-xs text-bone-muted flex items-center gap-2">
            <HandHeart className="w-4 h-4 text-clementine" />
            No partnership or sponsorship pledges recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ink-deep border-b border-bone/10 text-[10px] uppercase tracking-[0.2em] text-bone-muted">
                <tr>
                  <th className="py-3.5 px-5">Reference</th>
                  <th className="py-3.5 px-5">Partner</th>
                  <th className="py-3.5 px-5">Tier / Type</th>
                  <th className="py-3.5 px-5">Amount</th>
                  <th className="py-3.5 px-5">Channel</th>
                  <th className="py-3.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/8">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-ink-deep/40 transition">
                    <td className="py-3.5 px-5 font-mono text-clementine">
                      {d.referenceCode}
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-bone font-medium">{d.partnerName}</p>
                      <p className="text-bone-muted text-[11px]">{d.email}</p>
                    </td>
                    <td className="py-3.5 px-5 text-bone">
                      {d.tier}
                      <span className="block text-[10px] text-bone-muted">
                        {d.frequency.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-bone">
                      {d.currency} {d.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5 text-bone-muted">
                      {d.paymentMethod.replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-5">
                      <select
                        value={d.status}
                        onChange={(e) =>
                          updateStatus(
                            d.id,
                            e.target.value as "PENDING" | "COMPLETED"
                          )
                        }
                        className="rounded-md bg-ink-deep border border-bone/15 px-3 py-1.5 text-xs text-bone"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
