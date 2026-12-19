"use client";

/**
 * Simulated enquiry for the pre-NEST site. It asks for no name or contact
 * details, offers no free text, and sends and stores nothing.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ROOMS } from "@/content/resort";
import type { RoomId } from "@/lib/booking/types";
import { Photo } from "../Photo";

type Open = (roomId?: RoomId) => void;

const EnquiryContext = createContext<Open | null>(null);

function useEnquiry(): Open {
  const open = useContext(EnquiryContext);
  if (!open) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return open;
}

export function EnquireButton({ roomId, className, children, onOpen }: {
  roomId?: RoomId;
  className?: string;
  children?: ReactNode;
  onOpen?: () => void;
}) {
  const open = useEnquiry();
  const room = ROOMS.find((candidate) => candidate.id === roomId);
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        onOpen?.();
        open(roomId);
      }}
    >
      <span>
        {children ?? "Enquire about your stay"}
        {room && <span className="sr-only">: {room.name}</span>}
      </span>
    </button>
  );
}

export function EnquiryProvider({ children }: { children: ReactNode }) {
  // A new `id` for every opening gives the form a clean start.
  const [request, setRequest] = useState<{ id: number; roomId?: RoomId; open: boolean }>({ id: 0, open: false });
  const open = useCallback<Open>((roomId) => setRequest((last) => ({ id: last.id + 1, roomId, open: true })), []);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal() gives focus trapping, Escape, inert background and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (request.open && !dialog.open) dialog.showModal();
    if (!request.open && dialog.open) dialog.close();
  }, [request.open]);

  const close = () => setRequest((last) => ({ ...last, open: false }));

  return (
    <EnquiryContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        className="sheet"
        aria-labelledby="enquiry-title"
        onClose={close}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {request.id > 0 && <EnquiryCard key={request.id} initialRoom={request.roomId} close={close} />}
      </dialog>
    </EnquiryContext.Provider>
  );
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const REASONS = ["a few slow days", "a honeymoon", "a family holiday", "a quiet celebration"];

function Blank({ label, value, onChange, children }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="inline-block max-w-full">
      <span className="sr-only">{label}</span>
      <select className="blank" value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function EnquiryCard({ initialRoom, close }: { initialRoom?: RoomId; close: () => void }) {
  const [roomId, setRoomId] = useState<string>(initialRoom ?? "");
  const [guests, setGuests] = useState(2);
  const [month, setMonth] = useState("");
  const [reason, setReason] = useState(REASONS[0]);
  const [sent, setSent] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const room = ROOMS.find((candidate) => candidate.id === roomId);
  const capacity = room?.capacity ?? Math.max(...ROOMS.map((candidate) => candidate.capacity));
  const party = Math.min(guests, capacity);
  const guestLabel = (count: number) => `${count} ${count === 1 ? "guest" : "guests"}`;

  useEffect(() => {
    // After the dialog opens, so this wins over its default focus.
    const frame = requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [sent]);

  return (
    <div className="bg-pearl text-botanical">
      {room && (
        <div className="relative h-36 sm:h-44">
          <Photo name={room.image} alt="" sizes="40rem" eager position="50% 62%" />
          <p className="eyebrow absolute bottom-0 left-0 bg-pearl py-2 pr-4 pl-6 sm:pl-10">{room.name}</p>
        </div>
      )}
      <div className="px-6 pt-6 pb-8 sm:px-10 sm:pb-10">
        <div className="flex items-start justify-between gap-6">
          <h2 id="enquiry-title" ref={headingRef} tabIndex={-1} className="display-3 outline-none">
            {sent ? "Your sample enquiry is ready" : "Enquire about your stay"}
          </h2>
          <button type="button" className="link-quiet shrink-0 py-1" onClick={close}>
            Close
          </button>
        </div>
        <p className="mt-4 border-l-2 border-clay bg-sand/60 px-4 py-3 text-sm">
          {sent
            ? "This is a demonstration: nothing was sent or stored."
            : "A demonstration enquiry. Nothing is sent or stored, and no name or contact details are asked for."}
        </p>

        {sent ? (
          <>
            <p className="lede mt-7">
              An enquiry for {guestLabel(party)}, {room ? `in the ${room.name}` : "in whichever room suits best"}, sometime
              {month ? ` in ${month}` : " soon"}, for {reason}.
            </p>
            <button type="button" className="button button-botanical mt-8" onClick={() => setSent(false)}>
              <span>Change the details</span>
            </button>
          </>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <p className="lede mt-7 leading-[2.6]">
              An enquiry for{" "}
              <Blank label="Guests" value={String(party)} onChange={(value) => setGuests(Number(value))}>
                {Array.from({ length: capacity }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>
                    {guestLabel(count)}
                  </option>
                ))}
              </Blank>{" "}
              in{" "}
              <Blank label="Room" value={roomId} onChange={setRoomId}>
                <option value="">any room</option>
                {ROOMS.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    the {candidate.name}
                  </option>
                ))}
              </Blank>{" "}
              sometime{" "}
              <Blank label="Month" value={month} onChange={setMonth}>
                <option value="">soon</option>
                {MONTHS.map((name) => (
                  <option key={name} value={name}>
                    in {name}
                  </option>
                ))}
              </Blank>{" "}
              for{" "}
              <Blank label="Occasion" value={reason} onChange={setReason}>
                {REASONS.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Blank>
              .
            </p>
            <button type="submit" className="button button-botanical mt-8">
              <span>Send sample enquiry</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
