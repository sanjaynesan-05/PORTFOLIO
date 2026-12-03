// Single source of truth for all design artwork.
//  - thumb: ~640px wide, for the animated tiles and gallery grid (fast)
//  - large: max 2400px, for the full-screen viewer (sharp but memory-safe)
//  - src:   the untouched original, used for downloads
const originals = import.meta.glob("../assets/designs/*.webp", {
  eager: true,
  import: "default",
});
const thumbs = import.meta.glob("../assets/designs/thumbs/*.webp", {
  eager: true,
  import: "default",
});
const larges = import.meta.glob("../assets/designs/large/*.webp", {
  eager: true,
  import: "default",
});

const numberOf = (path) => Number(path.match(/(\d+)\.webp$/)[1]);

export const designs = Object.keys(originals)
  .map(numberOf)
  .sort((a, b) => a - b)
  .map((n) => ({
    id: n,
    src: originals[`../assets/designs/${n}.webp`],
    thumb: thumbs[`../assets/designs/thumbs/${n}.webp`] ?? originals[`../assets/designs/${n}.webp`],
    large: larges[`../assets/designs/large/${n}.webp`] ?? originals[`../assets/designs/${n}.webp`],
    title: `Design ${String(n).padStart(2, "0")}`,
    fileName: `sanjay-nesan-design-${n}.webp`,
  }));

// Lightweight images for the animated Design section tiles
export const designImages = designs.map((d) => d.thumb);

// Google Drive folder with the complete design portfolio
export const MORE_WORKS_URL =
  "https://drive.google.com/drive/folders/1AoHxTiLAMTFu_LUKFelgp0JLUPdgVtdi?usp=sharing";
