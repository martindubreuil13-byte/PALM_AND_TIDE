"use client";

/**
 * Dormant until NEST is integrated: nothing on the public page imports this.
 * Activation steps are in docs/ARCHITECTURE.md.
 */
import type { ReactNode } from "react";
import { BookingDialog } from "./BookingDialog";
import { BookingProvider } from "./BookingProvider";

export { BookButton } from "./BookButton";
export { DateBar } from "./DateBar";

export function BookingExperience({ children }: { children: ReactNode }) {
  return (
    <BookingProvider>
      {children}
      <BookingDialog />
    </BookingProvider>
  );
}
