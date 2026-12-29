import React from "react";
import { cn } from "@/lib/cn";

export function Card({
  variant = "default",
  interactive = false,
  className,
  children,
}: {
  variant?: "default" | "glass" | "gold";
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const variants = {
    default: "bg-ink-surface border border-bone/12",
    glass: "glass-panel",
    gold: "bg-ink-surface border border-clementine/35",
  };

  return (
    <div
      className={cn(
        "rounded-xl",
        variants[variant],
        interactive &&
          "transition-all duration-300 hover:border-clementine/50",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = "gold",
  className,
  children,
}: {
  variant?: "gold" | "solid" | "muted" | "live";
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    gold: "bg-clementine/12 border border-clementine/35 text-clementine",
    solid: "bg-clementine text-ink font-semibold",
    muted: "bg-ink-deep border border-bone/12 text-bone-muted",
    live: "bg-clementine/20 border border-clementine/60 text-clementine",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[10px] uppercase tracking-[0.22em]",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
