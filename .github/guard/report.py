"""Arabic reports for the Calcrely guard (GitHub e-mails every new issue/comment to the owner)."""

SEV = {'critical': ('عالية جدًا 🔴', 0), 'high': ('عالية 🟠', 1), 'medium': ('متوسطة 🟡', 2)}

CODE = {
    'http': 'صفحة لا تفتح',
    'page_failed': 'صفحة لا تفتح أو توقفت أثناء التحميل',
    'truncated': 'صفحة ناقصة (ملف مقطوع)',
    'title': 'عنوان صفحة فارغ',
    'lang': 'لغة الصفحة غير مضبوطة',
    'canonical': 'رابط أساسي (canonical) ناقص — يضر بظهور الصفحة في جوجل',
    'noindex': 'صفحة ممنوعة من الظهور في جوجل (noindex)',
    'robots': 'ملف robots.txt ناقص أو يمنع جوجل',
    'robots_block': 'ملف robots.txt يمنع جوجل من كل الموقع',
    'cname': 'إعداد الدومين (CNAME) خطأ — الموقع قد يختفي من calcrely.com',
    'missing_home': 'الصفحة الرئيسية مفقودة',
    'no404': 'صفحة الخطأ 404 مفقودة',
    'page_count': 'عدد صفحات الموقع أقل من الطبيعي (ملفات اتمسحت)',
    'sitemap_size': 'خريطة الموقع (sitemap) ناقصة',
    'sitemap_dupes': 'روابط مكررة في خريطة الموقع',
    'sitemap_file': 'رابط في خريطة الموقع بدون صفحة',
    'sitemap_parse': 'خريطة الموقع تالفة',
    'sitemap_http': 'خريطة الموقع لا تفتح',
    'sitemap_urls': 'صفحات من خريطة الموقع لا تفتح',
    'links': 'روابط داخلية مكسورة',
    'js_syntax': 'خطأ برمجي في ملف JavaScript — الحاسبات قد تتوقف',
    'js_http': 'ملف JavaScript لا يُحمَّل — الحاسبات قد تتوقف',
    'js_error': 'خطأ برمجي يظهر عند فتح الصفحة',
    'zakat_unit': 'حاسبة الزكاة تعطي نتائج خطأ',
    'wrong_result': 'حاسبة تعطي نتيجة خطأ',
    'search_broken': 'البحث في الموقع لا يجد حاسبة كان يجب أن يجدها',
    'theme_broken': 'الوضع الليلي فيه مشكلة (الزر لا يعمل أو نص صعب القراءة)',
    'button_broken': 'زر «نسخ النتيجة» أو «إعادة الضبط» لا يعمل صح في حاسبة',
    'missing_input': 'خانة إدخال مفقودة في حاسبة',
    'secret': 'كلمة سر أو مفتاح سري داخل ملفات الموقع',
    'pages_build': 'GitHub لم يكمل نشر النسخة الجديدة',
    'ssl': 'شهادة الأمان (HTTPS) فيها مشكلة — المتصفح سيحذّر الزوار',
    'ssl_expiry': 'شهادة الأمان (HTTPS) قربت تنتهي',
    'domain_expiry': 'الدومين calcrely.com قرب ينتهي',
    'fx_rates': 'ملف أسعار العملات (fx-rates.json) مش موجود أو بايظ',
    'fx_stale': 'أسعار العملات في محول العملات قديمة (التحديث اليومي وقف)',
    'duplicate_copy': 'ظهرت نسخة مكررة من الموقع على رابط تاني غير calcrely.com',
    'test_crash': 'أداة الفحص نفسها لم تكتمل',
    'simulated': 'مشكلة وهمية للتجربة (تدريب على الحارس)',
}

RISK = {
    'critical': 'الزوار ممكن يشوفوا الموقع واقع أو حاسبات لا تعمل أو نتائج خطأ، وجوجل ممكن ينزّل ترتيب الموقع لو استمرت.',
    'high': 'جزء من الموقع لا يعمل كما يجب (صفحة أو حاسبة أو روابط)، ويؤثر على ثقة الزوار وعلى جوجل لو استمر.',
    'medium': 'مشكلة بسيطة لا توقف الموقع، لكن يجب إصلاحها.',
}

OUTCOME = {
    'blocked': ('✅ تم منع نشر التعديل تلقائيًا. الموقع المنشور لم يتغير ولم يتأثر أي زائر.', 'لا شيء. سنصلح التعديل ونعيد فحصه قبل نشره.'),
    'rolled_back': ('✅ تم إرجاع الموقع تلقائيًا لآخر نسخة نجحت في كل الفحوصات، وتم فحص الموقع بعد الإرجاع: سليم.', 'لا شيء. التعديل الذي سبب المشكلة محفوظ، وسنصلحه ونعيد نشره بعد فحصه.'),
    'rollback_failed': ('⚠️ تم إرجاع الموقع لآخر نسخة سليمة، لكن الفحص بعد الإرجاع ما زال يرى مشكلة (غالبًا من خارج الموقع: GitHub أو الإنترنت).', 'افتح محادثة الدعم وأرسل رابط هذا التقرير. الحارس سيعيد الفحص كل ساعة ويرسل لك عند عودة الموقع.'),
    'no_rollback': ('⚠️ لا توجد نسخة سليمة أقدم للرجوع إليها تلقائيًا.', 'أرسل رابط هذا التقرير في محادثة الدعم لإصلاحه يدويًا.'),
    'external': ('ℹ️ لم يتغير أي شيء في ملفات الموقع منذ آخر نسخة سليمة، يعني المشكلة غالبًا من خارج الموقع (GitHub أو الدومين أو الإنترنت). الحارس سيعيد الفحص كل ساعة، وسيغلق هذا التنبيه تلقائيًا عند عودة الموقع.', 'لو استمر التنبيه أكثر من ساعتين: افتح https://www.githubstatus.com وأرسل رابط هذا التقرير في محادثة الدعم.'),
}


def code_title(code):
    return CODE.get(code, code)


def _details(fails):
    lines, seen = [], set()
    for f in fails:
        key = (f['code'], f['message'][:120])
        if key in seen:
            continue
        seen.add(key)
        if len(lines) < 15:
            msg = ' '.join(f['message'].split())[:220].replace('`', "'")
            lines.append(f"- {code_title(f['code'])} — `{msg}`")
    if len(seen) > 15:
        lines.append(f'- … و {len(seen) - 15} مشكلة أخرى (التفاصيل في رابط التشغيل)')
    return '\n'.join(lines)


def full(res, outcome, sha, good, run_url, simulate=False):
    fails = sorted(res['fails'], key=lambda f: SEV.get(f['severity'], ('', 9))[1])
    top = fails[0]['severity'] if fails else 'medium'
    kinds = []
    for f in fails:
        t = code_title(f['code'])
        if t not in kinds:
            kinds.append(t)
    done, todo = OUTCOME[outcome]
    head = '> 🧪 **هذا تدريب فقط** — المشكلة وهمية، والموقع سليم. الهدف التأكد أن الحارس يكتشف ويتصرف ويرسل لك.\n\n' if simulate else ''
    return f"""{head}## المشكلة
{'، '.join(kinds[:5])}.

## الخطورة
**{SEV.get(top, SEV['medium'])[0]}** — {RISK.get(top, RISK['medium'])}

## ما تم
{done}

## المطلوب منك
{todo}

---
<details><summary>التفاصيل الفنية (لا تحتاج قراءتها)</summary>

النسخة التي فيها المشكلة: `{sha[:7]}` · آخر نسخة سليمة: `{(good or 'لا يوجد')[:7]}`

{_details(fails)}

سجل التشغيل الكامل: {run_url}
</details>"""


def simple(sev, problem, risk, done, sha, run_url):
    return f"""## المشكلة
{problem}

## الخطورة
**{sev}** — {risk}

## ما تم
{done}

## المطلوب منك
لا شيء.

---
النسخة: `{sha[:7]}` · السجل: {run_url}"""


def warning(w, run_url):
    return f"""## تنبيه مسبق
{code_title(w['code'])}.

## الخطورة
**{SEV.get(w['severity'], SEV['medium'])[0]}** — لا توجد مشكلة الآن، هذا تنبيه قبل أن تحدث.

## ما تم
تم اكتشافها مبكرًا بواسطة الفحص اليومي.

## المطلوب منك
{'افتح Cloudflare ← Domain Registration ← تأكد أن Auto-Renew مفعّل.' if w['code'] == 'domain_expiry' else 'ابعت الرسالة دي في محادثة الدعم وهنقفل النسخة المكررة (مثلًا نتلفاي القديم: إدارة ← تعطيل).' if w['code'] == 'duplicate_copy' else 'ابعت الرسالة دي في محادثة الدعم وهنشغّل تحديث الأسعار تاني (Actions ← Rates - daily ECB snapshot).' if w['code'] == 'fx_stale' else 'لا شيء الآن؛ GitHub يجدد الشهادة تلقائيًا. لو لم تختفِ هذه الرسالة خلال أسبوع أرسلها في محادثة الدعم.'}

---
`{w['message']}` · {run_url}"""
