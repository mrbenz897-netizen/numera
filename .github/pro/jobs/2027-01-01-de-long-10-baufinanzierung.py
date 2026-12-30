# 2027-01-01-de-long-10-baufinanzierung: written + fact-checked 30 Dec 2026 (numbers read on the live German mortgage calculator; Grundsteuer/Versicherung 0, gleicher Zins über die Laufzeit).
CLIPS = [
 "Vierhunderttausend Euro für eine Immobilie, und am Ende zahlst du über zweihundertvierzigtausend Euro Zinsen. In diesem Video rechnen wir eine Baufinanzierung durch: fünfundzwanzig oder fünfunddreißig Jahre, zehn oder zwanzig Prozent Eigenkapital, und was ein Prozent mehr Zins wirklich kostet. Alle Zahlen kommen aus einem kostenlosen Baufinanzierungsrechner. Unser Beispiel: Kaufpreis vierhunderttausend Euro, zwanzig Prozent Eigenkapital, also achtzigtausend. Der Darlehensbetrag ist dreihundertzwanzigtausend Euro, zu drei Komma sechs Prozent. Der Zinssatz ist ein Beispiel, und wir rechnen vereinfacht mit dem gleichen Zins über die ganze Laufzeit. Bei fünfundzwanzig Jahren zahlst du tausendsechshundertneunzehn Euro im Monat, und insgesamt hundertfünfundsechzigtausendsiebenhundertdreiundsechzig Euro Zinsen. Bei fünfunddreißig Jahren sinkt die Rate auf tausenddreihunderteinundvierzig Euro. Aber die Zinsen steigen auf zweihundertdreiundvierzigtausendzweihundertachtundsiebzig Euro.",
 "Zweihundertachtundsiebzig Euro weniger im Monat, aber siebenundsiebzigtausendfünfhundertfünfzehn Euro mehr Zinsen. Warum? Zinsen werden auf die Restschuld berechnet, und bei langer Laufzeit sinkt sie in den ersten Jahren kaum. Zweiter Punkt: das Eigenkapital. Mit nur zehn Prozent Eigenkapital leihst du dreihundertsechzigtausend Euro. Banken verlangen dafür oft einen höheren Zins, im Beispiel drei Komma neun Prozent. Die Rate steigt auf tausendachthundertachtzig Euro, und die Zinsen auf zweihundertviertausendhundertsiebzehn Euro. Das sind über achtunddreißigtausend Euro mehr als mit zwanzig Prozent Eigenkapital.",
 "Dritter Punkt: der Zinssatz. Ein Prozent mehr klingt nach wenig. Mit vier Komma sechs statt drei Komma sechs Prozent steigt die Rate auf tausendsiebenhundertsiebenundneunzig Euro. Die Zinsen steigen auf zweihundertneunzehntausenddreiundsechzig Euro. Das sind über dreiundfünfzigtausend Euro mehr, nur durch ein Prozent. Drei Tipps. Erstens: Vergleiche mehrere Angebote, schon wenige Zehntel Prozent sparen Tausende. Zweitens: Bring möglichst zwanzig Prozent Eigenkapital mit. Drittens: Achte auf Sondertilgungen und plane die Anschlussfinanzierung nach der Zinsbindung. Zusammenfassung. Fünfundzwanzig Jahre zu drei Komma sechs Prozent: rund hundertsechsundsechzigtausend Euro Zinsen. Fünfunddreißig Jahre: über zweihundertvierzigtausend. Ein Prozent mehr Zins: über dreiundfünfzigtausend Euro mehr. Rechne deine Finanzierung kostenlos nach auf calcrely Punkt com. Wenn dir das Video geholfen hat, abonniere den Kanal, und schreib in die Kommentare: Wie viel Eigenkapital hast du?"
]
LANG = 'de'; VOICE = 'de-DE-FlorianMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(96, 165, 250), acc2=(250, 204, 21), bg1=(8, 12, 26), bg2=(18, 28, 56), on_acc=(6, 14, 36))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/mortgage-calculator'
P = 'de/mortgage-calculator.html'
def B(n, down, rate, yrs, exp): return dict(name=n, url=P, box='hm', inputs={'hmPrice': 400000, 'hmDown': down, 'hmRate': rate, 'hmYears': yrs, 'hmTax': 0, 'hmIns': 0, 'hmPmi': 0, 'hmHoa': 0}, expect=exp)
SHOTS = [B('de_b1', 20, 3.6, 25, ['1.619,21 €', '320.000,00 €', '165.762,60 €']), B('de_b2', 20, 3.6, 35, ['1.341,14 €', '243.277,62 €']),
         B('de_b3', 10, 3.9, 25, ['1.880,39 €', '360.000,00 €', '204.117,45 €']), B('de_b4', 20, 4.6, 25, ['1.796,88 €', '219.062,77 €'])]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='Baufinanzierung 400.000 €: Was dich Laufzeit, Eigenkapital und Zins kosten', sub='Alle Zahlen aus einem echten Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='In diesem Video', items=['25 oder 35 Jahre', '10 oder 20 % Eigenkapital', '1 % mehr Zins']),
 dict(type='chapter', clip=0, at='Unser Beispiel', num=1, kicker='DAS BEISPIEL', title='320.000 € Darlehen zu 3,6 %', label='1 · Laufzeit'),
 dict(type='shot', clip=0, at='Bei fünfundzwanzig Jahren', img='de_b1', cap='25 Jahre: 1.619,21 € im Monat · 165.762,60 € Zinsen', url=URL, fy=FY),
 dict(type='shot', clip=0, at='Bei fünfunddreißig Jahren', img='de_b2', cap='35 Jahre: 1.341,14 € im Monat · 243.277,62 € Zinsen', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Zweihundertachtundsiebzig Euro weniger', a=dict(label='25 Jahre · Zinsen', value=165763, color='acc'), b=dict(label='35 Jahre · Zinsen', value=243278, color='red', sub='77.515 € mehr Zinsen')),
 dict(type='statement', clip=1, at='Warum?', text='Bei langer Laufzeit sinkt die Restschuld anfangs kaum', hl=-1, sub='Zinsen auf die Restschuld'),
 dict(type='chapter', clip=1, at='Zweiter Punkt', num=2, kicker='EIGENKAPITAL', title='10 % statt 20 % Eigenkapital', label='2 · Eigenkapital'),
 dict(type='shot', clip=1, at='Die Rate steigt', img='de_b3', cap='10 % EK, 3,9 %: 1.880,39 € im Monat · 204.117,45 € Zinsen', url=URL, fy=FY),
 dict(type='counter', clip=1, at='Das sind über achtunddreißig', label='Mehr Zinsen mit nur 10 % Eigenkapital', value=38355, color='red', sub='im Beispiel mit 3,9 % statt 3,6 %'),
 dict(type='chapter', clip=2, at='Dritter Punkt', num=3, kicker='DER ZINS', title='4,6 % statt 3,6 %', label='3 · 1 % mehr Zins'),
 dict(type='shot', clip=2, at='Mit vier Komma sechs', img='de_b4', cap='4,6 %: 1.796,88 € im Monat · 219.062,77 € Zinsen', url=URL, fy=FY),
 dict(type='counter', clip=2, at='Das sind über dreiundfünfzig', label='Mehr Zinsen durch 1 % mehr', value=53300, color='red', sub='bei 320.000 € über 25 Jahre'),
 dict(type='list', clip=2, at='Drei Tipps', title='3 Tipps', items=[
   dict(text='Mehrere Angebote vergleichen', at='Erstens'), dict(text='Möglichst 20 % Eigenkapital', at='Zweitens'),
   dict(text='Sondertilgung & Anschlussfinanzierung planen', at='Drittens')]),
 dict(type='list', clip=2, at='Zusammenfassung.', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='25 Jahre: rund 166.000 € Zinsen', at='Fünfundzwanzig Jahre zu'), dict(text='35 Jahre: über 240.000 €', at='Fünfunddreißig Jahre: über'),
   dict(text='1 % mehr Zins: über 53.000 € mehr', at='Ein Prozent mehr Zins:')]),
 dict(type='cta', clip=2, at='Rechne deine Finanzierung', label='Jetzt du', head='Rechne deine Baufinanzierung nach', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='400.000 € HAUS', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='35 JAHRE?', size=96, color=(96, 165, 250), y=170, font='en'),
                    dict(t='243.278 €', size=170, color=(250, 204, 21), y=270, font='num')],
             badge=dict(t='ZINSEN · BEI 25 JAHREN 165.763 €', fill=(96, 165, 250), color=(6, 14, 36), size=44))
META = dict(at='2027-01-01 22:30', chap_first='Einleitung',
 title='Baufinanzierung 400.000 €: 25 oder 35 Jahre? So viel kosten Laufzeit, Eigenkapital und 1 % Zins',
 desc="""Kaufpreis 400.000 €, 320.000 € Darlehen. Alle Zahlen aus einem kostenlosen Baufinanzierungsrechner (Zinssätze als Beispiel, vereinfacht mit gleichem Zins über die Laufzeit):

🏠 25 Jahre zu 3,6 %: 1.619,21 € im Monat · 165.762,60 € Zinsen
⚠️ 35 Jahre zu 3,6 %: 1.341,14 € im Monat · 243.277,62 € Zinsen (77.515,02 € mehr)
💶 Nur 10 % Eigenkapital (360.000 € zu 3,9 %): 1.880,39 € · 204.117,45 € Zinsen
🔺 1 % mehr Zins (4,6 %): 1.796,88 € · 219.062,77 € Zinsen (53.300,17 € mehr)

🧮 Kostenloser Baufinanzierungsrechner (ohne Anmeldung):
https://calcrely.com/de/mortgage-calculator.html

⏱️ Kapitel:
{CH}

Beispielrechnung; echte Konditionen hängen von Bank, Zinsbindung, Bonität und Nebenkosten ab. Keine Finanzberatung.

Wie viel Eigenkapital hast du? 👇

#baufinanzierung #immobilien #eigenheim #finanzen #calcrely""",
 tags=['Baufinanzierung', 'Baufinanzierung Rechner', 'Immobilienkredit', 'Eigenkapital', 'Laufzeit Baufinanzierung', 'Bauzinsen', 'Annuitätendarlehen', 'Anschlussfinanzierung', 'Immobilie kaufen', 'calcrely'],
 link='https://calcrely.com/de/mortgage-calculator.html', hashtags=['#baufinanzierung', '#immobilien', '#eigenheim', '#finanzen', '#calcrely'])
