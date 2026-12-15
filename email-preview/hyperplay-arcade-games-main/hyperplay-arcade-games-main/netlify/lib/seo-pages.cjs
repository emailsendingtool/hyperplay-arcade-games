'use strict';
/* Server-side SEO for every public URL: unique <title>, meta description, canonical, icons,
   Open Graph / Twitter cards and JSON-LD. Pages are cached by Netlify's CDN, so crawlers and
   repeat visitors rarely trigger a function run. */
const { db, getState } = require('./database.cjs');

const SITE = String(process.env.PUBLIC_SITE_URL || 'https://hyperplay-arcade-games.netlify.app').replace(/\/+$/, '');
const BRAND = 'HyperPlay Arcade';
const LOGO = `${SITE}/assets/hyperplay-arcade-icon.svg`;
const OG_DEFAULT = `${SITE}/og-image.png`;

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const xml = v => esc(v).replace(/&#39;/g, '&apos;');
const plain = v => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
function clip(text, max) {
  const t = plain(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 25)).replace(/[\s,;:.\-–—]+$/, '') + '…';
}
const jsonLd = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

/* ---------- static pages: natural, readable titles and descriptions ---------- */
const PAGES = {
  '/': {
    title: `${BRAND} – Free Online Arcade Games & Game Lobby`,
    description: 'Play free online arcade games in your browser. Browse top-rated titles like Hammer of Vulcan, The Knight King and The Dog House, climb the rankings and collect daily rewards on HyperPlay Arcade.',
    keywords: 'free online arcade games, play games online, browser games, arcade game lobby, free demo games, game rankings, daily rewards, HyperPlay Arcade',
    h1: 'Free Online Arcade Games', crumb: 'Home',
  },
  '/games': {
    title: `All Arcade Games – Play Free in Your Browser | ${BRAND}`,
    description: 'Browse the full HyperPlay Arcade game library. Filter by category or provider, check player ratings and open any game page for a free instant demo — no download needed.',
    keywords: 'arcade games list, free browser games, play arcade games online, game library, Pragmatic Play demo, Evoplay demo, new arcade games',
    h1: 'All Arcade Games', crumb: 'Games',
  },
  '/about': {
    title: `About ${BRAND} – Free Arcade Game Hub`,
    description: 'Learn what HyperPlay Arcade offers: a free game lobby with curated arcade titles, player ratings, rankings, VIP levels and community features — built for entertainment with demo balances only.',
    keywords: 'about HyperPlay Arcade, arcade game hub, free game lobby, game community, demo games',
    h1: `About ${BRAND}`, crumb: 'About',
  },
  '/support': {
    title: `Support & Help Center | ${BRAND}`,
    description: 'Need help with your HyperPlay Arcade account, wallet, VIP room or a game? Send a message to the support team and get an answer quickly.',
    keywords: 'HyperPlay Arcade support, account help, contact support, game help, wallet help',
    h1: 'Support & Help Center', crumb: 'Support',
  },
  '/rankings': {
    title: `Player Rankings & Leaderboards | ${BRAND}`,
    description: 'See the top HyperPlay Arcade players, leaderboard positions and rank levels. Play more games, earn points and climb the rankings.',
    keywords: 'game leaderboard, player rankings, top players, arcade ranking system, rank levels',
    h1: 'Player Rankings', crumb: 'Rankings', alias: ['/ranks'],
  },
  '/vip': {
    title: `VIP Club – Levels, Rewards & Perks | ${BRAND}`,
    description: 'Explore the HyperPlay Arcade VIP Club: level up as you play, unlock avatars, badges and room rewards, and follow your progress to the next tier.',
    keywords: 'VIP club, VIP levels, player rewards, arcade VIP perks, level up rewards',
    h1: 'VIP Club', crumb: 'VIP Club',
  },
  '/refer': {
    title: `Refer & Earn – Invite Friends | ${BRAND}`,
    description: 'Invite friends to HyperPlay Arcade with your personal link and earn diamonds for each friend who joins. Share, play together and grow your rewards.',
    keywords: 'refer and earn, invite friends, referral rewards, share arcade games, friend invite link',
    h1: 'Refer & Earn', crumb: 'Refer & Earn',
  },
  '/news': {
    title: `Game News & Updates | ${BRAND}`,
    description: 'Latest HyperPlay Arcade news, new game releases, level updates and feature announcements — all in one place.',
    keywords: 'arcade game news, new game releases, game updates, HyperPlay Arcade news',
    h1: 'News & Updates', crumb: 'News',
  },
  '/daily': {
    title: `Daily Rewards – Claim Free Diamonds | ${BRAND}`,
    description: 'Check in every day to claim your HyperPlay Arcade daily reward. Keep your streak going for bigger diamond bonuses through the week.',
    keywords: 'daily rewards, daily check-in, free diamonds, login streak bonus',
    h1: 'Daily Rewards', crumb: 'Daily Rewards',
  },
};
const PRIVATE_ROUTES = new Set(['/profile', '/messages', '/exchange', '/achievements', '/transactions', '/favorites', '/find-friends', '/vip-games']);

/* ---------- data ---------- */
function loadGames() {
  const rows = db.prepare('SELECT id,name,provider,category,description,img,slug,seo_title,seo_description,seo_keywords FROM games ORDER BY position ASC,id ASC').all()
    .map(g => ({ ...g, slug: g.slug || g.id }));
  const seen = new Map();
  for (const g of rows) { const k = g.name.trim().toLowerCase(); g.dupIndex = seen.get(k) || 0; seen.set(k, g.dupIndex + 1); }
  return rows;
}
function imageUrl(game) { const img=String(game.img||'').trim(); if(/^https:\/\//i.test(img))return img; if(/^\/?assets\//i.test(img))return `${SITE}/${img.replace(/^\/+/, '')}`; return img?`${SITE}/assets/${encodeURIComponent(img)}`:OG_DEFAULT; }
function categoryLabel(game) { return String(game.category || '').toLowerCase() === 'slots' ? 'Arcade Game' : game.category; }

function gameMeta(game) {
  const label = categoryLabel(game);
  const edition = game.dupIndex > 0 ? ` (Version ${game.dupIndex + 1})` : '';
  const name = `${game.name}${edition}`;
  const title = clip(game.seo_title || `${name} – Play Free Online | ${BRAND}`, 70);
  const lead = plain(game.description).split(/(?<=[.!?])\s/)[0] || '';
  const description = clip(game.seo_description || `Play ${name} by ${game.provider} free in your browser. ${lead} Instant demo on ${BRAND} – no download needed.`, 158);
  const keywords = game.seo_keywords || [
    name, `${game.name} demo`, `play ${game.name} free`, `${game.name} ${game.provider}`, `${game.provider} games`,
    `free ${label.toLowerCase()}s online`, 'play in browser', 'free demo game', BRAND,
  ].join(', ');
  return { title, description, keywords, name, label };
}

/* ---------- head injection ---------- */
function headBlock(m) {
  const robots = m.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
  const image = m.image || OG_DEFAULT;
  return `
  <title>${esc(m.title)}</title>
  <meta name="description" content="${esc(m.description)}" />
  <meta name="keywords" content="${esc(m.keywords || '')}" />
  <meta name="robots" content="${robots}" />
  <link id="canonicalUrl" rel="canonical" href="${esc(m.url)}" />
  <meta name="application-name" content="${BRAND}" />
  <meta name="apple-mobile-web-app-title" content="${BRAND}" />
  <meta name="format-detection" content="telephone=no" />
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta property="og:site_name" content="${BRAND}" />
  <meta property="og:type" content="${m.ogType || 'website'}" />
  <meta property="og:title" content="${esc(m.title)}" />
  <meta property="og:description" content="${esc(m.description)}" />
  <meta property="og:url" content="${esc(m.url)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:alt" content="${esc(m.imageAlt || `${BRAND} logo`)}" />
  <meta property="og:locale" content="en_US" />
  <meta name="twitter:card" content="${m.image ? 'summary_large_image' : 'summary_large_image'}" />
  <meta name="twitter:title" content="${esc(m.title)}" />
  <meta name="twitter:description" content="${esc(m.description)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  ${(m.jsonld || []).map(jsonLd).join('\n  ')}
  `;
}
const websiteLd = () => ({
  '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, alternateName: 'HyperPlay Arcade Games', url: `${SITE}/`,
  inLanguage: 'en', description: PAGES['/'].description,
});
const orgLd = () => ({ '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, url: `${SITE}/`, logo: { '@type': 'ImageObject', url: LOGO } });
const crumbLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] })),
});

function injectHead(shell, m, bodyHtml) {
  let page = shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta name="description"[^>]*>\s*/i, '')
    .replace(/<meta name="keywords"[^>]*>\s*/i, '')
    .replace(/<link id="canonicalUrl"[^>]*>\s*/i, '')
    .replace(/<meta property="og:(title|description)"[^>]*>\s*/gi, '');
  page = page.replace(/<\/head>/i, `${headBlock(m)}\n</head>`);
  if (bodyHtml) page = page.replace(/<body([^>]*)>/i, `<body$1>\n${bodyHtml}`);
  return page;
}
/* Real, crawlable text + links (shown only when JavaScript is off or has not loaded yet). */
function noscriptBlock(h1, intro, links) {
  const list = links.map(l => `<li><a href="${esc(l[0])}">${esc(l[1])}</a></li>`).join('');
  return `<noscript><main style="max-width:920px;margin:0 auto;padding:24px;font:16px/1.6 system-ui,sans-serif;color:#e8ecff;background:#101525"><h1>${esc(h1)}</h1><p>${esc(intro)}</p><nav aria-label="${BRAND} pages"><ul>${list}</ul></nav></main></noscript>`;
}
function navLinks(games) {
  return [['/', 'Home'], ['/games', 'All games'], ['/rankings', 'Rankings'], ['/vip', 'VIP Club'], ['/refer', 'Refer & Earn'], ['/news', 'News'], ['/about', 'About'], ['/support', 'Support'], ['/sitemap', 'Game directory'],
    ...games.map(g => [`/game/${encodeURIComponent(g.slug)}`, `${g.name} – ${g.provider}`])];
}

/* ---------- renderers ---------- */
function renderPage(shell, pathname) {
  const route = pathname.replace(/\/+$/, '') || '/';
  const games = loadGames();
  const key = PAGES[route] ? route : Object.keys(PAGES).find(k => (PAGES[k].alias || []).includes(route));
  let info = key ? PAGES[key] : null;
  let canonicalPath = key || route;
  let noindex = false;
  if (!info) {
    if (/^\/games\/[a-z0-9-]+$/i.test(route)) {
      const filter = decodeURIComponent(route.split('/')[2]).replace(/^(home|category)-/, '').replace(/-/g, ' ');
      const label = filter.replace(/\b\w/g, c => c.toUpperCase());
      info = {
        title: `${label} Games – Play Free Online | ${BRAND}`,
        description: `Browse ${label.toLowerCase()} games on HyperPlay Arcade. Check ratings, see how many players joined and open a free instant demo.`,
        keywords: `${label.toLowerCase()} games, free ${label.toLowerCase()} games online, play ${label.toLowerCase()} in browser, ${BRAND}`,
        h1: `${label} Games`, crumb: label,
      };
    } else { info = { title: `${BRAND} – Free Online Arcade Games`, description: PAGES['/'].description, keywords: PAGES['/'].keywords, h1: BRAND, crumb: BRAND }; noindex = true; canonicalPath = '/'; }
  }
  if (PRIVATE_ROUTES.has(route) || /^\/(player|leaderboard-game|play|room)\//.test(route)) {
    noindex = true;
    info = { ...info, title: `${BRAND} – Your Arcade Account`, description: 'Your HyperPlay Arcade account area.' };
    canonicalPath = '/';
  }
  const url = `${SITE}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const jsonld = [websiteLd(), orgLd()];
  if (canonicalPath !== '/') jsonld.push(crumbLd([['Home', `${SITE}/`], [info.crumb || info.h1, url]]));
  if (canonicalPath === '/' || canonicalPath === '/games') {
    jsonld.push({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Arcade games', itemListElement: games.slice(0, 30).map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/game/${encodeURIComponent(g.slug)}`, name: g.name })) });
  }
  const body = noindex ? '' : noscriptBlock(info.h1 || BRAND, info.description, navLinks(games));
  return injectHead(shell, { ...info, url, noindex, jsonld }, body);
}

function renderGame(shell, slug) {
  const games = loadGames();
  const game = games.find(g => g.slug === slug || g.id === slug);
  if (!game) return null;
  const m = gameMeta(game);
  const url = `${SITE}/game/${encodeURIComponent(game.slug)}`;
  const image = imageUrl(game);
  const jsonld = [
    websiteLd(),
    crumbLd([['Home', `${SITE}/`], ['Games', `${SITE}/games`], [m.name, url]]),
    {
      '@context': 'https://schema.org', '@type': 'VideoGame', name: m.name, url, image, description: m.description,
      genre: m.label, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any',
      publisher: { '@type': 'Organization', name: game.provider }, inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: BRAND, url: `${SITE}/` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    },
  ];
  const body = noscriptBlock(m.name, m.description, [[ '/games', 'All games' ], ['/', 'Home'], ...navLinks(games).slice(2)]);
  const related = games.filter(g => g.id !== game.id).slice(0, 0);
  void related;
  return injectHead(shell, { title: m.title, description: m.description, keywords: m.keywords, url, image, imageAlt: `${m.name} game cover`, ogType: 'website', jsonld }, body);
}

function sitemapXml(games) {
  const now = new Date().toISOString().slice(0, 10);
  const pages = [['/', '1.0', 'daily'], ['/games', '0.9', 'daily'], ['/rankings', '0.6', 'daily'], ['/vip', '0.6', 'weekly'], ['/refer', '0.5', 'monthly'], ['/news', '0.5', 'weekly'], ['/daily', '0.4', 'monthly'], ['/about', '0.5', 'monthly'], ['/support', '0.5', 'monthly'], ['/sitemap', '0.5', 'weekly']];
  const entry = (loc, prio, freq, image) => `  <url><loc>${xml(SITE + loc)}</loc><lastmod>${now}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority>${image ? `<image:image><image:loc>${xml(image)}</image:loc></image:image>` : ''}</url>`;
  const rows = [...pages.map(p => entry(p[0] === '/' ? '/' : p[0], p[1], p[2])), ...games.map(g => entry(`/game/${encodeURIComponent(g.slug)}`, '0.8', 'weekly', imageUrl(g)))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`;
}
function robotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /admin-world\nDisallow: /admin.html\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`;
}
const DEFAULT_LLMS = `# ${BRAND}\n\n> Free online arcade game lobby with demo games, rankings, VIP levels and daily rewards.\n\n## Key pages\n- [Home](/)\n- [Games](/games)\n- [Rankings](/rankings)\n- [About](/about)\n- [Support](/support)\n- [Game directory](/sitemap)\n- [XML sitemap](/sitemap.xml)\n\nThis site is for entertainment. It uses demo balances and does not process real-money gambling.\n`;
function llmsTxt() { return String(getState('site:llms-content', DEFAULT_LLMS) ?? ''); }

function sitemapHtml(template, games) {
  const groups = new Map();
  for (const g of games) { const label = categoryLabel(g); if (!groups.has(label)) groups.set(label, []); groups.get(label).push(g); }
  const markup = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([category, items]) => `
    <section class="sitemap-group" aria-labelledby="category-${esc(category.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">
      <div class="group-heading"><span class="group-icon" aria-hidden="true">✦</span><div><h2 id="category-${esc(category.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">${esc(category)}</h2><p>${items.length} game${items.length === 1 ? '' : 's'} in this collection</p></div></div>
      <ul>${items.map(g => `<li><span class="game-mark" aria-hidden="true">${esc(g.name.trim().charAt(0).toUpperCase() || 'G')}</span><span class="game-copy"><b>${esc(g.name)}</b><small>${esc(g.provider)} · /game/${esc(g.slug)}</small></span><a href="/game/${encodeURIComponent(g.slug)}" aria-label="Open ${esc(g.name)} page">View game <span aria-hidden="true">↗</span></a></li>`).join('')}</ul>
    </section>`).join('') || '<p class="empty">No games have been published yet.</p>';
  const m = {
    title: `Game Directory – All ${BRAND} Games by Category`, description: 'Every HyperPlay Arcade game page in one directory, grouped by category. Open any title for a free instant demo in your browser.',
    keywords: 'game directory, all arcade games, free games list, HyperPlay Arcade sitemap', url: `${SITE}/sitemap`,
    jsonld: [websiteLd(), crumbLd([['Home', `${SITE}/`], ['Game directory', `${SITE}/sitemap`]])],
  };
  let page = template.replace('__GAME_COUNT__', String(games.length)).replace('__CATEGORY_COUNT__', String(groups.size)).replace('__SITEMAP_GROUPS__', markup)
    .replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta name="description"[^>]*>\s*/i, '').replace(/<link rel="canonical"[^>]*>\s*/i, '');
  return page.replace('</head>', `${headBlock(m)}</head>`);
}

module.exports = { SITE, renderPage, renderGame, sitemapXml, sitemapHtml, robotsTxt, llmsTxt, loadGames, gameMeta, PAGES };
