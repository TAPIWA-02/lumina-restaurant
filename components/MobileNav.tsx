"use client";

import { useEffect, useState } from "react";
import { nav } from "@/lib/content";

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="relative z-30 flex h-10 w-10 flex-col items-center justify-center gap-1.5"
      >
        <span className={`h-px w-6 bg-cream transition ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
        <span className={`h-px w-6 bg-cream transition ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
      </button>

      <nav
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-20 flex h-svh flex-col items-center justify-center gap-8 bg-ink"
      >
        {nav.map((n) => (
          <a
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className="font-display text-4xl text-cream transition hover:text-gold"
          >
            {n.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
