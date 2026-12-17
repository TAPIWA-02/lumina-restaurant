"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/actions";
import { cn } from "@/lib/utils";

const initial: SubscribeState = { status: "idle", message: "" };

export default function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, initial);

  return (
    <form action={action} noValidate className="relative mx-auto w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email"
          aria-invalid={state.status === "error" || undefined}
          className="flex-1 border border-cream/20 bg-white/5 px-4 py-3 text-cream placeholder:text-cream/40 outline-none transition focus:border-gold"
        />
        <button
          type="submit"
          disabled={pending}
          className="bg-gold px-6 py-3 text-sm uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90 disabled:opacity-60"
        >
          {pending ? "Joining…" : "Join"}
        </button>
      </div>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p role="status" aria-live="polite" className={cn("mt-3 min-h-5 text-sm", state.status === "success" ? "text-gold" : "text-red-300")}>
        {state.message}
      </p>
    </form>
  );
}
