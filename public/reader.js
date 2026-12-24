const photos = {
  sixty: {
    file: 'sixty-dome', label: 'ষাট গম্বুজ মসজিদ, বাগেরহাট', author: 'Asm sultan',
    source: 'https://commons.wikimedia.org/wiki/File:60_Dome_Mosque,_Bagerhat.jpg', license: 'by-sa'
  },
  nine: {
    file: 'nine-dome', label: 'নয়গম্বুজ মসজিদ, বাগেরহাট', author: 'Faisal Photography',
    source: 'https://commons.wikimedia.org/wiki/File:Nine_Dome_Mosque,_Bagerhat,_Bangladesh.jpg', license: 'by'
  },
  sona: {
    file: 'choto-sona', label: 'ছোট সোনা মসজিদ, চাঁপাইনবাবগঞ্জ', author: 'Masum-al-Hasan Rocky',
    source: 'https://commons.wikimedia.org/wiki/File:Choto_Sona_Mosque_-_wide_view.jpg', license: 'by-sa'
  },
  kusumba: {
    file: 'kusumba', label: 'কুসুম্বা মসজিদ, নওগাঁ', author: 'Asm sultan',
    source: 'https://commons.wikimedia.org/wiki/File:Kusumba_Mosque,_Naogaon.jpg', license: 'by-sa'
  }
};

const historyPlaces = new Map([
  ['বাগেরহাটের মসজিদ নগরী ও খলিফাতাবাদ', { place: 'বাগেরহাট', period: 'পঞ্চদশ শতক', year: 1400, photo: 'sixty' }],
  ['ষাট গম্বুজ মসজিদের ছাদ কীভাবে সাজানো', { place: 'বাগেরহাট', period: 'পঞ্চদশ শতক', year: 1400, photo: 'sixty' }],
  ['নয়গম্বুজ মসজিদে নয়টি ভাগের পরিকল্পনা', { place: 'বাগেরহাট', photo: 'nine' }],
  ['খান জাহানের সমাধিসৌধ ও ঠাকুরদিঘি', { place: 'বাগেরহাট', period: '১৪৫৯ খ্রিষ্টাব্দ', year: 1459 }],
  ['ছোট সোনা মসজিদ ও গৌড়ের স্থাপত্য', { place: 'চাঁপাইনবাবগঞ্জ', period: 'হোসেন শাহী আমল', photo: 'sona' }],
  ['কুসুম্বা মসজিদের শিলালিপি ও পাথরের কাজ', { place: 'নওগাঁ', period: '১৫৫৮–৫৯ খ্রিষ্টাব্দ', year: 1558, photo: 'kusumba' }],
  ['ইলিয়াস শাহের সময়ে বাংলা কীভাবে এক হলো', { place: 'বাংলার সুলতানি ইতিহাস', period: 'চতুর্দশ শতক', year: 1352 }]
]);

const featuredTitles = [
  'নয়গম্বুজ মসজিদে নয়টি ভাগের পরিকল্পনা',
  'ছোট সোনা মসজিদ ও গৌড়ের স্থাপত্য',
  'কুসুম্বা মসজিদের শিলালিপি ও পাথরের কাজ'
];

function photoMarkup(photo, loading = 'lazy') {
  return `<img src="/assets/${photo.file}.webp" alt="${photo.label}"
    loading="${loading === 'lazy' ? 'lazy' : 'eager'}" decoding="async"${loading === 'hero' ? ' fetchpriority="high"' : ''}>`;
}

function photoCredit(photo) {
  const licenseName = photo.license === 'by-sa' ? 'CC BY-SA 4.0' : 'CC BY 4.0';
  return `<a href="${photo.source}" target="_blank" rel="noopener">${photo.author}</a> ·
    <a href="https://creativecommons.org/licenses/${photo.license}/4.0/" target="_blank" rel="noopener">${licenseName}</a>`;
}

function renderPhotoCredits() {
  document.querySelector('#photo-credits').innerHTML = Object.values(photos).map(photo =>
    `<li>${photo.label} · ${photoCredit(photo)}</li>`
  ).join('') + '<li>ছবিগুলো ওয়েবের জন্য মাপ ও ফরম্যাটে রূপান্তর করা হয়েছে।</li>';
}

function historyItems() {
  const written = data.filter(article => article.id && article.text && !article.parent_id);
  return written.length ? written : data.slice(0, seedCount);
}

function archiveCategory(article) {
  return historyPlaces.get(article.title)?.place === 'বাগেরহাট' ? 'বাগেরহাট' : article.cat;
}

function historyAction(article, text, css = 'text-link') {
  return article.id
    ? `<a class="${css}" href="/histories/${article.id}">${text}</a>`
    : `<button class="${css}" onclick="openArticle(${data.indexOf(article)})">${text}</button>`;
}

function excerpt(text, size = 155) {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= size) return clean;
  const words = clean.slice(0, size + 1).split(' ');
  return (words.length > 1 ? words.slice(0, -1).join(' ') : clean.slice(0, size)) + '…';
}

function storyCard(article, {canPlay = false, eager = false} = {}) {
  const metadata = historyPlaces.get(article.title);
  const photo = photos[metadata?.photo];
  return `<article class="card story-card">
    ${photo ? `<div class="card-media">${photoMarkup(photo, eager ? 'eager' : 'lazy')}</div>` : ''}
    <div class="pad">
      <p class="kicker">${esc(metadata?.place ?? article.cat)}</p>
      <h3>${historyAction(article, esc(article.title), 'story-title-link')}</h3>
      <p class="muted excerpt">${esc(excerpt(article.text || article.trans || ''))}</p>
      ${canPlay && hasAudio(article) ? `<button class="read-link" onclick="play(${data.indexOf(article)})">শুনুন</button>` : ''}
    </div>
  </article>`;
}

function renderHome(experiences) {
  const catalogue = historyItems();
  const featured = featuredTitles.map(title => catalogue.find(article => article.title === title)).filter(Boolean);
  const highlights = [...featured, ...catalogue.filter(article => !featured.includes(article))].slice(0, 3);
  const latest = experiences[0];
  const photo = photos.sixty;
  app.innerHTML = `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title">বাংলার মুসলিম ঐতিহ্যের খোঁজে</h1>
      <p>বাগেরহাট, গৌড় আর বাংলার নানা প্রান্তের স্থাপনা ও মানুষের গল্প পড়ুন। প্রতিটি ইতিহাসের সঙ্গে পাবেন আরও জানার সূত্র।</p>
      <div class="hero-actions">
        <a class="button primary" href="/histories">ইতিহাস পড়ুন <span aria-hidden="true">→</span></a>
        <a class="text-link" href="/experiences">অভিজ্ঞতা দেখুন</a>
      </div>
    </div>
    <figure class="hero-photo">
      ${photoMarkup(photo, 'hero')}
      <figcaption><span>${photo.label}</span><span>${photoCredit(photo)}</span></figcaption>
    </figure>
  </section>
  <section class="front-section" aria-labelledby="featured-heading">
    <div class="section-head">
      <h2 id="featured-heading">নির্বাচিত ইতিহাস</h2><a class="text-link" href="/histories">সব ইতিহাস দেখুন <span aria-hidden="true">→</span></a>
    </div>
    <div class="grid story-grid">${highlights.map(article => storyCard(article, {eager: true})).join('')}</div>
  </section>
  <section class="front-section experience-band" aria-labelledby="experience-heading">
    <div><h2 id="experience-heading">মানুষের অভিজ্ঞতা</h2>
      <p>স্থানীয় স্মৃতি আর ভ্রমণের অভিজ্ঞতায় পরিচিত জায়গাগুলোকে নতুনভাবে জানুন।</p>
      <a class="text-link" href="/experiences">অভিজ্ঞতার সংগ্রহ <span aria-hidden="true">→</span></a>
    </div>
    ${latest ? `<div class="experience-preview">
      <a href="/experiences/${latest.id}">${esc(latest.title)}</a>
      <p>${esc(excerpt(latest.excerpt, 125))}</p>
    </div>` : ''}
  </section>`;
}

function renderCatalogue() {
  const categories = [...new Set(historyItems().map(archiveCategory))];
  app.innerHTML = `<div class="page-intro">
      <h1>ইতিহাসের সংগ্রহ</h1>
      <p>স্থাপনার নাম, জায়গা বা বিষয় দিয়ে বাংলার মুসলিম ঐতিহ্যের লেখা খুঁজুন।</p>
    </div>
    <div class="filters">
      <div class="wide"><label for="q">ইতিহাস খুঁজুন</label>
        <input type="search" id="q" placeholder="যেমন বাগেরহাট, সুলতানি বাংলা" oninput="filterHistories()">
      </div>
      <div class="category"><label for="historyCategory">সংগ্রহ</label><select id="historyCategory" onchange="filterHistories()">
        <option value="">সব লেখা</option>
        ${categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join('')}
      </select></div>
    </div>
    <div class="grid story-grid" id="results" aria-live="polite"></div>`;
  filterHistories();
}

function filterHistories() {
  const normalize = value => value.toLowerCase().normalize('NFC');
  const query = normalize(document.querySelector('#q').value.trim());
  const category = document.querySelector('#historyCategory').value;
  const results = historyItems().filter(article => {
    const metadata = historyPlaces.get(article.title);
    const words = normalize([article.title, article.cat, metadata?.place, article.text].join(' '));
    return (!category || archiveCategory(article) === category) && words.includes(query);
  });
  document.querySelector('#results').innerHTML = results.map(article => storyCard(article)).join('')
    || '<p class="notice">এই অনুসন্ধানে কোনো লেখা পাওয়া যায়নি।</p>';
}

function renderHistory(article) {
  const info = historyPlaces.get(article.title);
  const photo = photos[info?.photo];
  const index = data.indexOf(article);
  const subjects = historyItems().filter(item => item !== article);
  const label = info?.place ?? article.cat;
  const category = archiveCategory(article);
  const related = [
    ...subjects.filter(item => archiveCategory(item) === category),
    ...subjects.filter(item => archiveCategory(item) !== category)
  ].slice(0, 2);
  app.innerHTML = `<article class="article">
    <a class="article-back" href="/histories">← ইতিহাসের সংগ্রহ</a>
    <p class="kicker">${esc(label)}${info?.period ? ' · ' + esc(info.period) : ''}</p>
    <h1>${esc(article.title)}</h1>
    ${article.id ? '' : '<p class="muted article-meta">নমুনা লেখা · সম্পাদকীয় যাচাই বাকি</p>'}
    ${photo ? `<figure>${photoMarkup(photo)}
      <figcaption>${photo.label} · ${photoCredit(photo)}</figcaption>
    </figure>` : ''}
    <div class="article-body">${esc(article.text || article.trans || '')}</div>
    ${articleNarration(article, index)}
    <section class="reference card pad" aria-labelledby="source-heading">
      <h2 id="source-heading">পড়ার সূত্র</h2>
      <p><a href="${esc(article.url)}" target="_blank" rel="noopener">${esc(article.ref)}</a></p>
    </section>
    <div class="actions row"><button onclick="save(${index})">${saved.includes(index) ? 'সংরক্ষিত' : 'লেখাটি রাখুন'}</button>
      <button onclick="go('contribute')">সংশোধন প্রস্তাব করুন</button>
    </div>
    ${related.length ? `<section class="related"><h2>আরও পড়ুন</h2>
      <ul>${related.map(item => `<li>${historyAction(item, esc(item.title))}</li>`).join('')}</ul>
    </section>` : ''}
  </article>`;
}

function renderTimeline() {
  const events = historyItems().map(article => ({article, info: historyPlaces.get(article.title)}))
    .filter(({article, info}) => info?.year || !article.id)
    .sort((a, b) => (a.info?.year ?? a.article.year) - (b.info?.year ?? b.article.year));
  app.innerHTML = `<div class="page-intro"><h1>সময়রেখা</h1></div><div class="grid story-grid">
    ${events.map(({article, info}) => `<article class="card pad"><p class="kicker">${esc(info?.period ?? article.date)}</p>
      <h3>${historyAction(article, esc(article.title))}</h3></article>`).join('') || '<p>প্রকাশিত লেখার সময়রেখা তৈরি হচ্ছে।</p>'}
  </div>`;
}
