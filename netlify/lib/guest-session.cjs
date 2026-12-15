'use strict';
/* Guest (not signed-in) sessions stored in the Netlify-Blob-backed SQLite database.

   Design rules
   - The browser holds ONLY a random 256-bit opaque token in an HttpOnly, Secure, SameSite=Lax
     cookie scoped to /api/guest. JavaScript can never read it (XSS cannot steal it).
   - The database stores ONLY the SHA-256 hash of that token, so a leaked database/Blob
     cannot be replayed as a session.
   - A guest session carries no identity and no privileges: it can read/write its own progress
     and nothing else. It is never accepted by any account, wallet, purchase, withdrawal,
     chat or admin route.
   - Only allow-listed guest progress keys are accepted. Anything that looks like a credential
     (password hash/salt, login session, token, OTP, user list ...) is refused outright.
   - Hard limits (keys, bytes, lifetime, sessions per IP, total sessions) keep the single-blob
     database small and stop storage abuse.
   - The guest wallet is a demo balance: validated as a plain bounded number and never
     convertible to real value by the server. */
const crypto = require('node:crypto');

const COOKIE = 'kika_guest';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;      // sliding 30-day lifetime
const MAX_KEYS = 60;
const MAX_VALUE_BYTES = 100 * 1024;
const MAX_TOTAL_BYTES = 512 * 1024;
const MAX_SESSIONS_PER_IP_HOUR = 20;
const MAX_ACTIVE_SESSIONS = 5000;
const MAX_DEMO_BALANCE = 100000000000000;
const WALLET_KEY = 'kikabet-sample-wallet-v2';
const GUEST_KEY = /^kikabet[-_][a-z0-9_-]{1,100}(?::|_)guest$/;
const FORBIDDEN = /auth|session|password|passwd|token|credential|secret|otp|hash|salt|users|admin|presence|typing|message|referral-pending/i;

const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const isGuestKey = key => typeof key === 'string' && key.length <= 160
  && (key === WALLET_KEY || (GUEST_KEY.test(key) && !FORBIDDEN.test(key)));

function validWallet(value) {
  const n = Number(value);
  return typeof value === 'string' && value.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= MAX_DEMO_BALANCE
    && Math.abs(n * 100 - Math.round(n * 100)) < 0.01;
}
function validValue(key, value) {
  if (typeof value !== 'string' || Buffer.byteLength(value, 'utf8') > MAX_VALUE_BYTES) return false;
  return key === WALLET_KEY ? validWallet(value) : true;
}
function parseCookie(header, name) {
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}
const cookieHeader = (token, maxAgeSeconds) =>
  `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/api/guest; Max-Age=${maxAgeSeconds}`;

/* Cross-site request guard: if a browser sends an Origin it must be this site. */
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === String(req.headers.host || ''); } catch { return false; }
}

function createGuestApi({ db, json, failed, readBody }) {
  const fail = (status, message) => Object.assign(new Error(message), { status });

  function sessionFromRequest(req, now) {
    const token = parseCookie(req.headers.cookie, COOKIE);
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const row = db.prepare('SELECT guest_id,expires_at,last_seen_at FROM guest_sessions WHERE token_hash=?').get(sha256(token));
    if (!row || row.expires_at <= now) return null;
    return { token, guestId: row.guest_id, lastSeen: row.last_seen_at };
  }
  function purgeExpired(now) { db.prepare('DELETE FROM guest_sessions WHERE expires_at<=?').run(now); }
  function readState(guestId) {
    return Object.fromEntries(db.prepare('SELECT storage_key,value FROM guest_state WHERE guest_id=?').all(guestId).map(r => [r.storage_key, r.value]));
  }
  function createSession(ip, now) {
    purgeExpired(now);
    const ipKey = `guest:${sha256(String(ip || 'unknown')).slice(0, 24)}`;
    const limit = db.prepare('SELECT window_at,count FROM signup_limits WHERE key=?').get(ipKey);
    if (limit && now - limit.window_at < 3600000 && limit.count >= MAX_SESSIONS_PER_IP_HOUR) throw fail(429, 'Too many new guest sessions. Try again later.');
    if (db.prepare('SELECT COUNT(*) AS n FROM guest_sessions').get().n >= MAX_ACTIVE_SESSIONS) throw fail(503, 'Guest storage is full. Try again later.');
    if (limit && now - limit.window_at < 3600000) db.prepare('UPDATE signup_limits SET count=count+1,last_at=? WHERE key=?').run(now, ipKey);
    else db.prepare('INSERT INTO signup_limits(key,window_at,count,last_at) VALUES(?,?,1,?) ON CONFLICT(key) DO UPDATE SET window_at=excluded.window_at,count=1,last_at=excluded.last_at').run(ipKey, now, now);
    const token = crypto.randomBytes(32).toString('base64url');
    const guestId = crypto.randomUUID();
    db.prepare('INSERT INTO guest_sessions(token_hash,guest_id,created_at,last_seen_at,expires_at) VALUES(?,?,?,?,?)').run(sha256(token), guestId, now, now, now + TTL_MS);
    return { token, guestId };
  }

  function handle(req, res, pathname) {
    if (!pathname.startsWith('/api/guest/')) return false;
    if (req.method !== 'POST') { json(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' }); return true; }
    if (!sameOrigin(req)) { json(res, 403, { error: 'Cross-site request refused.' }); return true; }
    readBody(req).then(body => {
      const now = Date.now();
      if (pathname === '/api/guest/session') {
        let session = sessionFromRequest(req, now), resumed = !!session;
        if (!session) session = createSession(req.socket.remoteAddress, now);
        // Slide the expiry at most every 6 hours so a plain page load does not rewrite the database blob.
        if (!resumed || now - session.lastSeen > 6 * 3600 * 1000) db.prepare('UPDATE guest_sessions SET last_seen_at=?,expires_at=? WHERE token_hash=?').run(now, now + TTL_MS, sha256(session.token));
        json(res, 200, { ok: true, resumed, expiresAt: now + TTL_MS, state: readState(session.guestId) }, { 'Set-Cookie': cookieHeader(session.token, TTL_MS / 1000) });
        return;
      }
      if (pathname === '/api/guest/end') {
        const session = sessionFromRequest(req, now);
        if (session) db.prepare('DELETE FROM guest_sessions WHERE guest_id=?').run(session.guestId); // cascades to guest_state
        json(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader('', 0) });
        return;
      }
      if (pathname === '/api/guest/state') {
        const session = sessionFromRequest(req, now);
        if (!session) throw fail(401, 'Guest session expired. Reopen the page to continue.');
        const state = body.state, deleted = Array.isArray(body.deletedKeys) ? body.deletedKeys : [];
        if (!state || typeof state !== 'object' || Array.isArray(state) || Object.keys(state).length > MAX_KEYS || deleted.length > MAX_KEYS) throw fail(413, 'Invalid or oversized guest progress.');
        const entries = Object.entries(state);
        if (entries.some(([k, v]) => !isGuestKey(k) || !validValue(k, v)) || deleted.some(k => !isGuestKey(k))) throw fail(400, 'Invalid guest progress keys or values.');
        db.exec('BEGIN IMMEDIATE');
        try {
          for (const key of new Set(deleted)) db.prepare('DELETE FROM guest_state WHERE guest_id=? AND storage_key=?').run(session.guestId, key);
          for (const [key, value] of entries) db.prepare('INSERT INTO guest_state(guest_id,storage_key,value,updated_at) VALUES(?,?,?,?) ON CONFLICT(guest_id,storage_key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at').run(session.guestId, key, value, now);
          const total = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(length(value)),0) AS bytes FROM guest_state WHERE guest_id=?').get(session.guestId);
          if (total.n > MAX_KEYS || total.bytes > MAX_TOTAL_BYTES) throw fail(413, 'Guest progress is too large.');
          db.prepare('UPDATE guest_sessions SET last_seen_at=?,expires_at=? WHERE guest_id=?').run(now, now + TTL_MS, session.guestId);
          db.exec('COMMIT');
        } catch (e) { db.exec('ROLLBACK'); throw e; }
        json(res, 200, { ok: true });
        return;
      }
      throw fail(404, 'Not found.');
    }).catch(e => failed(res, e));
    return true;
  }
  return { handle };
}
module.exports = { createGuestApi, isGuestKey, validValue, MAX_KEYS, MAX_VALUE_BYTES, MAX_TOTAL_BYTES, TTL_MS };
