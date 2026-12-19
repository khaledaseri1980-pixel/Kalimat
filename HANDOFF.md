# Lafzo — تسليم لمحادثة جديدة

## عن المشروع
- **Lafzo**: تطبيق ويب (PWA) لتعلّم الإنجليزية للعرب بالكتابة، من A1 إلى C1.
- **ملف واحد** vanilla JS: `index.html`. خادم الخدمة: `sw.js`.
- **المستودع:** `khaledaseri1980-pixel/Kalimat`.
- **فرع العمل:** `claude/i-can-start-directory-zjythd`.
- **النشر:** GitHub Pages من `main`. الرابط العام: https://khaledaseri1980-pixel.github.io/Kalimat/
- **Firebase:** مشروع `lafzo-a0ebd`. فيه Google Auth، وFirestore يحفظ التقدّم في `users/{uid}`، ولوحة المتصدرين في `leaderboard/{week}/users/{uid}`، والإحصائية في `stats/all`.

## قواعد التعامل مع المستخدم (إلزامية)
- **اللغة:** رد بالعربي دائمًا، وباختصار مع تغطية كل النقاط.
- **أسماء الأزرار:** عند شرح خطوات Firebase أو أي واجهة، اكتب أسماء الأزرار بالإنجليزي كما تظهر.
- **بعد كل تعديل:**
  1. ارفع `VERSION` في `sw.js`.
  2. اعمل commit.
  3. ادفع للفرع ولـ main: `git push && git push origin HEAD:main`.
  4. أرسل الرابط العام فقط، لا رابط Claude.
- **نسخة Claude:** نسخة الـ artifact على Claude تبقى خاصة.
- **ممنوع:**
  - لا تقترح إنشاء بيئة سحابية جديدة.
  - لا تعِد مثال المتنبي.
- **مؤجّل:** النشر على Google Play أجّله المستخدم؛ لا تبدأه إلا بطلب منه.
- **الاسم والأيقونة:** اسم التطبيق Lafzo بالإنجليزي فقط، والأيقونة شعار المستخدم.

## قواعد كتابة الدروس
- **عدد الجمل:** كل درس ١٠ جمل بالضبط.
- **طول الجملة بالكلمات:** A1 ٣–٧، A2 ٤–٨، B1 ٥–٩، B2 ٥–١٠، C1 ٥–١١.
- **المواضيع:** A1 عن الحياة اليومية (تسوق، مطعم…)، وكل مستوى أعلى بنوع دروس أصعب.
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
  - الحالة `S` محفوظة في localStorage بالمفتاح `icanstart.v1`. `save(quiet)` يزامن مع السحابة بعد ٣٠ ثانية، وفورًا عند إخفاء الصفحة.
  - `render()` يربط كل عرض `V` بدالته، والعروض: home, lessons, learn, stats, settings, lesson, cards, results, quiz, place, ex, blitz, conf, lplay, listen, lvx, onb, fc, lb.
  - `act(a,el)` هو مبدّل أوامر `data-act`.
- **القاموس:**
  - `DICT[word]=[meaning,pron,pos,level1..5]`.
  - كلمات أكسفورد: `OX` (من أكسفورد 3000) و`OX5` (من أكسفورد 5000).
  - `GEN`/`GENAR` كلمات عامة ليست في أكسفورد، من ملف المستخدم «500 كلمة»، ويبقى منها ٢٩٧ بعد حذف ما يوجد في أكسفورد.
  - مفتاح المصدر في تبويب القاموس: `DSRC` ('ox'|'gen').
- **المستويات واختبار تحديد المستوى:**
  - قفل المستويات بـ `lvOpen(k)`: لا يُفتح مستوى إلا باجتياز الذي قبله، ويفتحها كلها `S.devAll`.
  - اختبار تحديد المستوى ٣٠ سؤالًا متكيّفًا: `GBANK` و`PSEC` و`placeLevel()`.
- **الصوت:**
  - ملفات مولّدة بنموذج Kokoro بصوت Michael الأمريكي (`audio/us/`) وGeorge البريطاني (`audio/gb/`).
  - اسم الملف = hash djb2 للنص (`audH`). مطابقة الجمل عبر `audN` و`AUDS`، والكلمات عبر `audio/words.json` (`AUDW`).
  - جمل الدروس تُشغَّل من الملفات فقط. الكلمات التي ليس لها ملف تستخدم صوت المتصفح. إذا نقص ملف `gb` يُشغَّل ملف `us`.
- **أدوات المطوّر:**
  - تظهر بالضغط ٥ مرات على «الإصدار» في الحساب.
  - فيها: إحصائية المستخدمين، معاينة واجهة الترحيب، فتح كل المستويات، والإخفاء.
- **لوحة المتصدرين:**
  - الدوال: `lbHTML()` (بطاقة الإحصائيات)، `rLb` (صفحة كاملة)، `lbRefresh()` (كاش ١٠ دقائق، ولا تُرسل النقاط إلا إذا تغيّرت).

## حالة الصوت
- **جمل الدروس:** مكتملة بالصوتين، ٧٤٤ جملة لكل صوت.
- **الكلمات:** المرفوع ١٢٨٧ كلمة من ٥٧٦٧ بالأمريكي فقط. البريطاني للكلمات لم يبدأ. كلمات `GEN` غير مشمولة بعد.
- **الإكمال:**
  1. نزّل `kokoro-v1.0.onnx` و`voices-v1.0.bin` من GitHub release `thewh1teagle/kokoro-onnx` (الوسم `model-files-v1.0`) إلى `tools/`.
  2. ثبّت `pip install kokoro-onnx soundfile`.
  3. من جذر المستودع شغّل `python3 tools/gen_words.py x us` ثم `python3 tools/gen_words.py x gb`.
  4. حدّث `audio/words.json` بالكلمات التي لها ملفات.
- **أي جملة جديدة** تضيفها لدرس: ولّد لها صوتًا بـ `tools/gen_sentences.py` بعد تحديث `tools/sents.json`.

## الاختبار
- **أداة الاختبار:** Playwright المثبّت مسبقًا.
- **الأمر:** `node tools/regression_test.js`.
- **النتيجة المتوقعة:** `errors []`.

## قواعد Firestore الحالية (ينشرها المستخدم بنفسه)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
    match /leaderboard/{week}/users/{uid} { allow read: if request.auth != null; allow write: if request.auth != null && request.auth.uid == uid; }
    match /ustats/{uid} { allow write: if request.auth != null && request.auth.uid == uid; allow read: if request.auth != null && request.auth.token.email == 'OWNER_EMAIL'; }
    match /stats/{d} {
      allow read: if request.auth != null && request.auth.token.email == 'OWNER_EMAIL';
      allow create: if request.resource.data.keys().size() <= 2;
      allow update: if request.resource.data.diff(resource.data).affectedKeys().size() <= 2;
    }
  }
}
```
- **ustats:** ملخص لكل مستخدم مسجّل (الاسم، الإيميل، الدقائق، الدروس، الكلمات) يظهر للمالك في أدوات المطوّر ← إحصائية المستخدمين ← المستخدمون المسجّلون. يُكتب فقط إذا تغيّرت الدروس أو الكلمات أو زادت الدقائق ١٠، أو مرة يوميًا.
- **تقليل الاستهلاك:** المستخدم طلب تقليل القراءات والكتابات على Firebase قدر الإمكان، فحافظ على ذلك في أي ميزة جديدة.
