"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { Wordmark } from "@/components/ui/Wordmark";

export function LaunchNotification() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("ags_welcome_dismissed")) return;

    // Wait until right after the 1.5s preloader finishes
    const timer = setTimeout(() => setVisible(true), 2100);
    return () => clearTimeout(timer);
  }, [pathname]);

  function dismiss() {
    setVisible(false);
    try {
      sessionStorage.setItem("ags_welcome_dismissed", "1");
    } catch {
      // ignore
    }
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("done");
        setTimeout(() => dismiss(), 1800);
      } else {
        setErrorMsg(data.error || "Please enter a valid email address.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Unable to subscribe right now. Please try again.");
      setStatus("error");
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          className="fixed inset-0 z-50 bg-ink-deep/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          {/* Top-right floating Close button */}
          <button
            onClick={dismiss}
            aria-label="Close welcome modal"
            className="fixed top-5 right-5 sm:top-8 sm:right-8 w-10 h-10 rounded-md bg-ink text-bone border border-bone/20 flex items-center justify-center hover:bg-clementine hover:text-ink hover:border-clementine transition cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Split-Screen Editorial Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 bg-bone text-ink shadow-xl border border-bone/15"
          >
            {/* Left: Full-Bleed Editorial Artist Portrait */}
            <div className="relative min-h-60 sm:min-h-80 md:min-h-115 bg-ink overflow-hidden">
              <motion.img
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                src="/images/artist-portrait.jpg"
                alt="Minister Aduragbemi Adekoya"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink/50 via-transparent to-transparent" />
            </div>

            {/* Right: Clean Editorial Invitation & Inline Signup */}
            <div className="p-7 sm:p-10 md:p-12 flex flex-col justify-center text-center bg-ink text-bone">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
              >
                <p className="text-[10px] uppercase tracking-[0.32em] text-clementine font-medium mb-3">
                  Minister Aduragbemi Adekoya
                </p>

                <div className="flex justify-center mb-4">
                  <Wordmark variant="lemon-on-ink" size="md" />
                </div>

                <p className="text-xs sm:text-sm text-bone-muted leading-relaxed max-w-xs mx-auto">
                  Join the Inner Circle for quiet updates on new worship
                  releases, live gatherings, and devotionals.
                </p>

                {status === "done" ? (
                  <div className="mt-8 py-5 px-4 rounded-md bg-ink-surface border border-bone/12">
                    <CheckCircle2 className="w-8 h-8 text-glow mx-auto mb-2" />
                    <p className="font-editorial text-2xl text-bone">
                      Welcome to the Inner Circle
                    </p>
                  </div>
                ) : (
                  <form
                    noValidate
                    onSubmit={handleSubscribe}
                    className="mt-7 space-y-3"
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3.5 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine text-center"
                    />
                    {errorMsg && (
                      <p className="text-xs text-clementine">{errorMsg}</p>
                    )}
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full rounded-md bg-clementine text-ink py-3.5 text-xs uppercase tracking-[0.24em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                    >
                      {status === "loading" ? "Subscribing..." : "Sign Up"}
                    </button>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="w-full rounded-md bg-ink-deep border border-bone/15 text-bone/80 py-3.5 text-xs uppercase tracking-[0.24em] hover:border-bone/40 hover:text-bone transition cursor-pointer"
                    >
                      No Thanks
                    </button>
                  </form>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
