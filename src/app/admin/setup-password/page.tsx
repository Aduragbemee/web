"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, ShieldCheck, ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function SetupPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/setup-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/admin/login");
        }, 1200);
      } else {
        setError(data.error || "Unable to set password. Please try again.");
      }
    } catch {
      setError("Connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-400">
          Missing or invalid setup token. Please open the full link from your
          email or request a new password reset.
        </p>
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-clementine hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
        <div className="flex items-center gap-2 text-emerald-400 text-xs uppercase tracking-[0.18em] font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          Password Updated
        </div>
        <p className="text-xs text-bone/90 leading-relaxed">
          Your password has been saved and previous sessions have been secured.
          Redirecting you to Sign In...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="new-password"
          className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
        >
          New Password
        </label>
        <input
          id="new-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 8 characters"
          className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
        />
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
        >
          Confirm Password
        </label>
        <input
          id="confirm-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-md bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <KeyRound className="w-3.5 h-3.5" />
        {loading ? "Saving Password..." : "Set Password"}
      </button>

      <div className="pt-2 text-center">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs text-bone-muted hover:text-clementine transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </form>
  );
}

export default function SetupPasswordPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center px-5 py-12 bg-ink-deep text-bone">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md bg-ink-surface gold-border p-8 sm:p-10 rounded-xl">
        <div className="mb-7">
          <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Aduragbemeee · Team Portal
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-bone">
            Set Your Password
          </h1>
          <p className="mt-1.5 text-xs text-bone-muted leading-relaxed">
            Choose a strong password of at least 8 characters to activate or
            recover your account.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="text-xs text-bone-muted">Loading setup form...</p>
          }
        >
          <SetupPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
