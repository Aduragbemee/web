"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Wordmark } from "@/components/ui/Wordmark";

export function SitePreloader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("ags_preloader_seen")) return;

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem("ags_preloader_seen", "1");
      } catch {
        // ignore
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-100 bg-ink flex flex-col items-center justify-center px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-6"
          >
            <Wordmark variant="lemon-on-ink" size="lg" />

            {/* Unhurried Clementine-to-Yellow Progress Bar */}
            <div className="w-52 h-0.5 bg-bone/12 overflow-hidden rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-linear-to-r from-clementine via-glow to-lemon origin-left"
              />
            </div>

            <p className="text-[10px] uppercase tracking-[0.36em] text-bone-muted">
              Minister Aduragbemi Adekoya
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
