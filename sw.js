/* Raise VERSION with every update so phones fetch the new files */
const VERSION='2026-12-26.250';
const CACHE = 'lafzo-' + VERSION;
/* lesson data file: its name changes only when its content changes, so it is kept across app updates */
const DATA = 'data/d-5b67a25c86.js', DC = 'lafzo-data';
/* fonts never change at the same path: kept across updates, next to the data file */
const FONTS = ['space-grotesk-latin-wght', ...[400, 500, 600, 700].flatMap(w => ['arabic', 'latin'].map(s => 'ibm-plex-sans-arabic-' + s + '-' + w))].map(n => 'fonts/' + n + '-normal.woff2');
const FILES = [
  './', 'index.html', 'manifest.json', 'whyd.json', 'examples.json', 'audio/words.json',
  'icons/icon-g192.png', 'icons/icon-g512.png', 'icons/maskable-g192.png', 'icons/maskable-g512.png', 'icons/apple-touch-g.png', 'icons/mark.png',
  'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'vendor/firebase-firestore-compat.js', 'vendor/firebase-app-check-compat.js', 'vendor/firebase-messaging-compat.js'
];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, /^(vendor|icons)\//.test(f) ? {} : {cache: 'reload'})))),
    caches.open(DC).then(c => Promise.all([DATA, ...FONTS].map(f => c.match(f).then(r => r || c.add(f)))))]));
});

/* a new version takes over only when the open page says it is idle, or once no page is open */
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

/* remove caches from older versions */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lafzo-') && k !== CACHE && k !== AUD && k !== DC && k !== 'lafzo-state').map(k => caches.delete(k))))
    .then(() => caches.open(DC)).then(c => c.keys().then(ks => Promise.all(ks.filter(r => !r.url.endsWith(DATA) && !FONTS.some(f => r.url.endsWith(f))).map(r => c.delete(r)))))
    .then(() => self.clients.claim()));
});

/* audio, icons and libraries never change at the same path: cache first (fast and offline).
   pages and data: network first so updates arrive, with the cache after 4 seconds on slow networks or when offline */
const AUD = 'lafzo-audio';
/* look in the one cache that holds the file, by its exact address without the query: searching every cache with ignoreSearch
   reads all saved audio one by one, and the page stayed blank meanwhile */
const look = (name, key) => caches.open(name).then(c => c.match(key)).catch(() => undefined);
const keep = (name, key, res) => { if (res.ok) { const copy = res.clone(); caches.open(name).then(c => c.put(key, copy)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  /* lafzo.app keeps its sound files on audio.lafzo.app: ask with CORS so the saved copy is a normal, readable one */
  if (url.origin === 'https://audio.lafzo.app') {
    const k = url.origin + url.pathname;
    e.respondWith(look('lafzo-audio', k).then(r => r || fetch(k, { mode: 'cors', credentials: 'omit' }).then(res => keep('lafzo-audio', k, res))));
    return;
  }
  if (url.origin !== location.origin) return;
  const key = url.origin + url.pathname;
  if (/\/(audio\/(us|gb)f?|icons|vendor|data|fonts)\//.test(url.pathname)) {
    const name = /\/audio\//.test(url.pathname) ? AUD : /\/(data|fonts)\//.test(url.pathname) ? DC : CACHE;
    e.respondWith(look(name, key).then(r => r || fetch(req).then(res => keep(name, key, res))));
    return;
  }
  /* the app page opens from the cache at once and refreshes it in the background; the next open shows the update.
     if the phone's storage does not answer within 1.5 seconds, the page comes from the network instead */
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    const app = /\/(index\.html)?$/.test(url.pathname);
    const upd = fetch(req).then(res => keep(CACHE, key, res));
    e.waitUntil(upd.catch(() => {}));
    const saved = look(CACHE, key), wait = new Promise(r => setTimeout(r, 1500));
    e.respondWith(Promise.race([saved, wait]).then(hit => hit || upd.catch(() => saved.then(r => r || (app || req.mode === 'navigate' ? look(CACHE, new URL('index.html', self.registration.scope).href) : undefined)).then(r => r || Response.error()))));
    return;
  }
  const net = fetch(req).then(res => keep(CACHE, key, res));
  const fallback = () => look(CACHE, key);
  e.respondWith(new Promise(resolve => {
    let done = false;
    const t = setTimeout(() => fallback().then(r => { if (r && !done) { done = true; resolve(r); } }), 4000);
    net.then(r => { clearTimeout(t); if (!done) { done = true; resolve(r); } })
       .catch(() => { clearTimeout(t); fallback().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});

/* daily reminder: the page keeps its state in cache 'lafzo-state'; Chrome wakes us with periodic sync */
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function pickMsg(st, now) {
  const n = st.name ? st.name + '، ' : '', L = [];
  if (st.streak > 1) L.push(`${n}سلسلتك ${st.streak} أيام 🔥 لا تقطعها اليوم!`, `🔥 ${st.streak} أيام متتالية! جملة واحدة تكفي لتحافظ عليها.`);
  if (st.due > 0) L.push(`🔁 لديك ${st.due} كلمة تنتظر المراجعة، تكفيها دقيقتان.`);
  if (st.next) L.push(`📘 درسك التالي «${st.next}» جاهز لك.`);
  L.push(`${n}درس قصير اليوم يقرّبك من هدفك ✍️`, 'الإنجليزية تتحسّن بالاستمرار، خمس دقائق فقط؟ ⏱️', 'Lafzo ينتظرك 👋 هيا نُكمل.');
  return L[(now.getDate() + now.getMonth()) % L.length];
}
async function remindCheck() {
  const c = await caches.open('lafzo-state');
  const r = await c.match('reminder.json'); if (!r) return;
  const st = await r.json(); if (!st.on) return;
  const now = new Date(), today = dayKey(now);
  let [h, m] = (st.time || '20:00').split(':').map(Number);
  if (st.auto && st.usual != null) { h = Math.min(23, st.usual + 1); m = 0; }
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (st.studied === today) return;
  const last = await c.match('reminded.txt');
  if (last && (await last.text()) === today) return;
  await c.put('reminded.txt', new Response(today));
  await self.registration.showNotification('Lafzo', {
    body: pickMsg(st, now),
    icon: 'icons/icon-g192.png', badge: 'icons/maskable-g192.png', tag: 'lafzo-daily', lang: 'ar', dir: 'rtl'
  });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'lafzo-reminder') e.waitUntil(remindCheck()); });
/* daily reminder sent from the server (Firebase Cloud Messaging, data message) */
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data.json(); d = j.data || j; } catch (er) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Lafzo', {
    body: d.body || 'درس قصير اليوم يقرّبك من هدفك ✍️',
    icon: 'icons/icon-g192.png', badge: 'icons/maskable-g192.png', tag: 'lafzo-daily', lang: 'ar', dir: 'rtl'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow('./')));
});
