import React from "react";
import { Wordmark } from "@/components/ui/Wordmark";

export default function Loading() {
  return (
    <div className="min-h-[82svh] flex flex-col items-center justify-center bg-ink px-6">
      <div className="flex flex-col items-center gap-6">
        <div className="animate-pulse">
          <Wordmark variant="lemon-on-ink" size="md" />
        </div>

        {/* Calm Clementine-to-Yellow Light-Sweep Bar */}
        <div className="w-44 h-0.5 bg-bone/10 overflow-hidden relative rounded-full">
          <div className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-clementine to-glow animate-marquee" />
        </div>

        <p className="text-[10px] uppercase tracking-[0.34em] text-bone-muted">
          Minister Aduragbemi Adekoya
        </p>
      </div>
    </div>
  );
}
