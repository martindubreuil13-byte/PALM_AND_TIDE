/**
 * The integration boundary for booking.
 *
 * The UI depends only on this interface. A future NEST adapter implements it
 * and is selected in ./index.ts; no component needs to change. The NEST API
 * contract is not defined yet, so no endpoints or payloads are assumed here.
 */
import type { BookingConfirmation, BookingSelection, Quote, RoomAvailability, Stay } from "./types";

export interface BookingGateway {
  checkAvailability(stay: Stay): Promise<RoomAvailability[]>;
  /** Prices are authoritative here, not in the UI. */
  createQuote(selection: BookingSelection): Promise<Quote>;
  submitRequest(quote: Quote): Promise<BookingConfirmation>;
}

export class BookingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BookingError";
  }
}
