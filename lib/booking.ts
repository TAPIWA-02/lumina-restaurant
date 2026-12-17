// Booking rules shared by the form (browser) and the server action.
// Opening hours on the site are generated from this schedule, so the
// hours guests read and the times they can book always match.

type ServiceWindow = { open: string; close: string } | null;

/** Index 0 is Sunday, as in Date.getUTCDay(). null means closed. */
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

/** Bookable times for a YYYY-MM-DD date; empty when closed or invalid. */
export function slotsFor(date: string): string[] {
  const d = parseDate(date);
  const service = d ? weeklySchedule[d.getUTCDay()] : null;
  if (!service) return [];
  const slots: string[] = [];
  for (let m = toMinutes(service.open); m <= toMinutes(service.close) - LAST_SEATING_BEFORE_CLOSE; m += SLOT_MINUTES) {
    slots.push(toTime(m));
  }
  return slots;
}

export function isClosedOn(date: string) {
  const d = parseDate(date);
  return d !== null && weeklySchedule[d.getUTCDay()] === null;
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
