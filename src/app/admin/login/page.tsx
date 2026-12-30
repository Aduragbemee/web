"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  HeartHandshake,
  Clock,
  UserPlus,
  CheckCircle2,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Dedicated Team Spaces",
    detail:
      "Tailored workspaces for artist management and technical support.",
  },
  {
    icon: HeartHandshake,
    title: "Always-On Care",
    detail:
      "Your music, bookings, store, and live support are looked after around the clock.",
  },
  {
    icon: Clock,
    title: "Clear Activity History",
    detail:
      "Every update is safely recorded so your team always has peace of mind.",
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "request">("signin");

  // Sign-in & MFA state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mfaStep, setMfaStep] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaResent, setMfaResent] = useState(false);

  // Forgot-password state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");
  const [forgotError, setForgotError] = useState("");

  // Request-access state
  const [reqName, setReqName] = useState("");
  const [reqEmail, setReqEmail] = useState("");
  const [reqRole, setReqRole] = useState<"ARTIST_MANAGER" | "AGENCY_ADMIN">(
    "ARTIST_MANAGER"
  );
  const [reqNote, setReqNote] = useState("");
  const [reqSuccess, setReqSuccess] = useState("");
  const [reqError, setReqError] = useState("");
  const [reqLoading, setReqLoading] = useState(false);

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
      if (res.ok && data.mfaRequired) {
        setMaskedEmail(data.maskedEmail || email);
        setMfaStep(true);
        setMfaCode("");
        setMfaResent(false);
      } else if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Invalid email or password.");
      }
    } catch {
      setError("Connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyMfa(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/verify-mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Invalid verification code.");
      }
    } catch {
      setError("Connection issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendMfa() {
    setError("");
    setMfaResent(false);
    try {
      const res = await fetch("/api/admin/auth/verify-mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RESEND" }),
      });
      if (res.ok) {
        setMfaResent(true);
      } else {
        const data = await res.json();
        setError(data.error || "Unable to resend code.");
      }
    } catch {
      setError("Connection issue. Please try again.");
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError("");
    setForgotMessage("");
    try {
      const res = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotMessage(
          data.message ||
            "If an account exists for that email, a password reset link has been sent."
        );
      } else {
        setForgotError(data.error || "Unable to send reset link.");
      }
    } catch {
      setForgotError("Connection issue. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleRequestAccess(e: React.FormEvent) {
    e.preventDefault();
    setReqLoading(true);
    setReqError("");
    setReqSuccess("");
    try {
      const res = await fetch("/api/admin/auth/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: reqName,
          email: reqEmail,
          requestedRole: reqRole,
          note: reqNote,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReqSuccess(
          data.message ||
            "Your request has been sent to 0906 Technologies for approval."
        );
        setReqName("");
        setReqEmail("");
        setReqNote("");
      } else {
        setReqError(data.error || "Unable to submit request.");
      }
    } catch {
      setReqError("Connection issue. Please try again.");
    } finally {
      setReqLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-ink-deep text-bone">
      {/* Left Panel: Warm, Non-Technical Brand Canvas (lg+) */}
      <aside className="hidden lg:flex flex-col justify-between bg-[#061C1C] text-[#F3EEE3] p-12 xl:p-16 border-r border-[#F3EEE3]/10">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-clementine font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            MANAGEMENT PORTAL
          </p>
          <h1 className="mt-8 font-editorial text-5xl xl:text-6xl tracking-tight text-[#F3EEE3] leading-none">
            Aduragbemeee
          </h1>
          <p className="mt-5 max-w-md text-sm text-[#9CB0AF] leading-relaxed">
            One calm workspace to manage music releases, ministry bookings,
            store orders, audience updates, and live support.
          </p>
        </div>

        <div className="space-y-5 border-t border-[#F3EEE3]/12 pt-8">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="mt-0.5 w-8 h-8 rounded-full bg-clementine/12 border border-clementine/30 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-clementine" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#F3EEE3] font-medium">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CB0AF] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
          <p className="pt-4 text-[10px] uppercase tracking-[0.24em] text-[#9CB0AF]/60">
            Powered by 0906 Technologies
          </p>
        </div>
      </aside>

      {/* Right Panel: Sign-In & Request Access */}
      <main className="relative flex items-center justify-center px-5 py-12 sm:px-10 bg-ink-deep">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md bg-ink-surface gold-border p-8 sm:p-10 rounded-xl">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-ink-deep border border-bone/12 mb-7">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              className={`py-2 text-[11px] uppercase tracking-[0.18em] font-medium rounded transition cursor-pointer ${
                mode === "signin"
                  ? "bg-clementine text-ink font-semibold"
                  : "text-bone-muted hover:text-bone"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("request");
                setReqError("");
                setReqSuccess("");
              }}
              className={`py-2 text-[11px] uppercase tracking-[0.18em] font-medium rounded transition cursor-pointer ${
                mode === "request"
                  ? "bg-clementine text-ink font-semibold"
                  : "text-bone-muted hover:text-bone"
              }`}
            >
              Request Account
            </button>
          </div>

          {mode === "signin" ? (
            mfaStep ? (
              <>
                <div className="mb-7">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
                    2-Step Verification
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl text-bone">
                    Enter Verification Code
                  </h2>
                  <p className="mt-1.5 text-xs text-bone-muted leading-relaxed">
                    We sent a 6-digit code to{" "}
                    <span className="text-bone font-medium">{maskedEmail}</span>
                    . Enter it below to finish signing in.
                  </p>
                </div>

                <form onSubmit={handleVerifyMfa} className="space-y-4">
                  <div>
                    <label
                      htmlFor="mfa-code"
                      className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                    >
                      6-Digit Code
                    </label>
                    <input
                      id="mfa-code"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      autoFocus
                      value={mfaCode}
                      onChange={(e) =>
                        setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3.5 text-center font-mono text-2xl tracking-[0.45em] text-bone focus:outline-none focus:border-clementine"
                    />
                  </div>

                  {error && <p className="text-xs text-red-400">{error}</p>}
                  {mfaResent && (
                    <p className="text-xs text-emerald-400">
                      A new 6-digit code has been sent to your email.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || mfaCode.length !== 6}
                    className="w-full py-3.5 rounded-md bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {loading ? "Verifying..." : "Verify & Sign In"}
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-bone/10 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={handleResendMfa}
                    className="text-clementine hover:underline cursor-pointer"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMfaStep(false);
                      setError("");
                      setMfaCode("");
                    }}
                    className="text-bone-muted hover:text-bone cursor-pointer"
                  >
                    Use a different account
                  </button>
                </div>
              </>
            ) : (
            <>
              <div className="mb-7">
                <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
                  Aduragbemeee · Team Portal
                </p>
                <h2 className="mt-2 font-editorial text-3xl text-bone">
                  Welcome Back
                </h2>
                <p className="mt-1.5 text-xs text-bone-muted">
                  Sign in with your team account to continue.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@aduragbemeesings.com"
                    className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-md bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot((prev) => !prev);
                    setForgotError("");
                    setForgotMessage("");
                    if (!forgotEmail && email) setForgotEmail(email);
                  }}
                  className="text-xs text-bone-muted hover:text-clementine transition cursor-pointer"
                >
                  {showForgot ? "Hide password reset" : "Forgot password?"}
                </button>

                {showForgot && (
                  <form
                    onSubmit={handleForgotPassword}
                    className="mt-3 rounded-lg border border-bone/12 bg-ink-deep/70 p-4 space-y-3"
                  >
                    <p className="text-xs text-bone-muted leading-relaxed">
                      Enter your team email and we&apos;ll send a 1-hour reset
                      link.
                    </p>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@aduragbemeesings.com"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                    {forgotError && (
                      <p className="text-xs text-red-400">{forgotError}</p>
                    )}
                    {forgotMessage && (
                      <p className="text-xs text-emerald-400">
                        {forgotMessage}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full py-2.5 rounded-md border border-clementine/40 text-clementine text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-clementine/10 transition cursor-pointer disabled:opacity-50"
                    >
                      {forgotLoading ? "Sending Link..." : "Send Reset Link"}
                    </button>
                  </form>
                )}
              </div>

              <p className="mt-6 text-[11px] text-bone-muted leading-relaxed border-t border-bone/10 pt-4">
                Need a new team account? Switch to{" "}
                <button
                  type="button"
                  onClick={() => setMode("request")}
                  className="text-clementine hover:underline cursor-pointer"
                >
                  Request Account
                </button>{" "}
                above, or ask your portal administrator to add you under Team
                &amp; Access.
              </p>
            </>
            )
          ) : (
            <>
              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
                  New Team Member
                </p>
                <h2 className="mt-2 font-editorial text-3xl text-bone">
                  Request Access
                </h2>
                <p className="mt-1.5 text-xs text-bone-muted leading-relaxed">
                  For your security, new accounts are reviewed and activated by
                  your portal administrator. Submit your details below to get
                  started.
                </p>
              </div>

              {reqSuccess ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs uppercase tracking-[0.18em] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Request Sent
                  </div>
                  <p className="text-xs text-bone/90 leading-relaxed">
                    {reqSuccess}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReqSuccess("");
                      setMode("signin");
                    }}
                    className="text-xs text-clementine hover:underline cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequestAccess} className="space-y-4">
                  <div>
                    <label
                      htmlFor="req-name"
                      className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-email"
                      className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="req-email"
                      type="email"
                      required
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      placeholder="you@aduragbemeesings.com"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-role"
                      className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                    >
                      Team Role
                    </label>
                    <select
                      id="req-role"
                      value={reqRole}
                      onChange={(e) =>
                        setReqRole(
                          e.target.value as "ARTIST_MANAGER" | "AGENCY_ADMIN"
                        )
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    >
                      <option value="ARTIST_MANAGER">
                        Aduragbemeee Artist Team
                      </option>
                      <option value="AGENCY_ADMIN">
                        0906 Technologies Support
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="req-note"
                      className="block text-[11px] uppercase tracking-[0.2em] text-bone-muted mb-1.5"
                    >
                      Note (Optional)
                    </label>
                    <textarea
                      id="req-note"
                      rows={2}
                      value={reqNote}
                      onChange={(e) => setReqNote(e.target.value)}
                      placeholder="e.g. Managing bookings & store orders"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine resize-none"
                    />
                  </div>

                  {reqError && (
                    <p className="text-xs text-red-400">{reqError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={reqLoading}
                    className="w-full py-3.5 rounded-md bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {reqLoading ? "Sending Request..." : "Request Account"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
