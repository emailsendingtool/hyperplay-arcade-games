import './_shim.mjs';
import { loadDb, saveDb } from './_store.mjs';
import database from '../lib/database.cjs';
import referrals from '../lib/referrals.cjs';

// Scheduled functions run once per minute, including when nobody has the site open.
// Conditional Blob writes retry the whole transaction if another request wins a race.
export default async function referralRewards() {
  for (let i = 0; i < 8; i++) {
    const { bytes, etag } = await loadDb();
    await database.openDatabase(bytes);
    referrals.settle();
    if (!database.hasChanged()) return new Response('No rewards due');
    if (await saveDb(database.exportDatabase(), etag)) return new Response('Rewards processed');
  }
  console.error('Referral reward save conflicted; the next scheduled run will retry.');
  return new Response('Save conflicted', { status: 503 });
}
export const config = { schedule: '* * * * *' };
