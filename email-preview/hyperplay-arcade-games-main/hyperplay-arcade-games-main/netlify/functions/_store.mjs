import { getStore } from '@netlify/blobs';
import zlib from 'node:zlib';
import seedBase64 from '../seed/seed-db.cjs';

const KEY = 'kikabet.db.gz';
let override = null;
export const useTestStore = fake => { override = fake; };
export const store = () => override || getStore({ name: 'hyperplay-db', consistency: 'strong' });

/* Load the SQLite file from Netlify Blobs. On the very first run the bundled seed
   (your original kikabet.db) is imported once and stored. */
export async function loadDb() {
  const s = store();
  let found = await s.getWithMetadata(KEY, { type: 'arrayBuffer' });
  if (!found) {
    const seed = seedBase64 ? Buffer.from(seedBase64, 'base64') : null;
    if (seed) {
      await s.set(KEY, seed, { onlyIfNew: true });
      found = await s.getWithMetadata(KEY, { type: 'arrayBuffer' });
    }
  }
  if (!found) return { bytes: null, etag: null };
  return { bytes: zlib.gunzipSync(Buffer.from(found.data)), etag: found.etag };
}

/* Optimistic concurrency: the write only succeeds if nobody else saved in the meantime. */
export async function saveDb(dbBytes, etag) {
  const gz = zlib.gzipSync(dbBytes, { level: 9 });
  const result = await store().set(KEY, gz, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
  return result?.modified !== false;
}
