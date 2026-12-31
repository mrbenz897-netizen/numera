# 2027-01-02-en-long-09-invest300: written + fact-checked 31 Dec 2026 (numbers read on the live compound interest calculator; 7% is an assumption).
CLIPS = [
 "Three hundred dollars a month. Over thirty years, you put in one hundred and eight thousand dollars, but you could end up with more than three hundred and sixty-eight thousand. In this video, we run the numbers for ten, twenty and thirty years, see why the last ten years do most of the work, and what waiting costs you. Every number comes from a real, free calculator. The example: you start from zero, invest three hundred dollars a month, and assume a seven percent annual return. That's an assumption, not a promise. After ten years: you've put in thirty-six thousand, and you have about fifty-two thousand, two hundred and twenty-eight dollars. Interest earned: about sixteen thousand two hundred.",
 "After twenty years: you've put in seventy-two thousand, and the balance is about one hundred and fifty-seven thousand, one hundred and ninety. Interest is now bigger than your own money: about eighty-five thousand. And after thirty years: one hundred and eight thousand in, and about three hundred and sixty-eight thousand, one hundred and twenty-six out. Interest earned: about two hundred and sixty thousand. Look at that last decade. Between year twenty and year thirty, the balance grows by about two hundred and eleven thousand dollars. That's compound interest: your interest starts earning interest.",
 "So what does waiting cost? If you start ten years later and invest for twenty years instead of thirty, you end up with about one hundred and fifty-seven thousand instead of three hundred and sixty-eight thousand. That's about two hundred and eleven thousand dollars less, while you only put in thirty-six thousand less. Let's recap. Ten years: about fifty-two thousand. Twenty years: about one hundred and fifty-seven thousand. Thirty years: about three hundred and sixty-eight thousand. Run your own numbers for free at calcrely dot com. If this helped, subscribe, and tell me in the comments: how much could you invest each month?"
]
LANG = 'en'; VOICE = 'en-US-BrianMultilingualNeural'; RATE = '+2%'; MUSIC = 'calm'
THEME = dict(acc=(52, 211, 153), acc2=(250, 204, 21), bg1=(6, 22, 16), bg2=(14, 44, 34), on_acc=(4, 28, 18))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/compound-interest-calculator'
P = 'compound-interest-calculator.html'
def C(n, yrs, exp): return dict(name=n, url=P, box='ci', inputs={'ciPrincipal': 0, 'ciRate': 7, 'ciYears': yrs, 'ciContrib': 300}, expect=exp)
SHOTS = [C('en_c1', 10, ['$52,228.34', '$36,000.00', '$16,228.34']), C('en_c2', 20, ['$157,189.62', '$72,000.00', '$85,189.62']),
         C('en_c3', 30, ['$368,126.25', '$108,000.00', '$260,126.25'])]
FY = 0.55
SCENES = [
 dict(type='title', clip=0, at=None, title='$300 a Month for 30 Years', sub='Compound interest · every number from a real calculator'),
 dict(type='list', clip=0, at='In this video', title='In this video', items=['10, 20 and 30 years', 'Why the last decade wins', 'What waiting costs you']),
 dict(type='chapter', clip=0, at='The example', num=1, kicker='The example', title='$300 a month · 7% a year (assumed)', label='The example'),
 dict(type='shot', clip=0, at='After ten years', img='en_c1', cap='10 years: $36,000 in → $52,228', url=URL, fy=FY),
 dict(type='shot', clip=1, at='After twenty years', img='en_c2', cap='20 years: $72,000 in → $157,190', url=URL, fy=FY),
 dict(type='shot', clip=1, at='And after thirty years', img='en_c3', cap='30 years: $108,000 in → $368,126', url=URL, fy=FY),
 dict(type='counter', clip=1, at='Between year twenty', label='Growth from year 20 to year 30', value=210937, color='acc', sub='more than the first 20 years combined'),
 dict(type='statement', clip=1, at="That's compound interest", text='Your interest starts earning interest', hl=-1, sub='that is compound interest'),
 dict(type='chapter', clip=2, at='So what does waiting', num=2, kicker='Waiting', title='Start 10 years later?', label='The cost of waiting'),
 dict(type='compare', clip=2, at='If you start ten years later', a=dict(label='Start now · 30 years', value=368126, color='acc'), b=dict(label='Start later · 20 years', value=157190, color='red', sub='about $211,000 less')),
 dict(type='list', clip=2, at="Let's recap", title='Recap', label='Recap', items=[
   dict(text='10 years: about $52,000', at='Ten years: about'), dict(text='20 years: about $157,000', at='Twenty years: about'),
   dict(text='30 years: about $368,000', at='Thirty years: about')]),
 dict(type='cta', clip=2, at='Run your own numbers', label='Your turn', head='How much could $300 grow?', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='$300 A MONTH', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='FOR 30 YEARS', size=86, color=(52, 211, 153), y=165, font='en'),
                    dict(t='$368,126', size=170, color=(250, 204, 21), y=270, font='num')],
             badge=dict(t='COMPOUND INTEREST · REAL NUMBERS', fill=(52, 211, 153), color=(4, 28, 18), size=44))
META = dict(at='2027-01-02 21:30', chap_first='Intro',
 title='$300 a Month for 30 Years: How It Becomes $368,126 (Compound Interest, Real Numbers)',
 desc="""Start from zero, invest $300 a month, assume a 7% annual return (an assumption, not a promise). Every number from a free calculator:

📈 10 years: $36,000 in → $52,228.34 ($16,228.34 interest)
📈 20 years: $72,000 in → $157,189.62 ($85,189.62 interest)
🚀 30 years: $108,000 in → $368,126.25 ($260,126.25 interest)
⏳ Starting 10 years later costs about $210,937 at the end, while you only put in $36,000 less.

🧮 Free compound interest calculator (no sign-up):
https://calcrely.com/compound-interest-calculator.html

⏱️ Chapters:
{CH}

Educational example; returns are not guaranteed and investments can lose value. Not financial advice.

How much could you invest each month? 👇

#compoundinterest #investing #personalfinance #money #calcrely""",
 tags=['compound interest', 'compound interest calculator', 'investing for beginners', '300 a month', 'how to invest', 'retirement savings', 'personal finance', 'index fund', 'saving money', 'calcrely'],
 link='https://calcrely.com/compound-interest-calculator.html', hashtags=['#compoundinterest', '#investing', '#personalfinance', '#money', '#calcrely'])
