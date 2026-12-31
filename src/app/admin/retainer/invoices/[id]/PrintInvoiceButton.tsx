"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-md bg-clementine px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:opacity-90 cursor-pointer"
    >
      <Printer className="h-3.5 w-3.5" />
      Print / Save as PDF
    </button>
  );
}
