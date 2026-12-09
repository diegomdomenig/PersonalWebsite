// Prepare an image for a blog post: fix phone rotation, shrink it, strip ALL metadata (GPS, camera...).
// The repo is public, so every image committed to src/ must go through this script.
//
// Usage:
//   node scripts/prepare-image.mjs <input> <output>
//   node scripts/prepare-image.mjs blog_posts/trip/IMG_2031.jpeg src/content/blog/my-trip/harbor.jpg
//
// Output format follows the output file extension (.jpg, .png or .webp).
// Photos: use .jpg. Screenshots, diagrams, charts: use .png.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const MAX_EDGE = 2400; // px; large enough for wide figures on high-DPI screens

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/prepare-image.mjs <input> <output>');
  process.exit(1);
}

const ext = path.extname(output).toLowerCase();
let img = sharp(input).rotate().resize({
  width: MAX_EDGE,
  height: MAX_EDGE,
  fit: 'inside',
  withoutEnlargement: true,
});

if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 85, mozjpeg: true });
else if (ext === '.png') img = img.png({ compressionLevel: 9 });
else if (ext === '.webp') img = img.webp({ quality: 85 });
else {
  console.error(`Unsupported output extension "${ext}". Use .jpg, .png or .webp.`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(output), { recursive: true });
const info = await img.toFile(output); // sharp writes no metadata unless asked to
const meta = await sharp(output).metadata();
if (meta.exif || meta.xmp || meta.iptc) {
  console.error(`Metadata still present in ${output}; do not commit it.`);
  process.exit(1);
}
console.log(`${output}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB, no metadata`);
