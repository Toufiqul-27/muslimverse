import { readFileSync } from 'node:fs';
import { bagerhatGuide, isBagerhatHistory, renderBagerhatGuide } from './bagerhat-guide.mjs';

export const siteOrigin = 'https://muslimverse.cc.cd';
const siteName = 'MuslimVerse';
// This public tag verifies the canonical URL-prefix property in Search Console.
const searchVerification = 'KlCCSkyWrMcscFoojO4pxgq0cV6byXQU8c55Iek3Ues';
const template = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8');
const defaultCover = '/share/muslimverse.jpg';
const pages = {
  [bagerhatGuide.path]: {
    title: bagerhatGuide.heading + ' | MuslimVerse',
    heading: bagerhatGuide.heading,
    description: bagerhatGuide.description
  },
  '/': {
    title: 'MuslimVerse · বাংলা ও বিশ্বের মুসলিম ঐতিহ্য',
    heading: 'মুসলিম ঐতিহ্য, বাংলা থেকে বিশ্বে',
    description: 'বাগেরহাট থেকে সমরকন্দ ও গ্রানাডা পর্যন্ত মুসলিম ঐতিহ্যের সূত্রসহ ইতিহাস পড়ুন। ভ্রমণ ডায়েরিতে নিজের অভিজ্ঞতা ও ছবি ভাগ করুন।'
  },
  '/histories': {
    title: 'বাংলা ও বিশ্বের মুসলিম ইতিহাস | MuslimVerse',
    heading: 'ইতিহাসের সংগ্রহ',
    description: 'বাগেরহাট, গৌড়, গ্রানাডা, ইস্তাম্বুলসহ নানা জায়গার মুসলিম স্থাপত্য ও ঐতিহ্য নিয়ে বাংলায় সূত্রসহ লেখা।'
  },
  '/experiences': {
    title: 'পাঠকের ভ্রমণ ডায়েরি ও ছবি | MuslimVerse',
    heading: 'ভ্রমণ ডায়েরি',
    description: 'ঐতিহাসিক জায়গায় ঘুরে আসা পাঠকের ভ্রমণ ডায়েরি ও ছবি পড়ুন। নিজের দেখা ঐতিহ্যের গল্পও পাঠাতে পারেন।'
  },
  '/community': {
    title: 'অবদানের নীতি ও গোপনীয়তা | MuslimVerse',
    heading: 'অবদানের নীতি ও গোপনীয়তা',
    description: 'MuslimVerse-এ লেখালেখি, ছবি প্রকাশ, সম্পাদকীয় পর্যালোচনা ও অবদান সরিয়ে নেওয়ার নিয়ম জানুন।'
  },
  '/join': {
    title: 'অ্যাকাউন্ট খুলুন | MuslimVerse',
    heading: 'নতুন অ্যাকাউন্ট খুলুন',
    description: 'ইউজারনেম দিয়ে অ্যাকাউন্ট খুলে আপনার ভ্রমণের অভিজ্ঞতা ও ছবি জমা দিন।',
    noindex: true
  }
};

const summaries = new Map([
  ['ষাট গম্বুজ মসজিদের ছাদ কীভাবে সাজানো', 'ষাট গম্বুজ মসজিদের ছাদে কতটি গম্বুজ ও চারচালা আছে? বাগেরহাটের এই স্থাপনায় স্তম্ভ, খিলান ও ছাদের বিন্যাস সূত্রসহ দেখুন।'],
  ['নয়গম্বুজ মসজিদে নয়টি ভাগের পরিকল্পনা', 'চারটি স্তম্ভ কীভাবে বাগেরহাটের নয়গম্বুজ মসজিদকে নয় ভাগে সাজিয়েছে, ক্লিকযোগ্য ছকে দেখুন। সঙ্গে আছে ঠাকুরদিঘির পাশের স্থাপনাটির ইতিহাস ও সূত্র।'],
  ['বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ', 'মধ্যযুগের খলিফাতাবাদ থেকে আজকের বাগেরহাট। মসজিদ, সমাধিসৌধ, দিঘি আর জলব্যবস্থা ধরে ইউনেস্কো বিশ্ব ঐতিহ্য নগরীটির ইতিহাস পড়ুন।'],
  ['খান জাহানের সমাধিসৌধ ও ঠাকুরদিঘি', 'বাগেরহাটে খান জাহানের সমাধিসৌধ আর পাশের ঠাকুরদিঘির ইতিহাস। বর্গাকার কক্ষ, এক গম্বুজ আর ঐতিহাসিক নগরীর জলাধারের সম্পর্ক জানুন।'],
  ['চুনাখোলা মসজিদে এক গম্বুজের নকশা', 'বাগেরহাটের চুনাখোলা মসজিদের ইটের দেয়াল, খিলানযুক্ত দরজা ও বর্গাকার কক্ষের ওপর এক গম্বুজ কীভাবে বসেছে, সূত্রসহ পড়ুন।'],
  ['সিঙরা মসজিদের ইট, খিলান ও সংরক্ষণ', 'ষাট গম্বুজের কাছের সিঙরা মসজিদের তিনটি পূর্ব প্রবেশপথ, ইটের খিলান ও পরবর্তী সংরক্ষণকাজের ইতিহাস জানুন।'],
  ['ছোট সোনা মসজিদ ও গৌড়ের স্থাপত্য', 'চাঁপাইনবাবগঞ্জের ছোট সোনা মসজিদে ইটের কাঠামো, খোদাই করা পাথর আর চারচালা ছাদের ব্যবহার দিয়ে গৌড়ের স্থাপত্য বুঝুন।'],
  ['কুসুম্বা মসজিদের শিলালিপি ও পাথরের কাজ', 'নওগাঁর কুসুম্বা মসজিদের ৯৬৬ হিজরির শিলালিপি, পাথরের মিহরাব ও নির্মাণশৈলী। বাংলাপিডিয়ার সূত্র দিয়ে স্থাপনাটি ঘুরে দেখুন।'],
  ['ইলিয়াস শাহের সময়ে বাংলা কীভাবে এক হলো', 'লখনৌতি, সাতগাঁও ও সোনারগাঁও কীভাবে ইলিয়াস শাহের শাসনের অধীনে এলো, পুরোনো নগরগুলোর অবস্থান ও ইতিহাসের সূত্র ধরে জানুন।'],
  ['আলহাম্বরা: গ্রানাডার প্রাসাদে পানি, আলো আর লেখা', 'স্পেনের গ্রানাডায় আলহাম্বরার জলাধার, আঙিনা ও আরবি শিলালিপি দিয়ে নাসরিদ প্রাসাদের ইতিহাস পড়ুন। সঙ্গে হেনেরালিফে ও আলবাইসিন।'],
  ['সমরকন্দ: রেগিস্তানের তিন মাদ্রাসা ও একটি শহরের বদল', 'উজবেকিস্তানের সমরকন্দে রেগিস্তানের তিন মাদ্রাসা কেন আলাদা সময়ে গড়ে উঠেছিল, আর উলুঘ বেগের মানমন্দির শহরের ইতিহাসে কী যোগ করে জানুন।'],
  ['ইস্তাম্বুল: সুলেইমানিয়ে মসজিদের চারপাশে একটি মহল্লা', 'ইস্তাম্বুলে মিমার সিনানের সুলেইমানিয়ে মসজিদের গম্বুজ, পাহাড়ি আঙিনা ও চারপাশের শিক্ষাপ্রতিষ্ঠান ধরে উসমানীয় মহল্লার ইতিহাস বুঝুন।'],
  ['পুরোনো কায়রো: মসজিদ, মাদ্রাসা আর পথের ইতিহাস', 'মিশরের পুরোনো কায়রোয় মসজিদ, মাদ্রাসা, বাজার আর পানির স্থাপনা একই পথে কীভাবে গড়ে উঠেছে, ফাতেমীয় থেকে মামলুক যুগ ধরে পড়ুন।'],
  ['কাইরুয়ান: তিউনিসিয়ার প্রাচীন নগর ও বড় মসজিদ', 'তিউনিসিয়ার কাইরুয়ানের বড় মসজিদের আঙিনা, মিনার ও স্তম্ভের সারি দেখুন। পুরোনো মহল্লা ও আঘলাবীয় জলাধারও এই নগরীর গল্পের অংশ।'],
  ['জেনে: মালির মাটির মসজিদ আর শহরের কারিগরি', 'মালির জেনের বড় মসজিদে মাটি আর কাঠ কীভাবে ব্যবহৃত হয়, এবং নিয়মিত মেরামত কেন নগরের ঐতিহ্যের অংশ, সূত্রসহ পড়ুন।'],
  ['কাল্পনিক নমুনা · বাগেরহাটে কাটানো এক বিকেল', 'বাগেরহাটের ষাট গম্বুজ মসজিদ ঘিরে একটি কাল্পনিক ভ্রমণ ডায়েরি। নিজের ভ্রমণের লেখা কীভাবে সাজাতে পারেন, তার সম্পাদকীয় উদাহরণ।']
]);

export function escapeMarkup(text) {
  return String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);
}

export function shorten(text, limit) {
  const compact = text.trim().replace(/\s+/g, ' ');
  if (compact.length <= limit) return compact;
  const end = compact.lastIndexOf(' ', limit - 1);
  if (end > limit / 2) return compact.slice(0, end) + '…';
  const graphemes = new Intl.Segmenter('bn').segment(compact);
  let short = '';
  for (const {segment} of graphemes) {
    if (short.length + segment.length >= limit) break;
    short += segment;
  }
  return short + '…';
}

export const pagePath = (kind, id) => `/${kind}/${id}`;
const absolute = path => new URL(path, siteOrigin).href;

function prose(text) {
  return text.split(/\n\s*\n/).filter(part => part.trim()).map(block => {
    const lines = block.trim().split(/\r?\n/);
    const title = lines[0].startsWith('## ') ? lines.shift().slice(3) : '';
    const paragraph = lines.join(' ').trim();
    return (title ? `<h2>${escapeMarkup(title)}</h2>` : '')
      + (paragraph ? `<p>${escapeMarkup(paragraph)}</p>` : '');
  }).join('\n');
}

export const isSitePage = path => Object.hasOwn(pages, path);

function pageSource(row) {
  if (!row.url || !row.ref) return '';
  let url;
  try { url = new URL(row.url); } catch { return ''; }
  if (!['http:', 'https:'].includes(url.protocol)) return '';
  return `<p><a href="${escapeMarkup(url.href)}">${escapeMarkup(row.ref)}</a></p>`;
}

function articleSeo(kind, row) {
  const path = pagePath(kind, row.id);
  const text = row.body || row.trans || '';
  const description = summaries.get(row.title) || shorten(text.replace(/^##\s+.*$/gm, ''), 158)
    || pages[kind === 'histories' ? '/histories' : '/experiences'].description;
  const index = kind !== 'histories' || Boolean(row.body && !row.parent_id);
  return {
    path,
    title: `${row.title} | ${siteName}`,
    description,
    cover: `/share${path}.jpg`,
    coverAlt: `MuslimVerse · ${row.title}`,
    type: 'article',
    noindex: !index,
    body: `<article class="article rich-text">
      <a class="article-back" href="/${kind}">← ${pages['/' + kind].heading}</a>
      <h1>${escapeMarkup(row.title)}</h1>
      ${prose(text)}
      ${pageSource(row)}
      ${kind === 'histories' && isBagerhatHistory(row.title)
        ? `<p><a href="${bagerhatGuide.path}">${bagerhatGuide.heading}</a></p>` : ''}
    </article>`
  };
}

function staticSeo(path, entries) {
  const page = pages[path];
  if (path === bagerhatGuide.path) return {...page, path, cover:bagerhatGuide.cover, coverAlt:bagerhatGuide.heading,
    type:'article', body:renderBagerhatGuide(entries || [])};
  const guideLink = `<a href="${bagerhatGuide.path}">${bagerhatGuide.heading}</a>`;
  const links = path === '/'
    ? `<ul><li>${guideLink}</li><li><a href="/histories">ইতিহাসের সংগ্রহ</a></li><li><a href="/experiences">ভ্রমণ ডায়েরি</a></li></ul>`
    : entries?.length ? `<ul>${entries.map(row =>
      `<li><a href="${pagePath(path.slice(1), row.id)}">${escapeMarkup(row.title)}</a></li>`).join('\n')}</ul>` : '';
  return {...page, path, cover:defaultCover, coverAlt:'MuslimVerse · বাংলা ও বিশ্বের মুসলিম ঐতিহ্য',
    type:'website', body:`<section class="article rich-text"><h1>${page.heading}</h1><p>${page.description}</p>${path === '/histories' ? `<p>${guideLink}</p>` : ''}${links}</section>`};
}

function renderHead(seo, verifyOwnership) {
  const tag = (kind, key, value) => `<meta ${kind}="${key}" content="${escapeMarkup(value)}">`;
  const property = (key, value) => tag('property', key, value);
  const meta = (key, value) => tag('name', key, value);
  const canonical = absolute(seo.path);
  const image = absolute(seo.cover);
  return [
    `<title>${escapeMarkup(seo.title)}</title>`,
    meta('description', seo.description),
    ...(verifyOwnership ? [meta('google-site-verification', searchVerification)] : []),
    `<link rel="canonical" href="${escapeMarkup(canonical)}">`,
    ...(seo.noindex ? [meta('robots', 'noindex, follow')] : []),
    property('og:type', seo.type),
    property('og:site_name', siteName),
    property('og:locale', 'bn_BD'),
    property('og:title', seo.title),
    property('og:description', seo.description),
    property('og:url', canonical),
    property('og:image', image),
    property('og:image:type', 'image/jpeg'),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', seo.coverAlt),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', seo.title),
    meta('twitter:description', seo.description),
    meta('twitter:image', image),
    meta('twitter:image:alt', seo.coverAlt)
  ].join('\n  ');
}

export function renderPublicPage(path, {kind, article, entries, verifyOwnership = false} = {}) {
  const seo = article ? articleSeo(kind, article) : staticSeo(path, entries);
  return template.replace(/<!-- page:(head|body) -->/g, (_, part) => part === 'head' ? renderHead(seo, path === '/' && verifyOwnership) : seo.body);
}

export function sitemap(histories, experiences) {
  const urls = [...Object.keys(pages).filter(path => !pages[path].noindex),
    ...histories.map(row => pagePath('histories', row.id)),
    ...experiences.map(row => pagePath('experiences', row.id))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url><loc>${escapeMarkup(absolute(path))}</loc></url>`).join('\n')}
</urlset>
`;
}

export const robots = `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`;
