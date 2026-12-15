import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import '../netlify/functions/_shim.mjs';
const blobs=new Map();let serial=0;
const fake={async getWithMetadata(k){const v=blobs.get(k);return v?{data:Uint8Array.from(v.data).buffer,etag:v.etag}:null},async set(k,data,opt={}){const v=blobs.get(k);if(opt.onlyIfNew&&v||opt.onlyIfMatch&&(!v||v.etag!==opt.onlyIfMatch))return {modified:false};const etag=String(++serial);blobs.set(k,{data:Buffer.from(data),etag});return {modified:true,etag}}};
const {useTestStore,loadDb,saveDb}=await import('../netlify/functions/_store.mjs');useTestStore(fake);
const {default:api}=await import('../netlify/functions/api.mjs');const db=require('../netlify/lib/database.cjs');
const initial=await loadDb();await db.openDatabase(initial.bytes);
const user={id:'aaaaaaaa-1111-4222-8333-bbbbbbbbbbb1',username:'secplayer',name:'Sec',email:'sec@example.com',passwordSalt:'1'.repeat(32),passwordHash:'1'.repeat(64)};
db.addUser(user);assert.ok(await saveDb(db.exportDatabase(),initial.etag));
const good={userId:user.id,passwordSalt:user.passwordSalt,passwordHash:user.passwordHash};
const post=(path,body)=>api(new Request('https://example.com'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}));

// records: no more unauthenticated GET; POST needs the account credentials
let r=await api(new Request('https://example.com/api/account/records?id='+user.id));assert.equal(r.status,405);
for(const bad of [{userId:user.id},{...good,passwordHash:'2'.repeat(64)},{...good,passwordSalt:'2'.repeat(32)},{userId:'nope'}]){r=await post('/api/account/records',bad);assert.equal(r.status,401);}
r=await post('/api/account/records',good);assert.equal(r.status,200);const rec=await r.json();assert.ok(Array.isArray(rec.purchases)&&Array.isArray(rec.withdrawals));

// purchases / withdrawals: a bare user id is no longer enough
const pack={packId:'p1',packName:'Pack',diamonds:1000,price:5,holderName:'A',payerEmail:'a@example.com',transactionId:'T1',paymentDetails:'x',skrillAccount:'s'};
for(const bad of [{userId:user.id},{...good,passwordHash:'2'.repeat(64)}]){
  r=await post('/api/account/purchases',{...bad,...pack});assert.equal(r.status,401);
  r=await post('/api/account/withdrawals',{...bad,diamonds:100000,network:'TRC20',address:'T'.repeat(34)});assert.equal(r.status,401);
}
r=await post('/api/account/purchases',{...good,...pack});assert.notEqual(r.status,401,'valid credentials pass the auth check');

// daily reward: client date must be close to the server date
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
for(const n of [-3,5,400]){r=await post('/api/daily-rewards/claim',{accountKey:'account:sec',today:day(n)});assert.equal(r.status,400,`date offset ${n}`);}
r=await post('/api/daily-rewards/claim',{accountKey:'account:sec',today:day(0)});assert.equal(r.status,200);
console.log('Security tests passed: records need sign-in, purchases/withdrawals need credentials, daily reward date is bounded.');
