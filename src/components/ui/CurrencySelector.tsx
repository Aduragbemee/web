"use client";

import React from "react";
import {
  useCurrency,
  CURRENCIES,
  type CurrencyCode,
} from "@/context/CurrencyContext";

export function CurrencySelector({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();

  return (
    <select
      aria-label="Select currency"
      value={currency}
      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
      className={`rounded-md bg-ink-surface border border-bone/15 px-3 py-2 text-xs text-bone focus:outline-none focus:border-clementine ${className}`}
    >
      {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
        <option key={code} value={code}>
          {CURRENCIES[code].label}
        </option>
      ))}
    </select>
  );
}
