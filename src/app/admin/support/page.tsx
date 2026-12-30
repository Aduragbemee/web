"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Send,
  CheckCircle2,
  MessageCircle,
  Bell,
  BellOff,
  UserCheck,
} from "lucide-react";

interface SupportMsg {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  sessionToken: string;
  visitorName: string | null;
  visitorEmail: string | null;
  topic: string;
  status: string;
  assignedAgentName: string | null;
  assignedAgentEmail: string | null;
  updatedAt: string;
  messages: SupportMsg[];
}

function playAlertChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.26);
    });
  } catch {
    // ignore autoplay restriction
  }
}

export default function AdminSupportPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevMsgCountRef = useRef<number>(-1);

  async function load() {
    const res = await fetch("/api/admin/support");
    if (res.ok) {
      const data = await res.json();
      const list: Conversation[] = data.conversations || [];
      setConversations(list);

      const totalVisitorMsgs = list.reduce(
        (sum, c) =>
          sum + c.messages.filter((m) => m.sender === "VISITOR").length,
        0
      );

      if (
        prevMsgCountRef.current !== -1 &&
        totalVisitorMsgs > prevMsgCountRef.current
      ) {
        if (soundEnabled) playAlertChime();
        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification("New Live Support Message — Aduragbemeee", {
            body: "A visitor is waiting for a reply in the Live Support Inbox.",
          });
        }
      }
      prevMsgCountRef.current = totalVisitorMsgs;

      if (!selectedId && list[0]) {
        setSelectedId(list[0].id);
      }
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundEnabled]);

  function enableNotifications() {
    setSoundEnabled(true);
    playAlertChime();
    if (typeof window !== "undefined" && "Notification" in window) {
      void Notification.requestPermission();
    }
  }

  const active = conversations.find((c) => c.id === selectedId) || null;

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: active.id, content: reply }),
      });
      if (res.ok) {
        setReply("");
        load();
      }
    } finally {
      setSending(false);
    }
  }

  async function claimChat(id: string) {
    await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, claim: true }),
    });
    load();
  }

  async function markResolved(id: string) {
    await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "RESOLVED" }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
            0906 Technologies · Real-Time Support Desk
          </p>
          <h1 className="font-editorial text-4xl text-bone">
            Live Support Inbox
          </h1>
        </div>

        <button
          onClick={() =>
            soundEnabled ? setSoundEnabled(false) : enableNotifications()
          }
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs uppercase tracking-[0.18em] transition cursor-pointer ${
            soundEnabled
              ? "border-clementine/50 bg-clementine/15 text-lemon"
              : "border-bone/15 text-bone-muted"
          }`}
        >
          {soundEnabled ? (
            <>
              <Bell className="w-3.5 h-3.5" />
              Alerts &amp; Chime On
            </>
          ) : (
            <>
              <BellOff className="w-3.5 h-3.5" />
              Alerts Muted
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-120">
        {/* Conversation List */}
        <div className="lg:col-span-4 rounded-xl bg-ink-surface gold-border divide-y divide-bone/10 overflow-y-auto max-h-145">
          {conversations.length === 0 ? (
            <div className="p-6 text-xs text-bone-muted flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              No live support conversations yet.
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`w-full p-4 text-left transition cursor-pointer ${
                  selectedId === c.id
                    ? "bg-ink-deep border-l-2 border-clementine"
                    : "hover:bg-ink-deep/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-bone truncate">
                    {c.visitorName || c.sessionToken.slice(0, 14)}
                  </span>
                  <span
                    className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded ${
                      c.status === "NEEDS_HUMAN"
                        ? "bg-clementine text-ink font-semibold"
                        : c.status === "RESOLVED"
                        ? "bg-bone/10 text-bone-muted"
                        : "bg-glow/15 text-lemon"
                    }`}
                  >
                    {c.status.replace("_", " ")}
                  </span>
                </div>
                {c.assignedAgentName && (
                  <p className="mt-1 text-[10px] text-glow truncate">
                    Assigned: {c.assignedAgentName}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-bone-muted truncate">
                  {c.messages[c.messages.length - 1]?.content || "No messages"}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Active Thread */}
        <div className="lg:col-span-8 rounded-xl bg-ink-surface gold-border flex flex-col justify-between overflow-hidden max-h-145">
          {!active ? (
            <div className="p-10 text-center text-xs text-bone-muted">
              Select a conversation to claim, view messages, and reply live.
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-bone/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-bone">
                    {active.visitorName || "Visitor"} · {active.topic}
                  </p>
                  <p className="text-xs text-bone-muted">
                    {active.assignedAgentName
                      ? `Assigned to ${active.assignedAgentName}`
                      : "Unassigned"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => claimChat(active.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-3 py-1.5 text-xs text-bone hover:border-lemon cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-lemon" />
                    Claim
                  </button>
                  {active.status !== "RESOLVED" && (
                    <button
                      onClick={() => markResolved(active.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-3 py-1.5 text-xs text-bone hover:border-clementine cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-glow" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${
                      m.sender === "AGENT" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`rounded-lg px-4 py-2.5 text-xs max-w-[80%] ${
                        m.sender === "AGENT"
                          ? "bg-clementine text-ink font-medium"
                          : m.sender === "BOT"
                          ? "bg-ink-deep border border-bone/10 text-bone-muted"
                          : "bg-ink border border-bone/15 text-bone"
                      }`}
                    >
                      <span className="block text-[9px] uppercase tracking-wider opacity-75 mb-0.5">
                        {m.sender}
                      </span>
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-bone/10 bg-ink-deep flex gap-2"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type a live reply to this visitor..."
                  className="flex-1 rounded-md bg-ink border border-bone/15 px-4 py-2.5 text-xs text-bone focus:outline-none focus:border-clementine"
                />
                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-clementine text-ink px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-45"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
