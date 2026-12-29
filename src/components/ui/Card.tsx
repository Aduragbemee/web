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
    default: "bg-[#111115] border border-[#D4AF37]/16",
    glass:
      "bg-[#111115]/75 backdrop-blur-xl border border-[#D4AF37]/20 shadow-[0_20px_50px_rgba(0,0,0,0.45)]",
    gold: "bg-gradient-to-br from-[#17130A] via-[#111115] to-[#09090B] border border-[#D4AF37]/35",
  };

  return (
    <div
      className={cn(
        variants[variant],
        interactive &&
          "transition-all duration-500 hover:border-[#D4AF37]/50 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.5)]",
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
    gold: "bg-[#D4AF37]/12 border border-[#D4AF37]/35 text-[#E8D08B]",
    solid: "bg-[#D4AF37] text-[#09090B] font-semibold",
    muted: "bg-white/5 border border-white/10 text-[#A19E95]",
    live: "bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-[#F5E6B3]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase tracking-[0.22em]",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
