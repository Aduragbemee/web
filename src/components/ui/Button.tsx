import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "subtle";
type ButtonSize = "sm" | "md" | "lg";

const baseStyles =
  "inline-flex items-center justify-center gap-2.5 uppercase font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] disabled:opacity-45 disabled:pointer-events-none cursor-pointer";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#D4AF37] via-[#E2C25E] to-[#C8A12E] text-[#09090B] font-semibold shadow-[0_0_24px_rgba(212,175,55,0.18)] hover:shadow-[0_0_32px_rgba(212,175,55,0.34)] hover:brightness-105",
  secondary:
    "bg-[#F5F2EB] text-[#09090B] font-semibold hover:bg-[#E8D08B]",
  outline:
    "border border-[#D4AF37]/60 text-[#E8D08B] bg-transparent hover:bg-[#D4AF37] hover:text-[#09090B] hover:border-[#D4AF37]",
  subtle:
    "bg-[#18181F] border border-white/10 text-[#F5F2EB] hover:border-[#D4AF37]/50 hover:text-[#E8D08B]",
  ghost:
    "text-[#E8D08B] hover:text-[#F5F2EB] px-0 tracking-[0.22em]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-[10px] tracking-[0.2em]",
  md: "px-6 py-3.5 text-[11px] tracking-[0.22em]",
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
