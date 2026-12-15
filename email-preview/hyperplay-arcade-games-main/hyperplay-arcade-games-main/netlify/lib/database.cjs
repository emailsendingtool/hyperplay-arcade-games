'use strict';
/* SQLite (sql.js / WebAssembly) running fully in memory. The database file is
   stored as ONE gzip-compressed Netlify Blob (see ../functions/_store.mjs), so
   the same SQL code works on Netlify with no external database server. */
const crypto = require('node:crypto');
const initSqlJs = require('sql.js/dist/sql-wasm-inline.js');
const SCHEMA = require('./schema.js');

let SQL = null;
let raw = null;
let baseline = null;

function toParams(args) {
  if (args.length === 1 && args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]) && !(args[0] instanceof Uint8Array)) {
    const named = {};
    for (const [k, v] of Object.entries(args[0])) named['@' + k] = v === undefined ? null : v;
    return named;
  }
  return args.map(v => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v));
}
function statement(sql) {
  return {
    get(...args) { const st = raw.prepare(sql); try { st.bind(toParams(args)); return st.step() ? st.getAsObject() : undefined; } finally { st.free(); } },
    all(...args) { const st = raw.prepare(sql); try { st.bind(toParams(args)); const rows = []; while (st.step()) rows.push(st.getAsObject()); return rows; } finally { st.free(); } },
    run(...args) {
      const st = raw.prepare(sql);
      try { st.bind(toParams(args)); st.step(); } finally { st.free(); }
      const changes = raw.getRowsModified();
      const last = raw.exec('SELECT last_insert_rowid()')[0]?.values[0][0] ?? 0;
      return { changes, lastInsertRowid: last };
    },
  };
}
/* Stable wrapper: the rest of the code keeps using `db.prepare(...)` / `db.exec(...)`. */
const db = {
  prepare: sql => statement(sql),
  exec: sql => { raw.exec(sql); },
};
function fingerprint() {
  const changes = raw.exec('SELECT total_changes()')[0].values[0][0];
  const schema = raw.exec('PRAGMA schema_version')[0].values[0][0];
  return `${changes}:${schema}`;
}
async function openDatabase(bytes) {
  if (!SQL) SQL = await initSqlJs();
  if (raw) { try { raw.close(); } catch {} }
  raw = bytes && bytes.length ? new SQL.Database(bytes) : new SQL.Database();
  raw.exec('PRAGMA foreign_keys = ON;');
  raw.exec(SCHEMA);
  for (const [col, ddl] of [
    ['position', 'ALTER TABLE games ADD COLUMN position INTEGER NOT NULL DEFAULT 0'],
    ['game_url', "ALTER TABLE games ADD COLUMN game_url TEXT NOT NULL DEFAULT ''"],
    ['launch_mode', "ALTER TABLE games ADD COLUMN launch_mode TEXT NOT NULL DEFAULT 'demo'"],
    ['slug', "ALTER TABLE games ADD COLUMN slug TEXT NOT NULL DEFAULT ''"],
    ['seo_title', "ALTER TABLE games ADD COLUMN seo_title TEXT NOT NULL DEFAULT ''"],
    ['seo_description', "ALTER TABLE games ADD COLUMN seo_description TEXT NOT NULL DEFAULT ''"],
    ['seo_keywords', "ALTER TABLE games ADD COLUMN seo_keywords TEXT NOT NULL DEFAULT ''"],
    ['embed_code', "ALTER TABLE games ADD COLUMN embed_code TEXT NOT NULL DEFAULT ''"],
  ]) if (!db.prepare('PRAGMA table_info(games)').all().some(c => c.name === col)) raw.exec(ddl);
  raw.exec("UPDATE games SET slug=id WHERE slug IS NULL OR slug=''; CREATE UNIQUE INDEX IF NOT EXISTS games_slug_idx ON games(slug);");
  if (db.prepare('SELECT COUNT(*) n FROM games').get().n === 0) {
    try { writeCatalog(require('../data/catalog-default.json')); } catch (e) { console.error('Default catalog import failed:', e.message); }
  }
  baseline = fingerprint();
  return db;
}
function hasChanged() { return fingerprint() !== baseline; }
function exportDatabase() {
  const bytes = Buffer.from(raw.export());
  raw.exec('PRAGMA foreign_keys = ON;'); // export() resets connection pragmas
  baseline = fingerprint();
  return bytes;
}
function getMeta(key) { return db.prepare('SELECT value FROM meta WHERE key=?').get(key)?.value ?? null; }
function setMeta(key, value) { db.prepare('INSERT INTO meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key, String(value)); }
function putState(key, value) { db.prepare('INSERT INTO app_state(key,value_json) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json').run(key, JSON.stringify(value)); }
function getState(key, fallback = null) { const row = db.prepare('SELECT value_json FROM app_state WHERE key=?').get(key); if (!row) return fallback; try { return JSON.parse(row.value_json); } catch { return fallback; } }
function gameRow(g) { return { id:g.id, name:g.name, provider:g.provider, img:g.img, desc:g.description, category:g.category, related:!!g.related, gameUrl:g.game_url||'', launchMode:g.launch_mode||'demo', slug:g.slug||g.id, seoTitle:g.seo_title||'', seoDescription:g.seo_description||'', seoKeywords:g.seo_keywords||'', embedCode:g.embed_code||'' }; }
function writeCatalog(catalog) {
  db.exec('SAVEPOINT write_catalog');
  try {
    const keep = new Set(catalog.games.map(g => g.id));
    for (const row of db.prepare('SELECT id FROM games').all()) if (!keep.has(row.id)) { db.prepare('DELETE FROM game_plays WHERE game_id=?').run(row.id); db.prepare('DELETE FROM game_ratings WHERE game_id=?').run(row.id); }
    db.exec('DELETE FROM game_secondary_categories; DELETE FROM games; DELETE FROM categories;')
    const cat = db.prepare('INSERT INTO categories(name) VALUES(?)');
    catalog.categories.forEach(name => cat.run(name));
    const game = db.prepare('INSERT INTO games(id,name,provider,img,description,category,related,position,game_url,launch_mode,slug,seo_title,seo_description,seo_keywords,embed_code) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    catalog.games.forEach((g,index) => game.run(g.id,g.name,g.provider,g.img,g.desc||'',g.category,g.related?1:0,index,g.gameUrl||'',g.launchMode||'demo',g.slug||g.id,g.seoTitle||'',g.seoDescription||'',g.seoKeywords||'',g.embedCode||''));
    const secondary = db.prepare('INSERT INTO game_secondary_categories(game_id,category_name,position) VALUES(?,?,?)');
    catalog.games.forEach(g => (g.secondaryCategories||[]).forEach((name,index) => secondary.run(g.id,name,index)));
    putState('catalog:homepage-sections', catalog.homepageSections||[]);
    db.exec('RELEASE SAVEPOINT write_catalog');
  } catch (e) { db.exec('ROLLBACK TO SAVEPOINT write_catalog'); db.exec('RELEASE SAVEPOINT write_catalog'); throw e; }
}
function addUser(user) {
  const key = String(user.username||'').trim().replace(/^@/,'').toLocaleLowerCase();
  db.prepare(`INSERT INTO users(id,username,username_key,name,email,diamonds,blocked,created_at,updated_at,password_salt,password_hash,profile_json)
    VALUES(@id,@username,@key,@name,@email,@diamonds,@blocked,@created,@updated,@salt,@hash,@profile)
    ON CONFLICT(id) DO UPDATE SET username=excluded.username, username_key=excluded.username_key, name=excluded.name, email=excluded.email,
    updated_at=excluded.updated_at, password_salt=COALESCE(excluded.password_salt,users.password_salt),
    password_hash=COALESCE(excluded.password_hash,users.password_hash), profile_json=excluded.profile_json`).run({
      id:user.id,username:user.username,key,name:user.name||'',email:user.email||'',diamonds:Number(user.diamonds)||0,
      blocked:user.blocked?1:0,created:user.createdAt||Date.now(),updated:user.updatedAt||Date.now(),
      salt:user.passwordSalt||null,hash:user.passwordHash||null,profile:JSON.stringify(user.profile||{})
    });
}

module.exports = { db, openDatabase, hasChanged, exportDatabase, getMeta, setMeta, getState, putState, gameRow, addUser, writeCatalog };
