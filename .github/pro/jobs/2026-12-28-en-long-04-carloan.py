# 2026-12-28-en-long-04-carloan: written + fact-checked 28 Dec 2026 (numbers verified on the live calculators)
CLIPS = [
 "A forty thousand dollar car can cost you over fifty one thousand. Not because of the price, but because of one choice at the dealership: how many years you finance it. In this video I'll show you the real cost of a three, five and seven year car loan, why the lowest monthly payment is usually the most expensive deal, and four ways to pay less. Every number comes from a free auto loan calculator, so you can check it yourself. Here's our example. A forty thousand dollar car, no down payment, at seven point five percent APR. On a three year loan, your payment is one thousand two hundred and forty four dollars a month. That feels like a lot. Total interest: four thousand seven hundred and ninety three dollars. Now the dealer offers five years. The payment drops to eight hundred and two dollars. Much easier. But the interest jumps to eight thousand and ninety one dollars. And then the seven year loan, eighty four months. Only six hundred and fourteen dollars a month. But you pay eleven thousand five hundred and thirty seven dollars in interest. That's more than double the three year loan, for the exact same car.",
 "Why does this happen? Because interest is charged on the balance you still owe, every single month. The longer the loan, the slower that balance goes down. On the seven year loan, after the first full year, you've paid seven thousand three hundred and sixty two dollars, but your balance only dropped by four thousand five hundred and fifteen. Two thousand eight hundred and forty seven went to interest. And there's a second trap. Long loans often come with higher rates, because the lender's risk lasts longer. If that seven year loan is at nine point five percent instead of seven point five, the payment is six hundred and fifty four dollars, and the interest climbs to fourteen thousand nine hundred and sixteen dollars. That's about ten thousand dollars more than the three year loan. And while you're still paying, the car keeps losing value. With a long loan and no down payment, it's easy to owe more than the car is worth. That's called being upside down, and it hurts if you need to sell, or if the car is totaled.",
 "So how do you pay less? Four rules. First, put money down. With eight thousand dollars down on the five year loan, you borrow thirty two thousand, the payment is six hundred and forty one dollars, and the interest falls to six thousand four hundred and seventy three. Second, choose the shortest term you can comfortably afford. A popular rule of thumb is the twenty four ten rule: at least twenty percent down, no more than four years, and total car costs under ten percent of your income. Third, compare offers by APR, not by monthly payment. Dealers love asking what payment you want, because they can stretch the term to hit it. Fourth, get pre-approved by your bank or credit union before you walk in, so you know your real rate. Here's the recap. On a forty thousand dollar car at seven point five percent, three years costs four thousand seven hundred and ninety three in interest, five years eight thousand and ninety one, and seven years eleven thousand five hundred and thirty seven. A higher rate on the long loan pushes it to almost fifteen thousand. Check your own deal with the free auto loan calculator at calcrely dot com. If this helped, subscribe, and tell me in the comments: how long is your car loan?"
]
LANG = 'en'; VOICE = 'en-US-AndrewMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(52, 211, 153), acc2=(251, 146, 60), bg1=(8, 16, 20), bg2=(16, 36, 40), on_acc=(4, 24, 18))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/car-loan-calculator'
P = 'car-loan-calculator.html'
def S(n, rate, yrs, down, exp): return dict(name=n, url=P, box='al', inputs={'alPrice': 40000, 'alDown': down, 'alRate': rate, 'alYears': yrs, 'alType': 'reducing'}, expect=exp)
SHOTS = [S('en_c1', 7.5, 3, 0, ['$1,244.25', '$4,792.95']), S('en_c2', 7.5, 5, 0, ['$801.52', '$8,091.08']),
         S('en_c3', 7.5, 7, 0, ['$613.53', '$11,536.61', '4,515', '2,847']), S('en_c4', 9.5, 7, 0, ['$653.76', '$14,915.78']),
         S('en_c5', 7.5, 5, 8000, ['$641.21', '$6,472.86'])]
FY = 0.62
SCENES = [
 dict(type='title', clip=0, at=None, title='The 7-Year Car Loan Trap: Same Car, Double the Interest', sub='$40,000 at 7.5% · every number from a real calculator'),
 dict(type='list', clip=0, at='In this video', title="What you'll see", items=['3 vs 5 vs 7 years: the real cost', 'Why the lowest payment costs the most', 'The higher-rate trap', '4 ways to pay less']),
 dict(type='chapter', clip=0, at="Here's our example", num=1, kicker='THE EXAMPLE', title='$40,000 at 7.5% APR', label='1 · 3, 5 or 7 years'),
 dict(type='shot', clip=0, at='On a three year loan', img='en_c1', cap='3 years: $1,244/mo · $4,793 interest', url=URL, fy=FY),
 dict(type='shot', clip=0, at='Now the dealer offers', img='en_c2', cap='5 years: $802/mo · $8,091 interest', url=URL, fy=FY),
 dict(type='shot', clip=0, at='And then the seven year loan', img='en_c3', cap='7 years: $614/mo · $11,537 interest', url=URL, fy=FY),
 dict(type='compare', clip=0, at="That's more than double", a=dict(label='3-year loan · interest', value=4793, color='acc'), b=dict(label='7-year loan · interest', value=11537, color='red', sub='More than double')),
 dict(type='chapter', clip=1, at='Why does this happen', num=2, kicker='THE TRAP', title='Interest on what you still owe', label='2 · Why it costs more'),
 dict(type='compare', clip=1, at='after the first full year', a=dict(label='Year 1 · you paid', value=7362, color='muted'), b=dict(label='Year 1 · balance dropped', value=4515, color='acc', sub='$2,847 went to interest')),
 dict(type='chapter', clip=1, at="And there's a second trap", num=3, kicker='TRAP #2', title='Longer loan, higher rate', label='3 · The rate trap'),
 dict(type='shot', clip=1, at='If that seven year loan is at nine', img='en_c4', cap='7 years at 9.5%: $654/mo · $14,916 interest', url=URL, fy=FY),
 dict(type='counter', clip=1, at='the interest climbs', label='Total interest · 9.5% for 7 years', value=14916, color='red', sub='About $10,000 more than the 3-year loan'),
 dict(type='statement', clip=1, at='the car keeps losing value', text='Owe more than the car is worth? That is being upside down.', hl=-1, sub='It hurts if you sell, or if the car is totaled'),
 dict(type='chapter', clip=2, at='So how do you pay less', num=4, kicker='THE FIX', title='4 rules to pay less', label='4 · Pay less'),
 dict(type='shot', clip=2, at='First, put money down', img='en_c5', cap='$8,000 down, 5 years: $641/mo · $6,473 interest', url=URL, fy=FY),
 dict(type='compare', clip=2, at='the interest falls', a=dict(label='5 years · $0 down', value=8091, color='red'), b=dict(label='5 years · $8,000 down', value=6473, color='acc', sub='Interest')),
 dict(type='list', clip=2, at='Second, choose', title='4 rules', items=[
   dict(text='Put money down', at='Second, choose'), dict(text='Shortest term you can afford · 20/4/10', at='A popular rule'),
   dict(text='Compare APR, not the payment', at='Third, compare'), dict(text='Get pre-approved first', at='Fourth, get')]),
 dict(type='list', clip=2, at="Here's the recap", title='Recap', label='Recap', items=[
   dict(text='3 years: $4,793 interest', at="Here's the recap"), dict(text='5 years: $8,091', at='five years eight'),
   dict(text='7 years: $11,537', at='and seven years eleven'), dict(text='Higher rate: almost $15,000', at='A higher rate on')]),
 dict(type='cta', clip=2, at='Check your own deal', label='Your turn', head='Check your car loan before you sign', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='$40,000 CAR.', size=72, color=(255, 255, 255), y=60, font='en'), dict(t='7-YEAR LOAN?', size=72, color=(52, 211, 153), y=150, font='en'),
                    dict(t='$11,537', size=200, color=(244, 80, 80), y=235, font='num')],
             badge=dict(t='IN INTEREST · 3 YEARS: $4,793', fill=(52, 211, 153), color=(4, 24, 18), size=44))
META = dict(at='2026-12-28 21:30', chap_first='Intro',
 title='The 7-Year Car Loan Trap: Same $40,000 Car, More Than Double the Interest',
 desc="""A $40,000 car can cost you over $51,000. Not because of the price, but because of the loan term. Every number from a free auto loan calculator:

🚗 3 years at 7.5%: $1,244.25/month · $4,792.95 interest
🚗 5 years: $801.52/month · $8,091.08 interest
⚠️ 7 years: $613.53/month · $11,536.61 interest (more than double)
📉 Year 1 of the 7-year loan: you pay $7,362, your balance drops only $4,515
🔺 7 years at 9.5%: $653.76/month · $14,915.78 interest
✅ $8,000 down, 5 years: $641.21/month · $6,472.86 interest

🧮 Free auto loan calculator (no sign-up):
https://calcrely.com/car-loan-calculator.html

⏱️ Chapters:
{CH}

Example only; real offers vary by lender, fees, taxes and credit. Educational, not financial advice.

How long is your car loan? 👇

#carloan #personalfinance #autoloan #money #calcrely""",
 tags=['car loan', 'auto loan', '7 year car loan', '84 month car loan', 'car loan interest', 'car loan calculator', 'personal finance', '20/4/10 rule', 'upside down car loan', 'car buying tips', 'calcrely'],
 link='https://calcrely.com/car-loan-calculator.html', hashtags=['#carloan', '#personalfinance', '#autoloan', '#money', '#calcrely'])
