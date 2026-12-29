"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[80svh] flex flex-col items-center justify-center px-6 text-center pt-28">
      <p className="text-[11px] uppercase tracking-[0.3em] text-clementine">
        Temporary Interruption
      </p>
      <h1 className="mt-3 font-editorial text-4xl text-bone">
        Something went wrong.
      </h1>
      <p className="mt-3 text-sm text-bone-muted max-w-md">
        Please try refreshing this view. If the issue persists, contact the
        ministry desk.
      </p>
      <button
        onClick={() => reset()}
        className="mt-8 rounded-full bg-clementine text-ink px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer"
      >
        Try Again
      </button>
    </div>
  );
}
