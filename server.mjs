import http from 'node:http';
import {openDatabase} from './database.mjs';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const dir=resolve(process.env.DATA_DIR||'storage');
const writtenOnly=process.env.WRITTEN_ONLY==='1'||process.env.NODE_ENV==='production';
const db=await openDatabase();
const hash=p=>{let salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')};
const verify=(p,h)=>{let [salt,key]=h.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(p,salt,64))};
const digest=t=>createHash('sha256').update(t).digest('hex');
const audit=async(u,a,t)=>(await db.prepare('INSERT INTO audit(actor,action,target) VALUES(?,?,?)').run(u,a,t));
if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){if(process.env.ADMIN_PASSWORD.length<12)throw Error('ADMIN_PASSWORD must contain at least 12 characters');(await db.prepare("INSERT OR IGNORE INTO users(email,hash,role) VALUES(?,?,'admin')").run(process.env.ADMIN_EMAIL.toLowerCase(),hash(process.env.ADMIN_PASSWORD)))}
const json=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data))};
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const body=async req=>{let chunks=[],n=0;for await(const c of req){n+=c.length;if(n>15_000_000)fail(413,'Request too large');chunks.push(c)}try{return JSON.parse(Buffer.concat(chunks).toString())}catch{fail(400,'Invalid JSON')}};
const field=(v,n,max=20000)=>{if(typeof v!=='string'||!v.trim()||v.length>max)fail(400,'Invalid '+n);return v.trim()};
const user=async req=>{let token=(req.headers.cookie||'').match(/(?:^|; )mv_session=([a-f0-9]{64})(?:;|$)/)?.[1];return token?(await db.prepare('SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND expires>?').get(digest(token),Date.now())):null};
const requireRole=(u,roles)=>{if(!u)fail(401,'Sign in required');if(!roles.includes(u.role))fail(403,'Permission denied')};
const secure=(process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production')?'; Secure':'';const cookie=t=>`mv_session=${t}; Path=/; HttpOnly; SameSite=Strict${secure}`;
const attempts=new Map();
const publicCols='id,title,body,ref,url,trans,audio,cat,created,parent_id';
const server=http.createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname,method=req.method,u=await user(req);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
if(path.startsWith('/api/')&&method!=='GET'&&req.headers['sec-fetch-site']==='cross-site')fail(403,'Cross-site request blocked');
if(path==='/api/health'&&method==='GET'){await db.prepare('SELECT 1').get();return json(res,200,{ok:true})}
if(path==='/api/config'&&method==='GET')return json(res,200,{writtenOnly});
if(path==='/api/me'&&method==='GET')return json(res,200,{user:u||null});
if(['/api/register','/api/login'].includes(path)&&method==='POST'){const ip=req.socket.remoteAddress;for(const [key,val] of attempts)if(val.until<Date.now())attempts.delete(key);let a=attempts.get(ip)||{count:0,until:Date.now()+60000};if(a.until<Date.now())a={count:0,until:Date.now()+60000};a.count++;attempts.set(ip,a);if(a.count>15)fail(429,'Try again later');let b=await body(req),email=field(b.email,'email',254).toLowerCase(),password=field(b.password,'password',128);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12)fail(400,'Valid email and 12-character password required');if(path.endsWith('register')){if(process.env.INVITE_ONLY==='1')fail(403,'Public registration is temporarily closed');if((await db.prepare('SELECT id FROM users WHERE email=?').get(email)))fail(409,'Account already exists');(await db.prepare('INSERT INTO users(email,hash) VALUES(?,?)').run(email,hash(password)))}const account=(await db.prepare('SELECT * FROM users WHERE email=?').get(email));if(!account||!verify(password,account.hash))fail(401,'Invalid credentials');let t=randomBytes(32).toString('hex');(await db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(t),account.id,Date.now()+86400000*7));return json(res,200,{user:{id:account.id,email,role:account.role}},{'Set-Cookie':cookie(t)+'; Max-Age=604800'})}
if(path==='/api/logout'&&method==='POST'){const t=(req.headers.cookie||'').match(/mv_session=([a-f0-9]{64})/)?.[1];if(t)(await db.prepare('DELETE FROM sessions WHERE token=?').run(digest(t)));return json(res,200,{ok:true},{'Set-Cookie':cookie('')+'; Max-Age=0'})}
if(path==='/api/articles'&&method==='GET')return json(res,200,(await db.prepare(`SELECT ${publicCols} FROM articles WHERE status='Published' ORDER BY id`).all()));
if(path==='/api/tasks'&&method==='GET')return json(res,200,(await db.prepare('SELECT id,title,assignee IS NOT NULL AS claimed,assignee=? AS mine FROM tasks').all(u?.id||0)));
if(/^\/api\/tasks\/\d+$/.test(path)&&method==='POST'){requireRole(u,['member','writer','moderator','reviewer','publisher','admin']);let id=Number(path.split('/').pop());let t=(await db.prepare('SELECT * FROM tasks WHERE id=?').get(id));if(!t)fail(404,'Task not found');if(t.assignee&&t.assignee!==u.id)fail(409,'Already claimed');(await db.prepare('UPDATE tasks SET assignee=? WHERE id=?').run(t.assignee?null:u.id,id));return json(res,200,{ok:true})}
if(path==='/api/submissions'&&method==='GET'){requireRole(u,['member','writer','moderator','reviewer','publisher','admin']);return json(res,200,['member','writer'].includes(u.role)?(await db.prepare('SELECT * FROM articles WHERE author=?').all(u.id)):(await db.prepare('SELECT * FROM articles ORDER BY id DESC').all()))}
if(path==='/api/submissions'&&method==='POST'){requireRole(u,['member','writer','moderator','reviewer','publisher','admin']);let b=await body(req);if(writtenOnly&&(b.audio||b.trans||b.parent_id))fail(400,'Audio submissions are temporarily disabled');let title=field(b.title,'title',200),text=b.body?field(b.body,'article'):'',ref=field(b.ref,'reference',2000),trans=b.trans?field(b.trans,'transcript'):'',cat=field(b.cat||'Community','category',80),url=field(b.url,'source URL',2000);let parsed;try{parsed=new URL(url)}catch{fail(400,'Invalid reference URL')}if(!['http:','https:'].includes(parsed.protocol))fail(400,'Source URL must be HTTP(S)');let parent=null;if(b.parent_id!=null){if(!Number.isSafeInteger(b.parent_id)||!(await db.prepare("SELECT id FROM articles WHERE id=? AND status='Published' AND body<>'' AND parent_id IS NULL").get(b.parent_id)))fail(400,'Select a published written history');parent=b.parent_id;if(text||!b.audio)fail(400,'Linked narration must be audio-only')}if(!text&&!b.audio)fail(400,'Article or audio required');if(b.audio&&!trans)fail(400,'Audio transcript required');if(!b.audio&&trans)fail(400,'Transcript requires audio');let file='';if(b.audio){let raw=field(b.audio,'audio',14_000_000);if(!/^[A-Za-z0-9+/]+={0,2}$/.test(raw))fail(400,'Invalid audio data');let audio=Buffer.from(raw,'base64');if(audio.length>10_000_000||audio.length<4||!(audio.subarray(0,3).toString()==='ID3'||(audio[0]===255&&(audio[1]&224)===224)))fail(400,'MP3 audio required (max 10 MB)');file=randomBytes(24).toString('hex')+'.mp3';writeFileSync(resolve(dir,file),audio)}let r=(await db.prepare('INSERT INTO articles(author,title,body,ref,url,trans,audio,cat,parent_id) VALUES(?,?,?,?,?,?,?,?,?)').run(u.id,title,text,ref,url,trans,file,cat,parent));await audit(u.id,'submit',Number(r.lastInsertRowid));return json(res,201,{id:Number(r.lastInsertRowid)})}
if(/^\/api\/review\/\d+$/.test(path)&&method==='POST'){
  requireRole(u,['reviewer','publisher','admin']);
  const id = Number(path.split('/').pop());
  const { status } = await body(req);
  const article = await db.prepare('SELECT * FROM articles WHERE id=?').get(id);
  if (!article) fail(404, 'Submission not found');
  if (article.author === u.id) fail(403, 'Cannot review own work');

  let reviewer = article.reviewer;
  if (status === 'Published') {
    requireRole(u, ['publisher', 'admin']);
    if (article.status !== 'Approved') fail(409, 'Approval required');
  } else {
    requireRole(u, ['reviewer', 'admin']);
    if (article.status !== 'Under review' || !['Approved', 'Rejected', 'Revision required'].includes(status)) {
      fail(409, 'Invalid transition');
    }
    reviewer = u.id;
  }

  const result = await db.prepare('UPDATE articles SET status=?,reviewer=? WHERE id=? AND status=?')
    .run(status, reviewer, id, article.status);
  if (!result.changes) fail(409, 'Submission status changed');
  await audit(u.id, status, id);
  return json(res, 200, {ok:true});
}
if(path==='/api/admin/users'&&method==='GET'){requireRole(u,['admin']);return json(res,200,(await db.prepare('SELECT id,email,role FROM users').all()))}
if(/^\/api\/admin\/users\/\d+$/.test(path)&&method==='POST'){requireRole(u,['admin']);let id=Number(path.split('/').pop()),b=await body(req);if(id===u.id||!['member','writer','moderator','reviewer','publisher'].includes(b.role))fail(400,'Invalid role change');(await db.prepare("UPDATE users SET role=? WHERE id=? AND role!='admin'").run(b.role,id));await audit(u.id,'role:'+b.role,id);return json(res,200,{ok:true})}
if(path==='/api/admin/audit'&&method==='GET'){requireRole(u,['admin']);return json(res,200,(await db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 100').all()))}
if(/^\/media\/[a-f0-9]{48}\.mp3$/.test(path)&&method==='GET'){if(writtenOnly)fail(404,'Not found');let file=path.split('/').pop(),a=(await db.prepare('SELECT author,status FROM articles WHERE audio=?').get(file));if(!a||!(a.status==='Published'||u&&(u.id===a.author||['reviewer','publisher','admin'].includes(u.role))))fail(404,'Not found');res.writeHead(200,{'Content-Type':'audio/mpeg'});return res.end(readFileSync(resolve(dir,file)))}
if(path.startsWith('/api/'))fail(404,'Not found');if(method!=='GET')fail(405,'Method not allowed');let name=path==='/'?'index.html':path.slice(1);if(!/^(index\.html|audio[0-3]\.mp3)$/.test(name))fail(404,'Not found');let file=resolve('public',name);if(!existsSync(file))fail(404,'Not found');res.writeHead(200,{'Content-Type':extname(file)==='.mp3'?'audio/mpeg':'text/html; charset=utf-8'});res.end(readFileSync(file));
}catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Internal error'});else res.end();if(!e.status)console.error(e)}});
server.listen(Number(process.env.PORT||3000),process.env.HOST||(process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1'),()=>console.log('Muslimverse listening on '+server.address().port));
