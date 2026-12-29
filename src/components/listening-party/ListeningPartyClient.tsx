"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Play,
  Pause,
  Send,
  Ticket,
  CheckCircle2,
  Radio,
  ExternalLink,
} from "lucide-react";
import { useAudioPlayer, PlayerTrack } from "@/context/AudioPlayerContext";
import { FadeIn } from "@/components/ui/MotionPrimitives";

interface ListeningPartyProps {
  party: {
    id: string;
    title: string;
    subtitle: string;
    scheduledAt: string;
    status: string;
    coverImage: string;
    streamEmbedUrl: string | null;
    hostMessage: string;
    rsvpCount: number;
    release: {
      title: string;
      coverImage: string;
      spotifyUrl: string | null;
      appleMusicUrl: string | null;
      tracks: {
        id: string;
        trackNumber: number;
        title: string;
        duration: string;
        storyNote: string | null;
        audioUrl: string | null;
      }[];
    } | null;
    messages: {
      id: string;
      authorName: string;
      message: string;
      type: string;
      createdAt: string;
    }[];
  };
}

export function ListeningPartyClient({ party }: ListeningPartyProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useAudioPlayer();
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [rsvpForm, setRsvpForm] = useState({
    fullName: "",
    email: "",
    city: "",
  });
  const [passCode, setPassCode] = useState<string | null>(null);
  const [rsvpLoading, setRsvpLoading] = useState(false);

  const [messages, setMessages] = useState(party.messages);
  const [chatForm, setChatForm] = useState({
    authorName: "",
    message: "",
    type: "COMMENT" as "COMMENT" | "PRAYER" | "AMEN",
  });
  const [chatSending, setChatSending] = useState(false);

  useEffect(() => {
    const target = new Date(party.scheduledAt).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [party.scheduledAt]);

  async function handleRsvp(e: React.FormEvent) {
    e.preventDefault();
    setRsvpLoading(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listeningPartyId: party.id,
          ...rsvpForm,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPassCode(data.passCode);
      }
    } finally {
      setRsvpLoading(false);
    }
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatForm.authorName || !chatForm.message) return;
    setChatSending(true);
    try {
      const res = await fetch("/api/listening-party/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listeningPartyId: party.id,
          ...chatForm,
        }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [data.message, ...prev]);
        setChatForm({ ...chatForm, message: "" });
      }
    } finally {
      setChatSending(false);
    }
  }

  const queue: PlayerTrack[] = party.release
    ? party.release.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        releaseTitle: party.release!.title,
        coverImage: party.release!.coverImage,
        duration: t.duration,
        audioUrl: t.audioUrl,
        spotifyUrl: party.release!.spotifyUrl,
      }))
    : [];

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      {/* Launch Header */}
      <FadeIn className="p-8 sm:p-12 bg-gradient-to-br from-ink-surface via-ink to-ink-deep gold-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-clementine/15 border border-clementine/40 text-[11px] uppercase tracking-[0.24em] text-lemon">
              {party.status === "LIVE" ? (
                <>
                  <Radio className="w-3.5 h-3.5 animate-pulse text-clementine" />
                  Live Now · Listening Room Open
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-clementine" />
                  Official Release Launch Experience
                </>
              )}
            </div>

            <h1 className="mt-5 font-editorial text-4xl sm:text-6xl text-bone leading-tight">
              {party.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-bone/80 leading-relaxed">
              {party.subtitle}
            </p>
            <p className="mt-4 font-editorial italic text-lg text-lemon">
              &ldquo;{party.hostMessage}&rdquo;
            </p>

            {/* Countdown */}
            {party.status === "UPCOMING" && (
              <div className="mt-8 grid grid-cols-4 gap-3 max-w-md">
                {[
                  { label: "Days", val: countdown.d },
                  { label: "Hours", val: countdown.h },
                  { label: "Mins", val: countdown.m },
                  { label: "Secs", val: countdown.s },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="p-3 bg-ink-deep border border-clementine/25 text-center"
                  >
                    <p className="font-editorial text-3xl text-lemon tabular-nums">
                      {String(unit.val).padStart(2, "0")}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-bone-muted">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Pre-save links */}
            {party.release && (
              <div className="mt-8 flex flex-wrap gap-3">
                {party.release.spotifyUrl && (
                  <a
                    href={party.release.spotifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition"
                  >
                    Pre-Save on Spotify
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {party.release.appleMusicUrl && (
                  <a
                    href={party.release.appleMusicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-white/20 text-bone text-xs uppercase tracking-[0.2em] hover:border-clementine transition"
                  >
                    Pre-Add Apple Music
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* VIP RSVP Pass Card */}
          <div className="lg:col-span-5 bg-ink-deep border border-clementine/30 p-6 sm:p-8">
            {passCode ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-10 h-10 text-clementine mx-auto mb-3" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-clementine">
                  VIP Digital Listening Pass
                </p>
                <h2 className="mt-2 font-editorial text-3xl text-bone">
                  {rsvpForm.fullName}
                </h2>
                <p className="mt-1 text-xs text-bone-muted">{party.title}</p>
                <div className="mt-6 py-3 px-5 bg-ink-surface border border-clementine/50 font-mono text-xl text-lemon tracking-[0.2em]">
                  {passCode}
                </div>
                <p className="mt-4 text-xs text-bone-muted">
                  Your seat is confirmed. Join us live in the Listening Room
                  below!
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-clementine">
                    <Ticket className="w-4 h-4" />
                    Reserve Free VIP Pass
                  </span>
                  <span className="text-xs text-bone-muted">
                    {party.rsvpCount} registered
                  </span>
                </div>
                <form onSubmit={handleRsvp} className="space-y-3.5">
                  <input
                    required
                    value={rsvpForm.fullName}
                    onChange={(e) =>
                      setRsvpForm({ ...rsvpForm, fullName: e.target.value })
                    }
                    placeholder="Full Name"
                    className="w-full bg-ink-surface border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                  <input
                    type="email"
                    required
                    value={rsvpForm.email}
                    onChange={(e) =>
                      setRsvpForm({ ...rsvpForm, email: e.target.value })
                    }
                    placeholder="Email Address"
                    className="w-full bg-ink-surface border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                  <input
                    value={rsvpForm.city}
                    onChange={(e) =>
                      setRsvpForm({ ...rsvpForm, city: e.target.value })
                    }
                    placeholder="City / Country (optional)"
                    className="w-full bg-ink-surface border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                  <button
                    type="submit"
                    disabled={rsvpLoading}
                    className="w-full py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition"
                  >
                    {rsvpLoading ? "Generating Pass..." : "Get VIP Pass"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </FadeIn>

      {/* Listening Room: Track Previews + Live Worship Wall */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Tracklist Preview */}
        <div className="lg:col-span-7 bg-ink-surface gold-border p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
            First-Listen Tracklist
          </p>
          <h2 className="mt-1 font-editorial text-3xl text-bone mb-6">
            {party.release?.title || "Featured Tracks"}
          </h2>

          <div className="divide-y divide-bone/8">
            {party.release?.tracks.map((track) => {
              const isActive = currentTrack?.id === track.id;
              const pTrack: PlayerTrack = {
                id: track.id,
                title: track.title,
                releaseTitle: party.release!.title,
                coverImage: party.release!.coverImage,
                duration: track.duration,
                audioUrl: track.audioUrl,
                spotifyUrl: party.release!.spotifyUrl,
              };
              return (
                <div key={track.id} className="py-4">
                  <button
                    onClick={() =>
                      isActive ? togglePlay() : playTrack(pTrack, queue)
                    }
                    className="w-full flex items-center justify-between gap-4 text-left group"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="w-9 h-9 rounded-full border border-clementine/35 flex items-center justify-center text-clementine group-hover:bg-clementine group-hover:text-ink transition shrink-0">
                        {isActive && isPlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-bone">
                          {track.trackNumber}. {track.title}
                        </p>
                        {track.storyNote && (
                          <p className="text-xs text-bone-muted mt-0.5">
                            {track.storyNote}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-bone-muted tabular-nums">
                      {track.duration}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Worship & Prayer Wall */}
        <div className="lg:col-span-5 bg-ink-surface gold-border p-6 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
              Live Worship Wall
            </p>
            <h2 className="mt-1 font-editorial text-2xl text-bone mb-4">
              Worship &amp; Prayers From Around the World
            </h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 bg-ink-deep border border-bone/8"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-lemon">
                      {m.authorName}
                    </span>
                    <span className="uppercase tracking-wider text-bone-muted text-[10px]">
                      {m.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-bone/80 leading-relaxed">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSendChat}
            className="mt-5 pt-4 border-t border-bone/12 space-y-2.5"
          >
            <input
              required
              value={chatForm.authorName}
              onChange={(e) =>
                setChatForm({ ...chatForm, authorName: e.target.value })
              }
              placeholder="Your Name & City"
              className="w-full bg-ink-deep border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
            />
            <div className="flex gap-2">
              <input
                required
                value={chatForm.message}
                onChange={(e) =>
                  setChatForm({ ...chatForm, message: e.target.value })
                }
                placeholder="Share a praise or prayer..."
                className="flex-1 bg-ink-deep border border-bone/12 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine"
              />
              <button
                type="submit"
                disabled={chatSending}
                className="px-3.5 py-2 bg-clementine text-ink hover:bg-glow transition"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
