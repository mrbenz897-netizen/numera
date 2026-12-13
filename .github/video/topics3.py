"""More English topics (16): every number comes from the live page (R)."""
from topics import topic, num, M, S, P, end, proof

L0 = 'en'


def S2(x):
    return f'${x:,.2f}'


def hook(say, a, b):
    return {'say': say, 'show': {'kind': 'hook', 'lines': [a, b]}}


def big(say, label, value, color=None, sub=None):
    s = {'kind': 'num', 'label': label, 'value': value}
    if color:
        s['color'] = color
    if sub:
        s['sub'] = sub
    return {'say': say, 'show': s}


def vs(say, a, b, good=None):
    return {'say': say, 'show': {'kind': 'vs', 'a': a, 'b': b, 'good': good}}


# ---- credit card payoff
def b_cc(v, R, L):
    bal, p1, p2 = v
    m1, i1, m2, i2 = round(num(R(0, 'ccMonths'), L)), num(R(0, 'ccInterest'), L), round(num(R(1, 'ccMonths'), L)), num(R(1, 'ccInterest'), L)
    return dict(beats=[
        hook(f'{S(bal, L)} on a credit card, paying {S(p1, L)} a month? Watch this.', f'{M(bal, L)} credit card', 'Pay more or not?'),
        vs(f'At 22% APR, {S(p1, L)} a month takes {m1} months and costs {S(i1, L)} in interest. Pay {S(p2, L)}: {m2} months, {S(i2, L)} interest.',
           (f'Pay {M(p1, L)}/mo', f'{m1} months'), (f'Pay {M(p2, L)}/mo', f'{m2} months'), 'b'),
        proof(L, 1, 'ccInterest', 'Real numbers, from a real payoff calculator.'),
        big(f'Paying {S(p2 - p1, L)} more a month saves you {S(i1 - i2, L)}.', 'Interest you save', M(i1 - i2, L), 'green', f'{M(i1, L)} vs {M(i2, L)} interest'),
        end(L, 'Credit Card Payoff Calculator', 'How fast are you paying off your card?')],
        title=f'{M(bal, L)} credit card: {M(p2 - p1, L)} more a month saves {M(i1 - i2, L)} 💳 #shorts',
        desc=f'{M(bal, L)} at 22% APR.\n{M(p1, L)}/month: {m1} months, {M(i1, L, 2)} interest.\n{M(p2, L)}/month: {m2} months, {M(i2, L, 2)} interest.',
        tags=['#creditcard', '#debtfree', '#personalfinance', '#money', '#debt'])


topic('en', 'cc', url='/finance-calculators.html', card='cc', tool='Credit Card Payoff Calculator', music='drama',
      kw=['credit card', 'debt', 'interest rates', 'fed'],
      variants=[(5000, 150, 250), (6000, 180, 300), (8000, 200, 350), (10000, 250, 400), (12000, 300, 500), (4000, 120, 200), (7000, 175, 300), (15000, 350, 600), (3000, 90, 150), (9000, 225, 400)],
      scenes=lambda v: [{'set': {'ccBalance': str(v[0]), 'ccApr': '22', 'ccPayment': str(v[1])}, 'focus': ['ccInterest'], 'read': ['ccMonths', 'ccInterest']},
                        {'set': {'ccPayment': str(v[2])}, 'focus': ['ccInterest'], 'read': ['ccMonths', 'ccInterest']}],
      beats=b_cc)


# ---- inflation
def b_if(a, R, L):
    fut = num(R(0, 'ifFuture'), L)
    buys = a * a / fut
    return dict(beats=[
        hook(f'{S(a, L)} sitting in cash? Inflation is eating it. Here is how much.', f'{M(a, L)} in cash', 'is losing value'),
        big(f'At 3% inflation, what costs {S(a, L)} today will cost {S(fut, L)} in 10 years.', 'Same things in 10 years cost', M(fut, L), 'red'),
        proof(L, 0, 'ifFuture', 'Straight from a real inflation calculator.'),
        big(f'So your {S(a, L)} will only buy about {S(buys, L)} worth of today\'s stuff.', 'What your cash really buys then', M(buys, L), 'red', 'at 3% inflation a year'),
        end(L, 'Inflation Calculator', 'Where do you keep your savings?')],
        title=f'{M(a, L)} in cash is really worth {M(buys, L)} in 10 years 😬 #shorts',
        desc=f'At 3% inflation a year, what costs {M(a, L)} today costs {M(fut, L)} in 10 years.\nSo {M(a, L)} in cash buys only about {M(buys, L)} of today\'s goods.',
        tags=['#inflation', '#savings', '#money', '#personalfinance', '#investing'])


topic('en', 'inflation', url='/finance-calculators.html', card='if', tool='Inflation Calculator', music='drama',
      kw=['inflation', 'cpi', 'prices', 'grocery prices'],
      variants=[10000, 5000, 20000, 50000, 25000, 15000, 1000, 100000, 30000, 8000],
      scenes=lambda a: [{'set': {'ifAmount': str(a), 'ifRate': '3', 'ifYears': '10'}, 'focus': ['ifFuture'], 'read': ['ifFuture', 'ifLoss']}],
      beats=b_if)


# ---- tip
def b_tip(v, R, L):
    bill, pct, ppl = v
    t15, t = num(R(0, 'tipAmount'), L), num(R(1, 'tipAmount'), L)
    tot, per = num(R(1, 'tipTotal'), L), num(R(1, 'tipPer'), L)
    return dict(beats=[
        hook(f'A {S(bill, L)} dinner for {ppl}. 15 or {pct}% tip? And who pays what?', f'{M(bill, L)} bill, {ppl} people', f'15% or {pct}% tip?'),
        vs(f'A 15% tip is {S2(t15)}. A {pct}% tip is {S2(t)}.', ('15% tip', M(t15, L, 2)), (f'{pct}% tip', M(t, L, 2))),
        proof(L, 1, 'tipPer', 'Done in two seconds with a tip calculator.'),
        big(f'With a {pct}% tip, the total is {S2(tot)}. That is {S2(per)} each.', 'Each person pays', M(per, L, 2), None, f'Total {M(tot, L, 2)} with a {pct}% tip'),
        end(L, 'Tip Calculator', 'How much do you usually tip?')],
        title=f'{M(bill, L)} bill split {ppl} ways with a {pct}% tip = {M(per, L, 2)} each 🍽️ #shorts',
        desc=f'{M(bill, L)} bill, {ppl} people.\n15% tip: {M(t15, L, 2)}. {pct}% tip: {M(t, L, 2)}.\nTotal {M(tot, L, 2)} → {M(per, L, 2)} each.',
        tags=['#tipping', '#tip', '#restaurant', '#money', '#lifehacks'])


topic('en', 'tip', url='/everyday-calculators.html', card='tip', tool='Tip Calculator', music='comedy',
      kw=['tipping', 'tip', 'restaurant', 'thanksgiving'],
      variants=[(85, 20, 4), (120, 18, 3), (64, 20, 2), (150, 22, 5), (45, 18, 2), (230, 20, 6), (98, 25, 4), (76, 18, 3), (180, 20, 4), (52, 20, 2)],
      scenes=lambda v: [{'set': {'tipBill': str(v[0]), 'tipPct': '15', 'tipPeople': str(v[2])}, 'focus': ['tipAmount'], 'read': ['tipAmount']},
                        {'set': {'tipPct': str(v[1])}, 'focus': ['tipPer'], 'read': ['tipAmount', 'tipTotal', 'tipPer']}],
      beats=b_tip)


# ---- unit price (big pack vs small pack)
def b_up(v, R, L):
    p1, w1, p2, w2 = v
    u1, u2 = num(R(0, 'upUnit1'), L), num(R(0, 'upUnit2'), L)
    small = u1 < u2
    pct = abs(u1 - u2) / max(u1, u2) * 100
    win = 'Small pack' if small else 'Big pack'
    return dict(beats=[
        hook('Is the big pack always cheaper? Not always. Look.', 'Big pack = cheaper?', 'Not always!'),
        vs(f'Small: {S2(p1)} for {w1} ounces. Big: {S2(p2)} for {w2} ounces. Per ounce, that is {S2(u1)} versus {S2(u2)}.',
           (f'Small: {M(p1, L, 2)} / {w1} oz', f'{M(u1, L, 2)}/oz'), (f'Big: {M(p2, L, 2)} / {w2} oz', f'{M(u2, L, 2)}/oz'), 'a' if small else 'b'),
        proof(L, 0, 'upUnit2', 'Checked with a unit price calculator.'),
        big(f'The {win.lower()} wins. About {pct:.0f}% cheaper per ounce.', 'Better deal', win, 'green', f'{pct:.0f}% cheaper per ounce'),
        end(L, 'Unit Price Calculator', 'Do you check the unit price when you shop?')],
        title=f'Big pack vs small pack: the {win.lower()} is {pct:.0f}% cheaper 🛒 #shorts',
        desc=f'Small: {M(p1, L, 2)} for {w1} oz = {M(u1, L, 2)}/oz.\nBig: {M(p2, L, 2)} for {w2} oz = {M(u2, L, 2)}/oz.\nAlways compare the unit price.',
        tags=['#shopping', '#savemoney', '#grocery', '#frugal', '#lifehacks'])


topic('en', 'unitprice', url='/everyday-calculators.html', card='up', tool='Unit Price Calculator', music='comedy',
      kw=['costco', 'walmart', 'shrinkflation', 'grocery prices', 'target'],
      variants=[(4.99, 12, 7.49, 20), (5.49, 16, 8.99, 24), (2.99, 10, 4.79, 15), (6.99, 24, 9.99, 32), (1.99, 6, 3.29, 12), (3.49, 8, 5.99, 16), (3.99, 12, 6.49, 18), (8.99, 30, 12.99, 40), (2.49, 7, 4.49, 14), (10.99, 48, 15.99, 64)],
      scenes=lambda v: [{'set': {'upPrice1': str(v[0]), 'upWeight1': str(v[1]), 'upPrice2': str(v[2]), 'upWeight2': str(v[3])}, 'focus': ['upUnit2'], 'read': ['upUnit1', 'upUnit2', 'upBetter']}],
      beats=b_up)


# ---- space heater electricity cost
def b_ec(v, R, L):
    w, h, pr = v
    kwh, cost = num(R(0, 'ecKwh'), L), num(R(0, 'ecCost'), L)
    return dict(beats=[
        hook(f'How much does a {w} watt space heater really cost to run?', 'Your space heater', 'costs WHAT?'),
        big(f'{h} hours a day for a month, at {pr * 100:.0f} cents per kilowatt hour: {S2(cost)}.', f'{w} W, {h} h a day, 30 days', M(cost, L, 2), 'red', f'{kwh:,.0f} kWh'),
        proof(L, 0, 'ecCost', 'Real numbers, from an electricity cost calculator.'),
        big(f'Over a 4 month winter, that is about {S(cost * 4, L)}.', 'One winter (4 months)', M(cost * 4, L), 'red', f'at {pr * 100:.0f}¢ per kWh'),
        end(L, 'Electricity Cost Calculator', 'How do you heat your home?')],
        title=f'A {w}W space heater {h}h a day costs {M(cost, L, 2)} a month 🔥 #shorts',
        desc=f'{w} W × {h} h a day × 30 days = {kwh:,.0f} kWh.\nAt {pr * 100:.0f}¢/kWh: {M(cost, L, 2)} a month, about {M(cost * 4, L)} a winter.',
        tags=['#electricbill', '#winter', '#spaceheater', '#savemoney', '#energy'])


topic('en', 'heater', url='/energy-calculators.html', card='ec', tool='Electricity Cost Calculator', music='drama',
      kw=['winter storm', 'snow', 'cold', 'electricity', 'power outage', 'blizzard'],
      variants=[(1500, 8, 0.17), (1500, 10, 0.16), (1500, 6, 0.25), (1500, 12, 0.15), (1000, 8, 0.2), (1500, 8, 0.3), (750, 10, 0.17), (1500, 5, 0.18), (1200, 8, 0.22), (1500, 4, 0.17)],
      scenes=lambda v: [{'set': {'ecPower': str(v[0]), 'ecHours': str(v[1]), 'ecDays': '30', 'ecPrice': str(v[2])}, 'focus': ['ecCost'], 'read': ['ecKwh', 'ecCost']}],
      beats=b_ec)


# ---- solar
def b_so(v, R, L):
    kw, cost, pr, use = v
    sav, pay, tot = num(R(0, 'soSavings'), L), num(R(0, 'soPayback'), L), num(R(0, 'soTotal'), L)
    return dict(beats=[
        hook(f'A {kw} kilowatt solar system for {S(cost, L)}. Is it worth it?', 'Solar panels:', 'worth it?'),
        vs(f'It costs {S(cost, L)}. At {pr * 100:.0f} cents per kilowatt hour, it saves about {S(sav, L)} a year.', ('System cost', M(cost, L)), ('Saves per year', M(sav, L)), 'b'),
        proof(L, 0, 'soPayback', 'Checked with a real solar calculator.'),
        big(f'It pays for itself in about {pay:g} years. Over 25 years, it saves about {S(tot, L)}.', 'Pays for itself in', f'{pay:g} years', 'green', f'25-year savings: {M(tot, L)}'),
        end(L, 'Solar Panel Savings Calculator', 'Would you put solar on your roof?')],
        title=f'{kw} kW solar for {M(cost, L)}: pays for itself in {pay:g} years ☀️ #shorts',
        desc=f'{kw} kW system, {M(cost, L)}, {use:,} kWh a year at {pr * 100:.0f}¢/kWh.\nSaves about {M(sav, L)} a year → payback {pay:g} years, about {M(tot, L)} over 25 years.\nEstimate only: real output depends on your roof and location.',
        tags=['#solar', '#solarpanels', '#energy', '#electricbill', '#savemoney'])


topic('en', 'solar', url='/energy-calculators.html', card='so', tool='Solar Panel Savings Calculator', music='upbeat',
      kw=['solar', 'tesla', 'electricity', 'energy prices'],
      variants=[(6, 18000, 0.17, 9000), (5, 15000, 0.15, 7500), (8, 22000, 0.2, 11000), (7, 19000, 0.25, 10000), (4, 12000, 0.3, 6000), (10, 28000, 0.14, 13000), (6, 15000, 0.22, 8500), (5, 13000, 0.18, 7000), (9, 25000, 0.16, 12000), (3, 9000, 0.35, 4500)],
      scenes=lambda v: [{'set': {'soSize': str(v[0]), 'soCost': str(v[1]), 'soPrice': str(v[2]), 'soUsage': str(v[3])}, 'focus': ['soPayback'], 'read': ['soSavings', 'soPayback', 'soTotal']}],
      beats=b_so)


# ---- calories (TDEE)
def b_cal(v, R, L):
    sx, age, ft, inch, lb = v
    who = 'man' if sx == 'm' else 'woman'
    keep, lose, bmr = num(R(0, 'clKeep'), L), num(R(0, 'clLose'), L), num(R(0, 'clBmr'), L)
    return dict(beats=[
        hook(f'A {age} year old {who}, {ft} foot {inch}, {lb} pounds. How many calories a day?', 'How many calories', 'do you REALLY need?'),
        big(f'Lightly active, about {keep:,.0f} calories a day keeps the weight the same.', f'{age}-year-old {who}, {ft}\'{inch}", {lb} lb', f'{keep:,.0f} kcal', None, 'per day to maintain weight'),
        proof(L, 0, 'clKeep', 'Calculated with the Mifflin-St Jeor formula.'),
        big(f'To lose about a pound a week: around {lose:,.0f}. At rest, the body burns {bmr:,.0f}. A rough estimate, not medical advice.', 'To lose about 1 lb a week', f'{lose:,.0f} kcal', 'green', f'Burned at rest: {bmr:,.0f} kcal'),
        end(L, 'Calorie Calculator', 'Guess your number, then check it!')],
        title=f'{ft}\'{inch}", {lb} lb: how many calories do you need? 🔥 #shorts',
        desc=f'{age}-year-old {who}, {ft} ft {inch} in, {lb} lb, lightly active:\nMaintain: about {keep:,.0f} kcal/day. Lose ~1 lb/week: about {lose:,.0f} kcal/day. BMR {bmr:,.0f} kcal.\nEstimate only, not medical advice.',
        tags=['#calories', '#weightloss', '#fitness', '#diet', '#health'])


topic('en', 'calories', url='/calorie-calculator.html', card='calories', tool='Calorie Calculator', music='calm',
      kw=['diet', 'ozempic', 'thanksgiving', 'christmas', 'weight loss', 'new year'],
      variants=[('m', 30, 5, 10, 180), ('f', 28, 5, 5, 150), ('m', 40, 6, 0, 210), ('f', 35, 5, 4, 170), ('m', 25, 5, 9, 165), ('f', 45, 5, 6, 160), ('m', 50, 5, 11, 200), ('f', 22, 5, 7, 135), ('m', 35, 6, 2, 230), ('f', 30, 5, 3, 140)],
      scenes=lambda v: [{'set': {'clSex': v[0], 'clAge': str(v[1]), 'clUnit': 'imperial', 'clFt': str(v[2]), 'clIn': str(v[3]), 'clLb': str(v[4]), 'clAct': '1.375'}, 'focus': ['clKeep'], 'read': ['clKeep', 'clLose', 'clBmr']}],
      beats=b_cal)


# ---- hourly to salary
def b_hr(w, R, L):
    ann, mon, ann50 = num(R(0, 'hrAnnual'), L), num(R(0, 'hrMonthly'), L), num(R(1, 'hrAnnual'), L)
    return dict(beats=[
        hook(f'{S(w, L)} an hour. How much is that a year?', f'{M(w, L)} an hour', '= how much a year?'),
        big(f'Full time, 40 hours a week, 52 weeks: {S(ann, L)} a year. About {S(mon, L)} a month, before tax.', '40 h a week, 52 weeks', M(ann, L), None, f'{M(mon, L)} a month before tax'),
        proof(L, 0, 'hrAnnual', 'Straight from an hourly to salary calculator.'),
        vs(f'But with 2 weeks of unpaid time off, it drops to {S(ann50, L)}.', ('52 weeks paid', M(ann, L)), ('50 weeks paid', M(ann50, L))),
        end(L, 'Hourly to Salary Calculator', 'Is that a good salary where you live?')],
        title=f'{M(w, L)} an hour = {M(ann, L)} a year 💵 #shorts',
        desc=f'{M(w, L)}/hour × 40 hours × 52 weeks = {M(ann, L)} a year ({M(mon, L, 2)} a month) before tax.\nWith 50 paid weeks: {M(ann50, L)}.',
        tags=['#salary', '#hourlywage', '#money', '#jobs', '#personalfinance'])


topic('en', 'hourly', url='/hourly-to-salary-calculator.html', card='hourly', tool='Hourly to Salary Calculator', music='upbeat',
      kw=['minimum wage', 'jobs report', 'salary', 'jobs'],
      variants=[15, 18, 20, 22, 30, 35, 40, 45, 50, 60],
      scenes=lambda w: [{'set': {'hrHourly': str(w), 'hrHours': '40', 'hrWeeks': '52'}, 'focus': ['hrAnnual'], 'read': ['hrAnnual', 'hrMonthly']},
                        {'set': {'hrWeeks': '50'}, 'focus': ['hrAnnual'], 'read': ['hrAnnual']}],
      beats=b_hr)


# ---- raise vs inflation
def b_sri(v, R, L):
    sal, r = v
    new, inc, real = num(R(0, 'sriNew'), L), num(R(0, 'sriInc'), L), num(R(0, 'sriReal'), L)
    return dict(beats=[
        hook(f'You got a {r:g}% raise. With 3% inflation, is it really a raise?', f'{r:g}% raise', 'or a pay CUT?'),
        big(f'On {S(sal, L)} a year, a {r:g}% raise means {S(inc, L)} more. New salary: {S(new, L)}.', f'New salary after a {r:g}% raise', M(new, L), None, f'+{M(inc, L)} a year'),
        proof(L, 0, 'sriReal', 'Checked with a salary increase calculator.'),
        big(f'After 3% inflation, your real raise is {real:.2f}%.', 'Real raise after 3% inflation', f'{real:.2f}%', 'red' if real <= 0 else 'green',
            'Prices rose faster than your pay' if real < 0 else ('Your buying power stayed the same' if real == 0 else 'Your buying power went up')),
        end(L, 'Salary Increase Calculator', 'Did your raise beat inflation this year?')],
        title=f'A {r:g}% raise with 3% inflation = {real:.2f}% real raise 😳 #shorts',
        desc=f'{M(sal, L)} salary + {r:g}% = {M(new, L)} (+{M(inc, L)}).\nWith 3% inflation the real change is {real:.2f}%.',
        tags=['#raise', '#salary', '#inflation', '#career', '#money'])


topic('en', 'raise', url='/salary-increase-calculator.html', card='sri', tool='Salary Increase Calculator', music='drama',
      kw=['raise', 'cpi', 'inflation', 'social security', 'cola'],
      variants=[(50000, 3), (60000, 2), (75000, 4), (45000, 3.5), (90000, 2.5), (55000, 5), (70000, 1.5), (40000, 2), (100000, 6), (65000, 4.5)],
      scenes=lambda v: [{'set': {'sriCur': str(v[0]), 'sriPer': 'year', 'sriType': 'pct', 'sriVal': str(v[1]), 'sriInfl': '3', 'sriYears': '5'}, 'focus': ['sriReal'], 'read': ['sriNew', 'sriInc', 'sriReal']}],
      beats=b_sri)


# ---- debt consolidation
def b_dcs(f, R, L):
    bal = round(5000 * f) + round(3000 * f) + round(4000 * f)
    ot, oi, ni, sv, npay = R(0, 'dcsOldTime').strip(), num(R(0, 'dcsOldInt'), L), num(R(0, 'dcsNewInt'), L), num(R(0, 'dcsSave'), L), num(R(0, 'dcsNewPay'), L)
    return dict(beats=[
        hook(f'{S(bal, L)} spread over 3 credit cards. Should you combine them into one loan?', f'{M(bal, L)} on 3 cards', 'One loan instead?'),
        vs(f'Keep paying the cards at 18 to 24%: {S(oi, L)} in interest over {ot}. One 11% loan for 3 years: {S(ni, L)}.',
           ('Keep paying the cards', M(oi, L)), ('One 11% loan', M(ni, L)), 'b'),
        proof(L, 0, 'dcsSave', 'Real numbers, from a debt consolidation calculator.'),
        big(f'You save about {S(sv, L)}, even after a 3% fee. The new payment is {S(npay, L)} a month.', 'You save', M(sv, L), 'green', f'New payment {M(npay, L)}/mo'),
        end(L, 'Debt Consolidation Calculator', 'Would you consolidate your cards?')],
        title=f'{M(bal, L)} on 3 credit cards: one loan saves {M(sv, L)} 💳 #shorts',
        desc=f'Cards at 24%, 21% and 18% APR: {M(oi, L)} interest ({ot}).\nOne 11% 3-year loan (3% fee): {M(ni, L)} interest, {M(npay, L, 2)} a month.\nSaves about {M(sv, L)}.',
        tags=['#debtfree', '#creditcard', '#debt', '#personalfinance', '#money'])


topic('en', 'debtcons', url='/debt-consolidation-calculator.html', card='dcs', tool='Debt Consolidation Calculator', music='drama',
      kw=['debt', 'credit card', 'personal loan'],
      variants=[1, 0.6, 0.8, 1.2, 1.5, 0.5, 0.9, 1.3, 0.7, 2],
      scenes=lambda f: [{'set': {'dcsB1': str(round(5000 * f)), 'dcsR1': '24', 'dcsP1': str(round(150 * f)), 'dcsB2': str(round(3000 * f)), 'dcsR2': '21', 'dcsP2': str(round(90 * f)),
                                 'dcsB3': str(round(4000 * f)), 'dcsR3': '18', 'dcsP3': str(round(120 * f)), 'dcsRate': '11', 'dcsTerm': '3', 'dcsFee': '3'}, 'focus': ['dcsSave'],
                         'read': ['dcsOldTime', 'dcsOldInt', 'dcsNewPay', 'dcsNewInt', 'dcsSave']}],
      beats=b_dcs)


# ---- extra mortgage payment
def b_mpo(v, R, L):
    bal, ex = v
    pay, saved, isave = num(R(0, 'mpoPay'), L), R(0, 'mpoSaved').strip(), num(R(0, 'mpoIntSave'), L)
    return dict(beats=[
        hook(f'Just {S(ex, L)} extra a month on your mortgage. Watch what happens.', f'Just {M(ex, L)} extra', 'a month...'),
        vs(f'{S(bal, L)} at 6.5% for 30 years: {S(pay, L)} a month. Add {S(ex, L)}: {S(pay + ex, L)}.', ('Normal payment', M(pay, L) + '/mo'), (f'+{M(ex, L)} extra', M(pay + ex, L) + '/mo')),
        proof(L, 0, 'mpoIntSave', 'Real numbers, from a mortgage payoff calculator.'),
        big(f'You save {S(isave, L)} in interest, and you are debt free {saved} sooner.', 'Interest you save', M(isave, L), 'green', f'Mortgage-free {saved} sooner'),
        end(L, 'Mortgage Payoff Calculator', 'Would you pay extra, or invest the money?')],
        title=f'{M(ex, L)} extra a month saves {M(isave, L)} on a {M(bal, L)} mortgage 🏠 #shorts',
        desc=f'{M(bal, L)} at 6.5%, 30 years: {M(pay, L, 2)} a month.\n+{M(ex, L)}/month → {M(isave, L)} less interest, paid off {saved} sooner.',
        tags=['#mortgage', '#debtfree', '#homeowner', '#personalfinance', '#money'])


topic('en', 'payoff', url='/mortgage-payoff-calculator.html', card='mpo', tool='Mortgage Payoff Calculator', music='upbeat',
      kw=['mortgage', 'mortgage rates', 'housing'],
      variants=[(300000, 200), (250000, 100), (400000, 300), (350000, 250), (200000, 150), (500000, 500), (450000, 200), (320000, 100), (280000, 300), (600000, 400)],
      scenes=lambda v: [{'set': {'mpoBal': str(v[0]), 'mpoRate': '6.5', 'mpoLeft': '30', 'mpoExtra': str(v[1]), 'mpoLump': '0'}, 'focus': ['mpoIntSave'], 'read': ['mpoPay', 'mpoSaved', 'mpoIntSave']}],
      beats=b_mpo)


# ---- refinance
def b_rfi(v, R, L):
    bal, o, n = v
    op, np_, brk, net = num(R(0, 'rfiOldPay'), L), num(R(0, 'rfiNewPay'), L), round(num(R(0, 'rfiBreak'), L)), num(R(0, 'rfiNet'), L)
    return dict(beats=[
        hook(f'Refinance from {o:g}% to {n:g}%? Here is the real math.', f'Refinance {o:g}% → {n:g}%?', 'Do the math'),
        vs(f'{S(bal, L)}, 25 years left. At {o:g}%: {S(op, L)} a month. At {n:g}%: {S(np_, L)}.', (f'At {o:g}%', M(op, L) + '/mo'), (f'At {n:g}%', M(np_, L) + '/mo'), 'b'),
        proof(L, 0, 'rfiNet', 'Real numbers, from a refinance calculator.'),
        big(f'{S(5000, L)} closing costs are paid back in {brk} months. After that you save {S(net, L)} over the loan.', 'Saved over the loan, after costs', M(net, L), 'green' if net > 0 else 'red', f'Closing costs back in {brk} months'),
        end(L, 'Refinance Calculator', 'At what rate would you refinance?')],
        title=f'Refinance {o:g}% → {n:g}% on {M(bal, L)}: saves {M(net, L)} 🏠 #shorts',
        desc=f'{M(bal, L)}, 25 years left.\n{o:g}%: {M(op, L, 2)}/month. {n:g}%: {M(np_, L, 2)}/month.\nClosing costs $5,000 → break-even in {brk} months, net saving {M(net, L)}.',
        tags=['#refinance', '#mortgage', '#mortgagerates', '#homeowner', '#money'])


topic('en', 'refi', url='/refinance-calculator.html', card='rfi', tool='Refinance Calculator', music='upbeat',
      kw=['refinance', 'mortgage rates', 'fed', 'rate cut', 'interest rates'],
      variants=[(300000, 7.5, 6.25), (250000, 7.25, 6.5), (400000, 7.8, 6.4), (350000, 7, 6), (200000, 7.5, 6.75), (500000, 7.2, 6.2), (450000, 6.9, 6.1), (320000, 7.6, 6.6), (280000, 7.4, 5.9), (600000, 7.1, 6.3)],
      scenes=lambda v: [{'set': {'rfiBal': str(v[0]), 'rfiRate': str(v[1]), 'rfiLeft': '25', 'rfiNewRate': str(v[2]), 'rfiNewTerm': '25', 'rfiCost': '5000'}, 'focus': ['rfiNet'], 'read': ['rfiOldPay', 'rfiNewPay', 'rfiBreak', 'rfiNet']}],
      beats=b_rfi)


# ---- rent vs buy
def b_rvb(v, R, L):
    pr, rent = v
    bw, rw = num(R(0, 'rvbBuyW'), L), num(R(0, 'rvbRentW'), L)
    buy = bw > rw
    return dict(beats=[
        hook(f'Rent for {S(rent, L)} a month, or buy a {S(pr, L)} home? After 7 years, who is richer?', 'Rent or buy?', f'{M(pr, L)} vs {M(rent, L)}/mo'),
        vs(f'Buy with 20% down at 6.5%: about {S(bw, L)} of wealth after 7 years. Rent and invest the difference: about {S(rw, L)}.',
           ('Buy: wealth after 7 yrs', M(bw, L)), ('Rent + invest', M(rw, L)), 'a' if buy else 'b'),
        proof(L, 0, 'rvbBuyW', 'Real numbers, from a rent versus buy calculator.'),
        big(f'{"Buying" if buy else "Renting"} wins by about {S(abs(bw - rw), L)}, with these assumptions.', 'Winner after 7 years', 'Buying' if buy else 'Renting', 'green', f'by {M(abs(bw - rw), L)}'),
        end(L, 'Rent vs Buy Calculator', 'Rent or buy: what would you do?')],
        title=f'Rent {M(rent, L)} or buy {M(pr, L)}? After 7 years {"buying" if buy else "renting"} wins 🏠 #shorts',
        desc=f'{M(pr, L)} home, 20% down, 6.5% 30-year vs {M(rent, L)} rent.\nAfter 7 years: buy {M(bw, L)}, rent + invest {M(rw, L)}.\nAssumptions: 3% home growth, 3% rent increases, 5% investment return, 1.5% owner costs, 3% buy / 6% sell costs.',
        tags=['#rentvsbuy', '#realestate', '#homebuying', '#renting', '#money'])


topic('en', 'rentbuy', url='/rent-vs-buy-calculator.html', card='rvb', tool='Rent vs Buy Calculator', music='drama',
      kw=['rent', 'housing market', 'home prices', 'housing'],
      variants=[(400000, 2200), (350000, 2000), (500000, 2600), (300000, 1800), (600000, 2900), (450000, 2500), (250000, 1600), (550000, 2400), (380000, 2300), (700000, 3200)],
      scenes=lambda v: [{'set': {'rvbPrice': str(v[0]), 'rvbDown': '20', 'rvbRate': '6.5', 'rvbTerm': '30', 'rvbRent': str(v[1]), 'rvbApp': '3', 'rvbRentUp': '3', 'rvbInv': '5', 'rvbOwn': '1.5',
                                 'rvbBuyC': '3', 'rvbSellC': '6', 'rvbYears': '7'}, 'focus': ['rvbBuyW'], 'read': ['rvbBuyW', 'rvbRentW']}],
      beats=b_rvb)


# ---- real APR of a dealer offer
def b_irc(v, R, L):
    pr, n, pay = v
    apr, intr = num(R(0, 'ircApr'), L), num(R(0, 'ircInt'), L)
    return dict(beats=[
        hook(f'The dealer says: only {S(pay, L)} a month! What is the real interest rate?', 'Dealer: only', f'{M(pay, L)} a month!'),
        big(f'Borrow {S(pr, L)}, pay {S(pay, L)} for {n} months. The real rate is {apr:.1f}% APR.', f'{M(pr, L)}, {n} payments of {M(pay, L)}', f'{apr:.1f}% APR', 'red'),
        proof(L, 0, 'ircApr', 'Calculated from the payment with an interest rate calculator.'),
        big(f'You pay {S(intr, L)} in interest. {S(pay * n, L)} in total.', 'Total interest you pay', M(intr, L), 'red', f'Total {M(pay * n, L)}'),
        end(L, 'Interest Rate Calculator', 'Do you check the APR before you sign?')],
        title=f'{M(pay, L)} a month for {n} months on {M(pr, L)} = {apr:.1f}% APR 😳 #shorts',
        desc=f'Loan {M(pr, L)}, {n} payments of {M(pay, L)}.\nReal rate {apr:.2f}% APR, interest {M(intr, L)}, total {M(pay * n, L)}.',
        tags=['#carloan', '#apr', '#cars', '#personalfinance', '#money'])


topic('en', 'apr', url='/interest-rate-calculator.html', card='irc', tool='Interest Rate Calculator', music='drama',
      kw=['car', 'auto loan', 'dealer', 'car prices', 'tesla'],
      variants=[(30000, 72, 550), (25000, 60, 520), (20000, 48, 500), (35000, 72, 640), (40000, 84, 650), (15000, 36, 480), (28000, 60, 590), (45000, 72, 820), (22000, 60, 470), (18000, 48, 450)],
      scenes=lambda v: [{'set': {'ircMode': 'pay', 'ircP': str(v[0]), 'ircN': str(v[1]), 'ircPay': str(v[2])}, 'focus': ['ircApr'], 'read': ['ircApr', 'ircInt']}],
      beats=b_irc)


# ---- stacked discounts
def b_dc(v, R, L):
    p, a, b = v
    f1, f2 = num(R(0, 'dcFinal'), L), num(R(1, 'dcFinal'), L)
    real = 100 - f2 / p * 100
    return dict(beats=[
        hook(f'{a}% off, plus an extra {b}% off. That is {a + b}% off, right? No!', f'{a}% + {b}% off', f'= {a + b}%? NO!'),
        vs(f'{S2(p)} item. After {a}% off: {S2(f1)}. The extra {b}% comes off {S2(f1)}, so you pay {S2(f2)}.', (f'After {a}% off', M(f1, L, 2)), (f'After extra {b}%', M(f2, L, 2)), 'b'),
        proof(L, 1, 'dcFinal', 'Checked with a discount calculator.'),
        big(f'So the real discount is {real:.0f}%, not {a + b}%.', 'Real discount', f'{real:.0f}%', 'green', f'not {a + b}%'),
        end(L, 'Discount Calculator', 'Did a sale ever trick you like this?')],
        title=f'{a}% + {b}% off = {real:.0f}% off, not {a + b}% 🛍️ #shorts',
        desc=f'{M(p, L, 2)} → {a}% off = {M(f1, L, 2)} → extra {b}% off = {M(f2, L, 2)}.\nThe second discount comes off the already reduced price: real discount {real:.0f}%.',
        tags=['#sale', '#blackfriday', '#shopping', '#savemoney', '#deals'])


topic('en', 'discount', url='/discount-calculator.html', card='dc', tool='Discount Calculator', music='comedy',
      kw=['black friday', 'cyber monday', 'sale', 'amazon', 'christmas', 'boxing day'],
      variants=[(120, 30, 20), (80, 40, 25), (200, 50, 20), (60, 25, 10), (150, 30, 30), (300, 40, 20), (90, 50, 50), (250, 35, 15), (45, 20, 20), (500, 60, 25)],
      scenes=lambda v: [{'set': {'dcPrice': str(v[0]), 'dcPct': str(v[1])}, 'focus': ['dcFinal'], 'read': ['dcFinal']},
                        {'set': {'dcPrice': f'{v[0] * (100 - v[1]) / 100:g}', 'dcPct': str(v[2])}, 'focus': ['dcFinal'], 'read': ['dcFinal']}],
      beats=b_dc)


# ---- annuity payout (retirement income)
def b_anp(v, R, L):
    pr, r, y = v
    pay, tot, intr = num(R(0, 'anpPay'), L), num(R(0, 'anpTotal'), L), num(R(0, 'anpInt'), L)
    return dict(beats=[
        hook(f'You retire with {S(pr, L)}. How much can you take out every month?', f'{M(pr, L)} saved', '= how much a month?'),
        big(f'At {r:g}% a year, for {y} years: {S(pay, L)} a month.', f'Monthly income for {y} years at {r:g}%', M(pay, L)),
        proof(L, 0, 'anpPay', 'Real numbers, from an annuity payout calculator.'),
        big(f'In total you get {S(tot, L)}. {S(intr, L)} of that is interest. Example only, not financial advice.', 'Total paid out', M(tot, L), 'green', f'{M(intr, L)} of it is interest'),
        end(L, 'Annuity Payout Calculator', 'How much do you think you need to retire?')],
        title=f'{M(pr, L)} saved = {M(pay, L)} a month for {y} years 👴 #shorts',
        desc=f'{M(pr, L)} at {r:g}% a year, paid out monthly for {y} years: {M(pay, L, 2)} a month.\nTotal {M(tot, L)}, of which {M(intr, L)} interest. Example only, not financial advice.',
        tags=['#retirement', '#annuity', '#investing', '#personalfinance', '#401k'])


topic('en', 'annuity', url='/annuity-payout-calculator.html', card='anp', tool='Annuity Payout Calculator', music='calm',
      kw=['retirement', 'social security', '401k', 'pension'],
      variants=[(500000, 5, 25), (300000, 5, 20), (1000000, 5, 30), (250000, 4, 20), (750000, 5, 25), (400000, 6, 25), (200000, 5, 15), (600000, 4.5, 30), (1500000, 5, 30), (100000, 5, 10)],
      scenes=lambda v: [{'set': {'anpMode': 'pay', 'anpPrin': str(v[0]), 'anpRate': str(v[1]), 'anpFreq': '12', 'anpTime': 'e', 'anpYears': str(v[2])}, 'focus': ['anpPay'], 'read': ['anpPay', 'anpTotal', 'anpInt']}],
      beats=b_anp)

ORDER_EN = ['discount', 'heater', 'mortgage', 'cc', 'calories', 'hourly', 'inflation', 'carloan', 'tip', 'refi', 'compound', 'unitprice', 'raise', 'bmi',
            'payoff', 'debtcons', 'rentbuy', 'apr', 'downpay', 'solar', 'annuity', 'rental']
