import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "subtle";
type ButtonSize = "sm" | "md" | "lg";

const baseStyles =
  "inline-flex items-center justify-center gap-2.5 rounded-md uppercase font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clementine/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-45 disabled:pointer-events-none cursor-pointer";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-clementine text-ink font-semibold hover:bg-glow",
  secondary:
    "bg-bone text-ink font-semibold hover:bg-lemon",
  outline:
    "border border-bone/25 text-bone bg-transparent hover:border-lemon hover:text-lemon",
  subtle:
    "bg-ink-surface border border-bone/12 text-bone hover:border-bone/30 hover:text-lemon",
  ghost:
    "text-bone/80 hover:text-lemon px-0 hover:translate-y-0 tracking-[0.22em]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-[10px] tracking-[0.22em]",
  md: "px-7 py-3.5 text-[11px] tracking-[0.22em]",
  lg: "px-8 py-4 text-xs tracking-[0.24em]",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface LinkButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  external?: boolean;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  external = false,
  className,
  children,
  ...props
}: LinkButtonProps) {
  const classes = cn(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={classes}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
