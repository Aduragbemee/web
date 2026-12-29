import React from "react";
import { cn } from "@/lib/cn";

export function Wordmark({
  variant = "lemon-on-ink",
  size = "md",
  className,
}: {
  variant?: "lemon-on-ink" | "ink-on-lemon" | "ink-on-clementine";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "text-3xl min-w-[140px]",
    md: "text-4xl sm:text-5xl min-w-[160px]",
    lg: "text-6xl sm:text-7xl min-w-[220px]",
  };

  const styles = {
    "lemon-on-ink": "text-lemon",
    "ink-on-lemon": "bg-lemon text-ink px-6 py-2",
    "ink-on-clementine": "bg-clementine text-ink px-6 py-2",
  };

  return (
    <span
      className={cn(
        "font-wordmark inline-block leading-none tracking-normal select-none",
        sizes[size],
        styles[variant],
        className
      )}
    >
      Aduragbemeee
    </span>
  );
}
