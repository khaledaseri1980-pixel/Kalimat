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

def pick(s, u, n, nm, day):
    nm = nm + '، ' if nm else ''
    L = []
    if s > 1: L += [f'{nm}سلسلتك {s} أيام لا تقطعها اليوم!', f'{s} أيام متتالية! جملة واحدة تكفي لتحافظ عليها.']
    if u > 0: L.append(f'لديك {u} كلمة تنتظر المراجعة، تكفيها دقيقتان.')
    if n: L.append(f'درسك التالي «{n}» جاهز لك.')
    L += [f'{nm}درس قصير اليوم يقرّبك من هدفك', 'الإنجليزية تتحسّن بالاستمرار، خمس دقائق فقط؟', 'Lafzo ينتظرك، هيا نُكمل.']
    return L[day % len(L)]

q = {'structuredQuery': {'from': [{'collectionId': 'push'}],
     'where': {'fieldFilter': {'field': {'fieldPath': 'h'}, 'op': 'EQUAL', 'value': {'integerValue': str(hour)}}}}}
r = requests.post(DB + ':runQuery', headers=H, json=q, timeout=60); r.raise_for_status()
sent = skip = gone = 0
for row in r.json():
    d = row.get('document')
    if not d: continue
    f = {k: val(v) for k, v in d['fields'].items()}
    loc = now - datetime.timedelta(minutes=int(f.get('o') or 0))
    if f.get('d') == loc.strftime('%Y-%m-%d'): skip += 1; continue
    body = pick(int(f.get('s') or 0), int(f.get('u') or 0), f.get('n') or '', f.get('nm') or '', loc.day + loc.month)
    m = {'message': {'token': f['t'], 'data': {'title': 'Lafzo', 'body': body},
         'webpush': {'headers': {'Urgency': 'high', 'TTL': '21600'}}}}
    s = requests.post(f'https://fcm.googleapis.com/v1/projects/{PID}/messages:send', headers=H, json=m, timeout=30)
    if s.ok: sent += 1
    elif s.status_code in (404, 400) and ('UNREGISTERED' in s.text or 'INVALID_ARGUMENT' in s.text):
        requests.delete('https://firestore.googleapis.com/v1/' + d['name'], headers=H, timeout=30); gone += 1
    else: print('fcm error', s.status_code, s.text[:200], file=sys.stderr)
if os.environ.get('DIAG'):
    a = requests.post(DB + ':runQuery', headers=H, json={'structuredQuery': {'from': [{'collectionId': 'push'}]}}, timeout=60).json()
    print('all hours:', sorted(int(x['document']['fields']['h'].get('integerValue', -1)) for x in a if x.get('document')))
print(f'hour {hour}: sent {sent}, studied {skip}, removed {gone}')
