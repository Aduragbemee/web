"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Mail } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Wordmark } from "@/components/ui/Wordmark";
import { CommunicationModal } from "@/components/ui/CommunicationModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface NavbarProps {
  artistName: string;
}

const navLinks = [
  { href: "/music", label: "Music" },
  { href: "/videos", label: "Visuals" },
  { href: "/events", label: "Gatherings" },
  { href: "/ministry", label: "Ministry" },
  { href: "/store", label: "Store" },
  { href: "/about", label: "About" },
];

export function Navbar({ artistName: _artistName }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
        {/* Subtle Scroll Progress Hairline */}
        <motion.div
          style={{ scaleX }}
          className="h-0.5 w-full bg-linear-to-r from-clementine via-glow to-lemon origin-left"
        />

        <div
          className={`transition-all duration-700 ease-out px-4 sm:px-8 ${
            scrolled ? "pt-3" : "pt-0"
          }`}
        >
          <nav
            className={`pointer-events-auto mx-auto transition-all duration-700 ease-out ${
              scrolled
                ? "max-w-6xl rounded-xl bg-ink/90 backdrop-blur-xl border border-bone/12 shadow-md px-5 sm:px-7 py-3"
                : "max-w-7xl rounded-none bg-transparent border-b border-bone/8 px-2 sm:px-4 py-5"
            }`}
          >
            <div className="flex items-center justify-between">
              <Link href="/" aria-label="Aduragbemeee Home" className="py-0.5">
                <Wordmark variant="lemon-on-ink" size="sm" />
              </Link>

              <div className="hidden lg:flex items-center gap-9">
                {navLinks.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`relative text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 py-1 ${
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

              <div className="hidden lg:flex items-center gap-2.5">
                <ThemeToggle />
                <button
                  onClick={() => setModalOpen(true)}
                  aria-label="Connect with Ministry"
                  className="w-10 h-10 rounded-full border border-bone/18 flex items-center justify-center text-bone/80 hover:border-lemon hover:text-lemon transition cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                </button>
                <Link
                  href="/bookings"
                  className="rounded-md bg-clementine text-ink px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-glow transition-colors duration-300"
                >
                  Invite Ministry
                </Link>
              </div>

              <div className="flex lg:hidden items-center gap-2">
                <ThemeToggle />
                <button
                  onClick={() => setMobileOpen((v) => !v)}
                  aria-label="Toggle menu"
                  className="text-bone p-2"
                >
                  {mobileOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto lg:hidden mt-2 mx-4 rounded-xl bg-ink/96 backdrop-blur-xl border border-bone/12 px-6 py-8 flex flex-col gap-5 shadow-lg"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-editorial italic text-3xl text-bone hover:text-clementine transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-bone/10 flex flex-col gap-3">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setModalOpen(true);
                  }}
                  className="text-center rounded-full py-3 text-xs uppercase tracking-[0.22em] border border-bone/20 text-bone"
                >
                  Connect / Newsletter
                </button>
                <Link
                  href="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className="text-center rounded-full py-3.5 text-xs uppercase tracking-[0.22em] font-semibold bg-clementine text-ink"
                >
                  Invite Ministry
                </Link>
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
