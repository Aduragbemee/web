"use client";

import React, { useState, useEffect } from "react";

export const COUNTRY_DIAL_CODES = [
  { iso: "NG", label: "🇳🇬 +234", code: "+234", country: "Nigeria" },
  { iso: "GB", label: "🇬🇧 +44", code: "+44", country: "United Kingdom" },
  { iso: "US", label: "🇺🇸 +1", code: "+1", country: "United States" },
  { iso: "CA", label: "🇨🇦 +1", code: "+1", country: "Canada" },
  { iso: "GH", label: "🇬🇭 +233", code: "+233", country: "Ghana" },
  { iso: "ZA", label: "🇿🇦 +27", code: "+27", country: "South Africa" },
  { iso: "KE", label: "🇰🇪 +254", code: "+254", country: "Kenya" },
  { iso: "AE", label: "🇦🇪 +971", code: "+971", country: "UAE" },
  { iso: "DE", label: "🇩🇪 +49", code: "+49", country: "Germany" },
  { iso: "FR", label: "🇫🇷 +33", code: "+33", country: "France" },
  { iso: "IE", label: "🇮🇪 +353", code: "+353", country: "Ireland" },
  { iso: "NL", label: "🇳🇱 +31", code: "+31", country: "Netherlands" },
  { iso: "AU", label: "🇦🇺 +61", code: "+61", country: "Australia" },
] as const;

interface PhoneInputProps {
  value: string;
  onChange: (fullValue: string) => void;
  hasError?: boolean;
  placeholder?: string;
}

export function PhoneInput({
  value,
  onChange,
  hasError = false,
  placeholder = "801 234 5678",
}: PhoneInputProps) {
  const [dialCode, setDialCode] = useState<string>("+234");
  const [localNumber, setLocalNumber] = useState<string>("");

  // Sync external resets (e.g. form cleared after submission)
  useEffect(() => {
    if (!value) {
      setLocalNumber("");
    }
  }, [value]);

  function handleCodeChange(nextCode: string) {
    setDialCode(nextCode);
    const cleaned = localNumber.trim();
    onChange(cleaned ? `${nextCode} ${cleaned}` : "");
  }

  function handleNumberChange(raw: string) {
    // Allow only digits, spaces, and hyphens
    const sanitized = raw.replace(/[^\d\s-]/g, "");
    setLocalNumber(sanitized);
    const cleaned = sanitized.trim();
    onChange(cleaned ? `${dialCode} ${cleaned}` : "");
  }

  const borderClass = hasError
    ? "border-clementine"
    : "border-bone/15 focus:border-clementine";

  return (
    <div className="flex gap-2">
      <select
        aria-label="Country dial code"
        value={dialCode}
        onChange={(e) => handleCodeChange(e.target.value)}
        className={`w-28 sm:w-32 shrink-0 rounded-md bg-ink-deep border px-2.5 py-3 text-sm text-bone focus:outline-none transition-colors ${borderClass}`}
      >
        {COUNTRY_DIAL_CODES.map((c) => (
          <option key={`${c.iso}-${c.code}`} value={c.code}>
            {c.label}
          </option>
        ))}
      </select>

      <input
        type="tel"
        inputMode="tel"
        value={localNumber}
        onChange={(e) => handleNumberChange(e.target.value)}
        placeholder={placeholder}
        className={`flex-1 min-w-0 rounded-md bg-ink-deep border px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none transition-colors ${borderClass}`}
      />
    </div>
  );
}
