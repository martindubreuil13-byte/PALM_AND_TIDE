# Architecture

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and Motion. One
statically prerendered page; no server code, API routes or storage.

The site deliberately represents a hotel website **before** NEST integration:
visitors can enquire (simulated), not book.

## Layout

```
src/app/                  layout, page, global styles and design tokens
src/components/sections/  one component per section of the page
src/components/enquiry/   the simulated enquiry (live)
src/components/booking/   booking UI (dormant, not imported by the page)
src/components/           header, wordmark, floating CTA, photo and motion
src/content/resort.ts     all copy and demonstration data
src/lib/booking/          domain types, date rules, gateway and mock
assets/photography/       original images (not served)
public/images/            generated WebP derivatives
tests/                    unit (Vitest) and UI (Playwright + axe)
```

## Design

A travel-editorial layout on one grid: `.shell` sets the page edges and
`.editorial` the twelve columns. Sections alternate warm ivory, deep botanical
and full-bleed photography. Display type is Bodoni Moda (optical sizes) with
Figtree for text, self-hosted at build time by `next/font` (the first build needs
network access). The type scale is the `display-*` and `lede` classes in
`globals.css`. The arch in the wordmark recurs as the story window. `clay-deep`
is a darkened burnt clay for small text that needs 4.5:1 contrast.

## Enquiry

`EnquiryProvider` holds one native dialog. `EnquireButton` opens it, optionally
with a room preselected. It asks for no name, contact details or free text, and
makes no request and writes no storage. A real enquiry form would need consent,
a privacy notice, spam protection and a server endpoint.

## Booking and the NEST boundary

```
UI  →  BookingProvider  →  BookingGateway (interface)  →  mockBookingGateway
                                                      ↳  a NEST adapter, later
```

`src/lib/booking/gateway.ts` defines `checkAvailability`, `createQuote` and
`submitRequest`. `src/lib/booking/index.ts` is the only place an implementation is
chosen. The mock is stateless and deterministic. No NEST endpoints, payloads or
authentication are assumed.

### Activating the booking UI

1. In `src/app/page.tsx`, import `BookingExperience` and `DateBar` from
   `@/components/booking/BookingExperience`, wrap the page content in
   `BookingExperience`, and place `<DateBar />` after `<Hero />`.
2. Where a button should book rather than enquire, use `BookButton` (same
   module); it accepts `roomId` or `addOnId`.
3. Update the disclosure and footer wording.
4. Run `BOOKING_ENABLED=1 npm run test:e2e` after a build. This runs the booking
   tests and skips the "no booking controls" check. Those tests cover the date bar
   and end-to-end flow; add coverage for any `BookButton` you place.

### Connecting NEST

1. Implement `BookingGateway` in a new adapter, mapping NEST data to `types.ts`.
2. Keep credentials on the server: add a route handler or server action between
   the browser and NEST.
3. Select the adapter in `index.ts`.

Still needed for real bookings: live rates on the room sections (they read
`resort.ts`), add-on prices owned by NEST, guest details and consent, payment,
cancellation terms, taxes, idempotent submission, and removal of the
"Demonstration only" wording and `simulated` flag.

## Motion

Four sequences:

1. **Hero:** the frame opens while the image settles (CSS, runs before scripts).
2. **Story:** an arched window widens with scroll position.
3. **Rooms:** each photograph unveils from its own side.
4. **Island:** the view widens to full bleed; photograph and title drift apart.

Rules: text is never waiting at zero opacity, scroll is never pinned or
hijacked, and animated elements carry `data-motion`. CSS neutralises those for
`prefers-reduced-motion`, and a `<noscript>` rule does the same without
JavaScript. Quote rotation also stops under reduced motion.

## Images

`Photo` renders a plain `<img>` with `srcset` from the generated manifest, so
widths are exact and no runtime image optimiser is needed. The hero uses
`<picture>` to serve a portrait crop to tall screens. The airport transfer uses a
second crop of the hero (`arrival`).

## Accessibility

Skip link, semantic landmarks, native `<dialog>` for the enquiry and menu (focus
trap, Escape, focus return), labelled controls, pausable carousel. Automated axe
checks cover the page and both enquiry states; they do not replace a manual
screen reader and keyboard review.
