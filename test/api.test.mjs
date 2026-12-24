import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import sharp from 'sharp';
import {generateSecret, generateSync} from 'otplib';
test('registration, permissions, editorial workflows and audit',async(t)=>{
 const dir=mkdtempSync(join(tmpdir(),'mv-'));const p=spawn(process.execPath,['server.mjs'],{env:{...process.env,DATA_DIR:dir,PORT:'0',ADMIN_EMAIL:'admin@example.test',ADMIN_PASSWORD:'test-admin-password-123'},stdio:['ignore','pipe','pipe']});
 try{const port=await new Promise((ok,bad)=>{let timer=setTimeout(()=>bad(Error('startup timed out')),5000);p.stdout.on('data',d=>{let m=String(d).match(/listening on (\d+)/);if(m){clearTimeout(timer);ok(m[1])}});p.once('exit',()=>{clearTimeout(timer);bad(Error('server exited'))})});let root='http://127.0.0.1:'+port;
 const call=async(path,body,cookie)=>{let r=await fetch(root+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}};
 assert.equal((await fetch(root)).status,200);assert.equal((await call('articles')).data.length,0);assert.equal((await call('admin/users')).status,401);
 const catalogue = await fetch(root + '/histories');
 assert.equal(catalogue.status, 200);
 assert.match(await catalogue.text(), /href="\/site\.css"/);
 const stylesheet = await fetch(root + '/site.css');
 assert.equal(stylesheet.headers.get('content-type'), 'text/css; charset=utf-8');
 const member=await call('register',{email:'writer@example.test',password:'test-writer-password-123',role:'admin'});assert.equal(member.data.user.role,'member');assert.equal((await call('admin/users',undefined,member.cookie)).status,403);
 const admin=await call('login',{email:'admin@example.test',password:'test-admin-password-123'});assert.equal(admin.data.user.role,'admin');
 assert.equal((await call('tasks/1',{},member.cookie)).status,200);assert.equal((await call('tasks/1',{},admin.cookie)).status,409);
 const draft={title:'Test historical article',body:'Test body',ref:'Test source',url:'https://example.test/source',trans:'Test narration',audio:readFileSync('public/audio0.mp3').toString('base64')};
 assert.equal((await call('submissions',{...draft,url:'javascript:alert(1)'},member.cookie)).status,400);
 const a=await call('submissions',draft,member.cookie);assert.equal(a.status,201);let id=a.data.id;assert.equal((await call('articles')).data.length,0);
 let rows=await call('submissions',undefined,member.cookie);let audio=rows.data[0].audio;assert.equal((await fetch(root+'/media/'+audio)).status,404);
 assert.equal((await call('review/'+id,{status:'Approved'},member.cookie)).status,403);assert.equal((await call('review/'+id,{status:'Published'},admin.cookie)).status,409);
 assert.equal((await call('review/'+id,{status:'Approved'},admin.cookie)).status,200);assert.equal((await call('review/'+id,{status:'Published'},admin.cookie)).status,200);assert.equal((await call('articles')).data.length,1);assert.equal((await fetch(root+'/media/'+audio)).status,200);assert.ok((await call('admin/audit',undefined,admin.cookie)).data.length>=3);
 const reviewerAccount = await call('register', { email: 'reviewer@example.test', password: 'test-reviewer-password' });
 const publisherAccount = await call('register', { email: 'publisher@example.test', password: 'test-publisher-password' });
 const narrator = await call('register', { email: 'narrator@example.test', password: 'test-narrator-password' });
 assert.equal(reviewerAccount.status, 200);
 assert.equal(publisherAccount.status, 200);
 assert.equal(narrator.status, 200);
 assert.equal((await call('admin/users/' + member.data.user.id, { role: 'writer', password: 'test-admin-password-123' }, admin.cookie)).status, 200);
 assert.equal((await call('admin/users/' + reviewerAccount.data.user.id, { role: 'reviewer', password: 'test-admin-password-123' }, admin.cookie)).status, 200);
 assert.equal((await call('admin/users/' + publisherAccount.data.user.id, { role: 'publisher', password: 'test-admin-password-123' }, admin.cookie)).status, 200);
 assert.equal((await call('me', undefined, reviewerAccount.cookie)).data.user, null);
 const writer = (await call('login', {email:'writer@example.test', password:'test-writer-password-123'})).cookie;
 const reviewer = (await call('login', {email:'reviewer@example.test', password:'test-reviewer-password'})).cookie;
 const publisher = (await call('login', {email:'publisher@example.test', password:'test-publisher-password'})).cookie;

 const written=await call('submissions',{...draft,trans:'',audio:''},writer);assert.equal(written.status,201);
 const historyPage = root + '/histories/' + written.data.id;
 assert.equal((await fetch(historyPage)).status, 404);
 const seoOrigin = 'https://muslimverse.cc.cd';
 const coverPath = '/share/histories/' + written.data.id + '.jpg';
 const guidePath = '/guides/bagerhat-one-day';
 const guideResponse = await fetch(root + guidePath + '?utm_source=facebook');
 assert.equal(guideResponse.status, 200);
 const guide = await guideResponse.text();
 assert.match(guide, /<h1>বাগেরহাটে এক দিনে কী কী দেখবেন<\/h1>/);
 assert.ok(guide.includes('<link rel="canonical" href="' + seoOrigin + guidePath + '">'));
 assert.equal([...guide.matchAll(/maps\/search/g)].length, 4);
 assert.equal((await fetch(root + '/share/bagerhat-one-day.jpg')).headers.get('content-type'), 'image/jpeg');
 assert.ok((await (await fetch(root)).text()).includes('href="' + guidePath + '"'));

 const sitemap = async () => {
   const response = await fetch(root + '/sitemap.xml');
   assert.equal(response.headers.get('content-type'), 'application/xml; charset=utf-8');
   return response.text();
 };
 assert.ok((await sitemap()).includes('<loc>' + seoOrigin + guidePath + '</loc>'));
 assert.equal((await sitemap()).includes(seoOrigin + '/histories/' + written.data.id + '<'), false);
 assert.equal((await fetch(root + coverPath)).status, 404);
 assert.equal((await call('submissions',{...draft,body:'',audio:'',trans:''},writer)).status,400);
 assert.equal((await call('submissions',{...draft,body:'',trans:''},writer)).status,400);

 const linkedDraft = { ...draft, title: 'Linked narration', body: '', parent_id: written.data.id };
 assert.equal((await call('submissions', linkedDraft, narrator.cookie)).status, 400);
 assert.equal((await call('review/' + written.data.id, { status: 'Approved' }, publisher)).status, 403);
 assert.equal((await call('review/' + written.data.id, { status: 'Approved' }, reviewer)).status, 200);
 assert.equal((await fetch(historyPage)).status, 404);
 assert.equal((await call('articles')).data.some(article => article.id === written.data.id), false);
 assert.equal((await call('review/' + written.data.id, { status: 'Published' }, reviewer)).status, 403);
 assert.equal((await call('review/' + written.data.id, { status: 'Published' }, publisher)).status, 200);
 assert.equal((await fetch(historyPage)).status, 200);
 const publishedPage = await (await fetch(historyPage + '?utm_source=test')).text();
 assert.ok(publishedPage.includes('<title>' + draft.title + ' | MuslimVerse' + '</title>'));
 assert.ok(publishedPage.includes('<link rel="canonical" href="' + seoOrigin + '/histories/' + written.data.id + '">'));
 assert.ok(publishedPage.includes('<meta name="description" content="Test body">'));
 assert.ok(publishedPage.includes('<meta property="og:image" content="' + seoOrigin + coverPath + '">'));
 assert.ok(publishedPage.includes('<h1>' + draft.title + '</h1>'));
 assert.ok((await sitemap()).includes('<loc>' + seoOrigin + '/histories/' + written.data.id + '</loc>'));
 const robots = await (await fetch(root + '/robots.txt')).text();
 assert.ok(robots.includes('Sitemap: ' + seoOrigin + '/sitemap.xml'));
 assert.ok(!(await sitemap()).includes(seoOrigin + '/join'));
 assert.ok((await (await fetch(root + '/join')).text()).includes('name="robots" content="noindex, follow"'));
 const card = await fetch(root + coverPath);
 assert.equal(card.status, 200);
 assert.equal(card.headers.get('content-type'), 'image/jpeg');
 const {width,height} = await sharp(Buffer.from(await card.arrayBuffer())).metadata();
 assert.deepEqual([width,height], [1200,630]);

 const narration = await call('submissions', linkedDraft, narrator.cookie);
 assert.equal(narration.status, 201);
 const [pendingNarration] = (await call('submissions', undefined, narrator.cookie)).data;
 const media = root + '/media/' + pendingNarration.audio;
 assert.equal((await fetch(media)).status, 404);
 assert.equal((await fetch(media, { headers: { Cookie: reviewer } })).status, 200);
 assert.equal((await call('review/' + narration.data.id, { status: 'Approved' }, reviewer)).status, 200);
 assert.equal((await fetch(media)).status, 404);
 assert.equal((await call('articles')).data.some(article => article.id === narration.data.id), false);
 assert.equal((await call('review/' + narration.data.id, { status: 'Published' }, publisher)).status, 200);

 const published = (await call('articles')).data;
 assert.equal(published.find(article => article.id === written.data.id).audio, '');
 const linkedAudio = published.find(article => article.id === narration.data.id);
 assert.equal(linkedAudio.parent_id, written.data.id);
 assert.equal(linkedAudio.trans, linkedDraft.trans);
 const publicAudio = await fetch(media);
 assert.equal(publicAudio.status, 200);
 assert.equal(publicAudio.headers.get('content-type'), 'audio/mpeg');
 assert.deepEqual(Buffer.from(await publicAudio.arrayBuffer()), readFileSync('public/audio0.mp3'));

 const reviewedSubmissions = (await call('submissions', undefined, reviewer)).data;
 for (const id of [written.data.id, narration.data.id]) {
   assert.equal(reviewedSubmissions.find(article => article.id === id).reviewer, reviewerAccount.data.user.id);
 }
 await t.test('members can revise and publish a consented personal experience through the editorial queue', async () => {
   const draft = {
     kind: 'experience',
     title: 'বাগেরহাটের স্মৃতি',
     body: 'পরিবারের সঙ্গে প্রথমবার বাগেরহাট গিয়েছিলাম।',
     display_name: 'একজন ভ্রমণকারী',
     consent: true
   };
   const moderationAccount = await call('register', {email: 'moderator@example.test', password: 'test-moderator-password'});
   assert.equal(moderationAccount.status, 200);
   assert.equal((await call('admin/users/' + moderationAccount.data.user.id, {role: 'moderator', password: 'test-admin-password-123'}, admin.cookie)).status, 200);
   const moderator = await call('login', {email: 'moderator@example.test', password: 'test-moderator-password'});

   assert.equal((await call('submissions', draft)).status, 401);
   assert.equal((await call('submissions', {...draft, consent: false}, narrator.cookie)).status, 400);
   assert.equal((await call('submissions', {...draft, audio: linkedDraft.audio}, narrator.cookie)).status, 400);
   const submission = await call('submissions', draft, narrator.cookie);
   assert.equal(submission.status, 201);
   const {id} = submission.data;
   const publicPath = 'experiences/' + id;
   const reviewPath = 'review/' + id;
   const resubmitPath = 'submissions/' + id + '/resubmit';
   assert.deepEqual((await call('experiences')).data, []);
   assert.equal((await call(publicPath)).status, 404);
   assert.equal((await fetch(root + '/' + publicPath)).status, 404);
   assert.equal((await call('submissions', undefined, writer)).data.some(article => article.id === id), false);
   const moderationQueue = (await call('submissions', undefined, moderator.cookie)).data;
   assert.equal(moderationQueue.find(article => article.id === id).kind, 'experience');
   assert.equal((await call(reviewPath, {status: 'Approved'}, moderator.cookie)).status, 403);
   assert.equal((await call(reviewPath, {status: 'Published'}, publisher)).status, 409);

   const note = 'স্মৃতির সময়টা আনুমানিক হলে সেটি উল্লেখ করুন।';
   assert.equal((await call(reviewPath, {status: 'Revision required'}, reviewer)).status, 400);
   assert.equal((await call(reviewPath, {status: 'Revision required', note}, reviewer)).status, 200);
   const ownSubmissions = (await call('submissions', undefined, narrator.cookie)).data;
   assert.equal(ownSubmissions.find(article => article.id === id).review_note, note);
   const revision = {...draft, body: 'ছোটবেলায় পরিবারের সঙ্গে প্রথমবার বাগেরহাট গিয়েছিলাম।'};
   assert.equal((await call(resubmitPath, revision, writer)).status, 404);
   assert.equal((await call(resubmitPath, {...revision, consent: false}, narrator.cookie)).status, 400);
   assert.equal((await call(resubmitPath, revision, narrator.cookie)).status, 200);
   assert.equal((await call(resubmitPath, revision, narrator.cookie)).status, 409);
   const revisedSubmissions = (await call('submissions', undefined, reviewer)).data;
   const revised = revisedSubmissions.find(article => article.id === id);
   assert.equal(revised.status, 'Under review');
   assert.equal(revised.review_note, null);
   assert.equal(revised.reviewer, null);

   assert.equal((await call(reviewPath, {status: 'Approved'}, reviewer)).status, 200);
   assert.equal((await call(publicPath)).status, 404);
   assert.equal((await call(reviewPath, {status: 'Published'}, reviewer)).status, 403);
   assert.equal((await call(reviewPath, {status: 'Published'}, publisher)).status, 200);
   assert.equal((await call(resubmitPath, revision, narrator.cookie)).status, 409);
   const publishedExperience = await call(publicPath);
   assert.equal(publishedExperience.status, 200);
   assert.equal(publishedExperience.data.body, revision.body);
   assert.equal(publishedExperience.data.display_name, draft.display_name);
   assert.deepEqual(Object.keys(publishedExperience.data).sort(), ['body', 'created', 'display_name', 'id', 'photos', 'place_name', 'title', 'visit_history_id']);
   assert.deepEqual((await call('experiences')).data, [{
     id, title: draft.title, display_name: draft.display_name, excerpt: revision.body, photos: [], place_name: null, visit_history_id: null
   }]);
   assert.equal((await fetch(root + '/' + publicPath)).status, 200);
   assert.equal((await fetch(root + '/histories/' + id)).status, 404);
   assert.equal((await call('articles')).data.some(article => article.id === id), false);
   assert.equal((await call('submissions', {...linkedDraft, parent_id: id}, narrator.cookie)).status, 400);
   assert.ok((await call('admin/audit', undefined, admin.cookie)).data.some(event =>
     event.target === id && event.action === 'resubmit' && event.actor === narrator.data.user.id
   ));

   const anonymous = await call('submissions', {...draft, title: 'নামহীন স্মৃতি', display_name: ' '}, narrator.cookie);
   assert.equal(anonymous.status, 201);
   const anonymousReview = 'review/' + anonymous.data.id;
   assert.equal((await call(anonymousReview, {status: 'Approved'}, reviewer)).status, 200);
   assert.equal((await call(anonymousReview, {status: 'Published'}, publisher)).status, 200);
   assert.equal((await call('experiences/' + anonymous.data.id)).data.display_name, null);

   const rejected = await call('submissions', {...draft, title: 'অপ্রকাশিত স্মৃতি'}, narrator.cookie);
   assert.equal(rejected.status, 201);
   assert.equal((await call('review/' + rejected.data.id, {status: 'Rejected', note}, reviewer)).status, 200);
   assert.equal((await call('experiences/' + rejected.data.id)).status, 404);
 });
 await t.test('visit photos are re-encoded, private through approval, and removed on withdrawal', async () => {
   const photoMember = await call('register', {email:'photo@example.test',password:'test-photo-password-123'});
   assert.equal(photoMember.status, 200);
   const photo = await sharp({create:{width: 48,height: 48,channels: 3,background:'#21493e'}})
     .withMetadata({exif:{IFD0:{Artist:'Private camera owner'}}}).jpeg().toBuffer();
   const input = {
     kind:'experience', title:'পাথরের দেয়াল দেখে যা শিখলাম', body:'ঘুরে দেখার অভিজ্ঞতা।',
     visit_history_id: written.data.id, place_name:'বাগেরহাট', consent:true, photo_consent:true,
     photos:[{data:photo.toString('base64'),caption:'পূর্ব দিকের প্রবেশপথ'}]
   };
   assert.equal((await call('submissions', {...input, photo_consent:false}, photoMember.cookie)).status, 400);
   const invalid = {data:Buffer.from('this is not a photo').toString('base64'), caption:'পরীক্ষার ছবি'};
   assert.equal((await call('submissions', {...input, photos:[invalid]}, photoMember.cookie)).status, 400);
   const submission = await call('submissions', input, photoMember.cookie);
   assert.equal(submission.status, 201);
   const id = submission.data.id;
   const photoUrl = root + '/visit-photos/' + id + '/1';
   const sharePath = '/share/experiences/' + id + '.jpg';
   assert.equal((await fetch(photoUrl)).status, 404);
   assert.equal((await fetch(root + sharePath, {headers:{Cookie:reviewer}})).status, 404);
   assert.equal((await fetch(photoUrl, {headers:{Cookie:writer}})).status, 404);
   const preview = await fetch(photoUrl, {headers:{Cookie:reviewer}});
   assert.equal(preview.status, 200);
   assert.equal(preview.headers.get('cache-control'), 'private, no-store');
   const metadata = await sharp(Buffer.from(await preview.arrayBuffer())).metadata();
   assert.equal(metadata.format, 'webp');
   assert.equal(metadata.exif, undefined);
   await call('review/' + id, {status:'Revision required',note:'বিবরণ স্পষ্ট করুন।'}, reviewer);
   const {photos, ...revision} = input;
   assert.equal((await call('submissions/' + id + '/resubmit', {...revision, keep_photos:true}, photoMember.cookie)).status, 200);
   assert.equal((await call('review/' + id, {status:'Approved'}, reviewer)).status, 200);
   assert.equal((await fetch(photoUrl)).status, 404);
   assert.equal((await call('review/' + id, {status:'Published'}, publisher)).status, 200);
   assert.equal((await fetch(photoUrl)).status, 200);
   const sharePhoto = await fetch(root + sharePath);
   assert.equal(sharePhoto.status, 200);
   assert.equal(sharePhoto.headers.get('cache-control'), 'private, no-store');
   assert.ok((await sitemap()).includes('<loc>' + seoOrigin + '/experiences/' + id + '</loc>'));
   const publicVisits = (await call('experiences?history=' + written.data.id)).data;
   assert.deepEqual(publicVisits[0].photos, [{url:'/visit-photos/' + id + '/1',caption:photos[0].caption}]);
   assert.equal(publicVisits[0].place_name, input.place_name);
   assert.equal((await call('experiences/' + id + '/withdraw', {}, writer)).status, 404);
   assert.equal((await call('experiences/' + id + '/withdraw', {}, photoMember.cookie)).status, 200);
   assert.equal((await fetch(photoUrl)).status, 404);
   assert.equal((await fetch(photoUrl, {headers:{Cookie:reviewer}})).status, 404);
   assert.equal((await fetch(root + sharePath)).status, 404);
   assert.equal((await sitemap()).includes('<loc>' + seoOrigin + '/experiences/' + id + '</loc>'), false);
   assert.deepEqual((await call('experiences?history=' + written.data.id)).data, []);
 });
 assert.equal((await call('logout',{},writer)).status,200);assert.equal((await call('me',undefined,writer)).data.user,null);
 }finally{p.kill();await new Promise(ok=>p.once('exit',ok));rmSync(dir,{recursive:true,force:true})}
});

test('invite-only registration, administrator MFA, origin checks and password rotation', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mv-secure-'));
  const secret = generateSecret();
  const admin = {email:'admin@example.test',password:'test-admin-password-123'};
  const child = spawn(process.execPath, ['server.mjs'], {env:{...process.env,
    DATA_DIR:dir,PORT:'0',INVITE_ONLY:'1',PUBLIC_SIGNUP:'1',ADMIN_EMAIL:admin.email,ADMIN_PASSWORD:admin.password,ADMIN_TOTP_SECRET:secret
  },stdio:['ignore','pipe','inherit']});
  try {
    const port = await new Promise((resolve,reject) => {
      child.stdout.on('data', chunk => {
        const listening = String(chunk).match(/listening on (\d+)/);
        if (listening) resolve(listening[1]);
      });
      child.once('exit', () => reject(new Error('Server exited')));
    });
    const root = 'http://127.0.0.1:' + port;
    const call = async (path, payload, cookie, origin = root) => {
      const response = await fetch(root + '/api/' + path, {
        method:payload ? 'POST' : 'GET',
        headers:{...(payload ? {'Content-Type':'application/json',Origin:origin} : {}), ...(cookie ? {Cookie:cookie} : {})},
        body:payload ? JSON.stringify(payload) : undefined
      });
      return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')};
    };
    const index = await fetch(root);
    assert.match(index.headers.get('content-security-policy'), /script-src 'self';/);
    assert.equal((await call('login', admin, undefined, 'https://external.example')).status, 403);
    assert.equal((await call('login', admin)).data.code, 'otp_required');
    const otp = generateSync({secret});
    const login = await call('login', {...admin,otp});
    assert.equal(login.status, 200);
    assert.match(login.cookie, /HttpOnly; SameSite=Strict; Max-Age=1800/);
    const adminCookie = login.cookie.split(';')[0];
    assert.equal((await call('login', {...admin,otp})).status, 401);
    const contributor = {email:'visitor@example.test',password:'test-visitor-password-123'};
    assert.equal((await call('register', contributor)).status, 403);
    assert.equal((await call('admin/invites', {email:contributor.email,password:'incorrect-password'}, adminCookie)).status, 401);
    const issued = await call('admin/invites', {email:contributor.email,password:admin.password}, adminCookie);
    assert.equal(issued.status, 201);
    const invite = issued.data.path.split('=')[1];
    assert.equal((await call('register', {...contributor, email:'other@example.test',invite})).status, 403);
    const registered = await call('register', {...contributor,invite,role:'admin'});
    assert.equal(registered.status, 200);
    assert.equal(registered.data.user.role, 'member');
    const memberCookie = registered.cookie.split(';')[0];
    assert.equal((await call('register', {...contributor,invite})).status, 403);
    assert.equal((await call('admin/users', undefined, memberCookie)).status, 403);
    const password = 'replacement-visitor-password';
    assert.equal((await call('password', {password:contributor.password,newPassword:password}, memberCookie)).status, 200);
    assert.equal((await call('me', undefined, memberCookie)).data.user, null);
    assert.equal((await call('login', contributor)).status, 401);
    assert.equal((await call('login', {...contributor,password})).status, 200);
    const visitor = {username:'public-traveller',password:'public-visitor-password-123',communityConsent:true,role:'admin'};
    assert.equal((await call('join', {...visitor,communityConsent:false})).status,400);
    assert.equal((await call('join', {...visitor,username:'admin-42'})).status,400);
    const signup = await call('join', visitor);
    assert.equal(signup.status,201);
    assert.equal(signup.data.user.role,'member');
    assert.equal(signup.data.user.username,visitor.username);
    assert.equal(signup.data.user.email,null);
    assert.match(signup.data.recoveryCode,/^[A-Za-z0-9_-]{32}$/);
    const signupSession = signup.cookie.split(';')[0];
    assert.equal((await call('me',undefined,signupSession)).data.recoveryCode,undefined);
    assert.equal((await call('join', {...visitor,username:visitor.username.toUpperCase()})).status,409);
    assert.equal((await call('admin/users',undefined,signupSession)).status,403);
    assert.equal((await call('submissions',{kind:'history',title:'New draft'},signupSession)).status,403);
    const visit = await call('submissions',{kind:'experience',title:'Public visitor draft',body:'A private travel draft.',consent:true},signupSession);
    assert.equal(visit.status,201);
    assert.equal((await call('experiences/' + visit.data.id)).status,404);
    assert.equal((await call('review/' + visit.data.id,{status:'Published'},signupSession)).status,403);

    const recovery = {username:visitor.username,code:signup.data.recoveryCode,newPassword:'public-visitor-password-456'};
    const redeemed = await call('recover',recovery);
    assert.equal(redeemed.status,200);
    assert.notEqual(redeemed.data.recoveryCode,recovery.code);
    assert.equal((await call('recover',recovery)).status,401);
    assert.equal((await call('me',undefined,signupSession)).data.user,null);
    assert.equal((await call('login', {username:visitor.username,password:visitor.password})).status,401);
    assert.equal((await call('login', {username:visitor.username,password:recovery.newPassword})).status,200);

  } finally {
    const stopped = new Promise(ok => child.once('exit', ok));
    child.kill();
    await stopped;
    rmSync(dir, {recursive:true,force:true});
  }
});
