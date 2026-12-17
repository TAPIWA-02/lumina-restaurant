"use client";

import { useSyncExternalStore } from "react";
import { openStatus } from "@/lib/booking";

// Re-check every minute. The server renders nothing, so the badge always
// shows the visitor's current moment in restaurant time, never a stale one.
const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
};
const minuteKey = () => Math.floor(Date.now() / 60_000);

export default function OpenStatus({ className = "" }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, minuteKey, () => null);
  if (minute === null) return null;
  const status = openStatus(new Date(minute * 60_000));

  return (
    <span className={`inline-flex items-center gap-2 text-xs tracking-wide ${className}`}>
      <span className="relative flex h-2 w-2">
        {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${status.open ? "bg-emerald-400" : "bg-cream/40"}`} />
      </span>
      {status.label}
    </span>
  );
}
