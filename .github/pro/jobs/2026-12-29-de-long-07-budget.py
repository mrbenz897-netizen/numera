# 2026-12-29-de-long-07-budget: written + fact-checked 29 Dec 2026 (numbers verified on the live calculator)
CLIPS = [
 "Neues Jahr, neuer Vorsatz: endlich mehr sparen. Aber wie viel ist eigentlich realistisch? Die bekannteste Antwort ist die fünfzig dreißig zwanzig Regel. In diesem Video rechne ich sie mit echten Zahlen durch, zeige dir, wo das Geld wirklich versickert, und den Fehler, der fast jedes Budget sprengt. Alle Zahlen kommen aus einem kostenlosen Budgetrechner, du kannst sie also selbst nachprüfen. Die Regel ist einfach. Fünfzig Prozent deines Nettoeinkommens für Notwendiges: Miete, Essen, Versicherungen, Rechnungen. Dreißig Prozent für Wünsche: Freizeit, Restaurant, Hobbys. Und zwanzig Prozent zum Sparen und zum Schulden abbauen. Unser Beispiel: zweitausendachthundert Euro netto im Monat. Dann sind das eintausendvierhundert Euro für Notwendiges, achthundertvierzig Euro für Wünsche und fünfhundertsechzig Euro zum Sparen. Aufs Jahr gerechnet sind das sechstausendsiebenhundertzwanzig Euro.",
 "Klingt gut. Aber so sieht die Realität oft aus. Miete und Fixkosten liegen bei eintausendsechshundertfünfzig Euro, also zweihundertfünfzig Euro über Plan. Für Wünsche gehen neunhundert Euro drauf, sechzig Euro zu viel. Und am Ende bleiben nur zweihundertfünfzig Euro zum Sparen, dreihundertzehn Euro weniger als geplant. Aufs Jahr sind das dreitausend Euro statt sechstausendsiebenhundertzwanzig. Und dann kommt der zweite Fehler, der fast jedes Budget sprengt: Kosten, die nur einmal im Jahr kommen. Die Autoversicherung, die Inspektion, Geschenke, Urlaub, Jahresabos. Nehmen wir an, Versicherungen kosten eintausendeinhundert Euro im Jahr, das Auto vierhundertfünfzig, Geschenke und Urlaub dreihundertfünfzig, Abos einhundertfünfzig und Sonstiges noch einmal einhundertfünfzig. Zusammen zweitausendzweihundert Euro. Das heißt, du musst jeden Monat einhundertdreiundachtzig Euro und dreiunddreißig Cent zurücklegen, oder zweiundvierzig Euro einunddreißig pro Woche. Das sind sechs Komma fünf fünf Prozent deines Nettoeinkommens.",
 "Was hilft wirklich? Drei Schritte. Erstens: Richte einen Dauerauftrag auf ein Sparkonto ein, der direkt nach dem Gehaltseingang läuft. Was du nicht siehst, gibst du nicht aus. Zweitens: Ein eigenes Konto nur für die Jahreskosten, mit den einhundertdreiundachtzig Euro jeden Monat. So wird aus einer Jahresrechnung kein Dispo. Drittens: Passe die Prozente an dein Leben an. In teuren Städten kann sechzig zwanzig zwanzig realistischer sein. Wichtig ist nur, dass das Sparen zuerst kommt. Die Zusammenfassung. Bei zweitausendachthundert Euro netto: eintausendvierhundert für Notwendiges, achthundertvierzig für Wünsche, fünfhundertsechzig zum Sparen. Jahreskosten von zweitausendzweihundert Euro heißen einhundertdreiundachtzig Euro Rücklage pro Monat. Rechne dein eigenes Budget mit dem kostenlosen Budgetrechner auf calcrely punkt com. Wenn dir das Video geholfen hat, abonniere den Kanal, und schreib mir in die Kommentare: Wie viel Prozent sparst du?"
]
LANG = 'de'; VOICE = 'de-DE-FlorianMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(251, 146, 60), acc2=(96, 165, 250), bg1=(24, 12, 6), bg2=(48, 26, 14), on_acc=(36, 16, 4))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/budget-calculator'
P = 'de/budget-calculator.html'
G = dict(bgtIncome=2800, bgtNeedsPct=50, bgtWantsPct=30, bgtSavePct=20)
SHOTS = [dict(name='de_b1', url=P, box='bgt', inputs=G, expect=['1.400', '840', '560', '6.720']),
         dict(name='de_b2', url=P, box='bgt', inputs=dict(G, bgtNeeds='1650', bgtWants='900', bgtSave='250'), expect=['250 über Plan', '60 über Plan', '310 unter Plan']),
         dict(name='de_b3', url=P, box='bsk', inputs=dict(bskA=1100, bskB=450, bskC=350, bskD=150, bskE=150, bskI=2800), expect=['183,33', '42,31', '2.200,00', '6,55 %'])]
FY = 0.58
SCENES = [
 dict(type='title', clip=0, at=None, title='Die 50/30/20-Regel: Wie viel solltest du wirklich sparen?', sub='2.800 € netto · alle Zahlen aus einem echten Rechner'),
 dict(type='list', clip=0, at='In diesem Video', title='In diesem Video', items=['Die 50/30/20-Regel', 'Wo das Geld versickert', 'Der Fehler, der jedes Budget sprengt', '3 Schritte, die wirklich helfen']),
 dict(type='chapter', clip=0, at='Die Regel ist einfach', num=1, kicker='DIE REGEL', title='50 % · 30 % · 20 %', label='1 · Die Regel'),
 dict(type='list', clip=0, at='Fünfzig Prozent deines', title='So wird geteilt', items=[
   dict(text='50 % Notwendiges: Miete, Essen, Rechnungen', at='Fünfzig Prozent deines'), dict(text='30 % Wünsche: Freizeit, Restaurant', at='Dreißig Prozent für'),
   dict(text='20 % Sparen und Schulden abbauen', at='Und zwanzig Prozent')]),
 dict(type='shot', clip=0, at='Dann sind das', img='de_b1', cap='2.800 € netto: 1.400 · 840 · 560 €', url=URL, fy=FY),
 dict(type='counter', clip=0, at='Aufs Jahr gerechnet', label='Pro Jahr gespart', value=6720, color='acc', sub='560 € im Monat × 12'),
 dict(type='chapter', clip=1, at='Klingt gut', num=2, kicker='DIE REALITÄT', title='Wo das Geld versickert', label='2 · Die Realität'),
 dict(type='shot', clip=1, at='Miete und Fixkosten', img='de_b2', cap='Fixkosten +250 € · Wünsche +60 € · Sparen −310 €', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Aufs Jahr sind das', a=dict(label='Geplant · pro Jahr', value=6720, color='acc'), b=dict(label='Tatsächlich · pro Jahr', value=3000, color='red', sub='250 € × 12')),
 dict(type='chapter', clip=1, at='Und dann kommt der zweite', num=3, kicker='FEHLER #2', title='Kosten, die einmal im Jahr kommen', label='3 · Jahreskosten'),
 dict(type='list', clip=1, at='Nehmen wir an', title='Jahreskosten', items=[
   dict(text='Versicherungen: 1.100 €', at='Nehmen wir an'), dict(text='Auto: 450 €', at='das Auto'),
   dict(text='Geschenke & Urlaub: 350 €', at='Geschenke und Urlaub'), dict(text='Abos 150 € · Sonstiges 150 €', at='Abos einhundertfünfzig')]),
 dict(type='shot', clip=1, at='Zusammen zweitausendzweihundert', img='de_b3', cap='2.200 € im Jahr: 183,33 € im Monat zurücklegen', url=URL, fy=FY),
 dict(type='counter', clip=1, at='Das heißt, du musst', label='Monatlich zurücklegen', value=183.33, dec=2, color='acc', sub='oder 42,31 € pro Woche'),
 dict(type='chapter', clip=2, at='Was hilft wirklich', num=4, kicker='DIE LÖSUNG', title='3 Schritte', label='4 · 3 Schritte'),
 dict(type='list', clip=2, at='Erstens', title='3 Schritte', items=[
   dict(text='Dauerauftrag direkt nach Gehaltseingang', at='Erstens'), dict(text='Eigenes Konto für Jahreskosten', at='Zweitens'),
   dict(text='Prozente an dein Leben anpassen', at='Drittens')]),
 dict(type='statement', clip=2, at='Wichtig ist nur', text='Das Sparen kommt zuerst, nicht am Monatsende', hl=-1, sub='Erst sparen, dann ausgeben'),
 dict(type='list', clip=2, at='Die Zusammenfassung', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='Notwendiges: 1.400 €', at='Die Zusammenfassung'), dict(text='Wünsche: 840 €', at='achthundertvierzig für'),
   dict(text='Sparen: 560 €', at='fünfhundertsechzig zum'), dict(text='Jahreskosten: 183 € Rücklage pro Monat', at='Jahreskosten von')]),
 dict(type='cta', clip=2, at='Rechne dein eigenes', label='Du bist dran', head='Rechne dein eigenes Budget', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='2.800 € NETTO', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='50/30/20', size=96, color=(251, 146, 60), y=170, font='num'),
                    dict(t='560 €', size=190, color=(96, 165, 250), y=270, font='num')],
             badge=dict(t='SPAREN IM MONAT · REALITÄT: NUR 250 €', fill=(251, 146, 60), color=(36, 16, 4), size=42))
META = dict(at='2026-12-29 22:30', chap_first='Intro',
 title='Die 50/30/20-Regel: Wie viel solltest du wirklich sparen? (2.800 € netto durchgerechnet)',
 desc="""Neues Jahr, mehr sparen? So funktioniert die 50/30/20-Regel mit echten Zahlen aus einem kostenlosen Budgetrechner:

💶 2.800 € netto: 1.400 € Notwendiges · 840 € Wünsche · 560 € Sparen (6.720 € im Jahr)
⚠️ Realität: Fixkosten 1.650 € (+250), Wünsche 900 € (+60), gespart nur 250 € (−310)
📅 Jahreskosten 2.200 € (Versicherungen, Auto, Geschenke, Abos): 183,33 € im Monat oder 42,31 € pro Woche zurücklegen (6,55 % vom Netto)
✅ Dauerauftrag direkt nach Gehaltseingang · eigenes Konto für Jahreskosten

🧮 Kostenloser Budgetrechner (ohne Anmeldung):
https://calcrely.com/de/budget-calculator.html

⏱️ Kapitel:
{CH}

Beispielrechnung zur Information, keine Finanzberatung.

Wie viel Prozent sparst du? 👇

#sparen #budget #finanzen #geldsparen #calcrely""",
 tags=['50/30/20 Regel', 'Budget planen', 'Geld sparen', 'Haushaltsbuch', 'sparen Tipps', 'Budgetrechner', 'Finanzen', 'Rücklagen', 'Neujahrsvorsatz sparen', 'calcrely'],
 link='https://calcrely.com/de/budget-calculator.html', hashtags=['#sparen', '#budget', '#finanzen', '#geldsparen', '#calcrely'])
