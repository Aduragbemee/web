"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, CheckCircle2, Mail, Sparkles } from "lucide-react";

interface CommunicationModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: "connect" | "newsletter";
}

export function CommunicationModal({
  open,
  onClose,
  defaultTab = "connect",
}: CommunicationModalProps) {
  const [tab, setTab] = useState<"connect" | "newsletter">(defaultTab);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const endpoint = tab === "newsletter" ? "/api/newsletter" : "/api/prayer";
      const payload =
        tab === "newsletter"
          ? { email, name }
          : { name, email, category: "PRAYER", message };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatus("done");
        setEmail("");
        setName("");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-ink-deep/85 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-ink border border-bone/12 shadow-[0_32px_90px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-7 pt-7 pb-5 border-b border-bone/8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-clementine">
                  Direct Desk
                </p>
                <h2 className="mt-1 font-editorial text-3xl text-bone">
                  Connect With Ministry
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full border border-bone/12 flex items-center justify-center text-bone-muted hover:text-bone hover:border-bone/30 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-bone/8 text-[11px] uppercase tracking-[0.22em]">
              <button
                type="button"
                onClick={() => {
                  setTab("connect");
                  setStatus("idle");
                }}
                className={`py-3.5 flex items-center justify-center gap-2 transition cursor-pointer ${
                  tab === "connect"
                    ? "text-lemon border-b-2 border-clementine bg-ink-surface/40"
                    : "text-bone-muted hover:text-bone"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                Send a Note
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("newsletter");
                  setStatus("idle");
                }}
                className={`py-3.5 flex items-center justify-center gap-2 transition cursor-pointer ${
                  tab === "newsletter"
                    ? "text-lemon border-b-2 border-clementine bg-ink-surface/40"
                    : "text-bone-muted hover:text-bone"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Inner Circle
              </button>
            </div>

            {/* Body */}
            <div className="p-7">
              {status === "done" ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="w-10 h-10 text-glow mx-auto mb-3" />
                  <h3 className="font-editorial text-2xl text-bone">
                    {tab === "newsletter"
                      ? "You Are Connected"
                      : "Message Received"}
                  </h3>
                  <p className="mt-2 text-xs text-bone-muted max-w-xs mx-auto leading-relaxed">
                    {tab === "newsletter"
                      ? "You will receive quiet updates on new worship releases and gatherings."
                      : "Thank you for reaching out. Our ministry desk has received your note."}
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 rounded-full border border-bone/20 px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-bone hover:border-lemon hover:text-lemon transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full bg-ink-deep border border-bone/10 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-ink-deep border border-bone/10 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                  />
                  {tab === "connect" && (
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share a message, press inquiry, or prayer request..."
                      className="w-full bg-ink-deep border border-bone/10 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                    />
                  )}
                  {status === "error" && (
                    <p className="text-xs text-clementine">
                      Unable to send right now. Please try again.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-clementine text-ink py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {status === "loading"
                      ? "Sending..."
                      : tab === "newsletter"
                      ? "Join Inner Circle"
                      : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
