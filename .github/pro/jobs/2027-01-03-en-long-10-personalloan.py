# 2027-01-03-en-long-10-personalloan: written + fact-checked 31 Dec 2026 (numbers read on the live loan calculator; 12% is an example rate).
CLIPS = [
 "Twenty thousand dollars, same loan, same rate. Pick seven years instead of three, and your payment drops by more than three hundred dollars a month, but you pay almost two and a half times the interest. In this video, we compare a personal loan over three, five and seven years, and I'll show you how to pick the right term. Every number comes from a real, free calculator. The example: a twenty thousand dollar personal loan at twelve percent a year. Rates vary a lot by credit score, so this is just an example. Over three years: six hundred and sixty-four dollars a month, and three thousand, nine hundred and fourteen dollars in total interest.",
 "Over five years: four hundred and forty-five dollars a month, and six thousand, six hundred and ninety-three in interest. Over seven years: three hundred and fifty-three a month, and nine thousand, six hundred and fifty-seven in interest. So going from three to seven years costs you about five thousand, seven hundred and forty dollars more. Why? Interest is charged on the balance you still owe. The longer you keep the money, the more months you pay interest on it.",
 "So how do you choose? First, take the shortest term whose payment you can still afford comfortably. Second, compare the APR, not just the monthly payment. And third, check for prepayment penalties, so you can pay extra when you get a bonus. Let's recap. Three years: about three thousand nine hundred in interest. Five years: about six thousand seven hundred. Seven years: about nine thousand seven hundred. Calculate your own loan for free at calcrely dot com. If this helped, subscribe, and tell me in the comments: how many years is your loan?"
]
LANG = 'en'; VOICE = 'en-US-AvaMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(244, 114, 182), acc2=(96, 165, 250), bg1=(26, 8, 20), bg2=(52, 18, 40), on_acc=(40, 6, 26))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/loan-calculator'
P = 'loan-calculator.html'
def L(n, yrs, exp): return dict(name=n, url=P, box='loan', inputs={'loanAmount': 20000, 'loanRate': 12, 'loanTerm': yrs}, expect=exp)
SHOTS = [L('en_l1', 3, ['$664.29', '$3,914.30']), L('en_l2', 5, ['$444.89', '$6,693.34']), L('en_l3', 7, ['$353.05', '$9,656.59'])]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='$20,000 Loan: 3, 5 or 7 Years?', sub='Personal loan terms · every number from a real calculator'),
 dict(type='list', clip=0, at='In this video', title='In this video', items=['3 vs 5 vs 7 years', 'Why longer costs more', 'How to pick your term']),
 dict(type='chapter', clip=0, at='The example', num=1, kicker='The example', title='$20,000 at 12% a year', label='The example'),
 dict(type='shot', clip=0, at='Over three years', img='en_l1', cap='3 years: $664/month · $3,914 interest', url=URL, fy=FY),
 dict(type='shot', clip=1, at='Over five years', img='en_l2', cap='5 years: $445/month · $6,693 interest', url=URL, fy=FY),
 dict(type='shot', clip=1, at='Over seven years', img='en_l3', cap='7 years: $353/month · $9,657 interest', url=URL, fy=FY),
 dict(type='compare', clip=1, at='So going from three', a=dict(label='3 years · total interest', value=3914, color='acc2'), b=dict(label='7 years · total interest', value=9657, color='red', sub='about $5,740 more')),
 dict(type='statement', clip=1, at='Interest is charged', text='Interest is charged on what you still owe', hl=-1, sub='longer term = more months of interest'),
 dict(type='chapter', clip=2, at='So how do you choose', num=2, kicker='Choosing', title='3 rules before you sign', label='How to choose'),
 dict(type='list', clip=2, at='First, take', title='Before you sign', items=[
   dict(text='Shortest term you can afford', at='First, take'), dict(text='Compare the APR', at='Second, compare'), dict(text='No prepayment penalty', at='And third')]),
 dict(type='list', clip=2, at="Let's recap", title='Recap', label='Recap', items=[
   dict(text='3 years: about $3,900 interest', at='Three years: about'), dict(text='5 years: about $6,700', at='Five years: about'),
   dict(text='7 years: about $9,700', at='Seven years: about')]),
 dict(type='cta', clip=2, at='Calculate your own loan', label='Your turn', head='What does your loan really cost?', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='$20,000 LOAN', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='7 YEARS?', size=96, color=(244, 114, 182), y=170, font='en'),
                    dict(t='$9,657', size=170, color=(96, 165, 250), y=270, font='num')],
             badge=dict(t='TOTAL INTEREST · REAL NUMBERS', fill=(244, 114, 182), color=(40, 6, 26), size=44))
META = dict(at='2027-01-03 21:30', chap_first='Intro',
 title='$20,000 Personal Loan: 3, 5 or 7 Years? The Interest Difference Is $5,742 (Real Numbers)',
 desc="""A $20,000 personal loan at 12% a year (example rate; yours depends on your credit). Every number from a free calculator:

💳 3 years: $664.29/month · $3,914.30 total interest
💳 5 years: $444.89/month · $6,693.34 total interest
⚠️ 7 years: $353.05/month · $9,656.59 total interest ($5,742.29 more than 3 years)

Before you sign: pick the shortest term you can comfortably afford, compare the APR (not just the payment), and avoid prepayment penalties.

🧮 Free loan calculator (no sign-up):
https://calcrely.com/loan-calculator.html

⏱️ Chapters:
{CH}

Educational example; lenders' rates and fees vary. Not financial advice.

How many years is your loan? 👇

#personalloan #debt #personalfinance #money #calcrely""",
 tags=['personal loan', 'loan calculator', 'loan term', 'personal loan interest', '3 year vs 5 year loan', 'APR', 'debt', 'personal finance', 'monthly payment', 'calcrely'],
 link='https://calcrely.com/loan-calculator.html', hashtags=['#personalloan', '#debt', '#personalfinance', '#money', '#calcrely'])
