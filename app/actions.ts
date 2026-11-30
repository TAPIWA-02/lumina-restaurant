"use server";

import { createClient } from "@supabase/supabase-js";

export type ReservationState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<"name" | "email" | "date" | "guests", string>>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Earliest allowed date. The server runs in UTC, so allow one day of slack
// for visitors west of UTC whose local "today" is still yesterday in UTC.
function earliestDate() {
  return new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export async function createReservation(
  _prev: ReservationState,
  formData: FormData,
): Promise<ReservationState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const date = String(formData.get("date") ?? "");
  const guests = Number(formData.get("guests"));

  const errors: ReservationState["errors"] = {};
  if (name.length < 2 || name.length > 100) errors.name = "Please enter your full name.";
  if (!EMAIL.test(email) || email.length > 254) errors.email = "Please enter a valid email address.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < earliestDate())errors.date = "Please choose today or a later date.";
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) errors.guests = "We seat 1 to 12 guests online.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("Reservations are not configured: set SUPABASE_URL and SUPABASE_ANON_KEY.");
    return {
      status: "error",
      message: "Online booking is unavailable right now. Please call us to reserve.",
    };
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("reservations").insert({ name, email, date, guests });

  if (error) {
    console.error("Reservation insert failed:", error.message);
    return { status: "error", message: "We couldn't save your booking. Please try again." };
  }

  return {
    status: "success",
    message: `Thank you, ${name.split(" ")[0]}. Your table for ${guests} on ${date} is requested. We'll confirm by email.`,
  };
}
