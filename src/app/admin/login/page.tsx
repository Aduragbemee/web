"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  HeartHandshake,
  Clock,
  UserPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AdminFooter } from "@/components/admin/AdminFooter";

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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mfaStep, setMfaStep] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaResent, setMfaResent] = useState(false);

  // Forgot password state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");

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
    setForgotMessage("");
    try {
      const res = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      setForgotMessage(
        data.message ||
          "If an account exists for that email, a password reset link has been sent."
      );
      setForgotEmail("");
    } catch {
      setForgotMessage("Connection issue. Please try again.");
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
            "Your request has been sent to your portal administrator."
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

  const activeViewKey =
    mode === "request" ? "request" : mfaStep ? "mfa" : "signin";

  return (
    <div className="min-h-svh flex flex-col bg-ink-deep text-bone relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(242,107,15,0.08),transparent_55%)]"
      />

      {/* Enterprise Top Header (Visible on Mobile & Desktop) */}
      <header className="relative z-20 w-full border-b border-bone/10 bg-ink-surface/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-lg bg-[#061C1C] border border-clementine/35 flex items-center justify-center font-editorial text-lg text-[#F6EE8F]">
              A
            </span>
            <div className="leading-none">
              <span className="font-editorial text-xl text-bone block">
                Aduragbemeee
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-bone-muted">
                Management Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-bone-muted hover:text-bone transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Responsive Split Workspace */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Showcase (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between bg-[#061C1C] text-[#F3EEE3] p-12 xl:p-14 border-r border-[#F3EEE3]/10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-clementine font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              MANAGEMENT PORTAL
            </p>
            <h1 className="mt-6 font-editorial text-5xl tracking-tight text-[#F3EEE3] leading-tight">
              One Calm Space for Ministry &amp; Music.
            </h1>
            <p className="mt-4 max-w-md text-sm text-[#9CB0AF] leading-relaxed">
              Manage releases, ministry bookings, store orders, audience
              campaigns, and live support from a single unified workspace.
            </p>
          </motion.div>

          <div className="space-y-5 border-t border-[#F3EEE3]/12 pt-8">
            {HIGHLIGHTS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 + i * 0.08 }}
                  className="flex items-start gap-3.5"
                >
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-clementine/12 border border-clementine/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-clementine" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#F3EEE3]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9CB0AF] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </aside>

        {/* Right Form Canvas (Mobile & Desktop) */}
        <main className="lg:col-span-7 xl:col-span-7 flex items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full max-w-md rounded-2xl bg-ink-surface border border-bone/12 shadow-[0_12px_40px_-16px_rgba(6,28,28,0.28)] overflow-hidden"
          >
            {/* Subtle 3px Brand Accent Line */}
            <div className="h-0.75 w-full bg-linear-to-r from-[#061C1C] via-clementine to-[#E6B422]" />

            <div className="p-6 sm:p-9">
              {/* Mode Switcher */}
              {!mfaStep && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-ink-deep border border-bone/10 mb-7">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setError("");
                    }}
                    className={`py-2 text-xs font-medium rounded-md transition cursor-pointer ${
                      mode === "signin"
                        ? "bg-clementine text-ink font-semibold shadow-xs"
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
                    className={`py-2 text-xs font-medium rounded-md transition cursor-pointer ${
                      mode === "request"
                        ? "bg-clementine text-ink font-semibold shadow-xs"
                        : "text-bone-muted hover:text-bone"
                    }`}
                  >
                    Request Account
                  </button>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeViewKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {mode === "signin" ? (
                    mfaStep ? (
                      <>
                        <div className="mb-6">
                          <p className="text-[10px] uppercase tracking-[0.24em] text-clementine font-semibold">
                            2-Step Verification
                          </p>
                          <h2 className="mt-1.5 font-editorial text-3xl text-bone">
                            Enter Verification Code
                          </h2>
                          <p className="mt-1.5 text-xs text-bone-muted leading-relaxed">
                            We sent a 6-digit code to{" "}
                            <span className="text-bone font-medium">
                              {maskedEmail}
                            </span>
                            .
                          </p>
                        </div>

                        <form onSubmit={handleVerifyMfa} className="space-y-4">
                          <div>
                            <label
                              htmlFor="mfa-code"
                              className="block text-xs font-medium text-bone-muted mb-1.5"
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
                                setMfaCode(
                                  e.target.value.replace(/\D/g, "").slice(0, 6)
                                )
                              }
                              placeholder="000000"
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-4 py-3.5 text-center font-mono text-2xl tracking-[0.45em] text-bone focus:outline-none focus:border-clementine"
                            />
                          </div>

                          {error && (
                            <p className="text-xs text-red-400">{error}</p>
                          )}
                          {mfaResent && (
                            <p className="text-xs text-emerald-500">
                              A new 6-digit code has been sent to your email.
                            </p>
                          )}

                          <button
                            type="submit"
                            disabled={loading || mfaCode.length !== 6}
                            className="w-full py-3 rounded-lg bg-clementine text-ink text-xs font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
                        <div className="mb-6">
                          <h2 className="font-editorial text-3xl text-bone">
                            Welcome Back
                          </h2>
                          <p className="mt-1 text-xs text-bone-muted">
                            Sign in with your team account to continue.
                          </p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">
                          <div>
                            <label
                              htmlFor="admin-email"
                              className="block text-xs font-medium text-bone-muted mb-1.5"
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
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                            />
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label
                                htmlFor="admin-password"
                                className="text-xs font-medium text-bone-muted"
                              >
                                Password
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setForgotOpen((v) => !v);
                                  setForgotMessage("");
                                }}
                                className="text-[11px] text-clementine hover:underline cursor-pointer"
                              >
                                Forgot password?
                              </button>
                            </div>
                            <div className="relative">
                              <input
                                id="admin-password"
                                type={showPassword ? "text" : "password"}
                                required
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-lg bg-ink-deep border border-bone/15 pl-3.5 pr-10 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={
                                  showPassword ? "Hide password" : "Show password"
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-bone-muted hover:text-bone cursor-pointer"
                              >
                                {showPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {error && (
                            <p className="text-xs text-red-400">{error}</p>
                          )}

                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-lg bg-clementine text-ink text-xs font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            {loading ? "Signing In..." : "Sign In"}
                          </button>
                        </form>

                        {forgotOpen && (
                          <form
                            onSubmit={handleForgotPassword}
                            className="mt-4 rounded-lg border border-bone/12 bg-ink-deep p-4 space-y-3"
                          >
                            <p className="text-xs font-medium text-bone">
                              Reset your password
                            </p>
                            <input
                              type="email"
                              required
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              placeholder="Enter your account email"
                              className="w-full rounded-md bg-ink-surface border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
                            />
                            <button
                              type="submit"
                              disabled={forgotLoading}
                              className="w-full py-2 rounded-md bg-bone/10 text-bone text-xs font-medium hover:bg-bone/20 transition cursor-pointer disabled:opacity-50"
                            >
                              {forgotLoading ? "Sending..." : "Send Reset Link"}
                            </button>
                            {forgotMessage && (
                              <p className="text-[11px] text-emerald-500">
                                {forgotMessage}
                              </p>
                            )}
                          </form>
                        )}
                      </>
                    )
                  ) : (
                    <>
                      <div className="mb-6">
                        <h2 className="font-editorial text-3xl text-bone">
                          Request Access
                        </h2>
                        <p className="mt-1 text-xs text-bone-muted leading-relaxed">
                          New accounts are reviewed and activated by your portal
                          administrator.
                        </p>
                      </div>

                      {reqSuccess ? (
                        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
                          <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold">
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
                        <form
                          onSubmit={handleRequestAccess}
                          className="space-y-4"
                        >
                          <div>
                            <label
                              htmlFor="req-name"
                              className="block text-xs font-medium text-bone-muted mb-1.5"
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
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="req-email"
                              className="block text-xs font-medium text-bone-muted mb-1.5"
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
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="req-role"
                              className="block text-xs font-medium text-bone-muted mb-1.5"
                            >
                              Team Role
                            </label>
                            <select
                              id="req-role"
                              value={reqRole}
                              onChange={(e) =>
                                setReqRole(
                                  e.target.value as
                                    | "ARTIST_MANAGER"
                                    | "AGENCY_ADMIN"
                                )
                              }
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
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
                              className="block text-xs font-medium text-bone-muted mb-1.5"
                            >
                              Note (Optional)
                            </label>
                            <textarea
                              id="req-note"
                              rows={2}
                              value={reqNote}
                              onChange={(e) => setReqNote(e.target.value)}
                              placeholder="e.g. Managing bookings & store orders"
                              className="w-full rounded-lg bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine resize-none"
                            />
                          </div>

                          {reqError && (
                            <p className="text-xs text-red-400">{reqError}</p>
                          )}

                          <button
                            type="submit"
                            disabled={reqLoading}
                            className="w-full py-3 rounded-lg bg-clementine text-ink text-xs font-semibold hover:bg-glow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {reqLoading ? "Sending Request..." : "Request Account"}
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </main>
      </div>

      {/* Enterprise Footer (Visible on Mobile & Desktop) */}
      <AdminFooter />
    </div>
  );
}
