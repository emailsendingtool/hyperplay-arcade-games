import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import '../netlify/functions/_shim.mjs';
const blobs=new Map();let serial=0;
const fake={async getWithMetadata(k){const v=blobs.get(k);return v?{data:Uint8Array.from(v.data).buffer,etag:v.etag}:null},async set(k,data,opt={}){const v=blobs.get(k);if(opt.onlyIfNew&&v||opt.onlyIfMatch&&(!v||v.etag!==opt.onlyIfMatch))return {modified:false};const etag=String(++serial);blobs.set(k,{data:Buffer.from(data),etag});return {modified:true,etag}}};
const {useTestStore,loadDb,saveDb}=await import('../netlify/functions/_store.mjs');useTestStore(fake);
const {default:api}=await import('../netlify/functions/api.mjs');const db=require('../netlify/lib/database.cjs');
const initial=await loadDb();await db.openDatabase(initial.bytes);assert.ok(await saveDb(db.exportDatabase(),initial.etag));

let ipCounter=0;
const call=(path,body,{cookie,ip,origin}={})=>api(new Request('https://example.com'+path,{method:'POST',headers:{'content-type':'application/json','host':'example.com',...(cookie?{cookie}:{}),...(origin?{origin}:{}),'x-nf-client-connection-ip':ip||`10.0.0.${++ipCounter}`},body:JSON.stringify(body||{})}));
const cookieOf=r=>{const raw=r.headers.get('set-cookie');return {raw,pair:raw.split(';')[0]};};
const wallet='kikabet-sample-wallet-v2', fav='kikabet-favorite-games-v1:guest';

// 1. session creation: opaque token, hardened cookie, hash-only storage
let r=await call('/api/guest/session');assert.equal(r.status,200);
let body=await r.json();assert.equal(body.resumed,false);assert.deepEqual(body.state,{});
let {raw,pair}=cookieOf(r);
for(const attr of ['HttpOnly','Secure','SameSite=Lax','Path=/api/guest','Max-Age=2592000'])assert.ok(raw.includes(attr),attr);
const token=pair.split('=')[1];assert.match(token,/^[A-Za-z0-9_-]{43}$/);
let state=await loadDb();await db.openDatabase(state.bytes);
const row=db.db.prepare('SELECT * FROM guest_sessions').get();
assert.equal(row.token_hash,crypto.createHash('sha256').update(token).digest('hex'));
assert.ok(!JSON.stringify(db.db.prepare('SELECT * FROM guest_sessions').all()).includes(token),'raw token must never be stored');
assert.ok(!JSON.stringify(body).includes(row.guest_id),'guest id is not exposed to the browser');

// 2. progress needs the cookie; round trip survives a fresh function invocation
r=await call('/api/guest/state',{state:{[fav]:'["g1"]'}});assert.equal(r.status,401);
r=await call('/api/guest/state',{state:{[fav]:'["g1","g2"]',[wallet]:'250.5','kikabet_demo_history_guest':'[]'}},{cookie:pair});assert.equal(r.status,200,await r.clone().text());
r=await call('/api/guest/session',{},{cookie:pair});body=await r.json();assert.equal(body.resumed,true);
assert.equal(body.state[fav],'["g1","g2"]');assert.equal(body.state[wallet],'250.5');
r=await call('/api/guest/state',{state:{},deletedKeys:['kikabet_demo_history_guest']},{cookie:pair});assert.equal(r.status,200);
r=await call('/api/guest/session',{},{cookie:pair});assert.equal('kikabet_demo_history_guest' in (await r.json()).state,false);

// 3. credentials / foreign / malformed data is refused
const bad=[
  ['kikabet-demo-users-v1','[]'],['kikabet-demo-session-v1','abc'],['kikabet-password-hash-v1:guest','x'],['kikabet-login-token-v1:guest','x'],
  ['kikabet-diamond-challenges-v1:aaaaaaaa-1111-4222-8333-bbbbbbbbbbb1','{}'],['random-key:guest','x'],['kikabet-user-presence-v1:guest','x'],
  [wallet,'-5'],[wallet,'1e20'],[wallet,'abc'],[wallet,''],[wallet,'1.234'],[fav,'x'.repeat(100*1024+1)],[fav,123],
];
for(const [k,v] of bad){r=await call('/api/guest/state',{state:{[k]:v}},{cookie:pair});assert.equal(r.status,400,`${k} should be refused`);}
const many=Object.fromEntries(Array.from({length:61},(_,i)=>[`kikabet-extra${i}-v1:guest`,'1']));
r=await call('/api/guest/state',{state:many},{cookie:pair});assert.equal(r.status,413);
const big=Object.fromEntries(Array.from({length:6},(_,i)=>[`kikabet-big${i}-v1:guest`,'x'.repeat(95*1024)]));
r=await call('/api/guest/state',{state:big},{cookie:pair});assert.equal(r.status,413);
r=await call('/api/guest/session',{},{cookie:pair});assert.ok(!Object.keys((await r.json()).state).some(k=>k.startsWith('kikabet-big')),'failed write left nothing behind');

// 4. isolation, forged / expired tokens, cross-site requests
r=await call('/api/guest/session');const other=cookieOf(r).pair;assert.notEqual(other,pair);
r=await call('/api/guest/session',{},{cookie:other});assert.deepEqual((await r.json()).state,{});
r=await call('/api/guest/state',{state:{[fav]:'[]'}},{cookie:'kika_guest='+'A'.repeat(43)});assert.equal(r.status,401);
r=await call('/api/guest/state',{state:{[fav]:'[]'}},{cookie:'kika_guest=\' OR 1=1 --'});assert.equal(r.status,401);
r=await call('/api/guest/state',{state:{[fav]:'[]'}},{cookie:pair,origin:'https://evil.example'});assert.equal(r.status,403);
r=await call('/api/guest/state',{state:{[fav]:'["g1","g2"]'}},{cookie:pair,origin:'https://example.com'});assert.equal(r.status,200);
r=await api(new Request('https://example.com/api/guest/session'));assert.equal(r.status,405);
state=await loadDb();await db.openDatabase(state.bytes);
db.db.prepare('UPDATE guest_sessions SET expires_at=? WHERE token_hash=?').run(Date.now()-1,crypto.createHash('sha256').update(token).digest('hex'));
assert.ok(await saveDb(db.exportDatabase(),state.etag));
r=await call('/api/guest/state',{state:{[fav]:'[]'}},{cookie:pair});assert.equal(r.status,401,'expired session refused');

// 5. a guest cookie grants nothing on account / wallet / admin routes
for(const [path,payload] of [['/api/account/state',{state:{}}],['/api/account/state/read',{}],['/api/account/balance',{diamonds:999}],['/api/private-messages',{action:'read'}],['/api/chat/messages',{text:'hi'}]]){
  r=await call(path,payload,{cookie:other});assert.ok([400,401,404,405].includes(r.status),`${path} -> ${r.status}`);
}
r=await api(new Request('https://example.com/api/admin/state',{headers:{cookie:other}}));assert.equal(r.status,401);

// 6. end-of-session wipes server copy and clears the cookie; per-IP creation limit
r=await call('/api/guest/end',{},{cookie:other});assert.equal(r.status,200);assert.ok(cookieOf(r).raw.includes('Max-Age=0'));
state=await loadDb();await db.openDatabase(state.bytes);
assert.equal(db.db.prepare('SELECT COUNT(*) n FROM guest_state WHERE guest_id NOT IN (SELECT guest_id FROM guest_sessions)').get().n,0,'no orphan guest data');
const sameIp='203.0.113.9';let last;
for(let i=0;i<21;i++){last=await call('/api/guest/session',{},{ip:sameIp});}
assert.equal(last.status,429);
console.log('Guest session tests passed: opaque hashed token, hardened cookie, allow-listed keys, limits, isolation, expiry, origin check, no account access.');
