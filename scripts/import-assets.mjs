// Turns the full-size renders in "3d for protfolio/" into web-sized sources for Astro.
// Usage: npm run assets
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const FROM = '3d for protfolio';
const TO = 'src/assets/renders';

const map = {
  'Alone_cafe-final_full_size.jpg': 'cafe',
  'nabaskar-brahma-fridge-final.jpg': 'fridge',
  'nabaskar-brahma-restroom-final-large.jpg': 'restroom',
  'nxarrtt-alone-woods-studio.webp': 'woods',
  'nxarrtt-edited-for-insta-3.jpg': 'porch',
  'nxarrtt-final-2.jpg': 'bedroom',
  'nxarrtt-hang-around-redo-psd-studio.jpg': 'hang-around',
  'nxarrtt-kitchen-final-edited.jpg': 'kitchen',
  'nxarrtt-lakeside-final.jpg': 'lakeside',
  'nxarrtt-lonely-edited-1080x1350.jpg': 'lonely',
  'nxarrtt-looking-at-sunset-edited.jpg': 'sunset',
  'nxarrtt-pond-side-studio.jpg': 'pond-side',
  'nxarrtt-river-alone-final.jpg': 'river',
  'nxarrtt-shop-photoshop-2-studio-final.jpg': 'shop',
  'nxarrtt-standing-alone-in-city-street-1-edited.jpg': 'city-street',
  'nxarrtt-suffering-final1.jpg': 'doorway',
  'nxarrtt-walk-around-1080-final-2.jpg': 'walk-around',
  'nxarrtt-window-rain-studio.jpg': 'window-rain',
  'nxarrtt-window-sit-studio2.jpg': 'window-seat',
};

await mkdir(TO, { recursive: true });
for (const [src, slug] of Object.entries(map)) {
  await sharp(`${FROM}/${src}`)
    .resize({ width: 1920, height: 2000, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(`${TO}/${slug}.jpg`);
  console.log('✓', slug);
}
