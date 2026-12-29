/**
 * All editorial copy and demonstration data. Palm & Tide is fictional:
 * rooms, rates, amenities and guest quotes are invented for this showcase.
 */
import type { AddOnId, RoomId } from "@/lib/booking/types";
import type { ImageName } from "@/components/Photo";

export const NAV_LINKS = [
  { href: "#story", label: "Our story" },
  { href: "#stay", label: "Stay" },
  { href: "#experiences", label: "Experiences" },
  { href: "#island", label: "The island" },
] as const;

export interface Room {
  id: RoomId;
  name: string;
  inventory: number;
  inventoryLabel: string;
  capacity: number;
  nightlyRate: number;
  image: ImageName;
  alt: string;
  line: string;
  description: string;
  amenities: string[];
}

export const ROOMS: Room[] = [
  {
    id: "garden-room",
    name: "Garden Room",
    inventory: 6,
    inventoryLabel: "Six rooms",
    capacity: 2,
    nightlyRate: 1800,
    image: "garden-room",
    alt: "Garden Room with a king bed and sliding doors open to a planted private terrace",
    line: "Wake among the leaves.",
    description:
      "Teak, linen and morning shade. The doors slide back to a private terrace where banana leaves do the work of curtains.",
    amenities: ["King bed", "Private garden terrace", "Air conditioning", "Wi-Fi"],
  },
  {
    id: "ocean-suite",
    name: "Ocean Suite",
    inventory: 4,
    inventoryLabel: "Four suites",
    capacity: 3,
    nightlyRate: 2800,
    image: "ocean-suite",
    alt: "Ocean Suite with a daybed and a balcony looking over palms to the sea",
    line: "Let the horizon keep time.",
    description:
      "A high woven ceiling, a long daybed and a balcony set for two, looking out over the palms to open water.",
    amenities: ["King bed and daybed", "Sea-view balcony", "Air conditioning", "Wi-Fi"],
  },
  {
    id: "pool-villa",
    name: "Private Pool Villa",
    inventory: 2,
    inventoryLabel: "Two villas",
    capacity: 4,
    nightlyRate: 4500,
    image: "pool-villa",
    alt: "Pool Villa bedroom with folding doors open to a private pool, loungers and frangipani",
    line: "A garden, a pool, no one else.",
    description:
      "Fold the whole wall away. A walled garden, a still green pool and a shaded sala that belong only to you.",
    amenities: ["Private pool", "Walled garden and sala", "Air conditioning", "Wi-Fi"],
  },
];

export interface Experience {
  id: AddOnId;
  name: string;
  price: number;
  basis: string;
  description: string;
  image: ImageName;
  alt: string;
  /** Focal point kept when cropped. */
  position?: string;
}

export const EXPERIENCES: Experience[] = [
  {
    id: "breakfast",
    name: "Breakfast for two",
    price: 500,
    basis: "for two, per morning",
    description: "Ripe fruit, good coffee and something warm from the kitchen, served beside the garden.",
    image: "breakfast",
    alt: "Open-air restaurant with linen-covered tables beside the garden and pool",
    position: "46% 50%",
  },
  {
    id: "spa",
    name: "Spa experience",
    price: 1500,
    basis: "per experience",
    description: "Shutters open to the garden, warm oil and a brass bowl of frangipani.",
    image: "wellness",
    alt: "Open-air spa pavilion with two treatment beds facing the garden",
    position: "55% 50%",
  },
  {
    id: "dinner",
    name: "Romantic dinner",
    price: 1900,
    basis: "one dinner for two",
    description: "A candlelit table on the terrace as the pool lights come on.",
    image: "dining",
    alt: "Candlelit table for two on a terrace overlooking the pool at dusk",
    position: "50% 60%",
  },
  {
    id: "transfer",
    name: "Airport transfer",
    price: 1200,
    basis: "one way, per booking",
    description: "Someone waiting with your name and a cold towel, and an easy drive to the door.",
    image: "arrival",
    alt: "The lantern-lit arrival pavilion and reception at dusk",
    position: "50% 35%",
  },
];

export const ISLAND_NOTES = [
  {
    title: "Stone and tide",
    body: "South of Lamai, the granite shapes of Hin Ta and Hin Yai sit in the surf. Go early, then find shade and do very little.",
  },
  {
    title: "An evening in Bophut",
    body: "Old timber shophouses in Fisherman’s Village, lanterns over the lane, supper with your feet near the sand.",
  },
  {
    title: "Out on the water",
    body: "The limestone islands of Ang Thong lie across the gulf: a long, slow boat day when the sea and the season allow.",
  },
];

/** Fictional demonstration content. Never present these as real reviews. */
export const IMPRESSIONS = [
  {
    quote: "I arrived with a list of things to do. By the second morning I had lost it, and did not go looking.",
    attribution: "Sample guest, Garden Room",
  },
  {
    quote: "We watched the light change on the water from breakfast until it was nearly lunch. Nobody hurried us.",
    attribution: "Sample guest, Ocean Suite",
  },
  {
    quote: "The children swam, we slept, and for four days nobody asked what time it was.",
    attribution: "Sample guest, Private Pool Villa",
  },
];

export const DISCLOSURE =
  "Palm & Tide is a fictional resort, created by MINDRA as a hospitality design showcase. Photography is AI-generated; rooms, rates and guest quotes are invented. The booking links open a live NEST demonstration. Bookings are test reservations only, not real accommodation; sample prices on this showcase are illustrative.";

export function formatTHB(amount: number): string {
  return `THB ${amount.toLocaleString("en-US")}`;
}
