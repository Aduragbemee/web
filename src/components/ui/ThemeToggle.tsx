"use client";

import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { mode, cycleMode } = useTheme();

  const label =
    mode === "system"
      ? "Theme: System Auto"
      : mode === "dark"
      ? "Theme: Dark (Ink)"
      : "Theme: Light (Bone)";

  return (
    <button
      type="button"
      onClick={cycleMode}
      aria-label={label}
      title={label}
      className="w-10 h-10 rounded-full border border-bone/18 flex items-center justify-center text-bone/80 hover:border-lemon hover:text-lemon transition-colors duration-300 cursor-pointer"
    >
      {mode === "system" ? (
        <Monitor className="w-4 h-4" />
      ) : mode === "dark" ? (
        <Moon className="w-4 h-4" />
      ) : (
        <Sun className="w-4 h-4" />
      )}
    </button>
  );
}
