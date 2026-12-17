"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// Three.js loads only in the browser and after the page, so it never delays
// the first paint or the text guests came for.
const CandleScene = dynamic(() => import("./CandleScene"), { ssr: false });
const WineGlassScene = dynamic(() => import("./WineGlassScene"), { ssr: false });

export default function HeroScene() {
  return <CandleScene />;
}

/** The wine glass, loaded only once its section is about to scroll into view. */
export function CellarScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // The mask feathers the canvas edges into the page.
    <div ref={ref} className="absolute inset-0 [mask-image:radial-gradient(closest-side,black_65%,transparent)]">
      {near && <WineGlassScene />}
    </div>
  );
}
