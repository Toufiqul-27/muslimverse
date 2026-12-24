import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { escapeMarkup, shorten } from './site-seo.mjs';

const width = 1200;
const height = 630;
const forest = '#182f27';
const cream = '#fff4db';
const brass = '#ecc489';
const fontfile = fileURLToPath(new URL('./public/assets/bengali-share.ttf', import.meta.url));
const photos = {
  sixty: ['sixty-dome', 'Asm sultan · CC BY-SA 4.0'],
  nine: ['nine-dome', 'Faisal Photography · CC BY 4.0'],
  sona: ['choto-sona', 'Masum-al-Hasan Rocky · CC BY-SA 4.0'],
  kusumba: ['kusumba', 'Asm sultan · CC BY-SA 4.0'],
  alhambra: ['alhambra', 'Palickap · CC BY-SA 4.0'],
  registan: ['registan', 'Oleg Yunakov · CC BY-SA 4.0'],
  suleymaniye: ['suleymaniye', 'İhsan Deniz Kılıçoğlu · CC BY-SA 3.0'],
  cairo: ['cairo', 'Mohammed Ali Moussa · CC BY-SA 4.0'],
  kairouan: ['kairouan', 'ovancantfort · CC BY-SA 2.0'],
  djenne: ['djenne', 'Jurgen · CC BY 2.0']
};
const localCovers = new Map([
  ['ষাট গম্বুজ মসজিদের ছাদ কীভাবে সাজানো', 'sixty'],
  ['বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ', 'sixty'],
  ['নয়গম্বুজ মসজিদে নয়টি ভাগের পরিকল্পনা', 'nine'],
  ['ছোট সোনা মসজিদ ও গৌড়ের স্থাপত্য', 'sona'],
  ['কুসুম্বা মসজিদের শিলালিপি ও পাথরের কাজ', 'kusumba']
]);

const cards = new Map();

function label(text, size, color) {
  return sharp({text: {
    text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
    font: `Noto Serif Bengali ${size}`,
    fontfile, width: 1080, rgba: true, dpi: 72, wrap: 'word-char'
  }}).png().toBuffer();
}

async function titleLabel(text, size, maxHeight) {
  return sharp(await label(shorten(text, 118), size, cream))
    .resize({height: maxHeight, withoutEnlargement: true}).png().toBuffer();
}

function panel(panelWidth, panelHeight, background) {
  return sharp({create: {width:panelWidth, height:panelHeight, channels:3, background}}).png().toBuffer();
}

async function renderCard(title, image, credit, {contribution = false} = {}) {
  const canvas = sharp({create: {width, height, channels:3, background:forest}});
  if (image) {
    const [picture, heading, masthead, byline] = await Promise.all([
      sharp(image).resize(width, 436, {fit:'cover'}).jpeg({quality:84}).toBuffer(),
      titleLabel(title, 41, 99),
      label('MuslimVerse', 23, brass),
      label(credit, 17, cream)
    ]);
    return canvas.composite([
      {input:picture, top:0, left:0},
      {input:masthead, top:451, left:55},
      {input:heading, top:481, left:55},
      {input:byline, top:592, left:55}
    ]).jpeg({quality:84, mozjpeg:true}).toBuffer();
  }
  const [accent, masthead, heading, footer] = await Promise.all([
    panel(70, 5, brass),
    label('MuslimVerse', 38, brass),
    titleLabel(title, 65, 335),
    label(contribution ? 'ভ্রমণ ডায়েরি · muslimverse.cc.cd' : 'বাংলা ও বিশ্বের মুসলিম ঐতিহ্য · muslimverse.cc.cd', 24, cream)
  ]);
  return canvas.composite([
    {input:accent, top:77, left:60},
    {input:masthead, top:108, left:60},
    {input:heading, top:211, left:60},
    {input:footer, top:548, left:60}
  ]).jpeg({quality:84, mozjpeg:true}).toBuffer();
}

function cachedCard(key, render) {
  if (!cards.has(key)) {
    if (cards.size >= 48) cards.delete(cards.keys().next().value);
    cards.set(key, render().catch(error => {
      cards.delete(key);
      throw error;
    }));
  }
  return cards.get(key);
}

export function editorialCard(article) {
  const title = article?.title || 'বাংলা ও বিশ্বের মুসলিম ঐতিহ্য';
  const key = article ? (article.photo ?? localCovers.get(title)) : 'sixty';
  const photo = Object.hasOwn(photos, key) ? photos[key] : null;
  const image = photo ? fileURLToPath(new URL(`./public/assets/${photo[0]}.webp`, import.meta.url)) : null;
  return cachedCard(JSON.stringify(['editorial', key, title]), () => renderCard(title, image, photo?.[1]));
}

export function experienceCard(row) {
  const title = row.title;
  const photo = JSON.parse(row.photo_data || '[]')[0];
  if (photo) return renderCard(title, Buffer.from(photo, 'base64'), 'ছবি · লেখকের ভ্রমণ ডায়েরি');
  return cachedCard(JSON.stringify(['experience', title]), () => renderCard(title, null, null, {contribution:true}));
}
