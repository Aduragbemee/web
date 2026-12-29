"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Mail, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Wordmark } from "@/components/ui/Wordmark";
import { CommunicationModal } from "@/components/ui/CommunicationModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface NavbarProps {
  artistName: string;
}

const navLinks = [
  { href: "/music", label: "Music" },
  { href: "/videos", label: "Videos" },
  { href: "/events", label: "Gatherings" },
  { href: "/ministry", label: "Ministry" },
  { href: "/store", label: "Store" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ artistName: _artistName }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
        {/* Scroll Progress Hairline */}
        <motion.div
          style={{ scaleX }}
          className="h-0.5 w-full bg-linear-to-r from-clementine via-glow to-lemon origin-left"
        />

        <div
          className={`transition-all duration-500 ease-out px-4 sm:px-8 ${
            scrolled ? "pt-3" : "pt-0"
          }`}
        >
          <nav
            className={`pointer-events-auto mx-auto transition-all duration-500 ease-out ${
              scrolled
                ? "max-w-5xl rounded-xl bg-ink/92 backdrop-blur-xl border border-bone/12 shadow-md px-5 sm:px-7 py-3"
                : "max-w-7xl rounded-none bg-transparent border-b border-bone/8 px-2 sm:px-4 py-5"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              {/* Brand Wordmark */}
              <Link href="/" aria-label="Aduragbemeee Home" className="py-0.5 shrink-0">
                <Wordmark variant="lemon-on-ink" size="sm" />
              </Link>

              {/* Desktop Full Nav — Visible ONLY at top (!scrolled) on xl+ */}
              {!scrolled && (
                <div className="hidden xl:flex items-center gap-8">
                  {navLinks.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`relative text-[11px] uppercase tracking-[0.22em] transition-colors duration-300 py-1 ${
                          active
                            ? "text-lemon font-medium"
                            : "text-bone/65 hover:text-bone"
                        }`}
                      >
                        {link.label}
                        {active && (
                          <motion.span
                            layoutId="nav-active-line"
                            className="absolute left-0 right-0 -bottom-0.5 h-px bg-clementine"
                          />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Right Controls — Clean, Uncrowded */}
              <div className="flex items-center gap-2.5">
                <ThemeToggle />

                {!scrolled && (
                  <button
                    onClick={() => setModalOpen(true)}
                    aria-label="Connect with Ministry"
                    className="hidden sm:flex w-10 h-10 rounded-full border border-bone/18 items-center justify-center text-bone/80 hover:border-lemon hover:text-lemon transition cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                  </button>
                )}

                <Link
                  href="/bookings"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-clementine text-ink px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-glow transition-colors duration-300 whitespace-nowrap"
                >
                  Invite Ministry
                </Link>

                {/* Structured Hamburger Button — Always visible on < xl, and on xl+ once scrolled */}
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Toggle navigation menu"
                  className={`inline-flex items-center gap-2 rounded-md border border-bone/18 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-bone hover:border-lemon hover:text-lemon transition cursor-pointer ${
                    scrolled ? "flex" : "flex xl:hidden"
                  }`}
                >
                  {menuOpen ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <Menu className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {menuOpen ? "Close" : "Menu"}
                  </span>
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Structured Editorial Navigation Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto mt-3 mx-auto max-w-5xl px-4 sm:px-8"
            >
              <div className="rounded-xl bg-ink/96 backdrop-blur-2xl border border-bone/12 p-6 sm:p-8 shadow-lg">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {navLinks.map((link, idx) => {
                    const active = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
                          active
                            ? "bg-ink-surface border-clementine/50 text-lemon"
                            : "border-bone/8 text-bone hover:border-bone/25 hover:bg-ink-surface/50"
                        }`}
                      >
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-[10px] text-bone-muted">
                            0{idx + 1}
                          </span>
                          <span className="font-editorial text-2xl">
                            {link.label}
                          </span>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-bone-muted" />
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5 border-t border-bone/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 px-5 py-3 text-xs uppercase tracking-[0.2em] text-bone hover:border-lemon hover:text-lemon transition cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Connect / Inner Circle
                  </button>
                  <Link
                    href="/bookings"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-clementine text-ink px-6 py-3 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition"
                  >
                    Invite Ministry
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CommunicationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
