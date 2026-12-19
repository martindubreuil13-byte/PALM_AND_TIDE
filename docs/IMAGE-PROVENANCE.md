# Image provenance

All photography in this showcase is AI-generated using ChatGPT, for a fictional
resort. No image represents a verified real property, room or beach. According to
the supplied `assets/photography/IMAGE-README.md`, three images are reused from
the NEST marketing collection for continuity and six were newly generated (that
file does not say which are which). No stock photography is used.

On the site, the footer states that the photography is AI-generated, and the
island section is captioned as illustrative.

## Originals

Kept in `assets/photography/`, which is never served to browsers.

| File | Pixels | Used for | SHA-256 (first 16) |
| --- | --- | --- | --- |
| hero.png | 1672 × 941 | Hero, airport transfer (crop), closing | `8acf3f4e226ae561` |
| resort.png | 1448 × 1086 | Our story | `3ff3626a8389bc13` |
| garden-room.png | 1448 × 1086 | Garden Room | `3d0094ee7c9e10a7` |
| ocean-suite.png | 1448 × 1086 | Ocean Suite | `bc65de2dcca7ace1` |
| pool-villa.png | 1448 × 1086 | Private Pool Villa | `151dc0d62fb101f1` |
| wellness.png | 1448 × 1086 | Spa experience | `c81d64761f0c62ee` |
| dining.png | 1448 × 1086 | Romantic dinner | `82321f6fd6bbc74d` |
| breakfast.png | 1752 × 897 | Breakfast for two | `13161593bfea62a4` |
| island.png | 1672 × 941 | Discover Koh Samui | `b88c532ccea46bd5` |

## Derivatives

`npm run images` (`scripts/optimize-images.mjs`) rebuilds `public/images/` and
`src/content/images.generated.json`:

- WebP, quality 78, at 480, 768, 1080 and 1440 px wide plus native width.
- Never upscaled.
- Two art-directed crops of the hero: `hero-portrait` for tall screens, and
  `arrival` (the reception pavilion) for the airport transfer. No new imagery was
  created.
- A 24 px inline placeholder per image.

Both outputs are meant to be committed, so a deployment does not need to run the
script.

## Known limit

The originals are 1448–1752 px wide. Large and high-density screens upscale the
full-bleed images (hero, island), which softens them. Higher-resolution originals
would fix this; drop them in with the same names and run `npm run images`.
