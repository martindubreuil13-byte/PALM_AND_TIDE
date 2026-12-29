"use client";

import type { ReactNode } from "react";
import { ROOMS } from "@/content/resort";
import type { RoomId } from "@/lib/booking/types";

export const NEST_BOOKING_URL = "https://nest.mindrasolutions.com/book/palm-and-tide";

export function BookingLink({ roomId, className, children, onOpen }: {
  roomId?: RoomId;
  className?: string;
  children?: ReactNode;
  onOpen?: () => void;
}) {
  const room = ROOMS.find((candidate) => candidate.id === roomId);
  return (
    <a href={NEST_BOOKING_URL} className={className} data-booking-link onClick={onOpen}>
      <span>
        {children ?? "Check availability"}
        {room && <span className="sr-only">: {room.name}</span>}
      </span>
    </a>
  );
}
