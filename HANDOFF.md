# Lafzo — تسليم لمحادثة جديدة

## عن المشروع
- **Lafzo**: تطبيق ويب (PWA) لتعلّم الإنجليزية للعرب بالكتابة، من A1 إلى C1.
- **ملف واحد** vanilla JS: `index.html`. خادم الخدمة: `sw.js`.
- **المستودع:** `khaledaseri1980-pixel/Kalimat`.
- **فرع العمل:** الفرع الذي ينتهي اسمه بـ `i-can-start-directory-zjythd`.
- **النشر:** GitHub Pages من `main`. الرابط العام: https://lafzo.app/
- **Firebase:** مشروع `lafzo-a0ebd`. فيه Google Auth، وFirestore يحفظ التقدّم في `users/{uid}`، ولوحة المتصدرين في `leaderboard/{week}/users/{uid}`، والإحصائية في `stats/all`.

## قواعد التعامل مع المستخدم (إلزامية)
- **اللغة:** رد بالعربي دائمًا، وباختصار مع تغطية كل النقاط.
- **أسماء الأزرار:** عند شرح خطوات Firebase أو أي واجهة، اكتب أسماء الأزرار بالإنجليزي كما تظهر.
- **بعد كل تعديل:**
  1. ارفع `VERSION` في `sw.js`.
  2. اعمل commit.
  3. ادفع للفرع ولـ main: `git push && git push origin HEAD:main`.
  4. أرسل الرابط العام فقط.
- **ممنوع:**
  - لا تقترح إنشاء بيئة سحابية جديدة.
  - لا تعِد مثال المتنبي.
- **مؤجّل:** النشر على Google Play أجّله المستخدم؛ لا تبدأه إلا بطلب منه.
- **الاسم والأيقونة:** اسم التطبيق Lafzo بالإنجليزي فقط، والأيقونة شعار المستخدم.
- **فحص أمان بعد كل تعديل (طلب المستخدم):** بعد كل تعديل وقبل النشر افحص الكود الجديد وما يتعلق به: الثغرات (حقن نصوص، صلاحيات، تسريب بيانات بين الحسابات)، والسبام والتكرار (كتابة متكررة، جمع مكافآت أو Premium بحسابات متعددة)، وقواعد Firestore المتأثرة. أصلح ما تجده، واذكر النتيجة للمستخدم باختصار، وقل ما لم يُفحص.

## قواعد كتابة الدروس
- **عدد الجمل:** كل درس ١٠ جمل بالضبط.
- **طول الجملة بالكلمات:** A1 ٣–٧، A2 ٤–٨، B1 ٥–٩، B2 ٥–١٠، C1 ٥–١١.
- **المواضيع:** قلّل الحيوانات والخيال والحياة اليومية في كل المستويات (حتى A1)، ونوّع بين العلوم والتاريخ والسفر والصحة والعمل والتقنية والطبيعة والرياضة والثقافة. كل مستوى أعلى بمواضيع أصعب.
- **الترابط:** أدوات ربط طبيعية بالإنجليزي (and, so, then, but, because, until) وبالعربي (و، ف، ثم، حتى، إلى)، بلا ركاكة.
- **الصعوبة:** تُحدَّد بمستويات كلمات أكسفورد وصعوبة القواعد.
- **الإملاء:** أمريكي.
- **جملة التمهيد للمستوى التالي:** للدروس **الجديدة فقط** جملة واحدة أصعب من مستوى الدرس. لا تطبّقها على الموجودة.
- **مصدر النص:** إذا طلب دروسًا «ليست من كتابتك» فخذها من نصوص ملك عام فقط، مثل Aesop بترجمة Jacobs 1894. انقل النص كما هو مع تقسيمه إلى جمل، وضع `src` في الدرس.
- **التنسيق:**
  - الدرس: `{id,ar,en,lv,focus:[...],s:[[en,ar],...]}` داخل `LESSONS`.
  - لكل جملة مدخل في `whyd.json` (المفتاح نص الجملة الإنجليزية): `"• ...\n• ...\n• مثال: EN\nAR"`. يُحمَّل عند فتح أي درس عبر `whydLoad()`.

## أجزاء الكود المهمة في index.html
- **الحالة والعرض:**
  - الحالة `S` محفوظة في localStorage بالمفتاح `icanstart.v1`. `save(quiet)` يزامن مع السحابة بعد دقيقتين من آخر تغيير، وفورًا عند إخفاء الصفحة.
  - `render()` يربط كل عرض `V` بدالته، والعروض: home, lessons, learn, stats, settings, lesson, cards, results, quiz, place, ex, blitz, conf, lplay, listen, lvx, onb, fc, lb.
  - `act(a,el)` هو مبدّل أوامر `data-act`.
- **دمج جهازين:** `M3` يدمج نسختي التقدّم مقارنةً بآخر نسخة مشتركة (`lf.bs`)، و`takeRemote` يستدعيه. أي حقل جديد في `S` يُدمج تلقائيًا؛ راجع قواعده إن كان عدّادًا أو مكافأة تُؤخذ مرة واحدة.
- **الأفعال المركّبة:** `PVD` في `index.html` قائمة `الفعل=المعنى`، والنجمة تعني أن كلمات قد تفصل بين جزأيه. `pvMap` يجدها في الجملة.
- **الدعوات:** الصديق يأخذ 3 أيام عند التسجيل ويُحفظ الداعي في `S.refBy`. `refPay` يكتب `refs/{uid}` بعد أول درس مكتمل فقط، وعندها يُحسب للداعي.
- **ودجت المالك:** `wgPush` يكتب `cfg/wg` (دروس وكلمات آخر 7 أيام) من حساب المالك فقط، ويقرؤه ودجت أندرويد بلا تسجيل دخول. تفعيل Enforce لـ App Check على Firestore سيوقف هذه القراءة.
- **الخطوط:** في `fonts/` (رخصة OFL)، ولا يُحمَّل شيء من Google Fonts.
- **القاموس:**
  - `DICT[word]=[meaning,pron,pos,level1..5]`.
  - كلمات أكسفورد: `OX` (من أكسفورد 3000) و`OX5` (من أكسفورد 5000).
  - `GEN`/`GENAR` كلمات عامة ليست في أكسفورد، من ملف المستخدم «500 كلمة»، ويبقى منها ٢٩٧ بعد حذف ما يوجد في أكسفورد.
  - مفتاح المصدر في تبويب القاموس: `DSRC` ('ox'|'gen').
- **المستويات واختبار تحديد المستوى:**
  - قفل المستويات بـ `lvOpen(k)`: لا يُفتح مستوى إلا باجتياز الذي قبله، ويفتحها كلها `S.devAll`.
  - اختبار تحديد المستوى ٣٠ سؤالًا متكيّفًا: `GBANK` و`PSEC` و`placeLevel()`.
- **أمثلة الكلمات:** `examples.json` فيه مثال لكل كلمة من A1 إلى C1 لا ترد في الدروس (ومنها GEN)، ويُحمَّل عند أول حاجة (`exLoad`). أي مثال جديد يحتاج صوتًا بالأصوات الأربعة عبر `tools/gen_voice.py`.
- **الصوت:**
  - ملفات مولّدة بنموذج Kokoro بصوت Michael الأمريكي (`audio/us/`) وGeorge البريطاني (`audio/gb/`).
  - اسم الملف = hash djb2 للنص (`audH`). مطابقة الجمل عبر `audN` و`AUDS`، والكلمات عبر `audio/words.json` (`AUDW`).
  - جمل الدروس تُشغَّل من الملفات فقط. الكلمات التي ليس لها ملف تستخدم صوت المتصفح. إذا نقص ملف `gb` يُشغَّل ملف `us`.
- **أدوات المطوّر:**
  - تظهر بالضغط ٥ مرات على «الإصدار» في الحساب.
  - فيها: إحصائية المستخدمين، معاينة واجهة الترحيب، فتح كل المستويات، والإخفاء.
- **لوحة المتصدرين:**
  - الدوال: `lbHTML()` (بطاقة الإحصائيات)، `rLb` (صفحة كاملة)، `lbRefresh()` (كاش ١٠ دقائق، ولا تُرسل النقاط إلا إذا تغيّرت).

## مؤجّل حتى النشر على Google Play (المستخدم فوق 18، يمكنه إنشاء حساب المطوّر الآن)
- **قفل المتصفح:** بعد نزول التطبيق في المتجر، من يفتح الموقع في المتصفح (ليس من تطبيق TWA؛ اكشف عبر document.referrer يبدأ بـ android-app:// أو باراميتر في start_url يُحفظ في localStorage) يرى صفحة فيها الشعار وزر «حمّل التطبيق من Google Play» فقط. قبلها بفترة: تنبيه للمستخدمين غير المسجّلين ليسجّلوا الدخول حتى لا يضيع تقدّمهم. لا يُنفّذ قبل نزول التطبيق.
- **Google Play Billing:** الدفع الحالي «قريبًا». المطلوب: نسخة TWA + Digital Goods API + دالة Firebase تتحقق من الشراء، وإنشاء الاشتراكات (شهري، 3 أشهر، سنوي) في Play Console.
- **عروض أول اشتراك (تُنشأ في Play Console كعرض للمشترك الجديد):** فردي: شهري 50٪ لأول شهر، 3 أشهر 25٪، سنوي 30٪ لأول سنة. عائلي: شهري 30٪، 3 أشهر 20٪، سنوي 20٪. الأسعار الأساسية: فردي 21/55/169، عائلي 49/129/399.
- **عند تفعيل الدفع:** اجعل `PAYLIVE=true` في index.html ليظهر عرض أول اشتراك.
- **بريد الدعم:** أُزيل بريد المالك من الصفحات العامة. Google Play يطلب بريد مطوّر معلنًا، فأنشئ بريدًا مخصصًا للدعم. وإذا أُغلق الموقع في المتصفح فأبقِ طريقة لطلب حذف الحساب من صفحة delete.html.
- **المختبرون:** 12 مختبرًا لمدة 14 يومًا للحساب الشخصي؛ الأفضل 20 إلى 30.
- **حماية الاشتراك (قبل البيع):** حالة Premium والعملات وأيام الدعوات و`until` في الخطة العائلية تُحفظ حاليًا من جهة المستخدم، فيمكن لشخص خبير التلاعب بها. قبل البيع الفعلي: دالة Firebase تتحقق من الشراء وتكتب الاشتراك في مستند لا يكتبه إلا الخادم (مثل `ent/{uid}`)، والتطبيق يقرأ منه. ونقاط المتصدرين كذلك حدّها 20000 من جهة المستخدم.
- **App Check:** في وضع المراقبة. لا يُضغط Enforce إلا إذا بلغت النسبة 95٪ أسبوعًا كاملًا بعد أسبوعين من نشر الرابط للناس، وهو يوقف ودجت المالك (يقرأ `cfg/wg` بلا App Check) فلا بد من حل بديل له أولًا.

## حالة الصوت
- **كل شيء بأربعة أصوات** (`us` و`gb` رجلان، `usf` و`gbf` امرأتان): جمل الدروس، كلمات القاموس و«كلمات أخرى»، أمثلة الكلمات، والأفعال المركّبة.
- **لأي نص جديد:**
  1. نزّل `kokoro-v1.0.onnx` و`voices-v1.0.bin` من GitHub release `thewh1teagle/kokoro-onnx` (الوسم `model-files-v1.0`) إلى `tools/` (لا يُرفعان).
  2. `pip install kokoro-onnx soundfile`.
  3. اكتب ملف JSON فيه قائمة النصوص مثل `{"e":[...]}` ثم `python3 tools/gen_voice.py us FILE e`، وكرّره مع `gb` و`usf` و`gbf` (يتخطى الموجود).

## الاختبار
- **أداة الاختبار:** Playwright المثبّت مسبقًا.
- **الأمر:** `node tools/regression_test.js`.
- **النتيجة المتوقعة:** `errors []`.
- **اختبارات أخرى:** `node tools/fuzz_test.js` (المتوقع `none`)، و`node tools/merge_test.js` عند لمس المزامنة. كلها تحتاج خادمًا من جذر المستودع: `python3 -m http.server 8765`.
- `tools/persist_test.js`: كل ما يملكه المستخدم يبقى بعد إعادة الفتح وعلى جهاز ثانٍ، والتخزين التالف لا يوقف التطبيق (يجب `0 failed`).

## التذكير اليومي
- جدولة GitHub تعمل كل 4 إلى 8 ساعات فقط، فيفوت أكثر المواعيد. البديل `tools/push_remind.gs` (مع `tools/push_remind.appsscript.json`) يعمل في Google Apps Script بحساب المالك كل عشر دقائق، ولا يحتاج مفتاحًا.
- بعد أن يؤكد المالك وصول التذكير منه: أوقف الجدولة في `.github/workflows/remind.yml` واترك التشغيل اليدوي.

## قواعد Firestore الحالية (ينشرها المستخدم بنفسه)
ملاحظة: `OWNER_EMAIL` بديل عن بريد المالك، لأن المستودع عام. ضع البريد الحقيقي مكانه عند إعطاء القواعد للنشر.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isOwner(uid) { return signedIn() && request.auth.uid == uid; }
    function isAdmin() { return signedIn() && request.auth.token.email == 'OWNER_EMAIL' && request.auth.token.email_verified == true; }
    /* a ban with an end date stops counting when it passes */
    function notBanned() { return !exists(/databases/$(database)/documents/ban/$(request.auth.uid)) || get(/databases/$(database)/documents/ban/$(request.auth.uid)).data.get('until', 9000000000000000) < request.time.toMillis(); }
    function banLive(u) { return existsAfter(/databases/$(database)/documents/ban/$(u)) && getAfter(/databases/$(database)/documents/ban/$(u)).data.get('until', 9000000000000000) > request.time.toMillis(); }
    /* the person written to has not blocked the writer */
    function notBlk(to) { return !exists(/databases/$(database)/documents/blk/$(to + '_' + request.auth.uid)); }
    function optNum(d, k) { return !(k in d) || d[k] is number; }
    function optStr(d, k, n) { return !(k in d) || (d[k] is string && d[k].size() <= n); }

    function okNum(d, k, lo, hi) { return !(k in d) || (d[k] is int && d[k] >= lo && d[k] <= hi); }
    /* a league week: starts on that date, and only the running week can be written */
    function lbWeek(w) {
      return w.matches('^20[0-9]{2}-[0-9]{2}-[0-9]{2}(_[0-9]{1,2})?(_g[0-9]{1,7})?$')
        && request.time > timestamp.date(int(w[0:4]), int(w[5:7]), int(w[8:10])) - duration.value(1, 'd')
        && request.time < timestamp.date(int(w[0:4]), int(w[5:7]), int(w[8:10])) + duration.value(8, 'd');
    }

    /* helpers the owner appoints: each permission is checked here, never only in the app */
    function me() { return request.auth.uid; }
    function modPath() { return /databases/$(database)/documents/mods/$(request.auth.uid); }
    function isMod(p) { return signedIn() && exists(modPath()) && get(modPath()).data.get(p, false) == true && notBanned(); }
    /* never oneself, the owner or another helper */
    function target(u) { return u != request.auth.uid && !exists(/databases/$(database)/documents/mods/$(u)); }
    function nearNow(t) { return t is int && t > request.time.toMillis() - 86400000 && t < request.time.toMillis() + 86400000; }
    /* the action is written in the owner's log in the same commit */
    function logged(id, u) {
      return !exists(/databases/$(database)/documents/admlog/$(id)) && existsAfter(/databases/$(database)/documents/admlog/$(id))
        && getAfter(/databases/$(database)/documents/admlog/$(id)).data.by == request.auth.uid && getAfter(/databases/$(database)/documents/admlog/$(id)).data.u == u;
    }
    function today() { return string(int(math.floor(request.time.toMillis() / 86400000))); }
    /* the counted action of this commit, or the last one of the day, was about this person */
    function spent(u, kind) {
      let q = /databases/$(database)/documents/modq/$(request.auth.uid + '_' + today());
      return existsAfter(q) && getAfter(q).data.to == u && getAfter(q).data.id.matches(kind + '_.*');
    }
    /* a ban or a removed name: one of the day's count, then only that person can be touched */
    function cleans(u) {
      return target(u) && ((isMod('ct') && spent(u, 'ct')) || (isMod('ban') && spent(u, 'ban'))
        || (isMod('warn') && spent(u, 'warn') && existsAfter(/databases/$(database)/documents/ban/$(u))));
    }
    /* one grant of one kind, numbered by the day's counter: 100 coins 10 times a day, 7 days 5 times a day */
    function modGrant(uid, id) {
      let d = request.resource.data;
      let q = /databases/$(database)/documents/modq/$(request.auth.uid + '_' + today());
      let kind = d.gm > 0 ? 'gm' : 'pd';
      return isMod(kind) && target(uid) && d.keys().hasOnly(['pd','gm','t','by']) && d.by == request.auth.uid && nearNow(d.t)
        && d.gm is int && d.pd is int
        && ((d.gm >= 1 && d.gm <= 100 && d.pd == 0) || (d.pd >= 1 && d.pd <= 7 && d.gm == 0))
        && getAfter(q).data.to == uid && getAfter(q).data.id == id
        && id == request.auth.uid + '_' + today() + '_' + kind + '_' + string(getAfter(q).data[kind])
        && logged(id, uid);
    }

    match /mods/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow create, update: if isAdmin();
      allow delete: if isOwner(uid) || isAdmin();
    }

    /* the day's count of each helper: 10 coin grants, 5 Premium grants, 5 bans, 10 name or picture removals.
       and 10 warnings. Every step of the count needs its line in the owner's log */
    match /modq/{id} {
      function mine() { return id == request.auth.uid + '_' + today(); }
      function n(d, k) { return d.get(k, 0); }
      function step(k, old) {
        return isMod(k) && n(request.resource.data, k) == n(old, k) + 1
          && request.resource.data.diff(old).affectedKeys().hasOnly([k, 'to', 'id']);
      }
      function shape() {
        return request.resource.data.keys().hasOnly(['gm','pd','ban','ct','warn','to','id'])
          && n(request.resource.data, 'gm') <= 10 && n(request.resource.data, 'pd') <= 5
          && n(request.resource.data, 'ban') <= 5 && n(request.resource.data, 'ct') <= 10 && n(request.resource.data, 'warn') <= 10
          && request.resource.data.to is string && request.resource.data.id is string
          && target(request.resource.data.to) && logged(request.resource.data.id, request.resource.data.to);
      }
      allow read: if isAdmin() || (signedIn() && id.matches(request.auth.uid + '_[0-9]+'));
      allow create: if signedIn() && mine() && shape()
        && (step('gm', {'to':'', 'id':''}) || step('pd', {'to':'', 'id':''}) || step('ban', {'to':'', 'id':''}) || step('ct', {'to':'', 'id':''}) || step('warn', {'to':'', 'id':''}));
      allow update: if signedIn() && mine() && shape()
        && (step('gm', resource.data) || step('pd', resource.data) || step('ban', resource.data) || step('ct', resource.data) || step('warn', resource.data));
    }

    /* two warnings keep a person out of the league */
    function fresh(d) { return d.t > request.time.toMillis() - 2592000000; }
    function warned2(u) { return exists(/databases/$(database)/documents/warns/$(u)) && get(/databases/$(database)/documents/warns/$(u)).data.n >= 2 && fresh(get(/databases/$(database)/documents/warns/$(u)).data); }
    /* warnings still counting: they all lapse after 30 days with no new one */
    function liveNum(u, k) { return exists(/databases/$(database)/documents/warns/$(u)) && fresh(get(/databases/$(database)/documents/warns/$(u)).data) ? get(/databases/$(database)/documents/warns/$(u)).data.get(k, 0) : 0; }

    /* warnings of one person; the third bans in the same commit. o counts the owner's ones, which no helper cancels */
    match /warns/{uid} {
      function n() { return request.resource.data.n; }
      allow read: if isAdmin() || isMod('warn') || isMod('rec');
      /* the record: one line for every warning and every cancel, never edited */
      match /h/{id} {
        allow read: if isAdmin() || isMod('warn') || isMod('rec');
        allow create: if isAdmin() || (isMod('warn') && target(uid) && request.resource.data.keys().hasOnly(['w','t','by','bn'])
          && request.resource.data.by == request.auth.uid && request.resource.data.bn == get(modPath()).data.name
          && request.resource.data.w in [-1,0,1,2,3,4] && id == string(request.resource.data.t)
          && (getAfter(/databases/$(database)/documents/warns/$(uid)).data.t == request.resource.data.t || getAfter(/databases/$(database)/documents/warns/$(uid)).data.get('c', 0) == request.resource.data.t));
        allow delete: if isAdmin();
      }
      /* cancelling one: only a warning a helper gave */
      allow update: if isMod('warn') && target(uid)
        && request.resource.data.keys().hasOnly(['n','o','t','by','c']) && request.resource.data.by == request.auth.uid
        && nearNow(request.resource.data.c) && request.resource.data.t == resource.data.t && fresh(resource.data)
        && request.resource.data.n == resource.data.n - 1 && request.resource.data.o == resource.data.get('o', 0)
        && request.resource.data.n >= request.resource.data.o
        && logged('unwarn_' + uid + '_' + string(request.resource.data.c), uid);
      allow create, update: if isAdmin() || (isMod('warn') && target(uid) && spent(uid, 'warn')
        && request.resource.data.keys().hasOnly(['n','o','t','by']) && request.resource.data.by == request.auth.uid
        && request.resource.data.o == liveNum(uid, 'o')
        && nearNow(request.resource.data.t)
        && n() == liveNum(uid, 'n') + 1
        && (n() < 3 || banLive(uid))
        && logged('warn_' + uid + '_' + string(request.resource.data.t), uid));
      allow delete: if isAdmin();
    }

    match /users/{uid} {
      allow read: if isOwner(uid);
      /* the owner of the app cannot read anyone's progress, only delete it when the person asks */
      allow delete: if isOwner(uid) || isAdmin();
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasOnly(['data','ts'])
        && request.resource.data.data is string
        && request.resource.data.data.size() <= 900000;
    }

    /* taken out of one league week by the owner of the app */
    match /lbx/{uid} {
      allow get: if isOwner(uid) || isAdmin();
      allow create, update, delete: if isAdmin();
    }

    /* what the owner of the app did: seen by the owner only, never edited */
    match /admlog/{id} {
      allow read, create, delete: if isAdmin();
      allow create: if signedIn() && exists(modPath()) && notBanned()
        && request.resource.data.keys().hasOnly(['a','u','n','v','t','by','bn'])
        && request.resource.data.by == request.auth.uid && request.resource.data.bn == get(modPath()).data.name
        && request.resource.data.a is string && request.resource.data.a.size() <= 40
        && request.resource.data.u is string && request.resource.data.u.size() <= 128
        && request.resource.data.n is string && request.resource.data.n.size() <= 40
        && request.resource.data.v is string && request.resource.data.v.size() <= 200
        && nearNow(request.resource.data.t);
    }

    match /leaderboard/{week}/users/{uid} {
      function lbOut() { return exists(/databases/$(database)/documents/lbx/$(uid)) && get(/databases/$(database)/documents/lbx/$(uid)).data.w == week[0:10]; }
      allow read: if signedIn();
      allow delete: if isOwner(uid) || isAdmin();
      allow create, update: if isOwner(uid) && notBanned() && lbWeek(week) && !lbOut() && !warned2(uid)
        && request.resource.data.keys().hasOnly(['name','xp','t','pro','av'])
        && optNum(request.resource.data, 'av')
        && request.resource.data.name is string && request.resource.data.name.size() <= 20
        && request.resource.data.xp is int && request.resource.data.xp >= 0 && request.resource.data.xp <= 20000
        && optNum(request.resource.data, 't')
        && (!('pro' in request.resource.data) || request.resource.data.pro in [0, 1]);
      allow update: if isAdmin() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name','av']);
      allow delete: if (isMod('ban') || isMod('warn')) && existsAfter(/databases/$(database)/documents/ban/$(uid)) && cleans(uid);
      allow delete: if isMod('warn') && spent(uid, 'warn') && warned2(uid) && target(uid);
      /* an offensive name or picture is replaced, nothing else */
      allow update: if cleans(uid)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name','av'])
        && (request.resource.data.name == resource.data.name || request.resource.data.name == 'متعلّم')
        && (request.resource.data.get('av', 0) == 0 || request.resource.data.get('av', 0) == resource.data.get('av', 0));
    }

    /* league seats: n counts the seats ever opened, free holds per group the seats left by players who went out, seats/{uid} is who sits where */
    match /lbc/{k} {
      function mine() { return /databases/$(database)/documents/lbc/$(k)/seats/$(request.auth.uid); }
      function freeNow(d) { return d.get('free', {}); }
      /* one seat of group g is taken from, or given back to, the free ones */
      function moved(g, by) {
        return request.resource.data.n == resource.data.n
          && freeNow(request.resource.data).diff(freeNow(resource.data)).affectedKeys().hasOnly([string(g)])
          && freeNow(request.resource.data)[string(g)] == freeNow(resource.data).get(string(g), 0) + by;
      }
      allow read: if signedIn();
      allow create: if signedIn() && notBanned() && lbWeek(k)
        && request.resource.data.keys().hasOnly(['n'])
        && request.resource.data.n == 1;
      allow update: if signedIn() && request.resource.data.keys().hasOnly(['n', 'free']) && (
        (notBanned() && request.resource.data.n == resource.data.n + 1 && freeNow(request.resource.data) == freeNow(resource.data))
        || (notBanned() && !exists(mine()) && existsAfter(mine()) && moved(getAfter(mine()).data.g, -1) && freeNow(request.resource.data)[string(getAfter(mine()).data.g)] >= 0)
        || (exists(mine()) && !existsAfter(mine()) && moved(get(mine()).data.g, 1)));

      match /seats/{uid} {
        function counter() { return /databases/$(database)/documents/lbc/$(k); }
        function seatFits(g) {
          return !exists(counter()) ? existsAfter(counter()) && g == 0
            : getAfter(counter()).data.n == get(counter()).data.n + 1 ? g == get(counter()).data.n / 30
            : get(counter()).data.get('free', {}).get(string(g), 0) > 0 && getAfter(counter()).data.free[string(g)] == get(counter()).data.free[string(g)] - 1;
        }
        allow read, delete: if isOwner(uid) || isAdmin();
        allow create: if isOwner(uid) && notBanned() && !warned2(uid)
          && request.resource.data.keys().hasOnly(['g'])
          && request.resource.data.g is int
          && seatFits(request.resource.data.g);
      }
    }

    match /ustats/{uid} {
      allow read: if isAdmin();
      allow delete: if isOwner(uid) || isAdmin();
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasOnly(['name','email','first','last','lessons','words','known','min','streak','xp','lv','pro','trial','pu','lg','refN','gems','plat','days','sents','acc','u','mw'])
        && optStr(request.resource.data, 'name', 100) && optStr(request.resource.data, 'email', 120)
        && optStr(request.resource.data, 'u', 20) && optStr(request.resource.data, 'mw', 80)
        && optStr(request.resource.data, 'lv', 4) && optStr(request.resource.data, 'plat', 10)
        && optNum(request.resource.data, 'first') && optNum(request.resource.data, 'last')
        && optNum(request.resource.data, 'lessons') && optNum(request.resource.data, 'words')
        && optNum(request.resource.data, 'min') && optNum(request.resource.data, 'streak')
        && optNum(request.resource.data, 'gems') && optNum(request.resource.data, 'refN')
        && optNum(request.resource.data, 'pro') && optNum(request.resource.data, 'lg')
        && optNum(request.resource.data, 'known') && optNum(request.resource.data, 'xp')
        && optNum(request.resource.data, 'trial') && optNum(request.resource.data, 'pu')
        && optNum(request.resource.data, 'days') && optNum(request.resource.data, 'sents')
        && optNum(request.resource.data, 'acc');
    }

    match /stats/{doc} {
      function p2(n) { return (n < 10 ? '0' : '') + string(n); }
      function dk(t) { return 'd_' + string(t.year()) + '-' + p2(t.month()) + '-' + p2(t.day()); }
      function stKeys() { return ['users', dk(request.time - duration.value(1, 'd')), dk(request.time), dk(request.time + duration.value(1, 'd'))]; }
      function stInc(k) { return !(k in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data[k] == resource.data.get(k, 0) + 1; }
      allow read: if isAdmin();
      allow create: if doc == 'all' && request.resource.data.keys().size() <= 2
        && request.resource.data.keys().hasOnly(stKeys())
        && request.resource.data.get(stKeys()[0], 1) == 1 && request.resource.data.get(stKeys()[1], 1) == 1
        && request.resource.data.get(stKeys()[2], 1) == 1 && request.resource.data.get(stKeys()[3], 1) == 1;
      allow update: if doc == 'all'
        && request.resource.data.diff(resource.data).affectedKeys().size() <= 2
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(stKeys())
        && stInc(stKeys()[0]) && stInc(stKeys()[1]) && stInc(stKeys()[2]) && stInc(stKeys()[3]);
    }

    match /stats/fun {
      function fk() { return ['o', 's', 'f']; }
      function fv(k) { return request.resource.data.get(k, 0) - (resource == null ? 0 : resource.data.get(k, 0)); }
      allow create: if request.resource.data.keys().hasOnly(fk()) && request.resource.data.keys().size() == 1
        && request.resource.data.get('o', 1) == 1 && request.resource.data.get('s', 1) == 1 && request.resource.data.get('f', 1) == 1;
      allow update: if request.resource.data.keys().hasOnly(fk())
        && request.resource.data.diff(resource.data).affectedKeys().size() == 1
        && fv('o') in [0, 1] && fv('s') in [0, 1] && fv('f') in [0, 1];
    }

    match /cfg/{doc} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /grants/{uid}/g/{id} {
      allow read: if isOwner(uid) || isAdmin();
      allow create: if isAdmin() || modGrant(uid, id)
        || (isMod('warn') && target(uid) && request.resource.data.keys().hasOnly(['warnx','t','by'])
          && request.resource.data.by == request.auth.uid && nearNow(request.resource.data.t)
          && id == 'unwarn_' + uid + '_' + string(request.resource.data.t)
          && request.resource.data.warnx == getAfter(/databases/$(database)/documents/warns/$(uid)).data.n
          && get(/databases/$(database)/documents/warns/$(uid)).data.n == getAfter(/databases/$(database)/documents/warns/$(uid)).data.n + 1
          && logged(id, uid))
        /* a warning reaches its person as a number and a reason from a fixed list, never free text */
        || (isMod('warn') && target(uid) && spent(uid, 'warn') && request.resource.data.keys().hasOnly(['warn','why','t','by'])
          && request.resource.data.by == request.auth.uid && nearNow(request.resource.data.t)
          && request.resource.data.why in [0,1,2,3,4] && id == 'warn_' + uid + '_' + string(request.resource.data.t)
          && request.resource.data.warn == getAfter(/databases/$(database)/documents/warns/$(uid)).data.n)
        /* a name taken away: the app of that person drops it */
        || (isMod('ct') && target(uid) && request.resource.data.keys().hasOnly(['nm','un','t','by'])
          && request.resource.data.nm == 'متعلّم' && request.resource.data.un == 1 && request.resource.data.by == request.auth.uid
          && nearNow(request.resource.data.t) && spent(uid, 'ct') && logged('ct_' + uid + '_' + string(request.resource.data.t), uid));
      allow delete: if isOwner(uid) || isAdmin();
    }

    /* one objection for each ban, read by the owner; a banned person cannot remove it to send another */
    match /appeals/{uid} {
      function ok() {
        return isOwner(uid) && !notBanned()
          && request.resource.data.keys().hasOnly(['name','email','text','ts','bt'])
          && optStr(request.resource.data, 'name', 200) && optStr(request.resource.data, 'email', 200)
          && request.resource.data.ts is int
          && request.resource.data.text is string && request.resource.data.text.size() >= 5 && request.resource.data.text.size() <= 500
          && request.resource.data.bt == get(/databases/$(database)/documents/ban/$(uid)).data.t;
      }
      allow get: if isOwner(uid) || isAdmin();
      allow list: if isAdmin();
      allow create: if ok();
      allow update: if ok() && resource.data.bt != request.resource.data.bt;
      allow delete: if isAdmin() || (isOwner(uid) && (notBanned() || !existsAfter(/databases/$(database)/documents/users/$(uid))));
    }

    match /ban/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if isAdmin();
      /* a helper bans and lifts only the bans helpers made, never yours */
      allow read: if isMod('ban') || isMod('warn');
      /* a cancelled third warning lifts the ban it made */
      allow delete: if isMod('warn') && target(uid) && resource.data.get('by', '') != ''
        && get(/databases/$(database)/documents/warns/$(uid)).data.n >= 3 && getAfter(/databases/$(database)/documents/warns/$(uid)).data.n < 3;
      allow create: if isMod('ban') && target(uid) && request.resource.data.keys().hasOnly(['t','by','until'])
        && request.resource.data.by == request.auth.uid && nearNow(request.resource.data.t)
        && (!('until' in request.resource.data) || (request.resource.data.until is int && request.resource.data.until > request.time.toMillis()
          && request.resource.data.until < request.time.toMillis() + 691200000))
        && spent(uid, 'ban') && logged('ban_' + uid + '_' + string(request.resource.data.t), uid);
      allow update: if resource.data.get('until', 9000000000000000) < request.time.toMillis() && isMod('ban') && target(uid) && request.resource.data.keys().hasOnly(['t','by','until'])
        && request.resource.data.by == request.auth.uid && nearNow(request.resource.data.t)
        && (!('until' in request.resource.data) || (request.resource.data.until is int && request.resource.data.until > request.time.toMillis()
          && request.resource.data.until < request.time.toMillis() + 691200000))
        && spent(uid, 'ban') && logged('ban_' + uid + '_' + string(request.resource.data.t), uid);
      /* the third warning */
      allow create: if isMod('warn') && target(uid) && spent(uid, 'warn') && request.resource.data.keys().hasOnly(['t','by'])
        && request.resource.data.by == request.auth.uid
        && getAfter(/databases/$(database)/documents/warns/$(uid)).data.n >= 3 && getAfter(/databases/$(database)/documents/warns/$(uid)).data.t == request.resource.data.t;
      allow update: if resource.data.get('until', 9000000000000000) < request.time.toMillis() && isMod('warn') && target(uid) && spent(uid, 'warn') && request.resource.data.keys().hasOnly(['t','by'])
        && request.resource.data.by == request.auth.uid
        && getAfter(/databases/$(database)/documents/warns/$(uid)).data.n >= 3 && getAfter(/databases/$(database)/documents/warns/$(uid)).data.t == request.resource.data.t;
      allow delete: if isMod('ban') && resource.data.get('by', '') != ''
        && logged('unban_' + uid + '_' + string(resource.data.t), uid);
    }

    match /codes/{code} {
      allow get: if signedIn();
      allow list: if isAdmin();
      allow create, delete: if isAdmin();
      allow update: if isAdmin() || (signedIn()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['used'])
        && request.resource.data.used == resource.data.used + 1
        && (resource.data.max == 0 || request.resource.data.used <= resource.data.max)
        && existsAfter(/databases/$(database)/documents/codes/$(code)/r/$(request.auth.uid))
        && !exists(/databases/$(database)/documents/codes/$(code)/r/$(request.auth.uid)));
      match /r/{uid} {
        allow read: if isOwner(uid) || isAdmin();
        allow create: if isOwner(uid) && request.resource.data.keys().hasOnly(['t']);
      }
    }

    match /tickets/{id} {
      function tkDay() { return string(int(math.floor(request.time.toMillis() / 86400000))); }
      function tkSlot(d) { return id in [request.auth.uid + '_' + d + '_0', request.auth.uid + '_' + d + '_1']; }
      allow create: if signedIn() && notBanned()
        && (tkSlot(tkDay()) || tkSlot(string(int(math.floor(request.time.toMillis() / 86400000)) - 1)))
        && request.resource.data.keys().hasOnly(['uid','name','email','type','text','ts','reply','rts','about','aname'])
        && optStr(request.resource.data, 'about', 128) && optStr(request.resource.data, 'aname', 40)
        && optStr(request.resource.data, 'name', 200) && optStr(request.resource.data, 'email', 200)
        && request.resource.data.ts is int
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.type in ['complaint','report','question','idea']
        && request.resource.data.text is string
        && request.resource.data.text.size() >= 5 && request.resource.data.text.size() <= 1500
        && request.resource.data.reply == ''
        && request.resource.data.rts == 0;
      allow read, delete: if isAdmin() || (signedIn() && resource.data.uid == request.auth.uid);
      allow read: if isMod('tk') || isMod('rec');
      allow update: if isMod('tk') && resource.data.uid != request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['reply','rts'])
        && request.resource.data.reply is string && request.resource.data.reply.size() <= 1500
        && nearNow(request.resource.data.rts)
        && logged('tk_' + id + '_' + string(request.resource.data.rts), resource.data.uid);
      allow update: if isAdmin()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['reply','rts']);
    }

    match /refs/{uid} {
      allow create: if isOwner(uid)
        && request.resource.data.keys().hasOnly(['by','t'])
        && request.resource.data.by is string
        && request.resource.data.by.size() >= 10
        && request.resource.data.by.size() <= 40
        && request.resource.data.t is int
        && request.resource.data.by != uid;
      allow read: if signedIn() && resource.data.by == request.auth.uid;
      /* only with the whole account: otherwise one person could count as a new invitation again and again */
      allow delete: if isAdmin() || isOwner(uid) && !existsAfter(/databases/$(database)/documents/users/$(uid));
    }

    match /pub/{uid} {
      allow get: if signedIn();
      allow delete: if isOwner(uid) || isAdmin();
      allow update: if cleans(uid)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name','u','av'])
        && (request.resource.data.name == resource.data.name || request.resource.data.name == 'متعلّم')
        && (request.resource.data.get('u', '') == resource.data.get('u', '') || request.resource.data.get('u', '') == '')
        && (request.resource.data.get('av', 0) == resource.data.get('av', 0) || request.resource.data.get('av', 0) == 0);
      allow write: if (isOwner(uid) || isAdmin())
        && request.resource.data.keys().hasOnly(['name','u','xp','st','ls','wd','tr','fr','gd','wk','wx','t','on','av'])
        && optNum(request.resource.data, 'av')
        && request.resource.data.name is string && request.resource.data.name.size() <= 20
        && optStr(request.resource.data, 'u', 20) && optStr(request.resource.data, 'fr', 10)
        && optStr(request.resource.data, 'wk', 12) && optStr(request.resource.data, 'gd', 400)
        && optNum(request.resource.data, 'xp') && optNum(request.resource.data, 'st')
        && optNum(request.resource.data, 'ls') && optNum(request.resource.data, 'wd')
        && optNum(request.resource.data, 'tr') && optNum(request.resource.data, 'wx')
        && optNum(request.resource.data, 't') && optNum(request.resource.data, 'on');
    }

    match /pics/{uid} {
      allow get: if isOwner(uid) || isAdmin()
        || (signedIn() && resource.data.v == 'a')
        || (signedIn() && resource.data.v == 'f'
          && request.auth.uid in get(/databases/$(database)/documents/picf/$(uid)).data.fr);
      allow delete: if isOwner(uid) || isAdmin() || cleans(uid);
      allow create, update: if isOwner(uid) && notBanned()
        && request.resource.data.keys().hasAll(['v','img','t'])
        && request.resource.data.keys().hasOnly(['v','img','t'])
        && request.resource.data.v in ['f','a']
        && request.resource.data.t is int
        && request.resource.data.img is string && request.resource.data.img.size() < 60000
        && request.resource.data.img.matches('^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$');
    }

    match /picf/{uid} {
      allow get: if isOwner(uid);
      allow delete: if isOwner(uid) || isAdmin() || cleans(uid);
      allow create, update: if isOwner(uid) && notBanned()
        && request.resource.data.keys().hasOnly(['fr'])
        && request.resource.data.fr is list && request.resource.data.fr.size() <= 300;
    }

    /* who blocked whom: seen and changed only by the one who blocked */
    match /blk/{id} {
      allow read, delete: if isAdmin() || (signedIn() && resource.data.by == request.auth.uid);
      allow create, update: if signedIn()
        && request.resource.data.keys().hasOnly(['by','to','t'])
        && request.resource.data.by == request.auth.uid
        && request.resource.data.to is string && request.resource.data.to.size() >= 10 && request.resource.data.to.size() <= 40
        && request.resource.data.to != request.auth.uid
        && request.resource.data.t is int
        && id == request.auth.uid + '_' + request.resource.data.to;
    }

    match /gifts/{id} {
      allow read, delete: if isAdmin() || (signedIn() && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid));
      allow create: if signedIn() && notBanned()
        && request.resource.data.keys().hasOnly(['from','fromName','to','gm','sh','w','t','wk'])
        && request.resource.data.from == request.auth.uid
        && request.resource.data.to != request.auth.uid
        && request.resource.data.wk is int
        && ((!('w' in request.resource.data)
             && id == request.auth.uid + '_' + request.resource.data.to + '_' + string(request.resource.data.wk)
             && request.resource.data.wk == int(math.floor(request.time.toMillis() / 604800000)))
          || (request.resource.data.w == 1 && request.resource.data.gm <= 1 && request.resource.data.sh == 0
             && id == request.auth.uid + '_' + request.resource.data.to + '_' + string(request.resource.data.wk) + 'w'
             && request.resource.data.wk == int(math.floor(request.time.toMillis() / 86400000))))
        && request.resource.data.fromName is string && request.resource.data.fromName.size() <= 20
        && request.resource.data.gm is int && request.resource.data.gm >= 0 && request.resource.data.gm <= 30
        && request.resource.data.sh is int && request.resource.data.sh >= 0 && request.resource.data.sh <= 1
        && notBlk(request.resource.data.to);
    }

    /* paid subscriptions: written by the payment server only (it skips these rules); the app owner may set one by hand */
    match /ent/{uid} {
      allow get: if isOwner(uid) || isAdmin();
      allow create, update: if isAdmin();
      allow delete: if isOwner(uid) || isAdmin();
    }

    match /fam/{o} {
      /* a family group can only run as long as its owner's paid family plan */
      function famPaid() {
        return !('until' in request.resource.data) || isAdmin() || (exists(/databases/$(database)/documents/ent/$(o))
          && get(/databases/$(database)/documents/ent/$(o)).data.fam == true
          && request.resource.data.until <= get(/databases/$(database)/documents/ent/$(o)).data.until);
      }
      allow get: if signedIn();
      allow list: if isAdmin();
      allow update: if isAdmin() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members','names']);
      allow create: if isOwner(o) && notBanned() && famPaid()
        && request.resource.data.keys().hasOnly(['owner','name','until','members','names','t'])
        && request.resource.data.owner == o
        && optStr(request.resource.data, 'name', 20) && optNum(request.resource.data, 'until') && optNum(request.resource.data, 't')
        && request.resource.data.names is map && request.resource.data.names.size() == 0
        && request.resource.data.members is list
        && request.resource.data.members.size() == 0;
      allow update: if (isOwner(o)
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['until','name'])
          && (!request.resource.data.diff(resource.data).affectedKeys().hasAny(['until']) || famPaid())
          && optStr(request.resource.data, 'name', 20) && optNum(request.resource.data, 'until'))
        || (signedIn() && notBanned() && request.auth.uid != o
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members','names'])
          && !(request.auth.uid in resource.data.members)
          && request.auth.uid in request.resource.data.members
          && (exists(/databases/$(database)/documents/famInv/$(o + '_' + request.auth.uid))
            || exists(/databases/$(database)/documents/famReq/$(o + '_' + request.auth.uid)))
          && request.resource.data.members.hasAll(resource.data.members)
          && request.resource.data.members.size() == resource.data.members.size() + 1
          && request.resource.data.members.size() <= 3
          && request.resource.data.names[request.auth.uid] is string && request.resource.data.names[request.auth.uid].size() <= 20
          && request.resource.data.names.diff(resource.data.names).affectedKeys().hasOnly([request.auth.uid]))
        || (signedIn() && request.auth.uid in resource.data.members
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members','names'])
          && !(request.auth.uid in request.resource.data.members)
          && request.resource.data.members.size() == resource.data.members.size() - 1
          && resource.data.members.hasAll(request.resource.data.members)
          && !(request.auth.uid in request.resource.data.names)
          && request.resource.data.names.diff(resource.data.names).affectedKeys().hasOnly([request.auth.uid]));
      allow delete: if isAdmin() || isOwner(o);
    }

    match /famKey/{id} {
      allow create: if isOwner(request.resource.data.o) && notBanned()
        && id.matches(request.auth.uid + '_[A-Za-z0-9_-]{20,40}')
        && request.resource.data.keys().hasOnly(['o','t']) && optNum(request.resource.data, 't');
    }

    match /famReq/{id} {
      allow get: if signedIn() && resource.data.by == request.auth.uid;
      allow list: if isAdmin();
      allow delete: if isAdmin() || (signedIn() && resource.data.by == request.auth.uid);
      allow create: if signedIn() && notBanned()
        && id == request.resource.data.o + '_' + request.auth.uid
        && request.resource.data.keys().hasOnly(['o','by','k','t'])
        && request.resource.data.by == request.auth.uid
        && request.resource.data.k is string && request.resource.data.k.size() <= 40 && optNum(request.resource.data, 't')
        && exists(/databases/$(database)/documents/famKey/$(request.resource.data.o + '_' + request.resource.data.k));
    }

    match /famInv/{id} {
      allow read, delete: if isAdmin() || (signedIn() && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid));
      allow create: if signedIn() && notBanned()
        && id == request.auth.uid + '_' + request.resource.data.to
        && request.resource.data.keys().hasOnly(['from','fromName','to','t'])
        && request.resource.data.fromName is string && request.resource.data.fromName.size() <= 20
        && request.resource.data.to is string && request.resource.data.to.size() <= 40
        && request.resource.data.from == request.auth.uid
        && request.resource.data.to != request.auth.uid
        && notBlk(request.resource.data.to);
    }

    match /unames/{name} {
      allow get: if signedIn();
      allow create: if signedIn() && notBanned()
        && name.matches('^[a-z0-9_ء-ؿف-ي]{3,20}$')
        && request.resource.data.keys().hasOnly(['uid','d'])
        && request.resource.data.d is string
        && request.resource.data.d.matches('^[a-z0-9_ء-ؿف-ي]{3,20}$')
        && name == request.resource.data.d.replace('[أإآ]', 'ا').replace('ى', 'ي').replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي')
        && request.resource.data.uid == request.auth.uid
        && getAfter(/databases/$(database)/documents/uown/$(request.auth.uid)).data.n == name;
      allow delete: if isAdmin() || (signedIn() && resource.data.uid == request.auth.uid) || (cleans(resource.data.uid) && isMod('ct'));
    }

    /* the one name each person holds: a new one can be noted only when the old one is given up */
    match /uown/{uid} {
      function nameDoc(n) { return /databases/$(database)/documents/unames/$(n); }
      function holds(n) { return existsAfter(nameDoc(n)) && getAfter(nameDoc(n)).data.uid == uid; }
      allow get: if isOwner(uid) || isAdmin();
      allow create: if isOwner(uid) && notBanned()
        && request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is string
        && holds(request.resource.data.n);
      allow update: if isOwner(uid) && notBanned()
        && request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is string
        && holds(request.resource.data.n)
        && (request.resource.data.n == resource.data.n || !holds(resource.data.n));
      allow delete: if isAdmin() || (isOwner(uid) && !holds(resource.data.n));
    }

    match /frq/{id} {
      allow read: if isAdmin() || (signedIn() && (resource.data.from == request.auth.uid || resource.data.to == request.auth.uid));
      allow read: if isMod('rec');
      allow create: if signedIn() && notBanned()
        && id == request.auth.uid + '_' + request.resource.data.to
        && request.resource.data.keys().hasOnly(['from','fromName','to','st','t'])
        && request.resource.data.fromName is string && request.resource.data.fromName.size() <= 20
        && request.resource.data.to is string && request.resource.data.to.size() <= 40
        && request.resource.data.from == request.auth.uid
        && request.resource.data.to != request.auth.uid
        && request.resource.data.st == 'pending'
        && notBlk(request.resource.data.to);
      allow update: if (signedIn() && resource.data.to == request.auth.uid
        && ((request.resource.data.st == 'ok' && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['st']))
          || (request.resource.data.st == 'no' && resource.data.st == 'pending'
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['st','rt'])
            && request.resource.data.rt == request.time)))
        /* a refused person can ask again one hour after the refusal */
        || (signedIn() && notBanned() && resource.data.from == request.auth.uid && resource.data.st == 'no'
        && (!('rt' in resource.data) || request.time > resource.data.rt + duration.value(1, 'h'))
        && request.resource.data.keys().hasOnly(['from','fromName','to','st','t'])
        && request.resource.data.from == resource.data.from && request.resource.data.to == resource.data.to
        && request.resource.data.fromName is string && request.resource.data.fromName.size() <= 20
        && request.resource.data.t is int && request.resource.data.st == 'pending'
        && notBlk(resource.data.to))
        || (signedIn() && resource.data.from == request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['fromName'])
        && request.resource.data.fromName == '');
      allow delete: if isAdmin() || (signedIn() && resource.data.to == request.auth.uid)
        || (signedIn() && resource.data.from == request.auth.uid && resource.data.st != 'no');
    }

    match /challenges/{id} {
      function chMin() { return int(math.floor(request.time.toMillis() / 60000)); }
      function okInt(d, k, hi) { return !(k in d) || (d[k] is int && d[k] >= 0 && d[k] <= hi); }
      allow read: if isAdmin() || (signedIn() && (resource.data.by == request.auth.uid || resource.data.to == request.auth.uid));
      allow create: if signedIn() && notBanned()
        && request.resource.data.keys().hasOnly(['by','name','to','toName','q','n','s1','s2','st','t'])
        && request.resource.data.by == request.auth.uid
        && request.resource.data.to != request.auth.uid
        && request.resource.data.to is string && request.resource.data.to.size() <= 40
        && optStr(request.resource.data, 'name', 20) && optStr(request.resource.data, 'toName', 20)
        && (id == request.auth.uid + '_' + request.resource.data.to + '_' + string(chMin())
          || id == request.auth.uid + '_' + request.resource.data.to + '_' + string(chMin() - 1))
        && request.resource.data.n is int && request.resource.data.n >= 1 && request.resource.data.n <= 50
        && request.resource.data.q is list && request.resource.data.q.size() == request.resource.data.n
        && request.resource.data.s1 == -1 && request.resource.data.s2 == -1
        && request.resource.data.st == 'pending'
        && notBlk(request.resource.data.to);
      allow update: if signedIn() && (
        (resource.data.to == request.auth.uid
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['st','s2','go','p2','q2'])
          && request.resource.data.s2 is int && request.resource.data.s2 >= -1 && request.resource.data.s2 <= 100
          && request.resource.data.st in ['pending','accepted']
          && (!('go' in request.resource.data) || request.resource.data.go is int)
          && okInt(request.resource.data, 'p2', 100) && okInt(request.resource.data, 'q2', 100))
        || (resource.data.by == request.auth.uid
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['s1','p1','q1'])
          && request.resource.data.s1 is int && request.resource.data.s1 >= -1 && request.resource.data.s1 <= 100
          && okInt(request.resource.data, 'p1', 100) && okInt(request.resource.data, 'q1', 100)));
      allow delete: if isAdmin() || (signedIn() && (resource.data.by == request.auth.uid || resource.data.to == request.auth.uid));
    }

    match /push/{uid} {
      allow read: if isOwner(uid);
      allow delete: if isOwner(uid) || isAdmin();
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasOnly(['t','h','o','d','s','u','n','nm'])
        && request.resource.data.t is string && request.resource.data.t.size() > 0 && request.resource.data.t.size() <= 400
        && request.resource.data.h is int && request.resource.data.h >= 0 && request.resource.data.h <= 23
        && request.resource.data.o is int && request.resource.data.o >= -900 && request.resource.data.o <= 900
        && optStr(request.resource.data, 'd', 10) && optStr(request.resource.data, 'n', 60)
        && optStr(request.resource.data, 'nm', 30)
        && okNum(request.resource.data, 's', 0, 100000) && okNum(request.resource.data, 'u', 0, 100000);
    }
  }
}
```
- **ustats:** ملخص لكل مستخدم مسجّل (الاسم، الإيميل، الدقائق، الدروس، الكلمات) يظهر للمالك في أدوات المطوّر ← إحصائية المستخدمين ← المستخدمون المسجّلون. يُكتب فقط إذا تغيّرت الدروس أو الكلمات أو زادت الدقائق ١٠، أو مرة يوميًا.
- **تقليل الاستهلاك:** المستخدم طلب تقليل القراءات والكتابات على Firebase قدر الإمكان، فحافظ على ذلك في أي ميزة جديدة.

## Lesson data file
Lesson sentences (LESSONS) and the dictionary (DICT, OX, GEN, FORMS) live in `data/d-<hash>.js`, not in index.html.
After editing that file run `python3 tools/data_hash.py` (renames it and updates index.html and sw.js), then bump VERSION.


## سياسة حماية الصفحة
- بعد أي تعديل في index.html شغّل `node tools/csp.js` قبل الفحص والنشر، وإلا ستمنع السياسة سكربت الصفحة ولن يفتح التطبيق. `node tools/csp.js --check` للتأكد.
- لا تستخدم onclick وما يشبهه داخل HTML؛ استخدم data-act أو data-on.
- مكتبات Firebase في vendor بنسخة 11.10.0 (النسخ 12 وما بعدها أكبر بنحو 65٪ في ملف قاعدة البيانات).
