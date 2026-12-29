"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  X,
  ExternalLink,
  Volume2,
} from "lucide-react";
import { useAudioPlayer } from "@/context/AudioPlayerContext";

export function PersistentAudioBar() {
  const {
    currentTrack,
    isPlaying,
    progress,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    closePlayer,
  } = useAudioPlayer();

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-bone/12 bg-ink/95 backdrop-blur-xl px-4 sm:px-8 py-3"
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            {/* Track Info + Mobile Close */}
            <div className="flex items-center justify-between gap-3 min-w-0 flex-1">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={currentTrack.coverImage}
                  alt={currentTrack.title}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded object-cover border border-bone/15 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-bone truncate">
                    {currentTrack.title}
                  </p>
                  <p className="text-xs text-bone-muted truncate">
                    Aduragbemeee · {currentTrack.releaseTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={closePlayer}
                aria-label="Close player"
                className="sm:hidden text-bone-muted hover:text-bone p-1 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Controls & Scrubber */}
            <div className="flex flex-col items-center gap-1.5 flex-1 max-w-md">
              <div className="flex items-center gap-4">
                <button
                  onClick={prevTrack}
                  aria-label="Previous track"
                  className="text-[#A19E95] hover:text-[#F5F2EB] transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="w-9 h-9 rounded-full bg-[#D4AF37] text-[#09090B] flex items-center justify-center hover:bg-[#E8D08B] transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="text-[#A19E95] hover:text-[#F5F2EB] transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full flex items-center gap-2">
                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = ((e.clientX - rect.left) / rect.width) * 100;
                    seek(pct);
                  }}
                  className="w-full h-1 bg-white/10 rounded-full cursor-pointer overflow-hidden"
                >
                  <div
                    className="h-full bg-[#D4AF37] transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#A19E95] tabular-nums shrink-0">
                  {currentTrack.duration}
                </span>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center justify-end gap-3 flex-1">
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#D4AF37]/80">
                <Volume2 className="w-3.5 h-3.5" />
                Preview
              </span>
              {currentTrack.spotifyUrl && (
                <a
                  href={currentTrack.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs border border-[#D4AF37]/30 px-3 py-1.5 rounded-full text-[#F5F2EB] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
                >
                  Stream Full
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <button
                onClick={closePlayer}
                aria-label="Close player"
                className="text-[#A19E95] hover:text-[#F5F2EB] p-1 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
