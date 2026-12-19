"use client";

import type { ReactNode } from "react";
import type { AddOnId, RoomId } from "@/lib/booking/types";
import { useBooking } from "./BookingProvider";

export function BookButton({ children, className, roomId, addOnId }: {
  children: ReactNode;
  className?: string;
  roomId?: RoomId;
  addOnId?: AddOnId;
}) {
  const { open } = useBooking();
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => open({ roomId, addOnId })}>
      {children}
    </button>
  );
}
