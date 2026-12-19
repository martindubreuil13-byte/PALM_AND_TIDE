"use client";

import { useBooking } from "./BookingProvider";
import { StayFields } from "./StayFields";

export function DateBar() {
  const { searchFromPage, busy } = useBooking();
  return (
    <section id="dates" className="bg-botanical text-pearl on-dark" aria-label="Check availability">
      <form
        noValidate
        className="shell flex flex-col gap-6 py-8 lg:flex-row lg:items-start"
        onSubmit={(event) => {
          event.preventDefault();
          searchFromPage();
        }}
      >
        <StayFields className="grid flex-1 gap-6 sm:grid-cols-3" />
        <button type="submit" className="button button-pearl lg:mt-4" disabled={busy}>
          Check availability
        </button>
      </form>
    </section>
  );
}
