"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, CheckCircle2, Mail, Heart, Sparkles } from "lucide-react";

type ModalTab = "connect" | "prayer" | "newsletter";

interface CommunicationModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: ModalTab;
}

export function CommunicationModal({
  open,
  onClose,
  defaultTab = "connect",
}: CommunicationModalProps) {
  const [tab, setTab] = useState<ModalTab>(defaultTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  function switchTab(next: ModalTab) {
    setTab(next);
    setStatus("idle");
    setErrorMsg("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const endpoint =
        tab === "newsletter"
          ? "/api/newsletter"
          : tab === "prayer"
          ? "/api/prayer"
          : "/api/contact";

      const payload =
        tab === "newsletter"
          ? { email, name }
          : tab === "prayer"
          ? { name, email, category: "PRAYER", message }
          : { name, email, department, message };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("done");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setErrorMsg(data.error || "Please check your details and try again.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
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
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-ink border border-bone/12 shadow-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 sm:px-7 pt-6 pb-5 border-b border-bone/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-clementine font-medium">
                  Aduragbemeee Ministry
                </p>
                <h2 className="mt-1 font-editorial text-3xl text-bone">
                  Communication Desk
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-md border border-bone/12 flex items-center justify-center text-bone-muted hover:text-bone hover:border-bone/30 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3-Tab Switcher */}
            <div className="grid grid-cols-3 border-b border-bone/10 text-[10px] sm:text-[11px] uppercase tracking-[0.18em]">
              {(
                [
                  { id: "connect", label: "Direct Desk", Icon: Mail },
                  { id: "prayer", label: "Prayer", Icon: Heart },
                  { id: "newsletter", label: "Inner Circle", Icon: Sparkles },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchTab(id)}
                  className={`py-3.5 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    tab === id
                      ? "text-clementine border-b-2 border-clementine bg-ink-surface/50 font-semibold"
                      : "text-bone-muted hover:text-bone"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="p-6 sm:p-7">
              {status === "done" ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="w-10 h-10 text-glow mx-auto mb-3" />
                  <h3 className="font-editorial text-3xl text-bone">
                    {tab === "newsletter"
                      ? "You Are Connected"
                      : tab === "prayer"
                      ? "Received in Faith"
                      : "Message Sent"}
                  </h3>
                  <p className="mt-2 text-xs text-bone-muted max-w-xs mx-auto leading-relaxed">
                    {tab === "newsletter"
                      ? "You will receive quiet updates on new worship releases and gatherings."
                      : tab === "prayer"
                      ? "Our intercession team is standing in prayer with you."
                      : "Thank you for reaching out. Our management desk will respond shortly."}
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 rounded-md border border-bone/20 px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-bone hover:border-clementine transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-4">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      tab === "prayer"
                        ? "Email Address (optional)"
                        : "Email Address"
                    }
                    className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                  />

                  {tab === "connect" && (
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone focus:outline-none focus:border-clementine"
                    >
                      <option>General Inquiry</option>
                      <option>Press &amp; Media</option>
                      <option>Bookings Desk</option>
                    </select>
                  )}

                  {tab !== "newsletter" && (
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        tab === "prayer"
                          ? "Share your confidential prayer request..."
                          : "How can our management desk assist you?"
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/12 px-4 py-3 text-sm text-bone placeholder:text-bone-muted/60 focus:outline-none focus:border-clementine"
                    />
                  )}

                  {errorMsg && (
                    <p className="text-xs text-clementine">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-clementine text-ink py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    {status === "loading"
                      ? "Sending..."
                      : tab === "newsletter"
                      ? "Join Inner Circle"
                      : tab === "prayer"
                      ? "Submit Prayer Request"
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
