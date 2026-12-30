"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export function AdminFooter() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="relative z-20 w-full border-t border-bone/10 bg-ink-surface/80 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-bone-muted">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-emerald-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            All Systems Operational
          </span>
          <span className="hidden sm:inline text-bone/20">·</span>
          <span>&copy; {new Date().getFullYear()} Aduragbemeee</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
          <Link href="/privacy" className="hover:text-bone transition">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-bone transition">
            Terms
          </Link>
          <Link href="/cookies" className="hover:text-bone transition">
            Cookies
          </Link>
          <Link href="/contact" className="hover:text-clementine transition">
            Support
          </Link>
          <span className="text-bone-muted/60">
            0906 Technologies
          </span>
        </div>
      </div>
    </motion.footer>
  );
}
