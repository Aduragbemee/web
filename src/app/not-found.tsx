import React from "react";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";

export default function NotFound() {
  return (
    <div className="min-h-[80svh] flex flex-col items-center justify-center px-6 text-center pt-28">
      <Wordmark variant="lemon-on-ink" size="md" />
      <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-clementine">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-editorial text-4xl sm:text-5xl text-bone">
        This room is quiet.
      </h1>
      <p className="mt-4 text-sm text-bone-muted max-w-md">
        The page you are looking for may have moved or no longer exists.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-clementine text-ink px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition"
      >
        Return Home
      </Link>
    </div>
  );
}
