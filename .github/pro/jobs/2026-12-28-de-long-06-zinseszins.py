# 2026-12-28-de-long-06-zinseszins: written + fact-checked 28 Dec 2026 (numbers verified on the live calculators)
CLIPS = [
 "Zweihundert Euro im Monat. Mehr brauchst du nicht, um über eine halbe Million Euro aufzubauen. Wenn du früh genug anfängst. In diesem Video rechnen wir nach, was der Zinseszins aus einem kleinen Sparplan macht, warum zehn Jahre Warten dich fast dreihunderttausend Euro kosten können, und worauf du achten musst. Alle Zahlen kommen aus einem kostenlosen Zinseszins-Rechner, du kannst also alles selbst nachprüfen. Unser Beispiel: Du sparst zweihundert Euro im Monat, zum Beispiel in einem breit gestreuten ETF-Sparplan, und rechnest mit sieben Prozent Rendite pro Jahr. Das ist eine Annahme, keine Garantie. Fängst du mit fünfundzwanzig an und sparst vierzig Jahre lang, bis fünfundsechzig, dann hast du am Ende fünfhundertachtundzwanzigtausend Euro. Eingezahlt hast du selbst aber nur sechsundneunzigtausend Euro. Der Rest, vierhundertzweiunddreißigtausend Euro, sind Zinsen und Zinseszinsen. Mehr als vier Fünftel deines Vermögens hat das Geld für dich verdient.",
 "Und jetzt der Unterschied. Fängst du erst mit fünfunddreißig an, also zehn Jahre später, und sparst dreißig Jahre lang dieselben zweihundert Euro, dann kommst du auf zweihundertfünfundvierzigtausend Euro. Du hast nur vierundzwanzigtausend Euro weniger eingezahlt, aber am Ende fehlen dir zweihundertzweiundachtzigtausend Euro. Mehr als die Hälfte. Das ist der Preis fürs Warten. Und wenn du die Lücke mit mehr Geld schließen willst? Mit dreihundert Euro im Monat ab fünfunddreißig kommst du auf dreihundertachtundsechzigtausend Euro. Du zahlst also mehr ein als der Frühstarter, nämlich hundertachttausend Euro, und hast trotzdem rund hundertsechzigtausend Euro weniger. Und mit nur zwanzig Jahren, also ab fünfundvierzig, werden aus zweihundert Euro im Monat knapp hundertfünftausend Euro. Warum ist das so? Beim Zinseszins bekommst du Zinsen auf deine Zinsen. Am Anfang wächst das kaum sichtbar. Aber am Ende kommt jedes Jahr mehr dazu, als du in zehn Jahren eingezahlt hast. Die letzten Jahre sind die stärksten, und genau die verschenkst du, wenn du später anfängst.",
 "Was heißt das für dich? Erstens: Fang früh an, auch mit kleinen Beträgen. Fünfzig oder hundert Euro sind besser als nichts, und du kannst später erhöhen. Zweitens: Bleib dabei. Der Zinseszins braucht Zeit, und wer in Krisen verkauft, unterbricht ihn. Drittens: Achte auf die Kosten. Hohe Gebühren fressen jedes Jahr einen Teil deiner Rendite, und über Jahrzehnte macht das viel aus. Und viertens: Sieben Prozent sind eine Annahme. Die echte Rendite schwankt, es gibt keine Garantie, und auf Gewinne fallen Steuern an. Rechne deshalb auch mit fünf oder sechs Prozent. Die Zusammenfassung: Zweihundert Euro im Monat bei sieben Prozent werden in vierzig Jahren zu rund fünfhundertachtundzwanzigtausend Euro. Wer zehn Jahre wartet, landet bei zweihundertfünfundvierzigtausend. Und selbst mit dreihundert Euro holt er den Vorsprung nicht ein. Rechne deinen eigenen Sparplan nach, mit dem kostenlosen Zinseszins-Rechner auf calcrely punkt com. Schreib in die Kommentare: Wann hast du mit dem Sparen angefangen? Und wenn dir das Video geholfen hat, abonniere den Kanal. Das ist keine Anlageberatung."
]
LANG = 'de'; VOICE = 'de-DE-SeraphinaMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(96, 165, 250), acc2=(250, 204, 21), bg1=(10, 12, 28), bg2=(24, 30, 60), on_acc=(6, 12, 30))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/compound-interest-calculator'
P = 'de/compound-interest-calculator.html'
def S(n, yrs, c, exp): return dict(name=n, url=P, box='ci', inputs={'ciPrincipal': 0, 'ciRate': 7, 'ciYears': yrs, 'ciContrib': c}, expect=exp)
SHOTS = [S('de_c1', 40, 200, ['528.024,96 €', '96.000,00 €', '432.024,96 €']), S('de_c2', 30, 200, ['245.417,50 €']),
         S('de_c3', 30, 300, ['368.126,25 €']), S('de_c4', 20, 200, ['104.793,08 €'])]
r = 0.07 / 12; X = list(range(0, 41)); Y = [200 * ((1 + r) ** (12 * y) - 1) / r * (1 + r) for y in X]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='Mit 200 € im Monat zur halben Million?', sub='Zinseszins nachgerechnet · alle Zahlen aus einem echten Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='Darum geht es', items=['Was aus 200 € im Monat wird', 'Was 10 Jahre Warten kosten', 'Warum mehr Geld den Rückstand nicht aufholt', '4 Regeln für deinen Sparplan']),
 dict(type='chapter', clip=0, at='Unser Beispiel', num=1, kicker='DAS BEISPIEL', title='200 € im Monat · 7 % pro Jahr', label='1 · Das Beispiel'),
 dict(type='statement', clip=0, at='Das ist eine Annahme', text='7 % Rendite sind eine Annahme, keine Garantie.', hl=-1),
 dict(type='shot', clip=0, at='Fängst du mit fünfundzwanzig', img='de_c1', cap='40 Jahre: 528.024,96 €', url=URL, fy=FY),
 dict(type='compare', clip=0, at='Eingezahlt hast du', a=dict(label='Selbst eingezahlt', value=96000, color='muted'), b=dict(label='Endwert nach 40 Jahren', value=528025, color='acc', sub='davon 432.025 € Zinsen')),
 dict(type='counter', clip=0, at='Mehr als vier Fünftel', label='Zinsen und Zinseszinsen', value=432025, color='acc2', sub='Über 80 % deines Vermögens'),
 dict(type='chapter', clip=1, at='Und jetzt der Unterschied', num=2, kicker='DER PREIS FÜRS WARTEN', title='10 Jahre später anfangen', label='2 · Später anfangen'),
 dict(type='shot', clip=1, at='Fängst du erst mit fünfunddreißig', img='de_c2', cap='30 Jahre: 245.417,50 €', url=URL, fy=FY),
 dict(type='compare', clip=1, at='aber am Ende fehlen', a=dict(label='Start mit 25', value=528025, color='acc'), b=dict(label='Start mit 35', value=245418, color='red', sub='Es fehlen 282.607 €')),
 dict(type='shot', clip=1, at='Mit dreihundert Euro', img='de_c3', cap='300 € · 30 Jahre: 368.126,25 €', url=URL, fy=FY),
 dict(type='compare', clip=1, at='und hast trotzdem', a=dict(label='200 € ab 25 · eingezahlt 96.000 €', value=528025, color='acc'), b=dict(label='300 € ab 35 · eingezahlt 108.000 €', value=368126, color='red', sub='Rund 160.000 € weniger')),
 dict(type='shot', clip=1, at='Und mit nur zwanzig Jahren', img='de_c4', cap='20 Jahre: 104.793,08 €', url=URL, fy=FY),
 dict(type='curve', clip=1, at='Warum ist das so', x=X, y=Y, ymax=560000, xt=[0, 10, 20, 30, 40], xfmt=lambda v: f'Jahr {v}', yfmt=lambda v: EU(round(v / 1000)) .replace(' €', 'k €'), draw=8,
      marks=[(20, '104.793 €'), (30, '245.418 €'), (40, '528.025 €')], title='200 € im Monat bei 7 %'),
 dict(type='statement', clip=1, at='Die letzten Jahre sind', text='Die letzten Jahre sind die stärksten.', hl=-1, sub='Genau die verschenkst du, wenn du später anfängst'),
 dict(type='chapter', clip=2, at='Was heißt das für dich', num=3, kicker='DEINE REGELN', title='4 Regeln', label='3 · 4 Regeln'),
 dict(type='list', clip=2, at='Erstens', title='4 Regeln für deinen Sparplan', items=[
   dict(text='Früh anfangen, auch mit kleinen Beträgen', at='Erstens'), dict(text='Dranbleiben, nicht in Krisen verkaufen', at='Zweitens'),
   dict(text='Auf die Kosten achten', at='Drittens'), dict(text='7 % sind keine Garantie · Steuern fallen an', at='Und viertens')]),
 dict(type='list', clip=2, at='Die Zusammenfassung', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='Ab 25, 40 Jahre: rund 528.000 €', at='Die Zusammenfassung'), dict(text='Ab 35, 30 Jahre: rund 245.000 €', at='Wer zehn Jahre wartet'),
   dict(text='Selbst 300 € holen das nicht auf', at='Und selbst mit dreihundert')]),
 dict(type='cta', clip=2, at='Rechne deinen eigenen', label='Jetzt du', head='Rechne deinen Sparplan nach', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='DAUMEN HOCH', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='200 € IM MONAT', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='WERDEN', size=80, color=(96, 165, 250), y=175, font='en'),
                    dict(t='528.025 €', size=176, color=(250, 204, 21), y=275, font='num')],
             badge=dict(t='10 Jahre warten: nur 245.418 €', fill=(255, 255, 255), color=(10, 12, 28), size=44))
META = dict(at='2026-12-28 22:30', chap_first='Intro',
 title='200 € im Monat: Warum 10 Jahre Warten dich 282.000 € kosten (Zinseszins nachgerechnet)',
 desc="""200 € im Monat bei 7 % Rendite: Was wird daraus, und was kostet es, wenn du später anfängst? Komplett nachgerechnet mit einem kostenlosen Rechner:

📈 Ab 25, 40 Jahre: 528.024,96 € (eingezahlt nur 96.000 €)
💰 Davon Zinsen und Zinseszinsen: 432.024,96 €
⏳ Ab 35, 30 Jahre: 245.417,50 €, also 282.607 € weniger
⚠️ 300 € ab 35: 368.126,25 €, trotz mehr Einzahlungen rund 160.000 € weniger
📉 Ab 45, 20 Jahre: 104.793,08 €

🧮 Kostenloser Zinseszins-Rechner (ohne Anmeldung):
https://calcrely.com/de/compound-interest-calculator.html

⏱️ Kapitel:
{CH}

7 % sind eine Annahme, keine Garantie. Renditen schwanken, Kosten und Steuern sind nicht berücksichtigt. Keine Anlageberatung.

Wann hast du mit dem Sparen angefangen? 👇

#zinseszins #sparplan #etf #finanzen #calcrely""",
 tags=['zinseszins', 'sparplan', 'etf sparplan', '200 euro sparplan', 'früh anfangen zu sparen', 'zinseszinseffekt', 'vermögensaufbau', 'finanzen', 'altersvorsorge', 'zinseszins rechner', 'calcrely'],
 link='https://calcrely.com/de/compound-interest-calculator.html', hashtags=['#zinseszins', '#sparplan', '#etf', '#finanzen', '#calcrely'])
