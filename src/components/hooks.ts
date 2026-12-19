"use client";

import { useSyncExternalStore } from "react";
import { todayInResort } from "@/lib/booking/dates";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Server renders assume motion; the client corrects after hydration. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  window.addEventListener("resize", notify);
  return () => {
    window.removeEventListener("scroll", notify);
    window.removeEventListener("resize", notify);
  };
}

/** Re-renders only when the boolean returned by `read` changes. */
export function useScrollFlag(read: () => boolean): boolean {
  return useSyncExternalStore(subscribeScroll, read, () => false);
}

const subscribeNever = () => () => {};

/** Today at the resort. Empty during server rendering. */
export function useResortToday(): string {
  return useSyncExternalStore(subscribeNever, () => todayInResort(), () => "");
}
