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
              "border px-5 py-2.5 text-[11px] uppercase tracking-[0.3em] transition duration-500",
              filter === f ? "border-gold bg-gold/15 text-gold" : "border-cream/15 text-cream/60 hover:border-gold/60 hover:text-gold",
            )}
          >
            {f === "all" ? "Everything" : dietary[f]}
          </button>
        ))}
      </div>

      <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
        {menu.map((section) => (
          <div key={section.course}>
            <h3 className="flex items-center gap-4 font-display text-3xl font-light italic text-gold">
              {section.course}
              <span aria-hidden className="h-px flex-1 bg-linear-to-r from-gold/50 to-transparent" />
            </h3>
            <ul className="mt-8 space-y-7">
              {section.dishes.map((dish) => {
                const match = filter === "all" || dish.tags?.includes(filter);
                return (
                  <li
                    key={dish.name}
                    aria-hidden={!match || undefined}
                    className={cn("transition duration-500", !match && "opacity-20 blur-[1px]")}
                  >
                    <p className="flex items-baseline gap-3 text-cream">
                      <span className="font-display text-xl">{dish.name}</span>
                      <span aria-hidden className="flex-1 border-b border-dotted border-cream/20" />
                      <span className="font-display text-xl tabular-nums text-gold">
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
