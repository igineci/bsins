/** Owner portrait for the contact tab: assets-src/boris.jpg → public/boris-{200,389}.webp (389 = source size) */
import sharp from 'sharp';

for (const size of [200, 389]) {
  const out = `public/boris-${size}.webp`;
  await sharp('assets-src/boris.jpg').resize(size, size, { fit: 'cover', position: 'attention' }).webp({ quality: 80 }).toFile(out);
  console.log(out);
}
