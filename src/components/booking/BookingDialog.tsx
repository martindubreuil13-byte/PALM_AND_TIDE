"use client";

import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { EXPERIENCES, formatTHB, ROOMS } from "@/content/resort";
import { formatDate, nightsBetween } from "@/lib/booking/dates";
import { EASE } from "../motion";
import { Photo } from "../Photo";
import { STEPS, useBooking, type Step } from "./BookingProvider";
import { StayFields } from "./StayFields";

const TITLES: Record<Step, string> = {
  stay: "When will you arrive?",
  room: "Choose your room",
  extras: "Shape your days",
  summary: "Your stay, unhurried",
  confirmed: "The tide will wait.",
};

export function BookingDialog() {
  const booking = useBooking();
  const { isOpen, step, close } = booking;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // showModal() gives focus trapping, Escape, inert background and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) headingRef.current?.focus({ preventScroll: true });
  }, [isOpen, step]);

  const index = STEPS.indexOf(step as (typeof STEPS)[number]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="booking-title"
      onClose={close}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="flex h-full flex-col bg-pearl text-botanical">
        <header className="flex items-center justify-between gap-4 border-b border-botanical/15 px-6 py-4 sm:px-10">
          <p className="eyebrow">{index >= 0 ? `Step ${index + 1} of ${STEPS.length}` : "Simulation complete"}</p>
          <button type="button" className="link-quiet -mr-2 px-2 py-2" onClick={close}>
            Close
          </button>
        </header>

        <p className="bg-sand px-6 py-2.5 text-[0.8125rem] sm:px-10">
          Demonstration only. No room is reserved, no payment is taken and no personal details are asked for.
        </p>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-8 sm:px-10">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <h2 id="booking-title" ref={headingRef} tabIndex={-1} className="font-display text-4xl leading-tight font-light outline-none sm:text-5xl">
              {TITLES[step]}
            </h2>
            {booking.failure && (
              <p role="alert" className="mt-4 text-clay-deep">
                {booking.failure}
              </p>
            )}
            <div className="mt-8">
              {step === "stay" && <StayStep />}
              {step === "room" && <RoomStep />}
              {step === "extras" && <ExtrasStep />}
              {step === "summary" && <SummaryStep />}
              {step === "confirmed" && <ConfirmedStep />}
            </div>
          </motion.div>
        </div>
      </div>
    </dialog>
  );
}

function Actions({ back, children }: { back?: () => void; children: ReactNode }) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
      {back ? (
        <button type="button" className="link-quiet py-2" onClick={back}>
          Back
        </button>
      ) : (
        <span />
      )}
      {children}
    </div>
  );
}

function StayStep() {
  const { showRooms, busy } = useBooking();
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        showRooms();
      }}
    >
      <StayFields className="grid gap-6 sm:grid-cols-2 [&>*:last-child]:sm:col-span-2" />
      <Actions>
        <button type="submit" className="button button-clay" disabled={busy}>
          See rooms
        </button>
      </Actions>
    </form>
  );
}

function StayLine() {
  const { stay, showStay } = useBooking();
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  return (
    <p className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-botanical/15 pb-4 text-sm">
      <span>
        {formatDate(stay.checkIn)} → {formatDate(stay.checkOut)} · {nights} {nights === 1 ? "night" : "nights"} ·{" "}
        {stay.guests} {stay.guests === 1 ? "guest" : "guests"}
      </span>
      <button type="button" className="link-quiet" onClick={showStay}>
        Change
      </button>
    </p>
  );
}

function RoomStep() {
  const { availability, roomId, selectRoom, showExtras, showStay, stay } = useBooking();
  return (
    <>
      <StayLine />
      <fieldset>
        <legend className="sr-only">Room category</legend>
        <div className="grid gap-3">
          {ROOMS.map((room) => {
            const offer = availability.find((item) => item.roomId === room.id);
            if (!offer) return null;
            return (
              <label key={room.id} className="choice grid-cols-[6rem_1fr] sm:grid-cols-[9rem_1fr]">
                <input
                  type="radio"
                  name="room"
                  className="sr-only"
                  value={room.id}
                  checked={roomId === room.id}
                  disabled={!offer.available}
                  onChange={() => selectRoom(room.id)}
                />
                <span className="block aspect-[4/3] overflow-hidden self-start">
                  <Photo name={room.image} alt="" sizes="9rem" />
                </span>
                <span className="block">
                  <span className="font-display block text-2xl leading-tight">{room.name}</span>
                  <span className="mt-1 block text-sm">
                    {formatTHB(offer.nightlyRate)} / night · sleeps {room.capacity}
                  </span>
                  <span className="mt-1 block text-sm text-botanical/75">
                    {offer.available
                      ? `${offer.unitsOpen} of ${room.inventory} open (simulated)`
                      : `Too small for ${stay.guests} guests`}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <Actions back={showStay}>
        <button type="button" className="button button-clay" onClick={showExtras} disabled={!roomId}>
          Continue
        </button>
      </Actions>
    </>
  );
}

function ExtrasStep() {
  const { addOnIds, toggleAddOn, showRooms, showSummary, busy } = useBooking();
  return (
    <>
      <StayLine />
      <fieldset>
        <legend className="mb-4 text-sm">Optional. Add as much, or as little, as you like.</legend>
        <div className="grid gap-3">
          {EXPERIENCES.map((experience) => (
            <label key={experience.id} className="choice grid-cols-[auto_1fr_auto] items-center">
              <input
                type="checkbox"
                className="size-5 accent-botanical"
                checked={addOnIds.includes(experience.id)}
                onChange={() => toggleAddOn(experience.id)}
              />
              <span>
                <span className="font-display block text-2xl leading-tight">{experience.name}</span>
                <span className="block text-sm text-botanical/75">{experience.basis}</span>
              </span>
              <span className="text-sm whitespace-nowrap">{formatTHB(experience.price)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Actions back={showRooms}>
        <button type="button" className="button button-clay" onClick={() => void showSummary()} disabled={busy}>
          Review stay
        </button>
      </Actions>
    </>
  );
}

function QuoteTable() {
  const { quote } = useBooking();
  if (!quote) return null;
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Simulated price breakdown</caption>
      <tbody>
        {quote.lines.map((line) => (
          <tr key={line.id} className="border-b border-botanical/15">
            <th scope="row" className="py-4 pr-4 font-normal">
              <span className="font-display block text-2xl leading-tight">{line.label}</span>
              <span className="text-sm text-botanical/75">{line.detail}</span>
            </th>
            <td className="py-4 text-right align-bottom whitespace-nowrap">{formatTHB(line.amount)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" className="eyebrow pt-6">
            Simulated total
          </th>
          <td className="font-display pt-6 text-right text-3xl whitespace-nowrap">{formatTHB(quote.total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

function SummaryStep() {
  const { confirm, showExtras, busy } = useBooking();
  return (
    <>
      <StayLine />
      <QuoteTable />
      <p className="mt-4 text-sm text-botanical/75">Illustrative rates. Taxes and fees are not modelled.</p>
      <Actions back={showExtras}>
        <button type="button" className="button button-clay" onClick={() => void confirm()} disabled={busy}>
          Complete simulation
        </button>
      </Actions>
    </>
  );
}

function ConfirmedStep() {
  const { confirmation, close } = useBooking();
  if (!confirmation) return null;
  return (
    <>
      <p className="max-w-md text-lg">
        This is where a real guest would hear from us. Because this is a demonstration,{" "}
        <strong>nothing has been booked or sent</strong>.
      </p>
      <p className="eyebrow mt-8">Demo reference</p>
      <p className="font-display mt-1 mb-8 text-4xl">{confirmation.reference}</p>
      <QuoteTable />
      <p className="mt-8 text-sm text-botanical/75">NEST booking integration planned.</p>
      <Actions>
        <button type="button" className="button button-botanical" onClick={close}>
          Return to the island
        </button>
      </Actions>
    </>
  );
}
