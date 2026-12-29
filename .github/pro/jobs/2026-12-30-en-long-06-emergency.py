# 2026-12-30-en-long-06-emergency: written + fact-checked 30 Dec 2026 (numbers verified on the live calculator). Format: step-by-step build with growth curve + coverage scale, channel voice.
CLIPS = [
 "How big should your emergency fund be? Not a random number like one thousand dollars. It depends on one thing: what your life costs each month. In this video we'll calculate it step by step with a free emergency fund calculator, see how long it takes to build, and look at the mistake that makes it take years longer. Step one: add up only your essentials. Here's our example. Rent, one thousand five hundred dollars. Utilities and phone, two hundred and fifty. Groceries, five hundred. Transportation, three hundred and fifty. Insurance and health, three hundred. Minimum debt payments, two hundred. And other essentials, one hundred. That's three thousand two hundred dollars a month. Notice what's not on the list: streaming, eating out, shopping. In a real emergency, those get cut first.",
 "Step two: choose how many months. The common rule of thumb is three to six months. Three months of essentials is nine thousand six hundred dollars. Six months is nineteen thousand two hundred. Pick the higher end if your income is irregular, if you're the only earner, or if your job would be hard to replace. Step three: see where you stand. Say you already have two thousand dollars saved. That covers just over half a month, zero point six months. For the three month target, you still need seven thousand six hundred. Saving four hundred dollars a month, that takes about nineteen months. For the six month target, you need seventeen thousand two hundred, and at four hundred a month that's about forty three months. That's more than three and a half years.",
 "Here's the fix. The amount you save each month matters more than anything else. Raise it from four hundred to six hundred dollars, and the six month goal drops from about forty three months to about twenty nine. That's fourteen months sooner. And the most common mistake? Waiting until you have a big amount before you start. Start small, and set up an automatic transfer on payday, so the money moves before you can spend it. Keep the fund in a separate savings account you can reach quickly, not in stocks, because an emergency doesn't wait for the market to recover. Quick recap. Essentials in our example: three thousand two hundred a month. Three months: nine thousand six hundred. Six months: nineteen thousand two hundred. Four hundred a month gets you there in about forty three months, six hundred in about twenty nine. Calculate your own number with the free emergency fund calculator at calcrely dot com. If this helped, subscribe, and tell us in the comments: how many months do you have saved right now?"
]
LANG = 'en'; VOICE = 'en-US-BrianMultilingualNeural'; RATE = '+2%'; MUSIC = 'upbeat'
THEME = dict(acc=(56, 189, 248), acc2=(250, 204, 21), bg1=(6, 16, 28), bg2=(14, 34, 56), on_acc=(4, 20, 34))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/emergency-fund-calculator'
P = 'emergency-fund-calculator.html'
B = dict(efcHousing=1500, efcUtil=250, efcFood=500, efcTrans=350, efcIns=300, efcDebt=200, efcOther=100, efcHave=2000)
def S(n, months, save, exp): return dict(name=n, url=P, box='efc', inputs=dict(B, efcMonths=months, efcSave=save), expect=exp)
SHOTS = [S('en_e1', 3, 400, ['3,200', '9,600', '7,600', '0.6', 'about 19 months']), S('en_e2', 6, 400, ['19,200', '17,200', 'about 43 months']),
         S('en_e3', 6, 600, ['17,200', 'about 29 months'])]
FY = 0.6
X = list(range(0, 46)); Y = [min(2000 + 400 * m, 19200) for m in X]
N0 = lambda v: f'{v:.0f}'
SCENES = [
 dict(type='title', clip=0, at=None, title='How Big Should Your Emergency Fund Be?', sub='Step by step, with a free calculator'),
 dict(type='statement', clip=0, at='It depends on one thing', text='Your target = monthly essentials × months', hl=-1, sub='Not a random $1,000'),
 dict(type='list', clip=0, at="In this video we'll calculate", title="What we'll calculate", items=['Your monthly essentials', '3 vs 6 months', 'How long it takes', 'The mistake that costs years']),
 dict(type='chapter', clip=0, at='Step one', num=1, kicker='STEP 1', title='Add up only essentials', label='1 · Essentials'),
 dict(type='list', clip=0, at="Here's our example", title='Essentials per month', items=[
   dict(text='Rent · $1,500', at='Rent, one'), dict(text='Utilities & phone · $250', at='Utilities and phone'), dict(text='Groceries · $500', at='Groceries, five'),
   dict(text='Transportation · $350', at='Transportation, three'), dict(text='Insurance & health · $300', at='Insurance and health'),
   dict(text='Minimum debt payments · $200', at='Minimum debt payments'), dict(text='Other essentials · $100', at='And other essentials')]),
 dict(type='counter', clip=0, at="That's three thousand two hundred", label='Essentials per month', value=3200, color='acc', sub='Our example'),
 dict(type='statement', clip=0, at="Notice what's not on the list", text='Not on the list: streaming, eating out, shopping', hl=-1, sub='They get cut first in an emergency'),
 dict(type='chapter', clip=1, at='Step two', num=2, kicker='STEP 2', title='3 or 6 months?', label='2 · How many months'),
 dict(type='compare', clip=1, at='Three months of essentials', a=dict(label='3 months', value=9600, color='acc'), b=dict(label='6 months', value=19200, color='acc2', sub='Rule of thumb: 3 to 6 months')),
 dict(type='statement', clip=1, at='Pick the higher end', text='Irregular income or the only earner? Aim higher', hl=-1, sub='Same if your job is hard to replace'),
 dict(type='chapter', clip=1, at='Step three', num=3, kicker='STEP 3', title='Where you stand', label='3 · Where you stand'),
 dict(type='scale', clip=1, at='That covers just over half a month', title='Months your savings cover today', lo=0, hi=6, ticks=[0, 1, 2, 3, 4, 5, 6],
      zones=[(0, 1, 'red', 'Under 1 month'), (1, 3, 'acc', 'Building'), (3, 6, 'acc2', 'Target zone: 3 to 6 months')], mark=0.6, mfmt=lambda v: f'{v:.1f}'),
 dict(type='shot', clip=1, at='For the three month target', img='en_e1', cap='3-month target: $7,600 to go · about 19 months at $400', url=URL, fy=FY),
 dict(type='curve', clip=1, at='For the six month target', title='Saving $400 a month, starting at $2,000', x=X, y=Y, ymax=20000, xt=[0, 12, 24, 36, 43],
      xfmt=lambda v: f'Month {v}', yfmt=lambda v: '$' + f'{v / 1000:.0f}k', draw=5, marks=[(19, '$9,600'), (43, '$19,200')]),
 dict(type='shot', clip=1, at="That's more than three and a half years", img='en_e2', cap='6-month target: $17,200 to go · about 43 months', url=URL, fy=FY),
 dict(type='chapter', clip=2, at="Here's the fix", num=4, kicker='THE FIX', title='Save more each month', label='4 · The fix'),
 dict(type='shot', clip=2, at='Raise it from four hundred', img='en_e3', cap='$600 a month: 6-month goal in about 29 months', url=URL, fy=FY),
 dict(type='compare', clip=2, at="That's fourteen months sooner", a=dict(label='$400/month · months', value=43, fmt=N0, color='red'), b=dict(label='$600/month · months', value=29, fmt=N0, color='acc2', sub='14 months sooner')),
 dict(type='list', clip=2, at='And the most common mistake', title='Avoid the big mistake', label='5 · Tips', items=[
   dict(text='Start small, start now', at='Start small'), dict(text='Automatic transfer on payday', at='set up an automatic transfer'),
   dict(text='Separate savings account, not stocks', at='Keep the fund')]),
 dict(type='list', clip=2, at='Quick recap', title='Recap', label='Recap', items=[
   dict(text='Essentials: $3,200 a month', at='Essentials in our example'), dict(text='3 months: $9,600', at='Three months: nine'),
   dict(text='6 months: $19,200', at='Six months: nineteen'), dict(text='$400/mo: ~43 months · $600/mo: ~29', at='Four hundred a month gets')]),
 dict(type='cta', clip=2, at='Calculate your own number', label='Your turn', head='Find your emergency fund number', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='EMERGENCY FUND', size=80, color=(255, 255, 255), y=60, font='en'), dict(t='HOW MUCH?', size=80, color=(56, 189, 248), y=160, font='en'),
                    dict(t='$19,200', size=180, color=(250, 204, 21), y=250, font='num')],
             badge=dict(t='3 STEPS · REAL CALCULATOR', fill=(56, 189, 248), color=(4, 20, 34), size=42))
META = dict(at='2026-12-30 21:30', chap_first='Intro',
 title='How Big Should Your Emergency Fund Be? Calculate It in 3 Steps',
 desc="""How much should you keep in an emergency fund? We calculate it step by step, with every number from a free emergency fund calculator:

🧾 Monthly essentials in our example: $3,200 (rent $1,500, utilities $250, groceries $500, transportation $350, insurance $300, minimum debt payments $200, other $100)
3️⃣ 3-month target: $9,600 · 6-month target: $19,200
💰 Starting with $2,000 saved (0.6 months covered), saving $400/month: about 19 months to the 3-month target, about 43 months to the 6-month target
🚀 Saving $600/month instead: about 29 months to the 6-month target (14 months sooner)

🧮 Free emergency fund calculator (no sign-up):
https://calcrely.com/emergency-fund-calculator.html

⏱️ Chapters:
{CH}

Example only; your essentials and the right number of months depend on your situation. Educational, not financial advice.

How many months do you have saved? 👇

#emergencyfund #personalfinance #savingmoney #budgeting #calcrely""",
 tags=['emergency fund', 'how much emergency fund', 'emergency fund calculator', '3 to 6 months expenses', 'saving money', 'personal finance', 'budgeting', 'financial safety net', 'money tips', 'calcrely'],
 link='https://calcrely.com/emergency-fund-calculator.html', hashtags=['#emergencyfund', '#personalfinance', '#savingmoney', '#budgeting', '#calcrely'])
