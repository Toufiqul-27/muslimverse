const data=[{title:'বাগদাদ: জ্ঞানের নগরী',cat:'সভ্যতা',date:'৭৬২',year:762,color:'#b96b49',text:'৭৬২ খ্রিষ্টাব্দে আব্বাসীয় খলিফা আল-মনসুর বাগদাদ প্রতিষ্ঠা করেন। পরবর্তী সময়ে শহরটি শিক্ষা, বাণিজ্য ও সংস্কৃতির গুরুত্বপূর্ণ কেন্দ্রে পরিণত হয়।',ref:'Encyclopaedia Britannica — Baghdad',url:'https://www.britannica.com/place/Baghdad'},{title:'আল-আন্দালুসের ইতিহাস',cat:'সভ্যতা',date:'৭১১–১৪৯২',year:711,color:'#a28362',text:'অষ্টম শতাব্দীর শুরুতে আইবেরীয় উপদ্বীপের বিভিন্ন অঞ্চলে মুসলিম শাসন প্রতিষ্ঠিত হয়। আল-আন্দালুসের ইতিহাসে বহু রাজনৈতিক পরিবর্তন ঘটে। ১৪৯২ সালে গ্রানাডায় মুসলিম শাসনের অবসান হয়।',ref:'Encyclopaedia Britannica — Al-Andalus',url:'https://www.britannica.com/place/Al-Andalus'},{title:'উসমানীয় সাম্রাজ্য',cat:'সাম্রাজ্য',date:'প্রায় ১২৯৯–১৯২২',year:1299,color:'#657b7b',text:'আনাতোলিয়ায় উসমানীয় রাষ্ট্রের সূচনা হয়। পরবর্তী শতাব্দীগুলোতে এটি একটি বৃহৎ সাম্রাজ্যে পরিণত হয়। ১৯২২ সালে উসমানীয় সুলতানাত বিলুপ্ত হয়।',ref:'Encyclopaedia Britannica — Ottoman Empire',url:'https://www.britannica.com/place/Ottoman-Empire'},{title:'বাগেরহাটের ঐতিহাসিক মসজিদ নগরী',cat:'বাংলার ইতিহাস',date:'১৫শ শতাব্দী',year:1450,color:'#98735b',text:'বাংলাদেশের বাগেরহাটে পঞ্চদশ শতাব্দীর ঐতিহাসিক মসজিদ নগরী অবস্থিত। এর স্থাপত্য বাংলার মুসলিম ঐতিহ্যের গুরুত্বপূর্ণ নিদর্শন। ইউনেস্কো এই স্থানকে বিশ্ব ঐতিহ্য হিসেবে স্বীকৃতি দিয়েছে।',ref:'UNESCO — Historic Mosque City of Bagerhat',url:'https://whc.unesco.org/en/list/321/'}];
let writtenOnly=false;
let registrationOpen = false;
let publicSignup = false;
let requireAdminFactor = false;
const editorialRoles = ['moderator', 'reviewer', 'publisher', 'admin'];const seedCount=data.length;let currentUser=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};let saved=load('mv-saved',[]),subs=[],page='home',selected=0;const app=document.querySelector('#app');const hasAudio = article => !writtenOnly && (!article.id || Boolean(article.audio));
function play(index) {
  const article = data[index];
  if (!article || !hasAudio(article)) return;
  document.querySelector('#playing').textContent = article.title;
  document.querySelector('#audioPlayer').hidden = false;
  const player = document.querySelector('#player');
  player.src = article.audio || '/audio' + index + '.mp3';
  player.play().catch(() => {});
}
function closeAudio() {
  document.querySelector('#player').pause();
  document.querySelector('#audioPlayer').hidden = true;
}
function save(index) {
  saved = saved.includes(index) ? saved.filter(item => item !== index) : [...saved, index];
  store('mv-saved', saved);
  if (page === 'article') {
    const button = app.querySelector('[data-action=save]');
    if (button) button.textContent = saved.includes(index) ? 'সংরক্ষিত' : 'লেখাটি রাখুন';
  } else go(page);
}
function openArticle(index) {
  selected = index;
  go('article');
}

function render(p, options = {}) {
  page = p;
  window.scrollTo(0, 0);
  if (p === 'home') renderHome(options.experiences);
  else if (p === 'explore') renderCatalogue();
  else if (p === 'article') renderHistory(data[selected], options.visits);
  else if (p === 'timeline') renderTimeline();
  else if (p === 'saved' || p === 'listen') {
    const entries = p === 'saved' ? data.filter((_, index) => saved.includes(index)) : data.filter(hasAudio);
    const title = p === 'saved' ? 'সংরক্ষিত লেখা' : 'অডিও শুনুন';
    app.innerHTML = `<div class="page-intro"><h1>${title}</h1></div><div class="grid story-grid">
      ${entries.map(article => storyCard(article, {canPlay: p === 'listen'})).join('') || '<p>এখানে এখনো কোনো লেখা নেই।</p>'}
    </div>`;
  } else if(p==='contribute'){app.innerHTML='<h1>Contribution center</h1><p>Choose a task and submit your work for review.</p>'+taskList.map((t,i)=>`<div class="card pad" style="margin:12px 0"><div class="row spread"><b>${esc(t.title)}</b><button data-action="claim" data-id="${t.id}" ${t.claimed&&!t.mine?'disabled':''}>${t.mine?'Release task':t.claimed?'Claimed':'Take task'}</button></div></div>`).join('')+'<button class="primary" data-action="go" data-page="studio">Open writer studio</button>'}else if(p==='account'){renderAccount(options.afterSignIn, options.invite)}else if(p==='studio'){renderStudio(options.narrationParentId)}else if(p==='experience-studio'){renderExperienceForm(options.draft, options.historyId)}else if(p==='join'){renderJoin(options.afterSignIn)}else if(p==='community'){renderCommunity()}else if(p==='editor'){
  const title = editorialRoles.includes(currentUser?.role) ? 'Editorial review' : 'My submissions';
  app.innerHTML = `<h1>${title}</h1>`
    + (subs.map(editorialSubmission).join('') || '<p>No submissions yet. Create one in Studio.</p>');
}else if(p==='admin'){app.innerHTML=`<h1>Super admin</h1><div class="grid">${[['Published histories',data.slice(seedCount).filter(article=>article.text).length],['Entries',subs.length],['Approved',subs.filter(x=>x.status==='Approved').length],['Published',subs.filter(x=>x.status==='Published').length]].map(x=>`<div class="card pad"><div class="muted">${x[0]}</div><h2>${x[1]}</h2></div>`).join('')}</div><h2>Management</h2><button data-action="go" data-page="editor">Editorial queue</button> <button data-action="showInvite">অবদানের আমন্ত্রণ</button><p><button data-action="showUsers">Manage roles</button> <button data-action="showAudit">Audit log</button><div id="adminDetail"></div></p>`}else if(p==='donate'){app.innerHTML='<h1>Keep knowledge free.</h1><div class="card pad form"><p>Support research, narration and hosting.</p><label>Amount (BDT)</label><input id="amount" type="number" min="1" value="500"><label>Payment method preview</label><select><option>bKash</option><option>Nagad</option><option>Card</option></select><p><button class="primary" data-action="donate">Preview contribution</button></p><div id="msg"></div></div><h2>Transparency</h2><p>No actual funds collected. Financial reports will be available after payment and governance setup.</p>'}}

function articleNarration(article, index) {
  if (writtenOnly) return '';

  const recording = hasAudio(article)
    ? `<div class="card pad" style="margin-top:20px">
        <div class="row spread"><b>🎧 Audio story · বাংলা</b><button class="primary" data-action="play" data-id="${index}">▶ Play narration</button></div>
        <p class="muted">${article.id ? 'Community narration' : 'Synthetic voice sample'}</p>
      </div>`
    : '';
  if (!article.id || !article.text) return recording;

  const linked = data.map((narration, audioIndex) => (
    narration.parent_id === article.id && hasAudio(narration)
      ? `<div class="card pad"><b>${esc(narration.title)}</b>
           <button data-action="play" data-id="${audioIndex}">▶ Listen</button>
           <button data-action="openArticle" data-id="${audioIndex}">Transcript & sources</button>
         </div>`
      : ''
  )).join('');
  if (recording) return recording + linked;

  if (linked) {
    return linked + `<p><button data-action="go" data-page="studio" data-parent="${article.id}">Contribute another narration</button></p>`;
  }
  return `<div class="card pad" style="margin-top:20px">
    Audio not available yet. <button data-action="go" data-page="studio" data-parent="${article.id}">Contribute narration</button>
  </div>`;
}

function renderStudio(narrationParentId) {
  const histories = data.filter(article => article.id && article.text && !article.parent_id);
  const parent = writtenOnly ? undefined : histories.find(article => article.id === narrationParentId);
  app.innerHTML = `<div class="row spread"><h1>Writer studio</h1><button data-action="go" data-page="experience-studio">অভিজ্ঞতা পাঠান</button></div><div class="card pad form">
    <label for="posttype">Contribution type</label>
    <select id="posttype" data-update="studioType">
      <option value="writing">Written history</option>
      ${writtenOnly ? '' : `<option value="audio"${parent ? ' selected' : ''}>Audio story</option><option value="both">Written history + audio</option>`}
    </select>
    <label for="title">Title</label><input id="title">
    <div id="writtenfields"><label for="body">Article content</label><textarea id="body"></textarea></div>
    <div id="parentfields">
      <label for="parent">Link narration to an existing published article (optional)</label>
      <select id="parent">
        <option value="">Standalone audio</option>
        ${histories.map(article => `<option value="${article.id}"${article === parent ? ' selected' : ''}>${esc(article.title)}</option>`).join('')}
      </select>
    </div>
    <label for="ref">Reference (book, page or URL)</label><input id="ref" value="${esc(parent?.ref ?? '')}">
    <label for="url">Source URL (HTTP or HTTPS)</label><input id="url" type="url" value="${esc(parent?.url ?? '')}">
    <div id="audiofields">
      <label for="trans">Audio transcript</label><textarea id="trans"></textarea>
      <label for="audiofile">Audio recording (MP3, max 10 MB)</label>
      <input id="audiofile" type="file" accept="audio/mpeg,.mp3" data-update="previewAudio"><audio id="audioPreview" controls hidden></audio>
    </div>
    <p><button class="primary" data-action="submitWork">Submit for review</button></p><div id="msg"></div>
  </div>`;
  studioType();
}


function updateSession(user) {
  currentUser = user;
  const role = user?.role;
  document.querySelector('#accountBtn').textContent = user ? 'অ্যাকাউন্ট' : 'সাইন ইন';
  document.querySelector('#studioNav').hidden = !user || (role === 'member' && Boolean(user.username));
  document.querySelector('#editorialNav').hidden = !editorialRoles.includes(role) || (role === 'admin' && requireAdminFactor && !user.adminSecure);
  document.querySelector('#adminNav').hidden = role !== 'admin';
}

function renderAccount(afterSignIn, invite) {
  if (currentUser && !invite) {
    const submissionsLabel = editorialRoles.includes(currentUser.role) ? 'Editorial review' : 'My submissions';
    app.innerHTML = `<h1>আমার অ্যাকাউন্ট</h1><p>${esc(currentUser.username ?? currentUser.email)} · ${esc(currentUser.role)}</p>
      <div class="row">
        ${currentUser.role !== 'admin' || currentUser.adminSecure || !requireAdminFactor ? `<button data-action="go" data-page="editor">${submissionsLabel}</button>` : ''}
        <button data-action="signOut">Sign out</button>
      </div>
      ${currentUser.role === 'admin' ? adminSecurityMarkup(currentUser) : ''}
      <details class="card pad account-security"><summary>পাসওয়ার্ড বদলান</summary>
        <form class="form" data-form="password">
          <label for="current-password">বর্তমান পাসওয়ার্ড</label>
          <input type="password" name="password" id="current-password" minlength="12" maxlength="128" autocomplete="current-password" required>
          <label for="replacement-password">নতুন পাসওয়ার্ড</label>
          <input type="password" name="newPassword" id="replacement-password" minlength="12" maxlength="128" autocomplete="new-password" required>
          <p>পাসওয়ার্ড বদলালে সব ডিভাইস থেকে সাইন আউট হবে।</p>
          <button type="submit">পাসওয়ার্ড বদলান</button><p role="status"></p>
        </form>
      </details>`;
    return;
  }
  app.innerHTML = `<h1>${invite ? 'আমন্ত্রণ গ্রহণ করুন' : 'Sign in to Muslimverse'}</h1>
    ${afterSignIn && !invite ? '<p>ভ্রমণ ডায়েরি পাঠাতে সাইন ইন করুন বা অ্যাকাউন্ট খুলুন।</p>' : ''}
    ${invite ? '<p>আমন্ত্রণে যে ইমেইল ব্যবহার করা হয়েছে, সেটি দিয়ে অ্যাকাউন্ট খুলুন।</p>' : ''}
    <form id="accountForm" class="card pad form">
    <label for="email">${invite || !publicSignup ? 'Email' : 'ইউজারনেম বা ইমেইল'}</label>
    <input id="email" type="${invite || !publicSignup ? 'email' : 'text'}" autocomplete="username" required maxlength="254" autocapitalize="none" spellcheck="false">
    <label for="password">Password (12+ characters)</label>
    <input id="password" type="password" autocomplete="${invite ? 'new-password' : 'current-password'}" required minlength="12" maxlength="128">
    ${invite ? '' : `<div id="otp-row" hidden><label for="otp">Authenticator code</label>
      <input id="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"></div>`}
    ${invite ? '' : `<div id="passkey-backup-row" hidden><label for="admin-backup">Admin backup code</label>
      <input id="admin-backup" autocomplete="off" maxlength="32"></div>`}
    <div class="row account-actions">
      <button id="signIn" type="submit">${invite ? 'অ্যাকাউন্ট খুলুন' : 'Sign in'}</button>
      ${registrationOpen && !invite && !publicSignup ? '<button type="button" id="register">Register</button>' : ''}
      ${publicSignup && !invite ? '<button type="button" id="public-register">নতুন অ্যাকাউন্ট খুলুন</button>' : ''}
      ${publicSignup && !invite ? '<button type="button" class="text-link" data-action="memberRecovery">অ্যাকাউন্ট উদ্ধার</button>' : ''}
    </div><div id="msg" role="status"></div>
  </form>`;
  const form = document.querySelector('#accountForm');
  form.addEventListener('submit', event => {
    event.preventDefault();
    signIn(invite ? 'register' : 'login', afterSignIn, invite);
  });
  document.querySelector('#public-register')?.addEventListener('click', () => go('join', {afterSignIn}));
  document.querySelector('#register')?.addEventListener('click', () => {
    if (form.reportValidity()) signIn('register', afterSignIn);
  });
}

function renderCommunity() {
  app.innerHTML = `<article class="article rich-text">
    <h1>অবদানের নীতি ও গোপনীয়তা</h1>
    <h2>কী শেয়ার করতে পারবেন</h2>
    <p>নিজের ভ্রমণের অভিজ্ঞতা লিখুন। যে ছবি প্রকাশের অনুমতি আছে শুধু সেটি দিন। অন্যের ফোন নম্বর, ঠিকানা, ব্যক্তিগত নথি বা অনুমতি ছাড়া শনাক্ত করা যায় এমন মানুষের ছবি যোগ করবেন না।</p>
    <p>পোস্ট ও ছবি প্রকাশের আগে সম্পাদকীয় দল পর্যালোচনা করে। তারা সংশোধন চাইতে বা লেখা ফিরিয়ে দিতে পারে। আপত্তিকর, স্প্যাম বা অনুমতি ছাড়া প্রকাশিত উপাদান সরিয়ে নেওয়া হতে পারে।</p>
    <h2>অ্যাকাউন্ট ও ছবি</h2>
    <p>পাবলিক অ্যাকাউন্টে সাইন ইন করতে ইউজারনেম ও পাসওয়ার্ড লাগে। ইউজারনেমটি আপনার প্রকাশের নাম হিসেবে স্বয়ংক্রিয়ভাবে দেখানো হয় না। পাসওয়ার্ড ভুলে গেলে অ্যাকাউন্ট খোলার সময় পাওয়া রিকভারি কোড ব্যবহার করুন।</p>
    <p>আপলোড হওয়া ছবিগুলো ছোট করে সংরক্ষণ করা হয় এবং ছবির সঙ্গে থাকা ক্যামেরার মেটাডেটা সরানো হয়। অনুমোদনের আগে পোস্ট ও ছবিগুলো লেখক ও সম্পাদকীয় দল দেখতে পারে।</p>
    <h2>নিজের লেখা সরিয়ে নেওয়া</h2>
    <p>অ্যাকাউন্ট থেকে নিজের জমা দেওয়া লেখা খুলে ‘সরিয়ে নিন’ বেছে নিন। এর সঙ্গে পাবলিক ছবিও উঠে যাবে। কেউ আগে লেখা বা ছবি কপি করে থাকলে সেই কপি তার কাছে থাকতে পারে।</p>
  </article>`;
}

function renderJoin(afterSignIn) {
  if (!publicSignup) return renderAccount(afterSignIn);
  app.innerHTML = `<div class="page-intro"><h1>নতুন অ্যাকাউন্ট খুলুন</h1>
    <p>নিজের ভ্রমণের গল্প লিখুন ও ছবি পাঠান। ইউজারনেম শুধু সাইন ইনের জন্য।</p></div>
    <form id="join-form" class="card pad form">
      <label for="join-username">ইউজারনেম</label>
      <input id="join-username" name="username" minlength="3" maxlength="24" pattern="[A-Za-z][A-Za-z0-9_\\-]{2,23}" autocomplete="username" required>
      <p class="muted">৩ থেকে ২৪ অক্ষর। ইংরেজি অক্ষর দিয়ে শুরু করুন। সংখ্যা, ড্যাশ ও আন্ডারস্কোর ব্যবহার করা যাবে।</p>
      <label for="join-password">পাসওয়ার্ড (অন্তত ১২ অক্ষর)</label>
      <input id="join-password" name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required>
      <label class="check-row"><input name="communityConsent" type="checkbox" required>
        <span><a href="/community" target="_blank" rel="noopener">অবদানের নীতি ও গোপনীয়তা</a> পড়েছি এবং সম্মত।</span></label>
      <button class="primary" type="submit">অ্যাকাউন্ট খুলুন</button>
      <p role="status"></p>
    </form>`;
  document.querySelector('#join-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const input = new FormData(form);
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const result = await api('join', {username:input.get('username'), password:input.get('password'),
        communityConsent:input.has('communityConsent')});
      updateSession(result.user);
      showRoute('/');
      renderRecoveryCode(result.recoveryCode, afterSignIn || {page:'experience-studio'});
    } catch (error) {
      form.querySelector('[role=status]').textContent = error.message;
      button.disabled = false;
    }
  });
}

function renderRecoveryCode(code, next) {
  app.innerHTML = `<section class="card pad form">
    <h1>রিকভারি কোড রাখুন</h1>
    <p>নিরাপদ জায়গায় কোডটি কপি করে রাখুন। এই কোড একবার ব্যবহার করা যায়।</p>
    <label for="recovery-issued">রিকভারি কোড</label>
    <input id="recovery-issued" autocomplete="off" readonly value="${esc(code)}">
    <div class="row"><button data-action="copyRecovery">কোড কপি করুন</button>
      <button type="button" class="primary" id="recovery-next">ঠিক আছে, এগিয়ে যাই</button></div>
    <p role="status" id="recovery-feedback"></p>
  </section>`;
  document.querySelector('#recovery-next').addEventListener('click', () => go(next.page, next.options));
}

function renderMemberRecovery() {
  app.innerHTML = `<h1>অ্যাকাউন্ট উদ্ধার</h1>
    <p>অ্যাকাউন্ট খোলার সময় পাওয়া রিকভারি কোড দিন।</p>
    <form class="card pad form" data-form="memberRecovery">
      <label for="recover-username">ইউজারনেম</label>
      <input id="recover-username" name="username" autocomplete="username" maxlength="24" required>
      <label for="recover-code">রিকভারি কোড</label>
      <input id="recover-code" name="code" autocomplete="off" maxlength="32" required>
      <label for="recover-password">নতুন পাসওয়ার্ড</label>
      <input id="recover-password" name="newPassword" type="password" minlength="12" maxlength="128" autocomplete="new-password" required>
      <button class="primary" type="submit">পাসওয়ার্ড বদলান</button><p role="status"></p>
    </form>`;
}

async function recoverMemberAccount(form) {
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const result = await api('recover', Object.fromEntries(new FormData(form)));
    updateSession(null);
    renderRecoveryCode(result.recoveryCode, {page:'account'});
  } catch (error) {
    form.querySelector('[role=status]').textContent = error.message;
    button.disabled = false;
  }
}

function adminSecurityMarkup(user) {
  return `<section class="card pad account-security">
    <h2>Admin নিরাপত্তা</h2>
    <p>${user.adminSecure ? 'দুই ধাপের যাচাই সক্রিয়।' : 'Admin কাজ শুরু করতে নিজের ডিভাইসে passkey সেট করুন।'}</p>
    ${user.adminUsesOTP ? '' : `<details ${user.adminSecure ? '' : 'open'}><summary>${user.adminMfaEnrolled ? 'Passkey বদলান' : 'Passkey সেট করুন'}</summary>
      <form class="form" data-form="adminPasskey">
        <label for="passkey-password">বর্তমান admin পাসওয়ার্ড</label>
        <input id="passkey-password" name="password" type="password" minlength="12" maxlength="128" autocomplete="current-password" required>
        <button type="submit">ডিভাইসে passkey তৈরি করুন</button><p role="status"></p>
      </form>
    </details>`}
  </section>`;
}

async function enrollAdminPasskey(form) {
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    if (!window.SimpleWebAuthnBrowser?.browserSupportsWebAuthn()) throw new Error('এই ব্রাউজারে passkey ব্যবহার করা যাচ্ছে না।');
    const optionsJSON = await api('passkeys/options', {password:new FormData(form).get('password')});
    const response = await window.SimpleWebAuthnBrowser.startRegistration({optionsJSON});
    const enrolled = await api('passkeys/register', {response});
    updateSession(enrolled.user);
    renderRecoveryCode(enrolled.recoveryCode, {page:'admin'});
  } catch (error) {
    form.querySelector('[role=status]').textContent = error.message;
    button.disabled = false;
  }
}

function experienceCard(experience) {
  const cover = experience.photos?.[0];
  return `<article class="card story-card">
    ${cover ? `<a class="card-media" href="/experiences/${experience.id}" tabindex="-1" aria-hidden="true"><img src="${esc(cover.url)}" alt="" loading="lazy" decoding="async"></a>` : ''}
    <div class="pad stack">
      ${experience.place_name ? `<p class="kicker">${esc(experience.place_name)}</p>` : ''}
      <h3><a class="story-title-link" href="/experiences/${experience.id}">${esc(experience.title)}</a></h3>
      <p class="muted">${esc(experience.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
      <p>${esc(excerpt(experience.excerpt))}</p>
    </div>
  </article>`;
}

function visitGallery(photos, label = 'ভ্রমণের ছবি') {
  if (!photos?.length) return '';
  return `<div class="visit-gallery" aria-label="${esc(label)}">${photos.map(photo =>
    `<figure><a href="${esc(photo.url)}" target="_blank" rel="noopener" aria-label="${esc(photo.caption)} · বড় ছবি">
      <img src="${esc(photo.url)}" alt="${esc(photo.caption)}" loading="lazy" decoding="async"></a>
      <figcaption>${esc(photo.caption)}</figcaption></figure>`).join('')}</div>`;
}

function renderExperiences(experiences) {
  app.innerHTML = `<div class="page-intro row spread">
    <div><h1>ভ্রমণ ডায়েরি</h1><p>ঐতিহাসিক জায়গায় কী দেখলেন, কী জানলেন, তার গল্প আর নিজের ছবি ভাগ করুন।</p></div>
    <button class="primary" data-action="go" data-page="experience-studio">ছবি ও গল্প পাঠান</button>
  </div><div class="grid story-grid">${experiences.map(experienceCard).join('') || '<p class="notice">এখনও কোনো অভিজ্ঞতা প্রকাশিত হয়নি।</p>'}</div>`;
}

function renderExperience(experience) {
  const example = experience.title.startsWith('কাল্পনিক নমুনা');
  app.innerHTML = `<article class="article">
    <a class="article-back" href="/experiences">← সব অভিজ্ঞতা</a>
    <p class="kicker">${example ? 'সম্পাদকীয় নমুনা' : 'ভ্রমণ ডায়েরি'}${experience.place_name ? ' · ' + esc(experience.place_name) : ''}</p>
    <h1>${esc(experience.title)}</h1>
    <p class="muted article-meta">${esc(experience.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
    ${visitGallery(experience.photos)}
    <div class="rich-text">${paragraphMarkup(experience.body)}</div>
    <div class="actions row">
      ${experience.visit_history_id ? `<a class="button" href="/histories/${experience.visit_history_id}">জায়গাটির ইতিহাস পড়ুন</a>` : ''}
      <button data-action="nativeShare">শেয়ার করুন</button><button data-action="share">লিংক কপি করুন</button><span id="share-status" role="status"></span>
    </div>
  </article>`;
}

let temporaryPreviews = [];
function clearPreviewUrls() {
  for (const url of temporaryPreviews) URL.revokeObjectURL(url);
  temporaryPreviews = [];
}

function renderExperienceForm(draft, historyId) {
  const linkedId = draft?.visit_history_id ?? historyId;
  const existing = draft?.photos?.length > 0;
  app.innerHTML = `<div class="page-intro"><h1>${draft ? 'অভিজ্ঞতা সংশোধন করুন' : 'ভ্রমণের গল্প পাঠান'}</h1>
    <p>কোথায় গিয়েছিলেন, কী চোখে পড়ল আর পরের ভ্রমণকারী কী খেয়াল করতে পারেন, তা লিখুন।</p></div>
    ${draft?.review_note ? `<p class="notice experience-body">পর্যালোচকের মন্তব্য<br>${esc(draft.review_note)}</p>` : ''}
    <form class="card pad form" data-form="experience" data-id="${draft?.id ?? ''}">
      <label for="experienceHistory">কোনো ইতিহাসের সঙ্গে জুড়ুন (ঐচ্ছিক)</label>
      <select id="experienceHistory" name="visit_history_id">
        <option value="">ইতিহাস বেছে নিন</option>
        ${historyItems().filter(article => article.id).map(article =>
          `<option value="${article.id}"${linkedId === article.id ? ' selected' : ''}>${esc(article.title)}</option>`).join('')}
      </select>
      <label for="visitPlace">জায়গার নাম</label>
      <input id="visitPlace" name="place_name" maxlength="100" value="${esc(draft?.place_name ?? data.find(a => a.id === linkedId)?.place ?? '')}" placeholder="যেমন বাগেরহাট, বাংলাদেশ">
      <label for="experienceTitle">শিরোনাম</label>
      <input id="experienceTitle" name="title" required maxlength="200" value="${esc(draft?.title ?? '')}">
      <label for="experienceBody">আপনার অভিজ্ঞতা</label>
      <textarea id="experienceBody" name="body" required maxlength="20000" rows="7">${esc(draft?.body ?? '')}</textarea>
      <label for="experienceName">প্রকাশের নাম বা ছদ্মনাম (ঐচ্ছিক)</label>
      <input id="experienceName" name="display_name" maxlength="80" value="${esc(draft?.display_name ?? '')}">
      <fieldset class="visit-fieldset"><legend>ভ্রমণের ছবি (ঐচ্ছিক)</legend>
        ${existing ? `<label class="check-row"><input type="checkbox" name="keep_photos" checked> আগের ছবিগুলো রাখুন</label>${visitGallery(draft.photos)}` : ''}
        <label for="visitPhotos">${existing ? 'ছবি বদলাতে নতুন ছবি বেছে নিন' : 'ছবি বেছে নিন'}</label>
        <input type="file" id="visitPhotos" multiple accept="image/jpeg,image/png,image/webp" data-update="visitPhotos">
        <p class="muted">সর্বোচ্চ ৩টি JPEG, PNG বা WebP ছবি। প্রতিটি ছবি ১২ MB পর্যন্ত। বড় ছবিগুলো আপলোডের আগে ছোট হবে।</p>
        <div id="visit-photo-preview"></div>
        <label class="check-row" id="photo-consent-label" hidden><input type="checkbox" name="photo_consent"> ছবিগুলো প্রকাশ করার অনুমতি আমার আছে।</label>
      </fieldset>
      <p class="muted">নাম খালি রাখলে লেখাটি নাম ছাড়া প্রকাশিত হবে। ফোন নম্বর, ঠিকানা বা অন্যের ব্যক্তিগত তথ্য বাদ দিন।</p>
      <label class="check-row"><input type="checkbox" name="consent" required> এটি আমার নিজের অভিজ্ঞতা। লেখাটি প্রকাশের অনুমতি দিচ্ছি।</label>
      <button type="submit" class="primary">${draft ? 'আবার পর্যালোচনায় পাঠান' : 'পর্যালোচনায় পাঠান'}</button>
      <p role="status"></p>
    </form>`;
}

function previewVisitPhotos(input) {
  clearPreviewUrls();
  const files = [...input.files];
  const box = document.querySelector('#visit-photo-preview');
  const consent = document.querySelector('#photo-consent-label');
  box.replaceChildren();
  consent.hidden = true;
  consent.querySelector('input').required = false;
  input.setCustomValidity('');
  if (files.length > 3 || files.some(file => file.size > 12_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type))) {
    input.setCustomValidity('সর্বোচ্চ ৩টি JPEG, PNG বা WebP ছবি নিন, প্রতিটি ১২ MB-এর মধ্যে।');
    input.reportValidity();
    return;
  }
  if (!files.length) return;
  const keep = input.form.elements.keep_photos;
  if (keep) keep.checked = false;
  consent.hidden = false;
  consent.querySelector('input').required = true;
  temporaryPreviews = files.map(file => URL.createObjectURL(file));
  box.innerHTML = temporaryPreviews.map((url, i) => `<div class="visit-preview">
    <img src="${esc(url)}" alt="">
    <div><label for="visit-caption-${i}">ছবি ${(i + 1).toLocaleString('bn')}-এর বিবরণ</label>
    <input id="visit-caption-${i}" name="caption-${i}" maxlength="160" required placeholder="ছবিতে কী দেখা যাচ্ছে?"></div></div>`).join('');
}

async function resizeVisitPhoto(file) {
  const bitmap = await createImageBitmap(file, {imageOrientation: 'from-image'});
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1350 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const encoded = canvas.toDataURL('image/webp', .78).split(',')[1];
    if (!encoded || encoded.length > 2_000_000) throw Error('এই ছবির ছোট একটি কপি বেছে নিন।');
    return encoded;
  } finally { bitmap.close(); }
}

async function submitExperience(event, id) {
  const form = event.target;
  const submit = form.querySelector('button[type="submit"]');
  const message = form.querySelector('[role="status"]');
  const input = new FormData(form);
  submit.disabled = true;
  message.textContent = '';
  try {
    const files = [...form.querySelector('#visitPhotos').files];
    const photos = [];
    for (const [i, file] of files.entries()) {
      photos.push({data: await resizeVisitPhoto(file), caption: input.get('caption-' + i).trim()});
    }
    await api(id === null ? 'submissions' : `submissions/${id}/resubmit`, {
      kind: 'experience',
      title: input.get('title').trim(),
      body: input.get('body').trim(),
      display_name: input.get('display_name').trim(),
      place_name: input.get('place_name').trim(),
      visit_history_id: Number(input.get('visit_history_id')) || null,
      consent: input.has('consent'),
      ...(photos.length || !input.has('keep_photos') ? {photos, photo_consent: input.has('photo_consent')} : {keep_photos: true})
    });
    await go('editor');
  } catch (error) {
    message.textContent = error.message;
    submit.disabled = false;
  }
}

function editorialSubmission(submission, index) {
  const isExperience = submission.kind === 'experience';
  const isAuthor = submission.author === currentUser?.id;
  const canWithdraw = isExperience && ['Published','Approved','Under review','Revision required'].includes(submission.status) && (isAuthor || currentUser?.role === 'admin');
  const canReview = !isAuthor && submission.status === 'Under review' && ['reviewer', 'admin'].includes(currentUser?.role);
  const canPublish = !isAuthor && submission.status === 'Approved' && ['publisher', 'admin'].includes(currentUser?.role);
  const canResubmit = isExperience && isAuthor && submission.status === 'Revision required';
  const actions = canReview ? ['Approved', 'Revision required', 'Rejected'] : canPublish ? ['Published'] : [];
  const parentId = submission.visit_history_id || submission.parent_id;
  const parent = parentId && (subs.find(article => article.id === parentId) || data.find(article => article.id === parentId));
  return `<div class="card pad" style="margin:12px 0">
    <h3>${esc(submission.title)}</h3>
    ${parent ? `<p>Linked history <b>${esc(parent.title)}</b></p>` : ''}
    ${isExperience ? `<p class="muted">ব্যক্তিগত অভিজ্ঞতা · ${esc(submission.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
      <p class="muted">${submission.consent_at ? 'প্রকাশের অনুমতি দেওয়া হয়েছে' : 'প্রকাশের অনুমতি বাকি'}</p>` : ''}
    <p class="experience-body">${esc(submission.body)}</p>
    ${isExperience && submission.place_name ? `<p class="muted">${esc(submission.place_name)}</p>` : ''}
    ${isExperience ? visitGallery(submission.photos) : ''}
    ${isExperience ? '' : `<p>Reference: ${esc(submission.ref)}</p>
      <p>Transcript: ${esc(submission.trans)}</p>
      ${submission.audio ? `<audio controls preload="none" src="/media/${esc(submission.audio)}"></audio>`
        : '<p class="muted">Written contribution · no audio</p>'}`}
    ${isExperience && submission.review_note ? `<p class="notice experience-body">পর্যালোচকের মন্তব্য<br>${esc(submission.review_note)}</p>` : ''}
    ${isExperience && canReview ? `<label for="review-note-${submission.id}">সংশোধন চাইলে তার কারণ লিখুন</label>
      <textarea id="review-note-${submission.id}" maxlength="2000"></textarea>` : ''}
    <b>${esc(submission.status)}</b><div class="row">
      ${canResubmit ? `<button data-action="go" data-page="experience-studio" data-edit="${submission.id}">সংশোধন করে আবার পাঠান</button>` : ''}
      ${canWithdraw ? `<button data-action="withdraw" data-id="${submission.id}">সরিয়ে নিন</button>` : ''}
      ${actions.map(status => `<button data-action="review" data-id="${index}" data-status="${status}">${status}</button>`).join('')}
    </div>
  </div>`;
}

let taskList=[];
async function api(path, payload){let r=await fetch('/api/'+path,{method:payload===undefined?'GET':'POST',headers:payload===undefined?{}:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});let j=await r.json();if(!r.ok)throw Object.assign(Error(j.error||'Request failed'), {code:j.code});return j}
async function refresh(){let a=await api('articles');data.splice(seedCount);data.push(...a.map(x=>({...x,text:x.body,date:'Community archive',color:'#64748b',audio:x.audio?'/media/'+x.audio:''})));}
function showRoute(path, title = 'MuslimVerse · বাংলা ও বিশ্বের মুসলিম ঐতিহ্য') {
  if (location.pathname + location.search !== path) history.pushState(null, '', path);
  document.title = title;
  window.scrollTo(0, 0);
}

const guideDocument = app.querySelector('[data-bagerhat-guide]');
const guideDocumentTitle = document.title;

function openCurrentRoute() {
  const invite = location.hash.match(/^#invite=([a-f0-9]{64})$/)?.[1];
  if (invite) {
    history.replaceState(null, '', location.pathname + location.search);
    return go('account', {invite, afterSignIn: {page: 'experience-studio'}});
  }
  if (guideDocument && location.pathname.replace(/\/$/, '') === bagerhatGuidePath) {
    if (!app.contains(guideDocument)) app.replaceChildren(guideDocument);
    document.title = guideDocumentTitle;
    updateActiveNav('explore');
    return;
  }
  const match = location.pathname.match(/^\/(histories|experiences)\/(\d+)\/?$/);
  if (match) {
    const id = Number(match[2]);
    return match[1] === 'histories' ? go('article', {articleId: id}) : go('experience', {experienceId: id});
  }
  if (/^\/join\/?$/.test(location.pathname)) return go('join');
  if (/^\/community\/?$/.test(location.pathname)) return go('community');
  if (/^\/histories\/?$/.test(location.pathname)) return go('explore');
  if (/^\/experiences\/?$/.test(location.pathname)) return go('experiences');
  return go('home');
}

function updateActiveNav(page) {
  const current = page === 'article' ? 'explore' : page === 'experience' ? 'experiences' : page;
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

async function go(page, options = {}) {
  try {
    clearPreviewUrls();
    if (page === 'article' && options.articleId !== undefined) {
      await refresh();
      selected = data.findIndex(article => article.id === options.articleId);
      if (selected === -1) throw Error('লেখাটি খুঁজে পাওয়া যায়নি।');
    }
    if (page === 'experience') {
      const experience = await api('experiences/' + options.experienceId);
      showRoute('/experiences/' + experience.id, experience.title + ' | MuslimVerse');
      updateActiveNav(page);
      renderExperience(experience);
      return;
    }
    if (page === 'experiences') {
      const experiences = await api('experiences');
      showRoute('/experiences', 'পাঠকের ভ্রমণ ডায়েরি ও ছবি | MuslimVerse');
      updateActiveNav(page);
      renderExperiences(experiences);
      return;
    }
    if (page === 'account' || page === 'editor' || page === 'admin') {
      const session = await api('me');
      updateSession(session.user);
    }
    const privatePages = ['studio', 'editor', 'admin', 'experience-studio'];
    if (privatePages.includes(page) && !currentUser) {
      const afterSignIn = page === 'experience-studio' || options.narrationParentId != null
        ? {page, options}
        : undefined;
      render('account', {afterSignIn});
      return;
    }
    if (['admin','editor','studio'].includes(page) && currentUser?.role === 'admin' && requireAdminFactor && !currentUser.adminSecure) {
      render('account');
      return;
    }
    if (page === 'studio' && currentUser?.role === 'member' && currentUser.username) {
      return go('experience-studio');
    }
    if (page === 'admin' && currentUser.role !== 'admin') {
      render('account');
      return;
    }
    if (['studio', 'editor', 'admin'].includes(page)) subs = await api('submissions');
    if (page === 'experience-studio') await refresh();
    if (page === 'experience-studio' && options.editId != null) {
      subs = await api('submissions');
      const draft = subs.find(submission => submission.id === options.editId
        && submission.kind === 'experience' && submission.author === currentUser.id
        && submission.status === 'Revision required');
      if (!draft) throw Error('এই অভিজ্ঞতাটি এখন সংশোধন করা যাবে না।');
      options = {...options, draft};
    }
    if (page === 'contribute') taskList = await api('tasks');
    if (page === 'home') {
      const [, experiences] = await Promise.all([refresh(), api('experiences')]);
      options = {...options, experiences};
    } else if (['explore', 'listen', 'timeline', 'saved', 'studio', 'admin'].includes(page)) {
      await refresh();
    }
    if (page === 'article') {
      const article = data[selected];
      if (article.id) options = {...options, visits: await api('experiences?history=' + article.id)};
      showRoute(article.id ? '/histories/' + article.id : '/', article.title + ' | MuslimVerse');
    } else if (page === 'explore') {
      const country = new URLSearchParams(location.search).get('country');
      showRoute('/histories' + (country ? '?country=' + encodeURIComponent(country) : ''), 'বাংলা ও বিশ্বের মুসলিম ইতিহাস | MuslimVerse');
    } else if (page === 'join' || page === 'community') {
      showRoute('/' + page, page === 'join'
        ? 'অ্যাকাউন্ট খুলুন | MuslimVerse' : 'অবদানের নীতি ও গোপনীয়তা | MuslimVerse');
    } else if (!['account', 'experience-studio'].includes(page)) {
      showRoute('/');
    }
    updateActiveNav(page);
    render(page, options);
  } catch (error) {
    app.textContent = error.message;
  }
}

async function signIn(kind, afterSignIn, invite) {
  const button = document.querySelector('#signIn');
  const otpInput = document.querySelector('#otp');
  const backupInput = document.querySelector('#admin-backup');
  button.disabled = true;
  try {
    const accountName = document.querySelector('#email').value.trim();
    const input = {
      ...(kind === 'login' && publicSignup && !accountName.includes('@') ? {username:accountName} : {email:accountName}),
      password: document.querySelector('#password').value,
      otp: otpInput?.value,
      adminRecovery: backupInput?.value.trim(),
      invite
    };
    let result = await api(kind, input);
    if (result.passkeyOptions) {
      document.querySelector('#passkey-backup-row').hidden = false;
      if (!window.SimpleWebAuthnBrowser?.browserSupportsWebAuthn()) throw new Error('Passkey বা admin backup code ব্যবহার করুন।');
      const passkey = await window.SimpleWebAuthnBrowser.startAuthentication({optionsJSON:result.passkeyOptions});
      result = await api('login', {...input, passkey});
    }
    updateSession(result.user);
    if (afterSignIn) await go(afterSignIn.page, afterSignIn.options);
    else if (result.user.role === 'admin') await go('admin');
    else render('account');
  } catch (error) {
    document.querySelector('#msg').textContent = error.message;
    if (error.code === 'otp_required' && otpInput) {
      document.querySelector('#otp-row').hidden = false;
      otpInput.required = true;
      otpInput.focus();
    }
  } finally { button.disabled = false; }
}

async function updatePassword(form) {
  const message = form.querySelector('[role="status"]');
  try {
    await api('password', Object.fromEntries(new FormData(form)));
    updateSession(null);
    subs = [];
    render('account');
    document.querySelector('#msg').textContent = 'পাসওয়ার্ড বদলেছে। নতুন পাসওয়ার্ড দিয়ে সাইন ইন করুন।';
  } catch (error) { message.textContent = error.message; }
}

async function signOut() {
  await api('logout', {});
  updateSession(null);
  subs = [];
  await go('home');
}
async function claim(id){try{await api('tasks/'+id,{});go('contribute')}catch(e){alert(e.message)}}
function studioType(){let t=document.querySelector('#posttype').value;document.querySelector('#writtenfields').hidden=t==='audio';document.querySelector('#audiofields').hidden=t==='writing';document.querySelector('#parentfields').hidden=t!=='audio'}
let previewURL;function previewAudio(){if(previewURL)URL.revokeObjectURL(previewURL);let f=document.querySelector('#audiofile').files[0],p=document.querySelector('#audioPreview');p.hidden=!f;if(f){previewURL=URL.createObjectURL(f);p.src=previewURL}else p.removeAttribute('src')}
async function submitWork(){let msg=document.querySelector('#msg');try{let type=document.querySelector('#posttype').value,audio='',trans='',text=type==='audio'?'':document.querySelector('#body').value;if(type!=='audio'&&!text.trim())throw Error('Article content required');if(type!=='writing'){let f=document.querySelector('#audiofile').files[0];if(!f||f.size>10000000)throw Error('Select MP3 under 10 MB');trans=document.querySelector('#trans').value;if(!trans.trim())throw Error('Transcript required');audio=await new Promise((ok,bad)=>{let r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=bad;r.readAsDataURL(f)})}let parent=type==='audio'?document.querySelector('#parent').value:'';await api('submissions',{title:document.querySelector('#title').value,body:text,ref:document.querySelector('#ref').value,url:document.querySelector('#url').value,trans,audio,parent_id:parent?Number(parent):null});go('editor')}catch(e){msg.textContent=e.message}}
async function review(index, status) {
  const {id} = subs[index];
  const feedback = document.getElementById('review-note-' + id);
  try {
    if (feedback && status === 'Revision required' && !feedback.value.trim()) {
      feedback.focus();
      throw Error('সংশোধনের কারণ লিখুন।');
    }
    await api('review/' + id, {status, note: feedback?.value.trim()});
    await go('editor');
  } catch (error) {
    alert(error.message);
  }
}
async function showUsers() {
  try {
    const users = await api('admin/users');
    document.querySelector('#adminDetail').innerHTML = users.map(u => `<div class="card pad">
      <b>${esc(u.username ?? u.email)}</b> · ${esc(u.role)}
      ${u.role === 'admin' ? '' : `<form class="form" data-form="role" data-id="${u.id}">
        <label for="role${u.id}">Role</label><select name="role" id="role${u.id}">
        ${['member','writer','moderator','reviewer','publisher'].map(role =>
          `<option${role === u.role ? ' selected' : ''}>${role}</option>`).join('')}</select>
        <label for="role-pass-${u.id}">Admin password</label>
        <input id="role-pass-${u.id}" type="password" name="password" required minlength="12" autocomplete="current-password">
        <button type="submit">Save role</button><p role="status"></p>
      </form>`}</div>`).join('');
  } catch (error) { alert(error.message); }
}

async function changeRole(form) {
  const message = form.querySelector('[role="status"]');
  try {
    await api('admin/users/' + form.dataset.id, Object.fromEntries(new FormData(form)));
    await showUsers();
  } catch (error) { message.textContent = error.message; }
}

function showInvite() {
  document.querySelector('#adminDetail').innerHTML = `<div class="card pad">
    <h2>ভ্রমণ ডায়েরির আমন্ত্রণ</h2><p>লিংকটি নির্দিষ্ট ইমেইলের জন্য ৪৮ ঘণ্টা কাজ করবে।</p>
    <form class="form" data-form="invite">
      <label for="invite-email">অবদানকারীর ইমেইল</label>
      <input id="invite-email" type="email" name="email" required maxlength="254">
      <label for="invite-password">Admin password</label>
      <input id="invite-password" type="password" name="password" required minlength="12" autocomplete="current-password">
      <button type="submit">আমন্ত্রণের লিংক তৈরি করুন</button>
      <p role="status"></p><input aria-label="আমন্ত্রণের লিংক" name="link" type="text" readonly hidden>
    </form>
  </div>`;
}

async function createInvite(form) {
  const message = form.querySelector('[role="status"]');
  try {
    const {path} = await api('admin/invites', Object.fromEntries(new FormData(form)));
    const link = form.elements.link;
    link.value = new URL(path, location.origin).href;
    link.hidden = false;
    form.elements.password.value = '';
    message.textContent = 'লিংকটি কপি করে অবদানকারীকে দিন।';
    link.select();
  } catch (error) { message.textContent = error.message; }
}

async function withdrawExperience(id) {
  if (!confirm('এই ভ্রমণ ডায়েরি ও ছবিগুলো সরিয়ে নিতে চান?')) return;
  try {
    await api('experiences/' + id + '/withdraw', {});
    await go('editor');
  } catch (error) { alert(error.message); }
}

async function showAudit(){try{let a=await api('admin/audit');document.querySelector('#adminDetail').innerHTML=a.map(x=>`<p>${esc(x.created)} · ${esc(x.action)} · #${x.target}</p>`).join('')||'No activity'}catch(e){alert(e.message)}}
function donate(){let n=Number(document.querySelector('#amount').value);document.querySelector('#msg').textContent=n>0?'Demo only: ৳'+n+' — no payment made.':'Enter a positive amount.'}

renderPhotoCredits();
Promise.all([api('me'), api('config')]).then(([session, config]) => {
  writtenOnly = config.writtenOnly;
  registrationOpen = config.registrationOpen;
  publicSignup = config.publicSignup;
  requireAdminFactor = config.requireAdminFactor;
  document.querySelector('#listenNav').hidden = writtenOnly;
  updateSession(session.user);
  return openCurrentRoute();
}).catch(() => {
  if (!guideDocument) app.textContent = 'সাইটটি লোড করা যায়নি। একটু পর আবার চেষ্টা করুন।';
});
function shareablePage() {
  const canonical = new URL(document.querySelector('link[rel=canonical]').href);
  canonical.pathname = location.pathname.replace(/\/$/, '') || '/';
  return {title:document.title, url:canonical.href};
}

async function copyPageLink() {
  const {url} = shareablePage();
  const feedback = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(url);
    feedback.textContent = 'লিংক কপি হয়েছে।';
  } catch {
    feedback.textContent = url;
  }
}

async function sharePage() {
  if (navigator.share) {
    try {
      await navigator.share(shareablePage());
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  await copyPageLink();
}

const actions = {
  go: button => go(button.dataset.page, {
    narrationParentId: button.dataset.parent ? Number(button.dataset.parent) : undefined,
    editId: button.dataset.edit ? Number(button.dataset.edit) : undefined,
    historyId: button.dataset.history ? Number(button.dataset.history) : undefined
  }),
  closeAudio, claim: button => claim(Number(button.dataset.id)), donate, showUsers, showAudit, showInvite, submitWork, signOut,
  play: button => play(Number(button.dataset.id)),
  openArticle: button => openArticle(Number(button.dataset.id)),
  save: button => save(Number(button.dataset.id)),
  review: button => review(Number(button.dataset.id), button.dataset.status),
  withdraw: button => withdrawExperience(Number(button.dataset.id)),
  memberRecovery: renderMemberRecovery,
  copyRecovery: async () => {
    const input = document.querySelector('#recovery-issued');
    const feedback = document.querySelector('#recovery-feedback');
    try {
      await navigator.clipboard.writeText(input.value);
      feedback.textContent = 'কোড কপি হয়েছে।';
    } catch {
      input.select();
      feedback.textContent = 'কোডটি নির্বাচন করা হয়েছে। কপি করে রাখুন।';
    }
  },
  theme: () => document.body.classList.toggle('dark'),
  dome: selectDome,
  jump: button => {
    const section = document.getElementById('reading-' + button.dataset.id);
    section?.focus({preventScroll: true});
    section?.scrollIntoView();
  },
  share: copyPageLink,
  nativeShare: sharePage
};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const action = button && Object.hasOwn(actions, button.dataset.action) && actions[button.dataset.action];
  if (action) action(button);
});
const updates = {filterHistories, previewAudio, studioType, visitPhotos: previewVisitPhotos};
for (const type of ['input','change']) {
  document.addEventListener(type, event => {
    if (type === 'input' && event.target.type !== 'search') return;
    const action = event.target.dataset.update;
    if (Object.hasOwn(updates, action)) updates[action](event.target);
  });
}
const forms = {
  experience: event => submitExperience(event, Number(event.target.dataset.id) || null),
  password: event => updatePassword(event.target),
  invite: event => createInvite(event.target),
  role: event => changeRole(event.target),
  memberRecovery: event => recoverMemberAccount(event.target),
  adminPasskey: event => enrollAdminPasskey(event.target)
};
document.addEventListener('submit', event => {
  const type = event.target.dataset.form;
  if (!Object.hasOwn(forms, type)) return;
  event.preventDefault();
  forms[type](event);
});

window.addEventListener('popstate', openCurrentRoute);
