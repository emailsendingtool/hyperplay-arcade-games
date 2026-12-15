// Local smoke test: runs the real functions against an in-memory fake of Netlify Blobs.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);

import '../netlify/functions/_shim.mjs';
process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD = 'test-password-123';
process.env.SESSION_SECRET = 'test-secret';

// ---- fake @netlify/blobs store injected through the module cache ----
const blobs = new Map(); let counter = 0;
const fake = {
  async getWithMetadata(key) { const v = blobs.get(key); return v ? { data: v.data.buffer.slice(v.data.byteOffset, v.data.byteOffset + v.data.byteLength), etag: v.etag } : null; },
  async set(key, data, cond = {}) {
    const cur = blobs.get(key);
    if (cond.onlyIfNew && cur) return { modified: false };
    if (cond.onlyIfMatch && (!cur || cur.etag !== cond.onlyIfMatch)) return { modified: false };
    const etag = `"e${++counter}"`; blobs.set(key, { data: Buffer.from(data), etag }); return { modified: true, etag };
  },
};
const { useTestStore } = await import('../netlify/functions/_store.mjs');
useTestStore(fake);
const { default: api } = await import('../netlify/functions/api.mjs');
const { default: seo } = await import('../netlify/functions/seo.mjs');
const call = (fn, path, { method = 'GET', body, cookie } = {}) => fn(new Request(`https://hyperplay-arcade-games.netlify.app${path}`, {
  method, headers: { 'content-type': 'application/json', 'x-nf-client-connection-ip': '1.2.3.4', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined,
}));
let passed = 0; const ok = (name) => { passed++; console.log('  ✓', name); };

// 1. seed import + public catalog (CDN cacheable)
let r = await call(api, '/api/public/catalog'); let j = await r.json();
assert.equal(r.status, 200); assert.equal(j.games.length, 26); assert.ok(r.headers.get('netlify-cdn-cache-control').includes('s-maxage')); ok('seed DB imported, catalog served with CDN cache headers');
const sizeAfterSeed = blobs.get('kikabet.db.gz').data.length; console.log('    stored DB size:', sizeAfterSeed, 'bytes (gzip)');

// 2. read-only calls do NOT write the database
const etagBefore = blobs.get('kikabet.db.gz').etag;
await call(api, '/api/public/catalog'); await call(api, '/api/chat/messages');
assert.equal(blobs.get('kikabet.db.gz').etag, etagBefore); ok('read-only requests cause no blob writes');

// 3. admin auth
r = await call(api, '/api/admin/state'); assert.equal(r.status, 401); ok('admin API rejects anonymous');
r = await call(api, '/api/admin/login', { method: 'POST', body: { username: 'admin', password: 'wrong' } }); assert.equal(r.status, 401); ok('wrong password rejected');
r = await call(api, '/api/admin/login', { method: 'POST', body: { username: 'admin', password: 'test-password-123' } });
assert.equal(r.status, 200); const cookie = r.headers.get('set-cookie').split(';')[0]; assert.ok(/Secure/.test(r.headers.get('set-cookie'))); ok('admin login works, signed Secure cookie');
r = await call(api, '/api/admin/state', { cookie }); j = await r.json(); assert.equal(r.status, 200); assert.equal(j.users.length, 1); assert.equal(j.users[0].username, 'haseeb'); ok('admin sees migrated user "haseeb" with data intact');
r = await call(api, '/api/admin/state', { cookie: 'kika_admin=9999999999999.' + 'a'.repeat(64) }); assert.equal(r.status, 401); ok('forged admin cookie rejected');

// 4. brute-force lock persists across "instances" (state lives in the DB)
for (let i = 0; i < 5; i++) await call(api, '/api/admin/login', { method: 'POST', body: { username: 'admin', password: 'bad' + i } });
r = await call(api, '/api/admin/login', { method: 'POST', body: { username: 'admin', password: 'test-password-123' } }); assert.equal(r.status, 429); ok('login lockout after repeated failures');

// 5. catalog edit -> persisted, SEO reflects it
r = await call(api, '/api/admin/state', { cookie }); j = await r.json();
const catalog = j.catalog;
catalog.games[2].seoTitle = 'Christmas Carol Megaways – Free Demo Slot Game';
catalog.games[2].seoDescription = 'Play Christmas Carol Megaways free in your browser: festive reels, bonus rounds and instant demo play on HyperPlay Arcade.';
r = await call(api, '/api/admin/catalog', { method: 'POST', cookie, body: catalog }); assert.equal(r.status, 200, await r.clone().text()); ok('admin catalog save persisted');

// 6. SEO pages
r = await call(seo, '/game/christmas-carol'); let html = await r.text();
assert.equal(r.status, 200); assert.ok(html.includes('<title>Christmas Carol Megaways – Free Demo Slot Game</title>'));
assert.ok(html.includes('rel="canonical" href="https://hyperplay-arcade-games.netlify.app/game/christmas-carol"'));
assert.ok(html.includes('og:image" content="https://hyperplay-arcade-games.netlify.app/assets/christmas-carol.webp"'));
assert.ok(html.includes('"@type":"VideoGame"') && html.includes('rel="icon"') && html.includes('apple-touch-icon')); ok('game page: custom SEO title, canonical, game cover as og:image, VideoGame schema, favicon');
r = await call(seo, '/game/knight-king'); html = await r.text(); const t = html.match(/<title>(.*?)<\/title>/)[1]; console.log('    auto title:', t, `(${t.length})`);
assert.ok(t.length <= 70 && html.match(/name="description" content="([^"]*)"/)[1].length <= 160); ok('auto-generated title/description within length limits');
r = await call(seo, '/game/does-not-exist'); assert.equal(r.status, 404); ok('unknown game -> 404');
r = await call(seo, '/'); html = await r.text(); assert.ok(html.includes('Free Online Arcade Games') && html.includes('og-image.png') && html.includes('index,follow')); ok('home SEO + logo');
r = await call(seo, '/profile'); html = await r.text(); assert.ok(html.includes('noindex')); ok('private pages are noindex');
r = await call(seo, '/sitemap.xml'); const sm = await r.text(); assert.ok(sm.includes('/game/hammer-vulcan') && sm.includes('image:image') && (sm.match(/<url>/g) || []).length >= 26 + 9); ok('sitemap.xml lists pages + every game with image');
r = await call(seo, '/robots.txt'); assert.ok((await r.text()).includes('Sitemap: https://hyperplay-arcade-games.netlify.app/sitemap.xml')); ok('robots.txt');
r = await call(seo, '/sitemap'); html = await r.text(); assert.ok(html.includes('Hammer of Vulcan') && html.includes('rel="canonical"')); ok('HTML sitemap');
r = await call(seo, '/llms.txt'); assert.equal(r.status, 200); ok('llms.txt');

// 7. account registration + records + support (user flows)
const uid = 'aaaaaaaa-1111-4222-8333-bbbbbbbbbbbb';
r = await call(api, '/api/account/register', { method: 'POST', body: { id: uid, username: 'newplayer', name: 'New Player', email: 'new@example.com', password: 'Str0ng-pass!' } });
console.log('    register ->', r.status, (await r.text()).slice(0, 120));
r = await call(api, '/api/support/messages', { method: 'POST', body: { username: 'newplayer', email: 'new@example.com', topic: 'Other', message: 'Hello from the test suite, please ignore.' } });
console.log('    support ->', r.status);
const timerOriginalNow=Date.now;let timerNow=timerOriginalNow();Date.now=()=>timerNow;
r = await call(api, '/api/game-stay/open', { method: 'POST', body: { accountKey: 'account:test' } }); j = await r.json(); assert.equal(r.status, 200); assert.equal(j.intervalMs, 180000); assert.equal(j.nextRewardAt-timerNow, 180000); ok('game-stay timer is three minutes');
timerNow+=179999;r=await call(api,'/api/game-stay/claim',{method:'POST',body:{accountKey:'account:test'}});j=await r.json();assert.equal(j.claimedRewards,0,'reward is not available before three minutes');
timerNow++;r=await call(api,'/api/game-stay/claim',{method:'POST',body:{accountKey:'account:test'}});j=await r.json();assert.equal(j.claimedRewards,1,'five-diamond reward unlocks at three minutes');assert.equal(j.nextRewardAt-timerNow,180000);Date.now=timerOriginalNow;
r = await call(api, '/api/daily-rewards/claim', { method: 'POST', body: { accountKey: 'account:test', today: '2026-12-08' } }); j = await r.json(); assert.equal(r.status, 200); assert.equal(j.justClaimed, true);
r = await call(api, '/api/daily-rewards/claim', { method: 'POST', body: { accountKey: 'account:test', today: '2026-12-08' } }); j = await r.json(); assert.equal(j.justClaimed, false); ok('daily reward can be claimed only once per day');

// 8. optimistic concurrency: two writers racing never lose an update
await Promise.all([1, 2, 3, 4].map(i => call(api, '/api/game-stay/open', { method: 'POST', body: { accountKey: 'account:race' + i } })));
const keys = []; for (const i of [1, 2, 3, 4]) { r = await call(api, '/api/game-stay/pause', { method: 'POST', body: { accountKey: 'account:race' + i } }); keys.push(r.status); }
assert.deepEqual(keys, [200, 200, 200, 200]); ok('4 parallel writers all saved (retry on conflict)');
const finalSize = blobs.get('kikabet.db.gz').data.length; console.log('    final stored DB size:', finalSize, 'bytes');
console.log(`\n${passed} checks passed`);
