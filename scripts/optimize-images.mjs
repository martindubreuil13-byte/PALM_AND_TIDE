/**
 * Builds responsive WebP derivatives from the original photography.
 *
 * Originals stay in assets/photography (never served). Output goes to
 * public/images, plus a manifest the <Photo> component reads.
 *
 *   npm run images
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "assets/photography");
const outputDir = path.join(root, "public/images");
const manifestPath = path.join(root, "src/content/images.generated.json");

const WIDTHS = [480, 768, 1080, 1440];
const QUALITY = 78;

/** Art-directed crops (source pixels) for viewports where `cover` wastes bytes. */
const CROPS = [
  // Portrait hero: reception pavilion and pool.
  { name: "hero-portrait", source: "hero", region: { left: 690, top: 0, width: 580, height: 941 } },
  // Lit reception pavilion, used for the airport transfer.
  { name: "arrival", source: "hero", region: { left: 740, top: 250, width: 544, height: 680 } },
];

async function derive(name, pipeline, width, height) {
  const widths = [...new Set([...WIDTHS.filter((w) => w < width), width])];

  const variants = await Promise.all(
    widths.map(async (w) => {
      const file = `${name}-${w}.webp`;
      await pipeline()
        .resize({ width: w })
        .webp({ quality: QUALITY, effort: 5 })
        .toFile(path.join(outputDir, file));
      return { width: w, src: `/images/${file}` };
    }),
  );

  const placeholder = await pipeline().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();

  return [
    name,
    { width, height, variants, placeholder: `data:image/webp;base64,${placeholder.toString("base64")}` },
  ];
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

const names = (await readdir(sourceDir))
  .filter((file) => file.endsWith(".png"))
  .map((file) => file.replace(/\.png$/, ""))
  .sort();

const jobs = names.map(async (name) => {
  const input = path.join(sourceDir, `${name}.png`);
  const { width, height } = await sharp(input).metadata();
  return derive(name, () => sharp(input), width, height);
});

for (const crop of CROPS) {
  const input = path.join(sourceDir, `${crop.source}.png`);
  const { width, height } = crop.region;
  // Materialise the crop first so later resizes apply to the cropped frame.
  const buffer = await sharp(input).extract(crop.region).png().toBuffer();
  jobs.push(derive(crop.name, () => sharp(buffer), width, height));
}

const manifest = Object.fromEntries(await Promise.all(jobs));
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Generated WebP derivatives for ${Object.keys(manifest).length} images.`);
