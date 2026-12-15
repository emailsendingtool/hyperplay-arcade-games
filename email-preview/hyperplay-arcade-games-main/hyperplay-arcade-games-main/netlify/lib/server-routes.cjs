'use strict';
const crypto = require('node:crypto');
const { getState, putState } = require('./database.cjs');
const GAME_STAY_INTERVAL_MS = 3 * 60 * 1000;
const DAILY_REWARD_AMOUNTS = [10, 20, 30, 40, 60, 80, 100];
const MAX_BODY_BYTES = 8192;
function readStore() { return getState('server:account-state', {}); }
function writeStore(store) { putState('server:account-state', store); }
function accountDigest(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 200) {
    const error = new Error('A valid account key is required.');
    error.statusCode = 400;
    throw error;
  }
  return crypto.createHash('sha256').update(value.normalize('NFKC').trim().toLowerCase()).digest('hex');
}

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(value));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
        const error = new Error('Request body is too large.');
        error.statusCode = 413;
        reject(error);
        request.destroy();
      }
    });
    request.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { const error = new Error('Request body must be valid JSON.'); error.statusCode = 400; reject(error); }
    });
    request.on('error', reject);
  });
}

function getAccountRecord(store, id) {
  const existing = store[id];
  if (existing && typeof existing === 'object' && Number.isFinite(Number(existing.nextRewardAt)) && !existing.gameStay) {
    store[id] = { gameStay: existing, dailyReward: null };
  } else if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
    store[id] = { gameStay: null, dailyReward: null };
  } else {
    if (!('gameStay' in existing)) existing.gameStay = null;
    if (!('dailyReward' in existing)) existing.dailyReward = null;
  }
  return store[id];
}

function gameStayRoute(request, response, action) {
  if (request.method !== 'POST' || !['open', 'claim', 'pause', 'resume'].includes(action)) {
    sendJson(response, 405, { error: 'Method not allowed.' });
    return;
  }
  readJsonBody(request).then(body => {
    const id = accountDigest(body.accountKey);
    const store = readStore();
    const record = getAccountRecord(store, id);
    const now = Date.now();
    let state = record.gameStay;
    if (!state || !Number.isFinite(Number(state.nextRewardAt))) {
      state = { startedAt: now, nextRewardAt: now + GAME_STAY_INTERVAL_MS, paused: false, intervalMs: GAME_STAY_INTERVAL_MS };
      record.gameStay = state;
    }

    if (Number(state.intervalMs) !== GAME_STAY_INTERVAL_MS) {
      state.intervalMs = GAME_STAY_INTERVAL_MS;
      state.startedAt = now;
      state.nextRewardAt = now + GAME_STAY_INTERVAL_MS;
      if (state.paused) state.remainingMs = GAME_STAY_INTERVAL_MS;
      record.gameStay = state;
      writeStore(store);
    }

    let claimedRewards = 0;
    if (action === 'open') {
      // Reopening a preview resumes the saved remaining time instead of resetting it.
      if (state.paused) {
        state.nextRewardAt = now + Math.max(0, Math.min(GAME_STAY_INTERVAL_MS, Number(state.remainingMs) || 0));
        state.startedAt = now;
        state.paused = false;
        delete state.remainingMs;
        delete state.pausedAt;
      } else {
        // Reopening an active preview must not reset an already-running countdown.
        const remaining = Math.max(0, Number(state.nextRewardAt) - now);
        if (remaining > GAME_STAY_INTERVAL_MS) state.nextRewardAt = now + GAME_STAY_INTERVAL_MS;
        state.startedAt = Number(state.startedAt) || now;
        state.paused = false;
      }
      record.gameStay = state;
      writeStore(store);
    } else if (action === 'pause') {
      if (!state.paused) {
        state.remainingMs = Math.max(0, Math.min(GAME_STAY_INTERVAL_MS, Number(state.nextRewardAt) - now));
        state.pausedAt = now;
        state.paused = true;
        record.gameStay = state;
        writeStore(store);
      }
    } else if (action === 'resume') {
      if (state.paused) {
        state.nextRewardAt = now + Math.max(0, Math.min(GAME_STAY_INTERVAL_MS, Number(state.remainingMs) || 0));
        state.startedAt = now;
        state.paused = false;
        delete state.remainingMs;
        delete state.pausedAt;
        record.gameStay = state;
        writeStore(store);
      }
    } else if (!state.paused && now >= Number(state.nextRewardAt)) {
      // Never pay out multiple missed intervals in one claim.
      claimedRewards = 1;
      state.nextRewardAt = now + GAME_STAY_INTERVAL_MS;
      state.lastClaimAt = now;
      record.gameStay = state;
      writeStore(store);
    }

    sendJson(response, 200, {
      startedAt: Number(state.startedAt) || now,
      nextRewardAt: Number(state.nextRewardAt),
      paused: Boolean(state.paused),
      remainingMs: state.paused ? Math.max(0, Number(state.remainingMs) || 0) : Math.max(0, Number(state.nextRewardAt) - now),
      claimedRewards,
      intervalMs: GAME_STAY_INTERVAL_MS,
    });
  }).catch(error => {
    if (response.headersSent || response.destroyed) return;
    sendJson(response, error.statusCode || 500, { error: error.statusCode ? error.message : 'Timer service error.' });
  });
}

function validDayKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function previousDayKey(value) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function dailyRewardStatus(state, today) {
  const lastDate = typeof state?.lastClaimDate === 'string' ? state.lastClaimDate : '';
  const lastDay = Number.isInteger(state?.dayIndex) ? state.dayIndex : 0;
  const claimedToday = lastDate === today;
  const dayIndex = claimedToday ? lastDay : lastDate === previousDayKey(today) && lastDay >= 1 && lastDay <= 7 ? (lastDay % 7) + 1 : 1;
  return {
    today,
    claimedToday,
    dayIndex,
    reward: claimedToday ? DAILY_REWARD_AMOUNTS[lastDay - 1] || 0 : DAILY_REWARD_AMOUNTS[dayIndex - 1],
    lastClaimDate: lastDate || null,
  };
}

function dailyRewardRoute(request, response, action) {
  if (request.method !== 'POST' || !['status', 'claim'].includes(action)) {
    sendJson(response, 405, { error: 'Method not allowed.' });
    return;
  }
  readJsonBody(request).then(body => {
    const id = accountDigest(body.accountKey);
    if (!validDayKey(body.today)) {
      const error = new Error('A valid local calendar date is required.');
      error.statusCode = 400;
      throw error;
    }
    const store = readStore();
    const record = getAccountRecord(store, id);
    let state = record.dailyReward;
    if (!state || typeof state !== 'object' || Array.isArray(state)) state = null;
    const before = dailyRewardStatus(state, body.today);
    let result = before;
    let justClaimed = false;
    if (action === 'claim' && !before.claimedToday) {
      const now = Date.now();
      state = { lastClaimDate: body.today, dayIndex: before.dayIndex, claimedAt: now };
      record.dailyReward = state;
      writeStore(store);
      justClaimed = true;
      result = dailyRewardStatus(state, body.today);
    }
    sendJson(response, 200, { ...result, justClaimed });
  }).catch(error => {
    if (response.headersSent || response.destroyed) return;
    sendJson(response, error.statusCode || 500, { error: error.statusCode ? error.message : 'Daily reward service error.' });
  });
}


/* Returns true when the request was handled. */
function handleServerRoutes(request, response, parsed) {
  const match = parsed.pathname.match(/^\/api\/game-stay\/(open|claim|pause|resume)$/);
  if (match) { gameStayRoute(request, response, match[1]); return true; }
  const dailyMatch = parsed.pathname.match(/^\/api\/daily-rewards\/(status|claim)$/);
  if (dailyMatch) { dailyRewardRoute(request, response, dailyMatch[1]); return true; }
  if (parsed.pathname.startsWith('/api/')) { sendJson(response, 404, { error: 'API route not found.' }); return true; }
  return false;
}
module.exports = { handleServerRoutes };
