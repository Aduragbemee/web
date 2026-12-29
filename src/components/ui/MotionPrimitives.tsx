"use client";

import React from "react";
import { motion } from "framer-motion";
import { themeTokens } from "@/theme/tokens";
import { Eyebrow, Heading, LeadText } from "@/components/ui/Typography";

export function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: themeTokens.motion.slow,
        delay,
        ease: themeTokens.motion.luxuryEase,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}) {
  return (
    <FadeIn
      className={
        align === "center" ? "text-center max-w-2xl mx-auto" : "max-w-2xl"
      }
    >
      <Eyebrow align={align}>{eyebrow}</Eyebrow>
      <Heading as="h2" size="lg" className="mt-3">
        {title}
      </Heading>
      {subtitle && (
        <LeadText
          className={`mt-4 text-sm sm:text-base text-ivory-muted ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {subtitle}
        </LeadText>
      )}
    </FadeIn>
  );
}
