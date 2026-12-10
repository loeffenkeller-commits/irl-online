/* IRL Online service worker: instant loads and offline play.
   Shell files are served from cache and refreshed in the background,
   so edits you push show up after one reload. Bump VERSION to force a clean update.
   Page loads are cached under the app's root URL, never under index.html: Cloudflare answers
   /index.html with a redirect to /, and browsers refuse a redirected response for a page load. */
const VERSION = 'irl-online-v1.6.0';
const FONT_CACHE = 'irl-fonts-v1';
// These versions cached that redirect and broke every reload, so a new version replaces them at once
const BROKEN = ['irl-online-v1.0.0', 'irl-online-v1.1.0'];
const SHELL = [
  './', 'js/crash.js', 'fonts/big-shoulders-display.woff', 'fonts/silkscreen.woff', 'css/app.css', 'manifest.webmanifest',
  'js/data.js', 'js/data-events.js', 'js/data-events-2.js', 'js/data-events-3.js', 'js/data-dates.js', 'js/core.js', 'js/events.js', 'js/fx.js', 'js/charts.js', 'js/email.js', 'js/ui.js',
  'js/view-today.js', 'js/view-quests.js', 'js/view-hero.js', 'js/view-world.js', 'js/view-stats.js', 'js/view-settings.js', 'js/view-events.js', 'js/phone.js', 'js/gm.js', 'js/wrapped.js', 'js/backups.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

// A response that went through a redirect cannot answer a page load, so copy it into a plain one
const plain = res => (res && res.redirected) ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL);
    if ((await caches.keys()).some(k => BROKEN.includes(k))) self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== FONT_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; } catch (err) { return hit || Response.error(); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  const nav = req.mode === 'navigate';
  const key = nav ? self.registration.scope : req; // every page load gets the app shell at the root URL
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(key, { ignoreSearch: nav });
    const refresh = fetch(key, { cache: 'no-cache' }).then(res => {
      if (!res || !res.ok || res.type !== 'basic') return res;
      const good = plain(res);
      cache.put(key, good.clone());
      return good;
    }).catch(() => null);
    if (hit) { e.waitUntil(refresh); return plain(hit); }
    const res = await refresh;
    return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  })());
});

/* Push notifications sent by the Worker (see src/push-rules.js for what gets sent and when) */
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (err) { m = { title: 'IRL Online', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(m.title || 'IRL Online', {
    body: m.body || '', tag: m.tag || 'irl', renotify: !!m.tag,
    icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: m.url || './' }
  }));
});

// Tapping a notification opens the app (or brings it forward) on the right screen
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if ('focus' in c) { await c.focus(); if (target !== c.url && 'navigate' in c && target.includes('#')) { try { c.postMessage({ type: 'open', url: target }); } catch (err) { /* ignore */ } } return; }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});

// The subscription can be replaced by the browser; tell the app so it signs the new one up
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => all.forEach(c => c.postMessage({ type: 'resubscribe' }))));
});
