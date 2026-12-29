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
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Visuals & Ministrations"
        title="Live Worship & Official Videos"
        subtitle="Watch full live worship ministrations, official music videos, and intimate acoustic sessions."
      />

      <div className="mt-10 flex flex-wrap gap-2 border-b border-white/10 pb-6 mb-10">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition ${
              filter === c
                ? "bg-[#D4AF37] text-[#09090B] font-semibold"
                : "bg-[#121216] text-[#A19E95] border border-white/10 hover:text-[#F5F2EB]"
            }`}
          >
            {c.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((vid, i) => (
          <FadeIn key={vid.id} delay={i * 0.06}>
            <button
              onClick={() => setActive(vid)}
              className="w-full text-left group bg-[#121216] gold-border gold-border-hover overflow-hidden"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={vid.thumbnail || "/images/live-session.svg"}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#D4AF37] text-[#09090B] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 text-xs bg-black/80 px-2.5 py-1">
                  {vid.duration}
                </span>
              </div>
              <div className="p-6">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37] flex items-center gap-1.5">
                  <VideoIcon className="w-3 h-3" />
                  {vid.venue || vid.category.replace("_", " ")}
                </p>
                <h2 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#F5F2EB] group-hover:text-[#E8D08B] transition">
                  {vid.title}
                </h2>
              </div>
            </button>
          </FadeIn>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-4xl w-full bg-[#121216] gold-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <p className="font-editorial text-2xl text-[#F5F2EB]">
                {active.title}
              </p>
              <button
                onClick={() => setActive(null)}
                className="text-[#A19E95] hover:text-[#F5F2EB]"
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
