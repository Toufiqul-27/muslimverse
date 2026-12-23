import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('registration, permissions, contribution, audio, publishing and audit',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'mv-'));const p=spawn(process.execPath,['server.mjs'],{env:{...process.env,DATA_DIR:dir,PORT:'0',ADMIN_EMAIL:'admin@example.test',ADMIN_PASSWORD:'test-admin-password-123'},stdio:['ignore','pipe','pipe']});
 try{const port=await new Promise((ok,bad)=>{let timer=setTimeout(()=>bad(Error('startup timed out')),5000);p.stdout.on('data',d=>{let m=String(d).match(/listening on (\d+)/);if(m){clearTimeout(timer);ok(m[1])}});p.once('exit',()=>{clearTimeout(timer);bad(Error('server exited'))})});let root='http://127.0.0.1:'+port;
 const call=async(path,body,cookie)=>{let r=await fetch(root+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}};
 assert.equal((await fetch(root)).status,200);assert.equal((await call('articles')).data.length,0);assert.equal((await call('admin/users')).status,401);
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
 assert.equal((await call('admin/users/' + member.data.user.id, { role: 'writer' }, admin.cookie)).status, 200);
 assert.equal((await call('admin/users/' + reviewerAccount.data.user.id, { role: 'reviewer' }, admin.cookie)).status, 200);
 assert.equal((await call('admin/users/' + publisherAccount.data.user.id, { role: 'publisher' }, admin.cookie)).status, 200);
 const reviewer = reviewerAccount.cookie;
 const publisher = publisherAccount.cookie;

 const written=await call('submissions',{...draft,trans:'',audio:''},member.cookie);assert.equal(written.status,201);
 assert.equal((await call('submissions',{...draft,body:'',audio:'',trans:''},member.cookie)).status,400);
 assert.equal((await call('submissions',{...draft,body:'',trans:''},member.cookie)).status,400);

 const linkedDraft = { ...draft, title: 'Linked narration', body: '', parent_id: written.data.id };
 assert.equal((await call('submissions', linkedDraft, narrator.cookie)).status, 400);
 assert.equal((await call('review/' + written.data.id, { status: 'Approved' }, publisher)).status, 403);
 assert.equal((await call('review/' + written.data.id, { status: 'Approved' }, reviewer)).status, 200);
 assert.equal((await call('articles')).data.some(article => article.id === written.data.id), false);
 assert.equal((await call('review/' + written.data.id, { status: 'Published' }, reviewer)).status, 403);
 assert.equal((await call('review/' + written.data.id, { status: 'Published' }, publisher)).status, 200);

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
 assert.equal((await call('logout',{},member.cookie)).status,200);assert.equal((await call('me',undefined,member.cookie)).data.user,null);
 }finally{p.kill();await new Promise(ok=>p.once('exit',ok));rmSync(dir,{recursive:true,force:true})}
});
