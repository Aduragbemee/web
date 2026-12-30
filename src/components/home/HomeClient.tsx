"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Play,
  Pause,
  MapPin,
  ArrowRight,
  X,
  User,
  BookOpen,
  Calendar,
  ShoppingBag,
  Heart,
} from "lucide-react";
import { useAudioPlayer, PlayerTrack } from "@/context/AudioPlayerContext";
import { FadeIn } from "@/components/ui";
import { Wordmark } from "@/components/ui/Wordmark";
import { PartnershipModal } from "@/components/ui/PartnershipModal";
import {
  SpotifyIcon,
  AppleMusicIcon,
  YouTubeIcon,
  AudiomackIcon,
} from "@/components/ui/PlatformIcons";

interface HomeProps {
  settings: {
    artistName: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaLabel: string;
    spotifyUrl: string;
    appleMusicUrl: string;
    youtubeUrl: string;
    audiomackUrl: string;
  };
  featuredRelease: {
    id: string;
    title: string;
    type: string;
    releaseYear: number;
    coverImage: string;
    description: string;
    scriptureRef: string | null;
    spotifyUrl: string | null;
    appleMusicUrl: string | null;
    tracks: {
      id: string;
      trackNumber: number;
      title: string;
      duration: string;
      audioUrl: string | null;
    }[];
  } | null;
  activeListeningParty: {
    id: string;
    title: string;
    status: string;
    scheduledAt: string;
  } | null;
  videos: {
    id: string;
    title: string;
    youtubeId: string;
    category: string;
    duration: string;
    venue: string | null;
    thumbnail: string | null;
  }[];
  events: {
    id: string;
    title: string;
    date: string;
    city: string;
    country: string;
    venue: string;
    status: string;
    ticketUrl: string | null;
  }[];
  products: {
    id: string;
    title: string;
    category: string;
    price: number;
    badge: string | null;
    image: string;
  }[];
}

export function HomeClient({
  settings,
  featuredRelease,
  activeListeningParty,
  videos,
  events,
  products,
}: HomeProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useAudioPlayer();
  const [sponsorModal, setSponsorModal] = useState<{
    open: boolean;
    tier: string;
    usd: number;
  }>({ open: false, tier: "Worship Patron", usd: 50 });
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [modalVideo, setModalVideo] = useState<HomeProps["videos"][0] | null>(
    null
  );

  // Scroll-linked parallax for the Hero section
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  const featuredQueue: PlayerTrack[] = featuredRelease
    ? featuredRelease.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        releaseTitle: featuredRelease.title,
        coverImage: featuredRelease.coverImage,
        duration: t.duration,
        audioUrl: t.audioUrl,
        spotifyUrl: featuredRelease.spotifyUrl,
      }))
    : [];

  const isFeaturedPlaying =
    isPlaying && featuredQueue.some((track) => track.id === currentTrack?.id);

  function handlePlayTrack(track: PlayerTrack) {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, featuredQueue);
    }
  }

  const activeTheaterVideo = videos[selectedVideoIdx] || videos[0];

  return (
    <div className="bg-ink text-bone overflow-x-hidden">
      {/* =====================================================================
          SECTION 1: PARALLAX SOLEMN EDITORIAL HERO ON INK (#061C1C)
          Calm · Deep · Intense · Solemn (Scroll-linked depth + Streaming Icons)
      ===================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-svh flex flex-col justify-center pt-28 pb-14 sm:pt-32 sm:pb-16 px-5 sm:px-10 overflow-hidden"
      >
        {/* Parallax Ambient Yellow Glow ("The room before the light") */}
        <motion.div
          style={{ y: glowY }}
          className="pointer-events-none absolute top-1/4 right-1/4 w-130 h-130 rounded-full bg-glow/10 blur-[150px]"
        />
        <motion.div
          style={{ y: portraitY }}
          className="pointer-events-none absolute -bottom-24 left-1/6 w-96 h-96 rounded-full bg-clementine/8 blur-[130px]"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
            {/* Left: Staggered Editorial Choreography */}
            <motion.div
              style={{ y: copyY, opacity: copyOpacity }}
              className="lg:col-span-7"
            >
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="text-[11px] uppercase tracking-[0.34em] text-bone-muted mb-7"
              >
                Minister Aduragbemi Adekoya
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1.0,
                  delay: 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="hidden lg:block mb-7"
              >
                <Wordmark variant="lemon-on-ink" size="lg" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.24 }}
                className="text-[11px] uppercase tracking-[0.28em] text-clementine mb-2"
              >
                Message
              </motion.p>

              {/* Masked Line Reveal for "Intimacy." */}
              <div className="overflow-hidden pb-2">
                <motion.h1
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 1.15,
                    delay: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-editorial italic font-normal text-5xl sm:text-7xl lg:text-[92px] tracking-[-0.02em] text-clementine leading-[0.98]"
                >
                  Intimacy.
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1.0,
                  delay: 0.42,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-5 text-base sm:text-xl text-bone/85 max-w-lg leading-relaxed font-light"
              >
                Aduragbemeee leads worship that creates an atmosphere for
                intimacy with God.
              </motion.p>

              {/* Mobile In-Story Portrait (Above Action Buttons) */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1.0,
                  delay: 0.48,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="lg:hidden mt-7"
              >
                <div className="relative aspect-4/5 rounded-lg overflow-hidden bg-ink-deep shadow-md border border-bone/10">
                  <img
                    src="/images/artist-portrait.jpg"
                    alt="Minister Aduragbemi Adekoya"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-ink/45 via-transparent to-transparent" />
                </div>
              </motion.div>

              {/* User-Centric Primary Actions — Balanced Mobile Grid + Desktop Row */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1.0,
                  delay: 0.54,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-9 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4"
              >
                {featuredQueue[0] ? (
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handlePlayTrack(featuredQueue[0])}
                    className="group relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-md bg-clementine text-ink px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition-colors duration-300 cursor-pointer"
                  >
                    {/* Subtle Diagonal Light Sheen on Hover */}
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-lemon/45 to-transparent" />

                    <span className="relative z-10 w-6 h-6 rounded-full bg-ink/15 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                      {currentTrack?.id === featuredQueue[0].id && isPlaying ? (
                        <Pause className="w-3 h-3 fill-current" />
                      ) : (
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      )}
                    </span>

                    <span className="relative z-10">
                      {currentTrack?.id === featuredQueue[0].id && isPlaying
                        ? "Pause Worship"
                        : "Listen Now"}
                    </span>

                    {/* Live Animated Soundwave Bars */}
                    <span className="relative z-10 flex items-end gap-0.5 h-3 ml-0.5">
                      <span className="w-0.5 h-full bg-ink/80 animate-eq-1 origin-bottom" />
                      <span className="w-0.5 h-full bg-ink/80 animate-eq-2 origin-bottom" />
                      <span className="w-0.5 h-full bg-ink/80 animate-eq-3 origin-bottom" />
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full sm:w-auto"
                  >
                    <Link
                      href="/music"
                      className="group relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-md bg-clementine text-ink px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition-colors duration-300"
                    >
                      <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-lemon/45 to-transparent" />
                      <span className="relative z-10 w-6 h-6 rounded-full bg-ink/15 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </span>
                      <span className="relative z-10">Listen Now</span>
                      <span className="relative z-10 flex items-end gap-0.5 h-3 ml-0.5">
                        <span className="w-0.5 h-full bg-ink/80 animate-eq-1 origin-bottom" />
                        <span className="w-0.5 h-full bg-ink/80 animate-eq-2 origin-bottom" />
                        <span className="w-0.5 h-full bg-ink/80 animate-eq-3 origin-bottom" />
                      </span>
                    </Link>
                  </motion.div>
                )}

                <Link
                  href="/bookings"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 px-7 py-3.5 text-xs uppercase tracking-[0.2em] text-bone hover:border-lemon hover:text-lemon transition-colors duration-300 whitespace-nowrap"
                >
                  Invite Ministry
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </motion.div>

              {/* Official Streaming Platform Icons Bar */}
              <div className="mt-12 pt-6 border-t border-bone/10 flex flex-wrap items-center gap-3">
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.62 }}
                  className="text-[10px] uppercase tracking-[0.26em] text-bone-muted mr-2"
                >
                  Stream On
                </motion.span>
                {[
                  {
                    name: "Spotify",
                    href: settings.spotifyUrl,
                    Icon: SpotifyIcon,
                  },
                  {
                    name: "Apple Music",
                    href: settings.appleMusicUrl,
                    Icon: AppleMusicIcon,
                  },
                  {
                    name: "YouTube",
                    href: settings.youtubeUrl,
                    Icon: YouTubeIcon,
                  },
                  {
                    name: "Audiomack",
                    href: settings.audiomackUrl,
                    Icon: AudiomackIcon,
                  },
                ].map(({ name, href, Icon }, idx) => (
                  <motion.a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.68 + idx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -3, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    aria-label={name}
                    title={name}
                    className="group relative overflow-hidden inline-flex items-center gap-2 rounded-md bg-ink-surface/90 border border-bone/12 px-4 py-2 text-[11px] text-bone/85 hover:border-clementine/60 hover:text-lemon transition-colors duration-300"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-lemon/15 to-transparent" />
                    <Icon className="relative z-10 w-4 h-4 text-lemon/80 group-hover:text-clementine group-hover:scale-110 transition-all duration-300" />
                    <span className="relative z-10 hidden sm:inline">
                      {name}
                    </span>
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Right: Desktop Parallax Portrait (Unobstructed) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1.25,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ y: portraitY }}
              className="hidden lg:block lg:col-span-5"
            >
              <div className="relative aspect-4/5 sm:aspect-3/4 rounded-lg overflow-hidden bg-ink-deep shadow-md border border-bone/10">
                <motion.img
                  style={{ scale: portraitScale }}
                  src="/images/artist-portrait.jpg"
                  alt="Minister Aduragbemi Adekoya"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-linear-to-t from-ink/45 via-transparent to-transparent" />
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.24em] text-bone-muted">
                <span>Stillness · Warmth · Depth</span>
                {activeListeningParty ? (
                  <Link
                    href="/listening-party"
                    className="text-clementine hover:text-lemon transition"
                  >
                    Listening Room →
                  </Link>
                ) : (
                  <span>Lagos · Global</span>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Calm Scroll Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="hidden lg:flex flex-col items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-bone-muted/70"
        >
          <span>Scroll</span>
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-7 bg-linear-to-b from-lemon/70 to-transparent"
          />
        </motion.div>
      </section>

      {/* =====================================================================
          SECTION 2: FLAGSHIP RECORD-LABEL RELEASE STAGE (DEEP INK + STUDIO GLOW)
      ===================================================================== */}
      {featuredRelease && (
        <section className="relative py-28 sm:py-36 px-6 sm:px-10 bg-ink-deep border-t border-bone/8 overflow-hidden">
          <div className="pointer-events-none absolute top-1/2 left-1/3 -translate-y-1/2 w-130 h-130 rounded-full bg-glow/10 blur-[150px]" />

          <div className="relative z-10 max-w-7xl mx-auto">
            {/* Editorial Section Header + Direct Streaming Icons */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-clementine font-medium mb-3">
                  Featured {featuredRelease.type} · {featuredRelease.releaseYear}
                </p>
                <h2 className="font-editorial text-4xl sm:text-6xl lg:text-[64px] font-normal tracking-[-0.02em] text-bone leading-[1.02]">
                  {featuredRelease.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {[
                  {
                    name: "Spotify",
                    href: featuredRelease.spotifyUrl || settings.spotifyUrl,
                    Icon: SpotifyIcon,
                  },
                  {
                    name: "Apple Music",
                    href:
                      featuredRelease.appleMusicUrl || settings.appleMusicUrl,
                    Icon: AppleMusicIcon,
                  },
                  {
                    name: "YouTube",
                    href: settings.youtubeUrl,
                    Icon: YouTubeIcon,
                  },
                  {
                    name: "Audiomack",
                    href: settings.audiomackUrl,
                    Icon: AudiomackIcon,
                  },
                ].map(({ name, href, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Stream on ${name}`}
                    title={`Stream on ${name}`}
                    className="w-11 h-11 rounded-full bg-ink border border-bone/12 flex items-center justify-center text-bone/80 hover:border-lemon hover:text-lemon transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
                <Link
                  href="/music"
                  className="ml-1 inline-flex items-center gap-2 rounded-full border border-bone/20 px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] text-bone hover:border-lemon hover:text-lemon transition"
                >
                  Full Discography
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Framed Studio Showcase Card */}
            <div className="rounded-xl bg-ink/85 backdrop-blur-xl border border-bone/10 p-6 sm:p-10 lg:p-12 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Left: Collector's Vinyl Sleeve + Integrated Now Playing Deck */}
                <FadeIn className="lg:col-span-5 flex flex-col items-center">
                  <div className="relative w-full max-w-107.5 pr-8 sm:pr-16 overflow-hidden sm:overflow-visible">
                    {/* Sliding Glossy Vinyl Disc */}
                    <div
                      className={`absolute top-1/2 -translate-y-1/2 right-0 w-[76%] aspect-square rounded-full bg-[#041010] border border-bone/12 shadow-2xl flex items-center justify-center transition-transform duration-1000 ${
                        isFeaturedPlaying
                          ? "translate-x-5 sm:translate-x-7"
                          : "translate-x-0"
                      }`}
                    >
                      <div
                        className={`w-full h-full rounded-full flex items-center justify-center ${
                          isFeaturedPlaying ? "animate-vinyl" : ""
                        }`}
                        style={{
                          background:
                            "repeating-radial-gradient(circle at center, #061818 0px, #061818 4px, #0D2929 5px, #041212 7px)",
                        }}
                      >
                        <div className="w-[34%] aspect-square rounded-full bg-linear-to-br from-lemon via-glow to-clementine flex items-center justify-center shadow-inner">
                          <div className="w-3 h-3 rounded-full bg-ink" />
                        </div>
                      </div>
                    </div>

                    {/* Album Cover Art */}
                    <div className="relative z-10 aspect-square rounded-xl overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.75)] border border-bone/12">
                      <img
                        src={featuredRelease.coverImage}
                        alt={featuredRelease.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Integrated Studio Now-Playing Bar */}
                  {featuredQueue[0] && (
                    <div className="mt-8 w-full max-w-107.5 rounded-2xl bg-ink-deep border border-bone/10 px-5 py-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.26em] text-glow">
                          {isFeaturedPlaying ? "Now Playing" : "Ready to Listen"}
                        </p>
                        <p className="mt-0.5 font-editorial text-lg text-bone truncate">
                          {isFeaturedPlaying && currentTrack
                            ? currentTrack.title
                            : featuredQueue[0].title}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handlePlayTrack(
                            isFeaturedPlaying && currentTrack
                              ? currentTrack
                              : featuredQueue[0]
                          )
                        }
                        aria-label="Play or pause featured album"
                        className="w-11 h-11 rounded-full bg-clementine text-ink flex items-center justify-center hover:bg-glow transition shrink-0 cursor-pointer"
                      >
                        {isFeaturedPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>
                    </div>
                  )}

                  {featuredRelease.scriptureRef && (
                    <p className="mt-5 text-center font-editorial italic text-sm text-bone-muted max-w-sm">
                      {featuredRelease.scriptureRef}
                    </p>
                  )}
                </FadeIn>

                {/* Right: Editorial Description, Precision Tracklist & Launch Room */}
                <FadeIn delay={0.1} className="lg:col-span-7">
                  <p className="text-base text-bone/75 leading-relaxed max-w-xl">
                    {featuredRelease.description}
                  </p>

                  <div className="mt-8 space-y-2.5">
                    {featuredRelease.tracks.map((track) => {
                      const isActive = currentTrack?.id === track.id;
                      const pTrack: PlayerTrack = {
                        id: track.id,
                        title: track.title,
                        releaseTitle: featuredRelease.title,
                        coverImage: featuredRelease.coverImage,
                        duration: track.duration,
                        audioUrl: track.audioUrl,
                        spotifyUrl: featuredRelease.spotifyUrl,
                      };
                      return (
                        <button
                          key={track.id}
                          onClick={() => handlePlayTrack(pTrack)}
                          className={`relative w-full rounded-xl px-5 py-4 flex items-center justify-between gap-4 text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                            isActive
                              ? "bg-ink-surface border border-clementine/45"
                              : "bg-ink-deep/65 border border-bone/6 hover:border-bone/20 hover:bg-ink-surface/50"
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-0 bottom-0 w-1 bg-clementine" />
                          )}
                          <div className="flex items-center gap-4 min-w-0">
                            <span className="font-mono text-xs text-bone-muted w-6 shrink-0">
                              {String(track.trackNumber).padStart(2, "0")}
                            </span>
                            <span
                              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                isActive
                                  ? "border-clementine bg-clementine text-ink"
                                  : "border-bone/15 text-bone/80"
                              }`}
                            >
                              {isActive && isPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`font-editorial text-xl sm:text-2xl truncate ${
                                  isActive ? "text-lemon" : "text-bone"
                                }`}
                              >
                                {track.title}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {isActive && isPlaying && (
                              <span className="flex items-end gap-0.5 h-3.5">
                                <span className="w-0.5 h-full bg-clementine animate-eq-1 origin-bottom" />
                                <span className="w-0.5 h-full bg-glow animate-eq-2 origin-bottom" />
                                <span className="w-0.5 h-full bg-lemon animate-eq-3 origin-bottom" />
                              </span>
                            )}
                            <span className="text-xs font-mono text-bone-muted tabular-nums">
                              {track.duration}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Release Listening Room Callout */}
                  {activeListeningParty && (
                    <div className="mt-8 rounded-2xl bg-ink-deep border border-bone/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-clementine">
                          <span className="w-1.5 h-1.5 rounded-full bg-clementine animate-pulse" />
                          Album Launch Experience
                        </p>
                        <p className="mt-1 font-editorial text-xl text-bone">
                          {activeListeningParty.title}
                        </p>
                      </div>
                      <Link
                        href="/listening-party"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-clementine text-ink px-6 py-3 text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-glow transition shrink-0"
                      >
                        Enter Room
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </FadeIn>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 3: BONE (#F3EEE3) LIGHT EDITORIAL MINISTRY STORY
      ===================================================================== */}
      <section className="py-16 sm:py-28 lg:py-36 px-5 sm:px-10 bg-bone text-ink">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left: Narrative + In-Content Worship Image */}
            <FadeIn className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.3em] text-clementine font-semibold mb-3">
                The Ministry
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.06] tracking-tight">
                Worship That Draws Hearts Into{" "}
                <span className="italic text-clementine">His Presence.</span>
              </h2>
              <p className="mt-5 text-base text-ink/75 leading-relaxed">
                Minister Aduragbemi Adekoya (Aduragbemeee) is a gospel minister,
                worship leader, and songwriter dedicated to cultivating spaces
                where believers encounter God in truth, stillness, and devotion.
              </p>

              {/* In-Content Editorial Photography */}
              <div className="mt-8 rounded-lg overflow-hidden border border-ink/10 shadow-sm">
                <img
                  src="/images/hero-stage.jpg"
                  alt="Aduragbemeee live worship ministration"
                  className="w-full aspect-16/10 object-cover"
                />
              </div>
            </FadeIn>

            {/* Right: 3 Ministry Expressions + Bottom Action Buttons */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="divide-y divide-ink/12 border-y border-ink/12">
                {[
                  {
                    title: "Live Worship & Ministrations",
                    desc: "Leading corporate worship across churches, conferences, and intimate worship gatherings.",
                  },
                  {
                    title: "Songwriting & Recordings",
                    desc: "Scripture-rooted worship songs crafted for both personal devotion and the global church.",
                  },
                  {
                    title: "Prayer & Community",
                    desc: "Partnering with believers through devotionals, prayer requests, and shared testimonies of grace.",
                  },
                ].map((item, idx) => (
                  <FadeIn
                    key={item.title}
                    delay={idx * 0.08}
                    className="py-6 sm:py-7"
                  >
                    <h3 className="font-editorial text-2xl sm:text-3xl text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-ink/70 leading-relaxed max-w-xl">
                      {item.desc}
                    </p>
                  </FadeIn>
                ))}
              </div>

              {/* Action Buttons Anchored at the Bottom of the Story */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-3 sm:gap-4">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/about"
                    className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2.5 rounded-md bg-ink text-bone px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-clementine hover:text-ink transition-colors duration-300"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-lemon/35 to-transparent" />
                    <User className="relative z-10 w-3.5 h-3.5 shrink-0" />
                    <span className="relative z-10">About Aduragbemeee</span>
                    <ArrowRight className="relative z-10 w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/ministry"
                    className="group w-full inline-flex items-center justify-center gap-2.5 rounded-md border border-ink/25 text-ink px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-ink hover:text-bone transition-colors duration-300"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Devotionals &amp; Prayer</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: WIDESCREEN WORSHIP CINEMA (INK #061C1C)
      ===================================================================== */}
      {activeTheaterVideo && (
        <section className="py-28 sm:py-36 px-6 sm:px-10 bg-ink">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-glow mb-3">
                  Live Worship Videos
                </p>
                <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-bone">
                  Held Moments in Worship
                </h2>
              </div>
              <Link
                href="/videos"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-bone/70 hover:text-lemon transition"
              >
                All Videos
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <FadeIn>
              <button
                onClick={() => setModalVideo(activeTheaterVideo)}
                className="relative w-full aspect-video max-h-145 rounded-xl overflow-hidden group text-left cursor-pointer block border border-bone/12 shadow-md"
              >
                <img
                  src={activeTheaterVideo.thumbnail || "/images/hero-stage.jpg"}
                  alt={activeTheaterVideo.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-20 h-20 rounded-full bg-ink/60 backdrop-blur-xl border border-bone/30 text-bone flex items-center justify-center group-hover:bg-clementine group-hover:text-ink group-hover:border-clementine transition-all duration-500">
                    <Play className="w-7 h-7 fill-current ml-1" />
                  </span>
                </div>
                <div className="absolute bottom-6 sm:bottom-10 left-6 sm:left-10 right-6">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-lemon">
                    {activeTheaterVideo.venue || "Live Worship"} ·{" "}
                    {activeTheaterVideo.duration}
                  </p>
                  <h3 className="mt-2 font-editorial text-3xl sm:text-5xl text-bone">
                    {activeTheaterVideo.title}
                  </h3>
                </div>
              </button>
            </FadeIn>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {videos.slice(0, 3).map((vid, idx) => (
                <button
                  key={vid.id}
                  onClick={() => setSelectedVideoIdx(idx)}
                  className={`rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer border ${
                    selectedVideoIdx === idx
                      ? "bg-ink-surface border-clementine/60 shadow-lg"
                      : "bg-ink-deep border-bone/10 hover:border-bone/25"
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-[0.24em] text-glow">
                    {vid.duration}
                  </p>
                  <p className="mt-1 font-editorial text-xl text-bone truncate">
                    {vid.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 5: SPLIT-STAGE GATHERINGS & MINISTRATIONS
      ===================================================================== */}
      <section className="py-16 sm:py-28 lg:py-36 px-5 sm:px-10 bg-ink-deep border-y border-bone/8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-32">
            <p className="text-[11px] uppercase tracking-[0.3em] text-clementine mb-3">
              Gatherings
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-normal text-bone leading-[1.08]">
              Upcoming Ministrations
            </h2>
            <p className="mt-4 text-sm text-bone-muted leading-relaxed">
              Live worship nights, church ministrations, and international
              gatherings.
            </p>
            <div className="hidden lg:flex mt-8 flex-col gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/events"
                  className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2.5 rounded-md bg-bone text-ink px-6 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-lemon transition-colors duration-300"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-white/40 to-transparent" />
                  <Calendar className="relative z-10 w-3.5 h-3.5 shrink-0" />
                  <span className="relative z-10">Full Schedule</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/bookings"
                  className="group w-full inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 px-6 py-3.5 text-xs uppercase tracking-[0.22em] text-bone hover:border-clementine hover:text-clementine transition-colors duration-300"
                >
                  <span>Invite to Your City</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </div>
          </div>

          <div className="lg:col-span-8">
            {events.length === 0 ? (
              <div className="rounded-lg bg-ink border border-bone/10 p-7 text-sm text-bone-muted">
                New worship gatherings and tour dates will be announced soon.
              </div>
            ) : (
              <div className="divide-y divide-bone/10 border-y border-bone/10">
                {events.slice(0, 4).map((ev, i) => {
                  const dt = new Date(ev.date);
                  return (
                    <FadeIn
                      key={ev.id}
                      delay={i * 0.06}
                      className="py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-baseline gap-6 sm:gap-8">
                        <div className="w-20 sm:w-24 shrink-0">
                          <span className="font-editorial text-3xl sm:text-4xl text-bone">
                            {dt.toLocaleDateString("en-US", { day: "2-digit" })}
                          </span>
                          <span className="ml-2 text-xs uppercase tracking-[0.2em] text-glow">
                            {dt.toLocaleDateString("en-US", { month: "short" })}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-editorial text-2xl sm:text-3xl text-bone">
                            {ev.title}
                          </h3>
                          <p className="mt-1.5 text-xs text-bone-muted flex flex-wrap items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-clementine shrink-0" />
                            <span>
                              {ev.city}, {ev.country}
                            </span>
                            <span>·</span>
                            <span>{ev.venue}</span>
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {ev.status === "SOLD_OUT" ? (
                          <span className="inline-block rounded-md px-5 py-2 text-[10px] uppercase tracking-[0.22em] border border-bone/15 text-bone-muted">
                            Full
                          </span>
                        ) : (
                          <Link
                            href={ev.ticketUrl || "/bookings"}
                            className="inline-block rounded-md px-5 py-2 text-[10px] uppercase tracking-[0.22em] border border-bone/25 text-bone hover:bg-clementine hover:border-clementine hover:text-ink transition"
                          >
                            {ev.status === "FREE_RSVP" ? "RSVP" : "Attend"}
                          </Link>
                        )}
                      </div>
                    </FadeIn>
                  );
                })}
              </div>
            )}

            {/* Mobile Bottom Actions */}
            <div className="lg:hidden mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/events"
                className="inline-flex items-center justify-center rounded-md bg-bone text-ink px-6 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-lemon transition"
              >
                Full Schedule
              </Link>
              <Link
                href="/bookings"
                className="inline-flex items-center justify-center rounded-md border border-bone/20 px-6 py-3.5 text-xs uppercase tracking-[0.2em] text-bone hover:border-clementine hover:text-clementine transition"
              >
                Invite to Your City
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: COLLECTOR EDITIONS & STORE
      ===================================================================== */}
      <section className="py-16 sm:py-28 lg:py-36 px-5 sm:px-10 bg-ink">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-glow mb-3">
                Editions
              </p>
              <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-bone">
                Official Store
              </h2>
            </div>
            <Link
              href="/store"
              className="hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-bone/70 hover:text-lemon transition"
            >
              Visit Store
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="rounded-lg bg-ink-surface border border-bone/10 p-7 text-sm text-bone-muted">
              Official worship editions, vinyl, and ministry resources will be
              available here soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {products.slice(0, 3).map((item, i) => (
                <FadeIn key={item.id} delay={i * 0.08}>
                  <Link href="/store" className="block group">
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-ink-deep border border-bone/10 group-hover:border-lemon/40 transition-colors">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                      />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.22em] text-bone-muted">
                          {item.category}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl text-bone group-hover:text-lemon transition">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-sm text-bone">
                        ${item.price.toFixed(0)}
                      </span>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          )}

          {/* Mobile Bottom Action */}
          <div className="md:hidden mt-8">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/store"
                className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2.5 rounded-md bg-clementine text-ink px-6 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition-colors duration-300"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-lemon/45 to-transparent" />
                <ShoppingBag className="relative z-10 w-3.5 h-3.5 shrink-0" />
                <span className="relative z-10">Visit Store</span>
                <ArrowRight className="relative z-10 w-3.5 h-3.5 shrink-0" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: SPONSORSHIP & MINISTRY PARTNERSHIP
      ===================================================================== */}
      <section className="py-16 sm:py-28 lg:py-32 px-5 sm:px-10 bg-ink-deep border-t border-bone/10">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] uppercase tracking-[0.3em] text-clementine font-medium mb-3">
              Sponsorship &amp; Partnership
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal text-bone leading-[1.06]">
              Partner With the Sound of Worship
            </h2>
            <p className="mt-4 text-sm sm:text-base text-bone-muted leading-relaxed">
              Stand with Minister Aduragbemi Adekoya to sponsor free citywide
              worship nights, live orchestral recordings, and global ministry
              outreach.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tier: "Worship Patron",
                desc: "Supports monthly devotionals, prayer outreach, and studio worship sessions.",
              },
              {
                tier: "Gathering Sponsor",
                desc: "Helps underwrite free-admission worship nights and campus revival gatherings.",
              },
              {
                tier: "Global Tour Partner",
                desc: "Corporate & church partnership for international tours and live album recordings.",
              },
            ].map((sp, i) => (
              <FadeIn
                key={sp.tier}
                delay={i * 0.08}
                className="rounded-xl bg-ink border border-bone/12 hover:border-clementine/45 p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
                    Sponsorship
                  </p>
                  <h3 className="mt-2 font-editorial text-3xl text-bone">
                    {sp.tier}
                  </h3>
                  <p className="mt-3 text-sm text-bone-muted leading-relaxed">
                    {sp.desc}
                  </p>
                </div>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    setSponsorModal({
                      open: true,
                      tier: sp.tier,
                      usd: 0,
                    })
                  }
                  className="group mt-7 inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 px-5 py-3 text-xs uppercase tracking-[0.2em] text-bone hover:bg-clementine hover:border-clementine hover:text-ink transition-colors duration-300 cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 shrink-0" />
                  <span>Become a Sponsor</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <PartnershipModal
        open={sponsorModal.open}
        onClose={() => setSponsorModal((p) => ({ ...p, open: false }))}
        initialTier={sponsorModal.tier}
        initialUsdAmount={sponsorModal.usd}
      />

      {/* Cinema Modal */}
      {modalVideo && (
        <div className="fixed inset-0 z-50 bg-ink-deep/95 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="max-w-5xl w-full bg-ink border border-bone/15 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-bone/10">
              <p className="font-editorial text-2xl text-bone">
                {modalVideo.title}
              </p>
              <button
                onClick={() => setModalVideo(null)}
                className="text-bone-muted hover:text-bone cursor-pointer"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${modalVideo.youtubeId}?autoplay=1`}
                title={modalVideo.title}
                className="w-full h-full"
                allow="autoplay; encrypted-media"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
