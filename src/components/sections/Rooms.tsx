"use client";

/* Sequence three: each room unveils from its own side of the page. */
import { formatTHB, ROOMS, type Room } from "@/content/resort";
import { EnquireButton } from "../enquiry/Enquiry";
import { Rise, Sequence, Unveil } from "../motion";
import { Photo } from "../Photo";

function RoomSection({ room, index }: { room: Room; index: number }) {
  const flipped = index % 2 === 1;
  const dark = !flipped;

  return (
    <article
      className={dark ? "on-dark bg-botanical text-pearl" : "bg-pearl text-botanical"}
      aria-labelledby={`${room.id}-title`}
    >
      <div className={`shell ${index === 0 ? "pb-16 sm:pb-24" : "py-16 sm:py-24"}`}>
        <Sequence className="editorial items-center gap-y-10">
          <Unveil
            from={flipped ? "right" : "left"}
            className={`lift col-span-12 aspect-[4/3] lg:col-span-7 lg:row-start-1 ${flipped ? "lg:col-start-6" : "lg:col-start-1"}`}
          >
            <Photo name={room.image} alt={room.alt} sizes="(min-width: 1024px) 58vw, 100vw" />
          </Unveil>

          <div
            data-room-copy
            className={`col-span-12 md:grid md:grid-cols-2 md:gap-x-8 lg:col-span-5 lg:row-start-1 lg:block xl:col-span-4 ${
              flipped ? "lg:col-start-1" : "lg:col-start-8 xl:col-start-9"
            }`}
          >
            <Rise>
              <p className="eyebrow">Sleeps {room.capacity} · {room.inventoryLabel.toLowerCase()}</p>
              <h3 id={`${room.id}-title`} className="display-2 mt-4">
                {room.name}
              </h3>
              <p className="lede mt-3">{room.line}</p>
              <p className="mt-4 opacity-90">{room.description}</p>
            </Rise>
            <Rise className="mt-6 md:mt-0 lg:mt-6">
              <ul aria-label="Amenities" className="grid grid-cols-2 gap-x-6 text-sm">
                {room.amenities.map((amenity) => (
                  <li key={amenity} className="border-t border-current/25 py-2.5">
                    {amenity}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-baseline gap-2 border-t border-current/25 pt-5">
                <span className="text-sm">From</span>
                <span className="font-display text-3xl">{formatTHB(room.nightlyRate)}</span>
                <span className="text-sm">per night</span>
              </p>
              <EnquireButton roomId={room.id} className={`button mt-6 ${dark ? "button-pearl" : "button-botanical"}`} />
            </Rise>
          </div>
        </Sequence>
      </div>
    </article>
  );
}

export function Rooms() {
  return (
    <section id="stay" aria-labelledby="stay-title">
      <div className="on-dark bg-botanical text-pearl">
        <div className="shell pt-20 pb-14 sm:pt-28 sm:pb-20">
          <div className="editorial items-end gap-y-6">
            <div className="col-span-12 md:col-span-7">
              <p data-edge className="eyebrow">Stay</p>
              <h2 id="stay-title" className="display-1 mt-6">
                Three ways to
                <br />
                wake slowly.
              </h2>
            </div>
            <p className="col-span-12 max-w-md opacity-90 md:col-span-5 lg:col-span-4 lg:col-start-9">
              A room among the leaves, a suite facing the water, or a walled garden with a pool of its own. Rates are
              illustrative, per room, per night.
            </p>
          </div>
        </div>
      </div>
      {ROOMS.map((room, index) => (
        <RoomSection key={room.id} room={room} index={index} />
      ))}
    </section>
  );
}
