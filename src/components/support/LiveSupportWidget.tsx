"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X, Send, Headphones, RotateCcw } from "lucide-react";

interface ChatMsg {
  id: string;
  sender: "VISITOR" | "BOT" | "AGENT";
  content: string;
  createdAt: string;
}

const QUICK_TOPICS = [
  "Book Ministration",
  "Store & Orders",
  "Partnership",
  "Prayer Request",
  "Speak to Management",
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function LiveSupportWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [convStatus, setConvStatus] = useState<string>("BOT_ACTIVE");
  const [hasEmail, setHasEmail] = useState(false);
  const [followUpEmail, setFollowUpEmail] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Real-time SSE connection via secure httpOnly cookie
  useEffect(() => {
    if (!open) return;

    const es = new EventSource("/api/support/stream");

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        if (data.status) setConvStatus(data.status);
        if (data.visitorEmail) setHasEmail(true);
      } catch {
        // ignore parse errors
      }
    };

    return () => {
      es.close();
    };
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, sending]);

  if (pathname?.startsWith("/admin")) return null;

  async function startNewChat() {
    await fetch("/api/support/chat", { method: "DELETE" });
    setMessages([]);
    setConvStatus("BOT_ACTIVE");
    setHasEmail(false);
    setFollowUpEmail("");
  }

  async function saveFollowUpEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!followUpEmail.trim()) return;
    const res = await fetch("/api/support/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorEmail: followUpEmail.trim() }),
    });
    if (res.ok) {
      setHasEmail(true);
      setFollowUpEmail("");
    }
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInput("");
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status) setConvStatus(data.status);
        setMessages((prev) => {
          const next = [...prev];
          if (
            data.visitorMessage &&
            !next.some((m) => m.id === data.visitorMessage.id)
          ) {
            next.push(data.visitorMessage);
          }
          if (
            data.botMessage &&
            !next.some((m) => m.id === data.botMessage.id)
          ) {
            next.push(data.botMessage);
          }
          return next;
        });
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Sleek Circular Floating Chat Icon */}
      <div className="fixed bottom-5 right-5 z-40">
        <motion.button
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close live support" : "Open live support"}
          className="relative w-14 h-14 rounded-full bg-clementine text-ink flex items-center justify-center shadow-lg hover:bg-glow transition-colors duration-300 cursor-pointer"
        >
          {!open && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lemon opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-lemon border-2 border-ink" />
            </span>
          )}
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X className="w-6 h-6" />
              </motion.span>
            ) : (
              <motion.span
                key="chat"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageCircle className="w-6 h-6 fill-current" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Modern Real-Time Support Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-22 right-4 left-4 sm:left-auto sm:right-5 z-50 sm:w-96 rounded-2xl bg-ink border border-bone/15 shadow-2xl overflow-hidden flex flex-col max-h-[76svh]"
          >
            {/* Premium Header */}
            <div className="px-5 py-4 bg-ink-surface border-b border-bone/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full bg-ink border border-bone/15 flex items-center justify-center shrink-0">
                  {convStatus === "NEEDS_HUMAN" ? (
                    <Headphones className="w-4 h-4 text-clementine" />
                  ) : (
                    <span className="font-editorial italic text-xl text-lemon leading-none">
                      A
                    </span>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-ink-surface" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-bone leading-tight">
                    Aduragbemeee Support
                  </p>
                  <p className="text-[11px] text-bone-muted mt-0.5">
                    {convStatus === "NEEDS_HUMAN"
                      ? "Connected to Management"
                      : "Online · Typically replies instantly"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={startNewChat}
                    aria-label="Start new chat"
                    title="Start new chat"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-bone-muted hover:text-bone hover:bg-ink-deep transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close support"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-bone-muted hover:text-bone hover:bg-ink-deep transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 min-h-68 bg-ink-deep/40">
              {/* Welcome Bubble */}
              <div className="flex items-end gap-2.5">
                <div className="w-7 h-7 rounded-full bg-ink-surface border border-bone/12 flex items-center justify-center shrink-0">
                  <span className="font-editorial italic text-sm text-lemon">
                    A
                  </span>
                </div>
                <div className="rounded-2xl rounded-bl-sm bg-ink-surface border border-bone/10 px-4 py-3 text-xs text-bone/90 leading-relaxed max-w-[82%]">
                  Peace to you. How can we help today? Ask about inviting the
                  ministry, music, store orders, partnership, or prayer.
                </div>
              </div>

              {messages.map((m) => {
                const isVisitor = m.sender === "VISITOR";
                return (
                  <div
                    key={m.id}
                    className={`flex items-end gap-2.5 ${
                      isVisitor ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isVisitor && (
                      <div className="w-7 h-7 rounded-full bg-ink-surface border border-bone/12 flex items-center justify-center shrink-0">
                        <span className="font-editorial italic text-sm text-lemon">
                          A
                        </span>
                      </div>
                    )}
                    <div className="max-w-[82%]">
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                          isVisitor
                            ? "rounded-br-sm bg-clementine text-ink font-medium"
                            : m.sender === "AGENT"
                            ? "rounded-bl-sm bg-ink-surface border border-glow/50 text-bone"
                            : "rounded-bl-sm bg-ink-surface border border-bone/10 text-bone/90"
                        }`}
                      >
                        {m.sender === "AGENT" && (
                          <span className="block text-[9px] uppercase tracking-[0.2em] text-glow mb-1 font-semibold">
                            Management Team
                          </span>
                        )}
                        {m.content}
                      </div>
                      <span
                        className={`block text-[10px] text-bone-muted/70 mt-1 ${
                          isVisitor ? "text-right" : "text-left"
                        }`}
                      >
                        {formatTime(m.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-end gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-ink-surface border border-bone/12 flex items-center justify-center shrink-0">
                    <span className="font-editorial italic text-sm text-lemon">
                      A
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm bg-ink-surface border border-bone/10 px-4 py-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-bone-muted animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-bone-muted animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-bone-muted animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Topic Chips */}
            {messages.length === 0 && (
              <div className="px-4 py-3 bg-ink-deep/40 border-t border-bone/8 flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => sendMessage(topic)}
                    className="rounded-full bg-ink-surface border border-bone/12 px-3 py-1.5 text-[11px] text-bone/85 hover:border-clementine hover:text-lemon transition cursor-pointer"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            )}

            {/* Optional Email Capture on Human Escalation */}
            {convStatus === "NEEDS_HUMAN" && !hasEmail && (
              <form
                onSubmit={saveFollowUpEmail}
                className="px-4 py-2.5 bg-ink-surface border-t border-bone/10 flex items-center gap-2"
              >
                <input
                  type="email"
                  required
                  value={followUpEmail}
                  onChange={(e) => setFollowUpEmail(e.target.value)}
                  placeholder="Email for follow-up (optional)"
                  className="flex-1 rounded-md bg-ink-deep border border-bone/15 px-3 py-1.5 text-[11px] text-bone focus:outline-none focus:border-clementine"
                />
                <button
                  type="submit"
                  className="rounded-md bg-clementine text-ink px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}

            {/* Integrated Pill Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t border-bone/10 bg-ink"
            >
              <div className="flex items-center gap-2 rounded-full bg-ink-deep border border-bone/15 focus-within:border-clementine px-4 py-1.5 transition-colors">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 bg-transparent py-1.5 text-xs text-bone placeholder:text-bone-muted/60 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="w-8 h-8 rounded-full bg-clementine text-ink flex items-center justify-center hover:bg-glow transition disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
