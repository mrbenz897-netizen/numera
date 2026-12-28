# 2026-12-29-en-long-05-debt: written + fact-checked 29 Dec 2026 (numbers verified on the live calculator)
CLIPS = [
 "Five thousand dollars on a credit card. If you only pay the minimum, how long until it's gone? Almost forty four years. In this video I'll show you that trap, then the two most popular ways to get out of debt, the snowball and the avalanche, with real numbers, and which one saves you more. Every number comes from a free debt payoff calculator, so you can check it yourself. Here's the minimum payment trap. A five thousand dollar balance at twenty percent APR, with a minimum payment of two percent of the balance, never less than twenty five dollars. It takes five hundred and twenty four months to pay off. That's almost forty four years. And the total interest is twenty thousand two hundred and ten dollars. In total you pay back more than five times what you borrowed. Why? Because the minimum shrinks as your balance shrinks, so you're always paying mostly interest.",
 "Now let's get out. Here's a typical mix of three debts. A credit card with six thousand dollars at twenty four percent, minimum one hundred and eighty. A personal loan with three thousand dollars at nine percent, minimum one hundred. And a store card with nine hundred dollars at nineteen percent, minimum thirty five. Nine thousand nine hundred dollars in total, and three hundred and fifteen dollars a month in minimums. If you keep paying just those three hundred and fifteen dollars, you're debt free in forty six months, and you pay four thousand three hundred and two dollars in interest. Now add two hundred dollars a month. That's where the two methods come in. The avalanche sends the extra money to the highest interest rate first, the twenty four percent card. You're debt free in twenty three months, and the interest drops to one thousand eight hundred and fifty five dollars. The snowball sends it to the smallest balance first, the nine hundred dollar store card. You're debt free in twenty four months, with two thousand two hundred and sixty two dollars in interest.",
 "So the avalanche wins by four hundred and seven dollars and one month. Mathematically, it's the cheapest. But the snowball has one big advantage: you clear your first debt in just a few months, and that quick win keeps many people going. The best method is the one you actually stick with. And look at the bigger lesson. That extra two hundred dollars a month cut your time from forty six months to twenty three, and saved about two thousand four hundred and forty seven dollars in interest. Three tips to start this month. First, list every debt with its balance, rate and minimum. Second, find your extra amount, even fifty dollars helps. Third, stop adding new charges to the cards you're paying off. Here's the recap. Minimum payments only: almost forty four years on one card. Three debts with no extra: forty six months. Add two hundred a month: twenty three months with the avalanche, twenty four with the snowball. Plan your own payoff with the free debt payoff calculator at calcrely dot com. If this helped, subscribe, and tell me in the comments: snowball or avalanche?"
]
LANG = 'en'; VOICE = 'en-US-AvaMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(167, 139, 250), acc2=(52, 211, 153), bg1=(14, 10, 28), bg2=(32, 24, 60), on_acc=(18, 10, 40))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/debt-snowball-calculator'
P = 'debt-snowball-calculator.html'
D3 = dict(dsnB1=6000, dsnR1=24, dsnM1=180, dsnB2=3000, dsnR2=9, dsnM2=100, dsnB3=900, dsnR3=19, dsnM3=35)
def S(n, x, m, exp): return dict(name=n, url=P, box='dsn', inputs=dict(D3, dsnX=x, dsnMeth=m), expect=exp)
SHOTS = [dict(name='en_d0', url=P, box='mnx', inputs={'mnxB': 5000, 'mnxR': 20, 'mnxP': 2, 'mnxF': 25}, expect=['524', '20,209.99', '25,209.99']),
         S('en_d1', 0, 'aval', ['46', '4,301.72']), S('en_d2', 200, 'aval', ['23', '1,855.05', '406.99']), S('en_d3', 200, 'snow', ['24', '2,262.04'])]
FY = 0.6
SCENES = [
 dict(type='title', clip=0, at=None, title='Snowball vs Avalanche: Which Gets You Out of Debt Faster?', sub='Real numbers from a free debt payoff calculator'),
 dict(type='statement', clip=0, at='Almost forty four years.', text='$5,000 on a card, minimum payments only: almost 44 years', hl=-1, sub='The minimum payment trap'),
 dict(type='list', clip=0, at='In this video', title="What you'll see", items=['The minimum payment trap', 'Snowball vs avalanche', 'What $200 extra does', '3 tips to start']),
 dict(type='chapter', clip=0, at="Here's the minimum payment trap", num=1, kicker='THE TRAP', title='Paying only the minimum', label='1 · Minimum payment trap'),
 dict(type='shot', clip=0, at='It takes five hundred', img='en_d0', cap='$5,000 at 20%, 2% minimum: 524 months', url=URL, fy=FY),
 dict(type='counter', clip=0, at='And the total interest', label='Total interest · minimum payments only', value=20209.99, fmt=lambda v: '$' + f'{v:,.2f}', color='red', sub='On a $5,000 balance'),
 dict(type='chapter', clip=1, at="Now let's get out", num=2, kicker='THE PLAN', title='3 debts, $9,900', label='2 · Three debts'),
 dict(type='list', clip=1, at="Here's a typical mix", title='The debts', items=[
   dict(text='Card: $6,000 at 24% · min $180', at='A credit card with'), dict(text='Loan: $3,000 at 9% · min $100', at='A personal loan'),
   dict(text='Store card: $900 at 19% · min $35', at='And a store card')]),
 dict(type='shot', clip=1, at='If you keep paying just', img='en_d1', cap='$315/month, no extra: 46 months · $4,302 interest', url=URL, fy=FY),
 dict(type='chapter', clip=1, at='Now add two hundred', num=3, kicker='+$200 A MONTH', title='Avalanche vs snowball', label='3 · Avalanche vs snowball'),
 dict(type='shot', clip=1, at='The avalanche sends', img='en_d2', cap='Avalanche: 23 months · $1,855 interest', url=URL, fy=FY),
 dict(type='shot', clip=1, at='The snowball sends', img='en_d3', cap='Snowball: 24 months · $2,262 interest', url=URL, fy=FY),
 dict(type='compare', clip=2, at='So the avalanche wins', a=dict(label='Avalanche · interest', value=1855, color='acc2'), b=dict(label='Snowball · interest', value=2262, color='acc', sub='Avalanche saves $407 and 1 month')),
 dict(type='statement', clip=2, at='The best method is', text='The best method is the one you stick with', hl=-1, sub='Snowball = quick wins · Avalanche = lowest cost'),
 dict(type='compare', clip=2, at='That extra two hundred', a=dict(label='No extra · months', value=46, fmt=lambda v: f'{v:.0f}', color='red'), b=dict(label='+$200 · months', value=23, fmt=lambda v: f'{v:.0f}', color='acc2', sub='About $2,447 less interest')),
 dict(type='list', clip=2, at='Three tips', title='Start this month', label='4 · 3 tips', items=[
   dict(text='List every debt: balance, rate, minimum', at='First, list'), dict(text='Find your extra, even $50', at='Second, find'),
   dict(text='Stop adding new charges', at='Third, stop')]),
 dict(type='list', clip=2, at="Here's the recap", title='Recap', label='Recap', items=[
   dict(text='Minimums only: almost 44 years', at='Minimum payments only'), dict(text='No extra: 46 months', at='Three debts with no extra'),
   dict(text='+$200 avalanche: 23 months', at='Add two hundred a month'), dict(text='+$200 snowball: 24 months', at='twenty four with the snowball')]),
 dict(type='cta', clip=2, at='Plan your own payoff', label='Your turn', head='Plan your debt-free date', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='$5,000 CARD.', size=76, color=(255, 255, 255), y=60, font='en'), dict(t='MINIMUM ONLY?', size=76, color=(167, 139, 250), y=155, font='en'),
                    dict(t='44 YEARS', size=190, color=(244, 80, 80), y=240, font='num')],
             badge=dict(t='SNOWBALL vs AVALANCHE · REAL NUMBERS', fill=(52, 211, 153), color=(4, 24, 18), size=42))
META = dict(at='2026-12-29 21:30', chap_first='Intro',
 title='Snowball vs Avalanche: How to Get Out of Debt Faster (Real Numbers)',
 desc="""$5,000 on a credit card, minimum payments only: almost 44 years. Here's how to get out faster, with every number from a free debt payoff calculator:

⚠️ $5,000 at 20% APR, 2% minimum ($25 floor): 524 months · $20,209.99 interest
💳 3 debts ($6,000 at 24%, $3,000 at 9%, $900 at 19%), $315/month: 46 months · $4,301.72 interest
❄️ Snowball, +$200/month: 24 months · $2,262.04 interest
🏔️ Avalanche, +$200/month: 23 months · $1,855.05 interest (saves $406.99)
✅ The extra $200 cuts 46 months to 23

🧮 Free debt payoff calculator (no sign-up):
https://calcrely.com/debt-snowball-calculator.html

⏱️ Chapters:
{CH}

Example only; your card's minimum formula and rates may differ. Educational, not financial advice.

Snowball or avalanche? 👇

#debtfree #debtsnowball #personalfinance #creditcard #calcrely""",
 tags=['debt snowball', 'debt avalanche', 'snowball vs avalanche', 'how to pay off debt', 'credit card minimum payment', 'debt free', 'debt payoff calculator', 'personal finance', 'credit card debt', 'calcrely'],
 link='https://calcrely.com/debt-snowball-calculator.html', hashtags=['#debtfree', '#debtsnowball', '#personalfinance', '#creditcard', '#calcrely'])
