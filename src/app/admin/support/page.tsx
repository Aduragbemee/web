"use client";

import React, { useEffect, useState } from "react";
import { Send, CheckCircle2, MessageCircle } from "lucide-react";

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
  updatedAt: string;
  messages: SupportMsg[];
}

export default function AdminSupportPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/support");
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations || []);
      if (!selectedId && data.conversations?.[0]) {
        setSelectedId(data.conversations[0].id);
      }
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          0906 Technologies · Real-Time Support Desk
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Live Support Inbox
        </h1>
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
              Select a conversation to view messages and send a live reply.
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-bone/10 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-bone">
                    {active.visitorName || "Visitor"} · {active.topic}
                  </p>
                  <p className="text-xs text-bone-muted">
                    {active.visitorEmail || active.sessionToken}
                  </p>
                </div>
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
