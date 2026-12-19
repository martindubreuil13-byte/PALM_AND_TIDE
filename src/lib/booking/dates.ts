/** Calendar-date helpers. Dates are handled as UTC midnights to avoid DST drift. */
import type { Stay } from "./types";

export const RESORT_TIME_ZONE = "Asia/Bangkok";
export const MAX_GUESTS = 4;
export const MAX_NIGHTS = 30;

const DAY_MS = 86_400_000;

export function todayInResort(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: RESORT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function toTime(iso: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return Number.NaN;
  const time = Date.parse(`${iso}T00:00:00Z`);
  // Reject roll-overs such as 2027-02-30.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(iso) ? time : Number.NaN;
}

export function isIsoDate(value: string): boolean {
  return !Number.isNaN(toTime(value));
}

export function addDays(iso: string, days: number): string {
  return new Date(toTime(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((toTime(checkOut) - toTime(checkIn)) / DAY_MS);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(toTime(iso));
}

export type StayErrors = Partial<Record<keyof Stay, string>>;

export function validateStay(stay: Stay, today: string): StayErrors {
  const errors: StayErrors = {};

  if (!isIsoDate(stay.checkIn)) errors.checkIn = "Choose your arrival date.";
  else if (stay.checkIn < today) errors.checkIn = "Arrival cannot be in the past.";

  if (!isIsoDate(stay.checkOut)) errors.checkOut = "Choose your departure date.";
  else if (isIsoDate(stay.checkIn)) {
    const nights = nightsBetween(stay.checkIn, stay.checkOut);
    if (nights < 1) errors.checkOut = "Departure must be after arrival.";
    else if (nights > MAX_NIGHTS) errors.checkOut = `This demo allows up to ${MAX_NIGHTS} nights.`;
  }

  if (!Number.isInteger(stay.guests) || stay.guests < 1 || stay.guests > MAX_GUESTS) {
    errors.guests = `Choose between 1 and ${MAX_GUESTS} guests.`;
  }

  return errors;
}
