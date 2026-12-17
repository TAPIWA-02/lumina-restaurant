"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createReservation, type ReservationState } from "@/app/actions";
import { BOOKING_WINDOW_DAYS, MAX_GUESTS, isClosedOn, slotsFor } from "@/lib/booking";
import { cn } from "@/lib/utils";

const initialState: ReservationState = { status: "idle", message: "", key: 0 };

const input =
  "w-full rounded-none border border-cream/20 bg-white/5 px-4 py-3 text-cream placeholder:text-cream/40 outline-none transition focus:border-gold focus:bg-white/10 disabled:opacity-50 [color-scheme:dark]";

function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-xs uppercase tracking-[0.2em] text-cream/70">
        {label}
        {hint && <span className="ml-2 normal-case tracking-normal text-cream/40">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function localIsoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** Remounted after every submission (see `key`), so defaults are fresh. */
function Fields({ state, pending }: { state: ReservationState; pending: boolean }) {
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const [date, setDate] = useState(v.date ?? "");
  const dateRef = useRef<HTMLInputElement>(null);
  const formTop = useRef<HTMLDivElement>(null);

  // Limit the picker to the booking window, in the guest's local time.
  useEffect(() => {
    if (!dateRef.current) return;
    dateRef.current.min = localIsoDate();
    dateRef.current.max = localIsoDate(BOOKING_WINDOW_DAYS);
  }, []);

  // After a failed submit, move focus to the first field that needs fixing.
  useEffect(() => {
    const first = formTop.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    first?.focus();
  }, []);

  const slots = slotsFor(date);
  const closed = isClosedOn(date);
  const a11y = (id: keyof NonNullable<ReservationState["errors"]>) => ({
    id,
    name: id,
    "aria-invalid": e[id] ? true : undefined,
    "aria-describedby": e[id] ? `${id}-error` : undefined,
    className: cn(input, e[id] && "border-red-300"),
  });

  return (
    <div ref={formTop} className="grid gap-5 sm:grid-cols-2">
      <Field id="name" label="Full name" error={e.name} className="sm:col-span-2">
        <input {...a11y("name")} autoComplete="name" required minLength={2} maxLength={100} defaultValue={v.name} />
      </Field>
      <Field id="email" label="Email" error={e.email}>
        <input {...a11y("email")} type="email" autoComplete="email" required defaultValue={v.email} />
      </Field>
      <Field id="phone" label="Phone" hint="optional" error={e.phone}>
        <input {...a11y("phone")} type="tel" autoComplete="tel" maxLength={20} defaultValue={v.phone} />
      </Field>
      <Field id="date" label="Date" error={e.date}>
        <input {...a11y("date")} ref={dateRef} type="date" required value={date} onChange={(ev) => setDate(ev.target.value)} />
      </Field>
      <Field id="time" label="Time" error={e.time}>
        <select key={date} {...a11y("time")} required disabled={!slots.length} defaultValue={v.time ?? ""}>
          <option value="" disabled>
            {!date ? "Choose a date first" : closed ? "Closed that day" : "Select a time"}
          </option>
          {slots.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field id="guests" label="Guests" error={e.guests} className="sm:col-span-2">
        <select {...a11y("guests")} required defaultValue={v.guests ?? "2"}>
          {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </Field>
      <Field id="notes" label="Notes" hint="allergies, occasions, seating" error={e.notes} className="sm:col-span-2">
        <textarea {...a11y("notes")} rows={3} maxLength={500} defaultValue={v.notes} />
      </Field>

      {/* Spam trap: hidden from people and screen readers, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="w-full bg-gold px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-ink transition hover:bg-gold/90 disabled:opacity-60"
        >
          {pending ? "Booking…" : "Request a table"}
        </button>
      </div>
    </div>
  );
}

export default function ReservationForm() {
  const [state, formAction, pending] = useActionState(createReservation, initialState);

  return (
    <form action={formAction} noValidate className="relative">
      <Fields key={state.key} state={state} pending={pending} />
      <p
        role="status"
        aria-live="polite"
        className={cn(
          "mt-4 min-h-6 text-sm",
          state.status === "success" ? "border border-gold/40 bg-gold/10 p-4 text-gold" : "text-red-300",
        )}
      >
        {state.message}
      </p>
    </form>
  );
}
