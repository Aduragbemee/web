"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR";

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  NGN: { code: "NGN", symbol: "₦", rateFromUsd: 1600, label: "NGN (₦)" },
  USD: { code: "USD", symbol: "$", rateFromUsd: 1, label: "USD ($)" },
  GBP: { code: "GBP", symbol: "£", rateFromUsd: 0.79, label: "GBP (£)" },
  EUR: { code: "EUR", symbol: "€", rateFromUsd: 0.92, label: "EUR (€)" },
};

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (usdAmount: number) => string;
  convert: (usdAmount: number) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const STORAGE_KEY = "ags_currency";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("NGN");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (saved && CURRENCIES[saved]) {
      setCurrencyState(saved);
    }
  }, []);

  function setCurrency(code: CurrencyCode) {
    setCurrencyState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
  }

  function convert(usdAmount: number): number {
    const cfg = CURRENCIES[currency];
    return Number((usdAmount * cfg.rateFromUsd).toFixed(currency === "NGN" ? 0 : 2));
  }

  function formatPrice(usdAmount: number): string {
    const cfg = CURRENCIES[currency];
    const value = convert(usdAmount);
    if (currency === "NGN") {
      return `${cfg.symbol}${Math.round(value).toLocaleString("en-NG")}`;
    }
    return `${cfg.symbol}${value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, formatPrice, convert }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
