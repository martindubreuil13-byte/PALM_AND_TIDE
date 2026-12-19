/** Booking domain types, shared by the UI and any gateway implementation. */

export type RoomId = "garden-room" | "ocean-suite" | "pool-villa";
export type AddOnId = "breakfast" | "transfer" | "dinner" | "spa";

export interface Stay {
  /** ISO calendar date, YYYY-MM-DD, in resort local time. */
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface RoomAvailability {
  roomId: RoomId;
  available: boolean;
  unitsOpen: number;
  nightlyRate: number;
  /** Set when `available` is false. */
  reason?: "over-capacity" | "sold-out";
}

export interface BookingSelection extends Stay {
  roomId: RoomId;
  addOnIds: AddOnId[];
}

export interface QuoteLine {
  id: RoomId | AddOnId;
  label: string;
  detail: string;
  amount: number;
}

export interface Quote {
  selection: BookingSelection;
  nights: number;
  currency: "THB";
  lines: QuoteLine[];
  total: number;
}

export interface BookingConfirmation {
  reference: string;
  /** True when no real reservation was created. */
  simulated: boolean;
  quote: Quote;
}
