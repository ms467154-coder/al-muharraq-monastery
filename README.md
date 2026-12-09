# موقع الدير — مشروع الموقع + اللعبة

موقع ثابت (HTML + CSS + JavaScript) من غير أي build، جاهز للرفع على GitHub والنشر على Netlify.

## التشغيل محلياً
- افتح `index.html` بالدبل كليك، أو
- `python3 -m http.server 8000` وبعدها افتح `http://localhost:8000`

## الهيكل
```
index.html            الرئيسية
intro.html            المقدمة
contents.html         محتويات الدير
about/                ٤ صفحات: العائلة المقدسة، الموقع والتسمية، الأحداث، السنكسار
antiquities/          ٣ صفحات: مار جرجس، الحصن، كنيسة العذراء
modern.html           مكونات حديثة
catalogue.html        كتالوج الصور (فلاتر + عرض كبير)
game.html             اللعبة
visit.html            مواعيد الزيارة
location.html         موقع الدير
assets/css/           tokens, base, layout, game, catalogue, fonts
assets/js/            main, game, catalogue
assets/fonts/         Amiri + Noto Naskh (woff2 محلية)
assets/img/           صور المشروع (placeholders دلوقتي)
data/catalogue.js     بيانات الكتالوج + التصنيفات
data/questions.js     بنك أسئلة اللعبة
netlify.toml          إعداد النشر
```

## المراحل
- [x] ١ الأساس + الرئيسية
- [ ] ٢ الصفحات الداخلية (المحتوى)
- [x] ٣ كتالوج الصور (شغال بصور مؤقتة)
- [x] ٤ اللعبة (شغالة بأسئلة مؤقتة)
- [ ] ٥ المحتوى والصور الحقيقية
- [ ] ٦ النشر
- [ ] ٧ اللمسات (سيو، سرعة، لغات)

## تعديل المحتوى
- **صور الكتالوج**: حط الصور في `assets/img/catalogue/` وعدّل `data/catalogue.js`.
- **أسئلة اللعبة**: عدّل `data/questions.js`. كل مستوى محتاج ١٠ أسئلة على الأقل.
- **النصوص**: كل صفحة HTML فيها النص مباشرة.

## النشر على Netlify
1. ارفع المجلد على GitHub.
2. Netlify → Add new site → Import from Git → اختار الريبو.
3. Build command: (فاضي) · Publish directory: `.`
4. كل push على GitHub بينشر لوحده.
