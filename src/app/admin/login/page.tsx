"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink-deep flex items-center justify-center px-5">
      <div className="w-full max-w-md bg-ink-surface gold-border p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-clementine/15 border border-clementine/40 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-clementine" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-clementine">
            0906 Technologies · Retainer Console
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-bone">
            Aduragbemeee Admin
          </h1>
          <p className="mt-1 text-xs text-bone-muted">
            Authorized agency &amp; artist management access only.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@0906technologies.com"
              className="w-full bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition flex items-center justify-center gap-2"
          >
            <Lock className="w-3.5 h-3.5" />
            {loading ? "Signing In..." : "Sign In to Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
