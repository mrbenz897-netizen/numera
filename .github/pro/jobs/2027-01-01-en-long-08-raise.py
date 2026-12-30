# 2027-01-01-en-long-08-raise: written + fact-checked 30 Dec 2026 (numbers read on the live salary increase calculator).
CLIPS = [
 "You got a three percent raise. Congratulations. But if prices went up four percent this year, you actually took a pay cut. In this video I'll show you how to check if your raise really beat inflation, what raise you need to actually get ahead, and how to calculate the raise you should ask for. Every number comes from a free salary increase calculator. Here's our example. A sixty thousand dollar salary with a three percent raise. That's one thousand eight hundred dollars more, for a new salary of sixty one thousand eight hundred. Now add inflation. If inflation is also three percent, your real raise is zero. You're running in place. If inflation is four percent, your real raise is minus zero point nine six percent. Your paycheck is bigger, but it buys less than last year.",
 "Why does this happen? A raise is measured in dollars, but your life is measured in prices. Rent, groceries and insurance go up every year. If your raise is smaller than inflation, you lose buying power, even though the number on your paycheck goes up. So what raise actually gets you ahead? With a five percent raise and three percent inflation, your real raise is one point nine four percent. That's real progress. Over ten years the difference adds up. Three percent a year takes sixty thousand to about eighty thousand six hundred and thirty five. Five percent a year takes it to about ninety seven thousand seven hundred and thirty four. That's more than seventeen thousand dollars a year apart.",
 "Now let's turn it around. Say you want to earn eighty thousand dollars in five years. The calculator's target section shows the total raise you need is thirty three point three percent. That's a steady five point nine two percent raise every year, and your first raise should be about three thousand five hundred and fifty three dollars. Three tips before your next salary talk. First, know the current inflation rate and use it as your floor. Second, bring market data for your role, not just your feelings. Third, if the raise is low, negotiate other things, like training, remote days or a better title. Here's the recap. Three percent with four percent inflation is a real pay cut. Five percent with three percent inflation is a real raise of almost two percent. And eighty thousand in five years needs about six percent a year. Check your own raise with the free calculator at calcrely dot com. If this helped, subscribe, and tell me in the comments: did your last raise beat inflation?"
]
LANG = 'en'; VOICE = 'en-US-EmmaMultilingualNeural'; RATE = '+2%'; MUSIC = 'upbeat'
THEME = dict(acc=(250, 204, 21), acc2=(52, 211, 153), bg1=(22, 18, 6), bg2=(44, 36, 12), on_acc=(30, 24, 2))
MONEY = lambda v, d=0: '$' + f'{v:,.{d}f}'
URL = 'calcrely.com/salary-increase-calculator'
P = 'salary-increase-calculator.html'
def R(n, raise_, infl, exp): return dict(name=n, url=P, box='sri', inputs={'sriCur': 60000, 'sriPer': 'year', 'sriType': 'pct', 'sriVal': raise_, 'sriInfl': infl, 'sriYears': 10}, expect=exp)
SHOTS = [R('en_r1', 3, 3, ['$61,800.00', '$1,800.00', '0.00 %', '$80,634.98']), R('en_r2', 3, 4, ['$61,800.00', '−0.96 %']),
         R('en_r3', 5, 3, ['$63,000.00', '1.94 %', '$97,733.68']),
         dict(name='en_r4', url=P, box='srx', inputs={'srxC': 60000, 'srxG': 80000, 'srxY': 5}, expect=['33.33%', '5.92%', '3,553.43'])]
FY = 0.58
SCENES = [
 dict(type='title', clip=0, at=None, title='Your 3% Raise Might Be a Pay Cut', sub='Raise vs inflation · every number from a real calculator'),
 dict(type='list', clip=0, at='In this video', title="What you'll see", items=['Did your raise beat inflation?', 'The raise that gets you ahead', 'The raise to ask for']),
 dict(type='chapter', clip=0, at="Here's our example", num=1, kicker='THE EXAMPLE', title='$60,000 salary · 3% raise', label='1 · Raise vs inflation'),
 dict(type='shot', clip=0, at='If inflation is also three', img='en_r1', cap='3% raise, 3% inflation: real raise 0.00%', url=URL, fy=FY),
 dict(type='shot', clip=0, at='If inflation is four percent', img='en_r2', cap='3% raise, 4% inflation: real raise −0.96%', url=URL, fy=FY),
 dict(type='statement', clip=0, at='Your paycheck is bigger', text='Bigger paycheck, less buying power', hl=-1, sub='A raise below inflation is a pay cut'),
 dict(type='chapter', clip=1, at='Why does this happen', num=2, kicker='WHY', title='Dollars vs prices', label='2 · Why'),
 dict(type='chapter', clip=1, at='So what raise actually', num=3, kicker='GET AHEAD', title='5% raise · 3% inflation', label='3 · Get ahead'),
 dict(type='shot', clip=1, at='With a five percent raise', img='en_r3', cap='5% raise, 3% inflation: real raise 1.94%', url=URL, fy=FY),
 dict(type='compare', clip=1, at='Over ten years', a=dict(label='3% a year · after 10 years', value=80635, color='muted'), b=dict(label='5% a year · after 10 years', value=97734, color='acc', sub='$17,099 a year more')),
 dict(type='chapter', clip=2, at="Now let's turn it around", num=4, kicker='YOUR TARGET', title='$80,000 in 5 years', label='4 · The raise to ask for'),
 dict(type='shot', clip=2, at="The calculator's target section", img='en_r4', cap='Total raise 33.33% · 5.92% a year · first raise $3,553', url=URL, fy=FY),
 dict(type='list', clip=2, at='Three tips', title='Before your salary talk', items=[
   dict(text='Inflation is your floor', at='First, know'), dict(text='Bring market data for your role', at='Second, bring'),
   dict(text='Low raise? Negotiate training, remote days, title', at='Third, if')]),
 dict(type='list', clip=2, at="Here's the recap", title='Recap', label='Recap', items=[
   dict(text='3% raise, 4% inflation: pay cut', at="Here's the recap"), dict(text='5% raise, 3% inflation: +1.94% real', at='Five percent with'),
   dict(text='$80,000 in 5 years: ~6% a year', at='And eighty thousand')]),
 dict(type='cta', clip=2, at='Check your own raise', label='Your turn', head='Did your raise beat inflation?', url='calcrely.com', sub='SUBSCRIBE', subd='SUBSCRIBED', like='LIKE', share='SHARE'),
]
THUMB = dict(lines=[dict(t='3% RAISE?', size=86, color=(255, 255, 255), y=60, font='en'), dict(t='4% INFLATION', size=76, color=(250, 204, 21), y=160, font='en'),
                    dict(t='−0.96%', size=200, color=(244, 80, 80), y=240, font='num')],
             badge=dict(t='YOUR REAL RAISE', fill=(250, 204, 21), color=(30, 24, 2), size=46))
META = dict(at='2027-01-01 21:30', chap_first='Intro',
 title='Your 3% Raise Might Be a Pay Cut: Raise vs Inflation (Real Numbers + What to Ask For)',
 desc="""Did your raise really beat inflation? Every number from a free salary increase calculator ($60,000 salary example):

💵 3% raise: +$1,800 → $61,800
😐 3% raise with 3% inflation: real raise 0.00%
📉 3% raise with 4% inflation: real raise −0.96% (a pay cut)
📈 5% raise with 3% inflation: real raise 1.94%
⏳ After 10 years: 3% a year → $80,634.98 · 5% a year → $97,733.68
🎯 $80,000 in 5 years: total raise 33.33%, 5.92% a year, first raise ≈ $3,553.43

🧮 Free salary increase calculator (no sign-up):
https://calcrely.com/salary-increase-calculator.html

⏱️ Chapters:
{CH}

Example only; inflation and raises vary. Educational, not financial advice.

Did your last raise beat inflation? 👇

#salary #raise #inflation #personalfinance #calcrely""",
 tags=['salary increase', 'raise vs inflation', 'real raise', 'cost of living raise', 'how much raise to ask for', 'salary negotiation', 'inflation', 'pay cut', 'personal finance', 'calcrely'],
 link='https://calcrely.com/salary-increase-calculator.html', hashtags=['#salary', '#raise', '#inflation', '#personalfinance', '#calcrely'])
