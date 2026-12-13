"""Topic bank for the auto video guard (trend-style Shorts, en / de / ar).

Topic = live page + capture scenes (inputs typed on calcrely.com, results read back) + beats().
beats(v, R, L) builds the video from the numbers the page REALLY showed: R(scene, id) -> text.
Beat kinds (see trend.py): hook, num, vs, proof (real calculator screenshot), end (like/share/follow + question).
"""
import re

AR_DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩٬٫', '0123456789,.')


def num(s, lang):
    s = (s or '').translate(AR_DIG).replace('\u2212', '-').replace('\u00a0', ' ').replace('\u202f', ' ')
    m = re.search(r'-?\s*\d[\d.,\s]*', s)
    if not m:
        raise ValueError('no number in %r' % s)
    t = m.group(0).replace(' ', '')
    neg = t.startswith('-'); t = t.lstrip('-')
    t = t.replace('.', '').replace(',', '.') if lang == 'de' else t.replace(',', '')
    t = t.rstrip('.')
    return -float(t) if neg else float(t)


def M(x, L, dec=0):
    """money for the screen"""
    s = f'{abs(x):,.{dec}f}'
    if L == 'de':
        return ('-' if x < 0 else '') + s.replace(',', 'X').replace('.', ',').replace('X', '.') + ' €'
    if L == 'ar':
        return ('-' if x < 0 else '') + s + ' ريال'
    return ('-' if x < 0 else '') + '$' + s


def S(x, L):
    """money for the voice"""
    if L == 'de':
        return ('minus ' if x < 0 else '') + f'{abs(x):,.0f}'.replace(',', '.') + ' Euro'
    if L == 'ar':
        return ('سالب ' if x < 0 else '') + f'{abs(round(x))}' + ' ريال'
    return ('minus ' if x < 0 else '') + '$' + f'{abs(x):,.0f}'


def P(x, L, dec=2):
    s = f'{x:.{dec}f}'
    return (s.replace('.', ',') + ' %') if L == 'de' else s + '%'


def N(x, L, dec=0):
    s = f'{x:,.{dec}f}'
    return s.replace(',', 'X').replace('.', ',').replace('X', '.') if L == 'de' else s


ICONS = {'en': [('Like', 'like'), ('Share', 'share'), ('Follow', 'follow')],
         'de': [('Liken', 'like'), ('Teilen', 'share'), ('Folgen', 'follow')],
         'ar': [('لايك', 'like'), ('شارك', 'share'), ('تابع', 'follow')]}
SEARCH = {'en': 'Search: {}', 'de': 'Suche: {}', 'ar': 'ابحث: {}'}
END_SAY = {'en': '{} Comment below, and like, share and follow for more!',
           'de': '{} Schreib es in die Kommentare. Like, teile und folge für mehr!',
           'ar': '{} اكتب رأيك في التعليقات، ولا تنسى اللايك والمشاركة والمتابعة!'}
PROOF = {'en': 'REAL CALCULATOR', 'de': 'ECHTER RECHNER', 'ar': 'حاسبة حقيقية'}


def end(L, tool, q):
    return {'say': END_SAY[L].format(q), 'show': {'kind': 'end', 'question': q, 'icons': ICONS[L], 'search': SEARCH[L].format(tool)}}


def proof(L, shot, focus, say):
    return {'say': say, 'show': {'kind': 'proof', 'shot': shot, 'focus': focus, 'label': PROOF[L]}}


T = {}


def topic(lang, key, **kw):
    T[(lang, key)] = dict(lang=lang, key=key, **kw)


# ---------------------------------------------------------------- shared capture scenes
def sc_mortgage(price, down, years, r1, r2):
    return [{'set': {'hmTax': '0', 'hmIns': '0', 'hmPmi': '0', 'hmHoa': '0', 'hmPrice': str(price), 'hmDown': str(down), 'hmYears': str(years), 'hmRate': str(r1)}, 'focus': []},
            {'focus': ['hmPI'], 'read': ['hmPI']},
            {'set': {'hmRate': str(r2)}, 'focus': ['hmPI'], 'read': ['hmPI']}]


def sc_compound(m):
    return [{'set': {'ciPrincipal': '0', 'ciContrib': str(m), 'ciRate': '7', 'ciYears': '40'}, 'focus': []},
            {'focus': ['ciFuture'], 'read': ['ciFuture', 'ciContribs']},
            {'set': {'ciYears': '30'}, 'focus': ['ciFuture'], 'read': ['ciFuture']}]


def sc_carloan(price, down, rate, y1, y2):
    return [{'set': {'alPrice': str(price), 'alDown': str(down), 'alRate': str(rate), 'alType': 'reducing', 'alBalloon': '0', 'alYears': str(y1)}, 'focus': []},
            {'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']},
            {'set': {'alYears': str(y2)}, 'focus': ['alMonthly'], 'read': ['alMonthly', 'alInterest']}]


def sc_bmi_metric(cm, kg):
    return [{'set': {'bpUnit': 'metric'}, 'focus': []},
            {'set': {'bpCm': str(cm), 'bpKg': str(kg)}, 'focus': ['bpBmi'], 'read': ['bpBmi', 'bpCat', 'bpRange']}]


def rng(R, i, L):
    xs = re.findall(r'\d+(?:[.,]\d+)?', R(i, 'bpRange').translate(AR_DIG))[:2]
    return [round(num(x, L)) for x in xs]


# ================================================================ ENGLISH
topic('en', 'mortgage', url='/mortgage-calculator.html', card='hm', tool='Mortgage Calculator', music='drama',
      kw=['mortgage', 'interest rate', 'fed', 'housing', 'home prices', 'refinance'],
      variants=[300000, 350000, 450000, 500000, 550000, 600000, 650000, 700000, 750000, 850000],
      scenes=lambda p: sc_mortgage(p, 20, 30, 6, 7),
      beats=lambda p, R, L: (lambda a, b: dict(
          beats=[{'say': f'One percent on a {S(p, L)} house costs you {S((b - a) * 360, L)}. Here is why.', 'show': {'kind': 'hook', 'lines': ['ONE percent =', f'{M((b - a) * 360, L)}?!']}},
                 {'say': f'20% down, 30 years. At 6%, you pay {S(a, L)} a month. At 7%, {S(b, L)}.', 'show': {'kind': 'vs', 'a': ('6% interest', M(a, L) + '/mo'), 'b': ('7% interest', M(b, L) + '/mo'), 'good': 'a'}},
                 proof(L, 2, 'hmPI', 'These are real numbers from a real mortgage calculator.'),
                 {'say': f'That is {S(b - a, L)} more every month, and {S((b - a) * 360, L)} over the loan.', 'show': {'kind': 'num', 'label': 'Extra cost over 30 years', 'value': '+' + M((b - a) * 360, L), 'color': 'red', 'sub': f'+{M(b - a, L)} every month'}},
                 end(L, 'Mortgage Calculator', 'Would you buy now, or wait for lower rates?')],
          title=f'1% on a {M(p, L)} house = {M((b - a) * 360, L)} 😳 #shorts',
          desc=f'A {M(p, L)} house, 20% down, 30 years.\n6% = {M(a, L, 2)} a month. 7% = {M(b, L, 2)} a month.\nAbout {M((b - a) * 360, L)} more over the loan.',
          tags=['#mortgage', '#homebuying', '#realestate', '#money', '#personalfinance']))(num(R(1, 'hmPI'), L), num(R(2, 'hmPI'), L)))

topic('en', 'carloan', url='/car-loan-calculator.html', card='al', tool='Car Loan Calculator', music='drama',
      kw=['car', 'auto loan', 'tesla', 'toyota', 'ford', 'car prices'],
      variants=[25000, 28000, 32000, 38000, 42000, 45000, 50000, 55000, 60000, 65000],
      scenes=lambda p: sc_carloan(p, 5000, 7, 5, 7),
      beats=lambda p, R, L: (lambda m5, i5, m7, i7: dict(
          beats=[{'say': f'The cheaper car payment can cost you {S(i7 - i5, L)} more. Watch.', 'show': {'kind': 'hook', 'lines': ['The LOWER payment', 'costs you MORE']}},
                 {'say': f'{S(p - 5000, L)} at 7%. 5 years: {S(m5, L)} a month. 7 years: only {S(m7, L)}.', 'show': {'kind': 'vs', 'a': ('5 years', M(m5, L) + '/mo'), 'b': ('7 years', M(m7, L) + '/mo')}},
                 proof(L, 2, 'alMonthly', 'Looks cheaper, right? Now look at the interest.'),
                 {'say': f'Interest jumps from {S(i5, L)} to {S(i7, L)}. That is {S(i7 - i5, L)} more.', 'show': {'kind': 'num', 'label': 'Extra interest on 7 years', 'value': '+' + M(i7 - i5, L), 'color': 'red', 'sub': f'{M(i5, L)} vs {M(i7, L)} interest'}},
                 end(L, 'Car Loan Calculator', '5 or 7 years: which would you pick?')],
          title=f'{M(p - 5000, L)} car loan: the lower payment costs {M(i7 - i5, L)} more 🚗 #shorts',
          desc=f'{M(p - 5000, L)} financed at 7%.\n5 years: {M(m5, L, 2)} a month, {M(i5, L, 2)} interest.\n7 years: {M(m7, L, 2)} a month, {M(i7, L, 2)} interest.',
          tags=['#carloan', '#carbuying', '#personalfinance', '#money', '#cars']))(
          num(R(1, 'alMonthly'), L), num(R(1, 'alInterest'), L), num(R(2, 'alMonthly'), L), num(R(2, 'alInterest'), L)))

topic('en', 'compound', url='/compound-interest-calculator.html', card='ci', tool='Compound Interest Calculator', music='upbeat',
      kw=['stock', 'invest', 'retirement', '401k', 'roth', 'savings', 'new year'],
      variants=[100, 150, 250, 300, 400, 500, 600, 750, 1000, 50],
      scenes=lambda m: sc_compound(m),
      beats=lambda m, R, L: (lambda f40, c40, f30: dict(
          beats=[{'say': f'Investing {S(m, L)} a month? Waiting 10 years could cost you {S(f40 - f30, L)}.', 'show': {'kind': 'hook', 'lines': [f'{M(m, L)} a month', 'Start at 25 or 35?']}},
                 {'say': f'At 7% a year, start at 25 and you have about {S(f40, L)} at 65. Start at 35: about {S(f30, L)}.', 'show': {'kind': 'vs', 'a': ('Start at 25', M(f40, L)), 'b': ('Start at 35', M(f30, L)), 'good': 'a'}},
                 proof(L, 1, 'ciFuture', f'And you only put in {S(c40, L)} yourself.'),
                 {'say': f'Waiting costs you {S(f40 - f30, L)}. Example only, not investment advice.', 'show': {'kind': 'num', 'label': 'The cost of waiting 10 years', 'value': M(f40 - f30, L), 'color': 'red', 'sub': 'Example at 7% a year. Not investment advice.'}},
                 end(L, 'Compound Interest Calculator', 'How old were you when you started investing?')],
          title=f'{M(m, L)} a month: waiting 10 years costs {M(f40 - f30, L)} 🤯 #shorts',
          desc=f'{M(m, L)} a month at an assumed 7% a year.\n40 years: {M(f40, L)} (you put in {M(c40, L)}).\n30 years: {M(f30, L)}.\nExample only, not investment advice.',
          tags=['#compoundinterest', '#investing', '#personalfinance', '#money', '#retirement']))(
          num(R(1, 'ciFuture'), L), num(R(1, 'ciContribs'), L), num(R(2, 'ciFuture'), L)))

topic('en', 'bmi', url='/bmi-calculator.html', card='bmi', tool='BMI Calculator', music='calm',
      kw=['diet', 'weight', 'ozempic', 'fitness', 'gym', 'new year'],
      variants=[(5, 4, 170), (5, 6, 180), (5, 8, 190), (5, 10, 210), (5, 11, 220), (6, 0, 230), (6, 1, 200), (5, 3, 150), (6, 2, 250), (5, 7, 160)],
      scenes=lambda v: [{'set': {'bpUnit': 'imperial'}, 'focus': []},
                        {'set': {'bpFt': str(v[0]), 'bpIn': str(v[1]), 'bpLb': str(v[2])}, 'focus': ['bpBmi'], 'read': ['bpBmi', 'bpCat', 'bpRange']}],
      beats=lambda v, R, L: (lambda b, cat, rg: dict(
          beats=[{'say': f'{v[0]} foot {v[1]} and {v[2]} pounds. Is that a healthy weight?', 'show': {'kind': 'hook', 'lines': [f'{v[0]}\'{v[1]}" and {v[2]} lb', 'Healthy or not?']}},
                 {'say': f'The BMI is {b}. That is in the {cat.lower()} range.', 'show': {'kind': 'num', 'label': 'BMI', 'value': b, 'sub': cat}},
                 proof(L, 1, 'bpBmi', 'Checked with a real BMI calculator.'),
                 {'say': f'A healthy BMI at this height is {rg[0]} to {rg[1]} pounds. BMI is a screening number, not a diagnosis.', 'show': {'kind': 'num', 'label': f'Healthy weight at {v[0]}\'{v[1]}"', 'value': f'{rg[0]}-{rg[1]} lb', 'color': 'green', 'sub': 'BMI is a screening tool, not a diagnosis'}},
                 end(L, 'BMI Calculator', 'Guess your BMI before you check it!')],
          title=f'{v[0]}\'{v[1]}" and {v[2]} lb: healthy or not? ⚖️ #shorts',
          desc=f'{v[0]} ft {v[1]} in, {v[2]} lb → BMI {b} ({cat}, WHO categories).\nHealthy-BMI weight for this height: about {rg[0]}–{rg[1]} lb.\nBMI is a screening number, not a diagnosis.',
          tags=['#bmi', '#health', '#fitness', '#weightloss', '#healthy']))(R(1, 'bpBmi').strip(), R(1, 'bpCat').strip(), rng(R, 1, L)))

topic('en', 'downpay', url='/down-payment-calculator.html', card='dpm', tool='Down Payment Calculator', music='upbeat',
      kw=['mortgage', 'housing', 'first time buyer', 'home prices'],
      variants=[250000, 300000, 350000, 450000, 500000, 550000, 600000, 650000, 700000, 800000],
      scenes=lambda p: [{'set': {'dpmPrice': str(p), 'dpmRate': '6.5', 'dpmYears': '30', 'dpmClosePct': '3', 'dpmPmiRate': '0.5', 'dpmHave': '0', 'dpmSave': '1000', 'dpmPct': '10'}, 'focus': []},
                        {'focus': ['dpmMonthly'], 'read': ['dpmPmi', 'dpmMonthly', 'dpmCash']},
                        {'set': {'dpmPct': '20'}, 'focus': ['dpmMonthly'], 'read': ['dpmMonthly', 'dpmCash']}],
      beats=lambda p, R, L: (lambda pmi, m10, c10, m20, c20: dict(
          beats=[{'say': f'10% or 20% down on a {S(p, L)} home? The difference is bigger than you think.', 'show': {'kind': 'hook', 'lines': ['10% or 20% down?', f'{M(p, L)} home']}},
                 {'say': f'At 6.5%, 10% down costs {S(m10, L)} a month, with {S(pmi, L)} of mortgage insurance. 20% down: {S(m20, L)}, and no insurance.', 'show': {'kind': 'vs', 'a': ('10% down', M(m10, L) + '/mo'), 'b': ('20% down', M(m20, L) + '/mo'), 'good': 'b'}},
                 proof(L, 2, 'dpmMonthly', 'Straight from the calculator.'),
                 {'say': f'But you need {S(c20, L)} in cash, instead of {S(c10, L)}.', 'show': {'kind': 'num', 'label': 'Cash you need with 20% down', 'value': M(c20, L), 'sub': f'vs {M(c10, L)} with 10% down'}},
                 end(L, 'Down Payment Calculator', 'Would you wait and save 20%, or buy now?')],
          title=f'{M(p, L)} home: 10% or 20% down? {M(m10 - m20, L)}/month difference 😳 #shorts',
          desc=f'A {M(p, L)} home at 6.5% for 30 years.\n10% down: {M(m10, L, 2)} a month (incl. PMI), {M(c10, L)} cash needed.\n20% down: {M(m20, L, 2)} a month, no PMI, {M(c20, L)} cash needed.',
          tags=['#downpayment', '#homebuying', '#mortgage', '#firsttimehomebuyer', '#realestate']))(
          num(R(1, 'dpmPmi'), L), num(R(1, 'dpmMonthly'), L), num(R(1, 'dpmCash'), L), num(R(2, 'dpmMonthly'), L), num(R(2, 'dpmCash'), L)))

topic('en', 'rental', url='/rental-yield-calculator.html', card='ryl', tool='Rental Yield Calculator', music='drama',
      kw=['rent', 'landlord', 'real estate', 'airbnb'],
      variants=[(150000, 1300), (180000, 1450), (220000, 1700), (250000, 1900), (280000, 2100), (300000, 2300), (320000, 2400), (350000, 2600), (400000, 2900), (450000, 3200)],
      scenes=lambda v: [{'set': {'rylPrice': str(v[0]), 'rylCost': str(round(v[0] * 0.05)), 'rylRent': str(v[1]), 'rylOther': '0', 'rylVac': '5', 'rylExp': str(round(v[0] * 0.02)), 'rylMgmt': '8', 'rylDown': '25', 'rylRate': '7', 'rylYears': '30'}, 'focus': []},
                        {'focus': ['rylNet'], 'read': ['rylGross', 'rylNet', 'rylCf']}],
      beats=lambda v, R, L: (lambda g, net, cf: dict(
          beats=[{'say': f'A {S(v[0], L)} house that rents for {S(v[1], L)} a month. Good deal?', 'show': {'kind': 'hook', 'lines': [f'{M(v[1], L)} rent', 'Good deal or trap?']}},
                 {'say': f'The gross yield looks like {g:.1f}%. After vacancy, costs and management, the real yield is {net:.2f}%.', 'show': {'kind': 'vs', 'a': ('Gross yield', P(g, L)), 'b': ('Real (net) yield', P(net, L)), 'good': None}},
                 proof(L, 1, 'rylNet', 'Real numbers, from a real calculator.'),
                 {'say': f'With a 7% mortgage on 75% of the price, the cash flow is {S(cf, L)} a month.', 'show': {'kind': 'num', 'label': 'Monthly cash flow (7% mortgage)', 'value': M(cf, L), 'color': 'red' if cf < 0 else 'green'}},
                 end(L, 'Rental Yield Calculator', 'Would you buy this property?')],
          title=f'{M(v[1], L)} rent on a {M(v[0], L)} house: real return {P(net, L, 1)} 😬 #shorts',
          desc=f'Gross yield {P(g, L)}. After 5% vacancy, costs and an 8% management fee: net yield {P(net, L)}.\nWith 25% down and a 7% 30-year mortgage: cash flow about {M(cf, L)} a month.',
          tags=['#realestateinvesting', '#rentalproperty', '#landlord', '#passiveincome', '#realestate']))(
          num(R(1, 'rylGross'), L), num(R(1, 'rylNet'), L), num(R(1, 'rylCf'), L)))


from topics2 import VOICE, LOCALE, HOUR, GEO, PLATFORMS, CTA, ORDER, SEASON  # noqa: E402,F401
LINK = 'https://calcrely.com'
from topics3 import ORDER_EN  # noqa: E402
ORDER['en'] = ORDER_EN
SEASON[12]['en'] = ['discount', 'heater', 'calories', 'compound']
SEASON[1]['en'] = ['calories', 'debtcons', 'bmi', 'compound']
