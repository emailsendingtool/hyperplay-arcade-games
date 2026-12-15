module.exports = `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS signup_pending (
 token_hash TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, username TEXT NOT NULL,
 name TEXT NOT NULL, password_salt TEXT NOT NULL, password_hash TEXT NOT NULL,
 profile_json TEXT NOT NULL, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS password_reset_pending (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE, code_hash TEXT NOT NULL,
 expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reset_code_registry (code_hash TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS signup_limits (key TEXT PRIMARY KEY, window_at INTEGER NOT NULL, count INTEGER NOT NULL, last_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, username TEXT NOT NULL, username_key TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', diamonds REAL NOT NULL DEFAULT 0,
 blocked INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
 password_salt TEXT, password_hash TEXT, profile_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS user_presence (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 tab_id TEXT NOT NULL, seen_at INTEGER NOT NULL,
 PRIMARY KEY (user_id, tab_id)
);
CREATE INDEX IF NOT EXISTS user_presence_seen_idx ON user_presence(seen_at);
CREATE TABLE IF NOT EXISTS presence_preferences (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 visible INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS deleted_accounts (
 id TEXT PRIMARY KEY, deleted_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS categories (name TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS games (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, provider TEXT NOT NULL, img TEXT NOT NULL,
 description TEXT NOT NULL DEFAULT '', category TEXT NOT NULL, related INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS game_secondary_categories (
 game_id TEXT NOT NULL, category_name TEXT NOT NULL, position INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(game_id, category_name)
);
CREATE TABLE IF NOT EXISTS requests (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('purchase','withdrawal')),
 user_id TEXT NOT NULL, status TEXT NOT NULL, at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
 data_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS withdrawal_wallet_requests (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 network TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
 at INTEGER NOT NULL, updated_at INTEGER NOT NULL, reviewed_at INTEGER,
 admin_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS withdrawal_wallet_user_idx ON withdrawal_wallet_requests(user_id, at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS withdrawal_wallet_one_pending_idx
 ON withdrawal_wallet_requests(user_id) WHERE status='pending';
CREATE INDEX IF NOT EXISTS requests_user_idx ON requests(user_id, kind, at DESC);
CREATE TABLE IF NOT EXISTS referral_codes (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 code TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS referrals (
 friend_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 inviter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 joined_at INTEGER NOT NULL, due_at INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('pending','paid')),
 paid_at INTEGER, paid_amount INTEGER NOT NULL DEFAULT 0,
 CHECK(inviter_id <> friend_id)
);
CREATE INDEX IF NOT EXISTS referrals_inviter_idx ON referrals(inviter_id,joined_at DESC);
CREATE INDEX IF NOT EXISTS referrals_due_idx ON referrals(status,due_at);
CREATE TABLE IF NOT EXISTS wallet_credits (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, amount REAL NOT NULL, source TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wallet_credits_user_idx ON wallet_credits(user_id, at DESC);
CREATE TABLE IF NOT EXISTS diamond_transfers (
 id TEXT PRIMARY KEY,
 sender_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 recipient_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 amount INTEGER NOT NULL CHECK(amount > 0),
 created_at INTEGER NOT NULL,
 CHECK(sender_user_id <> recipient_user_id)
);
CREATE INDEX IF NOT EXISTS diamond_transfers_sender_idx ON diamond_transfers(sender_user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS diamond_transfers_recipient_idx ON diamond_transfers(recipient_user_id, created_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, data_json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS game_plays (
 game_id TEXT NOT NULL, user_id TEXT NOT NULL, first_played_at INTEGER NOT NULL,
 PRIMARY KEY(game_id,user_id)
);
CREATE TABLE IF NOT EXISTS game_ratings (
 game_id TEXT NOT NULL, user_id TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), updated_at INTEGER NOT NULL,
 PRIMARY KEY(game_id,user_id)
);
CREATE TABLE IF NOT EXISTS app_state (key TEXT PRIMARY KEY, value_json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS client_storage (device_id TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS account_local_state (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 storage_key TEXT NOT NULL,
 value TEXT NOT NULL,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(user_id, storage_key)
);
CREATE TABLE IF NOT EXISTS general_chat_messages (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 message TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS general_chat_messages_created_idx
 ON general_chat_messages(created_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS direct_messages (
 id TEXT PRIMARY KEY,
 from_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 to_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 message TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 read_at INTEGER,
 CHECK(from_user_id <> to_user_id)
);
CREATE INDEX IF NOT EXISTS direct_messages_from_idx ON direct_messages(from_user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS direct_messages_to_idx ON direct_messages(to_user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS direct_messages_thread_idx ON direct_messages(from_user_id, to_user_id, created_at, id);
CREATE TABLE IF NOT EXISTS direct_message_blocks (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 blocked_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(user_id, blocked_user_id),
 CHECK(user_id <> blocked_user_id)
);
CREATE TABLE IF NOT EXISTS direct_message_typing (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 peer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 tab_id TEXT NOT NULL,
 updated_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 PRIMARY KEY(user_id, peer_id, tab_id),
 CHECK(user_id <> peer_id)
);
CREATE INDEX IF NOT EXISTS direct_message_typing_expiry_idx ON direct_message_typing(expires_at);
CREATE TABLE IF NOT EXISTS support_messages (
 id TEXT PRIMARY KEY,
 user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
 username TEXT NOT NULL,
 email TEXT NOT NULL,
 topic TEXT NOT NULL,
 message TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved')),
 received_at INTEGER NOT NULL,
 resolved_at INTEGER
);
CREATE INDEX IF NOT EXISTS support_messages_received_idx
 ON support_messages(received_at DESC, id DESC);
`;
