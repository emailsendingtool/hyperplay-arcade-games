'use strict';
const crypto = require('node:crypto');
const { getState, putState } = require('./database.cjs');
const KEY='private:gmail';
function key() {
  if ((process.env.SESSION_SECRET || '').length < 32) throw Object.assign(new Error('Set a strong SESSION_SECRET (at least 32 characters) in Netlify.'), {status:503});
  return crypto.createHash('sha256').update('hyperplay-gmail-v1|'+process.env.SESSION_SECRET).digest();
}
function encrypt(obj) { const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(),iv);const data=Buffer.concat([c.update(JSON.stringify(obj),'utf8'),c.final()]);return {iv:iv.toString('base64'),tag:c.getAuthTag().toString('base64'),data:data.toString('base64')}; }
function decrypt(obj) { if(!obj)return null;const d=crypto.createDecipheriv('aes-256-gcm',key(),Buffer.from(obj.iv,'base64'));d.setAuthTag(Buffer.from(obj.tag,'base64'));return JSON.parse(Buffer.concat([d.update(Buffer.from(obj.data,'base64')),d.final()]).toString()); }
function load() { return decrypt(getState(KEY)); }
function save(v) { putState(KEY,encrypt(v)); }
function redirectUri(){const raw=process.env.PUBLIC_SITE_URL||'https://hyperplay-arcade-games.netlify.app';let u;try{u=new URL(raw);}catch{}if(!u||u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Object.assign(new Error('PUBLIC_SITE_URL must be the HTTPS site origin.'),{status:503});return u.origin+'/admin.html';}
async function google(url,options){let r;try{r=await fetch(url,{...options,signal:AbortSignal.timeout(6000)});}catch{throw Object.assign(new Error('Google could not be reached. Please try again.'),{status:502});}const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error('Google authorization or email delivery failed. Reconnect Gmail and check the Google Cloud setup.'),{status:502});return j;}
async function token(params){return google('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(params)});}
async function exchange(code,cfg){const t=await token({code,client_id:cfg.clientId,client_secret:cfg.clientSecret,redirect_uri:redirectUri(),grant_type:'authorization_code'});if(!t.refresh_token)throw Object.assign(new Error('Google did not provide a refresh token. Reconnect and grant consent again.'),{status:400});const info=await google('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:`Bearer ${t.access_token}`}});if(!info.email_verified||String(info.email||'').toLowerCase()!==cfg.email)throw Object.assign(new Error('The Google account must match the configured sender email.'),{status:400});return t.refresh_token;}
async function send(cfg,to,code,purpose='signup'){
  // Restrict header values even if a future caller forgets validation.
  const emailPattern=/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if(!emailPattern.test(cfg.email)||!emailPattern.test(to)) throw new Error('Invalid email address');
  const {subject,text,html}=require('./auth-email.cjs').renderAuthEmail(code,purpose);
  const boundary='hyperplay_'+crypto.randomBytes(18).toString('hex');
  const msg=[`From: HyperPlay-Arcade <${cfg.email}>`,`To: ${to}`,`Subject: ${subject}`,'MIME-Version: 1.0',`Content-Type: multipart/alternative; boundary="${boundary}"`,'',
    `--${boundary}`,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','',text,
    `--${boundary}`,'Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: 8bit','',html.replace(/\r?\n/g,'\r\n'),
    `--${boundary}--`,''].join('\r\n');
  const t=await token({client_id:cfg.clientId,client_secret:cfg.clientSecret,refresh_token:cfg.refreshToken,grant_type:'refresh_token'});
  return google('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:`Bearer ${t.access_token}`,'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(msg).toString('base64url')})});
}
module.exports={key,load,save,redirectUri,exchange,send};
