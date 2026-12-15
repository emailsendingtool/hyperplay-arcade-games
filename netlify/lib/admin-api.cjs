'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { db, getState, putState, gameRow, addUser, writeCatalog } = require('./database.cjs');
const { afterCommit, purgeSeoCache } = require('./hooks.cjs');
const gmail = require('./gmail.cjs');
const referrals = require('./referrals.cjs');
const ASSET_NAMES = require('../data/assets.json');
const assetNames = () => ASSET_NAMES;
/* Serverless instances do not share memory, so rate-limit counters live in the database
   (keys are one-way hashed, so IP addresses are never stored) and admin sessions are
   signed, expiring cookies instead of an in-memory token list. */
class DbMap {
  constructor(name) { this.name = `rl:${name}`; }
  _read() { const v = getState(this.name, {}); return v && typeof v === 'object' ? v : {}; }
  _key(k) { return crypto.createHash('sha256').update(String(k)).digest('hex').slice(0, 24); }
  get(k) { return this._read()[this._key(k)]; }
  set(k, v) { const all = this._read(); all[this._key(k)] = v; const keys = Object.keys(all); if (keys.length > 1500) for (const old of keys.slice(0, keys.length - 1500)) delete all[old]; putState(this.name, all); return this; }
  delete(k) { const all = this._read(), key = this._key(k); if (key in all) { delete all[key]; putState(this.name, all); } }
  get size() { return Object.keys(this._read()).length; }
  *[Symbol.iterator]() { yield* Object.entries(this._read()); }
}
const loginFailures = new DbMap('login');
const accountRecoveryFailures = new DbMap('recovery');
const supportSubmissionLimits = new DbMap('support');
function sessionSecret() { return crypto.createHash('sha256').update(`kika-admin-session|${process.env.SESSION_SECRET || ''}|${process.env.ADMIN_USERNAME || 'admin'}|${process.env.ADMIN_PASSWORD || ''}`).digest(); }
function signSession(expires) { return `${expires}.${crypto.createHmac('sha256', sessionSecret()).update(String(expires)).digest('hex')}`; }
function validSession(token) {
  if (typeof token !== 'string' || !process.env.ADMIN_PASSWORD) return false;
  const [expires, sig] = token.split('.');
  if (!/^\d{10,15}$/.test(expires || '') || !/^[a-f0-9]{64}$/.test(sig || '') || Number(expires) < Date.now()) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(signSession(expires).split('.')[1]));
}
const SESSION_MS = 4 * 60 * 60 * 1000;
const MAX_BODY = 6 * 1024 * 1024;
const SUPPORT_TOPICS = new Set(['Account & profile','Coins & wallet','VIP rooms','Games & play','Other']);
const MIN_WITHDRAWAL_DEFAULT = 1_000_000;
const DEFAULT_RATE = 2000;
const DEFAULT_LLMS_CONTENT = '# HyperPlay-Arcade\n\n> Official HyperPlay-Arcade site information and page guidance.\n\n## Key pages\n- [Home](/)\n- [Games](/games)\n- [About](/about)\n- [Support](/support)\n- [Game directory](/sitemap)\n- [XML sitemap](/sitemap.xml)\n\nThis local prototype does not process real payments or connect to real-money games.\n';
function json(res,status,value,extra={}) { res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra});res.end(JSON.stringify(value)); }
function readBody(req) { return new Promise((resolve,reject)=>{ let body='';req.setEncoding('utf8');req.on('data',chunk=>{body+=chunk;if(Buffer.byteLength(body)>MAX_BODY){const e=new Error('Request too large.');e.status=413;reject(e);req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(body||'{}'));}catch{const e=new Error('Invalid JSON.');e.status=400;reject(e);}});req.on('error',reject);}); }
function cookies(req) { return Object.fromEntries(String(req.headers.cookie||'').split(';').map(p=>p.trim().split('=').map(decodeURIComponent)).filter(p=>p.length===2)); }
function authorized(req) { return validSession(cookies(req).kika_admin); }
function cleanText(v,max=180) { return typeof v==='string'?v.trim().slice(0,max):''; }
function mergeChallengeProgress(previous,incoming) {
 if(!previous||typeof previous!=='object'||Array.isArray(previous))return incoming;
 if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))return previous;
 const oldStage=Math.max(1,Math.min(101,Math.floor(Number(previous.stage)||1)));
 const newStage=Math.max(1,Math.min(101,Math.floor(Number(incoming.stage)||1)));
 const winningState=newStage>oldStage?incoming:previous;
 const sameStage=newStage===oldStage;
 const merged={...previous,...incoming};
 merged.stage=Math.max(oldStage,newStage);
 merged.progress=Math.max(0,Number(sameStage?Math.max(Number(previous.progress)||0,Number(incoming.progress)||0):winningState.progress)||0);
 for(const key of ['totalEarned','rankPoints','roomVisits','transferCreditsTotal'])
  merged[key]=Math.max(0,Number(previous[key])||0,Number(incoming[key])||0);
 for(const key of ['walletProgressMigrated','starterBalanceCounted'])
  merged[key]=!!previous[key]||!!incoming[key];
 const uniqueRows=(a,b,keyOf,limit)=>{
  const rows=new Map();
  for(const row of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])
   if(row&&typeof row==='object'){const key=keyOf(row);if(key&&!rows.has(key))rows.set(key,row);}
  return [...rows.values()].sort((x,y)=>(Number(x.at)||0)-(Number(y.at)||0)).slice(-limit);
 };
 merged.earnings=uniqueRows(previous.earnings,incoming.earnings,row=>`${Number(row.at)||0}|${Number(row.amount)||0}|${String(row.source||'')}`,1000);
 merged.achievements=uniqueRows(previous.achievements,incoming.achievements,row=>`${Number(row.challenge)||0}|${Number(row.at)||0}`,100).sort((a,b)=>(Number(b.at)||0)-(Number(a.at)||0));
 merged.serverCreditsProcessed=[...new Set([...(Array.isArray(previous.serverCreditsProcessed)?previous.serverCreditsProcessed:[]),...(Array.isArray(incoming.serverCreditsProcessed)?incoming.serverCreditsProcessed:[])].filter(value=>typeof value==='string'))].slice(-5000);
 for(const [timeKey,valueKey,nameKey] of [
  ['avatarUpdatedAt','avatar','avatarName'],
  ['challengeAvatarAt','challengeAvatar','challengeAvatarName'],
  ['roomAvatarAt','roomAvatar','roomAvatarName'],
 ]){
  const oldTime=Number(previous[timeKey])||0,newTime=Number(incoming[timeKey])||0;
  const source=newTime>oldTime?incoming:previous;
  merged[timeKey]=Math.max(oldTime,newTime);
  merged[valueKey]=source[valueKey]||previous[valueKey]||incoming[valueKey]||'';
  merged[nameKey]=source[nameKey]||previous[nameKey]||incoming[nameKey]||'';
 }
 return merged;
}
function safeExternalUrl(value) {
 const raw=cleanText(value,1000);if(!raw)return '';
 try {
  const parsed=new URL(raw);
  const host=parsed.hostname.toLowerCase().replace(/^\[|\]$/g,'');
  const privateIpv4=/^(10|127)\./.test(host)||/^169\.254\./.test(host)||/^192\.168\./.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host);
  if(parsed.protocol!=='https:'||parsed.username||parsed.password||host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal')||privateIpv4||host==='::1')return '';
  return parsed.href;
 } catch { return ''; }
}
function iframeSourceFromEmbed(value) {
 const source=String(value||'').slice(0,24000).replace(/\\([<>])/g,'$1');
 const match=source.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
 let candidate=(match?.[1]||match?.[2]||match?.[3]||'').trim();
 const markdown=candidate.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/i);
 if(markdown)candidate=markdown[2];
 return candidate?safeExternalUrl(candidate):'';
}
function linkSourceFromEmbed(value) {
 const source=String(value||'').slice(0,24000).replace(/\\([<>])/g,'$1');
 const match=source.match(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
 let candidate=(match?.[1]||match?.[2]||match?.[3]||'').trim();
 const markdown=candidate.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/i);
 if(markdown)candidate=markdown[2];
 return candidate?safeExternalUrl(candidate):'';
}
function slugify(value) {
 return cleanText(value,120).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90);
}
function safeRichStyle(value) {
 const declarations=[];
 for(const part of String(value||'').split(';')){
  const [rawName,...rest]=part.split(':');if(!rawName||!rest.length)continue;
  const name=rawName.trim().toLowerCase(),val=rest.join(':').trim();
  if(name==='text-align'&&['left','center','right','justify'].includes(val.toLowerCase()))declarations.push(`text-align:${val.toLowerCase()}`);
  else if((name==='color'||name==='background-color')&&/^(#[0-9a-f]{3,8}|rgba?\([\d.%\s,/-]+\)|hsla?\([\d.%\s,/-]+\))$/i.test(val))declarations.push(`${name}:${val}`);
 }
 return declarations.join(';');
}
function sanitizeRichDescription(value) {
 if(typeof value!=='string')return '';
 if(Buffer.byteLength(value,'utf8')>40000)throw Object.assign(new Error('Description is too long (maximum 40 KB).'),{status:400});
 const allowed=new Set(['p','div','br','h2','h3','h4','b','strong','i','em','u','ul','ol','li','blockquote','a','span','font','img','video','source']);
 const voidTags=new Set(['br','img','source']);
 const out=[];
 const tokens=value.match(/<!--[\s\S]*?-->|<![^>]*>|<[^>]*>|[^<]+|</g)||[];
 const attrsOf=raw=>{
  const attrs={};const pattern=/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;let match;
  while((match=pattern.exec(raw)))attrs[match[1].toLowerCase()]=match[2]??match[3]??match[4]??'';
  return attrs;
 };
 for(const token of tokens){
  if(token.startsWith('<!--')||token.startsWith('<!'))continue;
  if(!token.startsWith('<')||token==='<'){out.push(token==='<'?'&lt;':token);continue;}
  const match=token.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)\b([^>]*)>$/);
  if(!match){out.push('&lt;');continue;}
  const closing=!!match[1],original=match[2].toLowerCase(),tag=original==='div'?'p':original==='font'?'span':original;
  if(!allowed.has(original))continue;
  if(closing){if(!voidTags.has(tag))out.push(`</${tag}>`);continue;}
  const attrs=attrsOf(match[3]);let safeAttrs='';
  if(tag==='a'){
   const href=safeExternalUrl(attrs.href);if(href)safeAttrs=` href="${href}" target="_blank" rel="noopener noreferrer"`;
  }else if(tag==='img'||tag==='video'||tag==='source'){
   const src=safeExternalUrl(attrs.src);if(!src)continue;
   safeAttrs=` src="${src}"`;
   if(tag==='img'&&attrs.alt)safeAttrs+=` alt="${String(attrs.alt).replace(/[&<>"']/g,' ').slice(0,180)}"`;
   if(tag==='video')safeAttrs+=' controls playsinline';
   if(tag==='source'&&['video/mp4','video/webm','video/ogg'].includes(attrs.type))safeAttrs+=` type="${attrs.type}"`;
  }
  let style=safeRichStyle(attrs.style);
  if(original==='font'&&attrs.color&&/^#[0-9a-f]{3,8}$/i.test(attrs.color))style=`color:${attrs.color}`;
  if(style)safeAttrs+=` style="${style}"`;
  out.push(`<${tag}${safeAttrs}${voidTags.has(tag)?' />':'>'}`);
 }
 const result=out.join('');
 if(Buffer.byteLength(result,'utf8')>20000)throw Object.assign(new Error('Formatted description is too long (maximum 20 KB).'),{status:400});
 return result;
}
function validUserId(v) { return typeof v==='string'&&/^[a-zA-Z0-9_-]{8,80}$/.test(v); }
function validAmount(v) { const n=Number(v);return Number.isSafeInteger(n)&&n>0&&n<=1_000_000_000_000?n:0; }
function newId(prefix) { return `${prefix}-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${crypto.randomBytes(5).toString('hex').toUpperCase()}`; }
function addBusinessDays(timestamp,days=7) { const date=new Date(Number(timestamp)||Date.now());let added=0;while(added<days){date.setUTCDate(date.getUTCDate()+1);const day=date.getUTCDay();if(day!==0&&day!==6)added++;}return date.getTime(); }
function audit(event,details={}) { db.prepare('INSERT INTO audit(at,data_json) VALUES(?,?)').run(Date.now(),JSON.stringify({event,...details}));db.prepare('DELETE FROM audit WHERE id NOT IN (SELECT id FROM audit ORDER BY id DESC LIMIT 500)').run(); }
function setting(key,fallback) { return getState(`setting:${key}`,fallback); }
function setSetting(key,value) { putState(`setting:${key}`,value); }
function userFromRow(row) { return row?{id:row.id,username:row.username,name:row.name,email:row.email,diamonds:Number(row.diamonds),blocked:!!row.blocked,createdAt:row.created_at,updatedAt:row.updated_at}:null; }
function findUserById(id) { return db.prepare('SELECT * FROM users WHERE id=?').get(id); }
function findUserByName(name) { return db.prepare('SELECT * FROM users WHERE username_key=?').get(String(name||'').trim().replace(/^@/,'').toLocaleLowerCase()); }
function findUserByEmail(email) { const value=cleanText(email,120).toLocaleLowerCase();return value?db.prepare('SELECT * FROM users WHERE lower(trim(email))=?').get(value):null; }
function authUserFromRow(row) {
 if(!row)return null;
 let profile={};try{const parsed=JSON.parse(row.profile_json||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))profile=parsed;}catch{}
 return {...userFromRow(row),passwordSalt:row.password_salt,profile};
}
function profileFromRow(row) { try { const value=JSON.parse(row?.profile_json||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}; } catch { return {}; } }
function listWalletChanges() {
 return db.prepare(`SELECT w.*,u.username,u.name,u.email,u.profile_json FROM withdrawal_wallet_requests w
  JOIN users u ON u.id=w.user_id ORDER BY w.at DESC`).all().map(row=>{
   const profile=profileFromRow(row);
   return {id:row.id,userId:row.user_id,username:row.username,name:row.name,email:row.email,network:row.network,address:row.address,status:row.status,at:row.at,updatedAt:row.updated_at,reviewedAt:row.reviewed_at,adminNote:row.admin_note,approvedNetwork:profile.usdtNetwork||'',approvedAddress:profile.usdtAddress||''};
  });
}
function chatMessageFromRow(row) {
 let avatar='assets/challenge-avatars/avatar-starter.webp';
 try {
  const state=JSON.parse(row.challenge_state||'null'),candidate=state?.avatar;
  if(typeof candidate==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(candidate))avatar=candidate;
 } catch {}
 return {
  id:row.id,userId:row.user_id,username:row.username,
  name:row.name||row.username,avatar,text:row.message,at:Number(row.created_at)
 };
}
function hashAccountPassword(password,salt) {
 return new Promise((resolve,reject)=>crypto.pbkdf2(password,Buffer.from(salt,'hex'),150000,32,'sha256',(error,key)=>error?reject(error):resolve(key.toString('hex'))));
}
async function accountPasswordMatches(password,user) {
 if(!user||!/^[a-f0-9]{32}$/i.test(user.password_salt||'')||!/^[a-f0-9]{64}$/i.test(user.password_hash||''))return false;
 const actual=Buffer.from(await hashAccountPassword(password,user.password_salt),'hex'),expected=Buffer.from(user.password_hash,'hex');
 return actual.length===expected.length&&crypto.timingSafeEqual(actual,expected);
}
function updateUser(row,patch={}) { const next={...row,...patch,updated_at:Date.now()};db.prepare('UPDATE users SET username=?,username_key=?,name=?,email=?,diamonds=?,blocked=?,updated_at=?,profile_json=? WHERE id=?').run(next.username,next.username_key,next.name,next.email,next.diamonds,next.blocked?1:0,next.updated_at,next.profile_json||'{}',next.id);return findUserById(row.id); }
function listCatalog() {
 const categories=db.prepare('SELECT name FROM categories ORDER BY name COLLATE NOCASE').all().map(r=>r.name);
 const secondaryByGame=new Map();
 for(const row of db.prepare('SELECT game_id,category_name FROM game_secondary_categories ORDER BY position ASC,category_name COLLATE NOCASE ASC').all()){
  if(!secondaryByGame.has(row.game_id))secondaryByGame.set(row.game_id,[]);
  secondaryByGame.get(row.game_id).push(row.category_name);
 }
 const games=db.prepare(`SELECT g.*,
 (SELECT COUNT(*) FROM game_plays p WHERE p.game_id=g.id) AS users,
 (SELECT AVG(r.rating) FROM game_ratings r WHERE r.game_id=g.id) AS avg_rating,
 (SELECT COUNT(*) FROM game_ratings r WHERE r.game_id=g.id) AS rating_count
 FROM games g ORDER BY g.position ASC,g.id ASC`).all().map(r=>({...gameRow(r),secondaryCategories:secondaryByGame.get(r.id)||[],users:Number(r.users)||0,rating:r.avg_rating===null?'New':Number(r.avg_rating).toFixed(1),ratingCount:Number(r.rating_count)||0,ratingAverage:r.avg_rating===null?null:Number(Number(r.avg_rating).toFixed(2))}));
 const homepageSections=getState('catalog:homepage-sections',[]);
 return {games,categories,homepageSections:Array.isArray(homepageSections)?homepageSections:[]};
}
function publicCatalog() { return {...listCatalog(),withdrawalMinimum:Number(setting('withdrawalMinimum',MIN_WITHDRAWAL_DEFAULT)),diamondRate:Number(setting('diamondRate',DEFAULT_RATE))}; }
function listRequests(kind) { return db.prepare('SELECT data_json FROM requests WHERE kind=? ORDER BY at DESC').all(kind).map(r=>JSON.parse(r.data_json)); }
function recordWalletCredit(userId, amount, source, id, at=Date.now()) {
 const value=validAmount(amount);if(!userId||!value||!id)return;
 db.prepare('INSERT OR IGNORE INTO wallet_credits(id,user_id,amount,source,at) VALUES(?,?,?,?,?)').run(String(id).slice(0,160),userId,value,cleanText(source,100)||'Diamond reward',Number(at)||Date.now());
}
function listWalletCredits(userId) {
 if(!userId)return [];
 const approved=db.prepare("SELECT data_json FROM requests WHERE kind='purchase' AND user_id=? AND status='approved'").all(userId);
 for(const row of approved){
  const item=JSON.parse(row.data_json),amount=validAmount(item.diamonds);
  if(amount)recordWalletCredit(userId,amount,`Diamond pack · ${cleanText(item.packName,80)||'Diamond pack'}`,`purchase:${item.id}`,Number(item.reviewedAt)||Number(item.at)||Date.now());
 }
 return db.prepare('SELECT id,amount,source,at FROM wallet_credits WHERE user_id=? ORDER BY at ASC,id ASC').all(userId);
}
function listAudit(limit=60) { return db.prepare('SELECT data_json FROM audit ORDER BY id DESC LIMIT ?').all(limit).map(r=>JSON.parse(r.data_json)); }
function listSupportMessages(limit=300) {
 return db.prepare('SELECT id,user_id,username,email,topic,message,status,received_at,resolved_at FROM support_messages ORDER BY received_at DESC,id DESC LIMIT ?')
  .all(limit).map(row=>({id:row.id,userId:row.user_id,username:row.username,email:row.email,topic:row.topic,message:row.message,status:row.status,receivedAt:row.received_at,resolvedAt:row.resolved_at}));
}
function deletedAccountDigest(id) { return crypto.createHash('sha256').update(String(id)).digest('hex'); }
function accountActivityDigest(value) { return crypto.createHash('sha256').update(String(value).trim().toLowerCase()).digest('hex'); }
function isDeletedAccount(id) {
 return !!db.prepare('SELECT id FROM deleted_accounts WHERE id=? OR id=?').get(id,deletedAccountDigest(id));
}
function sanitizeDeletedUsersInSnapshot(snapshot) {
 const clean={...snapshot},targets=[];
 const usersKey='kikabet-demo-users-v1';
 try{
  const users=JSON.parse(clean[usersKey]||'[]');
  if(Array.isArray(users)){
   const kept=users.filter(user=>{
    if(!user||typeof user.id!=='string'||!isDeletedAccount(user.id))return true;
    targets.push({id:user.id,identities:[user.email,user.username].filter(Boolean).map(value=>String(value).trim().toLowerCase())});
    return false;
   });
   if(kept.length!==users.length)clean[usersKey]=JSON.stringify(kept);
  }
 }catch{}
 for(const key of Object.keys(clean)){
  const match=key.match(/[:_]([A-Za-z0-9_-]{8,80})$/);
  if(match&&isDeletedAccount(match[1])&&!targets.some(item=>item.id===match[1]))targets.push({id:match[1],identities:[]});
  if(targets.some(item=>key.endsWith(`:${item.id}`)||key.endsWith(`_${item.id}`)||item.identities.some(identity=>key.endsWith(`:account:${identity}`)))){
   delete clean[key];continue;
  }
  if(key.startsWith('kikabet-private-messages-v1:')){
   try{const messages=JSON.parse(clean[key]);if(Array.isArray(messages))clean[key]=JSON.stringify(messages.filter(item=>!targets.some(target=>item?.from===target.id||item?.to===target.id)));}catch{}
  }else if(key.startsWith('kikabet-blocked-users-v1:')){
   try{const blocked=JSON.parse(clean[key]);if(Array.isArray(blocked))clean[key]=JSON.stringify(blocked.filter(value=>!targets.some(target=>value===target.id||value?.id===target.id)));}catch{}
  }
 }
 return clean;
}
function purgeDeviceSnapshots(user) {
 const id=user.id, normalizedIdentities=[user.email,user.username].filter(Boolean).map(value=>String(value).trim().toLowerCase());
 const rows=db.prepare('SELECT device_id,data_json FROM client_storage').all();
 const save=db.prepare('UPDATE client_storage SET data_json=?,updated_at=? WHERE device_id=?');
 let changedRows=0;
 for(const row of rows){
  let storage;
  try{storage=JSON.parse(row.data_json);}catch{continue;}
  if(!storage||typeof storage!=='object'||Array.isArray(storage))continue;
  let changed=false;
  for(const [key,raw] of Object.entries(storage)){
   if(key.endsWith(`:${id}`)||key.endsWith(`_${id}`)||normalizedIdentities.some(identity=>key.endsWith(`:account:${identity}`))){
    delete storage[key];changed=true;continue;
   }
   if(key==='kikabet-demo-users-v1'){
    try{const users=JSON.parse(raw);if(Array.isArray(users)){const next=users.filter(item=>item?.id!==id);if(next.length!==users.length){storage[key]=JSON.stringify(next);changed=true;}}}catch{}
    continue;
   }
   if(key.startsWith('kikabet-private-messages-v1:')){
    try{const messages=JSON.parse(raw);if(Array.isArray(messages)){const next=messages.filter(item=>item?.from!==id&&item?.to!==id);if(next.length!==messages.length){storage[key]=JSON.stringify(next);changed=true;}}}catch{}
    continue;
   }
   if(key.startsWith('kikabet-blocked-users-v1:')){
    try{const blocked=JSON.parse(raw);if(Array.isArray(blocked)){const next=blocked.filter(item=>item!==id&&item?.id!==id);if(next.length!==blocked.length){storage[key]=JSON.stringify(next);changed=true;}}}catch{}
   }
  }
  if(changed){save.run(JSON.stringify(storage),Date.now(),row.device_id);changedRows++;}
 }
 return changedRows;
}
function purgeRelatedAudit(user) {
 const rows=db.prepare('SELECT id,data_json FROM audit').all(),remove=[];
 const matches=value=>{
  if(value===user.id)return true;
  if(typeof value==='string'&&value.toLocaleLowerCase()===String(user.username||'').toLocaleLowerCase())return true;
  if(Array.isArray(value))return value.some(matches);
  if(value&&typeof value==='object')return Object.values(value).some(matches);
  return false;
 };
 for(const row of rows){try{if(matches(JSON.parse(row.data_json)))remove.push(row.id);}catch{}}
 const del=db.prepare('DELETE FROM audit WHERE id=?');for(const id of remove)del.run(id);
 return remove.length;
}
function purgeServerAccountActivity(user) {
 const store=getState('server:account-state',{});
 let changed=false;
 for(const identity of [user.email,user.username].filter(Boolean).map(value=>String(value).trim().toLowerCase())){
  const key=accountActivityDigest(`account:${identity}`);
  if(Object.hasOwn(store,key)){delete store[key];changed=true;}
 }
 if(changed)putState('server:account-state',store);
}
function supportRateLimit(ip) {
 const now=Date.now(),windowMs=10*60*1000;
 let item=supportSubmissionLimits.get(ip);
 if(!item||now-item.startedAt>=windowMs)item={startedAt:now,count:0};
 if(item.count>=3){supportSubmissionLimits.set(ip,item);return false;}
 item.count++;supportSubmissionLimits.set(ip,item);
 if(supportSubmissionLimits.size>5000)for(const [key,value] of supportSubmissionLimits)if(now-value.startedAt>=windowMs)supportSubmissionLimits.delete(key);
 return true;
}
function adminCredentialOk(body) {
 const expectedUser=process.env.ADMIN_USERNAME||'admin',expectedPass=process.env.ADMIN_PASSWORD||'';if(!expectedPass)return false;
 const a=Buffer.from(cleanText(body.username,100)),b=Buffer.from(typeof body.password==='string'?body.password.slice(0,200):''),u=Buffer.from(expectedUser),p=Buffer.from(expectedPass);
 return a.length===u.length&&b.length===p.length&&crypto.timingSafeEqual(a,u)&&crypto.timingSafeEqual(b,p);
}
function failed(res,err) { if (!err.status) console.error('Local API error:',err); json(res,err.status||500,{error:err.status?err.message:'Local admin service error.'}); }
function validateCatalog(body) {
 if(!Array.isArray(body.games)||body.games.length>300||!Array.isArray(body.categories)||body.categories.length>40)throw Object.assign(new Error('Invalid catalog data.'),{status:400});
 const categories=[...new Set(body.categories.map(x=>cleanText(x,32)).filter(Boolean))];
 if(!categories.length)throw Object.assign(new Error('Keep at least one category.'),{status:400});
 const ids=new Set(),slugs=new Set();
 const games=body.games.map((g,i)=>{
  const id=cleanText(g.id,64).toLowerCase().replace(/[^a-z0-9-]/g,'-'),name=cleanText(g.name,80),provider=cleanText(g.provider,60),rawImage=cleanText(g.img,1000),remoteImage=safeExternalUrl(rawImage),img=remoteImage||cleanText(rawImage,80),category=cleanText(g.category,32),desc=sanitizeRichDescription(typeof g.desc==='string'?g.desc:''),embedCode=typeof g.embedCode==='string'?g.embedCode.slice(0,24000):'',embedUrl=iframeSourceFromEmbed(embedCode),requestedGameUrl=safeExternalUrl(g.gameUrl),gameUrl=requestedGameUrl||linkSourceFromEmbed(embedCode),url=gameUrl||embedUrl,slug=slugify(g.slug||name)||id,launchMode=['demo','embed','link'].includes(g.launchMode)?g.launchMode:'demo',seoTitle=cleanText(g.seoTitle,60),seoDescription=cleanText(g.seoDescription,160),seoKeywords=cleanText(g.seoKeywords,500);
  if(!id||!name||!provider||!img||!categories.includes(category)||ids.has(id)||!slug||slugs.has(slug))throw Object.assign(new Error(`Game ${i+1} has missing or duplicate fields. Check its name, slug, provider, category, and image.`),{status:400});
  if(!remoteImage){if(path.basename(img)!==img||!/\.(webp|png|jpe?g|svg)$/i.test(img))throw Object.assign(new Error(`Image for ${name} must be a local asset or a public HTTPS image URL.`),{status:400});try{if(!assetNames().includes(img))throw new Error();}catch{throw Object.assign(new Error(`Image ${img} was not found in assets/.`),{status:400});}}
  if(g.gameUrl&&!requestedGameUrl)throw Object.assign(new Error(`Game URL for ${name} must be a public HTTPS address.`),{status:400});
  if(embedCode&&/<iframe\b/i.test(embedCode)&&!embedUrl)throw Object.assign(new Error(`The iframe in ${name}'s embed code needs a public HTTPS src URL.`),{status:400});
  if((launchMode!=='demo'||embedCode)&&!url)throw Object.assign(new Error(`Add a public HTTPS game URL or a valid iframe embed code for ${name}, or choose Demo preview.`),{status:400});
  const secondaryCategories=[...new Set((Array.isArray(g.secondaryCategories)?g.secondaryCategories:[]).map(x=>cleanText(x,32)).filter(x=>categories.includes(x)&&x!==category))];
  ids.add(id);slugs.add(slug);
  return{id,name,provider,img,desc,category,secondaryCategories,related:!!g.related,gameUrl,launchMode:launchMode==='demo'&&url?'embed':launchMode,slug,seoTitle,seoDescription,seoKeywords,embedCode};
 });
 const rawSections=Array.isArray(body.homepageSections)?body.homepageSections:getState('catalog:homepage-sections',[]);
 if(!Array.isArray(rawSections)||rawSections.length>30)throw Object.assign(new Error('Homepage collections are invalid or exceed 30 sections.'),{status:400});
 const sectionIds=new Set();
 const homepageSections=rawSections.map((section,index)=>{
  const id=cleanText(section?.id,64).toLowerCase().replace(/[^a-z0-9-]/g,'-'),title=cleanText(section?.title,48);
  if(!id||!title||sectionIds.has(id))throw Object.assign(new Error(`Homepage collection ${index+1} needs a unique id and title.`),{status:400});
  sectionIds.add(id);
  const gameIds=[...new Set((Array.isArray(section.gameIds)?section.gameIds:[]).filter(gameId=>typeof gameId==='string'&&ids.has(gameId)))].slice(0,10);
  return{id,title,gameIds};
 });
 return{games,categories,homepageSections};
}

function saveRequest(item,kind) { db.prepare('INSERT INTO requests(id,kind,user_id,status,at,updated_at,data_json) VALUES(?,?,?,?,?,?,?)').run(item.id,kind,item.userId,item.status,item.at,item.updatedAt,JSON.stringify(item)); }
function replaceRequest(item,kind) { db.prepare('UPDATE requests SET status=?,updated_at=?,data_json=? WHERE id=? AND kind=?').run(item.status,item.updatedAt,JSON.stringify(item),item.id,kind); }
function handle(req,res,url) {
 // Normalize a trailing slash so hosts/proxies that append one still reach API handlers.
 const pathname=url.pathname.replace(/\/+$/,'')||'/';
 if(pathname==='/api/support/messages'){
  if(req.method!=='POST'){json(res,405,{error:'Method not allowed.'},{Allow:'POST'});return true;}
  const ip=req.socket.remoteAddress||'local';
  if(!supportRateLimit(ip)){json(res,429,{error:'Too many support messages from this connection. Please try again in a few minutes.'});return true;}
  readBody(req).then(body=>{
   const topic=cleanText(body.topic,60),message=typeof body.message==='string'?body.message.trim():'';
   if(!SUPPORT_TOPICS.has(topic))throw Object.assign(new Error('Choose a valid support issue.'),{status:400});
   if(!message||Array.from(message).length<8||Buffer.byteLength(message,'utf8')>4000)throw Object.assign(new Error('Write a message between 8 characters and 4,000 bytes.'),{status:400});
   const userId=cleanText(body.userId,80);
   let linkedUser=null,username,email;
   if(userId){
    if(!validUserId(userId))throw Object.assign(new Error('Account details are invalid. Refresh and try again.'),{status:400});
    linkedUser=findUserById(userId);
    if(!linkedUser||cleanText(body.passwordSalt,128)!==linkedUser.password_salt||cleanText(body.passwordHash,128)!==linkedUser.password_hash)
     throw Object.assign(new Error('Your account could not be verified. Sign in again or submit as a guest.'),{status:401});
    username=linkedUser.username;email=cleanText(linkedUser.email||body.email,254).toLocaleLowerCase();
   }else{
    username=cleanText(body.username,64);
    email=cleanText(body.email,254).toLocaleLowerCase();
    if(!username||/[\u0000-\u001f]/.test(username))throw Object.assign(new Error('Enter your username or display name.'),{status:400});
   }
   if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email))throw Object.assign(new Error('Enter a valid email address.'),{status:400});
   const id=newId('SUPPORT'),receivedAt=Date.now();
   db.prepare('INSERT INTO support_messages(id,user_id,username,email,topic,message,status,received_at) VALUES(?,?,?,?,?,?,?,?)')
    .run(id,linkedUser?.id||null,username,email,topic,message,'open',receivedAt);
   json(res,201,{ok:true,id,receivedAt});
  }).catch(e=>failed(res,e));return true;
 }
 if(pathname==='/api/chat/messages'){
  if(req.method==='GET'){
   const rows=db.prepare(`SELECT m.id,m.user_id,m.message,m.created_at,u.username,u.name,
    (SELECT value FROM account_local_state s WHERE s.user_id=m.user_id
     AND s.storage_key='kikabet-diamond-challenges-v1:'||m.user_id) AS challenge_state
    FROM general_chat_messages m JOIN users u ON u.id=m.user_id
    WHERE u.blocked=0 ORDER BY m.created_at DESC,m.id DESC LIMIT 100`).all();
   json(res,200,{messages:rows.reverse().map(chatMessageFromRow)});return true;
  }
  if(req.method==='POST'){
   readBody(req).then(body=>{
    const userId=cleanText(body.userId,80),user=validUserId(userId)&&findUserById(userId);
    if(!user)throw Object.assign(new Error('Sign in again to use General Chat.'),{status:401});
    if(user.blocked)throw Object.assign(new Error('This account is blocked.'),{status:403});
    if(!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)
     throw Object.assign(new Error('Sign in again to use General Chat.'),{status:401});
    const text=cleanText(body.text,500);
    if(!text)throw Object.assign(new Error('Write a message before sending.'),{status:400});
    const id=newId('CHAT'),at=Date.now();
    db.prepare('INSERT INTO general_chat_messages(id,user_id,message,created_at) VALUES(?,?,?,?)').run(id,user.id,text,at);
    db.prepare(`DELETE FROM general_chat_messages WHERE id IN
     (SELECT id FROM general_chat_messages ORDER BY created_at DESC,id DESC LIMIT -1 OFFSET 5000)`).run();
    const row=db.prepare(`SELECT m.id,m.user_id,m.message,m.created_at,u.username,u.name,
     (SELECT value FROM account_local_state s WHERE s.user_id=m.user_id
      AND s.storage_key='kikabet-diamond-challenges-v1:'||m.user_id) AS challenge_state
     FROM general_chat_messages m JOIN users u ON u.id=m.user_id WHERE m.id=?`).get(id);
    json(res,201,{message:chatMessageFromRow(row)});
   }).catch(e=>failed(res,e));return true;
  }
  json(res,405,{error:'Method not allowed.'},{Allow:'GET, POST'});return true;
 }
 if(pathname==='/api/storage'){json(res,req.method==='GET'?200:200,req.method==='GET'?{storage:null}:{ok:true,skipped:true});return true;}
 if(pathname==='/admin-world'||pathname==='/admin-world/'){res.writeHead(302,{Location:'/admin.html'});res.end();return true;}
 if(pathname==='/api/public/catalog'&&req.method==='GET'){json(res,200,publicCatalog());return true;}
 if(!pathname.startsWith('/api/admin/')&&!pathname.startsWith('/api/account/'))return false;
 if(pathname==='/api/admin/login'&&req.method==='POST'){readBody(req).then(body=>{const ip=req.socket.remoteAddress||'local',record=loginFailures.get(ip)||{count:0,lockedUntil:0};if(record.lockedUntil>Date.now())return json(res,429,{error:'Too many attempts. Wait a few minutes.'});if(!adminCredentialOk(body)){record.count++;if(record.count>=5){record.count=0;record.lockedUntil=Date.now()+5*60*1000;}loginFailures.set(ip,record);return json(res,401,{error:process.env.ADMIN_PASSWORD?'Username or password is incorrect.':'Set ADMIN_PASSWORD before starting the server; insecure passwords are disabled.'});}loginFailures.delete(ip);const token=signSession(Date.now()+SESSION_MS);json(res,200,{ok:true},{'Set-Cookie':`kika_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_MS/1000}`});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/logout'&&req.method==='POST'){json(res,200,{ok:true},{'Set-Cookie':'kika_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'});return true;}
 if(pathname.startsWith('/api/admin/')&&!authorized(req)){json(res,401,{error:'Admin sign-in required.'});return true;}
 if(pathname==='/api/admin/gmail'&&req.method==='GET'){try{const g=gmail.load();json(res,200,{email:g?.email||'',clientId:g?.clientId||'',connected:!!g?.refreshToken,redirectUri:gmail.redirectUri()});}catch(e){failed(res,e);}return true;}
 if(pathname==='/api/admin/gmail/connect'&&req.method==='POST'){readBody(req).then(body=>{
  const origin=req.headers.origin;if(!origin||origin!==new URL(gmail.redirectUri()).origin)throw Object.assign(new Error('Invalid request origin.'),{status:403});
  const email=cleanText(body.email,120).toLowerCase(),clientId=cleanText(body.clientId,200),secret=typeof body.clientSecret==='string'?body.clientSecret.trim():'';
  if(!/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)||!clientId.endsWith('.apps.googleusercontent.com')||!secret||secret.length>300)throw Object.assign(new Error('Enter a valid sender email, complete Google client ID and client secret.'),{status:400});
  const state=crypto.randomBytes(32).toString('base64url'),binding=crypto.createHash('sha256').update(cookies(req).kika_admin).digest('hex');
  gmail.save({email,clientId,clientSecret:secret,stateHash:crypto.createHash('sha256').update(state).digest('hex'),binding,stateExpires:Date.now()+600000});
  const qs=new URLSearchParams({client_id:clientId,redirect_uri:gmail.redirectUri(),response_type:'code',scope:'openid email https://www.googleapis.com/auth/gmail.send',access_type:'offline',prompt:'consent',state});
  json(res,200,{url:'https://accounts.google.com/o/oauth2/v2/auth?'+qs});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/gmail/callback'&&req.method==='POST'){readBody(req).then(async body=>{
  const origin=req.headers.origin;if(!origin||origin!==new URL(gmail.redirectUri()).origin)throw Object.assign(new Error('Invalid request origin.'),{status:403});
  const g=gmail.load(),state=cleanText(body.state,100),binding=crypto.createHash('sha256').update(cookies(req).kika_admin).digest('hex');
  if(!g||!state||!g.stateHash||g.stateHash!==crypto.createHash('sha256').update(state).digest('hex')||g.binding!==binding||g.stateExpires<Date.now())throw Object.assign(new Error('Google connection expired. Start again.'),{status:400});
  const refreshToken=await gmail.exchange(cleanText(body.code,2048),g);delete g.stateHash;delete g.binding;delete g.stateExpires;g.refreshToken=refreshToken;gmail.save(g);json(res,200,{connected:true,email:g.email});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/state'&&req.method==='GET'){const users=db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(userFromRow);json(res,200,{users,purchases:listRequests('purchase'),withdrawals:listRequests('withdrawal'),walletChanges:listWalletChanges(),supportMessages:listSupportMessages(),catalog:listCatalog(),llmsContent:getState('site:llms-content',DEFAULT_LLMS_CONTENT),settings:{withdrawalMinimum:Number(setting('withdrawalMinimum',MIN_WITHDRAWAL_DEFAULT)),diamondRate:Number(setting('diamondRate',DEFAULT_RATE))},audit:listAudit()});return true;}
 if(pathname==='/api/admin/llms-content'&&req.method==='POST'){readBody(req).then(body=>{if(typeof body.content!=='string'||Buffer.byteLength(body.content,'utf8')>24000)throw Object.assign(new Error('llms.txt notes must be plain text up to 24 KB.'),{status:400});const content=body.content;putState('site:llms-content',content);afterCommit(purgeSeoCache);audit('llms_content_updated',{characters:content.length});json(res,200,{content});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/catalog'&&req.method==='POST'){readBody(req).then(body=>{const catalog=validateCatalog(body);const {writeCatalog}=require('./database.cjs');writeCatalog(catalog);afterCommit(purgeSeoCache);audit('catalog_updated',{games:catalog.games.length});json(res,200,{catalog:listCatalog()});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/settings'&&req.method==='POST'){readBody(req).then(body=>{const minimum=validAmount(body.withdrawalMinimum);if(!minimum)throw Object.assign(new Error('Enter a positive whole-number minimum.'),{status:400});setSetting('withdrawalMinimum',minimum);afterCommit(purgeSeoCache);audit('withdrawal_minimum_changed',{amount:minimum});json(res,200,{settings:{withdrawalMinimum:minimum,diamondRate:Number(setting('diamondRate',DEFAULT_RATE))}});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/users/action'&&req.method==='POST'){readBody(req).then(body=>{const row=findUserByName(body.username);if(!row)throw Object.assign(new Error('Username not found. Ask the user to sign in once on this local app first.'),{status:404});let patch={};if(body.action==='block'||body.action==='unblock'){patch.blocked=body.action==='block';audit(body.action==='block'?'user_blocked':'user_unblocked',{username:row.username});}else if(body.action==='award'){const amount=validAmount(body.amount);if(!amount)throw Object.assign(new Error('Enter a positive whole-number diamond amount.'),{status:400});const before=Number(row.diamonds)||0;patch.diamonds=Math.min(1_000_000_000_000,before+amount);recordWalletCredit(row.id,patch.diamonds-before,'Admin diamond award',`admin:${newId('KIKA-A')}`);audit('diamonds_awarded',{username:row.username,amount:patch.diamonds-before});}else throw Object.assign(new Error('Unknown user action.'),{status:400});const user=userFromRow(updateUser(row,patch));json(res,200,{user});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/support-messages/status'&&req.method==='POST'){readBody(req).then(body=>{const id=cleanText(body.id,100),status=body.status;if(!id||!['open','resolved'].includes(status))throw Object.assign(new Error('Choose a valid support message and status.'),{status:400});const row=db.prepare('SELECT id FROM support_messages WHERE id=?').get(id);if(!row)throw Object.assign(new Error('Support message not found.'),{status:404});const resolvedAt=status==='resolved'?Date.now():null;db.prepare('UPDATE support_messages SET status=?,resolved_at=? WHERE id=?').run(status,resolvedAt,id);audit(status==='resolved'?'support_message_resolved':'support_message_reopened',{id});json(res,200,{ok:true,id,status,resolvedAt});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/users/delete'&&req.method==='POST'){
  readBody(req).then(body=>{
   const id=cleanText(body.id,80);
   if(!validUserId(id))throw Object.assign(new Error('Select a valid user account.'),{status:400});
   const row=findUserById(id);
   if(!row)throw Object.assign(new Error('User account not found.'),{status:404});
   db.exec('BEGIN IMMEDIATE');
   try{
    db.prepare('INSERT INTO deleted_accounts(id,deleted_at) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET deleted_at=excluded.deleted_at').run(deletedAccountDigest(row.id),Date.now());
    db.prepare('DELETE FROM requests WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM wallet_credits WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM game_plays WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM game_ratings WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM withdrawal_wallet_requests WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM account_local_state WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM general_chat_messages WHERE user_id=?').run(row.id);
    db.prepare('DELETE FROM support_messages WHERE user_id=?').run(row.id);
    purgeDeviceSnapshots(row);
    purgeServerAccountActivity(row);
    purgeRelatedAudit(row);
    db.prepare('DELETE FROM users WHERE id=?').run(row.id);
    audit('user_deleted',{activityPurged:true});
    db.exec('COMMIT');
   }catch(e){db.exec('ROLLBACK');throw e;}
   try{db.exec('PRAGMA wal_checkpoint(TRUNCATE); VACUUM;');}catch(error){console.warn('Database compaction after account deletion was deferred:',error.message);}
   json(res,200,{ok:true,id:row.id});
  }).catch(e=>failed(res,e));
  return true;
 }
 if(pathname==='/api/admin/requests/delete'&&req.method==='POST'){readBody(req).then(body=>{const kind=body.kind,id=cleanText(body.id,80);if(!['purchase','withdrawal'].includes(kind)||!id)throw Object.assign(new Error('Select a valid request.'),{status:400});const row=db.prepare('SELECT status,user_id FROM requests WHERE id=? AND kind=?').get(id,kind);if(!row)throw Object.assign(new Error('Request not found.'),{status:404});if(row.status!=='rejected')throw Object.assign(new Error('Only rejected requests can be deleted.'),{status:409});db.exec('BEGIN IMMEDIATE');try{db.prepare("DELETE FROM requests WHERE id=? AND kind=? AND status='rejected'").run(id,kind);audit('rejected_request_deleted',{id,kind,userId:row.user_id});db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}json(res,200,{ok:true,id,kind});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/wallet-changes/decision'&&req.method==='POST'){readBody(req).then(body=>{const id=cleanText(body.id,100),action=body.action;if(!id||!['approve','reject'].includes(action))throw Object.assign(new Error('Choose a wallet request and approve or reject it.'),{status:400});const row=db.prepare('SELECT * FROM withdrawal_wallet_requests WHERE id=?').get(id);if(!row)throw Object.assign(new Error('Wallet request not found.'),{status:404});if(row.status!=='pending')throw Object.assign(new Error('This wallet request has already been reviewed.'),{status:409});const user=findUserById(row.user_id);if(!user)throw Object.assign(new Error('Account record is missing.'),{status:404});const now=Date.now();db.exec('BEGIN IMMEDIATE');try{if(action==='approve'){const profile=profileFromRow(user);profile.usdtNetwork=row.network;profile.usdtAddress=row.address;db.prepare('UPDATE users SET profile_json=?,updated_at=? WHERE id=?').run(JSON.stringify(profile),now,user.id);}db.prepare('UPDATE withdrawal_wallet_requests SET status=?,updated_at=?,reviewed_at=?,admin_note=? WHERE id=? AND status=\'pending\'').run(action==='approve'?'approved':'rejected',now,now,cleanText(body.note,300),id);audit(`withdrawal_wallet_${action}`,{id,username:user.username,network:row.network});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}json(res,200,{ok:true,id,status:action==='approve'?'approved':'rejected'});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/requests/decision'&&req.method==='POST'){readBody(req).then(body=>{const kind=body.kind,action=body.action,id=cleanText(body.id,80);if(!['purchase','withdrawal'].includes(kind)||!id)throw Object.assign(new Error('Invalid request.'),{status:400});const row=db.prepare('SELECT data_json FROM requests WHERE id=? AND kind=?').get(id,kind);if(!row)throw Object.assign(new Error('Request not found.'),{status:404});const item=JSON.parse(row.data_json);if(item.status!=='pending'&&!(kind==='withdrawal'&&item.status==='approved'&&['paid','reject'].includes(action)))throw Object.assign(new Error('This request has already been reviewed.'),{status:409});const user=findUserById(item.userId);if(!user)throw Object.assign(new Error('Account record is missing.'),{status:404});let diamonds=Number(user.diamonds);
 const now=Date.now();db.exec('BEGIN IMMEDIATE');try{if(kind==='purchase'){if(!['approve','reject'].includes(action))throw Object.assign(new Error('Choose approve or reject.'),{status:400});item.status=action==='approve'?'approved':'rejected';item.reviewedAt=now;item.adminNote=cleanText(body.note,300);if(action==='approve'){const before=diamonds;diamonds=Math.min(1_000_000_000_000,diamonds+Number(item.diamonds));recordWalletCredit(user.id,diamonds-before,`Diamond pack · ${item.packName||'Diamond pack'}`,`purchase:${item.id}`,now);}}
 else{if(!['approve','reject','paid'].includes(action))throw Object.assign(new Error('Choose approve, reject, or paid.'),{status:400});if(action==='paid'&&item.status!=='approved')throw Object.assign(new Error('Approve the request before marking it paid.'),{status:409});item.status=action==='paid'?'paid':action==='approve'?'approved':'rejected';item.reviewedAt=now;item.adminNote=cleanText(body.note,300);if(action==='approve'){item.approvedAt=now;item.paymentWindowBusinessDays=7;item.paymentDueAt=addBusinessDays(now,7);}if(action==='reject'){diamonds=Math.min(1_000_000_000_000,diamonds+Number(item.diamonds));item.refundedAt=now;}}
 item.updatedAt=now;db.prepare('UPDATE users SET diamonds=?,updated_at=? WHERE id=?').run(diamonds,now,user.id);replaceRequest(item,kind);audit(`${kind}_${action}`,{id,username:user.username,amount:item.diamonds});db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}json(res,200,{request:item,user:{id:user.id,diamonds}});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/admin/assets'&&req.method==='GET'){json(res,200,{assets:assetNames().filter(n=>/\.(webp|png|jpe?g|svg)$/i.test(n)).sort()});return true;}
 if(pathname==='/api/account/deleted-status'&&req.method==='POST'){readBody(req).then(body=>{if(!validUserId(body.id))throw Object.assign(new Error('Invalid local account.'),{status:400});json(res,200,{deleted:isDeletedAccount(body.id)});}).catch(e=>failed(res,e));return true;}
 // Presence is shared across browsers. Every authenticated tab has its own lease;
 // it expires 10 minutes after its last heartbeat. Never accept another user's ID.
 if(pathname==='/api/account/messages'&&req.method==='POST'){readBody(req).then(body=>{
  const userId=cleanText(body.userId,80),user=validUserId(userId)&&findUserById(userId);
  if(!user||isDeletedAccount(userId)||!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)
   throw Object.assign(new Error('Sign in again to use private messages.'),{status:401});
  if(user.blocked)throw Object.assign(new Error('This account is blocked.'),{status:403});
  const action=cleanText(body.action,24)||'list',now=Date.now(),peerId=cleanText(body.peerId,80);
  const peer=peerId&&validUserId(peerId)?findUserById(peerId):null;
  const isBlocked=(a,b)=>!!db.prepare('SELECT 1 FROM direct_message_blocks WHERE user_id=? AND blocked_user_id=?').get(a,b);
  const getPermission=(fromId,toId)=>{
   if(isBlocked(fromId,toId)||isBlocked(toId,fromId))return {ok:false,reason:'Messaging is blocked between these accounts.'};
   const first=db.prepare(`SELECT from_user_id FROM direct_messages WHERE (from_user_id=? AND to_user_id=?) OR (from_user_id=? AND to_user_id=?) ORDER BY created_at,id LIMIT 1`).get(fromId,toId,toId,fromId);
   if(!first)return {ok:true};
   const opener=first.from_user_id;
   const replied=!!db.prepare('SELECT 1 FROM direct_messages WHERE from_user_id=? AND to_user_id=? LIMIT 1').get(opener===fromId?toId:fromId,opener);
   if(replied||fromId!==opener)return {ok:true};
   const sent=Number(db.prepare('SELECT COUNT(*) n FROM direct_messages WHERE from_user_id=? AND to_user_id=?').get(opener,opener===fromId?toId:fromId).n)||0;
   return sent>=3?{ok:false,reason:'3 of 3 messages sent. Waiting for their reply.'}:{ok:true};
  };
  if(action==='typing'){
   if(!peer||peer.id===user.id||peer.blocked)throw Object.assign(new Error('Choose an available player.'),{status:400});
   if(isBlocked(user.id,peer.id)||isBlocked(peer.id,user.id))throw Object.assign(new Error('Messaging is blocked between these accounts.'),{status:403});
   const tabId=cleanText(body.tabId,80);
   if(!/^[a-zA-Z0-9_-]{8,80}$/.test(tabId))throw Object.assign(new Error('Invalid browser tab.'),{status:400});
   db.prepare('DELETE FROM direct_message_typing WHERE expires_at<=?').run(now);
   if(body.typing===true)db.prepare(`INSERT INTO direct_message_typing(user_id,peer_id,tab_id,updated_at,expires_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,peer_id,tab_id) DO UPDATE SET updated_at=excluded.updated_at,expires_at=excluded.expires_at`).run(user.id,peer.id,tabId,now,now+15000);
   else db.prepare('DELETE FROM direct_message_typing WHERE user_id=? AND peer_id=? AND tab_id=?').run(user.id,peer.id,tabId);
   json(res,200,{ok:true});return;
  }
  if(action==='block'){
   if(!peer||peer.id===user.id)throw Object.assign(new Error('Choose a valid player to block.'),{status:400});
   if(body.blocked===true)db.prepare('INSERT OR IGNORE INTO direct_message_blocks(user_id,blocked_user_id,created_at) VALUES(?,?,?)').run(user.id,peer.id,now);
   else db.prepare('DELETE FROM direct_message_blocks WHERE user_id=? AND blocked_user_id=?').run(user.id,peer.id);
   const blockedPeers=db.prepare('SELECT blocked_user_id FROM direct_message_blocks WHERE user_id=?').all(user.id).map(row=>row.blocked_user_id);
   json(res,200,{ok:true,blockedPeers});return;
  }
  if(action==='send'){
   if(!peer||peer.id===user.id||peer.blocked)throw Object.assign(new Error('Choose an available player.'),{status:400});
   const text=cleanText(body.text,1000);
   if(!text)throw Object.assign(new Error('Write a message before sending.'),{status:400});
   const permission=getPermission(user.id,peer.id);
   if(!permission.ok)throw Object.assign(new Error(permission.reason),{status:409});
   const id=newId('DM'),lastAt=Number(db.prepare(`SELECT MAX(created_at) AS at FROM direct_messages WHERE (from_user_id=? AND to_user_id=?) OR (from_user_id=? AND to_user_id=?)`).get(user.id,peer.id,peer.id,user.id)?.at)||0,at=Math.max(now,lastAt+1);
   db.prepare('INSERT INTO direct_messages(id,from_user_id,to_user_id,message,created_at) VALUES(?,?,?,?,?)').run(id,user.id,peer.id,text,at);
   const row=db.prepare('SELECT id,from_user_id,to_user_id,message,created_at,read_at FROM direct_messages WHERE id=?').get(id);
   json(res,201,{message:{id:row.id,from:row.from_user_id,to:row.to_user_id,text:row.message,at:Number(row.created_at),readAt:null}});return;
  }
  if(action!=='list')throw Object.assign(new Error('Unknown private-message action.'),{status:400});
  if(peerId){
   if(!peer||peer.id===user.id)throw Object.assign(new Error('Choose a valid conversation.'),{status:400});
   db.prepare('UPDATE direct_messages SET read_at=? WHERE from_user_id=? AND to_user_id=? AND read_at IS NULL').run(now,peer.id,user.id);
  }
  // Preserve this authenticated account's old browser-only blocks.
  const legacyBlocks=Array.isArray(body.legacyBlocks)?body.legacyBlocks.slice(0,500):[];
  for(const blockedId of legacyBlocks){const targetId=cleanText(blockedId,80);if(validUserId(targetId)&&targetId!==user.id&&findUserById(targetId))db.prepare('INSERT OR IGNORE INTO direct_message_blocks(user_id,blocked_user_id,created_at) VALUES(?,?,?)').run(user.id,targetId,now);}
  // Import only this authenticated account's old browser-saved outbox. The server
  // never accepts a client claim that another account sent a legacy message.
  const legacy=Array.isArray(body.legacyMessages)?body.legacyMessages.slice(0,1000):[];
  let imported=0;
  legacy.sort((a,b)=>(Number(a?.at)||0)-(Number(b?.at)||0)||String(a?.id||'').localeCompare(String(b?.id||'')));
  for(const item of legacy){
   const id=cleanText(item?.id,100),to=cleanText(item?.to,80),text=cleanText(item?.text,1000),target=validUserId(to)&&findUserById(to),stamp=Number(item?.at);
   if(!/^[a-zA-Z0-9_-]{8,100}$/.test(id)||item?.from!==user.id||!target||target.id===user.id||target.blocked||!text||!Number.isFinite(stamp)||db.prepare('SELECT 1 FROM direct_messages WHERE id=?').get(id))continue;
   if(!getPermission(user.id,target.id).ok)continue;
   const legacyAt=Math.max(0,Math.min(now,Math.trunc(stamp))),lastAt=Number(db.prepare(`SELECT MAX(created_at) AS at FROM direct_messages WHERE (from_user_id=? AND to_user_id=?) OR (from_user_id=? AND to_user_id=?)`).get(user.id,target.id,target.id,user.id)?.at)||0,at=Math.max(legacyAt,lastAt+1);
   db.prepare('INSERT OR IGNORE INTO direct_messages(id,from_user_id,to_user_id,message,created_at) VALUES(?,?,?,?,?)').run(id,user.id,target.id,text,at);
   imported++;
  }
  db.prepare('DELETE FROM direct_message_typing WHERE expires_at<=?').run(now);
  const messages=db.prepare(`SELECT id,from_user_id,to_user_id,message,created_at,read_at FROM direct_messages WHERE from_user_id=? OR to_user_id=? ORDER BY created_at DESC,id DESC LIMIT 1000`).all(user.id,user.id).reverse().map(row=>({id:row.id,from:row.from_user_id,to:row.to_user_id,text:row.message,at:Number(row.created_at),readAt:row.read_at===null?null:Number(row.read_at)}));
  const unreadCount=Number(db.prepare('SELECT COUNT(*) n FROM direct_messages WHERE to_user_id=? AND read_at IS NULL').get(user.id).n)||0;
  const blockedPeers=db.prepare('SELECT blocked_user_id FROM direct_message_blocks WHERE user_id=?').all(user.id).map(row=>row.blocked_user_id);
  const typingPeers=db.prepare('SELECT user_id,MAX(updated_at) AS at FROM direct_message_typing WHERE peer_id=? AND expires_at>? GROUP BY user_id').all(user.id,now).map(row=>({userId:row.user_id,at:Number(row.at)}));
  json(res,200,{messages,unreadCount,blockedPeers,typingPeers,imported,serverTime:now});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/presence'&&req.method==='POST'){readBody(req).then(body=>{
  const userId=cleanText(body.userId,80), user=validUserId(userId)&&findUserById(userId);
  if(!user||user.blocked||isDeletedAccount(userId)||!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)
   throw Object.assign(new Error('Sign in again to use presence.'),{status:401});
  const tabId=cleanText(body.tabId,80);
  if(!/^[a-zA-Z0-9_-]{8,80}$/.test(tabId))throw Object.assign(new Error('Invalid tab.'),{status:400});
  const now=Date.now(), cutoff=now-10*60*1000;
  if(body.readOnly!==true){
   db.prepare('DELETE FROM user_presence WHERE seen_at<=?').run(cutoff);
   if(body.leave===true)db.prepare('DELETE FROM user_presence WHERE user_id=? AND tab_id=?').run(userId,tabId);
   else db.prepare('INSERT INTO user_presence(user_id,tab_id,seen_at) VALUES(?,?,?) ON CONFLICT(user_id,tab_id) DO UPDATE SET seen_at=excluded.seen_at').run(userId,tabId,now);
  }
  if(body.readOnly!==true&&typeof body.visible==='boolean')db.prepare('INSERT INTO presence_preferences(user_id,visible) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET visible=excluded.visible').run(userId,body.visible?1:0);
  if(body.leave===true){json(res,200,{ok:true});return;}
  const rows=db.prepare(`SELECT u.id,u.username,u.name,u.profile_json,MAX(p.seen_at) AS last_seen, pref.visible
   FROM users u LEFT JOIN user_presence p ON p.user_id=u.id AND p.seen_at>?
   LEFT JOIN presence_preferences pref ON pref.user_id=u.id
   WHERE u.blocked=0 GROUP BY u.id ORDER BY u.username_key`).all(cutoff);
  const players=rows.map(row=>{
   const profile=profileFromRow(row), visible=row.visible===null||row.visible===undefined ? profile.preferences?.showOnlineStatus!==false : !!row.visible;
   return {id:row.id,username:row.username,name:row.name,visible,lastSeen:visible&&row.last_seen?Number(row.last_seen):null};
  });
  json(res,200,{serverTime:now,players});
 }).catch(e=>failed(res,e));return true;}
 if((pathname==='/api/account/state/read'||pathname==='/api/account/state')&&req.method==='POST'){readBody(req).then(body=>{
  const userId=cleanText(body.userId,80),user=validUserId(userId)&&findUserById(userId);
  if(!user)throw Object.assign(new Error('Account not found. Sign in again to sync your progress.'),{status:404});
  if(isDeletedAccount(userId))throw Object.assign(new Error('This account was deleted by an admin.'),{status:403});
  if(user.blocked)throw Object.assign(new Error('This account is blocked. Contact support.'),{status:403});
  if(!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)throw Object.assign(new Error('Sign in again before syncing account progress.'),{status:401});
  if(pathname==='/api/account/state/read'){
   const state=Object.fromEntries(db.prepare('SELECT storage_key,value FROM account_local_state WHERE user_id=?').all(userId).map(row=>[row.storage_key,row.value]));
   json(res,200,{state});return;
  }
  const state=body.state,deletedKeys=Array.isArray(body.deletedKeys)?body.deletedKeys:[];
  if(!state||typeof state!=='object'||Array.isArray(state)||Object.keys(state).length>1200||deletedKeys.length>1200)throw Object.assign(new Error('Invalid or oversized account progress.'),{status:413});
  const belongsToAccount=key=>typeof key==='string'&&key.length<=300&&(key.endsWith(`:${userId}`)||key.endsWith(`_${userId}`));
  const entries=Object.entries(state);
  if(entries.some(([key,value])=>!belongsToAccount(key)||typeof value!=='string'||Buffer.byteLength(value,'utf8')>500000)||deletedKeys.some(key=>!belongsToAccount(key)))throw Object.assign(new Error('Invalid account progress keys or values.'),{status:400});
  db.exec('BEGIN IMMEDIATE');
  try{
   const remove=db.prepare('DELETE FROM account_local_state WHERE user_id=? AND storage_key=?');
   const save=db.prepare('INSERT INTO account_local_state(user_id,storage_key,value,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,storage_key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at');
   const challengeKey=`kikabet-diamond-challenges-v1:${userId}`;
   for(const key of new Set(deletedKeys))if(key!==challengeKey)remove.run(userId,key);
   const now=Date.now();
   for(const [key,value] of entries){
    let nextValue=value;
    if(key===challengeKey){
     try{
      const oldValue=db.prepare('SELECT value FROM account_local_state WHERE user_id=? AND storage_key=?').get(userId,key)?.value;
      if(oldValue)nextValue=JSON.stringify(mergeChallengeProgress(JSON.parse(oldValue),JSON.parse(value)));
     }catch{}
    }
    save.run(userId,key,nextValue,now);
   }
   db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
  json(res,200,{ok:true});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/login'&&req.method==='POST'){readBody(req).then(async body=>{
  const ip=req.socket.remoteAddress||'local',attempt=accountRecoveryFailures.get(ip)||{count:0,lockedUntil:0};
  if(attempt.lockedUntil>Date.now())throw Object.assign(new Error('Too many sign-in attempts. Wait a few minutes.'),{status:429});
  const identifier=cleanText(body.identifier,120),password=typeof body.password==='string'?body.password:'';
  if(!identifier||!password||password.length>200)throw Object.assign(new Error('Enter your username or email and password.'),{status:400});
  const user=identifier.includes('@')?findUserByEmail(identifier):findUserByName(identifier);
  if(!user){attempt.count++;if(attempt.count>=6){attempt.count=0;attempt.lockedUntil=Date.now()+5*60*1000;}accountRecoveryFailures.set(ip,attempt);throw Object.assign(new Error('No server account was found for that username or email.'),{status:404});}
  if(!await accountPasswordMatches(password,user)){attempt.count++;if(attempt.count>=6){attempt.count=0;attempt.lockedUntil=Date.now()+5*60*1000;}accountRecoveryFailures.set(ip,attempt);throw Object.assign(new Error('Username/email or password is incorrect.'),{status:401});}
  accountRecoveryFailures.delete(ip);
  if(user.blocked)throw Object.assign(new Error('This account is blocked. Contact support.'),{status:403});
  json(res,200,authUserFromRow(user));
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/register/start'&&req.method==='POST'){readBody(req).then(async body=>{
  const name=cleanText(body.name,60),username=cleanText(body.username,32),email=cleanText(body.email,120).toLowerCase(),country=cleanText(body.country,80),password=typeof body.password==='string'?body.password:'';
  if(!name||!/^[a-z0-9]{3,20}$/.test(username)||!country)throw Object.assign(new Error('Enter your name, country and a username of 3–20 lowercase letters or numbers.'),{status:400});
  if(!/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))throw Object.assign(new Error('Enter a valid email address.'),{status:400});
  if(password.length<8||password.length>200)throw Object.assign(new Error('Use a password between 8 and 200 characters.'),{status:400});
  const g=gmail.load();if(!g?.refreshToken)throw Object.assign(new Error('Email verification is not configured. Please contact the administrator.'),{status:503});
  if(findUserByName(username)||findUserByEmail(email))throw Object.assign(new Error('Username or email is already registered. Sign in instead.'),{status:409});
  const now=Date.now(), limitKeys=[['email:'+email,5],['ip:'+(req.socket.remoteAddress||'unknown'),20]];
  const hashed=limitKeys.map(([v,max])=>({key:crypto.createHmac('sha256',gmail.key()).update(v).digest('hex'),max}));
  for(const item of hashed){const r=db.prepare('SELECT * FROM signup_limits WHERE key=?').get(item.key);if(r&&now-r.window_at<3600000&&(r.count>=item.max||(item.max===5&&now-r.last_at<60000)))throw Object.assign(new Error('Please wait before requesting another code.'),{status:429});}
  const profile=body.profile&&typeof body.profile==='object'&&!Array.isArray(body.profile)?{...body.profile}:{};delete profile.password;delete profile.passwordHash;delete profile.passwordSalt;delete profile.usdtNetwork;delete profile.usdtAddress;delete profile.referredBy;delete profile.referredAt;delete profile.referralRewardStatus;delete profile.referralRewardAmount;delete profile.referralRewardDueAt;delete profile.referralRewardPaidAmount;delete profile.referralCode;profile.country=country;profile._signupReferralCode=/^KIKA-[A-F0-9]{8}$/i.test(String(body.referralCode||''))?String(body.referralCode).toUpperCase():'';
  if(Buffer.byteLength(JSON.stringify(profile))>16000)throw Object.assign(new Error('Account profile is too large.'),{status:413});
  const salt=crypto.randomBytes(16).toString('hex'),passwordHash=await hashAccountPassword(password,salt),token=crypto.randomBytes(32).toString('base64url'),tokenHash=crypto.createHash('sha256').update(token).digest('hex'),code=String(crypto.randomInt(0,1000000)).padStart(6,'0'),codeHash=crypto.createHmac('sha256',gmail.key()).update(tokenHash+':'+code).digest('hex');
  db.prepare('DELETE FROM signup_pending WHERE email=? OR expires_at<?').run(email,now);
  db.prepare('DELETE FROM signup_limits WHERE window_at<?').run(now-3600000);
  for(const item of hashed)db.prepare('INSERT INTO signup_limits(key,window_at,count,last_at) VALUES(?,?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1,last_at=excluded.last_at').run(item.key,now,now);
  db.prepare('INSERT INTO signup_pending(token_hash,email,username,name,password_salt,password_hash,profile_json,code_hash,expires_at,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(tokenHash,email,username,name,salt,passwordHash,JSON.stringify(profile),codeHash,now+300000,now);
  afterCommit(()=>gmail.send(g,email,code),true);json(res,200,{token,expiresIn:300});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/register'&&req.method==='POST'){readBody(req).then(body=>{
  const token=cleanText(body.token,100),code=cleanText(body.code,20),now=Date.now();
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)||!/^\d{6}$/.test(code))throw Object.assign(new Error('Enter your six-digit verification code.'),{status:400});
  const tokenHash=crypto.createHash('sha256').update(token).digest('hex'),p=db.prepare('SELECT * FROM signup_pending WHERE token_hash=?').get(tokenHash);
  if(!p||p.expires_at<=now||p.attempts>=5)throw Object.assign(new Error('Code expired or invalid. Request a new code.'),{status:400});
  const actual=crypto.createHmac('sha256',gmail.key()).update(tokenHash+':'+code).digest('hex');
  if(!crypto.timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(p.code_hash,'hex'))){db.prepare('UPDATE signup_pending SET attempts=attempts+1 WHERE token_hash=?').run(tokenHash);json(res,400,{error:'Incorrect code. After 5 attempts, request a new code.'});return;}
  if(findUserByName(p.username)||findUserByEmail(p.email))throw Object.assign(new Error('Username or email is already registered. Sign in instead.'),{status:409});
  const id=crypto.randomUUID(),profile=JSON.parse(p.profile_json),referralCode=profile._signupReferralCode;delete profile._signupReferralCode;db.exec('BEGIN IMMEDIATE');try{addUser({id,username:p.username,name:p.name,email:p.email,diamonds:100,blocked:false,createdAt:now,updatedAt:now,passwordSalt:p.password_salt,passwordHash:p.password_hash,profile});referrals.attribute(id,referralCode,now);db.prepare('DELETE FROM signup_pending WHERE token_hash=?').run(tokenHash);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
  json(res,201,authUserFromRow(findUserById(id)));
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/password/reset/start'&&req.method==='POST'){readBody(req).then(body=>{
  const email=cleanText(body.email,120).toLowerCase(),now=Date.now();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Object.assign(new Error('Enter a valid email address.'),{status:400});
  const g=gmail.load();if(!g?.refreshToken)throw Object.assign(new Error('Email is not configured. Please contact support.'),{status:503});
  const limits=[[`reset-email:${email}`,5],[`reset-ip:${req.socket.remoteAddress||'unknown'}`,20]].map(([v,max])=>({key:crypto.createHmac('sha256',gmail.key()).update(v).digest('hex'),max}));
  for(const item of limits){const r=db.prepare('SELECT * FROM signup_limits WHERE key=?').get(item.key);if(r&&now-r.window_at<3600000&&(r.count>=item.max||(item.max===5&&now-r.last_at<60000)))throw Object.assign(new Error('Please wait before requesting another code.'),{status:429});}
  db.prepare('DELETE FROM signup_limits WHERE window_at<?').run(now-3600000);
  for(const item of limits)db.prepare('INSERT INTO signup_limits(key,window_at,count,last_at) VALUES(?,?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1,last_at=excluded.last_at').run(item.key,now,now);
  const token=crypto.randomBytes(32).toString('base64url'),tokenHash=crypto.createHash('sha256').update(token).digest('hex'),user=findUserByEmail(email);
  db.prepare('DELETE FROM password_reset_pending WHERE expires_at<=?').run(now);
  if(user&&!user.blocked){
   let code,codeHash;do{code='R'+crypto.randomBytes(8).toString('hex').toUpperCase();codeHash=crypto.createHmac('sha256',gmail.key()).update('reset-code:'+code).digest('hex');}while(db.prepare('SELECT code_hash FROM reset_code_registry WHERE code_hash=?').get(codeHash));
   db.prepare('DELETE FROM password_reset_pending WHERE user_id=?').run(user.id);
   db.prepare('INSERT INTO reset_code_registry(code_hash) VALUES(?)').run(codeHash);
   db.prepare('INSERT INTO password_reset_pending(token_hash,user_id,code_hash,expires_at) VALUES(?,?,?,?)').run(tokenHash,user.id,codeHash,now+300000);
   afterCommit(()=>gmail.send(g,email,code,'reset'),true);
  }
  json(res,200,{token,expiresIn:300});
 }).catch(e=>failed(res,e));return true;}
 if((pathname==='/api/account/password/reset/verify'||pathname==='/api/account/password/reset/finish')&&req.method==='POST'){readBody(req).then(async body=>{
  const token=cleanText(body.token,100),code=cleanText(body.code,30).toUpperCase(),now=Date.now();
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)||!/^R[0-9A-F]{16}$/.test(code))throw Object.assign(new Error('Enter the reset code from your email.'),{status:400});
  const tokenHash=crypto.createHash('sha256').update(token).digest('hex'),p=db.prepare('SELECT * FROM password_reset_pending WHERE token_hash=?').get(tokenHash);
  if(!p||p.expires_at<=now||p.attempts>=5)throw Object.assign(new Error('Code expired or invalid. Request a new code.'),{status:400});
  const actual=crypto.createHmac('sha256',gmail.key()).update('reset-code:'+code).digest();
  if(!crypto.timingSafeEqual(actual,Buffer.from(p.code_hash,'hex'))){db.prepare('UPDATE password_reset_pending SET attempts=attempts+1 WHERE token_hash=?').run(tokenHash);json(res,400,{error:'Incorrect code. After 5 attempts, request a new code.'});return;}
  const user=findUserById(p.user_id);if(!user||user.blocked)throw Object.assign(new Error('Code expired or invalid. Request a new code.'),{status:400});
  if(pathname.endsWith('/verify')){json(res,200,{ok:true});return;}
  const password=typeof body.password==='string'?body.password:'';
  if(password.length<8||password.length>200)throw Object.assign(new Error('Use a password between 8 and 200 characters.'),{status:400});
  const salt=crypto.randomBytes(16).toString('hex'),hash=await hashAccountPassword(password,salt);
  db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET password_salt=?,password_hash=?,updated_at=? WHERE id=?').run(salt,hash,now,user.id);db.prepare('DELETE FROM password_reset_pending WHERE user_id=?').run(user.id);audit('account_password_reset',{userId:user.id});db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
  json(res,200,{ok:true});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/sync'&&req.method==='POST'){readBody(req).then(body=>{if(!validUserId(body.id)||!cleanText(body.username,32))throw Object.assign(new Error('Account details are incomplete.'),{status:400});if(isDeletedAccount(body.id))throw Object.assign(new Error('This account was deleted by an admin. Create a new account to continue.'),{status:403});const existing=findUserById(body.id);if(!existing)throw Object.assign(new Error('Account not found. Register with email verification.'),{status:401});if(existing&&cleanText(body.email,120).toLowerCase()!==String(existing.email||'').trim().toLowerCase())throw Object.assign(new Error('Email changes require verification and are not supported yet.'),{status:403});if(existing?.blocked)throw Object.assign(new Error('This account is blocked. Contact the admin to request access.'),{status:403});if(existing?.password_hash&&(cleanText(body.passwordSalt,128)!==existing.password_salt||cleanText(body.passwordHash,128)!==existing.password_hash))throw Object.assign(new Error('Sign in with the account password before syncing profile changes.'),{status:401});const username=cleanText(body.username,32),key=username.replace(/^@/,'').toLocaleLowerCase(),email=cleanText(body.email,120).toLocaleLowerCase();const collision=findUserByName(username);if(collision&&collision.id!==body.id)throw Object.assign(new Error(collision.blocked?'This account is blocked. Contact the admin to request access.':'That username is already registered on this server.'),{status:collision.blocked?403:409});const emailCollision=findUserByEmail(email);if(emailCollision&&emailCollision.id!==body.id)throw Object.assign(new Error(emailCollision.blocked?'This email belongs to a blocked account. Contact the admin.':'This email is already registered on this server.'),{status:emailCollision.blocked?403:409});if(!existing){const safeProfile={...(body.profile&&typeof body.profile==='object'?body.profile:{})};delete safeProfile.usdtNetwork;delete safeProfile.usdtAddress;addUser({id:body.id,username,name:cleanText(body.name,80),email,diamonds:Math.max(0,Math.min(1_000_000_000_000,Number(body.diamonds)||0)),blocked:false,createdAt:Date.now(),updatedAt:Date.now(),passwordSalt:cleanText(body.passwordSalt,128),passwordHash:cleanText(body.passwordHash,128),profile:safeProfile});}else{const incoming={...(body.profile&&typeof body.profile==='object'?body.profile:{})},approved=profileFromRow(existing);incoming.usdtNetwork=approved.usdtNetwork||'';incoming.usdtAddress=approved.usdtAddress||'';db.prepare('UPDATE users SET username=?,username_key=?,name=?,email=?,updated_at=?,password_salt=COALESCE(?,password_salt),password_hash=COALESCE(?,password_hash),profile_json=? WHERE id=?').run(username,key,cleanText(body.name,80),email,Date.now(),cleanText(body.passwordSalt,128)||null,cleanText(body.passwordHash,128)||null,JSON.stringify(incoming),body.id);}const user=findUserById(body.id);json(res,200,userFromRow(user));}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/recover'&&req.method==='POST'){readBody(req).then(async body=>{const ip=req.socket.remoteAddress||'local',attempt=accountRecoveryFailures.get(ip)||{count:0,lockedUntil:0};if(attempt.lockedUntil>Date.now())throw Object.assign(new Error('Too many account recovery attempts. Wait a few minutes.'),{status:429});const username=cleanText(body.username,32),password=typeof body.password==='string'?body.password:'';if(!username||!password||password.length>200)throw Object.assign(new Error('Username or password is not recognized on this server.'),{status:401});const user=findUserByName(username);let matches=false;if(user&&/^[a-f0-9]{32}$/i.test(user.password_salt||'')&&/^[a-f0-9]{64}$/i.test(user.password_hash||'')){const actual=await new Promise((resolve,reject)=>crypto.pbkdf2(password,Buffer.from(user.password_salt,'hex'),150000,32,'sha256',(error,key)=>error?reject(error):resolve(key)));const expected=Buffer.from(user.password_hash,'hex');matches=actual.length===expected.length&&crypto.timingSafeEqual(actual,expected);}if(!matches){attempt.count++;if(attempt.count>=6){attempt.count=0;attempt.lockedUntil=Date.now()+5*60*1000;}accountRecoveryFailures.set(ip,attempt);throw Object.assign(new Error('Username or password is not recognized on this server.'),{status:401});}accountRecoveryFailures.delete(ip);if(user.blocked)throw Object.assign(new Error('This account is blocked. Contact support.'),{status:403});json(res,200,{...userFromRow(user),passwordSalt:user.password_salt});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/referrals'&&req.method==='POST'){readBody(req).then(body=>{
  const row=validUserId(body.id)&&findUserById(body.id);
  if(!row||row.blocked||!row.password_hash||cleanText(body.passwordSalt,128)!==row.password_salt||cleanText(body.passwordHash,128)!==row.password_hash)throw Object.assign(new Error('Sign in to view your referrals.'),{status:401});
  const profile=profileFromRow(row);json(res,200,referrals.dashboard(row.id,profile.referralCode,body.page));
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/transfers'&&req.method==='POST'){readBody(req).then(body=>{
  const userId=cleanText(body.userId,80),sender=validUserId(userId)&&findUserById(userId);
  if(!sender||isDeletedAccount(userId)||!sender.password_hash||cleanText(body.passwordSalt,128)!==sender.password_salt||cleanText(body.passwordHash,128)!==sender.password_hash)
   throw Object.assign(new Error('Sign in again before transferring diamonds.'),{status:401});
  if(sender.blocked)throw Object.assign(new Error('This account is blocked.'),{status:403});
  const action=cleanText(body.action,20),now=Date.now();
  if(action==='lookup'){
   const username=cleanText(body.username,32).replace(/^@/,'');
   if(!username)throw Object.assign(new Error('Enter the buyer’s username.'),{status:400});
   const recipient=findUserByName(username);
   if(!recipient||recipient.blocked)throw Object.assign(new Error('No active server account was found for that username. The player must sign in once to sync their account.'),{status:404});
   if(recipient.id===sender.id)throw Object.assign(new Error('You cannot transfer diamonds to yourself.'),{status:400});
   const amount=validAmount(body.amount);
   if(!amount)throw Object.assign(new Error('Enter a whole number of diamonds, at least 1.'),{status:400});
   const senderBalance=Number(sender.diamonds)||0,recipientBalance=Number(recipient.diamonds)||0;
   if(amount>senderBalance)throw Object.assign(new Error(`You only have ${senderBalance.toLocaleString()} diamonds available on the server wallet.`),{status:400});
   if(recipientBalance+amount>1_000_000_000_000)throw Object.assign(new Error('That player’s wallet cannot hold this many more diamonds.'),{status:400});
   json(res,200,{recipient:{id:recipient.id,username:recipient.username,name:recipient.name||recipient.username,diamonds:recipientBalance},senderBalance});return;
  }
  if(action==='history'){
   const rows=db.prepare(`SELECT t.id,t.sender_user_id,t.recipient_user_id,t.amount,t.created_at,s.username AS sender_username,r.username AS recipient_username
    FROM diamond_transfers t JOIN users s ON s.id=t.sender_user_id JOIN users r ON r.id=t.recipient_user_id
    WHERE t.sender_user_id=? OR t.recipient_user_id=? ORDER BY t.created_at DESC,t.id DESC LIMIT 500`).all(sender.id,sender.id);
   const transfers=rows.map(row=>({id:row.id,type:row.sender_user_id===sender.id?'sent':'received',peer:row.sender_user_id===sender.id?row.recipient_username:row.sender_username,amount:Number(row.amount),at:Number(row.created_at)}));
   json(res,200,{balance:Number(findUserById(sender.id).diamonds)||0,transfers});return;
  }
  if(action!=='send')throw Object.assign(new Error('Choose a valid transfer action.'),{status:400});
  const transferId=cleanText(body.transferId,120),recipientId=cleanText(body.recipientId,80),amount=validAmount(body.amount);
  if(!/^[a-zA-Z0-9_-]{12,120}$/.test(transferId))throw Object.assign(new Error('Invalid transfer reference. Please try again.'),{status:400});
  if(!validUserId(recipientId)||recipientId===sender.id||!amount)throw Object.assign(new Error('Choose a valid player and whole-number amount.'),{status:400});
  const existing=db.prepare('SELECT * FROM diamond_transfers WHERE id=?').get(transferId);
  if(existing){
   if(existing.sender_user_id!==sender.id||existing.recipient_user_id!==recipientId||Number(existing.amount)!==amount)throw Object.assign(new Error('This transfer reference was already used.'),{status:409});
   json(res,200,{ok:true,duplicate:true,transfer:{id:existing.id,amount:Number(existing.amount),at:Number(existing.created_at)},senderBalance:Number(findUserById(sender.id).diamonds)||0,recipientBalance:Number(findUserById(recipientId).diamonds)||0});return;
  }
  db.exec('BEGIN IMMEDIATE');
  try{
   const duplicate=db.prepare('SELECT * FROM diamond_transfers WHERE id=?').get(transferId);
   if(duplicate){
    if(duplicate.sender_user_id!==sender.id||duplicate.recipient_user_id!==recipientId||Number(duplicate.amount)!==amount)throw Object.assign(new Error('This transfer reference was already used.'),{status:409});
    db.exec('COMMIT');
    json(res,200,{ok:true,duplicate:true,transfer:{id:duplicate.id,amount:Number(duplicate.amount),at:Number(duplicate.created_at)},senderBalance:Number(findUserById(sender.id).diamonds)||0,recipientBalance:Number(findUserById(recipientId).diamonds)||0});return;
   }
   const freshSender=findUserById(sender.id),recipient=findUserById(recipientId);
   if(!freshSender||freshSender.blocked||isDeletedAccount(sender.id))throw Object.assign(new Error('Your account is unavailable. Sign in again.'),{status:403});
   if(!recipient||recipient.blocked)throw Object.assign(new Error('The recipient account is unavailable.'),{status:404});
   if(Number(freshSender.diamonds)<amount)throw Object.assign(new Error(`You only have ${Number(freshSender.diamonds).toLocaleString()} diamonds available on the server wallet.`),{status:400});
   if(Number(recipient.diamonds)+amount>1_000_000_000_000)throw Object.assign(new Error('That player’s wallet cannot hold this many more diamonds.'),{status:400});
   const senderUpdate=db.prepare('UPDATE users SET diamonds=ROUND(diamonds-?,2),updated_at=? WHERE id=? AND diamonds>=?').run(amount,now,freshSender.id,amount);
   if(senderUpdate.changes!==1)throw Object.assign(new Error('Your server balance changed. Refresh and try again.'),{status:409});
   const recipientUpdate=db.prepare('UPDATE users SET diamonds=ROUND(diamonds+?,2),updated_at=? WHERE id=? AND diamonds+?<=1000000000000').run(amount,now,recipient.id,amount);
   if(recipientUpdate.changes!==1)throw Object.assign(new Error('The recipient wallet changed. Refresh and try again.'),{status:409});
   db.prepare('INSERT INTO diamond_transfers(id,sender_user_id,recipient_user_id,amount,created_at) VALUES(?,?,?,?,?)').run(transferId,freshSender.id,recipient.id,amount,now);
   audit('diamond_transfer',{id:transferId,senderId:freshSender.id,senderUsername:freshSender.username,recipientId:recipient.id,recipientUsername:recipient.username,amount});
   db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
  json(res,201,{ok:true,transfer:{id:transferId,amount,at:now},senderBalance:Number(findUserById(sender.id).diamonds)||0,recipientBalance:Number(findUserById(recipientId).diamonds)||0});
 }).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/balance'&&req.method==='POST'){readBody(req).then(body=>{const row=validUserId(body.id)&&findUserById(body.id),amount=Number(body.diamonds);if(!row)throw Object.assign(new Error('Account not registered on this local server.'),{status:404});if(row.blocked)throw Object.assign(new Error('This account is blocked.'),{status:403});if(!row.password_hash||cleanText(body.passwordSalt,128)!==row.password_salt||cleanText(body.passwordHash,128)!==row.password_hash)throw Object.assign(new Error('Sign in again before updating your balance.'),{status:401});if(!Number.isFinite(amount)||amount<0||amount>1_000_000_000_000)throw Object.assign(new Error('Invalid wallet amount.'),{status:400});const expected=Number(body.expected),next=Number.isFinite(expected)?Number(row.diamonds)+(amount-expected):amount;const value=Math.max(0,Math.min(1_000_000_000_000,Math.round(next*100)/100));db.prepare('UPDATE users SET diamonds=?,updated_at=? WHERE id=?').run(value,Date.now(),row.id);json(res,200,{diamonds:value});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/password/change'&&req.method==='POST'){readBody(req).then(body=>{const userId=cleanText(body.userId,80),user=validUserId(userId)&&findUserById(userId);if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Account not found. Sign in again.'),{status:user?.blocked?403:401});if(!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)throw Object.assign(new Error('Your current password is not valid on this server.'),{status:401});const salt=cleanText(body.newPasswordSalt,128),hash=cleanText(body.newPasswordHash,128);if(!/^[a-f0-9]{32}$/i.test(salt)||!/^[a-f0-9]{64}$/i.test(hash))throw Object.assign(new Error('The new password could not be saved securely.'),{status:400});db.prepare('UPDATE users SET password_salt=?,password_hash=?,updated_at=? WHERE id=?').run(salt,hash,Date.now(),userId);audit('account_password_changed',{username:user.username});json(res,200,{ok:true});}).catch(e=>failed(res,e));return true;}
 if((pathname==='/api/account/wallet/status'||pathname==='/api/account/wallet/change')&&req.method==='POST'){readBody(req).then(body=>{const userId=cleanText(body.userId,80);let user=validUserId(userId)&&findUserById(userId);if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Account not found. Sign in again.'),{status:user?.blocked?403:401});if(!user.password_hash||cleanText(body.passwordSalt,128)!==user.password_salt||cleanText(body.passwordHash,128)!==user.password_hash)throw Object.assign(new Error('Sign in again before managing your withdrawal wallet.'),{status:401});let approved=profileFromRow(user),pending=null,latest=null;
  if(pathname==='/api/account/wallet/change'){const network=cleanText(body.network,10),address=cleanText(body.address,128);if((network&&!['TRC20','ERC20','BEP20'].includes(network))||(address&&!/^[A-Za-z0-9]{20,128}$/.test(address))||!!network!==!!address)throw Object.assign(new Error('Choose a supported network and enter its matching address.'),{status:400});const nextNetwork=network,nextAddress=address,oldNetwork=cleanText(approved.usdtNetwork,10),oldAddress=cleanText(approved.usdtAddress,128),sameAsApproved=nextNetwork===oldNetwork&&nextAddress===oldAddress,now=Date.now();db.exec('BEGIN IMMEDIATE');try{db.prepare("DELETE FROM withdrawal_wallet_requests WHERE user_id=? AND status='pending'").run(userId);if(!sameAsApproved){const id=newId('WALLET');db.prepare('INSERT INTO withdrawal_wallet_requests(id,user_id,network,address,status,at,updated_at) VALUES(?,?,?,?,?,?,?)').run(id,userId,nextNetwork,nextAddress,'pending',now,now);audit('withdrawal_wallet_change_submitted',{id,username:user.username,network:nextNetwork});}else audit('withdrawal_wallet_change_cancelled',{username:user.username});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}user=findUserById(userId);approved=profileFromRow(user);}
  const rows=db.prepare('SELECT id,network,address,status,at,updated_at,reviewed_at,admin_note FROM withdrawal_wallet_requests WHERE user_id=? ORDER BY at DESC').all(userId);pending=rows.find(item=>item.status==='pending')||null;latest=rows[0]||null;json(res,200,{approved:{network:approved.usdtNetwork||'',address:approved.usdtAddress||''},pending,latest});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/records'&&req.method==='GET'){const userId=url.searchParams.get('id');json(res,200,{purchases:listRequests('purchase').filter(x=>x.userId===userId),withdrawals:listRequests('withdrawal').filter(x=>x.userId===userId),walletCredits:listWalletCredits(userId)});return true;}
 if(pathname==='/api/account/purchases'&&req.method==='POST'){readBody(req).then(body=>{const user=findUserById(body.userId);if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Sign in again to sync your account.'),{status:user?.blocked?403:401});const diamonds=validAmount(body.diamonds),price=Number(body.price);if(!diamonds||!Number.isFinite(price)||price<=0||price>100000)throw Object.assign(new Error('Invalid pack request.'),{status:400});const now=Date.now(),item={id:newId('KIKA-P'),userId:user.id,username:user.username,name:user.name,email:user.email,packId:cleanText(body.packId,32),packName:cleanText(body.packName,80),diamonds,price,holderName:cleanText(body.holderName,120),payerEmail:cleanText(body.payerEmail,120),transactionId:cleanText(body.transactionId,120),paymentDetails:cleanText(body.paymentDetails,500),skrillAccount:cleanText(body.skrillAccount,120),status:'pending',at:now,updatedAt:now};if(!item.holderName||!item.payerEmail||!item.transactionId||!item.paymentDetails)throw Object.assign(new Error('Complete all payment details.'),{status:400});const packCount=db.prepare("SELECT COUNT(*) AS n FROM requests WHERE kind='purchase' AND user_id=? AND status<>'rejected' AND json_extract(data_json,'$.packId')=?").get(user.id,item.packId).n;if(packCount>=10)throw Object.assign(new Error('This pack has reached its 10-submission limit. Rejected requests do not count; ask admin to delete an old rejected request if it still appears.'),{status:409});saveRequest(item,'purchase');audit('purchase_submitted',{id:item.id,username:user.username,diamonds});json(res,201,{request:item});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/withdrawals'&&req.method==='POST'){readBody(req).then(body=>{const user=findUserById(body.userId);if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Sign in again to sync your account.'),{status:user?.blocked?403:401});const diamonds=validAmount(body.diamonds),minimum=Number(setting('withdrawalMinimum',MIN_WITHDRAWAL_DEFAULT));if(!diamonds||diamonds<minimum)throw Object.assign(new Error(`Minimum withdrawal is ${minimum.toLocaleString()} diamonds.`),{status:400});if(diamonds>Number(user.diamonds))throw Object.assign(new Error('Not enough diamonds in the server wallet.'),{status:400});const address=cleanText(body.address,128),network=cleanText(body.network,10),profile=profileFromRow(user);if(!address||!['TRC20','ERC20','BEP20'].includes(network)||address!==cleanText(profile.usdtAddress,128)||network!==cleanText(profile.usdtNetwork,10))throw Object.assign(new Error('Use the withdrawal wallet currently approved by an admin.'),{status:403});const now=Date.now(),item={id:newId('KIKA-W'),userId:user.id,username:user.username,name:user.name,email:user.email,diamonds,usd:Number((diamonds/(Number(setting('diamondRate',DEFAULT_RATE))||DEFAULT_RATE)).toFixed(2)),address,network,status:'pending',at:now,updatedAt:now,paymentWindowBusinessDays:7};db.exec('BEGIN IMMEDIATE');try{const fresh=findUserById(user.id),freshProfile=profileFromRow(fresh);if(Number(fresh.diamonds)<diamonds)throw Object.assign(new Error('Not enough diamonds in the server wallet.'),{status:400});if(address!==cleanText(freshProfile.usdtAddress,128)||network!==cleanText(freshProfile.usdtNetwork,10))throw Object.assign(new Error('The approved withdrawal wallet changed. Reload and try again.'),{status:409});db.prepare('UPDATE users SET diamonds=diamonds-?,updated_at=? WHERE id=?').run(diamonds,now,user.id);saveRequest(item,'withdrawal');audit('withdrawal_submitted',{id:item.id,username:user.username,diamonds});db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}json(res,201,{request:item,diamonds:Number(user.diamonds)-diamonds});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/game-play'&&req.method==='POST'){readBody(req).then(body=>{const user=findUserById(body.userId),game=db.prepare('SELECT id FROM games WHERE id=?').get(cleanText(body.gameId,64));if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Sign in to count your game plays.'),{status:user?.blocked?403:401});if(!game)throw Object.assign(new Error('Game not found.'),{status:404});db.prepare('INSERT OR IGNORE INTO game_plays(game_id,user_id,first_played_at) VALUES(?,?,?)').run(game.id,user.id,Date.now());const count=db.prepare('SELECT COUNT(*) n FROM game_plays WHERE game_id=?').get(game.id).n;json(res,200,{users:count});}).catch(e=>failed(res,e));return true;}
 if(pathname==='/api/account/game-rating'&&req.method==='POST'){readBody(req).then(body=>{const user=findUserById(body.userId),gameId=cleanText(body.gameId,64),rating=Number(body.rating);if(!user||user.blocked)throw Object.assign(new Error(user?.blocked?'This account is blocked.':'Sign in to rate games.'),{status:user?.blocked?403:401});if(!db.prepare('SELECT id FROM games WHERE id=?').get(gameId))throw Object.assign(new Error('Game not found.'),{status:404});if(!Number.isInteger(rating)||rating<1||rating>5)throw Object.assign(new Error('Choose a rating from 1 to 5 stars.'),{status:400});db.prepare('INSERT INTO game_ratings(game_id,user_id,rating,updated_at) VALUES(?,?,?,?) ON CONFLICT(game_id,user_id) DO UPDATE SET rating=excluded.rating,updated_at=excluded.updated_at').run(gameId,user.id,rating,Date.now());const stats=db.prepare('SELECT ROUND(AVG(rating),1) average,COUNT(*) count FROM game_ratings WHERE game_id=?').get(gameId);json(res,200,{rating:Number(stats.average),ratingCount:stats.count});}).catch(e=>failed(res,e));return true;}
 json(res,404,{error:'Admin API route not found.'});return true;
}
module.exports={handle};
