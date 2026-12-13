"""Topic bank for the automatic video guard (English + German YouTube Shorts).

Each topic = (page, card, list of variants, build(v) -> scenes, words(v, R) -> texts/title/description).
Scenes say which fields to set, which boxes to highlight and which results to read from the live page.
The narration is written AFTER the page was captured, from the numbers the calculator really showed
(R(n, id) = text read in scene n), so the voice and the screen can never disagree.
Rule for scenes: highlight inputs only in setup scenes, results only in reading scenes (keeps boxes on screen).
"""
import re


def num(s, lang):
    """'$2,275.44' / '2.275,44 €' / '−20.29 / −243.44' -> first number as float."""
    s = (s or '').replace('\u2212', '-').replace('\u00a0', ' ').replace('\u202f', ' ')
    m = re.search(r'-?\s*\d[\d.,\s]*', s)
    if not m:
        raise ValueError('no number in %r' % s)
    t = m.group(0).replace(' ', '')
    neg = t.startswith('-'); t = t.lstrip('-')
    if lang == 'de':
        t = t.replace('.', '').replace(',', '.')
    else:
        t = t.replace(',', '')
    t = t.rstrip('.')
    return -float(t) if neg else float(t)


def money(x, lang, dec=0):
    if lang == 'de':
        s = f'{abs(x):,.{dec}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
        return ('minus ' if x < 0 else '') + s + ' €'
    return ('minus ' if x < 0 else '') + '$' + f'{abs(x):,.{dec}f}'


def n(x, lang, dec=0):
    s = f'{x:,.{dec}f}'
    return s.replace(',', 'X').replace('.', ',').replace('X', '.') if lang == 'de' else s


END_EN = lambda tool, follow='Like \u00b7 Share \u00b7 Follow for more': ['Try it free:', 'Search: ' + tool, 'No sign-up \u00b7 Free forever', follow]
END_DE = lambda tool: ['Kostenlos testen:', 'Suche: ' + tool, 'Ohne Anmeldung \u00b7 Kostenlos', 'Like \u00b7 Teilen \u00b7 Folgen']

T = {}   # (lang, key) -> topic dict


def topic(lang, key, **kw):
    T[(lang, key)] = dict(lang=lang, key=key, **kw)


# ============================== ENGLISH ==============================
topic('en', 'mortgage', url='/mortgage-calculator.html', card='hm', tool='Mortgage Calculator',
      variants=[300000, 350000, 400000, 450000, 500000, 550000, 600000, 650000, 700000, 750000],
      scenes=lambda P: [
          {'set': {'hmTax': '0', 'hmIns': '0', 'hmPmi': '0', 'hmHoa': '0', 'hmPrice': str(P), 'hmDown': '20', 'hmYears': '30', 'hmRate': '6'}, 'focus': []},
          {'focus': ['hmPrice', 'hmDown']},
          {'focus': ['hmPI'], 'read': ['hmPI']},
          {'set': {'hmRate': '7'}, 'focus': ['hmPI'], 'read': ['hmPI']},
          {'focus': ['hmPI']},
          {'focus': [], 'end': True}],
      words=lambda P, R, L: (lambda a, b: dict(
          texts=[f'A {money(P, L)} house. 6% or 7% interest. Does one point really matter?',
                 f'Home price {money(P, L)}, 20% down, 30 years.',
                 f'At 6%, principal and interest is {money(a, L)} a month.',
                 f'At 7%, it is {money(b, L)} a month.',
                 f'That is about {money(b - a, L)} more every month, and about {money((b - a) * 360, L)} over 30 years.',
                 'Check your own numbers free on calcrely.com. Like, share, and follow for more money tricks!'],
          title=f'{money(P, L)} house: 6% vs 7%… one point costs {money((b - a) * 360, L)} 😳 #shorts',
          desc=f'A {money(P, L)} house, 20% down, 30 years.\n6% = {money(a, L, 2)} a month. 7% = {money(b, L, 2)} a month.\nAbout {money((b - a) * 360, L)} more over the loan.',
          tags=['#mortgage', '#homebuying', '#realestate', '#money', '#calcrely']))(num(R(2, 'hmPI'), L), num(R(3, 'hmPI'), L)))

topic('en', 'downpay', url='/down-payment-calculator.html', card='dpm', tool='Down Payment Calculator',
      variants=[250000, 300000, 350000, 450000, 500000, 550000, 600000, 650000, 700000, 800000],
      scenes=lambda P: [
          {'set': {'dpmPrice': str(P), 'dpmRate': '6.5', 'dpmYears': '30', 'dpmClosePct': '3', 'dpmPmiRate': '0.5', 'dpmHave': '0', 'dpmSave': '1000', 'dpmPct': '10'}, 'focus': []},
          {'focus': ['dpmPrice', 'dpmPct']},
          {'focus': ['dpmPi', 'dpmPmi', 'dpmMonthly'], 'read': ['dpmPi', 'dpmPmi', 'dpmMonthly', 'dpmCash']},
          {'set': {'dpmPct': '20'}, 'focus': ['dpmMonthly'], 'read': ['dpmMonthly', 'dpmCash']},
          {'focus': ['dpmCash'], 'read': ['dpmCash']},
          {'focus': [], 'end': True}],
      words=lambda P, R, L: (lambda pi, pmi, m10, c10, m20, c20: dict(
          texts=[f'A {money(P, L)} home. Put 10% down, or wait and save 20%?',
                 f'Home price {money(P, L)}, 6.5% for 30 years. First, 10% down.',
                 f'That is {money(pi, L)} a month, plus {money(pmi, L)} of mortgage insurance. {money(m10, L)} total.',
                 f'Now 20% down: {money(m20, L)} a month, and no mortgage insurance.',
                 f'About {money(m10 - m20, L)} less every month. But you need {money(c20, L)} in cash instead of {money(c10, L)}.',
                 'Check your own numbers free on calcrely.com. Like, share, and follow for more money tricks!'],
          title=f'{money(P, L)} home: 10% or 20% down? The difference is {money(m10 - m20, L)} a month 😳 #shorts',
          desc=f'A {money(P, L)} home at 6.5% for 30 years.\n10% down: {money(m10, L, 2)} a month (incl. PMI), {money(c10, L)} cash needed.\n20% down: {money(m20, L, 2)} a month, no PMI, {money(c20, L)} cash needed.',
          tags=['#downpayment', '#homebuying', '#mortgage', '#firsttimehomebuyer', '#calcrely']))(
          num(R(2, 'dpmPi'), L), num(R(2, 'dpmPmi'), L), num(R(2, 'dpmMonthly'), L), num(R(2, 'dpmCash'), L), num(R(3, 'dpmMonthly'), L), num(R(3, 'dpmCash'), L)))

topic('en', 'carloan', url='/car-loan-calculator.html', card='al', tool='Car Loan Calculator',
      variants=[25000, 28000, 32000, 38000, 42000, 45000, 50000, 55000, 60000, 65000],
      scenes=lambda P: [
          {'set': {'alPrice': str(P), 'alDown': '5000', 'alRate': '7', 'alType': 'reducing', 'alBalloon': '0', 'alYears': '5'}, 'focus': []},
          {'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']},
          {'focus': ['alInterest'], 'read': ['alInterest']},
          {'set': {'alYears': '7'}, 'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']},
          {'focus': ['alInterest', 'alTotal'], 'read': ['alInterest']},
          {'focus': [], 'end': True}],
      words=lambda P, R, L: (lambda m5, i5, m7, i7: dict(
          texts=[f'A {money(P, L)} car with {money(5000, L)} down. Take the loan for 5 years or 7?',
                 f'{money(P - 5000, L)} financed at 7%. Over 5 years, the payment is {money(m5, L)} a month.',
                 f'Total interest: {money(i5, L)}.',
                 f'Stretch it to 7 years, and the payment drops to {money(m7, L)}. Feels cheaper.',
                 f'But the interest jumps to {money(i7, L)}. The lower payment costs you about {money(i7 - i5, L)} more.',
                 'Check your loan free on calcrely.com. Like, share, and follow for more money tricks!'],
          title=f'{money(P - 5000, L)} car loan: 5 or 7 years? The lower payment costs {money(i7 - i5, L)} more 🚗 #shorts',
          desc=f'{money(P - 5000, L)} financed at 7%.\n5 years: {money(m5, L, 2)} a month, {money(i5, L, 2)} interest.\n7 years: {money(m7, L, 2)} a month, {money(i7, L, 2)} interest.',
          tags=['#carloan', '#carbuying', '#personalfinance', '#money', '#calcrely']))(
          num(R(1, 'alMonthly'), L), num(R(1, 'alInterest'), L), num(R(3, 'alMonthly'), L), num(R(3, 'alInterest'), L)))

topic('en', 'compound', url='/compound-interest-calculator.html', card='ci', tool='Compound Interest Calculator',
      variants=[100, 150, 250, 300, 400, 500, 600, 750, 1000, 50],
      scenes=lambda M: [
          {'set': {'ciPrincipal': '0', 'ciContrib': str(M), 'ciRate': '7', 'ciYears': '40'}, 'focus': []},
          {'focus': ['ciContrib', 'ciRate']},
          {'focus': ['ciFuture'], 'read': ['ciFuture', 'ciContribs']},
          {'set': {'ciYears': '30'}, 'focus': ['ciFuture'], 'read': ['ciFuture']},
          {'focus': ['ciFuture']},
          {'focus': [], 'end': True}],
      words=lambda M, R, L: (lambda f40, c40, f30: dict(
          texts=[f'{money(M, L)} a month. Start at 25, or wait until 35. How much do those 10 years cost you?',
                 f'{money(M, L)} a month, at 7% a year.',
                 f'Start at 25, and by 65 you have about {money(f40, L)}. You only put in {money(c40, L)}.',
                 f'Wait until 35, and you end up with about {money(f30, L)}.',
                 f'Waiting 10 years costs you about {money(f40 - f30, L)}. This is an example, not investment advice.',
                 'Run your own numbers free on calcrely.com. Like, share, and follow for more money tricks!'],
          title=f'{money(M, L)} a month: start at 25 or 35? The difference is {money(f40 - f30, L)} 🤯 #shorts',
          desc=f'{money(M, L)} a month at an assumed 7% a year.\n40 years: {money(f40, L)} (you put in {money(c40, L)}).\n30 years: {money(f30, L)}.\nExample only, not investment advice.',
          tags=['#compoundinterest', '#investing', '#personalfinance', '#money', '#calcrely']))(
          num(R(2, 'ciFuture'), L), num(R(2, 'ciContribs'), L), num(R(3, 'ciFuture'), L)))

topic('en', 'bmi', url='/bmi-calculator.html', card='bmi', tool='BMI Calculator', follow='Like \u00b7 Share \u00b7 Follow for more',
      variants=[(5, 4, 170), (5, 6, 180), (5, 8, 190), (5, 10, 210), (5, 11, 220), (6, 0, 230), (6, 1, 200), (5, 3, 150), (6, 2, 250), (5, 7, 160)],
      scenes=lambda v: [
          {'set': {'bpUnit': 'imperial'}, 'focus': []},
          {'set': {'bpFt': str(v[0]), 'bpIn': str(v[1]), 'bpLb': str(v[2])}, 'focus': ['bpFt', 'bpIn', 'bpLb']},
          {'focus': ['bpBmi', 'bpCat'], 'read': ['bpBmi', 'bpCat']},
          {'focus': ['bpRange'], 'read': ['bpRange']},
          {'focus': ['bpBmi']},
          {'focus': [], 'end': True}],
      words=lambda v, R, L: (lambda b, cat, rg: dict(
          texts=[f'{v[0]} foot {v[1]} and {v[2]} pounds. What is the BMI, and what is a healthy weight for that height?',
                 f'Switch to feet and pounds. Height {v[0]} foot {v[1]}, weight {v[2]}.',
                 f'The BMI is {b}. That is in the {cat.lower()} range.',
                 f'A healthy BMI at this height is about {rg[0]} to {rg[1]} pounds.',
                 'BMI is a rough screening number, not a diagnosis. Talk to your doctor about your own health.',
                 'Check yours free on calcrely.com. Like, share, and follow for more quick checks!'],
          title=f'{v[0]}\'{v[1]}" and {v[2]} lb: what\'s your BMI? ⚖️ #shorts',
          desc=f'{v[0]} ft {v[1]} in, {v[2]} lb → BMI {b} ({cat}, WHO categories).\nHealthy-BMI weight for this height: about {rg[0]}–{rg[1]} lb.\nBMI is a screening number, not a diagnosis.',
          tags=['#bmi', '#health', '#fitness', '#weightloss', '#calcrely']))(
          R(2, 'bpBmi').strip(), R(2, 'bpCat').strip(), [round(float(x)) for x in re.findall(r'\d+(?:\.\d+)?', R(3, 'bpRange'))[:2]]))

topic('en', 'rental', url='/rental-yield-calculator.html', card='ryl', tool='Rental Yield Calculator',
      variants=[(150000, 1300), (180000, 1450), (220000, 1700), (250000, 1900), (280000, 2100), (300000, 2300), (320000, 2400), (350000, 2600), (400000, 2900), (450000, 3200)],
      scenes=lambda v: [
          {'set': {'rylPrice': str(v[0]), 'rylCost': str(round(v[0] * 0.05)), 'rylRent': str(v[1]), 'rylOther': '0', 'rylVac': '5', 'rylExp': str(round(v[0] * 0.02)), 'rylMgmt': '8', 'rylDown': '25', 'rylRate': '7', 'rylYears': '30'}, 'focus': []},
          {'focus': ['rylGross'], 'read': ['rylGross']},
          {'focus': ['rylVac', 'rylExp', 'rylMgmt']},
          {'focus': ['rylNet'], 'read': ['rylNet']},
          {'focus': ['rylCf'], 'read': ['rylCf']},
          {'focus': [], 'end': True}],
      words=lambda v, R, L: (lambda g, net, cf: dict(
          texts=[f'A {money(v[0], L)} house that rents for {money(v[1], L)} a month. What is the real return?',
                 f'Price {money(v[0], L)}, rent {money(v[1], L)}. The gross yield is {n(g, L, 2).rstrip("0").rstrip(".")}%.',
                 f'Now add real life: 5% vacancy, {money(round(v[0] * 0.02), L)} a year in costs, and an 8% management fee.',
                 f'The net yield drops to {n(net, L, 2)}%.',
                 f'And with a 7% mortgage on 75% of the price, the cash flow is about {money(cf, L)} a month.',
                 'Run the numbers before you buy, free on calcrely.com. Like, share, and follow for more money tricks!'],
          title=f'{money(v[1], L)} rent on a {money(v[0], L)} house: the real return is {n(net, L, 1)}% 😬 #shorts',
          desc=f'Gross yield {n(g, L, 2)}%. After 5% vacancy, costs and an 8% management fee: net yield {n(net, L, 2)}%.\nWith 25% down and a 7% 30-year mortgage: cash flow about {money(cf, L)} a month.',
          tags=['#realestateinvesting', '#rentalproperty', '#landlord', '#passiveincome', '#calcrely']))(
          num(R(1, 'rylGross'), L), num(R(3, 'rylNet'), L), num(R(4, 'rylCf'), L)))

# ============================== GERMAN ==============================
topic('de', 'zins', url='/de/compound-interest-calculator.html', card='ci', tool='Zinseszinsrechner',
      variants=[50, 100, 150, 200, 250, 300, 400, 500, 750, 1000],
      scenes=lambda M: [
          {'set': {'ciPrincipal': '0', 'ciContrib': str(M), 'ciRate': '7', 'ciYears': '40'}, 'focus': []},
          {'focus': ['ciContrib', 'ciRate']},
          {'focus': ['ciFuture'], 'read': ['ciFuture', 'ciContribs']},
          {'set': {'ciYears': '30'}, 'focus': ['ciFuture'], 'read': ['ciFuture']},
          {'focus': ['ciFuture']},
          {'focus': [], 'end': True}],
      words=lambda M, R, L: (lambda f40, c40, f30: dict(
          texts=[f'{money(M, L)} im Monat sparen. Mit 25 anfangen oder erst mit 35? Was kosten dich die 10 Jahre?',
                 f'{money(M, L)} im Monat, 7 Prozent Rendite im Jahr.',
                 f'Start mit 25: Mit 65 hast du etwa {money(f40, L)}. Eingezahlt hast du nur {money(c40, L)}.',
                 f'Start mit 35: Am Ende sind es etwa {money(f30, L)}.',
                 f'Die 10 Jahre Warten kosten dich etwa {money(f40 - f30, L)}. Ein Beispiel, keine Anlageberatung.',
                 'Rechne es kostenlos selbst auf calcrely.com. Like, teile und folge für mehr Spar-Tipps!'],
          title=f'{money(M, L)} im Monat: mit 25 oder 35 anfangen? {money(f40 - f30, L)} Unterschied 🤯 #shorts',
          desc=f'{money(M, L)} im Monat bei angenommenen 7 % pro Jahr.\n40 Jahre: {money(f40, L)} (eingezahlt {money(c40, L)}).\n30 Jahre: {money(f30, L)}.\nNur ein Beispiel, keine Anlageberatung.',
          tags=['#zinseszins', '#sparen', '#etf', '#finanzen', '#calcrely']))(
          num(R(2, 'ciFuture'), L), num(R(2, 'ciContribs'), L), num(R(3, 'ciFuture'), L)))

topic('de', 'auto', url='/de/car-loan-calculator.html', card='al', tool='Autokredit-Rechner',
      variants=[15000, 18000, 22000, 25000, 28000, 32000, 35000, 40000, 45000, 50000],
      scenes=lambda P: [
          {'set': {'alPrice': str(P), 'alDown': '3000', 'alRate': '6', 'alType': 'reducing', 'alBalloon': '0', 'alYears': '4'}, 'focus': []},
          {'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']},
          {'focus': ['alInterest'], 'read': ['alInterest']},
          {'set': {'alYears': '7'}, 'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']},
          {'focus': ['alInterest', 'alTotal'], 'read': ['alInterest']},
          {'focus': [], 'end': True}],
      words=lambda P, R, L: (lambda m4, i4, m7, i7: dict(
          texts=[f'Ein Auto für {money(P, L)}, {money(3000, L)} Anzahlung. Kredit über 4 Jahre oder über 7?',
                 f'{money(P - 3000, L)} zu 6 Prozent. Über 4 Jahre zahlst du {money(m4, L)} im Monat.',
                 f'Zinsen insgesamt: {money(i4, L)}.',
                 f'Über 7 Jahre sinkt die Rate auf {money(m7, L)}. Klingt günstiger.',
                 f'Aber die Zinsen steigen auf {money(i7, L)}. Die kleine Rate kostet dich etwa {money(i7 - i4, L)} mehr.',
                 'Rechne deinen Kredit kostenlos auf calcrely.com. Like, teile und folge für mehr Spar-Tipps!'],
          title=f'Autokredit {money(P - 3000, L)}: 4 oder 7 Jahre? Die kleine Rate kostet {money(i7 - i4, L)} mehr 🚗 #shorts',
          desc=f'{money(P - 3000, L)} Kredit zu 6 %.\n4 Jahre: {money(m4, L, 2)} im Monat, {money(i4, L, 2)} Zinsen.\n7 Jahre: {money(m7, L, 2)} im Monat, {money(i7, L, 2)} Zinsen.',
          tags=['#autokredit', '#auto', '#finanzen', '#sparen', '#calcrely']))(
          num(R(1, 'alMonthly'), L), num(R(1, 'alInterest'), L), num(R(3, 'alMonthly'), L), num(R(3, 'alInterest'), L)))

topic('de', 'bmi', url='/de/bmi-calculator.html', card='bmi', tool='BMI-Rechner',
      variants=[(165, 70), (170, 85), (175, 95), (180, 90), (185, 100), (160, 65), (172, 78), (178, 105), (168, 60), (190, 110)],
      scenes=lambda v: [
          {'set': {'bpUnit': 'metric'}, 'focus': []},
          {'set': {'bpCm': str(v[0]), 'bpKg': str(v[1])}, 'focus': ['bpCm', 'bpKg']},
          {'focus': ['bpBmi', 'bpCat'], 'read': ['bpBmi', 'bpCat']},
          {'focus': ['bpRange'], 'read': ['bpRange']},
          {'focus': ['bpBmi']},
          {'focus': [], 'end': True}],
      words=lambda v, R, L: (lambda b, cat, rg: dict(
          texts=[f'{v[0]} Zentimeter und {v[1]} Kilo. Wie hoch ist der BMI, und was ist ein gesundes Gewicht bei dieser Größe?',
                 f'Größe {v[0]} Zentimeter, Gewicht {v[1]} Kilo.',
                 f'Der BMI ist {b}. Kategorie: {cat}.',
                 f'Ein gesunder BMI entspricht bei dieser Größe etwa {rg[0]} bis {rg[1]} Kilo.',
                 'Der BMI ist nur ein grober Richtwert, keine Diagnose. Sprich mit deinem Arzt über deine Gesundheit.',
                 'Teste deinen BMI kostenlos auf calcrely.com. Like, teile und folge für mehr schnelle Checks!'],
          title=f'{v[0]} cm und {v[1]} kg: Wie hoch ist dein BMI? ⚖️ #shorts',
          desc=f'{v[0]} cm, {v[1]} kg → BMI {b} ({cat}, WHO).\nGesundes Gewicht bei dieser Größe: etwa {rg[0]}–{rg[1]} kg.\nDer BMI ist ein Richtwert, keine Diagnose.',
          tags=['#bmi', '#gesundheit', '#abnehmen', '#fitness', '#calcrely']))(
          R(2, 'bpBmi').strip(), R(2, 'bpCat').strip(), [round(num(x, 'de')) for x in re.findall(r'\d+(?:,\d+)?', R(3, 'bpRange'))[:2]]))

topic('de', 'miete', url='/de/rental-yield-calculator.html', card='ryl', tool='Mietrendite-Rechner',
      variants=[(200000, 750), (250000, 900), (300000, 1050), (350000, 1200), (180000, 700), (400000, 1350), (220000, 850), (280000, 1000), (450000, 1500), (320000, 1150)],
      scenes=lambda v: [
          {'set': {'rylPrice': str(v[0]), 'rylCost': str(round(v[0] * 0.1)), 'rylRent': str(v[1]), 'rylOther': '0', 'rylVac': '3', 'rylExp': str(round(v[0] * 0.01)), 'rylMgmt': '5', 'rylDown': '20', 'rylRate': '4', 'rylYears': '30'}, 'focus': []},
          {'focus': ['rylGross'], 'read': ['rylGross']},
          {'focus': ['rylVac']},
          {'focus': ['rylNet'], 'read': ['rylNet']},
          {'focus': ['rylCf'], 'read': ['rylCf']},
          {'focus': [], 'end': True}],
      words=lambda v, R, L: (lambda g, net, cf: dict(
          texts=[f'Eine Wohnung für {money(v[0], L)}, {money(v[1], L)} Kaltmiete im Monat. Wie hoch ist die echte Rendite?',
                 f'Die Bruttorendite liegt bei {n(g, L, 2)} Prozent.',
                 f'Jetzt kommen Kaufnebenkosten von 10 Prozent, 3 Prozent Leerstand, Instandhaltung und Verwaltung dazu.',
                 f'Die Nettorendite fällt auf {n(net, L, 2)} Prozent.',
                 f'Mit 20 Prozent Eigenkapital und 4 Prozent Zinsen bleibt ein Cashflow von etwa {money(cf, L)} im Monat.',
                 'Rechne vor dem Kauf kostenlos auf calcrely.com. Like, teile und folge für mehr Spar-Tipps!'],
          title=f'{money(v[1], L)} Miete, {money(v[0], L)} Kaufpreis: echte Rendite nur {n(net, L, 1)} % 😬 #shorts',
          desc=f'Bruttorendite {n(g, L, 2)} %. Nach 10 % Kaufnebenkosten, 3 % Leerstand, Instandhaltung und 5 % Verwaltung: Nettorendite {n(net, L, 2)} %.\nMit 20 % Eigenkapital und 4 % Zinsen (30 Jahre): Cashflow etwa {money(cf, L)} im Monat.',
          tags=['#immobilien', '#mietrendite', '#kapitalanlage', '#finanzen', '#calcrely']))(
          num(R(1, 'rylGross'), L), num(R(3, 'rylNet'), L), num(R(4, 'rylCf'), L)))

VOICE = {'en': 'en-US-AndrewNeural', 'de': 'de-DE-ConradNeural'}
LOCALE = {'en': ('en-US', 'America/New_York'), 'de': ('de-DE', 'Europe/Berlin')}
HOUR = {'en': '02:00', 'de': '20:00'}          # Saudi time: 6 pm New York / 6 pm Berlin
LINK = {'en': 'https://calcrely.com', 'de': 'https://calcrely.com'}
CTA = {'en': '🧮 Check your own numbers free (no sign-up):', 'de': '🧮 Kostenlos selbst rechnen (ohne Anmeldung):'}


def k(x, lang):
    """400000 -> '$400K' / '400.000 €' (short form for the video header)."""
    if lang == 'de':
        return n(x, 'de') + ' €'
    return '$' + (f'{x / 1000:g}K' if x >= 1000 else f'{x:g}')


HEAD = {
    ('en', 'mortgage'): lambda v: f'{k(v, "en")} house:\n6% or 7%?',
    ('en', 'downpay'): lambda v: f'{k(v, "en")} home:\n10% or 20% down?',
    ('en', 'carloan'): lambda v: f'{k(v - 5000, "en")} car loan:\n5 or 7 years?',
    ('en', 'compound'): lambda v: f'${v}/month:\nstart at 25 or 35?',
    ('en', 'bmi'): lambda v: f'{v[0]}\'{v[1]}" and {v[2]} lb:\nwhat\'s the BMI?',
    ('en', 'rental'): lambda v: f'{k(v[0], "en")} rental:\nthe real return?',
    ('de', 'zins'): lambda v: f'{v} € im Monat:\nmit 25 oder 35?',
    ('de', 'auto'): lambda v: f'Autokredit {n(v - 3000, "de")} €:\n4 oder 7 Jahre?',
    ('de', 'bmi'): lambda v: f'{v[0]} cm, {v[1]} kg:\nWie hoch ist der BMI?',
    ('de', 'miete'): lambda v: f'Wohnung {n(v[0], "de")} €:\nechte Mietrendite?',
}
ORDER = {'en': ['mortgage', 'carloan', 'compound', 'bmi', 'downpay', 'rental'],
         'de': ['zins', 'auto', 'bmi', 'miete']}
