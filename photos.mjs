import sharp from 'sharp';
import { fail } from './security.mjs';

export const photosPerPost = 3;
const inputLimit = 1_500_000;
const outputLimit = 240_000;
const supported = new Set(['jpeg', 'png', 'webp']);
const inputPixels = 16_000_000;
let processing = 0;

export async function prepareVisitPhotos(input, consent, field) {
  if (!Array.isArray(input) || input.length > photosPerPost) fail(400, 'Select up to three photos');
  if (input.length && consent !== true) fail(400, 'Please confirm that you can publish these photos');
  if (processing >= 2) fail(429, 'Photos are being processed. Try again in a moment');
  processing++;
  try {
    const captions = [];
    const images = [];
    for (const item of input) {
      const caption = field(item?.caption, 'photo description', 160);
      const encoded = field(item?.data, 'photo data', inputLimit * 4 / 3);
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) fail(400, 'Invalid photo data');
      const source = Buffer.from(encoded, 'base64');
      if (source.length > inputLimit) fail(413, 'Each photo must be under 1.5 MB');
      let image;
      try {
        const pipeline = sharp(source, {limitInputPixels: inputPixels, failOn: 'warning'});
        const info = await pipeline.metadata();
        if (!supported.has(info.format) || (info.pages || 1) !== 1) fail(400, 'Select a JPEG, PNG or WebP still image');
        image = await pipeline.clone().autoOrient().resize(1200, 1200, {fit: 'inside', withoutEnlargement: true})
          .webp({quality: 78, effort: 2}).toBuffer();
        if (image.length > outputLimit) {
          image = await pipeline.autoOrient().resize(850, 850, {fit: 'inside', withoutEnlargement: true})
            .webp({quality: 57, effort: 2}).toBuffer();
        }
      } catch (error) {
        if (error.status) throw error;
        fail(400, 'The photo could not be read. Use a JPEG, PNG or WebP still image');
      }
      if (image.length > outputLimit) fail(400, 'Try a smaller copy of this photo');
      captions.push(caption);
      images.push(image.toString('base64'));
    }
    return {captions: JSON.stringify(captions), images: JSON.stringify(images)};
  } finally {
    processing--;
  }
}

export function describePhotos(id, captions) {
  return JSON.parse(captions || '[]').map((caption, index) => ({
    caption,
    url: `/visit-photos/${id}/${index + 1}`
  }));
}
