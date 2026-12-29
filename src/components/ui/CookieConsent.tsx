"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, SlidersHorizontal } from "lucide-react";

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
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 z-50 sm:w-full sm:max-w-md rounded-lg glass-panel p-5 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <Cookie className="w-4 h-4 text-glow shrink-0 mt-1" />
            <div className="flex-1">
              <p className="text-[11px] uppercase tracking-[0.22em] text-lemon font-medium">
                Cookie Preferences
              </p>
              <p className="mt-1.5 text-xs text-bone/75 leading-relaxed">
                We use essential cookies to keep this platform secure and
                functional. Read our{" "}
                <Link
                  href="/cookies"
                  className="text-lemon underline underline-offset-2"
                >
                  Cookie Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-lemon underline underline-offset-2"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              {showPrefs && (
                <div className="mt-4 pt-3 border-t border-bone/10 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-bone-muted">
                    <span>Essential Security Cookies</span>
                    <span className="text-[10px] uppercase tracking-wider text-lemon">
                      Always On
                    </span>
                  </div>
                  <label className="flex items-center justify-between text-bone cursor-pointer">
                    <span>Experience &amp; Analytics</span>
                    <input
                      type="checkbox"
                      checked={analytics}
                      onChange={(e) => setAnalytics(e.target.checked)}
                      className="accent-clementine"
                    />
                  </label>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    saveChoice({ essential: true, analytics: true })
                  }
                  className="rounded-md bg-clementine text-ink px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-glow transition cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  onClick={() =>
                    saveChoice({ essential: true, analytics: false })
                  }
                  className="rounded-md border border-bone/20 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-bone hover:border-lemon hover:text-lemon transition cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  onClick={() =>
                    showPrefs
                      ? saveChoice({ essential: true, analytics })
                      : setShowPrefs(true)
                  }
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-bone-muted hover:text-bone px-2 py-2 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  {showPrefs ? "Save" : "Customize"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
