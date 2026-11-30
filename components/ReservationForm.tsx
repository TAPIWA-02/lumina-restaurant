"use client";

import { useActionState, useEffect, useRef } from "react";
import { createReservation, type ReservationState } from "@/app/actions";
import { cn } from "@/lib/utils";

const initialState: ReservationState = { status: "idle", message: "" };

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-cream/70">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-300">{error}</span>}
    </label>
  );
}

const input =
  "w-full rounded-none border border-cream/20 bg-white/5 px-4 py-3 text-cream placeholder:text-cream/40 outline-none transition focus:border-gold focus:bg-white/10";

export default function ReservationForm() {
  const [state, formAction, pending] = useActionState(createReservation, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // Block past dates in the picker, using the visitor's local date.
  useEffect(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    if (dateRef.current) dateRef.current.min = d.toISOString().slice(0, 10);
  }, []);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Full name" error={state.errors?.name}>
          <input name="name" autoComplete="name" required minLength={2} maxLength={100} className={cn(input, state.errors?.name && "border-red-300")} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Email" error={state.errors?.email}>
          <input type="email" name="email" autoComplete="email" required className={cn(input, state.errors?.email && "border-red-300")} />
        </Field>
      </div>
      <Field label="Date" error={state.errors?.date}>
        <input type="date" name="date" ref={dateRef} required className={cn(input, "[color-scheme:dark]", state.errors?.date && "border-red-300")} />
      </Field>
      <Field label="Guests" error={state.errors?.guests}>
        <select name="guests" required defaultValue="2" className={cn(input, "[color-scheme:dark]", state.errors?.guests && "border-red-300")}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </Field>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="w-full bg-gold px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90 disabled:opacity-60"
        >
          {pending ? "Booking…" : "Request a table"}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={cn("mt-4 min-h-6 text-sm", state.status === "success" ? "text-gold" : "text-red-300")}
        >
          {state.message}
        </p>
      </div>
    </form>
  );
}
