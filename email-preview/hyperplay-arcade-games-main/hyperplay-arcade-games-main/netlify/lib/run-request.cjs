'use strict';
/* Runs the original Node-style handlers (admin-api / game-stay / daily reward) against a
   Fetch API Request, then returns everything needed to build the Netlify Response. */
const { EventEmitter } = require('node:events');
const database = require('./database.cjs');
const adminApi = require('./admin-api.cjs');
const { handleServerRoutes } = require('./server-routes.cjs');
const { clearAfterCommit } = require('./hooks.cjs');

function makeRequest({ method, url, headers, body, ip }) {
  const req = new EventEmitter();
  req.method = method; req.url = url; req.headers = headers;
  req.socket = { remoteAddress: ip || 'unknown', encrypted: true };
  req.setEncoding = () => {}; req.destroy = () => {};
  const emit = () => setImmediate(() => { if (body) req.emit('data', body); req.emit('end'); });
  let started = false;
  const on = req.on.bind(req);
  req.on = (event, fn) => { on(event, fn); if (!started && (event === 'end' || event === 'data')) { started = true; emit(); } return req; };
  return req;
}
function makeResponse(done) {
  const res = { statusCode: 200, headers: {}, headersSent: false, destroyed: false, chunks: [] };
  res.setHeader = (k, v) => { res.headers[String(k).toLowerCase()] = v; };
  res.writeHead = (status, hdrs = {}) => { res.statusCode = status; for (const [k, v] of Object.entries(hdrs)) res.setHeader(k, v); res.headersSent = true; return res; };
  res.write = chunk => { res.chunks.push(Buffer.from(chunk)); return true; };
  res.end = chunk => { if (chunk) res.chunks.push(Buffer.from(chunk)); done({ status: res.statusCode, headers: res.headers, body: Buffer.concat(res.chunks) }); };
  return res;
}
async function runApi(dbBytes, input) {
  clearAfterCommit();
  await database.openDatabase(dbBytes);
  const parsed = new URL(input.url, 'https://local.invalid');
  const result = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Request handler timed out.')), 8000);
    const res = makeResponse(value => { clearTimeout(timer); resolve(value); });
    try {
      const req = makeRequest({ ...input, url: parsed.pathname + parsed.search });
      if (adminApi.handle(req, res, parsed)) return;
      if (handleServerRoutes(req, res, parsed)) return;
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ error: 'Not found.' }));
    } catch (error) { clearTimeout(timer); reject(error); }
  });
  const changed = database.hasChanged();
  return { ...result, changed, dbBytes: changed ? database.exportDatabase() : null };
}
module.exports = { runApi };
