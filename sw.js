/* Raise VERSION with every update so phones fetch the new files */
const VERSION = '2026-12-19.13';
const CACHE = 'lafzo-' + VERSION;
const FILES = [
  './', 'index.html', 'manifest.json', 'whyd.json', 'audio/words.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'vendor/firebase-firestore-compat.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

/* remove caches from older versions */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lafzo-') && k !== CACHE && k !== AUD && k !== 'lafzo-state').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* audio, icons and libraries never change at the same path: cache first (fast and offline).
   pages and data: network first so updates arrive, with the cache after 4 seconds on slow networks or when offline */
const AUD = 'lafzo-audio';
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/\/(audio\/(us|gb)|icons|vendor)\//.test(url.pathname)) {
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(/\/audio\//.test(url.pathname) ? AUD : CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  const net = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  const fallback = () => caches.match(req, {ignoreSearch: true}).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const t = setTimeout(() => fallback().then(r => { if (r && !done) { done = true; resolve(r); } }), 4000);
    net.then(r => { clearTimeout(t); if (!done) { done = true; resolve(r); } })
       .catch(() => { clearTimeout(t); fallback().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});

/* daily reminder: the page keeps its state in cache 'lafzo-state'; Chrome wakes us with periodic sync */
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
async function remindCheck() {
  const c = await caches.open('lafzo-state');
  const r = await c.match('reminder.json'); if (!r) return;
  const st = await r.json(); if (!st.on) return;
  const now = new Date(), today = dayKey(now);
  const [h, m] = (st.time || '20:00').split(':').map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (st.studied === today) return;
  const last = await c.match('reminded.txt');
  if (last && (await last.text()) === today) return;
  await c.put('reminded.txt', new Response(today));
  await self.registration.showNotification('Lafzo', {
    body: 'لم تتعلّم اليوم بعد ✍️ درس قصير يحافظ على سلسلتك.',
    icon: 'icons/icon-192.png', badge: 'icons/maskable-192.png', tag: 'lafzo-daily', lang: 'ar', dir: 'rtl'
  });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'lafzo-reminder') e.waitUntil(remindCheck()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow('./')));
});
