/**
 * Simulated booking. Stateless and deterministic: no network, no storage,
 * no reservation engine. Availability is invented.
 */
import { EXPERIENCES, ROOMS } from "@/content/resort";
import { isIsoDate, nightsBetween } from "./dates";
import { BookingError, type BookingGateway } from "./gateway";
import type { BookingSelection, QuoteLine, Stay } from "./types";

/** FNV-1a: a small stable hash, so the same dates give the same answer. */
function hash(value: string): number {
  let result = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    result = Math.imul(result ^ value.charCodeAt(i), 0x01000193) >>> 0;
  }
  return result;
}

function requireNights(stay: Stay): number {
  const nights =
    isIsoDate(stay.checkIn) && isIsoDate(stay.checkOut) ? nightsBetween(stay.checkIn, stay.checkOut) : 0;
  if (nights < 1) throw new BookingError("Those dates do not make a stay.");
  return nights;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const mockBookingGateway: BookingGateway = {
  async checkAvailability(stay) {
    requireNights(stay);
    return ROOMS.map((room) => {
      const fits = stay.guests <= room.capacity;
      const unitsOpen = room.inventory - (hash(`${stay.checkIn}|${stay.checkOut}|${room.id}`) % room.inventory);
      return {
        roomId: room.id,
        available: fits,
        unitsOpen: fits ? unitsOpen : 0,
        nightlyRate: room.nightlyRate,
        ...(fits ? {} : { reason: "over-capacity" as const }),
      };
    });
  },

  async createQuote(selection: BookingSelection) {
    const nights = requireNights(selection);
    const room = ROOMS.find((candidate) => candidate.id === selection.roomId);
    if (!room) throw new BookingError("Choose a room to continue.");
    if (selection.guests > room.capacity) throw new BookingError(`${room.name} sleeps ${room.capacity}.`);

    const lines: QuoteLine[] = [
      { id: room.id, label: room.name, detail: plural(nights, "night"), amount: room.nightlyRate * nights },
    ];

    for (const experience of EXPERIENCES.filter((item) => selection.addOnIds.includes(item.id))) {
      if (experience.id === "breakfast") {
        const pairs = Math.ceil(selection.guests / 2);
        lines.push({
          id: experience.id,
          label: experience.name,
          detail: `${plural(nights, "morning")}${pairs > 1 ? ` × ${pairs} pairs` : ""}`,
          amount: experience.price * nights * pairs,
        });
      } else {
        lines.push({ id: experience.id, label: experience.name, detail: experience.basis, amount: experience.price });
      }
    }

    return {
      selection,
      nights,
      currency: "THB",
      lines,
      total: lines.reduce((sum, line) => sum + line.amount, 0),
    };
  },

  async submitRequest(quote) {
    const code = hash(JSON.stringify(quote.selection)).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
    return { reference: `DEMO-${code}`, simulated: true, quote };
  },
};
