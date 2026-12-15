import './_shim.mjs';
import { loadDb } from './_store.mjs';
import database from '../lib/database.cjs';
import seo from '../lib/seo-pages.cjs';
import pageData from '../data/shell.cjs';
const { openDatabase } = database;
const { shell, sitemapTemplate } = pageData;

/* Same for every visitor -> cache on Netlify's CDN (purged automatically when the admin edits games). */
const CACHE = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800, durable',
  'Netlify-Cache-Tag': 'seo',
  'X-Content-Type-Options': 'nosniff',
};
const send = (body, type, status = 200, extra = {}) => new Response(body, { status, headers: { 'Content-Type': type, ...(status === 200 ? CACHE : { 'Cache-Control': 'public, max-age=60' }), ...extra } });

export default async (request) => {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const path = new URL(request.url).pathname;
  const { bytes } = await loadDb();
  await openDatabase(bytes);

  if (path === '/robots.txt') return send(seo.robotsTxt(), 'text/plain; charset=utf-8');
  if (path === '/llms.txt') return send(seo.llmsTxt(), 'text/plain; charset=utf-8');
  if (path === '/sitemap.xml') return send(seo.sitemapXml(seo.loadGames()), 'application/xml; charset=utf-8');
  if (/^\/sitemap\/?$/.test(path)) return send(seo.sitemapHtml(sitemapTemplate, seo.loadGames()), 'text/html; charset=utf-8');
  const game = path.match(/^\/game\/([^/]+)\/?$/);
  if (game) {
    let slug; try { slug = decodeURIComponent(game[1]); } catch { return send('Bad path.', 'text/plain; charset=utf-8', 400); }
    const html = seo.renderGame(shell, slug);
    if (!html) return send(seo.renderPage(shell, '/__not-found').replace('index,follow', 'noindex,follow'), 'text/html; charset=utf-8', 404);
    return send(html, 'text/html; charset=utf-8');
  }
  return send(seo.renderPage(shell, path), 'text/html; charset=utf-8');
};

export const config = {
  path: ['/', '/home', '/games', '/games/*', '/game/*', '/about', '/support', '/rankings', '/ranks', '/profile', '/messages', '/news', '/exchange',
    '/achievements', '/transactions', '/daily', '/vip', '/vip-games', '/find-friends', '/favorites', '/refer', '/player/*', '/leaderboard-game/*',
    '/play/*', '/room/*', '/sitemap', '/sitemap/', '/sitemap.xml', '/robots.txt', '/llms.txt'],
};
