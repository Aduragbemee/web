"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, LogOut, ShieldCheck } from "lucide-react";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const WARNING_BEFORE_MS = 2 * 60 * 1000; // Show warning 2 minutes before logout
const STORAGE_KEY = "ags_admin_last_activity";
const LOGOUT_EVENT_KEY = "ags_admin_logout_broadcast";

export function SessionIdleGuard() {
  const router = useRouter();
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const lastActivityRef = useRef<number>(Date.now());
  const loggingOutRef = useRef(false);

  const performLogout = useCallback(
    async (broadcast = true) => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      setShowWarning(false);
      try {
        if (broadcast) {
          localStorage.setItem(LOGOUT_EVENT_KEY, String(Date.now()));
        }
        await fetch("/api/admin/auth/logout", { method: "POST" });
      } catch {
        // Ignore network errors during logout
      } finally {
        router.replace("/admin/login?reason=timeout");
        router.refresh();
      }
    },
    [router]
  );

  const recordActivity = useCallback(() => {
    if (loggingOutRef.current) return;
    const now = Date.now();
    // Throttle writes to once every 5 seconds unless warning is currently open
    if (!showWarning && now - lastActivityRef.current < 5000) return;
    lastActivityRef.current = now;
    try {
      localStorage.setItem(STORAGE_KEY, String(now));
    } catch {
      // Ignore storage quota errors
    }
  }, [showWarning]);

  const handleStaySignedIn = useCallback(async () => {
    const now = Date.now();
    lastActivityRef.current = now;
    setShowWarning(false);
    try {
      localStorage.setItem(STORAGE_KEY, String(now));
      const res = await fetch("/api/admin/auth/keepalive", { method: "POST" });
      if (res.status === 401) {
        await performLogout(true);
      }
    } catch {
      // Keep local timer refreshed
    }
  }, [performLogout]);

  useEffect(() => {
    // Initialize activity timestamp
    const now = Date.now();
    lastActivityRef.current = now;
    try {
      localStorage.setItem(STORAGE_KEY, String(now));
    } catch {
      // Ignore
    }

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    const onActivity = () => {
      // Only auto-reset if the warning modal is NOT showing (user must click Stay Signed In once warned)
      if (!showWarning) {
        recordActivity();
      }
    };

    for (const ev of events) {
      window.addEventListener(ev, onActivity, { passive: true });
    }

    // Cross-tab synchronization
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        const ts = Number(e.newValue);
        if (!Number.isNaN(ts) && ts > lastActivityRef.current) {
          lastActivityRef.current = ts;
          setShowWarning(false);
        }
      } else if (e.key === LOGOUT_EVENT_KEY) {
        performLogout(false);
      }
    };
    window.addEventListener("storage", onStorage);

    // Check idle state every second
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const remaining = IDLE_TIMEOUT_MS - elapsed;

      if (remaining <= 0) {
        window.clearInterval(interval);
        performLogout(true);
      } else if (remaining <= WARNING_BEFORE_MS) {
        setShowWarning(true);
        setSecondsLeft(Math.ceil(remaining / 1000));
      } else {
        setShowWarning(false);
      }
    }, 1000);

    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, onActivity);
      }
      window.removeEventListener("storage", onStorage);
      window.clearInterval(interval);
    };
  }, [performLogout, recordActivity, showWarning]);

  if (!showWarning) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idle-modal-title"
      className="fixed inset-0 z-100 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-ink-surface border border-clementine/35 shadow-2xl overflow-hidden">
        <div className="h-0.75 w-full bg-linear-to-r from-[#061C1C] via-clementine to-[#E6B422]" />
        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-clementine/15 border border-clementine/30 flex items-center justify-center text-clementine shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-clementine font-semibold">
                Session Security
              </p>
              <h2
                id="idle-modal-title"
                className="mt-1 font-editorial text-2xl text-bone"
              >
                Still there?
              </h2>
              <p className="mt-1.5 text-xs text-bone-muted leading-relaxed">
                For your security, you will be signed out automatically due to
                inactivity in{" "}
                <span className="font-mono font-semibold text-bone">
                  {mins}:{secs}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleStaySignedIn}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-clementine text-ink px-4 py-2.5 text-xs font-semibold hover:bg-glow transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Stay Signed In
            </button>
            <button
              type="button"
              onClick={() => performLogout(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-bone/15 px-4 py-2.5 text-xs font-medium text-bone-muted hover:text-bone hover:border-bone/30 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
