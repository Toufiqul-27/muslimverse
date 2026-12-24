import http from 'node:http';
import {openDatabase} from './database.mjs';
import {randomBytes} from 'node:crypto';
import {clientAddress, cookie, digest, fail, hashPassword, identify, issueSession,
  mfaEnabled, requireAdminOTP, requireSameOrigin, securityHeaders, sessionToken, throttle, verifyPassword} from './security.mjs';
import {describePhotos, prepareVisitPhotos} from './photos.mjs';
import {curateHistories, seedWorldHistories} from './history-content.mjs';
import {isSitePage, pagePath, renderPublicPage, robots, siteOrigin, sitemap} from './site-seo.mjs';
import {editorialCard, experienceCard} from './share-images.mjs';
import {bagerhatGuide} from './bagerhat-guide.mjs';
import {isMemberLogin, join, limitPublicSubmission, loginLabel, memberLogin, publicSignup, recoverMember} from './accounts.mjs';
import {authenticationOptions, recoverAdminFactor, registerPasskey, registrationOptions, requireAdminFactor, verifyPasskey} from './passkeys.mjs';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const dir=resolve(process.env.DATA_DIR||'storage');
const canonicalHost = new URL(siteOrigin).host;
const writtenOnly=process.env.WRITTEN_ONLY==='1'||process.env.NODE_ENV==='production';
const registrationOpen = process.env.INVITE_ONLY !== '1' && process.env.NODE_ENV !== 'production';
const browserPasskeys = new URL('./node_modules/@simplewebauthn/browser/dist/bundle/index.umd.min.js', import.meta.url);
const db=await openDatabase();
if (process.env.NODE_ENV === 'production' || process.env.EDITORIAL_STARTER === '1') await seedWorldHistories(db);
const audit = (userId, action, target) => db.prepare('INSERT INTO audit(actor,action,target) VALUES(?,?,?)').run(userId, action, target);
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
if (adminEmail && process.env.ADMIN_PASSWORD) {
  const existing = await db.prepare('SELECT id FROM users WHERE email=?').get(adminEmail);
  if (!existing) {
    if (process.env.ADMIN_PASSWORD.length < 12) throw Error('ADMIN_PASSWORD must contain at least 12 characters');
    await db.prepare("INSERT OR IGNORE INTO users(email,hash,role) VALUES(?,?,'admin')")
      .run(adminEmail, await hashPassword(process.env.ADMIN_PASSWORD));
  }
}
const json=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data))};
const body = async (req, limit = 100_000) => {
  if ((req.headers['content-type'] || '').split(';')[0].trim() !== 'application/json') fail(415, 'Send an application/json request');
  if (Number(req.headers['content-length']) > limit) fail(413, 'Request too large');
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    size += chunk.length;
    if (size > limit) fail(413, 'Request too large');
    chunks.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString());
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {}
  fail(400, 'Invalid JSON object');
};
const field=(v,n,max=20000)=>{if(typeof v!=='string'||!v.trim()||v.length>max)fail(400,'Invalid '+n);return v.trim()};
const requireRole=(u,roles)=>{if(!u)fail(401,'Sign in required');if(!roles.includes(u.role))fail(403,'Permission denied')};
const hasAdminPermission = user => user?.role === 'admin' && (!requireAdminFactor || user.adminSecure);
function requireSecureAdmin(user) {
  if (user?.role === 'admin' && !hasAdminPermission(user)) fail(403, 'Set up admin two-factor authentication in Account', 'admin_mfa_setup');
}
function publicUser(user) {
  if (!user) return null;
  return {id:user.id, role:user.role, ...loginLabel(user),
    ...(user.role === 'admin' ? {adminSecure:Boolean(user.adminSecure),adminMfaEnrolled:Boolean(user.adminMfaEnrolled),adminUsesOTP:mfaEnabled} : {})};
}
const validId = id => Number.isInteger(id) && id > 0 && id <= 2_147_483_647;
const emailOf = value => {
  const email = field(value, 'email', 254).toLowerCase();
  if (isMemberLogin(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Enter a valid email');
  return email;
};
const passwordOf = value => {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128) fail(400, 'Use a password with 12 to 128 characters');
  return value;
};
const changePassword = async (user, data, address) => {
  throttle('password:user:' + user.id, 5, 600_000);
  throttle('password:ip:' + address, 20, 600_000);
  const account = await db.prepare('SELECT hash FROM users WHERE id=?').get(user.id);
  const current = passwordOf(data.password);
  const replacement = passwordOf(data.newPassword);
  if (replacement === current) fail(400, 'Choose a different password');
  if (!account || !await verifyPassword(current, account.hash)) fail(401, 'Invalid credentials');
  const result = await db.prepare('UPDATE users SET hash=? WHERE id=? AND hash=?')
    .run(await hashPassword(replacement), user.id, account.hash);
  if (!result.changes) fail(409, 'Password changed. Sign in again.');
  await db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);
  await audit(user.id, 'change_password', user.id);
};
const publicCols='id,title,body,ref,url,trans,audio,cat,created,parent_id';
const contributorRoles = ['member', 'writer', 'moderator', 'reviewer', 'publisher', 'admin'];
const publishedHistory = "kind='history' AND status='Published'";
const publishedExperience = "kind='experience' AND status='Published' AND consent_at IS NOT NULL";
const searchableHistory = `${publishedHistory} AND parent_id IS NULL AND body<>''`;
const submissionCols = `${publicCols},author,status,kind,display_name,consent_at,review_note,reviewer,visit_history_id,place_name,photo_captions`;
const publicExperienceCols = 'id,title,display_name,visit_history_id,place_name,photo_captions';
const canViewPrivatePhoto = (user, post) => user && (user.id === post.author || (['moderator','reviewer','publisher'].includes(user.role) || hasAdminPermission(user)));

function presentExperience(row) {
  const {photo_captions, ...experience} = row;
  return {...experience, photos: describePhotos(row.id, photo_captions)};
}

async function checkAdminPassword(user, password) {
  throttle('admin:confirm:' + user.id, 8, 600_000);
  const account = await db.prepare('SELECT hash FROM users WHERE id=?').get(user.id);
  if (!account || !await verifyPassword(passwordOf(password), account.hash)) fail(401, 'Invalid credentials');
}
const assetTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg'
};

async function experienceFields(input, draft) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail(400, 'Invalid experience');
  if (input.consent !== true) fail(400, 'Please give permission to publish your experience');
  if (input.audio || input.trans || input.parent_id != null) fail(400, 'Experiences are written contributions');
  const title = field(input.title, 'title', 200);
  const text = field(input.body, 'experience');
  const name = typeof input.display_name === 'string' ? input.display_name.trim() : input.display_name;
  const displayName = name == null || name === '' ? null : field(name, 'display name', 80);
  const historyId = input.visit_history_id ?? null;
  if (historyId !== null && (!validId(historyId) || !await db.prepare(
    `SELECT id FROM articles WHERE id=? AND ${publishedHistory} AND parent_id IS NULL AND body<>''`
  ).get(historyId))) fail(400, 'Select a published history');
  const place = typeof input.place_name === 'string' ? input.place_name.trim() : input.place_name;
  const placeName = place == null || place === '' ? null : field(place, 'place name', 100);
  if (input.keep_photos === true && (!draft || input.photos !== undefined)) fail(400, 'Choose whether to keep or replace photos');
  const {captions, images} = input.keep_photos === true
    ? {captions: draft.photo_captions, images: draft.photo_data}
    : await prepareVisitPhotos(input.photos ?? [], input.photo_consent, field);
  return {title, text, displayName, historyId, placeName, captions, images, consentAt: new Date().toISOString()};
}

const publicHistoryIndex = db.prepare(`SELECT id,title FROM articles WHERE ${searchableHistory} ORDER BY id`);
const publicExperienceIndex = db.prepare(`SELECT id,title FROM articles WHERE ${publishedExperience} ORDER BY id DESC`);

async function getPublicHistory(id) {
  if (!validId(id)) fail(404, 'History not found');
  const row = await db.prepare(`SELECT ${publicCols},editorial_key FROM articles WHERE id=? AND ${publishedHistory}`).get(id);
  if (!row) fail(404, 'History not found');
  return curateHistories([row])[0];
}

function sendPublic(res, content, mime, cache = 'no-cache') {
  res.writeHead(200, {'Content-Type':mime, 'Cache-Control':cache});
  res.end(content);
}

function sendPage(res, path, options) {
  sendPublic(res, renderPublicPage(path, options), 'text/html; charset=utf-8');
}

function getPublicExperience(id) {
  if (!validId(id)) fail(404, 'Experience not found');
  return db.prepare(
    `SELECT ${publicExperienceCols},body,created FROM articles WHERE id=? AND ${publishedExperience}`
  ).get(id);
}

const server=http.createServer(async (req, res) => {
try {
const url = new URL(req.url, 'http://localhost');
const path = url.pathname;
const method = req.method;
securityHeaders(res);
const read = method === 'GET' || method === 'HEAD';
if (!read && path.startsWith('/api/')) requireSameOrigin(req);
const u = await identify(db, req);
if(path==='/api/health'&&method==='GET'){await db.prepare('SELECT 1').get();return json(res,200,{ok:true})}
if(path==='/api/config'&&method==='GET')return json(res,200,{writtenOnly,registrationOpen,publicSignup,requireAdminFactor,travelPhotos:true});
if(path==='/api/me'&&method==='GET')return json(res,200,{user:publicUser(u)});
if (path === '/api/join' && method === 'POST') {
  const input = await body(req, 2048);
  if (input.communityConsent !== true) fail(400, 'Accept the community rules to continue');
  const {account, recoveryCode} = await join(db, clientAddress(req), input.username, passwordOf(input.password));
  const newCookie = await issueSession(db, account, sessionToken(req));
  return json(res, 201, {user:publicUser(account),recoveryCode}, {'Set-Cookie':newCookie});
}
if (path === '/api/recover' && method === 'POST') {
  const {username, code, newPassword} = await body(req, 2048);
  const recoveryCode = await recoverMember(db, clientAddress(req), username, code, passwordOf(newPassword));
  return json(res, 200, {recoveryCode}, {'Set-Cookie':cookie('', 0)});
}
if (['/api/login', '/api/register'].includes(path) && method === 'POST') {
  throttle('auth:ip:' + clientAddress(req), 25);
  const input = await body(req, 24_000);
  const email = path === '/api/login' && input.username != null ? memberLogin(input.username) : emailOf(input.email);
  const password = passwordOf(input.password);
  throttle('auth:email:' + email, 12, 600_000);
  if (path === '/api/register') {
    const invite = typeof input.invite === 'string' && /^[a-f0-9]{64}$/.test(input.invite) ? digest(input.invite) : null;
    if (!registrationOpen) {
      const active = invite && await db.prepare('SELECT email FROM contributor_invites WHERE token_hash=? AND expires>?')
        .get(invite, Date.now());
      if (!active || active.email !== email) fail(403, 'A valid invitation for this email is required');
    }
    const created = await db.prepare("INSERT INTO users(email,hash) VALUES(?,?) ON CONFLICT(email) DO NOTHING")
      .run(email, await hashPassword(password));
    if (!created.changes) fail(409, 'Unable to register. Try signing in.');
    if (invite) await db.prepare('DELETE FROM contributor_invites WHERE token_hash=? AND email=?').run(invite, email);
  }
  const account = await db.prepare('SELECT id,email,role,hash,passkey_id,passkey_key,passkey_counter FROM users WHERE email=?').get(email);
  if (!await verifyPassword(password, account?.hash) || !account) fail(401, 'Invalid credentials');
  if (account.role === 'admin') {
    if (mfaEnabled) {
      if (email !== adminEmail) fail(403, 'Administrator verification is unavailable for this account');
      await requireAdminOTP(db, account, input.otp);
      account.adminSecure = true;
    } else if (account.passkey_id) {
      if (input.adminRecovery) {
        await recoverAdminFactor(db, account, input.adminRecovery);
        await audit(account.id, 'admin_recover_factor', account.id);
      } else if (input.passkey) await verifyPasskey(db, req, account, input.passkey);
      else return json(res, 200, {passkeyOptions:await authenticationOptions(db, req, account)});
      account.adminSecure = true;
    }
    account.adminMfaEnrolled = mfaEnabled || Boolean(account.passkey_id);
    await audit(account.id, account.adminSecure ? 'admin_sign_in' : 'admin_password_sign_in', account.id);
  }
  const newCookie = await issueSession(db, account, sessionToken(req), account.adminSecure);
  return json(res, 200, {user:publicUser(account)}, {'Set-Cookie':newCookie});
}
if (path === '/api/passkeys/options' && method === 'POST') {
  requireRole(u, ['admin']);
  const input = await body(req, 2048);
  await checkAdminPassword(u, input.password);
  return json(res, 200, await registrationOptions(db, req, u, sessionToken(req)));
}
if (path === '/api/passkeys/register' && method === 'POST') {
  requireRole(u, ['admin']);
  throttle('passkey:register:' + u.id, 6, 600_000);
  const {response} = await body(req, 24_000);
  const {account,recoveryCode} = await registerPasskey(db, req, u, sessionToken(req), response);
  const session = await issueSession(db, account, null, true);
  await audit(account.id, 'admin_passkey_registered', account.id);
  return json(res, 201, {user:publicUser({...account,adminSecure:true,adminMfaEnrolled:true}),recoveryCode}, {'Set-Cookie':session});
}
if (path.startsWith('/api/admin/')) {
  requireRole(u, ['admin']);
  requireSecureAdmin(u);
}
if (path === '/api/logout' && method === 'POST') {
  const token = sessionToken(req);
  if (token) await db.prepare('DELETE FROM sessions WHERE token=?').run(digest(token));
  return json(res, 200, {ok:true}, {'Set-Cookie': cookie('', 0)});
}
if (path === '/api/password' && method === 'POST') {
  requireRole(u, contributorRoles);
  await changePassword(u, await body(req, 2048), clientAddress(req));
  return json(res, 200, {ok:true}, {'Set-Cookie': cookie('', 0)});
}
if (path === '/api/articles' && method === 'GET') {
  const articles = await db.prepare(`SELECT ${publicCols},editorial_key FROM articles WHERE ${publishedHistory} ORDER BY id`).all();
  return json(res, 200, curateHistories(articles));
}
if (path === '/api/experiences' && method === 'GET') {
  const filter = url.searchParams.get('history');
  const id = Number(filter);
  if (filter !== null && !validId(id)) fail(400, 'Invalid history');
  const select = `SELECT ${publicExperienceCols},SUBSTR(body,1,180) AS excerpt FROM articles WHERE ${publishedExperience}`;
  const order = ' ORDER BY id DESC LIMIT 60';
  const experiences = filter === null
    ? await db.prepare(select + order).all()
    : await db.prepare(select + ' AND visit_history_id=?' + order).all(id);
  return json(res, 200, experiences.map(presentExperience));
}
const photoRoute = method === 'GET' && path.match(/^\/visit-photos\/(\d+)\/([1-3])$/);
if (photoRoute) {
  const id = Number(photoRoute[1]);
  if (!validId(id)) fail(404, 'Photo not found');
  const post = await db.prepare("SELECT status,consent_at,author,photo_data FROM articles WHERE kind='experience' AND id=?").get(id);
  const visible = post?.status === 'Published' && Boolean(post.consent_at);
  if (!post || (!visible && !canViewPrivatePhoto(u, post))) fail(404, 'Photo not found');
  const data = JSON.parse(post.photo_data)[Number(photoRoute[2]) - 1];
  if (!data) fail(404, 'Photo not found');
  const bytes = Buffer.from(data, 'base64');
  res.writeHead(200, {'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store', 'Content-Length': bytes.length});
  return res.end(bytes);
}
const experienceRoute = read && path.match(/^\/(api\/)?experiences\/(\d+)\/?$/);
if (experienceRoute) {
  const experience = await getPublicExperience(Number(experienceRoute[2]));
  if (!experience) fail(404, 'Experience not found');
  if (experienceRoute[1]) return json(res, 200, presentExperience(experience));
  return sendPage(res, pagePath('experiences', experience.id), {kind:'experiences', article:experience});
}
const historyRoute = read && path.match(/^\/histories\/(\d+)\/?$/);
if (historyRoute) {
  const history = await getPublicHistory(Number(historyRoute[1]));
  return sendPage(res, pagePath('histories', history.id), {kind:'histories', article:history});
}
if(path==='/api/tasks'&&method==='GET')return json(res,200,(await db.prepare('SELECT id,title,assignee IS NOT NULL AS claimed,assignee=? AS mine FROM tasks').all(u?.id||0)));
if(/^\/api\/tasks\/\d+$/.test(path)&&method==='POST'){requireRole(u,['member','writer','moderator','reviewer','publisher','admin']);let id=Number(path.split('/').pop());let t=(await db.prepare('SELECT * FROM tasks WHERE id=?').get(id));if(!t)fail(404,'Task not found');if(t.assignee&&t.assignee!==u.id)fail(409,'Already claimed');(await db.prepare('UPDATE tasks SET assignee=? WHERE id=?').run(t.assignee?null:u.id,id));return json(res,200,{ok:true})}
if (path === '/api/submissions' && method === 'GET') {
  requireRole(u, contributorRoles);
  requireSecureAdmin(u);
  const list = ['member','writer'].includes(u.role)
    ? await db.prepare(`SELECT ${submissionCols} FROM articles WHERE author=? ORDER BY id DESC`).all(u.id)
    : await db.prepare(`SELECT ${submissionCols} FROM articles ORDER BY id DESC`).all();
  return json(res, 200, list.map(presentExperience));
}
if (path === '/api/submissions' && method === 'POST') {
  requireRole(u, contributorRoles);
  throttle('submit:' + u.id, 12, 600_000);
  const b = await body(req, writtenOnly ? 6_150_000 : 15_000_000);
  await limitPublicSubmission(db, u);
  if (b.kind === 'experience') {
    const {title, text, displayName, consentAt, historyId, placeName, captions, images} = await experienceFields(b);
    const result = await db.prepare(
      `INSERT INTO articles(author,title,body,ref,url,trans,audio,cat,kind,display_name,consent_at,visit_history_id,place_name,photo_captions,photo_data)
       VALUES(?,?,?,'','','','','Personal experience','experience',?,?,?,?,?,?)`
    ).run(u.id, title, text, displayName, consentAt, historyId, placeName, captions, images);
    const id = Number(result.lastInsertRowid);
    await audit(u.id, 'submit', id);
    return json(res, 201, {id});
  }
  if (u.role === 'member' && isMemberLogin(u.email)) fail(403, 'Public members can submit travel diaries. Ask an administrator about the writer role.');
  if (b.kind !== undefined && b.kind !== 'history') fail(400, 'Invalid contribution type');
  if (writtenOnly && (b.audio || b.trans || b.parent_id)) fail(400, 'Audio submissions are temporarily disabled');
  let title=field(b.title,'title',200),text=b.body?field(b.body,'article'):'',ref=field(b.ref,'reference',2000),trans=b.trans?field(b.trans,'transcript'):'',cat=field(b.cat||'Community','category',80),url=field(b.url,'source URL',2000);let parsed;try{parsed=new URL(url)}catch{fail(400,'Invalid reference URL')}if(!['http:','https:'].includes(parsed.protocol))fail(400,'Source URL must be HTTP(S)');let parent=null;if(b.parent_id!=null){if(!Number.isSafeInteger(b.parent_id)||!(await db.prepare("SELECT id FROM articles WHERE id=? AND status='Published' AND body<>'' AND parent_id IS NULL AND kind='history'").get(b.parent_id)))fail(400,'Select a published written history');parent=b.parent_id;if(text||!b.audio)fail(400,'Linked narration must be audio-only')}if(!text&&!b.audio)fail(400,'Article or audio required');if(b.audio&&!trans)fail(400,'Audio transcript required');if(!b.audio&&trans)fail(400,'Transcript requires audio');let file='';if(b.audio){let raw=field(b.audio,'audio',14_000_000);if(!/^[A-Za-z0-9+/]+={0,2}$/.test(raw))fail(400,'Invalid audio data');let audio=Buffer.from(raw,'base64');if(audio.length>10_000_000||audio.length<4||!(audio.subarray(0,3).toString()==='ID3'||(audio[0]===255&&(audio[1]&224)===224)))fail(400,'MP3 audio required (max 10 MB)');file=randomBytes(24).toString('hex')+'.mp3';writeFileSync(resolve(dir,file),audio)}let r=(await db.prepare('INSERT INTO articles(author,title,body,ref,url,trans,audio,cat,parent_id) VALUES(?,?,?,?,?,?,?,?,?)').run(u.id,title,text,ref,url,trans,file,cat,parent));await audit(u.id,'submit',Number(r.lastInsertRowid));return json(res,201,{id:Number(r.lastInsertRowid)})}
const resubmissionRoute = method === 'POST' && path.match(/^\/api\/submissions\/(\d+)\/resubmit$/);
if (resubmissionRoute) {
  requireRole(u, contributorRoles);
  const id = Number(resubmissionRoute[1]);
  if (!validId(id)) fail(404, 'Experience not found');
  const experience = await db.prepare(
    "SELECT status,photo_captions,photo_data FROM articles WHERE id=? AND author=? AND kind='experience'"
  ).get(id, u.id);
  if (!experience) fail(404, 'Experience not found');
  if (experience.status !== 'Revision required') fail(409, 'Only experiences returned for revision can be resubmitted');
  throttle('submit:' + u.id, 12, 600_000);
  await limitPublicSubmission(db, u);
  const {title, text, displayName, consentAt, historyId, placeName, captions, images} =
    await experienceFields(await body(req, 6_150_000), experience);
  const result = await db.prepare(
    `UPDATE articles SET title=?,body=?,display_name=?,consent_at=?,visit_history_id=?,place_name=?,photo_captions=?,photo_data=?,status='Under review',reviewer=NULL,review_note=NULL
      WHERE id=? AND author=? AND kind='experience' AND status='Revision required'`
  ).run(title, text, displayName, consentAt, historyId, placeName, captions, images, id, u.id);
  if (!result.changes) fail(409, 'Submission status changed');
  await audit(u.id, 'resubmit', id);
  return json(res, 200, { id });
}
if(/^\/api\/review\/\d+$/.test(path)&&method==='POST'){
  requireRole(u,['reviewer','publisher','admin']);
  requireSecureAdmin(u);
  const id = Number(path.split('/').pop());
  if (!validId(id)) fail(404, 'Submission not found');
  const { status, note } = await body(req);
  const article = await db.prepare('SELECT author,status,kind,reviewer,review_note,consent_at FROM articles WHERE id=?').get(id);
  if (!article) fail(404, 'Submission not found');
  if (article.author === u.id) fail(403, 'Cannot review own work');

  let reviewer = article.reviewer;
  let reviewNote = article.review_note;
  if (status === 'Published') {
    requireRole(u, ['publisher', 'admin']);
    if (article.status !== 'Approved') fail(409, 'Approval required');
  } else {
    requireRole(u, ['reviewer', 'admin']);
    if (article.status !== 'Under review' || !['Approved', 'Rejected', 'Revision required'].includes(status)) {
      fail(409, 'Invalid transition');
    }
    reviewer = u.id;
    if (article.kind === 'experience') {
      reviewNote = status === 'Revision required' || (status === 'Rejected' && note)
        ? field(note, 'review feedback', 2000)
        : null;
    }
  }

  if (article.kind === 'experience' && ['Approved', 'Published'].includes(status) && !article.consent_at) {
    fail(409, 'Publication consent is required');
  }
  const result = await db.prepare('UPDATE articles SET status=?,reviewer=?,review_note=? WHERE id=? AND status=?')
    .run(status, reviewer, reviewNote, id, article.status);
  if (!result.changes) fail(409, 'Submission status changed');
  await audit(u.id, status, id);
  return json(res, 200, {ok:true});
}
const withdrawal = method === 'POST' && path.match(/^\/api\/experiences\/(\d+)\/withdraw$/);
if (withdrawal) {
  requireRole(u, contributorRoles);
  const id = Number(withdrawal[1]);
  if (!validId(id)) fail(404, 'Experience not found');
  const experience = await db.prepare("SELECT author FROM articles WHERE id=? AND kind='experience'").get(id);
  if (!experience || (u.id !== experience.author && !hasAdminPermission(u))) fail(404, 'Experience not found');
  const result = await db.prepare(
    "UPDATE articles SET status='Withdrawn',consent_at=NULL,photo_data='[]',photo_captions='[]' WHERE id=? AND kind='experience' AND status<>'Withdrawn'"
  ).run(id);
  if (result.changes) await audit(u.id, 'withdraw_experience', id);
  return json(res, 200, {ok:true});
}
if (path === '/api/admin/users' && method === 'GET') {
  requireRole(u, ['admin']);
  const users = await db.prepare('SELECT id,email,role FROM users ORDER BY id DESC LIMIT 250').all();
  return json(res, 200, users.map(publicUser));
}
const roleRoute = method === 'POST' && path.match(/^\/api\/admin\/users\/(\d+)$/);
if (roleRoute) {
  requireRole(u, ['admin']);
  const id = Number(roleRoute[1]);
  const b = await body(req, 2048);
  if (!validId(id) || id === u.id || !contributorRoles.slice(0, -1).includes(b.role)) fail(400, 'Invalid role change');
  await checkAdminPassword(u, b.password);
  const changed = await db.prepare("UPDATE users SET role=? WHERE id=? AND role!='admin' AND role<>?")
    .run(b.role, id, b.role);
  if (changed.changes) {
    await db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
    await audit(u.id, 'role:' + b.role, id);
  }
  return json(res, 200, {ok:true});
}
if (path === '/api/admin/invites' && method === 'POST') {
  requireRole(u, ['admin']);
  const input = await body(req, 2048);
  const email = emailOf(input.email);
  await checkAdminPassword(u, input.password);
  if (await db.prepare('SELECT id FROM users WHERE email=?').get(email)) fail(409, 'This email already has an account');
  const token = randomBytes(32).toString('hex');
  const now = Date.now();
  const expires = now + 48 * 60 * 60 * 1000;
  await db.prepare('DELETE FROM contributor_invites WHERE expires<?').run(now);
  await db.prepare('INSERT INTO contributor_invites(token_hash,email,expires,created_by) VALUES(?,?,?,?)')
    .run(digest(token), email, expires, u.id);
  await audit(u.id, 'create_invite', null);
  return json(res, 201, {path: '/#invite=' + token, expires});
}
if(path==='/api/admin/audit'&&method==='GET'){requireRole(u,['admin']);return json(res,200,(await db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 100').all()))}
if(/^\/media\/[a-f0-9]{48}\.mp3$/.test(path)&&method==='GET'){if(writtenOnly)fail(404,'Not found');let file=path.split('/').pop(),a=(await db.prepare('SELECT author,status FROM articles WHERE audio=?').get(file));if(!a||!(a.status==='Published'||u&&(u.id===a.author||['reviewer','publisher','admin'].includes(u.role))))fail(404,'Not found');res.writeHead(200,{'Content-Type':'audio/mpeg'});return res.end(readFileSync(resolve(dir,file)))}
if (path.startsWith('/api/')) fail(404, 'Not found');
if (!read) fail(405, 'Method not allowed');
if (path === '/robots.txt') return sendPublic(res, robots, 'text/plain; charset=utf-8', 'public, max-age=3600');
if (path === '/sitemap.xml') {
  const [histories, experiences] = await Promise.all([publicHistoryIndex.all(), publicExperienceIndex.all()]);
  return sendPublic(res, sitemap(histories, experiences), 'application/xml; charset=utf-8');
}
if (path === '/share/muslimverse.jpg') {
  return sendPublic(res, await editorialCard(), 'image/jpeg', 'public, max-age=3600');
}
if (path === bagerhatGuide.cover) {
  const card = await editorialCard({title:bagerhatGuide.heading, photo:'sixty'});
  return sendPublic(res, card, 'image/jpeg', 'public, max-age=3600');
}
const shareRoute = path.match(/^\/share\/(histories|experiences)\/(\d+)\.jpg$/);
if (shareRoute) {
  const id = Number(shareRoute[2]);
  if (!validId(id)) fail(404, 'Share image not found');
  if (shareRoute[1] === 'histories') {
    const history = await getPublicHistory(id);
    return sendPublic(res, await editorialCard(history), 'image/jpeg', 'public, max-age=3600');
  }
  const experience = await db.prepare(`SELECT title,photo_data FROM articles WHERE id=? AND ${publishedExperience}`).get(id);
  if (!experience) fail(404, 'Share image not found');
  return sendPublic(res, await experienceCard(experience), 'image/jpeg', 'private, no-store');
}
if (path === '/webauthn.js') {
  res.writeHead(200, {'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache'});
  return res.end(readFileSync(browserPasskeys));
}
const page = path === '/index.html' ? '/' : path.replace(/\/$/, '') || '/';
if (isSitePage(page)) {
  const entries = page === '/histories' || page === bagerhatGuide.path ? await publicHistoryIndex.all()
    : page === '/experiences' ? await publicExperienceIndex.all() : undefined;
  return sendPage(res, page, {entries, verifyOwnership:req.headers.host?.toLowerCase() === canonicalHost});
}
const name = path.slice(1);
if (!/^(?:site\.css|reader\.js|app\.js|audio[0-3]\.mp3|assets\/[a-z0-9-]+\.(?:webp|woff2))$/.test(name)) {
  fail(404, 'Not found');
}
const file = resolve('public', name);
if (!existsSync(file)) fail(404, 'Not found');
const cache = name.startsWith('assets/') ? 'public, max-age=86400' : 'no-cache';
res.writeHead(200, {'Content-Type': assetTypes[extname(file)], 'Cache-Control': cache});
res.end(readFileSync(file));
}catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Internal error',code:e.code});else res.end();if(!e.status)console.error('Request failed:', e.code || e.name)}});
server.requestTimeout = 20_000;
server.headersTimeout = 12_000;
server.listen(Number(process.env.PORT||3000),process.env.HOST||(process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1'),()=>console.log('Muslimverse listening on '+server.address().port));
