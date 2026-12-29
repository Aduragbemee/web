import React from "react";
import { cn } from "@/lib/cn";

export function Eyebrow({
  children,
  align = "left",
  className,
}: {
  children: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-3",
        align === "center" && "justify-center",
        className
      )}
    >
      <span className="h-px w-8 bg-clementine/70" />
      <span className="text-[11px] uppercase tracking-[0.28em] text-clementine font-medium">
        {children}
      </span>
      {align === "center" && <span className="h-px w-8 bg-clementine/70" />}
    </div>
  );
}

export function DisplayHeading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "font-editorial font-medium tracking-[-0.02em] text-bone leading-[1.02]",
        "text-[clamp(2.75rem,6.5vw,5.5rem)]",
        className
      )}
    >
      {children}
    </h1>
  );
}

export function Heading({
  as: Tag = "h2",
  size = "lg",
  children,
  className,
}: {
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "xl" | "lg" | "md" | "sm";
  children: React.ReactNode;
  className?: string;
}) {
  const sizes = {
    xl: "text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.06]",
    lg: "text-[clamp(1.85rem,3.2vw,2.9rem)] leading-[1.1]",
    md: "text-2xl sm:text-3xl leading-[1.18]",
    sm: "text-xl sm:text-2xl leading-[1.25]",
  };

  return (
    <Tag
      className={cn(
        "font-editorial font-medium tracking-[-0.015em] text-bone",
        sizes[size],
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function LeadText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-base sm:text-lg text-bone-muted font-light leading-relaxed max-w-2xl",
        className
      )}
    >
      {children}
    </p>
  );
}

export function ScriptureQuote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <blockquote
      className={cn(
        "border-l-2 border-clementine/70 pl-4 font-editorial italic text-lg sm:text-xl text-bone/90 leading-relaxed",
        className
      )}
    >
      {children}
    </blockquote>
  );
}
