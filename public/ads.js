/* HyperPlay-Arcade ads loader.
 * - Admin pages are never touched (this file is not included there, and it also refuses to run on /admin*).
 * - Banner slots are written as <div class="hp-sponsor" data-size="300x250|160x300|320x50"></div>.
 *   Each banner is rendered inside its own iframe (srcdoc) so the different `atOptions` objects never clash,
 *   and it is loaded only when the slot becomes visible (works with the single-page app: hidden views load nothing).
 * - Also shows a small "open in your browser" tip inside Facebook / Instagram / TikTok / X / LinkedIn in-app browsers.
 */
(function () {
  'use strict';
  if (/^\/admin/i.test(location.pathname)) return;

  var BANNERS = {
    '300x250': { key: 'e4e6664180030c76c237976db76b1e27', w: 300, h: 250 },
    '160x300': { key: '74d3dbed882b30c9f636b46f6f1231ec', w: 160, h: 300 },
    '320x50': { key: 'ef8729c3892f4aad7fc36143ea595382', w: 320, h: 50 }
  };

  var css = [
    '.hp-sponsor{display:block;margin:14px auto;max-width:100%;text-align:center;line-height:0;overflow:hidden}',
    '.hp-sponsor[data-size="320x50"]{min-height:50px}',
    '.hp-sponsor[data-size="300x250"]{min-height:250px}',
    '.hp-sponsor[data-size="160x300"]{min-height:300px}',
    '.hp-sponsor iframe{border:0;display:block;margin:0 auto;max-width:100%;background:transparent}',
    '.hp-sponsor-row{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:16px;margin:16px auto;max-width:100%}',
    '.hp-sponsor-row .hp-sponsor{margin:0}',
    '.hp-sponsor-native{display:block;margin:16px auto;max-width:100%;min-height:1px}',
    '.hp-sponsor-modal{flex:none;margin:0;padding:6px 0;background:#111522;border-top:1px solid #ffffff12}',
    '@media(max-width:700px){.hp-sponsor[data-size="160x300"]{display:none}}',
    '.hp-inapp-tip{position:fixed;left:8px;right:8px;top:8px;z-index:2147483000;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 12px;border-radius:12px;background:#1c2233;color:#e8ecff;font:13px/1.35 system-ui,sans-serif;border:1px solid #ffffff26;box-shadow:0 8px 30px #0008}',
    '.hp-inapp-tip span{flex:1 1 180px}',
    '.hp-inapp-tip button{border:0;border-radius:8px;padding:7px 11px;font:600 12px system-ui,sans-serif;cursor:pointer;background:#78d5ff;color:#06121d}',
    '.hp-inapp-tip button.x{background:transparent;color:#aab2c2;font-size:18px;padding:2px 8px}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Use a parser-inserted provider script in a separate frame for each placement.
  // This keeps document.write and the provider's global atOptions out of the SPA.
  function render(el) {
    if (el.__hpLoaded) return;
    var b = BANNERS[el.getAttribute('data-size')];
    if (!b) return;
    el.__hpLoaded = true;
    var frame = document.createElement('iframe');
    frame.title = 'Advertisement';
    frame.width = String(b.w);
    frame.height = String(b.h);
    frame.scrolling = 'no';
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    var options = JSON.stringify({ key: b.key, format: 'iframe', height: b.h, width: b.w, params: {} });
    var src = 'https://bauval.org/22/' + b.key;
    frame.srcdoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>html,body{margin:0;padding:0;overflow:hidden}</style></head><body>' +
      '<script>var atOptions=' + options + ';<\/script>' +
      '<script data-cfasync="false" src="' + src + '"><\/script></body></html>';
    el.appendChild(frame);
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { io.unobserve(entry.target); render(entry.target); }
    });
  }, { rootMargin: '200px' }) : null;

  function observe(el) {
    if (el.__hpSeen || !BANNERS[el.getAttribute('data-size')]) return;
    el.__hpSeen = true;
    if (io) io.observe(el); else render(el);
  }

  function scan(root) {
    if (root.nodeType === 1 && root.matches('.hp-sponsor[data-size]')) observe(root);
    if (root.querySelectorAll) root.querySelectorAll('.hp-sponsor[data-size]').forEach(observe);
  }

  function boot() {
    scan(document);
    if ('MutationObserver' in window) {
      new MutationObserver(function (changes) {
        changes.forEach(function (change) {
          change.addedNodes.forEach(function (node) { if (node.nodeType === 1) scan(node); });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
    inAppTip();
  }

  function inAppTip() {
    var ua = navigator.userAgent || '';
    if (!/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|Twitter|LinkedInApp|Snapchat|Pinterest/i.test(ua)) return;
    try { if (sessionStorage.getItem('hp-inapp-tip') === '1') return; } catch (e) {}
    var bar = document.createElement('div');
    bar.className = 'hp-inapp-tip';
    bar.setAttribute('role', 'note');
    var msg = document.createElement('span');
    msg.textContent = 'For the best experience, open HyperPlay-Arcade in your phone browser (Chrome / Safari).';
    bar.appendChild(msg);
    var url = location.href;
    if (/Android/i.test(ua)) {
      var open = document.createElement('button');
      open.type = 'button'; open.textContent = 'Open in Chrome';
      open.onclick = function () {
        location.href = 'intent://' + location.host + location.pathname + location.search + location.hash +
          '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
      };
      bar.appendChild(open);
    }
    var copy = document.createElement('button');
    copy.type = 'button'; copy.textContent = 'Copy link';
    copy.onclick = function () {
      function done() { copy.textContent = 'Copied ✓'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { copy.textContent = 'Copy failed'; });
      else { var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); }
    };
    bar.appendChild(copy);
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    x.onclick = function () { bar.remove(); try { sessionStorage.setItem('hp-inapp-tip', '1'); } catch (e) {} };
    bar.appendChild(x);
    document.body.appendChild(bar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
