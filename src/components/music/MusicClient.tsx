"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Pause, ExternalLink, Sparkles, BookOpen } from "lucide-react";
import { useAudioPlayer, PlayerTrack } from "@/context/AudioPlayerContext";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

interface ReleaseItem {
  id: string;
  title: string;
  type: string;
  releaseYear: number;
  coverImage: string;
  description: string;
  scriptureRef: string | null;
  spotifyUrl: string | null;
  appleMusicUrl: string | null;
  youtubeUrl: string | null;
  audiomackUrl: string | null;
  tracks: {
    id: string;
    trackNumber: number;
    title: string;
    duration: string;
    audioUrl: string | null;
    storyNote: string | null;
    lyrics: string | null;
  }[];
}

export function MusicClient({ releases }: { releases: ReleaseItem[] }) {
  const [filter, setFilter] = useState<string>("ALL");
  const [expandedStory, setExpandedStory] = useState<string | null>(null);
  const { currentTrack, isPlaying, playTrack, togglePlay } = useAudioPlayer();

  const categories = ["ALL", "ALBUM", "EP", "LIVE", "SINGLE"];
  const filtered =
    filter === "ALL" ? releases : releases.filter((r) => r.type === filter);

  return (
    <div className="pt-28 sm:pt-36 pb-24 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
        <SectionHeading
          eyebrow="Discography"
          title="Music & Worship Catalog"
          subtitle="Stream official albums, live worship recordings, and intimate acoustic sessions from Aduragbemeee."
        />
        <Link
          href="/listening-party"
          className="hidden md:inline-flex items-center gap-2 rounded-md px-5 py-3 border border-clementine/60 text-lemon text-xs uppercase tracking-[0.2em] hover:bg-clementine hover:text-ink transition shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Album Launch Party
        </Link>
      </div>

      {/* Category Filter — Single-Row Scrollable on Mobile */}
      <div className="flex flex-nowrap overflow-x-auto gap-2 mb-10 border-b border-bone/12 pb-5 -mx-5 px-5 sm:mx-0 sm:px-0">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`shrink-0 rounded-md px-4 py-2 text-[11px] uppercase tracking-[0.22em] transition-colors cursor-pointer ${
              filter === cat
                ? "bg-clementine text-ink font-semibold"
                : "bg-ink-surface text-bone-muted hover:text-bone border border-bone/12"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Releases List or Editorial Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-ink-surface border border-bone/12 p-8 sm:p-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-clementine">
            Discography
          </p>
          <h2 className="mt-2 font-editorial text-3xl text-bone">
            New Worship Releases Coming Soon
          </h2>
          <p className="mt-3 text-sm text-bone-muted max-w-md mx-auto leading-relaxed">
            Official albums, singles, and live worship recordings will appear
            here as they are published.
          </p>
        </div>
      ) : (
      <div className="space-y-16">
        {filtered.map((release) => {
          const queue: PlayerTrack[] = release.tracks.map((t) => ({
            id: t.id,
            title: t.title,
            releaseTitle: release.title,
            coverImage: release.coverImage,
            duration: t.duration,
            audioUrl: t.audioUrl,
            spotifyUrl: release.spotifyUrl,
          }));

          return (
            <FadeIn
              key={release.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-ink-surface gold-border p-6 sm:p-8"
            >
              <div className="lg:col-span-4">
                <img
                  src={release.coverImage}
                  alt={release.title}
                  className="w-full aspect-square object-cover border border-bone/12"
                />
                <div className="mt-5 flex flex-wrap gap-2">
                  {release.spotifyUrl && (
                    <a
                      href={release.spotifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-3 py-1.5 bg-white/5 hover:bg-clementine hover:text-ink transition"
                    >
                      Spotify <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {release.appleMusicUrl && (
                    <a
                      href={release.appleMusicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-3 py-1.5 bg-white/5 hover:bg-clementine hover:text-ink transition"
                    >
                      Apple Music <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {release.youtubeUrl && (
                    <a
                      href={release.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-3 py-1.5 bg-white/5 hover:bg-clementine hover:text-ink transition"
                    >
                      YouTube <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-8">
                <p className="text-[11px] uppercase tracking-[0.25em] text-clementine">
                  {release.type} · {release.releaseYear}
                </p>
                <h2 className="mt-1 font-editorial text-4xl text-bone">
                  {release.title}
                </h2>
                <p className="mt-3 text-sm text-bone-muted leading-relaxed">
                  {release.description}
                </p>
                {release.scriptureRef && (
                  <p className="mt-3 font-editorial italic text-base text-lemon">
                    {release.scriptureRef}
                  </p>
                )}

                <div className="mt-6 divide-y divide-bone/8 border-t border-bone/12">
                  {release.tracks.map((track) => {
                    const isActive = currentTrack?.id === track.id;
                    const pTrack: PlayerTrack = {
                      id: track.id,
                      title: track.title,
                      releaseTitle: release.title,
                      coverImage: release.coverImage,
                      duration: track.duration,
                      audioUrl: track.audioUrl,
                      spotifyUrl: release.spotifyUrl,
                    };
                    return (
                      <div key={track.id} className="py-3.5">
                        <div className="flex items-center justify-between gap-4">
                          <button
                            onClick={() =>
                              isActive ? togglePlay() : playTrack(pTrack, queue)
                            }
                            className="flex items-center gap-3.5 text-left group min-w-0"
                          >
                            <span className="w-8 h-8 rounded-full border border-clementine/30 flex items-center justify-center text-clementine group-hover:bg-clementine group-hover:text-ink transition shrink-0">
                              {isActive && isPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              )}
                            </span>
                            <span
                              className={`text-sm font-medium truncate ${
                                isActive ? "text-lemon" : "text-bone"
                              }`}
                            >
                              {track.trackNumber}. {track.title}
                            </span>
                          </button>

                          <div className="flex items-center gap-4 shrink-0">
                            {(track.storyNote || track.lyrics) && (
                              <button
                                onClick={() =>
                                  setExpandedStory(
                                    expandedStory === track.id ? null : track.id
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-bone-muted hover:text-clementine transition"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                Story
                              </button>
                            )}
                            <span className="text-xs text-bone-muted tabular-nums">
                              {track.duration}
                            </span>
                          </div>
                        </div>

                        {expandedStory === track.id && (
                          <div className="mt-3 ml-11 p-4 bg-ink-deep border border-clementine/20 text-xs text-bone/80 space-y-2">
                            {track.storyNote && (
                              <p>
                                <strong className="text-lemon">
                                  Inspiration:
                                </strong>{" "}
                                {track.storyNote}
                              </p>
                            )}
                            {track.lyrics && (
                              <p className="italic text-bone-muted">
                                &ldquo;{track.lyrics}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </FadeIn>
          );
        })}
      </div>
      )}

      {/* Mobile Bottom Action */}
      <div className="md:hidden mt-10">
        <Link
          href="/listening-party"
          className="w-full inline-flex items-center justify-center gap-2 rounded-md px-5 py-3.5 border border-clementine/60 text-lemon text-xs uppercase tracking-[0.2em] hover:bg-clementine hover:text-ink transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Album Launch Party
        </Link>
      </div>
    </div>
  );
}
