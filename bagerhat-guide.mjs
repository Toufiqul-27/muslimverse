export const bagerhatGuide = {
  path: '/guides/bagerhat-one-day',
  cover: '/share/bagerhat-one-day.jpg',
  heading: 'বাগেরহাটে এক দিনে কী কী দেখবেন',
  description: 'ষাট গম্বুজ, সিঙরা মসজিদ, খান জাহানের সমাধি ও নয়গম্বুজ মসজিদ নিয়ে এক দিনের বাগেরহাট ভ্রমণপথ। চারটি জায়গার মানচিত্র ও ইতিহাস একসঙ্গে।'
};

const stops = [
  {
    name: 'ষাট গম্বুজ মসজিদ',
    article: 'ষাট গম্বুজ মসজিদের ছাদ কীভাবে সাজানো',
    map: 'Shait Gumbad Mosque, Bagerhat, Bangladesh',
    note: 'এখান থেকে শুরু করুন। সারিবদ্ধ স্তম্ভ আর খিলানের ওপর ছাদের নানা অংশ কীভাবে বসানো, সেটা দেখুন। ভেতরে ঢোকার সুযোগ পেলে মাঝের চারচালা ছাদ আর পাশের গোল গম্বুজগুলোর পার্থক্য খেয়াল করুন।'
  },
  {
    name: 'সিঙরা মসজিদ',
    article: 'সিঙরা মসজিদের ইট, খিলান ও সংরক্ষণ',
    map: 'Singair Mosque, Bagerhat, Bangladesh',
    note: 'ষাট গম্বুজ মসজিদের দক্ষিণ-পূর্বে কাছেই এক গম্বুজের সিঙরা মসজিদ। সামনে দাঁড়িয়ে পূর্ব দিকের তিনটি খিলানপথ দেখুন। একই এলাকার দুই মসজিদে ইট ব্যবহার করেও ঘরের আকার ও ছাদের নকশা কতটা আলাদা, এখানে তা বোঝা যায়।'
  },
  {
    name: 'খান জাহানের সমাধিসৌধ ও ঠাকুরদিঘি',
    article: 'খান জাহানের সমাধিসৌধ ও ঠাকুরদিঘি',
    map: 'Khan Jahan Ali Mausoleum, Bagerhat, Bangladesh',
    note: 'এরপর ঠাকুরদিঘির দিকে যান। উত্তর পাড়ে খান জাহানের সমাধি কমপ্লেক্স। সমাধির বর্গাকার গঠন আর এক গম্বুজ দেখুন। দিঘি ও আশপাশের স্থাপনাগুলো মিলিয়ে পুরোনো খলিফাতাবাদের এই অংশটি বোঝা সহজ হয়।'
  },
  {
    name: 'নয়গম্বুজ মসজিদ',
    article: 'নয়গম্বুজ মসজিদে নয়টি ভাগের পরিকল্পনা',
    map: 'Nine Dome Mosque, Bagerhat, Bangladesh',
    note: 'ঠাকুরদিঘির পশ্চিম পাড়ের নয়গম্বুজ মসজিদে শেষ করুন। চারটি স্তম্ভের সাহায্যে কক্ষটি কীভাবে তিন সারিতে নয় ভাগে ভাগ হয়েছে, যাওয়ার আগে লেখার ক্লিকযোগ্য ছকে দেখে নিতে পারেন।'
  }
];

const nearby = new Set([
  ...stops.map(stop => stop.article),
  'বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ',
  'চুনাখোলা মসজিদে এক গম্বুজের নকশা'
]);

export const isBagerhatHistory = title => nearby.has(title);

export function renderBagerhatGuide(histories) {
  const findId = title => histories.find(article => article.title === title)?.id;
  const itinerary = stops.map((stop, index) => {
    const id = findId(stop.article);
    const map = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(stop.map);
    return `<li class="card pad">
      <h3>${stop.name}</h3>
      <p>${stop.note}</p>
      <div class="row guide-stop-links">
        <a href="${map}" target="_blank" rel="noopener" aria-label="${stop.name} মানচিত্রে দেখুন">মানচিত্রে দেখুন</a>
        ${id ? `<a href="/histories/${id}" aria-label="${stop.name} সম্পর্কিত ইতিহাস পড়ুন">${index === 3 ? 'ইতিহাস ও গম্বুজের ছক দেখুন' : 'ইতিহাস পড়ুন'}</a>` : ''}
      </div>
    </li>`;
  }).join('\n');
  const city = findId('বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ');
  return `<article class="article rich-text" data-bagerhat-guide>
    <a class="article-back" href="/histories">← ইতিহাসের সংগ্রহ</a>
    <p class="kicker">ভ্রমণপথ · বাগেরহাট</p>
    <h1>${bagerhatGuide.heading}</h1>
    <p>বাগেরহাট শহরে এক দিনের সময় থাকলে সকালে ষাট গম্বুজ ও সিঙরা মসজিদ দেখুন। দিনের দ্বিতীয় ভাগ ঠাকুরদিঘির জন্য রাখুন। সেখানে খান জাহানের সমাধিসৌধ ও নয়গম্বুজ মসজিদ কাছাকাছি।</p>
    <div class="row article-meta">
      <a href="#stops">চারটি জায়গা দেখুন</a>
      <button type="button" class="text-link" data-action="nativeShare">শেয়ার করুন</button>
      <button type="button" class="text-link" data-action="share">লিংক কপি করুন</button>
      <span id="share-status" role="status"></span>
    </div>
    <figure class="reading-photo">
      <img src="/assets/sixty-dome.webp" alt="বাগেরহাটের ষাট গম্বুজ মসজিদ" fetchpriority="high" decoding="async">
      <figcaption>ষাট গম্বুজ মসজিদ · <a href="https://commons.wikimedia.org/wiki/File:60_Dome_Mosque,_Bagerhat.jpg">Asm sultan</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
    </figure>
    <section id="stops" class="guide-section" aria-labelledby="stops-heading">
      <h2 id="stops-heading">চারটি জায়গা যে ক্রমে দেখবেন</h2>
      <ol class="guide-stops">${itinerary}</ol>
    </section>
    <section aria-labelledby="planning-heading">
      <h2 id="planning-heading">সময় কম হলে কীভাবে বেছে নেবেন</h2>
      <p>দুই জায়গা দেখার সময় থাকলে ষাট গম্বুজ আর নয়গম্বুজ বেছে নিন। বড় স্তম্ভনির্ভর প্রার্থনাকক্ষ ও নয় ভাগে সাজানো ছোট কক্ষ পাশাপাশি পড়া যায়। এক জায়গাতেই থাকতে চাইলে ষাট গম্বুজ ও কাছের সিঙরা মসজিদ ধরুন।</p>
      <p>যাওয়ার দিন প্রবেশের সময় ও ছবি তোলার নিয়ম স্থানীয়ভাবে মিলিয়ে নিন। প্রার্থনা চললে অপেক্ষা করুন এবং সমাধি প্রাঙ্গণে দর্শনার্থীদের নির্দেশনা মেনে চলুন।</p>
    </section>
    <section class="card pad related" aria-labelledby="guide-visits">
      <h2 id="guide-visits">আপনার দেখা বাগেরহাট</h2>
      <p>কোন স্থাপনাটি মনে রয়ে গেল বা কোন পথ ধরে গিয়েছিলেন, লিখে রাখুন। নিজের তোলা ছবি দিয়ে ভ্রমণ ডায়েরিটি পাঠাতে পারেন।</p>
      <div class="row guide-stop-links">
        <button class="primary" type="button" data-action="go" data-page="experience-studio"${city ? ` data-history="${city}"` : ''}>ছবি ও গল্প পাঠান</button>
        <a href="/experiences">ভ্রমণ ডায়েরির সংগ্রহ</a>
      </div>
    </section>
    <section class="reference card pad" aria-labelledby="guide-sources">
      <h2 id="guide-sources">পথ ও ইতিহাসের সূত্র</h2>
      <ul>
        <li><a href="https://whc.unesco.org/en/list/321/maps">UNESCO · বাগেরহাটের বিশ্ব ঐতিহ্যের মানচিত্র</a></li>
        <li><a href="https://next.archnet.org/sites/2980">Archnet · সিঙরা মসজিদ</a></li>
        <li><a href="https://en.banglapedia.org/index.php?title=Khan_Jahan%E2%80%99s_Tomb%2C_Bagerhat">বাংলাপিডিয়া · খান জাহানের সমাধি</a></li>
        <li><a href="https://next.archnet.org/sites/2978">Archnet · নয়গম্বুজ মসজিদ</a></li>
        ${city ? `<li><a href="/histories/${city}">MuslimVerse · বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ</a></li>` : ''}
      </ul>
    </section>
  </article>`;
}
