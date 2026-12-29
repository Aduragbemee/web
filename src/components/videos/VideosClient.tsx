"use client";

import React, { useState } from "react";
import { Play, X, Video as VideoIcon } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
  category: string;
  duration: string;
  venue: string | null;
  thumbnail: string | null;
}

export function VideosClient({ videos }: { videos: VideoItem[] }) {
  const [filter, setFilter] = useState("ALL");
  const [active, setActive] = useState<VideoItem | null>(null);

  const cats = ["ALL", "LIVE_WORSHIP", "OFFICIAL_VIDEO", "SESSION"];
  const filtered =
    filter === "ALL" ? videos : videos.filter((v) => v.category === filter);

  return (
    <div className="pt-28 sm:pt-36 pb-24 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Videos & Ministrations"
        title="Live Worship & Official Videos"
        subtitle="Watch full live worship ministrations, official music videos, and intimate acoustic sessions."
      />

      <div className="mt-8 sm:mt-10 flex flex-nowrap overflow-x-auto gap-2 border-b border-bone/12 pb-5 mb-10 -mx-5 px-5 sm:mx-0 sm:px-0">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`shrink-0 rounded-md px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition cursor-pointer ${
              filter === c
                ? "bg-clementine text-ink font-semibold"
                : "bg-ink-surface text-bone-muted border border-bone/12 hover:text-bone"
            }`}
          >
            {c.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-ink-surface border border-bone/12 p-8 sm:p-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-clementine">
            Live Worship Videos
          </p>
          <h2 className="mt-2 font-editorial text-3xl text-bone">
            Worship Visuals Coming Soon
          </h2>
          <p className="mt-3 text-sm text-bone-muted max-w-md mx-auto leading-relaxed">
            Full live worship ministrations, official music videos, and acoustic
            sessions will appear here once published.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((vid, i) => (
          <FadeIn key={vid.id} delay={i * 0.06}>
            <button
              onClick={() => setActive(vid)}
              className="w-full text-left group bg-ink-surface gold-border gold-border-hover overflow-hidden"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={vid.thumbnail || "/images/live-session.svg"}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-clementine text-ink flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 text-xs bg-black/80 px-2.5 py-1">
                  {vid.duration}
                </span>
              </div>
              <div className="p-6">
                <p className="text-[10px] uppercase tracking-[0.22em] text-clementine flex items-center gap-1.5">
                  <VideoIcon className="w-3 h-3" />
                  {vid.venue || vid.category.replace("_", " ")}
                </p>
                <h2 className="mt-2 font-editorial text-2xl sm:text-3xl text-bone group-hover:text-lemon transition">
                  {vid.title}
                </h2>
              </div>
            </button>
          </FadeIn>
        ))}
      </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-4xl w-full bg-ink-surface gold-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-bone/12">
              <p className="font-editorial text-2xl text-bone">
                {active.title}
              </p>
              <button
                onClick={() => setActive(null)}
                className="text-bone-muted hover:text-bone"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${active.youtubeId}?autoplay=1`}
                title={active.title}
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
