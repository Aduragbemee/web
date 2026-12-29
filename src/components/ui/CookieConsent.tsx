"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function CookieConsent() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("ags_cookie_consent");
    if (!saved) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  function saveChoice(choice: { essential: true; analytics: boolean }) {
    try {
      localStorage.setItem(
        "ags_cookie_consent",
        JSON.stringify({ ...choice, timestamp: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-ink-deep/96 backdrop-blur-xl border-t border-bone/15 px-5 sm:px-10 py-4"
        >
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] uppercase tracking-[0.24em] text-bone font-semibold">
                  This Website Uses Cookies
                </p>
                <button
                  onClick={() =>
                    saveChoice({ essential: true, analytics: false })
                  }
                  aria-label="Close cookie bar"
                  className="lg:hidden p-1 text-bone-muted hover:text-bone transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-bone-muted leading-relaxed">
                We use essential cookies to keep this platform secure and
                functional. Read our{" "}
                <Link
                  href="/privacy"
                  className="text-clementine underline underline-offset-2"
                >
                  Privacy
                </Link>{" "}
                and{" "}
                <Link
                  href="/cookies"
                  className="text-clementine underline underline-offset-2"
                >
                  Cookie Policy
                </Link>
                .
              </p>

              {showPrefs && (
                <div className="mt-3 pt-3 border-t border-bone/10 flex flex-wrap items-center gap-6 text-xs">
                  <span className="text-bone-muted">
                    Essential Cookies: <strong className="text-bone">Always On</strong>
                  </span>
                  <label className="inline-flex items-center gap-2 text-bone cursor-pointer">
                    <input
                      type="checkbox"
                      checked={analytics}
                      onChange={(e) => setAnalytics(e.target.checked)}
                      className="accent-clementine"
                    />
                    Experience &amp; Analytics
                  </label>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                onClick={() =>
                  saveChoice({ essential: true, analytics: true })
                }
                className="col-span-2 sm:col-span-1 sm:order-3 rounded-md bg-clementine text-ink px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-glow transition cursor-pointer text-center"
              >
                Accept All Cookies
              </button>
              <button
                onClick={() =>
                  saveChoice({ essential: true, analytics: false })
                }
                className="sm:order-2 rounded-md bg-ink-surface border border-bone/15 px-3 sm:px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-bone hover:border-bone/40 transition cursor-pointer text-center"
              >
                Essential Only
              </button>
              <button
                onClick={() =>
                  showPrefs
                    ? saveChoice({ essential: true, analytics })
                    : setShowPrefs(true)
                }
                className="sm:order-1 rounded-md border border-bone/25 px-3 sm:px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-bone hover:border-lemon hover:text-lemon transition cursor-pointer text-center"
              >
                {showPrefs ? "Save Settings" : "Cookie Settings"}
              </button>
              <button
                onClick={() =>
                  saveChoice({ essential: true, analytics: false })
                }
                aria-label="Close cookie bar"
                className="hidden lg:inline-flex sm:order-4 p-1.5 text-bone-muted hover:text-bone transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
