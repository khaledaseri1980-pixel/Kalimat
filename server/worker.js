/* the only server code of the site: Paddle notifications. Everything else is served as plain files.
   Secrets live in the Worker's settings, never here: PADDLE_WEBHOOK_SECRET, FIREBASE_SA (the service account JSON),
   PADDLE_API_KEY (to stop a subscription) and OWNER_EMAIL (so the owner can stop one when deleting an account). */
const PRICES = {
  pri_01mb4qqgwemr2sdzqyrt07xsjt: 0, pri_01mb4qrejtwkrrbn9nhv0bmnsx: 0, pri_01mb4qsax2tdakxbjb08d8jmtc: 0,
  pri_01mb4qt0bs816grxpdz1n7xpvq: 1, pri_01mb4qtxvhxf1ym1qbwe7g8842: 1, pri_01mb4qvqw9f4cez3nhmn1bxht6: 1
};
/* one day for the renewal notice to arrive, so a paying person is never cut off at the turn of a period */
const GRACE = 864e5;
const enc = new TextEncoder();
const ms = t => t ? Date.parse(t) || 0 : 0;

export async function verify(header, body, secret, now) {
  const parts = String(header || '').split(';').map(p => p.split('='));
  const ts = (parts.find(p => p[0] === 'ts') || [])[1];
  if (!ts || !secret || !(Math.abs(now / 1000 - +ts) <= 300)) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of parts) {
    if (k !== 'h1' || !/^[0-9a-f]{64}$/.test(v || '')) continue;
    const sig = Uint8Array.from(v.match(/../g), h => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', key, sig, enc.encode(ts + ':' + body))) return true;
  }
  return false;
}

/* what one subscription is worth after this notice; cur is what was stored for it */
export function next(cur, type, d, at) {
  const s = { until: 0, fam: 0, at: 0, floor: 0, ...cur };
  const per = d.current_billing_period || {};
  if (at < s.at) return null;                       /* an older notice that arrived late */
  s.at = at;
  s.fam = (d.items || []).some(i => PRICES[i.price && i.price.id] === 1) ? 1 : 0;
  const plan = d.scheduled_change, stop = plan && (plan.action === 'cancel' || plan.action === 'pause') ? ms(plan.effective_at) : 0;
  s.ends = stop || d.status === 'canceled' || d.status === 'paused' ? 1 : 0;
  if (d.status === 'active' || d.status === 'trialing') {
    if (s.floor && !(ms(per.starts_at) > s.floor)) return s;     /* the refunded period gives nothing back */
    const end = ms(per.ends_at) || ms(d.next_billed_at);
    if (end) s.until = stop ? Math.min(stop, end) : end + GRACE;
  } else if (d.status === 'past_due') {
    /* the new period is not paid: keep only what was paid before it */
    const paid = ms(per.starts_at);
    if (paid) s.until = Math.min(s.until, paid + GRACE);
  } else if (d.status === 'canceled') s.until = Math.min(s.until, ms(d.canceled_at) || at);
  else if (d.status === 'paused') s.until = Math.min(s.until, ms(d.paused_at) || at);
  return s;
}

/* ---------- Firestore through its REST interface ---------- */
let TOKEN = null;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function token(sa) {
  if (TOKEN && TOKEN.exp > Date.now() + 6e4) return TOKEN.v;
  const iat = Math.floor(Date.now() / 1000);
  const head = b64(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))) + '.' + b64(enc.encode(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600 })));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const jwt = head + '.' + b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head)));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt });
  if (!r.ok) throw Error('token ' + r.status);
  const j = await r.json();
  TOKEN = { v: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return TOKEN.v;
}
const val = v => typeof v === 'number' ? { integerValue: String(Math.trunc(v)) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };
const plain = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : 'booleanValue' in v ? v.booleanValue : v.stringValue]));
async function db(env) {
  const sa = JSON.parse(env.FIREBASE_SA), root = `projects/${sa.project_id}/databases/(default)/documents`;
  const api = 'https://firestore.googleapis.com/v1/', auth = { authorization: 'Bearer ' + await token(sa) };
  return {
    async get(path) {
      const r = await fetch(api + root + '/' + path, { headers: auth });
      if (r.status === 404) return null;
      if (!r.ok) throw Error('read ' + r.status);
      const j = await r.json();
      return { data: plain(j.fields), updateTime: j.updateTime };
    },
    async subsOf(uid) {
      const r = await fetch(api + root + ':runQuery', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' },
        body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'paddle_subs' }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } } } }) });
      if (!r.ok) throw Error('query ' + r.status);
      return (await r.json()).filter(x => x.document).map(x => x.document.name.split('/').pop());
    },
    /* one write; old is what get() returned, so a change made in between fails the whole commit */
    set(path, data, old) {
      const w = { update: { name: root + '/' + path, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, val(v)])) },
        currentDocument: old ? { updateTime: old.updateTime } : { exists: false } };
      if (old) w.updateMask = { fieldPaths: Object.keys(data) };
      return w;
    },
    /* false when someone else wrote first */
    async commit(writes) {
      const r = await fetch(api + root + ':commit', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ writes }) });
      if (r.ok) return true;
      const t = await r.text();
      if (r.status === 409 || /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(t)) return false;
      throw Error('write ' + r.status);
    }
  };
}

const isRefund = ev => {
  const d = ev.data || {};
  return String(ev.event_type || '').startsWith('adjustment.') && d.status === 'approved' && (d.action === 'chargeback' || d.action === 'refund' &&
    (d.type === 'full' || (d.items || []).length > 0 && d.items.every(i => i.type === 'full')));
};

/* one notice: the log line, the subscription and the person's entitlement are written together or not at all */
export async function handle(store, ev, now) {
  const id = ev.event_id, type = String(ev.event_type || ''), d = ev.data || {}, at = ms(ev.occurred_at);
  if (!/^[A-Za-z0-9_]{5,80}$/.test(id || '') || !at) return 'bad-event';
  const isSub = type.startsWith('subscription.'), isAdj = type.startsWith('adjustment.');
  const sub = String((isSub ? d.id : d.subscription_id) || '');
  for (let tries = 0; tries < 5; tries++) {
    if (await store.get('paddle_events/' + id)) return 'duplicate';
    const log = { type, at, got: now, sub, uid: '', result: 'logged' }, writes = [];
    const done = async result => {
      log.result = result;
      return await store.commit([store.set('paddle_events/' + id, log), ...writes]) ? result : null;
    };
    let out;
    const refund = isRefund(ev);
    if (!(isSub || refund) || !/^sub_[a-z0-9]{10,60}$/.test(sub)) out = await done('logged');
    else {
      const map = await store.get('paddle_subs/' + sub);
      /* the account is fixed by the first notice of the subscription */
      const uid = map ? map.data.uid : String((d.custom_data && d.custom_data.uid) || '');
      const floor = (map && map.data.floor) || 0, seen = (map && map.data.at) || 0;
      if (!/^[A-Za-z0-9]{10,128}$/.test(uid)) out = await done(isSub ? 'no-account' : 'unknown-subscription');
      else if (isSub && !(d.items || []).some(i => i.price && i.price.id in PRICES)) { log.uid = uid; out = await done('unknown-price'); }
      else {
        log.uid = uid;
        const ent = await store.get('ent/' + uid);
        let subs = {};
        try { subs = JSON.parse((ent && ent.data.subs) || '{}'); } catch (e) {}
        /* what the owner set by hand before any payment stays */
        if (ent && !ent.data.subs && ent.data.until) subs.manual = { until: ent.data.until, fam: ent.data.fam ? 1 : 0 };
        const cur = { until: 0, fam: 0, at: 0, ...subs[sub] };
        cur.at = Math.max(cur.at, seen); cur.floor = Math.max(cur.floor || 0, floor);
        const s = isSub ? next(cur, type, d, at) : { ...cur, until: Math.min(cur.until, now), floor: Math.max(cur.floor, at) };
        if (!s) out = await done('old');
        else {
          subs[sub] = s;
          const live = Object.values(subs);
          const until = Math.max(0, ...live.map(x => x.until));
          const famUntil = Math.max(0, ...live.filter(x => x.fam).map(x => x.until));
          const fam = famUntil > now;
          /* nothing renews: every subscription still giving time has an end */
          const alive = live.filter(x => x.until > now);
          const ends = alive.length > 0 && alive.every(x => x.ends);
          writes.push(store.set('ent/' + uid, { until: fam ? famUntil : until, fam, ends, subs: JSON.stringify(subs), t: now }, ent));
          writes.push(store.set('paddle_subs/' + sub, { uid, at: Math.max(seen, s.at), floor: s.floor || 0 }, map));
          /* a family group follows the family plan that pays for it: members keep it through every renewal, and never past it */
          const group = await store.get('fam/' + uid);
          if (group && (fam ? group.data.until !== famUntil : group.data.until > now)) writes.push(store.set('fam/' + uid, { until: fam ? famUntil : now }, group));
          out = await done(s.until > now ? 'on' : 'off');
        }
      }
    }
    if (out) return out;
  }
  throw Error('busy');
}

/* stops a subscription now; true when Paddle will not charge it again */
export async function cancel(env, sub) {
  if (!env.PADDLE_API_KEY) return false;
  const url = 'https://api.paddle.com/subscriptions/' + sub, headers = { authorization: 'Bearer ' + env.PADDLE_API_KEY, 'content-type': 'application/json' };
  const r = await fetch(url + '/cancel', { method: 'POST', headers, body: JSON.stringify({ effective_from: 'immediately' }) });
  if (r.ok) return true;
  const g = await fetch(url, { headers });                     /* it may be stopped already */
  return g.ok && (await g.json()).data.status === 'canceled';
}

/* ---------- who is asking: a Firebase sign-in token ---------- */
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
let KEYS = null;
export async function who(header, project, now) {
  const t = String(header || '').replace(/^Bearer /, '').split('.');
  if (t.length !== 3) return null;
  try {
    const [h, p] = [0, 1].map(i => JSON.parse(new TextDecoder().decode(unb64(t[i]))));
    const s = now / 1000;
    if (h.alg !== 'RS256' || p.aud !== project || p.iss !== 'https://securetoken.google.com/' + project || !(p.exp > s) || !(p.iat <= s + 300) || !p.sub) return null;
    if (!KEYS || KEYS.exp < now || !KEYS.list.some(k => k.kid === h.kid)) {
      const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
      if (!r.ok) return null;
      KEYS = { list: (await r.json()).keys, exp: now + 36e5 };
    }
    const jwk = KEYS.list.find(k => k.kid === h.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64(t[2]), enc.encode(t[0] + '.' + t[1])) ? p : null;
  } catch (e) { return null; }
}

/* before an account is deleted: stop whatever it pays for. Only its own, unless the owner asks */
async function stopAll(req, env) {
  if (!env.FIREBASE_SA) return new Response('not configured', { status: 503 });
  const me = await who(req.headers.get('authorization'), JSON.parse(env.FIREBASE_SA).project_id, Date.now());
  if (!me) return new Response('sign in', { status: 401 });
  let uid = me.sub;
  const other = new URL(req.url).searchParams.get('uid');
  if (other && other !== uid) {
    if (!env.OWNER_EMAIL || me.email !== env.OWNER_EMAIL || me.email_verified !== true) return new Response('forbidden', { status: 403 });
    uid = other;
  }
  const store = await db(env), subs = await store.subsOf(uid);
  for (const sub of subs) if (!await cancel(env, sub)) return new Response('cancel failed', { status: 502 });
  return new Response(subs.length ? 'stopped' : 'none');
}

/* the signed-in payer's own management links; Paddle makes them fresh each time */
async function manage(req, env) {
  if (!env.FIREBASE_SA || !env.PADDLE_API_KEY) return new Response('not configured', { status: 503 });
  const me = await who(req.headers.get('authorization'), JSON.parse(env.FIREBASE_SA).project_id, Date.now());
  if (!me) return new Response('sign in', { status: 401 });
  const subs = await (await db(env)).subsOf(me.sub), list = [];
  for (const sub of subs) {
    const r = await fetch('https://api.paddle.com/subscriptions/' + sub, { headers: { authorization: 'Bearer ' + env.PADDLE_API_KEY } });
    if (!r.ok) return new Response('try again', { status: 502 });
    const d = (await r.json()).data, u = d.management_urls || {};
    if (d.status !== 'canceled') list.push({ cancel: u.cancel || '', card: u.update_payment_method || '' });
  }
  return new Response(JSON.stringify({ list }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    /* the app asks before opening the checkout: no payment is taken while Premium could not be switched on */
    if (path === '/paddle/ready') {
      if (req.method !== 'POST' || !env.PADDLE_WEBHOOK_SECRET || !env.FIREBASE_SA || !env.PADDLE_API_KEY) return new Response('no', { status: 503 });
      try { await (await db(env)).get('paddle_events/ready'); return new Response('ok'); } catch (e) { console.error('paddle', e.message); return new Response('no', { status: 503 }); }
    }
    if (path !== '/paddle/webhook' && path !== '/paddle/cancel' && path !== '/paddle/manage') return new Response('not found', { status: 404 });
    if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
    if (path === '/paddle/manage') {
      try { return await manage(req, env); } catch (e) { console.error('paddle', e.message); return new Response('try again', { status: 500 }); }
    }
    if (path === '/paddle/cancel') {
      try { return await stopAll(req, env); } catch (e) { console.error('paddle', e.message); return new Response('try again', { status: 500 }); }
    }
    if (!env.PADDLE_WEBHOOK_SECRET || !env.FIREBASE_SA) return new Response('not configured', { status: 503 });
    const body = await req.text();
    if (body.length > 2e5) return new Response('too large', { status: 413 });
    if (!await verify(req.headers.get('paddle-signature'), body, env.PADDLE_WEBHOOK_SECRET, Date.now())) return new Response('bad signature', { status: 401 });
    try {
      const ev = JSON.parse(body), store = await db(env), d = ev.data || {};
      /* money given back: stop the next charges too. It runs before the notice is marked done, so a failure is tried again */
      if (isRefund(ev) && env.PADDLE_API_KEY && /^sub_[a-z0-9]{10,60}$/.test(d.subscription_id || '') && !await cancel(env, d.subscription_id))
        throw Error('cancel failed');
      return new Response(await handle(store, ev, Date.now()));
    } catch (e) {
      console.error('paddle', e.message);          /* Paddle sends it again later */
      return new Response('try again', { status: 500 });
    }
  }
};
