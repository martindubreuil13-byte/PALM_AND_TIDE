/** The one place the booking implementation is chosen. */
import type { BookingGateway } from "./gateway";
import { mockBookingGateway } from "./mock-gateway";

export const bookingGateway: BookingGateway = mockBookingGateway;
