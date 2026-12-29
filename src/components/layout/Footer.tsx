"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Wordmark } from "@/components/ui/Wordmark";
import {
  SpotifyIcon,
  AppleMusicIcon,
  YouTubeIcon,
  AudiomackIcon,
} from "@/components/ui/PlatformIcons";

interface FooterProps {
  artistName: string;
  bookingEmail: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
}

export function Footer({
  bookingEmail,
  spotifyUrl,
  appleMusicUrl,
  youtubeUrl,
}: FooterProps) {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  if (pathname?.startsWith("/admin")) return null;

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer className="bg-ink-deep border-t border-bone/10 pt-16 sm:pt-24 pb-28 sm:pb-16 px-5 sm:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Top Editorial Band: Wordmark + Minimal Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-bone/10 items-end">
          <div className="lg:col-span-6">
            <p className="text-[10px] uppercase tracking-[0.32em] text-bone-muted mb-4">
              Minister Aduragbemi Adekoya
            </p>
            <Wordmark variant="lemon-on-ink" size="lg" />
            <p className="mt-5 text-sm text-bone/70 max-w-md leading-relaxed">
              Leading worship that creates an atmosphere for intimacy with God.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pl-12">
            <p className="text-[10px] uppercase tracking-[0.28em] text-clementine mb-3">
              Inner Circle
            </p>
            <p className="font-editorial text-2xl text-bone mb-5">
              Receive quiet updates on new worship releases and gatherings.
            </p>
            {status === "done" ? (
              <div className="inline-flex items-center gap-2 text-sm text-lemon py-3">
                <CheckCircle2 className="w-4 h-4 text-glow" />
                You are subscribed to the Inner Circle.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center border-b border-bone/25 focus-within:border-clementine transition-colors pb-2"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-transparent text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none py-2"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  aria-label="Subscribe"
                  className="ml-3 w-10 h-10 rounded-full bg-clementine text-ink flex items-center justify-center hover:bg-glow transition cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Middle Navigation & Streaming Icons */}
        <div className="py-14 grid grid-cols-2 sm:grid-cols-4 gap-10 border-b border-bone/10">
          <div>
            <h3 className="text-[10px] uppercase tracking-[0.26em] text-bone-muted mb-5">
              Music
            </h3>
            <ul className="space-y-3 text-sm text-bone/75">
              <li>
                <Link href="/music" className="hover:text-lemon transition">
                  Discography
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-lemon transition">
                  Live Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/listening-party"
                  className="hover:text-lemon transition"
                >
                  Listening Room
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] uppercase tracking-[0.26em] text-bone-muted mb-5">
              Ministry
            </h3>
            <ul className="space-y-3 text-sm text-bone/75">
              <li>
                <Link href="/events" className="hover:text-lemon transition">
                  Gatherings
                </Link>
              </li>
              <li>
                <Link href="/ministry" className="hover:text-lemon transition">
                  Devotionals &amp; Prayer
                </Link>
              </li>
              <li>
                <Link href="/store" className="hover:text-lemon transition">
                  Store &amp; Editions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] uppercase tracking-[0.26em] text-bone-muted mb-5">
              Management
            </h3>
            <ul className="space-y-3 text-sm text-bone/75">
              <li>
                <Link href="/about" className="hover:text-lemon transition">
                  Biography &amp; EPK
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-lemon transition">
                  Contact &amp; Press
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-lemon transition">
                  Invite Ministry
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${bookingEmail}`}
                  className="hover:text-lemon transition break-all"
                >
                  {bookingEmail}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] uppercase tracking-[0.26em] text-bone-muted mb-5">
              Listen
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {[
                { name: "Spotify", href: spotifyUrl, Icon: SpotifyIcon },
                {
                  name: "Apple Music",
                  href: appleMusicUrl,
                  Icon: AppleMusicIcon,
                },
                { name: "YouTube", href: youtubeUrl, Icon: YouTubeIcon },
                {
                  name: "Audiomack",
                  href: "https://audiomack.com",
                  Icon: AudiomackIcon,
                },
              ].map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  title={name}
                  className="w-10 h-10 rounded-full border border-bone/15 flex items-center justify-center text-bone/80 hover:border-lemon hover:text-lemon transition"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar — Clean, Compliant, No Exposed Admin Link */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-bone-muted">
          <p>
            © {new Date().getFullYear()} Aduragbemeee · Minister Aduragbemi
            Adekoya. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-lemon transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-lemon transition">
              Terms of Service
            </Link>
            <Link href="/cookies" className="hover:text-lemon transition">
              Cookie Policy
            </Link>
            <span>
              Engineered by{" "}
              <span className="text-bone/85">0906 Technologies</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
