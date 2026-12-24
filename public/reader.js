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
  },
  alhambra: {
    file: 'alhambra', label: 'আলহাম্বরার সিংহচত্বর, গ্রানাডা', author: 'Palickap', license: 'by-sa',
    source: 'https://commons.wikimedia.org/wiki/File:Granada,_Alhambra,_Patio_de_los_Leones_(03).jpg'
  },
  registan: {
    file: 'registan', label: 'রেগিস্তান চত্বর, সমরকন্দ', author: 'Oleg Yunakov', license: 'by-sa',
    source: 'https://commons.wikimedia.org/wiki/File:Registan,_main_square_in_Samarkand.JPG'
  },
  suleymaniye: {
    file: 'suleymaniye', label: 'সুলেইমানিয়ে মসজিদ, ইস্তাম্বুল', author: 'İhsan Deniz Kılıçoğlu', license: 'by-sa', version: '3.0',
    source: 'https://commons.wikimedia.org/wiki/File:S%C3%BCleymaniye_Mosque_exterior_view.JPG'
  },
  cairo: {
    file: 'cairo', label: 'আল মুইজ সড়ক, কায়রো', author: 'Mohammed Ali Moussa', license: 'by-sa',
    source: 'https://commons.wikimedia.org/wiki/File:Al-Muizz_li-Din_Allah_al-Fatimi_Street.jpg'
  },
  kairouan: {
    file: 'kairouan', label: 'কাইরুয়ানের বড় মসজিদের আঙিনা', author: 'ovancantfort', license: 'by-sa', version: '2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Great_Mosque_of_Kairouan_courtyard.jpg'
  },
  djenne: {
    file: 'djenne', label: 'জেনের বড় মসজিদ, মালি', author: 'Jurgen', license: 'by', version: '2.0',
    source: 'https://commons.wikimedia.org/wiki/File:The_Great_Mosque,_Djenne.jpg'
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

const bagerhatGuidePath = '/guides/bagerhat-one-day';
const bagerhatGuideHeading = 'বাগেরহাটে এক দিনে কী কী দেখবেন';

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
  const version = photo.version || '4.0';
  const licenseName = (photo.license === 'by-sa' ? 'CC BY-SA ' : 'CC BY ') + version;
  return `<a href="${photo.source}" target="_blank" rel="noopener">${photo.author}</a> ·
    <a href="https://creativecommons.org/licenses/${photo.license}/${version}/" target="_blank" rel="noopener">${licenseName}</a>`;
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

function historyInfo(article) {
  return {...historyPlaces.get(article.title), ...Object.fromEntries(
    ['place','period','year','photo'].filter(key => article[key] !== undefined).map(key => [key, article[key]])
  )};
}

function archiveCategory(article) {
  return historyPlaces.get(article.title)?.place === 'বাগেরহাট' ? 'বাগেরহাট' : article.cat;
}

function historyAction(article, text, css = 'text-link') {
  return article.id
    ? `<a class="${css}" href="/histories/${article.id}">${text}</a>`
    : `<button class="${css}" data-action="openArticle" data-id="${data.indexOf(article)}">${text}</button>`;
}

function excerpt(text, size = 155) {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= size) return clean;
  const words = clean.slice(0, size + 1).split(' ');
  return (words.length > 1 ? words.slice(0, -1).join(' ') : clean.slice(0, size)) + '…';
}

function storyCard(article, {canPlay = false, eager = false} = {}) {
  const metadata = historyInfo(article);
  const photo = photos[metadata?.photo];
  return `<article class="card story-card">
    ${photo ? `<div class="card-media">${photoMarkup(photo, eager ? 'eager' : 'lazy')}</div>` : ''}
    <div class="pad">
      <p class="kicker">${esc([...new Set([metadata.place ?? article.cat, article.country].filter(Boolean))].join(' · '))}</p>
      <h3>${historyAction(article, esc(article.title), 'story-title-link')}</h3>
      <p class="muted excerpt">${esc(excerpt(article.text || article.trans || ''))}</p>
      ${canPlay && hasAudio(article) ? `<button class="read-link" data-action="play" data-id="${data.indexOf(article)}">শুনুন</button>` : ''}
    </div>
  </article>`;
}

function renderHome(experiences) {
  const catalogue = historyItems();
  const featured = featuredTitles.map(title => catalogue.find(article => article.title === title)).filter(Boolean);
  const highlights = [...featured, ...catalogue.filter(article => !featured.includes(article))].slice(0, 3);
  const world = catalogue.filter(article => article.country && article.country !== 'বাংলাদেশ');
  const recent = experiences.find(experience => !experience.title.startsWith('কাল্পনিক নমুনা')) || experiences[0];
  const photo = photos.sixty;
  app.innerHTML = `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title">মুসলিম ঐতিহ্য, বাংলা থেকে বিশ্বে</h1>
      <p>স্থাপনার ভেতরে লুকিয়ে থাকা ইতিহাস জানুন। বাগেরহাট থেকে গ্রানাডা ও সমরকন্দ ঘুরে দেখুন, আর আপনার নিজের ভ্রমণের ছবি ও গল্প যোগ করুন।</p>
      <div class="hero-actions">
        <a class="button primary" href="/histories">ইতিহাস পড়ুন <span aria-hidden="true">→</span></a>
        <a class="text-link" href="/experiences">ভ্রমণ ডায়েরি</a>
        ${publicSignup && !currentUser ? '<a class="text-link" href="/join">অ্যাকাউন্ট খুলুন</a>' : ''}
      </div>
    </div>
    <figure class="hero-photo">
      ${photoMarkup(photo, 'hero')}
      <figcaption><span>${photo.label}</span><span>${photoCredit(photo)}</span></figcaption>
    </figure>
  </section>
  <section class="card pad guide-feature" aria-labelledby="bagerhat-guide-heading">
    <div><h2 id="bagerhat-guide-heading">${bagerhatGuideHeading}</h2>
      <p>ষাট গম্বুজ থেকে ঠাকুরদিঘি। চারটি জায়গার মানচিত্র, দেখার ক্রম আর ইতিহাস।</p></div>
    <a class="button primary" href="${bagerhatGuidePath}">ভ্রমণপথ দেখুন</a>
  </section>
  <section class="front-section" aria-labelledby="featured-heading">
    <div class="section-head">
      <h2 id="featured-heading">নির্বাচিত ইতিহাস</h2><a class="text-link" href="/histories">সব ইতিহাস দেখুন <span aria-hidden="true">→</span></a>
    </div>
    <div class="grid story-grid">${highlights.map(article => storyCard(article, {eager: true})).join('')}</div>
  </section>
  ${world.length ? `<section class="front-section" aria-labelledby="world-heading">
    <div class="section-head"><h2 id="world-heading">বাংলাদেশের বাইরে</h2>
      <a class="text-link" href="/histories?country=world">বিশ্বের সব লেখা <span aria-hidden="true">→</span></a></div>
    <div class="grid story-grid">${world.slice(0, 3).map(article => storyCard(article)).join('')}</div>
  </section>` : ''}
  <section class="front-section experience-band"  aria-labelledby="experience-heading">
    <div><h2 id="experience-heading">পাঠকের ভ্রমণ ডায়েরি</h2>
      <p>স্থানীয় স্মৃতি আর ভ্রমণের অভিজ্ঞতায় পরিচিত জায়গাগুলোকে নতুনভাবে জানুন।</p>
      <a class="text-link" href="/experiences">ভ্রমণ ডায়েরি <span aria-hidden="true">→</span></a> · <button class="text-link" data-action="go" data-page="experience-studio">নিজের গল্প লিখুন</button>
    </div>
    ${recent ? `<div class="experience-preview">
      <a href="/experiences/${recent.id}">${esc(recent.title)}</a>
      <p>${esc(excerpt(recent.excerpt, 125))}</p>
    </div>` : ''}
  </section>`;
}

function renderCatalogue() {
  const countries = [...new Set(historyItems().map(article => article.country).filter(Boolean))];
  const categories = [...new Set(historyItems().map(archiveCategory))];
  app.innerHTML = `<div class="page-intro">
      <h1>ইতিহাসের সংগ্রহ</h1>
      <p>দেশ, জায়গা বা বিষয় দিয়ে মুসলিম ঐতিহ্যের লেখা খুঁজুন।</p>
      <a href="${bagerhatGuidePath}">${bagerhatGuideHeading}</a>
    </div>
    <div class="filters">
      <div class="wide"><label for="q">ইতিহাস খুঁজুন</label>
        <input type="search" id="q" placeholder="যেমন বাগেরহাট, সমরকন্দ" data-update="filterHistories">
      </div>
      <div class="category"><label for="historyCountry">দেশ</label>
        <select id="historyCountry" data-update="filterHistories">
          <option value="">সব দেশ</option><option value="world">বাংলাদেশের বাইরে</option>
          ${countries.map(country => `<option value="${esc(country)}">${esc(country)}</option>`).join('')}
        </select></div>
      <div class="category"><label for="historyCategory">সংগ্রহ</label><select id="historyCategory" data-update="filterHistories">
        <option value="">সব লেখা</option>
        ${categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join('')}
      </select></div>
    </div>
    <p id="historyCount" class="muted" aria-live="polite"></p>
    <div class="grid story-grid" id="results"></div>`;
  const place = new URLSearchParams(location.search).get('country');
  if (place === 'world' || countries.includes(place)) document.querySelector('#historyCountry').value = place;
  filterHistories();
}

function filterHistories() {
  const normalize = value => value.toLowerCase().normalize('NFC');
  const query = normalize(document.querySelector('#q').value.trim());
  const category = document.querySelector('#historyCategory').value;
  const country = document.querySelector('#historyCountry').value;
  const results = historyItems().filter(article => {
    const metadata = historyInfo(article);
    const words = normalize([article.title, article.cat, metadata?.place, article.country, article.text].join(' '));
    const countryMatches = country === 'world' ? article.country && article.country !== 'বাংলাদেশ'
      : !country || article.country === country;
    return countryMatches && (!category || archiveCategory(article) === category) && words.includes(query);
  });
  document.querySelector('#historyCount').textContent = new Intl.NumberFormat('bn').format(results.length) + 'টি লেখা';
  document.querySelector('#results').innerHTML = results.map(article => storyCard(article)).join('')
    || '<p class="notice">এই অনুসন্ধানে কোনো লেখা পাওয়া যায়নি।</p>';
}

function articleSections(text) {
  const sections = [{title: '', text: ''}];
  for (const line of text.split('\n')) {
    if (line.startsWith('## ') && line.length > 3) sections.push({title: line.slice(3), text: ''});
    else sections.at(-1).text += line + '\n';
  }
  return sections;
}

function paragraphMarkup(text) {
  return text.trim().split(/\n\s*\n/).filter(Boolean).map(paragraph => `<p>${esc(paragraph.trim())}</p>`).join('');
}

function domePlan() {
  return `<section class="card pad dome-plan" aria-labelledby="dome-plan-heading">
    <h2 id="dome-plan-heading">নয়টি গম্বুজের ছক</h2>
    <p>যেকোনো ভাগে চাপ দিন। ছকটি ওপর থেকে দেখানো হয়েছে।</p>
    <div class="dome-compass">পশ্চিম · মিহরাবের দেয়াল</div>
    <div class="dome-grid">${Array.from({length:9}, (_, i) =>
      `<button type="button" data-action="dome" data-id="${i}" aria-pressed="${i === 4}" aria-label="ভাগ ${(i + 1).toLocaleString('bn')}">${(i + 1).toLocaleString('bn')}</button>`).join('')}</div>
    <div class="dome-compass">পূর্ব · তিনটি প্রবেশপথ</div>
    <p id="dome-detail" aria-live="polite">মাঝের গম্বুজটির চার কোণেই ভেতরের স্তম্ভ আছে।</p>
  </section>`;
}

function selectDome(button) {
  const index = Number(button.dataset.id);
  const row = Math.floor(index / 3);
  const col = index % 3;
  const details = row === 1 && col === 1 ? 'মাঝের গম্বুজটির চার কোণেই ভেতরের স্তম্ভ আছে।'
    : row !== 1 && col !== 1 ? 'এই কোণের ভাগে দুটি বাইরের দেয়াল মিলেছে। ভেতরের কোণে একটি স্তম্ভ।'
    : 'এই ভাগটি একটি বাইরের দেয়ালের দিকে। ভেতরের পাশে দুটি স্তম্ভের মধ্যে খিলান গেছে।';
  document.querySelectorAll('.dome-grid button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelector('#dome-detail').textContent = details;
}

function renderHistory(article, visits = []) {
  const info = historyInfo(article);
  const photo = photos[info.photo];
  const index = data.indexOf(article);
  const subjects = historyItems().filter(item => item !== article);
  const label = [...new Set([info.place ?? article.cat, article.country, info.period].filter(Boolean))].join(' · ');
  const category = archiveCategory(article);
  const related = [
    ...subjects.filter(item => archiveCategory(item) === category),
    ...subjects.filter(item => archiveCategory(item) !== category)
  ].slice(0, 3);
  const text = article.text || article.trans || '';
  const sections = articleSections(text);
  const minutes = Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 150)).toLocaleString('bn');
  const sourceList = [{name: article.ref, url: article.url}, ...(article.sources ?? [])].filter(source => source.url);
  app.innerHTML = `<article class="article">
    <a class="article-back" href="/histories">← ইতিহাসের সংগ্রহ</a>
    <p class="kicker">${esc(label)}</p>
    <h1>${esc(article.title)}</h1>
    <div class="article-meta row"><span>${minutes} মিনিটের পাঠ</span>${article.id ? `
      <button data-action="nativeShare" class="text-link">শেয়ার করুন</button>
      <button data-action="share" class="text-link">লিংক কপি করুন</button>
      <span id="share-status" role="status"></span>` : ''}</div>
    ${article.id ? '' : '<p class="muted article-meta">নমুনা লেখা · সম্পাদকীয় যাচাই বাকি</p>'}
    ${photo ? `<figure class="reading-photo">${photoMarkup(photo, 'hero')}
      <figcaption>${photo.label} · ${photoCredit(photo)}</figcaption>
    </figure>` : ''}
    ${sections.length > 1 ? `<nav class="contents card pad" aria-label="এই লেখায়"><b>এই লেখায়</b>
      <ul>${sections.slice(1).map((item, i) => `<li><button class="text-link" data-action="jump" data-id="${i + 1}">${esc(item.title)}</button></li>`).join('')}
      ${article.id ? '<li><button class="text-link" data-action="jump" data-id="visits">পাঠকের ভ্রমণ ডায়েরি</button></li>' : ''}</ul></nav>` : ''}
    <div class="article-body rich-text">${sections.map((part, i) =>
      `<section id="reading-${i}" tabindex="-1">${part.title ? `<h2>${esc(part.title)}</h2>` : ''}${paragraphMarkup(part.text)}${i === 1 && article.model === 'nine-domes' ? domePlan() : ''}</section>`).join('')}</div>
    ${articleNarration(article, index)}
    ${category === 'বাগেরহাট' ? `<p class="guide-prompt"><a href="${bagerhatGuidePath}">${bagerhatGuideHeading}</a></p>` : ''}
    ${sourceList.length ? `<section class="reference card pad" aria-labelledby="source-heading">
      <h2 id="source-heading">পড়ার সূত্র</h2>
      <ul>${sourceList.map(source => `<li><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.name)}</a></li>`).join('')}</ul>
    </section>` : ''}
    <div class="actions row"><button data-action="save" data-id="${index}">${saved.includes(index) ? 'সংরক্ষিত' : 'লেখাটি রাখুন'}</button>
      <button data-action="go" data-page="contribute">সংশোধন প্রস্তাব করুন</button>
    </div>
    ${article.id ? `<section class="related" id="reading-visits" tabindex="-1">
      <div class="section-head"><h2>এই জায়গার ভ্রমণ ডায়েরি</h2>
        <button class="primary" data-action="go" data-page="experience-studio" data-history="${article.id}">ভ্রমণের ছবি ও গল্প পাঠান</button></div>
      ${visits.length ? `<div class="grid story-grid">${visits.slice(0, 3).map(experienceCard).join('')}</div>`
        : '<p class="muted">এখানে ঘুরে থাকলে প্রথম ভ্রমণ ডায়েরিটি লিখতে পারেন।</p>'}
    </section>` : ''}
    ${related.length ? `<section class="related"><h2>আরও পড়ুন</h2>
      <ul>${related.map(item => `<li>${historyAction(item, esc(item.title))}</li>`).join('')}</ul>
    </section>` : ''}
  </article>`;
}

function renderTimeline() {
  const events = historyItems().map(article => ({article, info: historyInfo(article)}))
    .filter(({article, info}) => info?.year || !article.id)
    .sort((a, b) => (a.info?.year ?? a.article.year) - (b.info?.year ?? b.article.year));
  app.innerHTML = `<div class="page-intro"><h1>সময়রেখা</h1></div><div class="grid story-grid">
    ${events.map(({article, info}) => `<article class="card pad"><p class="kicker">${esc(info?.period ?? article.date)}</p>
      <h3>${historyAction(article, esc(article.title))}</h3></article>`).join('') || '<p>প্রকাশিত লেখার সময়রেখা তৈরি হচ্ছে।</p>'}
  </div>`;
}
