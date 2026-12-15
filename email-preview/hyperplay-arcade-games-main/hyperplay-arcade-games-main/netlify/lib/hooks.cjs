'use strict';
/* Work that must only run AFTER the database change was saved successfully. */
let queue = [];
function afterCommit(fn, critical = false) { queue.push({fn, critical}); }
function clearAfterCommit() { queue = []; }
async function runAfterCommit() {
  const jobs = queue; queue = [];
  for (const job of jobs) { try { await job.fn(); } catch (error) { if (job.critical) throw error; console.error('After-commit task failed:', error?.message || error); } }
}
/* Public pages and the catalog are cached on Netlify's CDN; purge them when the admin edits content. */
async function purgeSeoCache() {
  const { purgeCache } = await import('@netlify/functions');
  await purgeCache({ tags: ['seo', 'catalog'] });
}
module.exports = { afterCommit, clearAfterCommit, runAfterCommit, purgeSeoCache };
