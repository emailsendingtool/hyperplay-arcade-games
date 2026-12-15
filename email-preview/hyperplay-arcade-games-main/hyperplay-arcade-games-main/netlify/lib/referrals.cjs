'use strict';
// Referral attribution and credits live in the same versioned SQLite Blob as accounts.
const crypto = require('node:crypto');
const { db } = require('./database.cjs');
const REWARD = 100, DELAY = 10 * 60 * 1000;
const validCode = value => /^KIKA-[A-F0-9]{8}$/.test(String(value || '').toUpperCase());
function normalized(value) { return String(value || '').toUpperCase(); }
function getCode(userId, preferred) {
  const existing = db.prepare('SELECT code FROM referral_codes WHERE user_id=?').get(userId);
  if (existing) return existing.code;
  let code = validCode(preferred) ? normalized(preferred) : '';
  if (code && db.prepare('SELECT user_id FROM referral_codes WHERE code=?').get(code)) code = '';
  if (!code) do { code = 'KIKA-' + crypto.randomBytes(4).toString('hex').toUpperCase(); } while (db.prepare('SELECT user_id FROM referral_codes WHERE code=?').get(code));
  db.prepare('INSERT INTO referral_codes(user_id,code) VALUES(?,?)').run(userId, code);
  return code;
}
function findOwner(value) {
  const code = normalized(value); if (!validCode(code)) return null;
  const mapped = db.prepare('SELECT user_id FROM referral_codes WHERE code=?').get(code);
  if (mapped) return mapped.user_id;
  // Recover previously shared codes saved in server-side profiles, without guessing
  // when more than one legacy account happened to use the same code.
  const matches = db.prepare('SELECT id,profile_json FROM users').all().filter(row => {
    try { return normalized(JSON.parse(row.profile_json || '{}').referralCode) === code; } catch { return false; }
  });
  if (matches.length !== 1) return null;
  const existing = db.prepare('SELECT code FROM referral_codes WHERE user_id=?').get(matches[0].id);
  if (existing && existing.code !== code) return null;
  return matches[0].id;
}
function attribute(newUserId, code, now) {
  const owner = findOwner(code);
  if (!owner || owner === newUserId) return;
  db.prepare("INSERT OR IGNORE INTO referrals(inviter_id,friend_id,joined_at,due_at,status) VALUES(?,?,?,?,'pending')").run(owner,newUserId,now,now+DELAY);
}
function settle(now = Date.now()) {
  const rows = db.prepare("SELECT * FROM referrals WHERE status='pending' AND due_at<=? ORDER BY due_at,friend_id").all(now);
  if (!rows.length) return 0;
  let paid = 0;
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const row of rows) {
      const owner = db.prepare('SELECT id,diamonds FROM users WHERE id=?').get(row.inviter_id);
      if (!owner || Number(owner.diamonds) + REWARD > 1_000_000_000_000) continue;
      const updated = db.prepare("UPDATE referrals SET status='paid',paid_at=?,paid_amount=? WHERE friend_id=? AND status='pending'").run(now,REWARD,row.friend_id);
      if (!updated.changes) continue;
      db.prepare('UPDATE users SET diamonds=diamonds+?,updated_at=? WHERE id=?').run(REWARD,now,row.inviter_id);
      db.prepare('INSERT OR IGNORE INTO wallet_credits(id,user_id,amount,source,at) VALUES(?,?,?,?,?)').run('referral:'+row.friend_id,row.inviter_id,REWARD,'Referral signup',now);
      paid++;
    }
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }
  return paid;
}
function dashboard(userId, preferred, page) {
  settle();
  const code = getCode(userId,preferred);
  const stats = db.prepare("SELECT COUNT(*) AS invited, COALESCE(SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END),0) AS pending, COALESCE(SUM(paid_amount),0) AS earned FROM referrals WHERE inviter_id=?").get(userId);
  const pages = Math.max(1,Math.ceil(stats.invited / 10)); page = Math.max(1,Math.min(pages,Math.floor(Number(page)) || 1));
  const friends = db.prepare('SELECT r.joined_at AS joinedAt,r.status,r.paid_amount AS paidAmount,u.name,u.username FROM referrals r JOIN users u ON u.id=r.friend_id WHERE r.inviter_id=? ORDER BY r.joined_at DESC,r.friend_id DESC LIMIT 10 OFFSET ?').all(userId,(page-1)*10);
  return {code,...stats,page,pages,friends};
}
module.exports = { getCode, attribute, settle, dashboard, DELAY };
