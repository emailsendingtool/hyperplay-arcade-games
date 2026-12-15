'use strict';
window.kikaDatabaseReady = (async () => {
  const storage = window.localStorage;
  const original = {
    setItem: Storage.prototype.setItem,
    removeItem: Storage.prototype.removeItem,
    clear: Storage.prototype.clear,
  };
  let hydrating = true;
  let timer = 0;
  let activeAccountId = '';
  let accountCredentials = null;
  let accountTimer = 0;
  let accountQueue = Promise.resolve();
  const deletedAccountKeys = new Set();
  const snapshot = () => Object.fromEntries(Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(k => k !== null).map(k => [k, storage.getItem(k)]));
  // The server users.diamonds column is authoritative; old cached wallet snapshots must never overwrite it.
  const isVolatile = key => /presence|typing/i.test(String(key)) || String(key).startsWith('kikabet-sample-wallet-v2:');
  let lastSentSignature = '';
  const belongsToAccount = (key, id) => typeof key === 'string' && !!id && (key.endsWith(`:${id}`) || key.endsWith(`_${id}`));
  const accountSnapshot = id => {
    const result = {};
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (belongsToAccount(key, id) && !isVolatile(key)) result[key] = storage.getItem(key);
    }
    return result;
  };
  const accountRequest = (path, body, keepalive = false) => fetch(path, {
    method: 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive,
  });
  const flushAccountState = (keepalive = false) => {
    if (!activeAccountId || !accountCredentials) return Promise.resolve(false);
    const userId = activeAccountId;
    const credentials = accountCredentials;
    const deletedKeys = [...deletedAccountKeys];
    const state = accountSnapshot(userId);
    const signature = JSON.stringify([userId, state, deletedKeys]);
    if (signature === lastSentSignature) return Promise.resolve(true); // nothing changed: no network call
    accountQueue = accountQueue.catch(() => {}).then(async () => {
      if (activeAccountId !== userId) return false;
      const response = await accountRequest('/api/account/state', {
        userId, passwordSalt: credentials.passwordSalt, passwordHash: credentials.passwordHash, state, deletedKeys,
      }, keepalive);
      if (!response.ok) return false;
      for (const key of deletedKeys) deletedAccountKeys.delete(key);
      lastSentSignature = signature;
      return true;
    }).catch(() => false);
    return accountQueue;
  };
  const scheduleAccountSave = (urgent = false) => {
    if (!activeAccountId || !accountCredentials) return;
    clearTimeout(accountTimer);
    accountTimer = setTimeout(() => { flushAccountState(); }, urgent ? 1500 : 30000);
  };
  const save = () => {}; // per-device browser snapshots are not sent to the server any more (saves requests + storage)
  hydrating = false;
  window.kikaHydrateAccountState = async (userId, passwordSalt, passwordHash) => {
    if (!userId || !passwordSalt || !passwordHash) return false;
    if (activeAccountId && activeAccountId !== userId) await flushAccountState();
    if (activeAccountId !== String(userId)) lastSentSignature = '';
    activeAccountId = String(userId);
    accountCredentials = { passwordSalt: String(passwordSalt), passwordHash: String(passwordHash) };
    try {
      const response = await accountRequest('/api/account/state/read', { userId: activeAccountId, ...accountCredentials });
      if (response.ok) {
        const result = await response.json();
        if (result.state && typeof result.state === 'object' && !Array.isArray(result.state)) {
          for (const [key, value] of Object.entries(result.state)) {
            if (belongsToAccount(key, activeAccountId) && !isVolatile(key) && typeof value === 'string') original.setItem.call(storage, key, value);
          }
        }
      }
    } catch (_) { /* Local-only mode remains usable if the server is unavailable. */ }
    scheduleAccountSave();
    save();
    return true;
  };
  window.kikaDeactivateAccountState = async () => {
    clearTimeout(accountTimer);
    await flushAccountState();
    activeAccountId = '';
    accountCredentials = null;
  };
  Storage.prototype.setItem = function (key, value) {
    const storageKey = String(key), old = this === storage ? this.getItem(storageKey) : null;
    const result = original.setItem.call(this, key, value);
    if (this === storage && old !== String(value)) {
      save();
      if (belongsToAccount(storageKey, activeAccountId) && !isVolatile(storageKey)) {
        deletedAccountKeys.delete(storageKey);
        scheduleAccountSave(storageKey === `kikabet-diamond-challenges-v1:${activeAccountId}`);
      }
    }
    return result;
  };
  Storage.prototype.removeItem = function (key) {
    const storageKey = String(key), existed = this === storage && this.getItem(storageKey) !== null;
    const result = original.removeItem.call(this, key);
    if (existed) {
      save();
      if (belongsToAccount(storageKey, activeAccountId)) { deletedAccountKeys.add(storageKey); scheduleAccountSave(); }
    }
    return result;
  };
  Storage.prototype.clear = function () {
    const removed = this === storage ? Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(key => key !== null) : [];
    const result = original.clear.call(this);
    if (removed.length) {
      save();
      for (const key of removed) if (belongsToAccount(key, activeAccountId)) deletedAccountKeys.add(key);
      scheduleAccountSave();
    }
    return result;
  };
  window.addEventListener('pagehide', () => {
    if (!hydrating) flushAccountState(true);
  });
})();