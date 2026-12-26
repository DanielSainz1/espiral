// Renders each catalog logo as a 120×120 PNG app-icon tile (public/logos/<id>.png).
// Used by the Scriptable home-screen widget, which cannot draw SVG.
// Run: pnpm logos
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { CATALOG } from '../src/data/catalog.ts';
import { BRAND_PATHS } from '../src/data/brandPaths.ts';

const SIZE = 120;
const out = 'public/logos';
mkdirSync(out, { recursive: true });

for (const s of CATALOG) {
  const inner = s.logo
    ? `<g transform="translate(${SIZE * 0.21} ${SIZE * 0.21}) scale(${(SIZE * 0.58) / 24})"><path d="${BRAND_PATHS[s.logo]}" fill="${s.fg}"/></g>`
    : `<text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${SIZE * 0.4}" fill="${s.fg}">${s.monogram ?? s.name[0]}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" rx="${SIZE * 0.26}" fill="${s.bg}"/>${inner}</svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${out}/${s.id}.png`);
}
console.log(`${CATALOG.length} logos written to ${out}`);
