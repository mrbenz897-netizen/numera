# 2027-01-02-de-long-11-gehaltserhoehung: written + fact-checked 31 Dec 2026 (numbers read on the live German salary-increase calculator; inflation 2.2% as example).
CLIPS = [
 "Drei Prozent mehr Gehalt klingt gut. Aber bei zwei Komma zwei Prozent Inflation bleibt real weniger als ein Prozent übrig. In diesem Video rechnen wir die echte Gehaltserhöhung nach Inflation aus, vergleichen drei und fünf Prozent über zehn Jahre und schauen, welche Erhöhung du für dein Wunschgehalt brauchst. Alle Zahlen kommen aus einem echten, kostenlosen Rechner. Das Beispiel: viertausend Euro brutto im Monat, drei Prozent Erhöhung. Das neue Gehalt: viertausendhundertzwanzig Euro, also hundertzwanzig Euro mehr im Monat und tausendvierhundertvierzig Euro im Jahr. Mit zwei Komma zwei Prozent Inflation, das ist ein Beispielwert, liegt die reale Erhöhung bei null Komma achtundsiebzig Prozent.",
 "Und bei fünf Prozent? Dann sind es viertausendzweihundert Euro, und real bleiben zwei Komma vierundsiebzig Prozent. Über die Jahre wird der Unterschied groß. Wenn sich die gleiche Erhöhung zehn Jahre lang wiederholt: Mit drei Prozent landest du bei fünftausenddreihundertsechsundsiebzig Euro. Mit fünf Prozent bei sechstausendfünfhundertsechzehn Euro. Das sind über tausendhundert Euro mehr im Monat, aus nur zwei Prozentpunkten Unterschied.",
 "Und wenn du ein Ziel hast? Zum Beispiel fünftausend Euro in fünf Jahren. Der Rechner sagt: Du brauchst insgesamt fünfundzwanzig Prozent mehr, also vier Komma sechsundfünfzig Prozent pro Jahr. Die erste Erhöhung wären rund hundertdreiundachtzig Euro. Für die Gehaltsverhandlung heißt das: Nenne eine konkrete Zahl, und begründe sie mit deinen Ergebnissen. Kurz zusammengefasst. Drei Prozent bei zwei Komma zwei Prozent Inflation: real unter einem Prozent. Fünf Prozent: real über zweieinhalb. Und nach zehn Jahren über tausendhundert Euro Unterschied im Monat. Rechne deine Erhöhung kostenlos auf calcrely punkt com nach. Wenn dir das geholfen hat, abonnier den Kanal, und schreib in die Kommentare: Wie hoch war deine letzte Erhöhung?"
]
LANG = 'de'; VOICE = 'de-DE-ConradNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(250, 204, 21), acc2=(52, 211, 153), bg1=(22, 18, 6), bg2=(44, 36, 12), on_acc=(30, 24, 2))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/salary-increase-calculator'
P = 'de/salary-increase-calculator.html'
def S(n, pct, exp): return dict(name=n, url=P, box='sri', inputs={'sriCur': 4000, 'sriPer': 'month', 'sriType': 'pct', 'sriVal': pct, 'sriInfl': 2.2, 'sriYears': 10}, expect=exp)
SHOTS = [S('de_s1', 3, ['4.120,00 €', '0,78 %', '5.375,67 €']), S('de_s2', 5, ['4.200,00 €', '2,74 %', '6.515,58 €']),
         dict(name='de_s3', url=P, box='srx', inputs={'srxC': 4000, 'srxG': 5000, 'srxY': 5}, expect=['25 %', '4,56 %', '182,56'])]
FY = 0.58
SCENES = [
 dict(type='title', clip=0, at=None, title='3 % Gehaltserhöhung: Was bleibt nach Inflation?', sub='Alle Zahlen aus einem echten Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='In diesem Video', items=['Echte Erhöhung nach Inflation', '3 % oder 5 % über 10 Jahre', 'Erhöhung für dein Wunschgehalt']),
 dict(type='chapter', clip=0, at='Das Beispiel', num=1, kicker='Das Beispiel', title='4.000 € brutto · 3 % mehr', label='Das Beispiel'),
 dict(type='shot', clip=0, at='Das neue Gehalt', img='de_s1', cap='3 %: 4.120 € · real nur 0,78 %', url=URL, fy=FY),
 dict(type='statement', clip=0, at='liegt die reale', text='Real bleibt weniger als 1 %', hl=-1, sub='bei 2,2 % Inflation (Beispielwert)'),
 dict(type='chapter', clip=1, at='Und bei fünf Prozent', num=2, kicker='Vergleich', title='3 % oder 5 %?', label='3 % oder 5 %'),
 dict(type='shot', clip=1, at='Dann sind es', img='de_s2', cap='5 %: 4.200 € · real 2,74 %', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Wenn sich die gleiche', a=dict(label='3 % jedes Jahr · Gehalt nach 10 Jahren', value=5376, color='acc'), b=dict(label='5 % jedes Jahr · Gehalt nach 10 Jahren', value=6516, color='acc2', sub='über 1.100 € mehr im Monat')),
 dict(type='chapter', clip=2, at='Und wenn du ein Ziel', num=3, kicker='Dein Ziel', title='5.000 € in 5 Jahren', label='Dein Wunschgehalt'),
 dict(type='shot', clip=2, at='Der Rechner sagt', img='de_s3', cap='5.000 € in 5 Jahren: 4,56 % pro Jahr', url=URL, fy=FY),
 dict(type='statement', clip=2, at='Für die Gehaltsverhandlung', text='Nenne eine konkrete Zahl', hl=-1, sub='und begründe sie mit deinen Ergebnissen'),
 dict(type='list', clip=2, at='Kurz zusammengefasst', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='3 % bei 2,2 % Inflation: real unter 1 %', at='Drei Prozent bei'), dict(text='5 %: real über 2,5 %', at='Fünf Prozent: real'),
   dict(text='Nach 10 Jahren: über 1.100 € Unterschied', at='Und nach zehn Jahren')]),
 dict(type='cta', clip=2, at='Rechne deine Erhöhung', label='Jetzt du', head='Rechne deine Gehaltserhöhung nach', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='3 % MEHR GEHALT?', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='REAL NUR', size=96, color=(250, 204, 21), y=170, font='en'),
                    dict(t='0,78 %', size=170, color=(52, 211, 153), y=270, font='num')],
             badge=dict(t='GEHALT VS. INFLATION · NACHGERECHNET', fill=(250, 204, 21), color=(30, 24, 2), size=44))
META = dict(at='2027-01-02 22:30', chap_first='Einleitung',
 title='3 % Gehaltserhöhung: Was bleibt nach Inflation wirklich? (4.000 € brutto nachgerechnet)',
 desc="""4.000 € brutto im Monat, Inflation 2,2 % pro Jahr (Beispielwert). Alle Zahlen aus einem kostenlosen Rechner:

💶 3 % Erhöhung: 4.120 € · real nach Inflation 0,78 % · nach 10 Jahren mit gleicher Erhöhung 5.375,67 €
💶 5 % Erhöhung: 4.200 € · real 2,74 % · nach 10 Jahren 6.515,58 €
🎯 Ziel 5.000 € in 5 Jahren: 25 % insgesamt · 4,56 % pro Jahr · erste Erhöhung 182,56 €

🧮 Kostenloser Gehaltserhöhungsrechner (ohne Anmeldung):
https://calcrely.com/de/salary-increase-calculator.html

⏱️ Kapitel:
{CH}

Beispielrechnung mit Bruttowerten; Inflation und Erhöhungen variieren. Keine Finanzberatung.

Wie hoch war deine letzte Erhöhung? 👇

#gehaltserhöhung #gehalt #inflation #finanzen #calcrely""",
 tags=['Gehaltserhöhung', 'Gehaltserhöhung Rechner', 'Gehalt Inflation', 'reale Gehaltserhöhung', 'Gehaltsverhandlung', 'Gehalt', 'Inflation 2027', 'Lohnerhöhung', 'Finanzen', 'calcrely'],
 link='https://calcrely.com/de/salary-increase-calculator.html', hashtags=['#gehaltserhöhung', '#gehalt', '#inflation', '#finanzen', '#calcrely'])
