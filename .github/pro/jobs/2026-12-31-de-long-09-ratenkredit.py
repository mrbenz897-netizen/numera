# 2026-12-31-de-long-09-ratenkredit: written + fact-checked 30 Dec 2026 (numbers read on the live German loan calculator).
CLIPS = [
 "Zehntausend Euro Kredit, und am Ende zahlst du fast viertausend Euro Zinsen. Der Grund ist nicht der Betrag, sondern zwei Entscheidungen: die Laufzeit und der Zinssatz. In diesem Video vergleichen wir drei, fünf und sieben Jahre Laufzeit, zeigen die Zinsfalle bei langen Krediten und rechnen aus, wie viel Kredit zu deiner Wunschrate passt. Alle Zahlen kommen aus einem kostenlosen Kreditrechner. Unser Beispiel: zehntausend Euro zu sechs Komma neun Prozent im Jahr. Der Zinssatz ist ein Beispiel, echte Angebote hängen von Bank und Bonität ab. Bei drei Jahren Laufzeit zahlst du dreihundertacht Euro einunddreißig im Monat, und insgesamt tausendneunundneunzig Euro Zinsen. Bei fünf Jahren sinkt die Rate auf hundertsiebenundneunzig Euro vierundfünfzig. Die Zinsen steigen auf tausendachthundertzweiundfünfzig Euro. Und bei sieben Jahren: nur hundertfünfzig Euro vierundvierzig im Monat. Aber die Zinsen: zweitausendsechshundertsiebenunddreißig Euro. Mehr als doppelt so viel wie bei drei Jahren.",
 "Warum? Zinsen werden jeden Monat auf die Restschuld berechnet. Je länger die Laufzeit, desto langsamer sinkt die Restschuld, und desto länger zahlst du Zinsen. Und jetzt kommt die zweite Falle. Lange Laufzeiten haben oft einen höheren Zinssatz. Wenn der Sieben-Jahres-Kredit neun Komma neun Prozent kostet, steigt die Rate auf hundertfünfundsechzig Euro fünfzig. Und die Zinsen auf dreitausendneunhunderteins Euro. Fast viertausend Euro Zinsen für einen Kredit von zehntausend. Im Vergleich zu drei Jahren sind das über zweitausendachthundert Euro mehr. Die kleine Rate fühlt sich günstig an, aber sie ist oft das teuerste Angebot.",
 "Besser ist es, von der Rate auszugehen. Im selben Rechner gibt es den Teil: Wie viel Kredit für meine Wunschrate? Sagen wir, du kannst zweihundertfünfzig Euro im Monat zahlen, bei sechs Komma neun Prozent und vier Jahren. Dann kannst du maximal zehntausendvierhundertsechzig Euro leihen. Du zahlst insgesamt zwölftausend Euro zurück, davon tausendfünfhundertvierzig Euro Zinsen. Drei Tipps. Erstens: Wähle die kürzeste Laufzeit, deren Rate du sicher zahlen kannst. Zweitens: Vergleiche den effektiven Jahreszins, nicht nur die Monatsrate. Drittens: Achte auf kostenlose Sondertilgungen, damit du früher fertig bist. Zusammenfassung. Zehntausend Euro über drei Jahre: tausendneunundneunzig Euro Zinsen. Über sieben Jahre: zweitausendsechshundertsiebenunddreißig. Mit höherem Zins: über dreitausendneunhundert. Rechne dein Angebot kostenlos nach auf calcrely Punkt com. Wenn dir das Video geholfen hat, abonniere den Kanal, und schreib in die Kommentare: Welche Laufzeit hat dein Kredit?"
]
LANG = 'de'; VOICE = 'de-DE-SeraphinaMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(244, 114, 182), acc2=(250, 204, 21), bg1=(26, 8, 20), bg2=(52, 18, 40), on_acc=(40, 6, 26))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
EU2 = lambda v: EU(v, 2)
MONEY = EU
URL = 'calcrely.com/de/loan-calculator'
P = 'de/loan-calculator.html'
def K(n, rate, yrs, exp): return dict(name=n, url=P, box='loan', inputs={'loanAmount': 10000, 'loanRate': rate, 'loanTerm': yrs}, expect=exp)
SHOTS = [K('de_k1', 6.9, 3, ['308,31 €', '1.099,30 €']), K('de_k2', 6.9, 5, ['197,54 €', '1.852,43 €']),
         K('de_k3', 6.9, 7, ['150,44 €', '2.636,83 €']), K('de_k4', 9.9, 7, ['165,50 €', '3.901,63 €']),
         dict(name='de_k5', url=P, box='lax', inputs={'laxP': 250, 'laxR': 6.9, 'laxY': 4}, expect=['10.460,30', '12.000,00', '1.539,70'])]
FY = 0.6
SCENES = [
 dict(type='title', clip=0, at=None, title='Ratenkredit: 3, 5 oder 7 Jahre?', sub='10.000 € · alle Zahlen aus einem echten Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='In diesem Video', items=['3, 5 und 7 Jahre im Vergleich', 'Die Zinsfalle bei langen Krediten', 'Kredit nach Wunschrate']),
 dict(type='chapter', clip=0, at='Unser Beispiel', num=1, kicker='DAS BEISPIEL', title='10.000 € zu 6,9 %', label='1 · Das Beispiel'),
 dict(type='shot', clip=0, at='Bei drei Jahren Laufzeit', img='de_k1', cap='3 Jahre: 308,31 € im Monat · 1.099,30 € Zinsen', url=URL, fy=FY),
 dict(type='shot', clip=0, at='Bei fünf Jahren', img='de_k2', cap='5 Jahre: 197,54 € im Monat · 1.852,43 € Zinsen', url=URL, fy=FY),
 dict(type='shot', clip=0, at='Und bei sieben Jahren', img='de_k3', cap='7 Jahre: 150,44 € im Monat · 2.636,83 € Zinsen', url=URL, fy=FY),
 dict(type='compare', clip=0, at='Mehr als doppelt', a=dict(label='3 Jahre · Zinsen', value=1099.30, fmt=EU2, color='acc'), b=dict(label='7 Jahre · Zinsen', value=2636.83, fmt=EU2, color='red', sub='Mehr als doppelt so viel')),
 dict(type='chapter', clip=1, at='Warum?', num=2, kicker='WARUM', title='Zinsen auf die Restschuld', label='2 · Warum'),
 dict(type='chapter', clip=1, at='Und jetzt kommt die zweite Falle', num=3, kicker='DIE ZINSFALLE', title='Längere Laufzeit, höherer Zins', label='3 · Die Zinsfalle'),
 dict(type='shot', clip=1, at='Wenn der Sieben-Jahres-Kredit', img='de_k4', cap='7 Jahre zu 9,9 %: 165,50 € im Monat · 3.901,63 € Zinsen', url=URL, fy=FY),
 dict(type='counter', clip=1, at='Fast viertausend Euro', label='Zinsen · 9,9 % über 7 Jahre', value=3902, color='red', sub='Über 2.800 € mehr als bei 3 Jahren'),
 dict(type='statement', clip=1, at='Die kleine Rate', text='Die kleinste Rate ist oft das teuerste Angebot', hl=-1, sub='Immer die Gesamtzinsen vergleichen'),
 dict(type='chapter', clip=2, at='Besser ist es', num=4, kicker='DIE LÖSUNG', title='Von der Wunschrate ausgehen', label='4 · Wunschrate'),
 dict(type='shot', clip=2, at='Sagen wir', img='de_k5', cap='250 € Rate · 6,9 % · 4 Jahre: maximal 10.460,30 € Kredit', url=URL, fy=FY),
 dict(type='list', clip=2, at='Drei Tipps', title='3 Tipps', items=[
   dict(text='Kürzeste Laufzeit mit sicherer Rate', at='Erstens'), dict(text='Effektiven Jahreszins vergleichen', at='Zweitens'),
   dict(text='Kostenlose Sondertilgungen nutzen', at='Drittens')]),
 dict(type='list', clip=2, at='Zusammenfassung.', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='3 Jahre: 1.099 € Zinsen', at='Zehntausend Euro über drei'), dict(text='7 Jahre: 2.637 €', at='Über sieben Jahre'),
   dict(text='7 Jahre zu 9,9 %: über 3.900 €', at='Mit höherem Zins')]),
 dict(type='cta', clip=2, at='Rechne dein Angebot', label='Jetzt du', head='Rechne deinen Kredit in Sekunden nach', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='10.000 € KREDIT', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='7 JAHRE?', size=96, color=(244, 114, 182), y=170, font='en'),
                    dict(t='2.637 €', size=190, color=(250, 204, 21), y=270, font='num')],
             badge=dict(t='ZINSEN · BEI 3 JAHREN NUR 1.099 €', fill=(244, 114, 182), color=(40, 6, 26), size=44))
META = dict(at='2026-12-31 22:30', chap_first='Einleitung',
 title='Ratenkredit 10.000 €: 3, 5 oder 7 Jahre? So viel Zinsen zahlst du wirklich (mit Rechner)',
 desc="""10.000 € Kredit – wie viel kostet die Laufzeit wirklich? Alle Zahlen aus einem kostenlosen Kreditrechner (Zinssätze als Beispiel):

💶 3 Jahre zu 6,9 %: 308,31 € im Monat · 1.099,30 € Zinsen
💶 5 Jahre: 197,54 € im Monat · 1.852,43 € Zinsen
⚠️ 7 Jahre: 150,44 € im Monat · 2.636,83 € Zinsen (mehr als doppelt so viel)
🔺 7 Jahre zu 9,9 %: 165,50 € im Monat · 3.901,63 € Zinsen
✅ Wunschrate 250 € bei 6,9 % und 4 Jahren: maximal 10.460,30 € Kredit, 1.539,70 € Zinsen

🧮 Kostenloser Kreditrechner (ohne Anmeldung):
https://calcrely.com/de/loan-calculator.html

⏱️ Kapitel:
{CH}

Beispielrechnung; echte Angebote hängen von Bank, Bonität und Gebühren ab. Keine Finanzberatung.

Welche Laufzeit hat dein Kredit? 👇

#ratenkredit #kredit #finanzen #geld #calcrely""",
 tags=['Ratenkredit', 'Kredit 10000 Euro', 'Kreditlaufzeit', 'Kredit Zinsen', 'Kreditrechner', 'Ratenkredit Vergleich', 'Sondertilgung', 'Finanzen', 'Geld sparen', 'calcrely'],
 link='https://calcrely.com/de/loan-calculator.html', hashtags=['#ratenkredit', '#kredit', '#finanzen', '#geld', '#calcrely'])
