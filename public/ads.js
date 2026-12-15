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

  // Banners are injected straight into the page (not into an srcdoc iframe), so the ad network sees the real
  // site URL. They load one after another because each script reads the global `atOptions` when it runs.
  var queue = [], busy = false;

  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    var el = queue.shift();
    var b = BANNERS[el.getAttribute('data-size')];
    var finished = false;
    function next() {
      if (finished) return;
      finished = true;
      setTimeout(function () { busy = false; pump(); }, 300);
    }
    window.atOptions = { key: b.key, format: 'iframe', height: b.h, width: b.w, params: {} };
    var sc = document.createElement('script');
    sc.async = true;
    sc.setAttribute('data-cfasync', 'false');
    sc.src = 'https://bauval.org/22/' + b.key;
    sc.onload = next;
    sc.onerror = next;
    setTimeout(next, 5000);
    el.style.minHeight = b.h + 'px';
    el.appendChild(sc);
  }

  function render(el) {
    if (el.__hpLoaded) return;
    if (!BANNERS[el.getAttribute('data-size')]) return;
    el.__hpLoaded = true;
    queue.push(el);
    pump();
  }

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { io.unobserve(en.target); render(en.target); }
    });
  }, { rootMargin: '200px' }) : null;

  function scan(root) {
    var list = (root || document).querySelectorAll('.hp-sponsor[data-size]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.__hpSeen) continue;
      el.__hpSeen = true;
      if (io) io.observe(el); else render(el);
    }
  }

  function boot() {
    scan(document);
    // Slots added later by the single-page app
    if ('MutationObserver' in window) {
      new MutationObserver(function () { scan(document); }).observe(document.body, { childList: true, subtree: true });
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
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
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
