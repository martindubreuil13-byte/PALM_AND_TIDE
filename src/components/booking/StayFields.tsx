"use client";

import { useId } from "react";
import { addDays, isIsoDate, MAX_GUESTS } from "@/lib/booking/dates";
import { useBooking } from "./BookingProvider";

export function StayFields({ className = "" }: { className?: string }) {
  const { stay, today, errors, setStayField } = useBooking();
  const id = useId();

  const earliestCheckOut = isIsoDate(stay.checkIn) ? addDays(stay.checkIn, 1) : today ? addDays(today, 1) : "";

  const errorProps = (key: keyof typeof errors) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `${id}-${key}-error` } : {};

  const error = (key: keyof typeof errors) =>
    errors[key] && (
      <p id={`${id}-${key}-error`} role="alert" className="field-error mt-2 text-sm">
        {errors[key]}
      </p>
    );

  return (
    <div className={className}>
      <div className="field">
        <label htmlFor={`${id}-in`} className="eyebrow block">
          Check-in
        </label>
        <input
          id={`${id}-in`}
          type="date"
          className="control"
          value={stay.checkIn}
          min={today || undefined}
          onChange={(event) => setStayField("checkIn", event.target.value)}
          {...errorProps("checkIn")}
        />
        {error("checkIn")}
      </div>
      <div className="field">
        <label htmlFor={`${id}-out`} className="eyebrow block">
          Check-out
        </label>
        <input
          id={`${id}-out`}
          type="date"
          className="control"
          value={stay.checkOut}
          min={earliestCheckOut || undefined}
          onChange={(event) => setStayField("checkOut", event.target.value)}
          {...errorProps("checkOut")}
        />
        {error("checkOut")}
      </div>
      <div className="field">
        <label htmlFor={`${id}-guests`} className="eyebrow block">
          Guests
        </label>
        <select
          id={`${id}-guests`}
          className="control"
          value={stay.guests}
          onChange={(event) => setStayField("guests", Number(event.target.value))}
          {...errorProps("guests")}
        >
          {Array.from({ length: MAX_GUESTS }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count} {count === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
        {error("guests")}
      </div>
    </div>
  );
}
