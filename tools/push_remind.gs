/* Lafzo: التذكير اليومي. يعمل داخل Google Apps Script في حساب مالك المشروع.
   شغّل الدالة start مرة واحدة. لإيقاف التذكير نهائيًا شغّل stop. */
const PROJECT = 'lafzo-a0ebd';
const DB = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const FCM = 'https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send';
const HOUR = 3600000;

function start() {
  const now = Math.floor(Date.now() / HOUR);
  let all = [];
  for (let h = 0; h < 24; h++) all = all.concat(readHour(h));
  const one = all.map(read).find(x => x);
  if (one) {
    /* فحص فقط: لا يُرسل أي إشعار */
    const r = post(FCM, { validate_only: true, message: { token: one.t, data: { title: 'Lafzo', body: 'test' } } });
    const c = r.getResponseCode();
    if (c !== 200 && c !== 404) throw new Error('لم يُسمح بالإرسال: ' + c + ' ' + r.getContentText().slice(0, 400));
  }
  stop();
  PropertiesService.getScriptProperties().setProperty('last', String(now));
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(10).create();
  console.log('تم التشغيل بنجاح. عدد من فعّلوا التذكير: ' + all.length + (one ? '' : '. فعّل التذكير في التطبيق ثم شغّل start مرة أخرى لفحص الإرسال.'));
}

function stop() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  console.log('أُوقفت الجدولة السابقة.');
}

/* كل عشر دقائق: لا يفعل شيئًا إلا مرة في كل ساعة، ويعوّض ساعتين إن فاتتا */
function tick() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const P = PropertiesService.getScriptProperties(), now = Math.floor(Date.now() / HOUR);
    for (let k = Math.max(Number(P.getProperty('last')) || 0, now - 3) + 1; k <= now; k++) {
      const docs = readHour(k % 24);
      P.setProperty('last', String(k));
      send(docs, k);
    }
  } finally { lock.releaseLock(); }
}

function send(docs, k) {
  let sent = 0, studied = 0, gone = 0, bad = 0;
  const list = [];
  docs.forEach(d => {
    const f = read(d);
    if (!f) { bad++; return; }
    const day = new Date(k * HOUR - f.o * 60000), iso = day.toISOString().slice(0, 10);
    if (f.d >= iso) { studied++; return; }
    list.push({ name: d.name, req: request(FCM, { message: { token: f.t, data: { title: 'Lafzo', body: pick(f, day.getUTCDate() + day.getUTCMonth() + 1) }, webpush: { headers: { Urgency: 'high', TTL: '21600' } } } }) });
  });
  for (let i = 0; i < list.length; i += 50) {
    const part = list.slice(i, i + 50);
    try {
      UrlFetchApp.fetchAll(part.map(x => x.req)).forEach((r, j) => {
        const c = r.getResponseCode(), t = r.getContentText();
        if (c === 200) sent++;
        else if (c === 404 && t.indexOf('UNREGISTERED') >= 0 || c === 400 && t.indexOf('INVALID_ARGUMENT') >= 0) {
          UrlFetchApp.fetch('https://firestore.googleapis.com/v1/' + part[j].name, { method: 'delete', headers: head(), muteHttpExceptions: true });
          gone++;
        } else { bad++; console.warn('تعذّر إرسال تذكير: ' + c); }
      });
    } catch (e) { bad += part.length; console.warn('تعذّر إرسال مجموعة'); }
  }
  console.log('أُرسل ' + sent + '، درسوا اليوم ' + studied + '، حُذف ' + gone + '، تعذّر ' + bad);
}

function readHour(h) {
  const r = post(DB + ':runQuery', { structuredQuery: { from: [{ collectionId: 'push' }], where: { fieldFilter: { field: { fieldPath: 'h' }, op: 'EQUAL', value: { integerValue: String(h) } } } } });
  if (r.getResponseCode() !== 200) throw new Error('تعذّرت قراءة المواعيد: ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 400));
  return JSON.parse(r.getContentText()).filter(x => x.document).map(x => x.document);
}

/* البيانات يكتبها جهاز المستخدم: يُقبل الشكل المتوقع فقط */
function read(d) {
  const F = d.fields || {};
  const num = (k, lo, hi) => { const v = F[k] && F[k].integerValue; const n = v === undefined ? 0 : Number(v); return isFinite(n) ? Math.max(lo, Math.min(hi, Math.trunc(n))) : 0; };
  const txt = (k, n) => F[k] && typeof F[k].stringValue === 'string' ? F[k].stringValue.slice(0, n) : '';
  const t = txt('t', 400), day = txt('d', 10);
  return t ? { t, o: num('o', -900, 900), s: num('s', 0, 10000), u: num('u', 0, 10000), d: /^\d{4}-\d\d-\d\d$/.test(day) ? day : '', n: txt('n', 60), nm: txt('nm', 30) } : null;
}

function pick(f, i) {
  const nm = f.nm ? f.nm + '، ' : '', L = [];
  if (f.s > 1) { const days = cnt(f.s, 'يوم', 'يومان', 'أيام', 'يومًا'); L.push(nm + 'سلسلتك ' + days + '، لا تقطعها اليوم!', days + ' على التوالي! جملة واحدة تكفي لتحافظ على سلسلتك.'); };
  if (f.u > 0) L.push('لديك ' + cnt(f.u, 'كلمة', 'كلمتان', 'كلمات', 'كلمة') + ' للمراجعة. ابدأ بها الآن.');
  if (f.n) L.push('درسك التالي «' + f.n + '» جاهز لك.');
  L.push(nm + 'درس قصير اليوم يقرّبك من هدفك', 'الإنجليزية تتحسّن بالاستمرار، خمس دقائق فقط؟', 'Lafzo ينتظرك، هيا نُكمل.');
  return L[i % L.length];
}

function head() { return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT }; }
function request(url, body) { return { url: url, method: 'post', contentType: 'application/json', headers: head(), payload: JSON.stringify(body), muteHttpExceptions: true }; }
function post(url, body) { const q = request(url, body); delete q.url; return UrlFetchApp.fetch(url, q); }

/* Arabic number agreement: 1, 2, 3-10, 11-99; 100-102 take the singular */
function cnt(n, one, two, few, many) {
  const m = n % 100;
  return n === 1 ? one : n === 2 ? two : n + ' ' + (m >= 3 && m <= 10 ? few : m > 10 ? many : one);
}
