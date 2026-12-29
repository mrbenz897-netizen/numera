# 2026-12-30-de-long-08-urlaub: written + fact-checked 30 Dec 2026 (numbers verified on the live calculator; BUrlG §§ 3, 4, 5, 7; BAG 19.02.2019 - 9 AZR 423/16). Format: 5-question FAQ, channel voice.
CLIPS = [
 "Resturlaub zum Jahresende: Ist er am einunddreißigsten Dezember einfach weg? Die kurze Antwort: oft nicht. In diesem Video beantworten wir fünf Fragen zum Urlaub, mit echten Zahlen aus einem kostenlosen Urlaubsrechner und mit dem, was das Bundesurlaubsgesetz sagt. Frage eins: Wie viel Urlaub steht dir mindestens zu? Das Gesetz nennt vierundzwanzig Werktage. Gemeint ist eine Sechs-Tage-Woche. Bei fünf Arbeitstagen pro Woche sind das zwanzig Urlaubstage im Jahr. Das ist das Minimum. Viele Verträge geben mehr, zum Beispiel dreißig Tage. Frage zwei: Verfällt dein Resturlaub am Jahresende? Grundsätzlich muss Urlaub im laufenden Jahr genommen werden. Eine Übertragung bis zum einunddreißigsten März gibt es, wenn dringende betriebliche oder persönliche Gründe vorliegen. Aber seit einem Urteil des Bundesarbeitsgerichts von zweitausendneunzehn gilt: Urlaub verfällt nur, wenn der Arbeitgeber dich vorher aufgefordert hat, ihn zu nehmen, und klar auf den Verfall hingewiesen hat. Ohne diesen Hinweis bleibt der Urlaub bestehen.",
 "Frage drei: Wie viel Urlaub hast du in Teilzeit? Gerechnet wird mit den Arbeitstagen. Vollzeit hat dreißig Tage bei fünf Tagen pro Woche, und du arbeitest drei Tage. Dreißig mal drei geteilt durch fünf: achtzehn Urlaubstage. Bei acht Stunden pro Tag sind das hundertvierundvierzig Stunden. Klingt weniger, ist es aber nicht: Du hast genauso viele Wochen frei wie in Vollzeit. Frage vier: Was passiert, wenn du in der ersten Jahreshälfte gehst? Dann gibt es Teilurlaub: ein Zwölftel des Jahresurlaubs für jeden vollen Monat. Beispiel: Du hast dreißig Tage im Vertrag und gehst zum einunddreißigsten Mai. Das sind fünf volle Monate, also zwölfeinhalb Tage, und Bruchteile ab einem halben Tag werden aufgerundet. Ergebnis: dreizehn Urlaubstage. Gehst du dagegen in der zweiten Jahreshälfte, nach mindestens sechs Monaten im Job, steht dir der volle Jahresurlaub zu. Im Rechner, mit Austritt zum dreißigsten September: dreißig Tage. Achtung: Manche Verträge kürzen den Zusatzurlaub über das Minimum hinaus anteilig. Die zwanzig gesetzlichen Tage bleiben dir trotzdem.",
 "Frage fünf: Was ist, wenn du den Urlaub vor dem Austritt nicht mehr nehmen kannst? Dann muss er ausgezahlt werden. Das heißt Urlaubsabgeltung. Gerechnet wird mit dem Verdienst der letzten dreizehn Wochen. Beispiel: neuntausendsiebenhundertfünfzig Euro brutto, bei fünf Arbeitstagen pro Woche. Das sind hundertfünfzig Euro pro Urlaubstag. Bei dreizehn offenen Tagen bekommst du eintausendneunhundertfünfzig Euro brutto. Bei zwanzig offenen Tagen sind es dreitausend Euro brutto. Drei Tipps zum Jahresende. Erstens: Prüfe jetzt, wie viele Tage du noch hast. Zweitens: Schau in deinen Arbeitsvertrag oder Tarifvertrag, ob dort längere Fristen gelten. Drittens: Plane deinen Resturlaub schriftlich mit deinem Arbeitgeber. Zusammengefasst: Mindestens zwanzig Tage bei fünf Arbeitstagen. Resturlaub verfällt nur nach einem Hinweis vom Arbeitgeber. Teilzeit wird nach Arbeitstagen umgerechnet. Und offener Urlaub wird beim Austritt ausgezahlt. Rechne deinen eigenen Anspruch mit dem kostenlosen Urlaubsrechner auf calcrely punkt com. Wenn dir das Video geholfen hat, abonniere den Kanal, und schreib uns in die Kommentare: Wie viele Resturlaubstage hast du noch?"
]
LANG = 'de'; VOICE = 'de-DE-ConradNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(74, 222, 128), acc2=(250, 204, 21), bg1=(6, 22, 14), bg2=(14, 44, 30), on_acc=(4, 28, 14))
EU = lambda v, d=0: f'{v:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
MONEY = EU
URL = 'calcrely.com/de/germany-holiday-entitlement-calculator'
P = 'de/germany-holiday-entitlement-calculator.html'
U = dict(ulaStart='2024-04-01', ulaMode='exit', ulaWeek=5, ulaDays=30, ulaPay=9750)
SHOTS = [dict(name='de_u1', url=P, box='guh', inputs={'guhF': 30, 'guhK': 5, 'guhN': 3, 'guhH0': 8}, expect=['18,0', '144,0']),
         dict(name='de_u2', url=P, box='ula', inputs=dict(U, ulaEnd='2027-05-31', ulaTaken=0), expect=['Teilurlaub', '13', '150,00 €', '1.950,00 €']),
         dict(name='de_u3', url=P, box='ula', inputs=dict(U, ulaEnd='2027-09-30', ulaTaken=10), expect=['Voller Jahresurlaub', '30', '20', '3.000,00 €'])]
FY = 0.58
N0 = lambda v: f'{v:.0f}'
SCENES = [
 dict(type='title', clip=0, at=None, title='Resturlaub: Verfällt er am 31.12.?', sub='5 Fragen · echte Zahlen aus dem Urlaubsrechner'),
 dict(type='statement', clip=0, at='Die kurze Antwort', text='Die kurze Antwort: oft nicht', hl=-1, sub='Ohne Hinweis vom Arbeitgeber verfällt nichts'),
 dict(type='list', clip=0, at='In diesem Video beantworten', title='5 Fragen', items=['Wie viel Mindesturlaub?', 'Verfällt Resturlaub?', 'Urlaub in Teilzeit', 'Austritt im ersten Halbjahr', 'Auszahlung beim Austritt']),
 dict(type='chapter', clip=0, at='Frage eins', num=1, kicker='FRAGE 1', title='Wie viel Urlaub mindestens?', label='1 · Mindesturlaub'),
 dict(type='compare', clip=0, at='Bei fünf Arbeitstagen pro Woche', a=dict(label='6-Tage-Woche · Werktage', value=24, fmt=N0, color='acc'), b=dict(label='5-Tage-Woche · Urlaubstage', value=20, fmt=N0, color='acc2', sub='§ 3 Bundesurlaubsgesetz')),
 dict(type='chapter', clip=0, at='Frage zwei', num=2, kicker='FRAGE 2', title='Verfällt der Resturlaub?', label='2 · Verfall'),
 dict(type='statement', clip=0, at='Eine Übertragung bis zum', text='Übertragung bis 31. März nur mit dringendem Grund', hl=-1, sub='§ 7 Abs. 3 BUrlG'),
 dict(type='statement', clip=0, at='Aber seit einem Urteil', text='Kein Hinweis vom Arbeitgeber? Dann kein Verfall', hl=-1, sub='BAG, 19.02.2019 – 9 AZR 423/16'),
 dict(type='chapter', clip=1, at='Frage drei', num=3, kicker='FRAGE 3', title='Urlaub in Teilzeit', label='3 · Teilzeit'),
 dict(type='shot', clip=1, at='Dreißig mal drei', img='de_u1', cap='30 Tage Vollzeit, 3 Tage pro Woche: 18 Urlaubstage', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Klingt weniger', a=dict(label='Vollzeit · Urlaubstage', value=30, fmt=N0, color='acc'), b=dict(label='Teilzeit 3 Tage · Urlaubstage', value=18, fmt=N0, color='acc2', sub='Beide: 6 Wochen frei')),
 dict(type='chapter', clip=1, at='Frage vier', num=4, kicker='FRAGE 4', title='Austritt im ersten Halbjahr', label='4 · Austritt'),
 dict(type='statement', clip=1, at='Dann gibt es Teilurlaub', text='1/12 des Jahresurlaubs pro vollem Monat', hl=-1, sub='§ 5 BUrlG'),
 dict(type='shot', clip=1, at='Ergebnis: dreizehn', img='de_u2', cap='Austritt 31.05.: 5 volle Monate · 13 Urlaubstage', url=URL, fy=FY),
 dict(type='shot', clip=1, at='Im Rechner, mit Austritt', img='de_u3', cap='Austritt 30.09.: voller Jahresurlaub · 30 Tage', url=URL, fy=FY),
 dict(type='statement', clip=1, at='Achtung: Manche Verträge', text='Die 20 gesetzlichen Tage bleiben immer', hl=-1, sub='Zusatzurlaub kann der Vertrag anteilig kürzen'),
 dict(type='chapter', clip=2, at='Frage fünf', num=5, kicker='FRAGE 5', title='Auszahlung beim Austritt', label='5 · Abgeltung'),
 dict(type='counter', clip=2, at='Das sind hundertfünfzig Euro', label='Urlaubsentgelt pro Tag', value=150, fmt=lambda v: EU(v, 2), color='acc', sub='9.750 € ÷ (13 Wochen × 5 Tage)'),
 dict(type='compare', clip=2, at='Bei dreizehn offenen Tagen', a=dict(label='13 offene Tage', value=1950, color='acc'), b=dict(label='20 offene Tage', value=3000, color='acc2', sub='Urlaubsabgeltung, brutto')),
 dict(type='list', clip=2, at='Drei Tipps', title='Vor dem Jahresende', label='Tipps', items=[
   dict(text='Resttage jetzt prüfen', at='Erstens'), dict(text='Vertrag: längere Fristen?', at='Zweitens'),
   dict(text='Resturlaub schriftlich planen', at='Drittens')]),
 dict(type='list', clip=2, at='Zusammengefasst', title='Zusammenfassung', label='Zusammenfassung', items=[
   dict(text='Mindestens 20 Tage (5-Tage-Woche)', at='Zusammengefasst'), dict(text='Verfall nur nach Hinweis', at='Resturlaub verfällt nur'),
   dict(text='Teilzeit: nach Arbeitstagen', at='Teilzeit wird'), dict(text='Austritt: offener Urlaub wird bezahlt', at='Und offener Urlaub')]),
 dict(type='cta', clip=2, at='Rechne deinen eigenen', label='Du bist dran', head='Berechne deinen Urlaubsanspruch', url='calcrely.com/de', sub='ABONNIEREN', subd='ABONNIERT', like='LIKE', share='TEILEN'),
]
THUMB = dict(lines=[dict(t='RESTURLAUB', size=96, color=(255, 255, 255), y=50, font='en'), dict(t='WEG AM 31.12.?', size=86, color=(74, 222, 128), y=170, font='en'),
                    dict(t='OFT NICHT', size=150, color=(250, 204, 21), y=280, font='en')],
             badge=dict(t='5 FRAGEN · ECHTE ZAHLEN', fill=(74, 222, 128), color=(4, 28, 14), size=42))
META = dict(at='2026-12-30 22:30', chap_first='Einleitung',
 title='Resturlaub am 31.12. weg? 5 Fragen zum Urlaubsanspruch (mit Rechner)',
 desc="""Verfällt dein Resturlaub zum Jahresende? 5 Fragen, echte Zahlen aus einem kostenlosen Urlaubsrechner:

📅 Mindesturlaub: 24 Werktage (6-Tage-Woche) = 20 Urlaubstage bei 5 Arbeitstagen (§ 3 BUrlG)
⏳ Verfall: Übertragung bis 31. März nur bei dringenden Gründen (§ 7 Abs. 3 BUrlG), und Urlaub verfällt nur, wenn der Arbeitgeber vorher aufgefordert und auf den Verfall hingewiesen hat (BAG, 19.02.2019, 9 AZR 423/16)
🕒 Teilzeit: 30 Tage Vollzeit, 3 von 5 Tagen: 18 Urlaubstage (bei 8 Stunden: 144 Stunden)
🚪 Austritt zum 31.05.: 5 volle Monate, Teilurlaub 13 Tage · Austritt zum 30.09.: voller Jahresurlaub, 30 Tage
💶 Urlaubsabgeltung: 9.750 € in 13 Wochen = 150 € pro Tag · 13 Tage = 1.950 € brutto · 20 Tage = 3.000 € brutto

🧮 Kostenloser Urlaubsrechner (ohne Anmeldung):
https://calcrely.com/de/germany-holiday-entitlement-calculator.html

⏱️ Kapitel:
{CH}

Allgemeine Information, keine Rechtsberatung. Arbeits- und Tarifverträge können Abweichendes regeln.

Wie viele Resturlaubstage hast du noch? 👇

#resturlaub #urlaubsanspruch #arbeitsrecht #arbeitnehmer #calcrely""",
 tags=['Resturlaub', 'Urlaubsanspruch', 'Resturlaub verfällt', 'Urlaub Teilzeit', 'Teilurlaub Kündigung', 'Urlaubsabgeltung', 'Bundesurlaubsgesetz', 'Urlaubsrechner', 'Arbeitsrecht', 'calcrely'],
 link='https://calcrely.com/de/germany-holiday-entitlement-calculator.html', hashtags=['#resturlaub', '#urlaubsanspruch', '#arbeitsrecht', '#arbeitnehmer', '#calcrely'])
