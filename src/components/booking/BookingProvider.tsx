"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { bookingGateway } from "@/lib/booking";
import { addDays, isIsoDate, validateStay, type StayErrors } from "@/lib/booking/dates";
import type {
  AddOnId,
  BookingConfirmation,
  Quote,
  RoomAvailability,
  RoomId,
  Stay,
} from "@/lib/booking/types";
import { useResortToday } from "../hooks";

export const STEPS = ["stay", "room", "extras", "summary"] as const;
export type Step = (typeof STEPS)[number] | "confirmed";

interface BookingState {
  today: string;
  stay: Stay;
  errors: StayErrors;
  setStayField: <K extends keyof Stay>(key: K, value: Stay[K]) => void;

  isOpen: boolean;
  step: Step;
  busy: boolean;
  failure: string;
  roomId: RoomId | null;
  addOnIds: AddOnId[];
  availability: RoomAvailability[];
  quote: Quote | null;
  confirmation: BookingConfirmation | null;

  open: (preselect?: { roomId?: RoomId; addOnId?: AddOnId }) => void;
  close: () => void;
  /** Validates the stay; opens at the rooms step if it is sound. */
  searchFromPage: () => boolean;
  showStay: () => void;
  showRooms: () => void;
  selectRoom: (roomId: RoomId) => void;
  showExtras: () => void;
  toggleAddOn: (addOnId: AddOnId) => void;
  showSummary: () => Promise<void>;
  confirm: () => Promise<void>;
}

const BookingContext = createContext<BookingState | null>(null);

export function useBooking(): BookingState {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside BookingProvider");
  return context;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const today = useResortToday();
  const [stay, setStay] = useState<Stay>({ checkIn: "", checkOut: "", guests: 2 });
  const [errors, setErrors] = useState<StayErrors>({});
  const [isOpen, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("stay");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [roomId, setRoomId] = useState<RoomId | null>(null);
  const [addOnIds, setAddOnIds] = useState<AddOnId[]>([]);
  const [availability, setAvailability] = useState<RoomAvailability[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  const setStayField = useCallback(
    <K extends keyof Stay>(key: K, value: Stay[K]) => {
      setStay((current) => {
        const next = { ...current, [key]: value };
        // Keep departure after arrival, ignoring half-typed years.
        if (key === "checkIn" && isIsoDate(next.checkIn) && next.checkIn >= today && next.checkOut <= next.checkIn) {
          next.checkOut = addDays(next.checkIn, 1);
        }
        return next;
      });
      setErrors({});
    },
    [today],
  );

  const run = useCallback(async (task: () => Promise<void>) => {
    setBusy(true);
    setFailure("");
    try {
      await task();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }, []);

  const loadRooms = useCallback(
    (preferred: RoomId | null) =>
      run(async () => {
        const rooms = await bookingGateway.checkAvailability(stay);
        setAvailability(rooms);
        setRoomId(rooms.find((room) => room.roomId === preferred)?.available ? preferred : null);
        setStep("room");
      }),
    [run, stay],
  );

  const validate = useCallback(() => {
    const found = validateStay(stay, today);
    setErrors(found);
    return Object.keys(found).length === 0;
  }, [stay, today]);

  const value = useMemo<BookingState>(
    () => ({
      today,
      stay,
      errors,
      setStayField,
      isOpen,
      step,
      busy,
      failure,
      roomId,
      addOnIds,
      availability,
      quote,
      confirmation,

      open(preselect) {
        const nextRoom = preselect?.roomId ?? (step === "confirmed" ? null : roomId);
        if (step === "confirmed") {
          setAddOnIds([]);
          setConfirmation(null);
        }
        const addOn = preselect?.addOnId;
        if (addOn) setAddOnIds((current) => (current.includes(addOn) && step !== "confirmed" ? current : [...(step === "confirmed" ? [] : current), addOn]));
        setRoomId(nextRoom);
        setErrors({});
        setFailure("");
        setOpen(true);
        if (Object.keys(validateStay(stay, today)).length === 0) void loadRooms(nextRoom);
        else setStep("stay");
      },
      close() {
        setOpen(false);
      },
      searchFromPage() {
        if (!validate()) return false;
        if (step === "confirmed") {
          setAddOnIds([]);
          setConfirmation(null);
        }
        setOpen(true);
        void loadRooms(step === "confirmed" ? null : roomId);
        return true;
      },
      showStay() {
        setFailure("");
        setStep("stay");
      },
      showRooms() {
        if (validate()) void loadRooms(roomId);
        else setStep("stay");
      },
      selectRoom: setRoomId,
      showExtras() {
        if (roomId) setStep("extras");
      },
      toggleAddOn(addOnId) {
        setAddOnIds((current) =>
          current.includes(addOnId) ? current.filter((id) => id !== addOnId) : [...current, addOnId],
        );
      },
      async showSummary() {
        if (!roomId) return;
        await run(async () => {
          setQuote(await bookingGateway.createQuote({ ...stay, roomId, addOnIds }));
          setStep("summary");
        });
      },
      async confirm() {
        if (!quote) return;
        await run(async () => {
          setConfirmation(await bookingGateway.submitRequest(quote));
          setStep("confirmed");
        });
      },
    }),
    [today, stay, errors, setStayField, isOpen, step, busy, failure, roomId, addOnIds, availability, quote, confirmation, loadRooms, validate, run],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
