# 2027-01-03-de-long-12-sparplan100: written + fact-checked 31 Dec 2026 (numbers read on the live German compound interest calculator; 6% is an assumption).
CLIPS = [
 "Hundert Euro im Monat. Nach dreißig Jahren hast du sechsunddreißigtausend Euro eingezahlt, aber auf dem Konto könnten über hunderttausend Euro liegen. In diesem Video rechnen wir einen Sparplan mit hundert Euro über zehn, zwanzig und dreißig Jahre durch, und schauen, ab wann die Zinsen mehr bringen als deine eigenen Einzahlungen. Alle Zahlen kommen aus einem echten, kostenlosen Rechner. Das Beispiel: Start bei null, hundert Euro im Monat, und sechs Prozent Rendite pro Jahr. Das ist eine Annahme, keine Garantie. Nach zehn Jahren: zwölftausend Euro eingezahlt, und rund sechzehntausendvierhundertsiebzig Euro auf dem Konto. Davon knapp viertausendfünfhundert Euro Zinsen.",
 "Nach zwanzig Jahren: vierundzwanzigtausend eingezahlt, und rund sechsundvierzigtausendvierhundertfünfunddreißig Euro. Die Zinsen liegen jetzt bei zweiundzwanzigtausendvierhundert, also fast so viel wie deine Einzahlungen. Und nach dreißig Jahren: sechsunddreißigtausend eingezahlt, und rund hunderttausendneunhundertvierundfünfzig Euro. Davon sind fast fünfundsechzigtausend Euro Zinsen, deutlich mehr als dein eigenes Geld. Das ist der Zinseszinseffekt: Deine Zinsen bringen selbst wieder Zinsen.",
 "Was heißt das für dich? Erstens: Früh anfangen ist wichtiger als viel einzahlen. Zweitens: Kosten im Blick behalten, denn jede Gebühr frisst Rendite. Drittens: Durchhalten, auch wenn die Kurse mal fallen. Kurz zusammengefasst. Zehn Jahre: rund sechzehntausendfünfhundert Euro. Zwanzig Jahre: rund sechsundvierzigtausend. Dreißig Jahre: über hunderttausend Euro. Rechne deinen Sparplan kostenlos auf calcrely punkt com nach. Wenn dir das geholfen hat, abonnier den Kanal, und schreib in die Kommentare: Wie viel sparst du im Monat?"
]
LANG = 'de'; VOICE = 'de-DE-SeraphinaMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(52, 211, 153), acc2=(96, 165, 250), bg1=(6, 22, 16), bg2=(14, 44, 34), on_acc=(4, 28, 18))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/compound-interest-calculator'
P = 'de/compound-interest-calculator.html'
def C(n, yrs, exp): return dict(name=n, url=P, box='ci', inputs={'ciPrincipal': 0, 'ciRate': 6, 'ciYears': yrs, 'ciContrib': 100}, expect=exp)
SHOTS = [C('de_c1', 10, ['16.469,87 €', '12.000,00 €', '4.469,87 €']), C('de_c2', 20, ['46.435,11 €', '24.000,00 €', '22.435,11 €']),
         C('de_c3', 30, ['100.953,76 €', '36.000,00 €', '64.953,76 €'])]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='100 € im Monat: Was wird daraus?', sub='Sparplan über 10, 20 und 30 Jahre · echter Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='In diesem Video', items=['10, 20 und 30 Jahre', 'Wann Zinsen mehr bringen als du', '3 Regeln für deinen Sparplan']),
 dict(type='chapter', clip=0, at='Das Beispiel', num=1, kicker='Das Beispiel', title='100 € im Monat · 6 % pro Jahr (Annahme)', label='Das Beispiel'),
 dict(type='shot', clip=0, at='Nach zehn Jahren', img='de_c1', cap='10 Jahre: 12.000 € eingezahlt → 16.470 €', url=URL, fy=FY),
 dict(type='shot', clip=1, at='Nach zwanzig Jahren', img='de_c2', cap='20 Jahre: 24.000 € eingezahlt → 46.435 €', url=URL, fy=FY),
 dict(type='shot', clip=1, at='Und nach dreißig Jahren', img='de_c3', cap='30 Jahre: 36.000 € eingezahlt → 100.954 €', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Davon sind fast', a=dict(label='Deine Einzahlungen · 30 Jahre', value=36000, color='acc2'), b=dict(label='Zinsen · 30 Jahre', value=64954, color='acc', sub='fast doppelt so viel')),
 dict(type='statement', clip=1, at='Das ist der Zinseszinseffekt', text='Deine Zinsen bringen selbst wieder Zinsen', hl=-1, sub='der Zinseszinseffekt'),
 dict(type='chapter', clip=2, at='Was heißt das', num=2, kicker='Für dich', title='3 Regeln für deinen Sparplan', label='3 Regeln'),
 dict(type='list', clip=2, at='Erstens', title='3 Regeln', items=[
   dict(text='Früh anfangen', at='Erstens'), dict(text='Kosten im Blick behalten', at='Zweitens'), dict(text='Durchhalten', at='Drittens')]),
 dict(type='list', clip=2, at='Kurz zusammengefasst', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='10 Jahre: rund 16.500 €', at='Zehn Jahre: rund'), dict(text='20 Jahre: rund 46.000 €', at='Zwanzig Jahre: rund'),
   dict(text='30 Jahre: über 100.000 €', at='Dreißig Jahre: über')]),
 dict(type='cta', clip=2, at='Rechne deinen Sparplan', label='Jetzt du', head='Rechne deinen Sparplan nach', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='100 € IM MONAT', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='30 JAHRE', size=96, color=(52, 211, 153), y=170, font='en'),
                    dict(t='100.954 €', size=170, color=(96, 165, 250), y=270, font='num')],
             badge=dict(t='SPARPLAN · NACHGERECHNET', fill=(52, 211, 153), color=(4, 28, 18), size=44))
META = dict(at='2027-01-03 22:30', chap_first='Einleitung',
 title='100 € im Monat sparen: So viel wird nach 10, 20 und 30 Jahren daraus (Sparplan nachgerechnet)',
 desc="""Start bei null, 100 € im Monat, 6 % Rendite pro Jahr (Annahme, keine Garantie). Alle Zahlen aus einem kostenlosen Rechner:

📈 10 Jahre: 12.000 € eingezahlt → 16.469,87 € (4.469,87 € Zinsen)
📈 20 Jahre: 24.000 € eingezahlt → 46.435,11 € (22.435,11 € Zinsen)
🚀 30 Jahre: 36.000 € eingezahlt → 100.953,76 € (64.953,76 € Zinsen)

🧮 Kostenloser Zinseszinsrechner (ohne Anmeldung):
https://calcrely.com/de/compound-interest-calculator.html

⏱️ Kapitel:
{CH}

Beispielrechnung ohne Steuern und Kosten; Renditen sind nicht garantiert, Anlagen können an Wert verlieren. Keine Anlageberatung.

Wie viel sparst du im Monat? 👇

#sparplan #zinseszins #sparen #finanzen #calcrely""",
 tags=['Sparplan', '100 Euro Sparplan', 'Zinseszins', 'Zinseszinsrechner', 'sparen', 'Geld anlegen', 'Vermögensaufbau', 'Altersvorsorge', 'Finanzen', 'calcrely'],
 link='https://calcrely.com/de/compound-interest-calculator.html', hashtags=['#sparplan', '#zinseszins', '#sparen', '#finanzen', '#calcrely'])
