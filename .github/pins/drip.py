"""Pinterest drip: writes pins/{board}.xml from pins/queue.json.

Only pins whose date (YYYY-MM-DD, UTC) is today or earlier go into the feeds, so new pins
reach Pinterest a few per day instead of all at once. Run daily by .github/workflows/pins-drip.yml.
Output is deterministic (no 'now' timestamps) so an unchanged day produces no commit.
"""
import os, json, datetime, sys
from xml.sax.saxutils import escape as X
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PINS = os.path.join(ROOT, 'pins')
BOARDS = {
 'money':  ('Calcrely Pins: Money & Finance Calculators', 'Mortgage, loan, savings, compound interest and VAT charts with real numbers.'),
 'health': ('Calcrely Pins: Health & Fitness Calculators', 'BMI, healthy weight, calorie, heart rate and running charts with real numbers.'),
 'every':  ('Calcrely Pins: Everyday Math & Shopping', 'Percentages, discounts, tips, sales tax and unit price charts with real numbers.'),
}
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']


def rfc(d, hh):
    return f"{DAYS[d.weekday()]}, {d.day:02d} {MONS[d.month - 1]} {d.year} {hh}:00:00 +0000"


now = datetime.datetime.now(datetime.timezone.utc)
today = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else now.date()
hour = 23 if len(sys.argv) > 1 else now.hour
queue = json.load(open(os.path.join(PINS, 'queue.json')))
# 5 pins a day (29 Dec 2026): a pin goes live on its date once its hour (UTC, 'hh') has come,
# so the day's pins are spread over the 5 drip runs instead of all at once.
def due(q):
    d = datetime.date.fromisoformat(q['date'])
    return d < today or (d == today and int(q.get('hh', 15)) <= hour)
live = [q for q in queue if due(q) and os.path.exists(os.path.join(PINS, q['slug'] + '.jpg'))]
for b, (title, desc) in BOARDS.items():
    mine = [q for q in live if q['board'] == b]
    items = []
    for q in sorted(mine, key=lambda q: (q['date'], q.get('hh', 15)), reverse=True):
        d = datetime.date.fromisoformat(q['date']); img = f"https://calcrely.com/pins/{q['slug']}.jpg"
        size = os.path.getsize(os.path.join(PINS, q['slug'] + '.jpg'))
        items.append(f"""  <item>
   <title>{X(q['title'])}</title>
   <link>{X(q['url'])}</link>
   <description>{X(q['desc'])}</description>
   <guid isPermaLink="false">calcrely-pin-{q['slug']}</guid>
   <pubDate>{q.get('pub') or rfc(d, q.get('hh', 15))}</pubDate>
   <enclosure url="{img}" length="{size}" type="image/jpeg"/>
   <media:content url="{img}" medium="image" type="image/jpeg" width="1000" height="1500"/>
  </item>""")
    last = max((datetime.date.fromisoformat(q['date']) for q in mine), default=today)
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
 <channel>
  <title>{X(title)}</title>
  <link>https://calcrely.com/</link>
  <atom:link href="https://calcrely.com/pins/{b}.xml" rel="self" type="application/rss+xml"/>
  <description>{X(desc)}</description>
  <language>en</language>
  <lastBuildDate>{rfc(last, 15)}</lastBuildDate>
{chr(10).join(items)}
 </channel>
</rss>
"""
    open(os.path.join(PINS, f'{b}.xml'), 'w').write(xml)
    print(b, len(items), 'live')
print('queued (not yet live):', len(queue) - len(live))
