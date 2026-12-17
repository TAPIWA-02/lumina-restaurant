import Link from "next/link";
import { restaurant } from "@/lib/content";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-gold">Page not found</p>
      <h1 className="mt-4 font-display text-5xl text-cream sm:text-6xl">This table is empty.</h1>
      <p className="mt-6 max-w-md text-cream/60">The page you were looking for isn&apos;t here.</p>
      <Link
        href="/"
        className="mt-10 bg-gold px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90"
      >
        Back to {restaurant.name}
      </Link>
    </main>
  );
}
