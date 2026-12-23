"""Official-sources alert (owner request 23 Dec 2026: «حارس يتابع المصادر الرسمية لكل حاسبة ويبلغنا لو حصل أي تغير»).
Owner 24 Dec: «خلي الحارس يبعتك إنت عشان إللي هتعدل مش أنا» -> alerts go to the ASSISTANT, not to the owner's e-mail.
Reads the daily law-watch report (branch watch-state) and turns it into alert lines; qa/health.py (run at the start of
every assistant reply) prints them, and the assistant researches + fixes before answering. No GitHub issue is opened.
Alerted:  key figure gone from an official page (likely law/rate change)       -> high
          a new year/rate row appeared (e.g. 2028 bend points)                  -> high
          confirmed text change on a source of a STATUTORY calculator           -> medium
          known change date reached (budget, quarterly rates, tariffs...)       -> reminder
          the watch itself stopped (report older than 3 days)                   -> high
Each line carries a key, so the same thing is never e-mailed twice.
Usage for a local preview: python3 sources_alert.py report.json"""
import datetime, hashlib, json, sys

SITE = 'https://calcrely.com/'


def _k(*parts):
    return hashlib.sha1('|'.join(map(str, parts)).encode()).hexdigest()[:12]


def _pages(p):
    p = list(p or [])[:4]
    return '، '.join(f'[{x}]({SITE}{x})' for x in p) + (' …' if len(p) == 4 else '')


def items(rep, today=None):
    today = today or datetime.date.today()
    out = []   # (key, severity, line)
    try:
        age = (today - datetime.date.fromisoformat(rep.get('date', '2000-01-01'))).days
    except ValueError:
        age = 99
    if age > 3:
        out.append((_k('stale', rep.get('date')), 'high',
                    f"🔴 حارس المصادر نفسه ما اشتغلش من {age} يوم (آخر تقرير {rep.get('date')}). لازم نشوف السبب."))
    for x in rep.get('facts', []):
        out.append((_k('fact', x['url'], sorted(x['missing'])), 'high',
                    f"🔴 **رقم مهم اختفى من المصدر الرسمي** — غالبًا القانون أو السعر اتغير.\n"
                    f"   - المصدر: {x['url']}\n   - الأرقام اللي اختفت: {', '.join(x['missing'])}\n"
                    f"   - الموضوع: {x.get('why', '')}\n   - الحاسبات: {_pages(x.get('pages'))}"))
    for x in rep.get('appeared', []):
        out.append((_k('new', x['url'], sorted(x['found'])), 'high',
                    f"🔴 **اتنشر رقم/سنة جديدة في المصدر الرسمي** — الحاسبة محتاجة تحديث.\n"
                    f"   - المصدر: {x['url']}\n   - الجديد: {', '.join(x['found'])}\n"
                    f"   - الموضوع: {x.get('why', '')}\n   - الحاسبات: {_pages(x.get('pages'))}"))
    for x in rep.get('changed', []):
        if not x.get('law'):
            continue
        out.append((_k('chg', x['url'], rep.get('date')), 'medium',
                    f"🟠 **نص مصدر رسمي لحاسبة قانونية اتغير** (اتأكدنا 3 مرات إنه تغيير حقيقي) — محتاج مراجعة.\n"
                    f"   - المصدر: {x['url']}\n   - الحاسبات: {_pages(x.get('pages'))}"))
    for x in rep.get('due', []):
        out.append((_k('due', x['from'], x['what']), 'reminder',
                    f"🗓️ **جه ميعاد مراجعة معروف** ({x['from']}): {x['what']}\n   - الحاسبات: {_pages(x.get('pages'))}"))
    return out


def body(new, total, run_url=''):
    hi = sum(1 for _, s, _ in new if s == 'high')
    lines = ['**المشكلة:** حارس المصادر الرسمية لقى حاجات جديدة محتاجة مراجعة في الحاسبات.',
             f"**الخطورة:** {'عالية' if hi else 'متوسطة'} — {len(new)} جديد (إجمالي المفتوح {total}).",
             '**ما تم:** ولا حاجة اتغيرت في الموقع. الحارس بيبلغ بس، والتعديل بيتعمل بعد البحث والتأكد من المصدر.',
             '**المطلوب منك:** ابعت للمساعد «راجع تنبيه المصادر» وهو يراجع ويحدّث الحاسبات.', '']
    for k, _, line in new:
        lines.append(line + f'\n<!-- src:{k} -->')
    if run_url:
        lines.append(f'\n[تفاصيل التشغيل]({run_url})')
    return '\n'.join(lines)


if __name__ == '__main__':
    rep = json.load(open(sys.argv[1], encoding='utf-8'))
    it = items(rep)
    print(body(it, len(it)) if it else 'nothing to alert')
