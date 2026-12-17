"use client";

import { useState } from "react";
import { currency, dietary, menu, type Tag } from "@/lib/content";
import { cn } from "@/lib/utils";

const filters: (Tag | "all")[] = ["all", "V", "VG", "GF"];

export default function MenuSection() {
  const [filter, setFilter] = useState<Tag | "all">("all");

  return (
    <>
      <div role="group" aria-label="Filter the menu" className="mt-10 flex flex-wrap justify-center gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "border px-4 py-2 text-xs uppercase tracking-[0.2em] transition",
              filter === f ? "border-gold bg-gold text-ink" : "border-cream/20 text-cream/70 hover:border-gold hover:text-gold",
            )}
          >
            {f === "all" ? "Everything" : dietary[f]}
          </button>
        ))}
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-3">
        {menu.map((section) => (
          <div key={section.course}>
            <h3 className="border-b border-gold/40 pb-3 font-display text-2xl text-gold">{section.course}</h3>
            <ul className="mt-6 space-y-6">
              {section.dishes.map((dish) => {
                const match = filter === "all" || dish.tags?.includes(filter);
                return (
                  <li
                    key={dish.name}
                    aria-hidden={!match || undefined}
                    className={cn("transition duration-500", !match && "opacity-20 blur-[1px]")}
                  >
                    <p className="flex items-baseline gap-3 text-cream">
                      <span>{dish.name}</span>
                      <span aria-hidden className="flex-1 border-b border-dotted border-cream/20" />
                      <span className="tabular-nums text-cream/80">
                        {currency}
                        {dish.price}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-cream/60">
                      {dish.detail}
                      {dish.tags?.map((t) => (
                        <abbr
                          key={t}
                          title={dietary[t]}
                          className="ml-2 inline-block border border-gold/40 px-1.5 text-[10px] tracking-wider text-gold no-underline"
                        >
                          {t}
                        </abbr>
                      ))}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
