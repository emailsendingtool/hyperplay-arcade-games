import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import '../netlify/functions/_shim.mjs';
process.env.ADMIN_USERNAME='admin';process.env.ADMIN_PASSWORD='test-password-123';process.env.SESSION_SECRET='test-secret-at-least-32-characters-long';process.env.PUBLIC_SITE_URL='https://hyperplay-arcade-games.netlify.app';
const data=new Map();let version=0;
const fake={async getWithMetadata(k){const x=data.get(k);return x?{data:x.data.buffer.slice(x.data.byteOffset,x.data.byteOffset+x.data.byteLength),etag:x.etag}:null;},async set(k,v,c={}){const x=data.get(k);if(c.onlyIfNew&&x||c.onlyIfMatch&&(!x||x.etag!==c.onlyIfMatch))return {modified:false};data.set(k,{data:Buffer.from(v),etag:'v'+(++version)});return {modified:true};}};
const {useTestStore}=await import('../netlify/functions/_store.mjs');useTestStore(fake);const {default:api}=await import('../netlify/functions/api.mjs');
let sent=[], failMail=false;
globalThis.fetch=async (url,opt={})=>{url=String(url);if(url.includes('oauth2.googleapis.com/token'))return Response.json({access_token:'fake-access',refresh_token:'fake-refresh'});if(url.includes('openidconnect.googleapis.com'))return Response.json({email:'sender@gmail.com',email_verified:true});if(url.includes('gmail.googleapis.com')){if(failMail)return Response.json({error:'failure'},{status:500});const msg=Buffer.from(JSON.parse(opt.body).raw,'base64url').toString();sent.push(msg);return Response.json({id:'fake'});}throw new Error('Unexpected network URL');};
const base='https://hyperplay-arcade-games.netlify.app';
const call=async (path,{body,cookie,ip='1.2.3.4',origin=base}={})=>{const response=await api(new Request(base+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',origin,'x-nf-client-connection-ip':ip,...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})}));return {status:response.status,body:await response.json(),headers:response.headers};};
let r=await call('/api/account/register',{body:{name:'Unsafe',username:'unsafe',email:'unsafe@example.com',password:'12345678'}});assert.equal(r.status,400);
r=await call('/api/account/sync',{body:{id:'aaaaaaaa-1111-4222-8333-bbbbbbbbbbbb',username:'unsafe',email:'unsafe@example.com'}});assert.equal(r.status,401);
r=await call('/api/account/register/start',{body:{name:'Test',username:'testuser',email:'test@example.com',country:'Pakistan',password:'password123'}});assert.equal(r.status,503);
r=await call('/api/admin/login',{body:{username:'admin',password:'test-password-123'}});assert.equal(r.status,200);const cookie=r.headers.get('set-cookie').split(';')[0];
r=await call('/api/admin/gmail/connect',{cookie,origin:'https://attacker.example',body:{email:'sender@gmail.com',clientId:'example.apps.googleusercontent.com',clientSecret:'secret'}});assert.equal(r.status,403);
r=await call('/api/admin/gmail/connect',{cookie,body:{email:'sender@gmail.com',clientId:'example.apps.googleusercontent.com',clientSecret:'secret'}});assert.equal(r.status,200);const state=new URL(r.body.url).searchParams.get('state');
r=await call('/api/admin/gmail/callback',{cookie,body:{state:'wrong',code:'fake'}});assert.equal(r.status,400);
r=await call('/api/admin/gmail/callback',{cookie,body:{state,code:'fake'}});assert.equal(r.status,200);r=await call('/api/admin/gmail');assert.equal(r.status,401);
r=await call('/api/admin/gmail',{cookie});assert.deepEqual({email:r.body.email,connected:r.body.connected},{email:'sender@gmail.com',connected:true});assert.ok(!JSON.stringify(r.body).includes('secret'));
function assertEmail(message, purpose) {
  assert.match(message, /From: HyperPlay-Arcade <sender@gmail\.com>/);
  assert.match(message, /Content-Type: multipart\/alternative; boundary=/);
  assert.match(message, /Content-Type: text\/plain; charset=UTF-8/);
  assert.match(message, /Content-Type: text\/html; charset=UTF-8/);
  assert.match(message, /Never share your code with anyone/i);
  assert.match(message, purpose === 'reset' ? /Subject: Your HyperPlay-Arcade password reset code/ : /Subject: Your HyperPlay-Arcade verification code/);
  const code = message.match(purpose === 'reset' ? /code is (R[0-9A-F]{16})/ : /code is (\d{6})/)[1];
  assert.ok(message.includes(`>${code}</p>`));
}

const {default:scheduled}=await import('../netlify/functions/referral-rewards.mjs');
let now=Date.now();const actualNow=Date.now;Date.now=()=>now;
async function register(n, referralCode, profile={}) {
 const body={name:'Friend '+n,username:'friend'+n,email:'friend'+n+'@example.org',country:'Pakistan',password:'password123',referralCode,profile};
 let a=await call('/api/account/register/start',{body,ip:'8.8.8.'+n});assert.equal(a.status,200,JSON.stringify(a.body));
 const token=a.body.token,code=sent.at(-1).match(/code is (\d{6})/)[1];
 let b=await call('/api/account/register',{body:{token,code}});assert.equal(b.status,201,JSON.stringify(b.body));
 let repeat=await call('/api/account/register',{body:{token,code}});assert.equal(repeat.status,400);
 return b.body;
}
const owner=await register('owner');
const logged=await call('/api/account/login',{body:{identifier:'friendowner',password:'password123'}});assert.equal(logged.status,200);
const salt=logged.body.passwordSalt,hash=crypto.pbkdf2Sync('password123',Buffer.from(salt,'hex'),150000,32,'sha256').toString('hex');
const credentials={id:owner.id,passwordSalt:salt,passwordHash:hash};
let dashboard=await call('/api/account/referrals',{body:credentials});assert.equal(dashboard.status,200);const code=dashboard.body.code;assert.match(code,/^KIKA-[0-9A-F]{8}$/);
assert.equal((await call('/api/account/referrals',{body:{id:owner.id}})).status,401);
// Separate signups model distinct browsers and cannot forge attribution via profile.
for(let i=0;i<11;i++) await register(i,code,{referredBy:'fake',referralRewardStatus:'paid'});
let unrelated=await register('fake','KIKA-00000000',{referredBy:owner.id,referralRewardStatus:'paid'});
dashboard=await call('/api/account/referrals',{body:credentials});assert.equal(dashboard.body.invited,11);assert.equal(dashboard.body.pending,11);assert.equal(dashboard.body.earned,0);assert.equal(dashboard.body.friends.length,10);assert.equal(dashboard.body.pages,2);assert.ok(dashboard.body.friends.every(f=>f.status==='pending'));
let second=await call('/api/account/referrals',{body:{...credentials,page:2}});assert.equal(second.body.friends.length,1);assert.equal(second.body.page,2);
now+=599999;await scheduled();dashboard=await call('/api/account/referrals',{body:credentials});assert.equal(dashboard.body.pending,11);assert.equal(dashboard.body.earned,0);
now+=1;await scheduled();await scheduled();dashboard=await call('/api/account/referrals',{body:credentials});assert.equal(dashboard.body.pending,0);assert.equal(dashboard.body.earned,1100);assert.ok(dashboard.body.friends.every(f=>f.status==='paid'));
const after=await call('/api/account/login',{body:{identifier:'friendowner',password:'password123'}});assert.equal(after.body.diamonds,1200);
const records=await call('/api/account/records?id='+owner.id);assert.equal(records.body.walletCredits.filter(c=>c.id.startsWith('referral:')).length,11);
Date.now=actualNow;
console.log('Referral tests passed: cross-browser signup, auth, forged attribution, OTP replay, pagination, 10-minute scheduling, wallet, and idempotence.');
