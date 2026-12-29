"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";

export function LaunchNotification() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("ags_launch_dismissed")) return;

    const timer = setTimeout(() => setVisible(true), 2200);
    return () => clearTimeout(timer);
  }, [pathname]);

  function dismiss() {
    setVisible(false);
    try {
      sessionStorage.setItem("ags_launch_dismissed", "1");
    } catch {
      // ignore
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 right-6 z-40 w-[calc(100vw-3rem)] max-w-sm glass-panel p-4 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
        >
          <button
            onClick={dismiss}
            aria-label="Dismiss notification"
            className="absolute top-3 right-3 text-bone-muted hover:text-bone transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 pr-5">
            <img
              src="/images/album-1.jpg"
              alt="Crown of Mercy"
              className="w-16 h-16 object-cover border border-bone/12 shrink-0"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-clementine">
                <span className="w-1.5 h-1.5 rounded-full bg-clementine animate-pulse" />
                New Release
              </div>
              <p className="mt-1 font-editorial text-xl text-bone truncate">
                Crown of Mercy (Live)
              </p>
              <div className="mt-2 flex items-center gap-4 text-[11px] uppercase tracking-[0.18em]">
                <Link
                  href="/listening-party"
                  onClick={dismiss}
                  className="inline-flex items-center gap-1 text-lemon hover:text-glow transition"
                >
                  Listening Room
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
                <Link
                  href="/music"
                  onClick={dismiss}
                  className="text-bone-muted hover:text-bone transition"
                >
                  Stream
                </Link>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
