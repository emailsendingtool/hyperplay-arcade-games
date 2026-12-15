import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import '../netlify/functions/_shim.mjs';
const blobs=new Map();let serial=0;
const fake={async getWithMetadata(k){const v=blobs.get(k);return v?{data:Uint8Array.from(v.data).buffer,etag:v.etag}:null},async set(k,data,opt={}){const v=blobs.get(k);if(opt.onlyIfNew&&v||opt.onlyIfMatch&&(!v||v.etag!==opt.onlyIfMatch))return {modified:false};const etag=String(++serial);blobs.set(k,{data:Buffer.from(data),etag});return {modified:true,etag}}};
const {useTestStore,loadDb,saveDb}=await import('../netlify/functions/_store.mjs');useTestStore(fake);
const {default:api}=await import('../netlify/functions/api.mjs');const db=require('../netlify/lib/database.cjs');
const post=(path,body)=>api(new Request('https://example.com'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}));
const get=path=>api(new Request('https://example.com'+path));
let initial=await loadDb();await db.openDatabase(initial.bytes);
const creds=[];
for(let i=1;i<=3;i++){const user={id:`aaaaaaaa-1111-4222-8333-bbbbbbbbbbb${i}`,username:`testplayer${i}`,name:`Player ${i}`,email:`test${i}@example.com`,passwordSalt:String(i).repeat(32),passwordHash:String(i).repeat(64)};db.addUser(user);creds.push({userId:user.id,passwordSalt:user.passwordSalt,passwordHash:user.passwordHash});}
const selectedGame=db.db.prepare('SELECT id FROM games ORDER BY position LIMIT 1').get().id;
db.db.prepare('DELETE FROM game_plays WHERE game_id=?').run(selectedGame);db.db.prepare('DELETE FROM game_ratings WHERE game_id=?').run(selectedGame);
assert.ok(await saveDb(db.exportDatabase(),initial.etag));
let r=await get('/api/public/catalog'), catalog=await r.json(),gameId=selectedGame;
assert.equal(r.headers.get('netlify-cdn-cache-control'),null);
const game=(await db.db.prepare('SELECT id FROM games WHERE id=?').get(gameId));assert.ok(game);
for(let i=0;i<2;i++){r=await post('/api/account/game-play',{...creds[0],gameId});assert.equal(r.status,200);assert.equal((await r.json()).users,1)}
r=await post('/api/account/game-play',{...creds[1],gameId});assert.equal((await r.json()).users,2);
r=await post('/api/account/game-play',{userId:creds[0].userId,gameId});assert.equal(r.status,401);
for(const [i,rating] of [[0,5],[1,3]]){r=await post('/api/account/game-rating',{...creds[i],gameId,rating});assert.equal(r.status,200);}
r=await get('/api/public/catalog');catalog=await r.json();let stats=catalog.games.find(g=>g.id===gameId);assert.equal(stats.users,2);assert.equal(stats.rating,'4.0');assert.equal(stats.ratingCount,2);
r=await post('/api/account/game-rating',{...creds[0],gameId,rating:1});assert.equal((await r.json()).rating,2);
r=await post('/api/private-messages',{...creds[0],action:'send',to:creds[1].userId,text:'Hello from player one'});assert.equal(r.status,201,await r.clone().text());const sent=(await r.json()).message;
r=await post('/api/private-messages',{...creds[1],action:'read'});let result=await r.json();assert.equal(result.messages.find(m=>m.id===sent.id).text,sent.text);assert.ok(result.users.some(u=>u.id===creds[0].userId));assert.ok(!JSON.stringify(result.users).includes('password'));
r=await post('/api/private-messages',{...creds[2],action:'read'});assert.equal((await r.json()).messages.some(m=>m.id===sent.id),false);
r=await post('/api/private-messages',{userId:creds[1].userId,action:'read'});assert.equal(r.status,401);
r=await post('/api/account/state',{...creds[1],state:{[`kikabet-blocked-users-v1:${creds[1].userId}`]:JSON.stringify([creds[0].userId])},deletedKeys:[]});assert.equal(r.status,200);
r=await post('/api/private-messages',{...creds[0],action:'send',to:creds[1].userId,text:'Blocked'});assert.equal(r.status,403);
console.log('Persistence tests passed: distinct players, ratings, cache, messaging, authentication and block.');
