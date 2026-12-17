// Booking rules shared by the form (browser) and the server action.
// Opening hours on the site are generated from this schedule, so the
// hours guests read and the times they can book always match.

type ServiceWindow = { open: string; close: string } | null;

/** The restaurant's clock. "Today" and "open now" follow it, not the visitor's. */
export const TIME_ZONE = "Africa/Harare";

/** Index 0 is Sunday. null means closed. */
export const weeklySchedule: ServiceWindow[] = [
  { open: "12:00", close: "16:00" }, // Sunday
  null, // Monday
  { open: "17:30", close: "22:00" }, // Tuesday
  { open: "17:30", close: "22:00" }, // Wednesday
  { open: "17:30", close: "22:00" }, // Thursday
  { open: "17:30", close: "23:00" }, // Friday
  { open: "17:30", close: "23:00" }, // Saturday
];

export const MAX_GUESTS = 12;
export const BOOKING_WINDOW_DAYS = 90;
const SLOT_MINUTES = 30;
const LAST_SEATING_BEFORE_CLOSE = 90;
/** Same-day bookings need at least this much notice. */
const MIN_NOTICE_MINUTES = 60;

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

function parseDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date ? null : d;
}

/** The restaurant's local date (YYYY-MM-DD), weekday and minutes past midnight. */
export function restaurantNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return { date, weekday: parseDate(date)!.getUTCDay(), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** A date `days` after the restaurant's today, as YYYY-MM-DD. */
export function restaurantDatePlus(days: number, now = new Date()) {
  const d = parseDate(restaurantNow(now).date)!;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Bookable times for a YYYY-MM-DD date; empty when closed, past or invalid. */
export function slotsFor(date: string, now = new Date()): string[] {
  const d = parseDate(date);
  const service = d ? weeklySchedule[d.getUTCDay()] : null;
  if (!service) return [];
  const today = restaurantNow(now);
  if (date < today.date) return [];
  const earliest = date === today.date ? today.minutes + MIN_NOTICE_MINUTES : 0;

  const slots: string[] = [];
  for (let m = toMinutes(service.open); m <= toMinutes(service.close) - LAST_SEATING_BEFORE_CLOSE; m += SLOT_MINUTES) {
    if (m >= earliest) slots.push(toTime(m));
  }
  return slots;
}

export function isClosedOn(date: string) {
  const d = parseDate(date);
  return d !== null && weeklySchedule[d.getUTCDay()] === null;
}

export function isValidDate(date: string) {
  return parseDate(date) !== null;
}

/** "Open now until 22:00" or "Closed, opens Tuesday 17:30", in restaurant time. */
export function openStatus(now = new Date()) {
  const { weekday, minutes } = restaurantNow(now);
  const today = weeklySchedule[weekday];
  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, label: `Open now until ${today.close}` };
  }
  for (let i = 0; i < 7; i++) {
    const day = (weekday + i) % 7;
    const service = weeklySchedule[day];
    if (!service || (i === 0 && minutes >= toMinutes(service.open))) continue;
    const when = i === 0 ? "today" : i === 1 ? "tomorrow" : DAY_NAMES[day];
    return { open: false, label: `Closed · opens ${when} ${service.open}` };
  }
  return { open: false, label: "Closed" };
}

/** Opening hours grouped for display, starting on Tuesday. */
export function openingHours() {
  const order = [2, 3, 4, 5, 6, 0, 1];
  const same = (a: ServiceWindow, b: ServiceWindow) =>
    a === b || (a !== null && b !== null && a.open === b.open && a.close === b.close);

  const groups: { days: number[]; service: ServiceWindow }[] = [];
  for (const day of order) {
    const last = groups.at(-1);
    if (last && same(last.service, weeklySchedule[day])) last.days.push(day);
    else groups.push({ days: [day], service: weeklySchedule[day] });
  }

  return groups.map(({ days, service }) => {
    const first = DAY_NAMES[days[0]];
    const lastDay = DAY_NAMES[days[days.length - 1]];
    const label = days.length === 1 ? first : days.length === 2 ? `${first} and ${lastDay}` : `${first} to ${lastDay}`;
    return { days: label, time: service ? `${service.open} – ${service.close}` : "Closed" };
  });
}

/** schema.org openingHoursSpecification for the structured data. */
export function openingHoursSpecification() {
  return weeklySchedule.flatMap((service, day) =>
    service
      ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_NAMES[day], opens: service.open, closes: service.close }]
      : [],
  );
}
