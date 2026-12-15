import './_shim.mjs';
import { loadDb, saveDb } from './_store.mjs';
import runRequest from '../lib/run-request.cjs';
import hooks from '../lib/hooks.cjs';
const { runApi } = runRequest;
const { runAfterCommit } = hooks;

const MAX_BODY = 6 * 1024 * 1024;
/* Public, read-only responses may be cached by Netlify's CDN so repeat visitors cost no function run. */
const CDN_CACHED = new Map([['/api/public/catalog', 'public, s-maxage=300, stale-while-revalidate=3600']]);

// The SQL.js connection and post-commit queue are process-wide. Serialize invocations
// in this instance; Blob ETags still coordinate separate serverless instances.
let tail = Promise.resolve();
async function handle(request) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? '' : await request.text();
  if (body.length > MAX_BODY) return Response.json({ error: 'Request too large.' }, { status: 413 });
  const headers = Object.fromEntries(request.headers);
  const ip = headers['x-nf-client-connection-ip'] || headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';

  let last;
  for (let attempt = 0; attempt < 5; attempt++) {
    const { bytes, etag } = await loadDb();
    last = await runApi(bytes, { method, url: url.pathname + url.search, headers, body, ip });
    if (!last.changed) break;
    if (await saveDb(last.dbBytes, etag)) { try { await runAfterCommit(); } catch { return Response.json({error:'Email could not be sent. Please try again in one minute.'},{status:502,headers:{'Cache-Control':'no-store'}}); } break; }
    last = null; // someone else saved first: run the request again on the fresh data
  }
  if (!last) return Response.json({ error: 'The server is busy. Please try again.' }, { status: 503 });

  const out = new Headers();
  for (const [k, v] of Object.entries(last.headers)) out.set(k, Array.isArray(v) ? v.join(', ') : String(v));
  // Set-Cookie may be sent several times; our handlers send one per response.
  const cdn = method === 'GET' ? CDN_CACHED.get(url.pathname) : null;
  if (cdn && last.status === 200) {
    out.set('Cache-Control', 'public, max-age=60');
    out.set('Netlify-CDN-Cache-Control', cdn);
    out.set('Netlify-Cache-Tag', 'catalog');
  }
  return new Response(last.status === 204 || last.status === 304 ? null : last.body, { status: last.status, headers: out });
}
export default function api(request) { const result = tail.then(() => handle(request)); tail = result.catch(() => {}); return result; }

export const config = { path: '/api/*' };
