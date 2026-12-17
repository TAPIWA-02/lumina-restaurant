"use server";

import { createClient } from "@supabase/supabase-js";
import {
  BOOKING_WINDOW_DAYS,
  MAX_GUESTS,
  isClosedOn,
  isValidDate,
  restaurantDatePlus,
  restaurantNow,
  slotsFor,
} from "@/lib/booking";
import { contact } from "@/lib/content";

type Field = "name" | "email" | "phone" | "date" | "time" | "guests" | "notes";

export type ReservationState = {
  status: "idle" | "success" | "error";
  message: string;
  /** Changes on every submission so the form remounts with fresh defaults. */
  key: number;
  errors?: Partial<Record<Field, string>>;
  /** What the guest typed, returned on errors so nothing is lost. */
  values?: Partial<Record<Field, string>>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+()\d\s-]{7,20}$/;

function getSupabase() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    console.error("Supabase is not configured: set SUPABASE_URL and SUPABASE_ANON_KEY.");
    return null;
  }
  return createClient(url, anonKey, { auth: { persistSession: false } });
}

export type SubscribeState = { status: "idle" | "success" | "error"; message: string };

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const done: SubscribeState = { status: "success", message: "You're on the list. We'll write when the menu changes." };
  if (String(formData.get("website") ?? "")) return done; // Spam trap.

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { status: "error", message: "Please enter a valid email address." };

  const supabase = getSupabase();
  if (!supabase) return { status: "error", message: "Sign-up is unavailable right now. Please try again later." };

  const { error } = await supabase.from("subscribers").insert({ email });
  // 23505 = already subscribed; treat it as success and don't reveal it.
  if (error && error.code !== "23505") {
    console.error("Subscribe failed:", error.code, error.message);
    return { status: "error", message: "We couldn't sign you up. Please try again." };
  }
  return done;
}

export async function createReservation(
  prev: ReservationState,
  formData: FormData,
): Promise<ReservationState> {
  const key = prev.key + 1;
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  // Hidden field that people never see; bots fill it in. Pretend it worked.
  if (get("website")) {
    return { status: "success", message: "Thank you. We'll confirm by email.", key };
  }

  const values = {
    name: get("name"),
    email: get("email").toLowerCase(),
    phone: get("phone"),
    date: get("date"),
    time: get("time"),
    guests: get("guests"),
    notes: get("notes"),
  };
  const guests = Number(values.guests);

  const errors: ReservationState["errors"] = {};
  if (values.name.length < 2 || values.name.length > 100) errors.name = "Please enter your full name.";
  if (!EMAIL.test(values.email) || values.email.length > 254) errors.email = "Please enter a valid email address.";
  if (values.phone && !PHONE.test(values.phone)) errors.phone = "Please enter a valid phone number, or leave it blank.";

  // Dates follow the restaurant's clock (Harare), wherever the guest is.
  const slots = slotsFor(values.date);
  if (!isValidDate(values.date)) errors.date = "Please choose a date.";
  else if (values.date < restaurantNow().date) errors.date = "Please choose today or a later date.";
  else if (values.date > restaurantDatePlus(BOOKING_WINDOW_DAYS))
    errors.date = `We take bookings up to ${BOOKING_WINDOW_DAYS} days ahead.`;
  else if (isClosedOn(values.date)) errors.date = "We're closed that day. Please choose another date.";
  else if (!slots.length) errors.date = "There are no times left that day. Please choose another date.";
  else if (!slots.includes(values.time)) errors.time = "Please choose a time.";

  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS)
    errors.guests = `We seat 1 to ${MAX_GUESTS} guests online.`;
  if (values.notes.length > 500) errors.notes = "Please keep notes under 500 characters.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", key, errors, values };
  }

  const supabase = getSupabase();
  if (!supabase) {
    console.error("Reservations are not configured: set SUPABASE_URL and SUPABASE_ANON_KEY.");
    return {
      status: "error",
      message: `Online booking is unavailable right now. Please call us on ${contact.phone}.`,
      key,
      values,
    };
  }

  const { error } = await supabase.from("reservations").insert({
    name: values.name,
    email: values.email,
    phone: values.phone || null,
    date: values.date,
    time: values.time,
    guests,
    notes: values.notes || null,
  });

  if (error) {
    console.error("Reservation insert failed:", error.code, error.message);
    return {
      status: "error",
      message: `We couldn't save your booking. Please try again or call us on ${contact.phone}.`,
      key,
      values,
    };
  }

  const when = new Date(`${values.date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return {
    status: "success",
    message: `Thank you, ${values.name.split(" ")[0]}. Your table for ${guests} on ${when} at ${values.time} is requested. We'll confirm by email.`,
    key,
  };
}
