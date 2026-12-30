# 2026-12-31-en-long-07-mortgage15: written + fact-checked 30 Dec 2026 (numbers read on the live mortgage calculator, tax/insurance set to 0 to show principal & interest).
CLIPS = [
 "A three hundred and twenty thousand dollar mortgage can cost you almost three hundred and ninety thousand dollars in interest. That's more than the loan itself. In this video I'll compare a thirty year and a fifteen year mortgage on the same home, show you why the shorter loan saves almost a quarter of a million dollars, and one simple trick that cuts years off a thirty year loan without refinancing. Every number comes from a free mortgage calculator. Here's our example. A four hundred thousand dollar home, twenty percent down, so you borrow three hundred and twenty thousand. These rates are examples only. On a thirty year loan at six point two five percent, your principal and interest is one thousand nine hundred and seventy dollars a month. Total interest over the loan: three hundred and eighty nine thousand, three hundred and six dollars. Now the fifteen year loan. Shorter loans usually come with a lower rate, so let's use five and a half percent. The payment jumps to two thousand six hundred and fifteen dollars a month. But the total interest drops to one hundred and fifty thousand, six hundred and forty dollars.",
 "So the fifteen year loan costs you six hundred and forty four dollars more every month, but it saves you two hundred and thirty eight thousand, six hundred and sixty six dollars in interest. Why is the gap so big? Two reasons. First, time. Interest is charged on the balance every month, and on a thirty year loan the balance shrinks very slowly in the early years. Second, the rate. Even at the same six point two five percent, the fifteen year loan costs one hundred and seventy three thousand, eight hundred and seventy six dollars in interest. That's still over two hundred and fifteen thousand less than the thirty year loan. The lower rate saves another twenty three thousand on top. But what if two thousand six hundred a month is too much? There's a middle path. Keep the thirty year loan, and pay half your payment every two weeks. That's twenty six half payments a year, the same as thirteen monthly payments instead of twelve.",
 "Here's what the biweekly calculator shows. Each half payment is nine hundred and eighty five dollars. The loan is paid off in about twenty four point three years instead of thirty, and you save eighty six thousand, four hundred and ninety one dollars in interest. One warning: some lenders charge a fee for biweekly plans. You can get the same effect for free by adding one extra payment a year yourself. Make sure extra money goes to principal, and check there's no prepayment penalty. Here's the recap. Thirty years at six point two five percent: almost three hundred and ninety thousand in interest. Fifteen years at five and a half: about one hundred and fifty one thousand. Biweekly payments on the thirty year loan: about eighty six thousand saved. Run your own numbers with the free mortgage calculator at calcrely dot com. If this helped, subscribe, and tell me in the comments: would you pick fifteen or thirty years?"
]
LANG = 'en'; VOICE = 'en-US-AndrewMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(96, 165, 250), acc2=(250, 204, 21), bg1=(8, 12, 26), bg2=(18, 28, 56), on_acc=(6, 14, 36))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/mortgage-calculator'
P = 'mortgage-calculator.html'
def H(n, rate, yrs, exp): return dict(name=n, url=P, box='hm', inputs={'hmPrice': 400000, 'hmDown': 20, 'hmRate': rate, 'hmYears': yrs, 'hmTax': 0, 'hmIns': 0, 'hmPmi': 0, 'hmHoa': 0}, expect=exp)
SHOTS = [H('en_m1', 6.25, 30, ['$1,970.30', '$320,000.00', '$389,306.21']), H('en_m2', 5.5, 15, ['$2,614.67', '$150,640.07']),
         H('en_m3', 6.25, 15, ['$2,743.75', '$173,875.57']),
         dict(name='en_m4', url=P, box='bwx', inputs={'bwxL': 320000, 'bwxR': 6.25, 'bwxY': 30}, expect=['86,491.41', '985.15', '24.3'])]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='15 vs 30-Year Mortgage: The $238,666 Difference', sub='$320,000 loan · every number from a real calculator'),
 dict(type='list', clip=0, at='In this video', title="What you'll see", items=['30 vs 15 years: the real cost', 'Why the gap is so big', 'The biweekly trick', 'Recap']),
 dict(type='chapter', clip=0, at="Here's our example", num=1, kicker='THE EXAMPLE', title='$400,000 home · 20% down', label='1 · 30 vs 15 years'),
 dict(type='shot', clip=0, at='On a thirty year loan', img='en_m1', cap='30 years at 6.25%: $1,970/mo · $389,306 interest', url=URL, fy=FY),
 dict(type='shot', clip=0, at='The payment jumps', img='en_m2', cap='15 years at 5.5%: $2,615/mo · $150,640 interest', url=URL, fy=FY),
 dict(type='compare', clip=0, at='But the total interest drops', a=dict(label='30-year · total interest', value=389306, color='red'), b=dict(label='15-year · total interest', value=150640, color='acc', sub='Same home, same loan')),
 dict(type='counter', clip=1, at='but it saves you', label='Interest saved with 15 years', value=238666, color='acc', sub='For $644 more per month'),
 dict(type='chapter', clip=1, at='Why is the gap so big', num=2, kicker='WHY', title='Time and rate', label='2 · Why the gap'),
 dict(type='statement', clip=1, at='First, time.', text='Early payments are mostly interest', hl=-1, sub='The balance shrinks slowly on a 30-year loan'),
 dict(type='shot', clip=1, at='Even at the same', img='en_m3', cap='15 years at 6.25%: $2,744/mo · $173,876 interest', url=URL, fy=FY),
 dict(type='chapter', clip=1, at="There's a middle path", num=3, kicker='THE MIDDLE PATH', title='Biweekly payments', label='3 · Biweekly trick'),
 dict(type='statement', clip=1, at="That's twenty six half payments", text='26 half-payments a year means 13 full payments', hl=-1, sub='One extra payment every year'),
 dict(type='shot', clip=2, at="Here's what the biweekly", img='en_m4', cap='Biweekly $985.15 · paid off in 24.3 years', url=URL, fy=FY),
 dict(type='counter', clip=2, at='and you save eighty six', label='Interest saved · biweekly', value=86491, color='acc', sub='About 6 years sooner'),
 dict(type='list', clip=2, at='One warning', title='Before you start', items=[
   dict(text='Watch for biweekly plan fees', at='One warning'), dict(text='Or add one extra payment a year', at='You can get the same effect'),
   dict(text='Extra money to principal · no prepayment penalty', at='Make sure extra money')]),
 dict(type='list', clip=2, at="Here's the recap", title='Recap', label='Recap', items=[
   dict(text='30 years: ~$389,000 interest', at="Here's the recap"), dict(text='15 years: ~$151,000', at='Fifteen years at five'),
   dict(text='Biweekly: ~$86,000 saved', at='Biweekly payments on')]),
 dict(type='cta', clip=2, at='Run your own numbers', label='Your turn', head='Check your mortgage in seconds', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='$320,000 MORTGAGE', size=72, color=(255, 255, 255), y=60, font='en'), dict(t='15 OR 30 YEARS?', size=72, color=(96, 165, 250), y=150, font='en'),
                    dict(t='$238,666', size=190, color=(250, 204, 21), y=235, font='num')],
             badge=dict(t='INTEREST SAVED WITH 15 YEARS', fill=(96, 165, 250), color=(6, 14, 36), size=44))
META = dict(at='2026-12-31 21:30', chap_first='Intro',
 title='15 vs 30-Year Mortgage: The $238,666 Difference (Real Numbers + Biweekly Trick)',
 desc="""Same $400,000 home, 20% down, $320,000 loan. Every number from a free mortgage calculator (principal & interest; rates are examples):

🏠 30 years at 6.25%: $1,970.30/month · $389,306.21 total interest
🏠 15 years at 5.5%: $2,614.67/month · $150,640.07 total interest
💰 15-year saves $238,666.14 in interest for $644.37 more per month
📊 15 years at the same 6.25%: $2,743.75/month · $173,875.57 interest
🔁 Biweekly on the 30-year loan: $985.15 every two weeks, paid off in ~24.3 years, $86,491.41 interest saved

🧮 Free mortgage calculator (no sign-up):
https://calcrely.com/mortgage-calculator.html

⏱️ Chapters:
{CH}

Example only; real rates, fees, taxes and insurance vary. Check biweekly plan fees and prepayment penalties with your lender. Educational, not financial advice.

Would you pick 15 or 30 years? 👇

#mortgage #personalfinance #homebuying #realestate #calcrely""",
 tags=['15 vs 30 year mortgage', 'mortgage', '15 year mortgage', '30 year mortgage', 'biweekly mortgage payments', 'mortgage interest', 'mortgage calculator', 'pay off mortgage early', 'personal finance', 'calcrely'],
 link='https://calcrely.com/mortgage-calculator.html', hashtags=['#mortgage', '#personalfinance', '#homebuying', '#realestate', '#calcrely'])
