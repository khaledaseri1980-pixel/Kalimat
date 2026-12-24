"""Hourly: send the daily reminder to users whose reminder hour (UTC) is now and who have not studied today.
Reads only push/{uid} docs with h == this hour. Needs secret FIREBASE_SA (service account JSON)."""
import json, os, datetime, sys
import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

sa = json.loads(os.environ['FIREBASE_SA'])
PID = sa['project_id']
cred = service_account.Credentials.from_service_account_info(sa, scopes=[
    'https://www.googleapis.com/auth/datastore', 'https://www.googleapis.com/auth/firebase.messaging'])
cred.refresh(Request())
H = {'Authorization': 'Bearer ' + cred.token}
DB = f'https://firestore.googleapis.com/v1/projects/{PID}/databases/(default)/documents'
now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
hour = int(os.environ.get('HOUR', now.hour))

def val(f):
    v = next(iter(f.values())) if f else None
    return int(v) if 'integerValue' in (f or {}) else v

def cnt(n, one, two, few, many):
    """Arabic number agreement: 1, 2, 3-10, 11-99; 100-102 take the singular"""
    m = n % 100
    return one if n == 1 else two if n == 2 else f'{n} {few}' if 3 <= m <= 10 else f'{n} {many if m > 10 else one}'

def pick(s, u, n, nm, day):
    nm = nm + '، ' if nm else ''
    L = []
    days = cnt(s, 'يوم', 'يومان', 'أيام', 'يومًا')
    if s > 1: L += [f'{nm}سلسلتك {days}، لا تقطعها اليوم!', f'{days} على التوالي! جملة واحدة تكفي لتحافظ على سلسلتك.']
    if u > 0: L.append(f"لديك {cnt(u, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} للمراجعة. ابدأ بها الآن.")
    if n: L.append(f'درسك التالي «{n}» جاهز لك.')
    L += [f'{nm}درس قصير اليوم يقرّبك من هدفك', 'الإنجليزية تتحسّن بالاستمرار، خمس دقائق فقط؟', 'Lafzo ينتظرك، هيا نُكمل.']
    return L[day % len(L)]

q = {'structuredQuery': {'from': [{'collectionId': 'push'}],
     'where': {'fieldFilter': {'field': {'fieldPath': 'h'}, 'op': 'EQUAL', 'value': {'integerValue': str(hour)}}}}}
r = requests.post(DB + ':runQuery', headers=H, json=q, timeout=60); r.raise_for_status()
sent = skip = gone = bad = 0

def num(x, lo, hi):
    """a whole number within limits; anything else counts as 0"""
    return max(lo, min(hi, x)) if isinstance(x, int) else 0

def one(d):
    global sent, skip, gone
    f = {k: val(v) for k, v in d['fields'].items()}
    txt = lambda k, n: f[k][:n] if isinstance(f.get(k), str) else ''
    if not txt('t', 400): raise ValueError('no token')
    loc = now - datetime.timedelta(minutes=num(f.get('o'), -900, 900))
    if f.get('d') == loc.strftime('%Y-%m-%d'): skip += 1; return
    body = pick(num(f.get('s'), 0, 10000), num(f.get('u'), 0, 10000), txt('n', 60), txt('nm', 30), loc.day + loc.month)
    m = {'message': {'token': f['t'], 'data': {'title': 'Lafzo', 'body': body},
         'webpush': {'headers': {'Urgency': 'high', 'TTL': '21600'}}}}
    s = requests.post(f'https://fcm.googleapis.com/v1/projects/{PID}/messages:send', headers=H, json=m, timeout=30)
    if s.ok: sent += 1
    elif s.status_code in (404, 400) and ('UNREGISTERED' in s.text or 'INVALID_ARGUMENT' in s.text):
        requests.delete('https://firestore.googleapis.com/v1/' + d['name'], headers=H, timeout=30); gone += 1
    else: print('fcm error', s.status_code, s.text[:200], file=sys.stderr)

# one damaged record or one failed request must not stop the reminders of everyone after it
for row in r.json():
    d = row.get('document')
    if not d: continue
    try: one(d)
    except Exception as e: bad += 1; print('skipped one record:', type(e).__name__, file=sys.stderr)
if os.environ.get('DIAG'):
    a = requests.post(DB + ':runQuery', headers=H, json={'structuredQuery': {'from': [{'collectionId': 'push'}]}}, timeout=60).json()
    print('all hours:', sorted(int(x['document']['fields']['h'].get('integerValue', -1)) for x in a if x.get('document')))
print(f'hour {hour}: sent {sent}, studied {skip}, removed {gone}, damaged {bad}')
