# Palm & Tide Boutique Resort

*A quieter kind of luxury.* A **fictional** boutique resort on Koh Samui, built by
MINDRA to demonstrate bespoke hospitality website design. It shows the hotel site
connected to the live NEST demonstration booking page. The booking links open
NEST directly; reservations are for demonstration only, not real accommodation.
Rooms, showcase rates, guest quotes and photography are invented or AI-generated.

## Run

Requires Node 20.9 or later.

```bash
npm install
npm run dev          # http://localhost:3001
```

| Command | Does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types and `tsc` |
| `npm test` | Unit tests (dormant booking rules and dates) |
| `npm run build` | Production build |
| `npm run test:e2e` | UI and accessibility tests: desktop, tablet, mobile. Needs a build; uses port 3101 |
| `npm run check` | All of the above, in order |
| `npm run images` | Rebuild WebP derivatives from the originals |

The first UI test run also needs `npx playwright install chromium`.

## Documentation

- [Architecture](docs/ARCHITECTURE.md), including the NEST integration boundary
- [Image provenance](docs/IMAGE-PROVENANCE.md)

## Demonstration content

Room amenities, story copy, rates and guest quotes are invented. The notes about
Koh Samui name real places (Hin Ta and Hin Yai, Fisherman's Village in Bophut,
Ang Thong); verify them before using the copy for a real client.

Experience prices assume: breakfast per two guests per morning, transfer one way,
dinner for two once, spa per experience. Confirm before activating booking.

The site asks search engines not to index it (`src/app/layout.tsx`).

## Project rules

Separate from NEST and other MINDRA projects. No paid dependencies. No personal
data, payments, reservation engine or database.
