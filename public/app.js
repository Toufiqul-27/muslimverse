const data=[{title:'বাগদাদ: জ্ঞানের নগরী',cat:'সভ্যতা',date:'৭৬২',year:762,color:'#b96b49',text:'৭৬২ খ্রিষ্টাব্দে আব্বাসীয় খলিফা আল-মনসুর বাগদাদ প্রতিষ্ঠা করেন। পরবর্তী সময়ে শহরটি শিক্ষা, বাণিজ্য ও সংস্কৃতির গুরুত্বপূর্ণ কেন্দ্রে পরিণত হয়।',ref:'Encyclopaedia Britannica — Baghdad',url:'https://www.britannica.com/place/Baghdad'},{title:'আল-আন্দালুসের ইতিহাস',cat:'সভ্যতা',date:'৭১১–১৪৯২',year:711,color:'#a28362',text:'অষ্টম শতাব্দীর শুরুতে আইবেরীয় উপদ্বীপের বিভিন্ন অঞ্চলে মুসলিম শাসন প্রতিষ্ঠিত হয়। আল-আন্দালুসের ইতিহাসে বহু রাজনৈতিক পরিবর্তন ঘটে। ১৪৯২ সালে গ্রানাডায় মুসলিম শাসনের অবসান হয়।',ref:'Encyclopaedia Britannica — Al-Andalus',url:'https://www.britannica.com/place/Al-Andalus'},{title:'উসমানীয় সাম্রাজ্য',cat:'সাম্রাজ্য',date:'প্রায় ১২৯৯–১৯২২',year:1299,color:'#657b7b',text:'আনাতোলিয়ায় উসমানীয় রাষ্ট্রের সূচনা হয়। পরবর্তী শতাব্দীগুলোতে এটি একটি বৃহৎ সাম্রাজ্যে পরিণত হয়। ১৯২২ সালে উসমানীয় সুলতানাত বিলুপ্ত হয়।',ref:'Encyclopaedia Britannica — Ottoman Empire',url:'https://www.britannica.com/place/Ottoman-Empire'},{title:'বাগেরহাটের ঐতিহাসিক মসজিদ নগরী',cat:'বাংলার ইতিহাস',date:'১৫শ শতাব্দী',year:1450,color:'#98735b',text:'বাংলাদেশের বাগেরহাটে পঞ্চদশ শতাব্দীর ঐতিহাসিক মসজিদ নগরী অবস্থিত। এর স্থাপত্য বাংলার মুসলিম ঐতিহ্যের গুরুত্বপূর্ণ নিদর্শন। ইউনেস্কো এই স্থানকে বিশ্ব ঐতিহ্য হিসেবে স্বীকৃতি দিয়েছে।',ref:'UNESCO — Historic Mosque City of Bagerhat',url:'https://whc.unesco.org/en/list/321/'}];
let writtenOnly=false;
let registrationOpen = false;
const editorialRoles = ['moderator', 'reviewer', 'publisher', 'admin'];const seedCount=data.length;let currentUser=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};let saved=load('mv-saved',[]),subs=load('mv-sub',[]),claimed=load('mv-tasks',[]),page='home',selected=0;const app=document.querySelector('#app');const hasAudio = article => !writtenOnly && (!article.id || Boolean(article.audio));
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
  go(page);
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
  else if (p === 'article') renderHistory(data[selected]);
  else if (p === 'timeline') renderTimeline();
  else if (p === 'saved' || p === 'listen') {
    const entries = p === 'saved' ? data.filter((_, index) => saved.includes(index)) : data.filter(hasAudio);
    const title = p === 'saved' ? 'সংরক্ষিত লেখা' : 'অডিও শুনুন';
    app.innerHTML = `<div class="page-intro"><h1>${title}</h1></div><div class="grid story-grid">
      ${entries.map(article => storyCard(article, {canPlay: p === 'listen'})).join('') || '<p>এখানে এখনো কোনো লেখা নেই।</p>'}
    </div>`;
  } else if(p==='contribute'){app.innerHTML='<h1>Contribution center</h1><p>Choose a task and submit your work for review.</p>'+taskList.map((t,i)=>`<div class="card pad" style="margin:12px 0"><div class="row spread"><b>${esc(t.title)}</b><button onclick="claim(${t.id})" ${t.claimed&&!t.mine?'disabled':''}>${t.mine?'Release task':t.claimed?'Claimed':'Take task'}</button></div></div>`).join('')+'<button class="primary" onclick="go(\'studio\')">Open writer studio</button>'}else if(p==='account'){renderAccount(options.afterSignIn)}else if(p==='studio'){renderStudio(options.narrationParentId)}else if(p==='experience-studio'){renderExperienceForm(options.draft)}else if(p==='editor'){
  const title = editorialRoles.includes(currentUser?.role) ? 'Editorial review' : 'My submissions';
  app.innerHTML = `<h1>${title}</h1>`
    + (subs.map(editorialSubmission).join('') || '<p>No submissions yet. Create one in Studio.</p>');
}else if(p==='admin'){app.innerHTML=`<h1>Super admin</h1><div class="grid">${[['Published histories',data.slice(seedCount).filter(article=>article.text).length],['Entries',subs.length],['Approved',subs.filter(x=>x.status==='Approved').length],['Published',subs.filter(x=>x.status==='Published').length]].map(x=>`<div class="card pad"><div class="muted">${x[0]}</div><h2>${x[1]}</h2></div>`).join('')}</div><h2>Management</h2><button onclick="go('editor')">Editorial queue</button> <button onclick="go('donate')">Finance preview</button><p><button onclick="showUsers()">Manage roles</button> <button onclick="showAudit()">Audit log</button><div id="adminDetail"></div></p>`}else if(p==='donate'){app.innerHTML='<h1>Keep knowledge free.</h1><div class="card pad form"><p>Support research, narration and hosting.</p><label>Amount (BDT)</label><input id="amount" type="number" min="1" value="500"><label>Payment method preview</label><select><option>bKash</option><option>Nagad</option><option>Card</option></select><p><button class="primary" onclick="donate()">Preview contribution</button></p><div id="msg"></div></div><h2>Transparency</h2><p>No actual funds collected. Financial reports will be available after payment and governance setup.</p>'}}

function articleNarration(article, index) {
  if (writtenOnly) return '';

  const recording = hasAudio(article)
    ? `<div class="card pad" style="margin-top:20px">
        <div class="row spread"><b>🎧 Audio story · বাংলা</b><button class="primary" onclick="play(${index})">▶ Play narration</button></div>
        <p class="muted">${article.id ? 'Community narration' : 'Synthetic voice sample'}</p>
      </div>`
    : '';
  if (!article.id || !article.text) return recording;

  const linked = data.map((narration, audioIndex) => (
    narration.parent_id === article.id && hasAudio(narration)
      ? `<div class="card pad"><b>${esc(narration.title)}</b>
           <button onclick="play(${audioIndex})">▶ Listen</button>
           <button onclick="openArticle(${audioIndex})">Transcript & sources</button>
         </div>`
      : ''
  )).join('');
  if (recording) return recording + linked;

  if (linked) {
    return linked + `<p><button onclick="go('studio', {narrationParentId: ${article.id}})">Contribute another narration</button></p>`;
  }
  return `<div class="card pad" style="margin-top:20px">
    Audio not available yet. <button onclick="go('studio', {narrationParentId: ${article.id}})">Contribute narration</button>
  </div>`;
}

function renderStudio(narrationParentId) {
  const histories = data.filter(article => article.id && article.text && !article.parent_id);
  const parent = writtenOnly ? undefined : histories.find(article => article.id === narrationParentId);
  app.innerHTML = `<div class="row spread"><h1>Writer studio</h1><button onclick="go('experience-studio')">অভিজ্ঞতা পাঠান</button></div><div class="card pad form">
    <label for="posttype">Contribution type</label>
    <select id="posttype" onchange="studioType()">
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
      <input id="audiofile" type="file" accept="audio/mpeg,.mp3" onchange="previewAudio()"><audio id="audioPreview" controls hidden></audio>
    </div>
    <p><button class="primary" onclick="submitWork()">Submit for review</button></p><div id="msg"></div>
  </div>`;
  studioType();
}


function updateSession(user) {
  currentUser = user;
  const role = user?.role;
  document.querySelector('#accountBtn').textContent = user ? 'Account' : 'Sign in';
  document.querySelector('#studioNav').hidden = !user;
  document.querySelector('#editorialNav').hidden = !editorialRoles.includes(role);
  document.querySelector('#adminNav').hidden = role !== 'admin';
}

function renderAccount(afterSignIn) {
  if (currentUser) {
    const submissionsLabel = editorialRoles.includes(currentUser.role) ? 'Editorial review' : 'My submissions';
    app.innerHTML = `<h1>My account</h1><p>${esc(currentUser.email)} · ${esc(currentUser.role)}</p>
      <div class="row">
        <button onclick="go('editor')">${submissionsLabel}</button>
        <button onclick="signOut()">Sign out</button>
      </div>`;
    return;
  }
  app.innerHTML = `<h1>${registrationOpen ? 'Join Muslimverse' : 'Sign in to Muslimverse'}</h1>
    <form id="accountForm" class="card pad form">
    <label for="email">Email</label>
    <input id="email" type="email" autocomplete="username" required>
    <label for="password">Password (12+ characters)</label>
    <input id="password" type="password" autocomplete="current-password" required minlength="12">
    <div class="row" style="margin-top:16px">
      <button id="signIn" type="submit">Sign in</button>
      ${registrationOpen ? '<button type="button" id="register">Register</button>' : ''}
    </div><div id="msg" role="status"></div>
  </form>`;
  const form = document.querySelector('#accountForm');
  form.addEventListener('submit', event => {
    event.preventDefault();
    signIn('login', afterSignIn);
  });
  document.querySelector('#register')?.addEventListener('click', () => {
    if (form.reportValidity()) signIn('register', afterSignIn);
  });
}

function renderExperiences(experiences) {
  app.innerHTML = `<div class="page-intro row spread">
    <div><h1>মানুষের অভিজ্ঞতা</h1><p>ভ্রমণ ও স্থানীয় ঐতিহ্য নিয়ে পাঠকের নিজের লেখা পড়ুন।</p></div>
    <button class="primary" onclick="go('experience-studio')">অভিজ্ঞতা পাঠান</button>
  </div><div class="grid story-grid">${experiences.map(experience => `<article class="card pad stack">
    <h2><a href="/experiences/${experience.id}">${esc(experience.title)}</a></h2>
    <p class="muted">${esc(experience.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
    <p class="experience-body">${esc(experience.excerpt)}${experience.excerpt.length >= 180 ? '…' : ''}</p>
  </article>`).join('') || '<p class="notice">এখনও কোনো অভিজ্ঞতা প্রকাশিত হয়নি।</p>'}</div>`;
}

function renderExperience(experience) {
  const example = experience.title.startsWith('কাল্পনিক নমুনা');
  app.innerHTML = `<article class="article">
    <a class="article-back" href="/experiences">← সব অভিজ্ঞতা</a>
    <p class="kicker">${example ? 'সম্পাদকীয় নমুনা' : 'ব্যক্তিগত অভিজ্ঞতা'}</p>
    <h1>${esc(experience.title)}</h1>
    <p class="muted article-meta">${esc(experience.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
    <div class="experience-body">${esc(experience.body)}</div>
  </article>`;
}

function renderExperienceForm(draft) {
  app.innerHTML = `<h1>${draft ? 'অভিজ্ঞতা সংশোধন করুন' : 'নিজের অভিজ্ঞতা লিখুন'}</h1>
    ${draft?.review_note ? `<p class="notice experience-body">পর্যালোচকের মন্তব্য<br>${esc(draft.review_note)}</p>` : ''}
    <form class="card pad form" onsubmit="submitExperience(event, ${draft?.id ?? 'null'})">
      <label for="experienceTitle">শিরোনাম</label>
      <input id="experienceTitle" name="title" required maxlength="200" value="${esc(draft?.title ?? '')}">
      <label for="experienceBody">আপনার অভিজ্ঞতা</label>
      <textarea id="experienceBody" name="body" required maxlength="20000">${esc(draft?.body ?? '')}</textarea>
      <label for="experienceName">প্রকাশের নাম বা ছদ্মনাম (ঐচ্ছিক)</label>
      <input id="experienceName" name="display_name" maxlength="80" value="${esc(draft?.display_name ?? '')}">
      <p class="muted">নাম খালি রাখলে লেখাটি নাম ছাড়া প্রকাশিত হবে। ফোন নম্বর, ঠিকানা বা অন্যের ব্যক্তিগত তথ্য বাদ দিন।</p>
      <label><input type="checkbox" name="consent" required> এটি আমার নিজের অভিজ্ঞতা। আমি লেখাটি এই নামে বা নাম ছাড়া প্রকাশের অনুমতি দিচ্ছি।</label>
      <button type="submit" class="primary">${draft ? 'আবার পর্যালোচনায় পাঠান' : 'পর্যালোচনায় পাঠান'}</button>
      <p role="status"></p>
    </form>`;
}

async function submitExperience(event, id) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const message = form.querySelector('[role="status"]');
  const input = new FormData(form);
  submit.disabled = true;
  message.textContent = '';
  try {
    await api(id === null ? 'submissions' : `submissions/${id}/resubmit`, {
      kind: 'experience',
      title: input.get('title').trim(),
      body: input.get('body').trim(),
      display_name: input.get('display_name').trim(),
      consent: input.has('consent')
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
  const canReview = !isAuthor && submission.status === 'Under review' && ['reviewer', 'admin'].includes(currentUser?.role);
  const canPublish = !isAuthor && submission.status === 'Approved' && ['publisher', 'admin'].includes(currentUser?.role);
  const canResubmit = isExperience && isAuthor && submission.status === 'Revision required';
  const actions = canReview ? ['Approved', 'Revision required', 'Rejected'] : canPublish ? ['Published'] : [];
  const parent = submission.parent_id && (subs.find(article => article.id === submission.parent_id)
    || data.find(article => article.id === submission.parent_id));
  return `<div class="card pad" style="margin:12px 0">
    <h3>${esc(submission.title)}</h3>
    ${parent ? `<p>Linked history <b>${esc(parent.title)}</b></p>` : ''}
    ${isExperience ? `<p class="muted">ব্যক্তিগত অভিজ্ঞতা · ${esc(submission.display_name || 'নাম প্রকাশে অনিচ্ছুক')}</p>
      <p class="muted">${submission.consent_at ? 'প্রকাশের অনুমতি দেওয়া হয়েছে' : 'প্রকাশের অনুমতি বাকি'}</p>` : ''}
    <p class="experience-body">${esc(submission.body)}</p>
    ${isExperience ? '' : `<p>Reference: ${esc(submission.ref)}</p>
      <p>Transcript: ${esc(submission.trans)}</p>
      ${submission.audio ? `<audio controls preload="none" src="/media/${esc(submission.audio)}"></audio>`
        : '<p class="muted">Written contribution · no audio</p>'}`}
    ${isExperience && submission.review_note ? `<p class="notice experience-body">পর্যালোচকের মন্তব্য<br>${esc(submission.review_note)}</p>` : ''}
    ${isExperience && canReview ? `<label for="review-note-${submission.id}">সংশোধন চাইলে তার কারণ লিখুন</label>
      <textarea id="review-note-${submission.id}" maxlength="2000"></textarea>` : ''}
    <b>${esc(submission.status)}</b><div class="row">
      ${canResubmit ? `<button onclick="go('experience-studio', {editId: ${submission.id}})">সংশোধন করে আবার পাঠান</button>` : ''}
      ${actions.map(status => `<button onclick="review(${index},'${status}')">${status}</button>`).join('')}
    </div>
  </div>`;
}

let taskList=[];
async function api(path, payload){let r=await fetch('/api/'+path,{method:payload===undefined?'GET':'POST',headers:payload===undefined?{}:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});let j=await r.json();if(!r.ok)throw Error(j.error||'Request failed');return j}
async function refresh(){let a=await api('articles');data.splice(seedCount);data.push(...a.map(x=>({...x,text:x.body,date:'Community archive',year:9999,color:'#64748b',audio:x.audio?'/media/'+x.audio:''})));}
function showRoute(path, title = 'MuslimVerse · বাংলার ইতিহাস ও ঐতিহ্য') {
  if (location.pathname !== path) history.pushState(null, '', path);
  document.title = title;
  window.scrollTo(0, 0);
}

function openCurrentRoute() {
  const match = location.pathname.match(/^\/(histories|experiences)\/(\d+)\/?$/);
  if (match) {
    const id = Number(match[2]);
    return match[1] === 'histories' ? go('article', {articleId: id}) : go('experience', {experienceId: id});
  }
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
    if (page === 'article' && options.articleId !== undefined) {
      await refresh();
      selected = data.findIndex(article => article.id === options.articleId);
      if (selected === -1) throw Error('লেখাটি খুঁজে পাওয়া যায়নি।');
    }
    if (page === 'experience') {
      const experience = await api('experiences/' + options.experienceId);
      showRoute('/experiences/' + experience.id, experience.title + ' — Muslimverse');
      updateActiveNav(page);
      renderExperience(experience);
      return;
    }
    if (page === 'experiences') {
      const experiences = await api('experiences');
      showRoute('/experiences', 'মানুষের অভিজ্ঞতা — Muslimverse');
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
    if (page === 'admin' && currentUser.role !== 'admin') {
      render('account');
      return;
    }
    if (['studio', 'editor', 'admin'].includes(page)) subs = await api('submissions');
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
      showRoute(article.id ? '/histories/' + article.id : '/', article.title + ' — MuslimVerse');
    } else if (page === 'explore') {
      showRoute('/histories', 'ইতিহাসের সংগ্রহ — MuslimVerse');
    } else if (!['account', 'experience-studio'].includes(page)) {
      showRoute('/');
    }
    updateActiveNav(page);
    render(page, options);
  } catch (error) {
    app.textContent = error.message;
  }
}

async function signIn(kind, afterSignIn) {
  try {
    const result = await api(kind, {
      email: document.querySelector('#email').value,
      password: document.querySelector('#password').value
    });
    updateSession(result.user);
    if (afterSignIn) await go(afterSignIn.page, afterSignIn.options);
    else if (result.user.role === 'admin') await go('admin');
    else render('account');
  } catch (error) {
    document.querySelector('#msg').textContent = error.message;
  }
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
async function showUsers(){try{let users=await api('admin/users');document.querySelector('#adminDetail').innerHTML=users.map(u=>`<div class="card pad"><b>${esc(u.email)}</b> · ${esc(u.role)} ${u.role==='admin'?'':`<select id="role${u.id}">${['member','writer','moderator','reviewer','publisher'].map(r=>`<option ${r===u.role?'selected':''}>${r}</option>`).join('')}</select><button onclick="changeRole(${u.id})">Save role</button>`}</div>`).join('')}catch(e){alert(e.message)}}
async function changeRole(id){try{await api('admin/users/'+id,{role:document.querySelector('#role'+id).value});showUsers()}catch(e){alert(e.message)}}
async function showAudit(){try{let a=await api('admin/audit');document.querySelector('#adminDetail').innerHTML=a.map(x=>`<p>${esc(x.created)} · ${esc(x.action)} · #${x.target}</p>`).join('')||'No activity'}catch(e){alert(e.message)}}
function donate(){let n=Number(document.querySelector('#amount').value);document.querySelector('#msg').textContent=n>0?'Demo only: ৳'+n+' — no payment made.':'Enter a positive amount.'}

renderPhotoCredits();
Promise.all([api('me'), api('config')]).then(([session, config]) => {
  writtenOnly = config.writtenOnly;
  registrationOpen = config.registrationOpen;
  document.querySelector('#listenNav').hidden = writtenOnly;
  updateSession(session.user);
  return openCurrentRoute();
}).catch(() => {
  app.textContent = 'সাইটটি লোড করা যায়নি। একটু পর আবার চেষ্টা করুন।';
});
window.addEventListener('popstate', openCurrentRoute);
