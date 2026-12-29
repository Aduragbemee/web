"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2, ShieldCheck, Heart } from "lucide-react";
import { useCurrency, CURRENCIES } from "@/context/CurrencyContext";
import { CurrencySelector } from "@/components/ui/CurrencySelector";

interface PartnershipModalProps {
  open: boolean;
  onClose: () => void;
  initialTier?: string;
  initialUsdAmount?: number;
}

export function PartnershipModal({
  open,
  onClose,
  initialTier = "Worship Partner",
  initialUsdAmount = 50,
}: PartnershipModalProps) {
  const { currency, convert } = useCurrency();
  const [frequency, setFrequency] = useState<"MONTHLY" | "ONE_TIME">("MONTHLY");
  const [amount, setAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<
    "PAYSTACK" | "BANK_TRANSFER" | "CARD_INTERNATIONAL"
  >("PAYSTACK");
  const [partnerName, setPartnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [referenceCode, setReferenceCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (open) {
      setAmount(initialUsdAmount > 0 ? String(convert(initialUsdAmount)) : "");
      setStatus("idle");
      setErrorMsg("");
    }
  }, [open, initialUsdAmount, currency, convert]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/payments/partnership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerName,
          email,
          phone,
          tier: initialTier,
          frequency,
          currency,
          amount: Number(amount),
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.authorizationUrl) {
          window.location.href = data.authorizationUrl;
          return;
        }
        setReferenceCode(data.referenceCode);
        setStatus("done");
      } else {
        setErrorMsg(data.error || "Please check all required fields.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  const symbol = CURRENCIES[currency].symbol;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-ink-deep/85 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-ink border border-bone/15 shadow-xl overflow-hidden max-h-[92svh] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-bone/10">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-clementine font-medium">
                  <Heart className="w-3 h-3" />
                  {initialTier}
                </p>
                <h2 className="mt-1 font-editorial text-3xl text-bone">
                  Ministry Partnership
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-md border border-bone/12 flex items-center justify-center text-bone-muted hover:text-bone cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {status === "done" ? (
                <div className="py-8 text-center space-y-4">
                  <CheckCircle2 className="w-11 h-11 text-glow mx-auto" />
                  <h3 className="font-editorial text-3xl text-bone">
                    Partnership Logged
                  </h3>
                  <p className="text-xs text-bone-muted max-w-xs mx-auto leading-relaxed">
                    Thank you, <strong className="text-bone">{partnerName}</strong>.
                    Your {frequency === "MONTHLY" ? "monthly" : "one-time"}{" "}
                    partnership of{" "}
                    <strong className="text-bone">
                      {symbol}
                      {Number(amount).toLocaleString()}
                    </strong>{" "}
                    has been recorded. Use this reference for payment narration:
                  </p>
                  <div className="inline-block rounded-md bg-ink-deep border border-clementine/40 px-5 py-2.5 font-mono text-base text-clementine tracking-widest">
                    {referenceCode}
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={onClose}
                      className="rounded-md border border-bone/20 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-bone hover:border-clementine cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-4">
                  {/* Frequency Toggle */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: "MONTHLY", label: "Monthly Partner" },
                        { id: "ONE_TIME", label: "One-Time Seed" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFrequency(opt.id)}
                        className={`rounded-md py-2.5 text-[11px] uppercase tracking-[0.18em] transition cursor-pointer ${
                          frequency === opt.id
                            ? "bg-clementine text-ink font-semibold"
                            : "bg-ink-deep border border-bone/12 text-bone-muted"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Currency & Amount */}
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-5">
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        Currency
                      </label>
                      <CurrencySelector className="w-full py-3" />
                    </div>
                    <div className="col-span-7">
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        Amount ({symbol})
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                      />
                    </div>
                  </div>

                  {/* Payment Channel */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                      Payment Channel
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as
                            | "PAYSTACK"
                            | "BANK_TRANSFER"
                            | "CARD_INTERNATIONAL"
                        )
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    >
                      <option value="PAYSTACK">
                        Paystack (NGN Cards / Bank Transfer / USSD)
                      </option>
                      <option value="BANK_TRANSFER">
                        Direct Ministry Bank Transfer
                      </option>
                      <option value="CARD_INTERNATIONAL">
                        International Card (Visa / Mastercard)
                      </option>
                    </select>
                  </div>

                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Full Name / Organization *"
                    className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone (Optional)"
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-clementine">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full rounded-md bg-clementine text-ink py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                  >
                    {status === "loading"
                      ? "Initializing Payment..."
                      : Number(amount) > 0
                      ? `Complete Partnership · ${symbol}${Number(
                          amount
                        ).toLocaleString()}`
                      : "Complete Partnership"}
                  </button>

                  <p className="text-[11px] text-bone-muted flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-glow shrink-0" />
                    Encrypted &amp; logged directly with ministry finance desk
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
