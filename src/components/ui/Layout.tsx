import React from "react";
import { cn } from "@/lib/cn";
import { Eyebrow, Heading, LeadText } from "@/components/ui/Typography";

export function Container({
  size = "xl",
  className,
  children,
}: {
  size?: "md" | "lg" | "xl";
  className?: string;
  children: React.ReactNode;
}) {
  const widths = {
    md: "max-w-4xl",
    lg: "max-w-6xl",
    xl: "max-w-7xl",
  };
  return (
    <div className={cn("mx-auto w-full px-5 sm:px-8", widths[size], className)}>
      {children}
    </div>
  );
}

export function Section({
  tone = "obsidian",
  spacing = "lg",
  bordered = true,
  className,
  children,
}: {
  tone?: "obsidian" | "charcoal" | "gradient";
  spacing?: "sm" | "md" | "lg";
  bordered?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const tones = {
    obsidian: "bg-[#09090B]",
    charcoal: "bg-[#0D0D12]",
    gradient: "bg-gradient-to-b from-[#0D0D12] via-[#12100B] to-[#09090B]",
  };
  const paddings = {
    sm: "py-14",
    md: "py-20",
    lg: "py-24 sm:py-28",
  };
  return (
    <section
      className={cn(
        tones[tone],
        paddings[spacing],
        bordered && "border-t border-white/[0.06]",
        className
      )}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14",
        className
      )}
    >
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading as="h1" size="xl" className="mt-3">
          {title}
        </Heading>
        {subtitle && <LeadText className="mt-4">{subtitle}</LeadText>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
