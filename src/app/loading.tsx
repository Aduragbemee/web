import React from "react";

export default function Loading() {
  return (
    <div className="min-h-[70svh] flex items-center justify-center bg-ink">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-bone/15 border-t-clementine animate-spin" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-bone-muted">
          Loading
        </span>
      </div>
    </div>
  );
}
