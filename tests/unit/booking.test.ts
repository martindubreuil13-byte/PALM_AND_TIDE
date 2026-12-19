import { describe, expect, it } from "vitest";
import { ROOMS } from "@/content/resort";
import { bookingGateway } from "@/lib/booking";
import { addDays, isIsoDate, nightsBetween, todayInResort, validateStay } from "@/lib/booking/dates";
import { BookingError } from "@/lib/booking/gateway";

const stay = { checkIn: "2027-03-10", checkOut: "2027-03-13", guests: 2 };

describe("dates", () => {
  it("counts nights across month and leap-year boundaries", () => {
    expect(nightsBetween("2028-02-27", "2028-03-01")).toBe(3);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("rejects impossible dates", () => {
    expect(isIsoDate("2027-02-30")).toBe(false);
    expect(isIsoDate("")).toBe(false);
    expect(isIsoDate("2027-02-28")).toBe(true);
  });

  it("uses the resort's calendar day, not the visitor's", () => {
    expect(todayInResort(new Date("2027-01-01T18:30:00Z"))).toBe("2027-01-02");
  });

  it("validates a stay", () => {
    const today = "2027-03-01";
    expect(validateStay(stay, today)).toEqual({});
    expect(validateStay({ ...stay, checkIn: "2027-02-28" }, today)).toHaveProperty("checkIn");
    expect(validateStay({ ...stay, checkOut: stay.checkIn }, today)).toHaveProperty("checkOut");
    expect(validateStay({ ...stay, checkOut: "2027-05-10" }, today)).toHaveProperty("checkOut");
    expect(validateStay({ ...stay, guests: 5 }, today)).toHaveProperty("guests");
    expect(Object.keys(validateStay({ checkIn: "", checkOut: "", guests: 2 }, today))).toEqual(["checkIn", "checkOut"]);
  });
});

describe("demonstration catalogue", () => {
  it("matches the agreed rooms, capacity and rates", () => {
    expect(ROOMS.map((r) => [r.id, r.inventory, r.capacity, r.nightlyRate])).toEqual([
      ["garden-room", 6, 2, 1800],
      ["ocean-suite", 4, 3, 2800],
      ["pool-villa", 2, 4, 4500],
    ]);
  });
});

describe("mock booking gateway", () => {
  it("is deterministic and stays within inventory", async () => {
    const first = await bookingGateway.checkAvailability(stay);
    expect(await bookingGateway.checkAvailability(stay)).toEqual(first);
    for (const [index, offer] of first.entries()) {
      expect(offer.unitsOpen).toBeGreaterThanOrEqual(offer.available ? 1 : 0);
      expect(offer.unitsOpen).toBeLessThanOrEqual(ROOMS[index].inventory);
    }
  });

  it("closes rooms that are too small for the party", async () => {
    const offers = await bookingGateway.checkAvailability({ ...stay, guests: 3 });
    expect(offers.map((o) => o.available)).toEqual([false, true, true]);
    expect(offers[0].reason).toBe("over-capacity");
  });

  it("prices the room per night and each addition on its stated basis", async () => {
    const quote = await bookingGateway.createQuote({
      ...stay,
      roomId: "ocean-suite",
      addOnIds: ["breakfast", "transfer", "dinner", "spa"],
    });
    expect(quote.nights).toBe(3);
    expect(quote.total).toBe(2800 * 3 + 500 * 3 + 1200 + 1900 + 1500);
  });

  it("charges a second breakfast pair for three or four guests", async () => {
    const quote = await bookingGateway.createQuote({ ...stay, guests: 3, roomId: "pool-villa", addOnIds: ["breakfast"] });
    expect(quote.lines[1].amount).toBe(500 * 3 * 2);
  });

  it("refuses an over-capacity or dateless quote", async () => {
    await expect(
      bookingGateway.createQuote({ ...stay, guests: 3, roomId: "garden-room", addOnIds: [] }),
    ).rejects.toBeInstanceOf(BookingError);
    await expect(
      bookingGateway.createQuote({ ...stay, checkIn: "", roomId: "garden-room", addOnIds: [] }),
    ).rejects.toBeInstanceOf(BookingError);
  });

  it("marks every confirmation as simulated", async () => {
    const quote = await bookingGateway.createQuote({ ...stay, roomId: "garden-room", addOnIds: [] });
    const confirmation = await bookingGateway.submitRequest(quote);
    expect(confirmation.simulated).toBe(true);
    expect(confirmation.reference).toMatch(/^DEMO-[0-9A-Z]{6}$/);
  });
});
