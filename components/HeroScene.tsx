"use client";

import dynamic from "next/dynamic";

// Three.js is loaded only in the browser and after the page, so it never
// delays the first paint or the text guests came for.
const CandleScene = dynamic(() => import("./CandleScene"), { ssr: false });

export default function HeroScene() {
  return <CandleScene />;
}
