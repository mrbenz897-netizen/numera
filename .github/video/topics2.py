"""German + Arabic topics, voices, schedule (imported by topics.py)."""
from topics import T, topic, num, M, S, P, N, end, proof, rng, sc_mortgage, sc_compound, sc_carloan, sc_bmi_metric

# ================================================================ GERMAN
topic('de', 'zins', url='/de/compound-interest-calculator.html', card='ci', tool='Zinseszinsrechner', music='upbeat',
      kw=['etf', 'aktie', 'rente', 'sparen', 'dax', 'neujahr'],
      variants=[50, 100, 150, 200, 250, 300, 400, 500, 750, 1000],
      scenes=lambda m: sc_compound(m),
      beats=lambda m, R, L: (lambda f40, c40, f30: dict(
          beats=[{'say': f'{S(m, L)} im Monat sparen? 10 Jahre warten kostet dich {S(f40 - f30, L)}.', 'show': {'kind': 'hook', 'lines': [f'{M(m, L)} im Monat', 'Mit 25 oder 35?']}},
                 {'say': f'Bei 7 Prozent im Jahr: Start mit 25, und mit 65 hast du etwa {S(f40, L)}. Start mit 35: etwa {S(f30, L)}.', 'show': {'kind': 'vs', 'a': ('Start mit 25', M(f40, L)), 'b': ('Start mit 35', M(f30, L)), 'good': 'a'}},
                 proof(L, 1, 'ciFuture', f'Eingezahlt hast du dabei nur {S(c40, L)}.'),
                 {'say': f'Das Warten kostet dich {S(f40 - f30, L)}. Nur ein Beispiel, keine Anlageberatung.', 'show': {'kind': 'num', 'label': 'Das kosten 10 Jahre Warten', 'value': M(f40 - f30, L), 'color': 'red', 'sub': 'Beispiel mit 7 % pro Jahr. Keine Anlageberatung.'}},
                 end(L, 'Zinseszinsrechner', 'Mit wie viel Jahren hast du angefangen zu sparen?')],
          title=f'{M(m, L)} im Monat: 10 Jahre warten kostet {M(f40 - f30, L)} 🤯 #shorts',
          desc=f'{M(m, L)} im Monat bei angenommenen 7 % pro Jahr.\n40 Jahre: {M(f40, L)} (eingezahlt {M(c40, L)}).\n30 Jahre: {M(f30, L)}.\nNur ein Beispiel, keine Anlageberatung.',
          tags=['#zinseszins', '#sparen', '#etf', '#finanzen', '#geld']))(
          num(R(1, 'ciFuture'), L), num(R(1, 'ciContribs'), L), num(R(2, 'ciFuture'), L)))

topic('de', 'auto', url='/de/car-loan-calculator.html', card='al', tool='Autokredit-Rechner', music='drama',
      kw=['auto', 'vw', 'tesla', 'bmw', 'mercedes', 'kredit'],
      variants=[15000, 18000, 22000, 25000, 28000, 32000, 35000, 40000, 45000, 50000],
      scenes=lambda p: sc_carloan(p, 3000, 6, 4, 7),
      beats=lambda p, R, L: (lambda m4, i4, m7, i7: dict(
          beats=[{'say': f'Die kleinere Rate kostet dich {S(i7 - i4, L)} mehr. Pass auf.', 'show': {'kind': 'hook', 'lines': ['Kleine Rate', 'kostet MEHR']}},
                 {'say': f'{S(p - 3000, L)} Kredit zu 6 Prozent. 4 Jahre: {S(m4, L)} im Monat. 7 Jahre: nur {S(m7, L)}.', 'show': {'kind': 'vs', 'a': ('4 Jahre', M(m4, L) + '/Monat'), 'b': ('7 Jahre', M(m7, L) + '/Monat')}},
                 proof(L, 2, 'alMonthly', 'Klingt günstiger, oder? Jetzt schau auf die Zinsen.'),
                 {'say': f'Die Zinsen steigen von {S(i4, L)} auf {S(i7, L)}. Das sind {S(i7 - i4, L)} mehr.', 'show': {'kind': 'num', 'label': 'Mehr Zinsen bei 7 Jahren', 'value': '+' + M(i7 - i4, L), 'color': 'red', 'sub': f'{M(i4, L)} statt {M(i7, L)} Zinsen'}},
                 end(L, 'Autokredit-Rechner', '4 oder 7 Jahre: Was würdest du nehmen?')],
          title=f'Autokredit {M(p - 3000, L)}: die kleine Rate kostet {M(i7 - i4, L)} mehr 🚗 #shorts',
          desc=f'{M(p - 3000, L)} Kredit zu 6 %.\n4 Jahre: {M(m4, L, 2)} im Monat, {M(i4, L, 2)} Zinsen.\n7 Jahre: {M(m7, L, 2)} im Monat, {M(i7, L, 2)} Zinsen.',
          tags=['#autokredit', '#auto', '#finanzen', '#sparen', '#geld']))(
          num(R(1, 'alMonthly'), L), num(R(1, 'alInterest'), L), num(R(2, 'alMonthly'), L), num(R(2, 'alInterest'), L)))

topic('de', 'bmi', url='/de/bmi-calculator.html', card='bmi', tool='BMI-Rechner', music='calm',
      kw=['diät', 'abnehmen', 'fitness', 'gewicht', 'neujahr'],
      variants=[(165, 70), (170, 85), (175, 95), (180, 90), (185, 100), (160, 65), (172, 78), (178, 105), (168, 60), (190, 110)],
      scenes=lambda v: sc_bmi_metric(*v),
      beats=lambda v, R, L: (lambda b, cat, rg: dict(
          beats=[{'say': f'{v[0]} Zentimeter und {v[1]} Kilo. Ist das gesund?', 'show': {'kind': 'hook', 'lines': [f'{v[0]} cm und {v[1]} kg', 'Gesund oder nicht?']}},
                 {'say': f'Der BMI ist {b}. Kategorie: {cat}.', 'show': {'kind': 'num', 'label': 'BMI', 'value': b, 'sub': cat}},
                 proof(L, 1, 'bpBmi', 'Geprüft mit einem echten BMI-Rechner.'),
                 {'say': f'Gesund wären bei dieser Größe {rg[0]} bis {rg[1]} Kilo. Der BMI ist nur ein Richtwert, keine Diagnose.', 'show': {'kind': 'num', 'label': f'Gesundes Gewicht bei {v[0]} cm', 'value': f'{rg[0]}-{rg[1]} kg', 'color': 'green', 'sub': 'Nur ein Richtwert, keine Diagnose'}},
                 end(L, 'BMI-Rechner', 'Rate deinen BMI, bevor du ihn testest!')],
          title=f'{v[0]} cm und {v[1]} kg: gesund oder nicht? ⚖️ #shorts',
          desc=f'{v[0]} cm, {v[1]} kg → BMI {b} ({cat}, WHO).\nGesundes Gewicht bei dieser Größe: etwa {rg[0]}–{rg[1]} kg.\nDer BMI ist ein Richtwert, keine Diagnose.',
          tags=['#bmi', '#gesundheit', '#abnehmen', '#fitness', '#gesund']))(R(1, 'bpBmi').strip(), R(1, 'bpCat').strip(), rng(R, 1, L)))

topic('de', 'miete', url='/de/rental-yield-calculator.html', card='ryl', tool='Mietrendite-Rechner', music='drama',
      kw=['miete', 'immobilie', 'wohnung', 'vermieter'],
      variants=[(200000, 750), (250000, 900), (300000, 1050), (350000, 1200), (180000, 700), (400000, 1350), (220000, 850), (280000, 1000), (450000, 1500), (320000, 1150)],
      scenes=lambda v: [{'set': {'rylPrice': str(v[0]), 'rylCost': str(round(v[0] * 0.1)), 'rylRent': str(v[1]), 'rylOther': '0', 'rylVac': '3', 'rylExp': str(round(v[0] * 0.01)), 'rylMgmt': '5', 'rylDown': '20', 'rylRate': '4', 'rylYears': '30'}, 'focus': []},
                        {'focus': ['rylNet'], 'read': ['rylGross', 'rylNet', 'rylCf']}],
      beats=lambda v, R, L: (lambda g, net, cf: dict(
          beats=[{'say': f'Wohnung für {S(v[0], L)}, {S(v[1], L)} Kaltmiete. Lohnt sich das?', 'show': {'kind': 'hook', 'lines': [f'{M(v[1], L)} Miete', 'Lohnt sich das?']}},
                 {'say': f'Die Bruttorendite sieht nach {N(g, L, 1)} Prozent aus. Nach Nebenkosten, Leerstand und Verwaltung bleiben {N(net, L, 2)} Prozent.', 'show': {'kind': 'vs', 'a': ('Bruttorendite', P(g, L)), 'b': ('Echte Nettorendite', P(net, L))}},
                 proof(L, 1, 'rylNet', 'Echte Zahlen aus einem echten Rechner.'),
                 {'say': f'Mit 20 Prozent Eigenkapital und 4 Prozent Zinsen: Cashflow {S(cf, L)} im Monat.', 'show': {'kind': 'num', 'label': 'Cashflow pro Monat', 'value': M(cf, L), 'color': 'red' if cf < 0 else 'green'}},
                 end(L, 'Mietrendite-Rechner', 'Würdest du diese Wohnung kaufen?')],
          title=f'{M(v[1], L)} Miete, {M(v[0], L)} Kaufpreis: echte Rendite nur {P(net, L, 1)} 😬 #shorts',
          desc=f'Bruttorendite {P(g, L)}. Nach 10 % Kaufnebenkosten, 3 % Leerstand, Instandhaltung und 5 % Verwaltung: Nettorendite {P(net, L)}.\nMit 20 % Eigenkapital und 4 % Zinsen (30 Jahre): Cashflow etwa {M(cf, L)} im Monat.',
          tags=['#immobilien', '#mietrendite', '#kapitalanlage', '#finanzen', '#geld']))(
          num(R(1, 'rylGross'), L), num(R(1, 'rylNet'), L), num(R(1, 'rylCf'), L)))

# ================================================================ ARABIC (Saudi)
topic('ar', 'vat', url='/ar/vat-calculator.html', card='vat', tool='حاسبة الضريبة', music='comedy',
      kw=['ضريبة', 'الزكاة والضريبة', 'تخفيضات', 'black friday', 'الجمعة البيضاء'],
      variants=[1150, 3450, 5750, 4600, 6900, 920, 11500, 8050, 1725, 2875],
      scenes=lambda a: [{'set': {'vtMode': 'remove', 'vtAmount': str(a)}, 'focus': []},
                        {'focus': ['vtTax'], 'read': ['vtNet', 'vtTax', 'vtGross']}],
      beats=lambda a, R, L: (lambda net, tax: dict(
          beats=[{'say': f'{a} ريال شامل الضريبة. كم الضريبة؟ أغلب الناس يحسبونها غلط!', 'show': {'kind': 'hook', 'lines': [f'{a:,} ريال شامل', 'كم الضريبة؟']}},
                 {'say': f'الغلط: تضرب في 15 بالمية، فتطلع {round(a * 0.15)} ريال. الصح: تقسم على 1.15، والضريبة {round(tax)} ريال بس.', 'show': {'kind': 'vs', 'a': ('الحساب الغلط', M(a * 0.15, L)), 'b': ('الحساب الصح', M(tax, L)), 'good': 'b'}},
                 proof(L, 1, 'vtTax', 'وهذي الأرقام من حاسبة الضريبة الحقيقية.'),
                 {'say': f'يعني السعر قبل الضريبة {round(net)} ريال.', 'show': {'kind': 'num', 'label': 'السعر قبل الضريبة', 'value': M(net, L), 'color': 'green', 'sub': f'الضريبة {M(tax, L)}'}},
                 end(L, 'حاسبة الضريبة', 'كنت تحسبها صح؟')],
          title=f'{a:,} ريال شامل الضريبة.. كم الضريبة فعلًا؟ 😅 #shorts',
          desc=f'الضريبة من المبلغ الشامل: اقسم على 1.15\n{a:,} ÷ 1.15 = {M(net, L)} والضريبة {M(tax, L)} (مو {M(a * 0.15, L)})',
          tags=['#ضريبة_القيمة_المضافة', '#السعودية', '#حاسبة', '#ضريبة', '#calcrely']))(num(R(1, 'vtNet'), L), num(R(1, 'vtTax'), L)))

topic('ar', 'loan', url='/ar/loan-calculator.html', card='loan', tool='حاسبة القرض', music='drama',
      kw=['قرض', 'تمويل', 'بنك', 'ساما', 'فائدة'],
      variants=[50000, 80000, 120000, 150000, 200000, 250000, 60000, 300000, 70000, 180000],
      scenes=lambda p: [{'set': {'loanAmount': str(p), 'loanRate': '6', 'loanTerm': '5'}, 'focus': ['loanMonthly'], 'read': ['loanMonthly', 'loanInterest']},
                        {'set': {'loanTerm': '7'}, 'focus': ['loanMonthly'], 'read': ['loanMonthly', 'loanInterest']}],
      beats=lambda p, R, L: (lambda m5, i5, m7, i7: dict(
          beats=[{'say': f'القسط الأقل ممكن يكلفك {round(i7 - i5)} ريال زيادة. شوف ليش.', 'show': {'kind': 'hook', 'lines': ['القسط الأقل', 'يكلفك أكثر!']}},
                 {'say': f'قرض {p} ريال بفائدة 6 بالمية. على 5 سنين القسط {round(m5)} ريال. على 7 سنين {round(m7)} بس.', 'show': {'kind': 'vs', 'a': ('5 سنين', M(m5, L)), 'b': ('7 سنين', M(m7, L))}},
                 proof(L, 1, 'loanMonthly', 'يبان أرخص، صح؟ الحين شوف الفوائد.'),
                 {'say': f'الفوائد تقفز من {round(i5)} إلى {round(i7)} ريال. يعني {round(i7 - i5)} ريال زيادة.', 'show': {'kind': 'num', 'label': 'فوائد زيادة على 7 سنين', 'value': '+' + M(i7 - i5, L), 'color': 'red', 'sub': f'{M(i5, L)} مقابل {M(i7, L)}'}},
                 end(L, 'حاسبة القرض', 'أنت تختار 5 سنين ولا 7؟')],
          title=f'قرض {p:,} ريال: القسط الأقل كلّفك {M(i7 - i5, L)} زيادة 😳 #shorts',
          desc=f'قرض {p:,} ريال بفائدة 6%:\n5 سنين: القسط {M(m5, L)} والفوائد {M(i5, L)}\n7 سنين: القسط {M(m7, L)} والفوائد {M(i7, L)}',
          tags=['#قرض', '#تمويل', '#السعودية', '#فلوس', '#calcrely']))(
          num(R(0, 'loanMonthly'), L), num(R(0, 'loanInterest'), L), num(R(1, 'loanMonthly'), L), num(R(1, 'loanInterest'), L)))

topic('ar', 'disc', url='/ar/discount-calculator.html', card='dc', tool='حاسبة الخصم', music='comedy',
      kw=['تخفيضات', 'خصم', 'الجمعة البيضاء', 'نون', 'black friday', 'عروض'],
      variants=[(400, 50, 20), (600, 30, 20), (800, 40, 10), (1200, 50, 30), (1500, 20, 10), (2000, 30, 30), (250, 50, 50), (900, 40, 20), (3000, 25, 15), (700, 60, 20)],
      scenes=lambda v: [{'set': {'dcPrice': str(v[0]), 'dcPct': str(v[1])}, 'focus': ['dcFinal'], 'read': ['dcFinal']},
                        {'set': {'dcPrice': str(round(v[0] * (100 - v[1]) / 100)), 'dcPct': str(v[2])}, 'focus': ['dcFinal'], 'read': ['dcFinal']}],
      beats=lambda v, R, L: (lambda f1, f2: dict(
          beats=[{'say': f'خصم {v[1]} بالمية وفوقه {v[2]} بالمية إضافي. يعني {v[1] + v[2]} بالمية؟ لا!', 'show': {'kind': 'hook', 'lines': [f'{v[1]}% + {v[2]}%', f'= {v[1] + v[2]}%؟ لا!']}},
                 {'say': f'السعر {v[0]} ريال. بعد خصم {v[1]} بالمية يصير {round(f1)}. والخصم الثاني ينحسب على {round(f1)}، فيصير {round(f2)}.', 'show': {'kind': 'vs', 'a': (f'بعد {v[1]}%', M(f1, L)), 'b': (f'بعد {v[2]}% إضافي', M(f2, L)), 'good': 'b'}},
                 proof(L, 1, 'dcFinal', 'وهذا من حاسبة الخصم الحقيقية.'),
                 {'say': f'يعني الخصم الحقيقي {round(100 - f2 / v[0] * 100)} بالمية، مو {v[1] + v[2]}.', 'show': {'kind': 'num', 'label': 'الخصم الحقيقي', 'value': f'{100 - f2 / v[0] * 100:.0f}%', 'color': 'green', 'sub': f'مو {v[1] + v[2]}%'}},
                 end(L, 'حاسبة الخصم', 'انخدعت قبل بعرض زي هذا؟')],
          title=f'خصم {v[1]}% + {v[2]}% = {100 - f2 / v[0] * 100:.0f}% مو {v[1] + v[2]}% 😅 #shorts',
          desc=f'السعر {v[0]:,} ريال ← بعد {v[1]}% = {M(f1, L)} ← بعد {v[2]}% إضافي = {M(f2, L)}\nالخصم الثاني ينحسب على السعر بعد الخصم الأول.',
          tags=['#تخفيضات', '#خصم', '#عروض', '#السعودية', '#calcrely']))(num(R(0, 'dcFinal'), L), num(R(1, 'dcFinal'), L)))

topic('ar', 'save', url='/ar/compound-interest-calculator.html', card='ci', tool='حاسبة الفائدة المركبة', music='upbeat',
      kw=['ادخار', 'استثمار', 'أسهم', 'تاسي', 'سهم', 'تقاعد'],
      variants=[200, 300, 1000, 1500, 2000, 100, 750, 400, 2500, 600],
      scenes=lambda m: sc_compound(m),
      beats=lambda m, R, L: (lambda f40, c40, f30: dict(
          beats=[{'say': f'تدخر {m} ريال بالشهر؟ تأجيلك 10 سنين ممكن يكلفك {round(f40 - f30)} ريال.', 'show': {'kind': 'hook', 'lines': [f'{m:,} ريال بالشهر', 'تبدأ بـ25 ولا 35؟']}},
                 {'say': f'بعائد افتراضي 7 بالمية: تبدأ بعمر 25 يصير عندك بعمر 65 حوالي {round(f40)} ريال. تبدأ بـ35: حوالي {round(f30)}.', 'show': {'kind': 'vs', 'a': ('تبدأ بعمر 25', M(f40, L)), 'b': ('تبدأ بعمر 35', M(f30, L)), 'good': 'a'}},
                 proof(L, 1, 'ciFuture', f'وأنت دفعت من جيبك {round(c40)} ريال بس.'),
                 {'say': f'التأجيل كلفك {round(f40 - f30)} ريال. مثال توضيحي، مو نصيحة استثمارية.', 'show': {'kind': 'num', 'label': 'تكلفة التأجيل 10 سنين', 'value': M(f40 - f30, L), 'color': 'red', 'sub': 'مثال بعائد 7% سنويًا، مو نصيحة استثمارية'}},
                 end(L, 'حاسبة الفائدة المركبة', 'كم كان عمرك لما بدأت تدخر؟')],
          title=f'{m:,} ريال بالشهر: التأجيل 10 سنين يكلفك {M(f40 - f30, L)} 🤯 #shorts',
          desc=f'{m:,} ريال بالشهر بعائد افتراضي 7% سنويًا:\n40 سنة: {M(f40, L)} (دفعت {M(c40, L)})\n30 سنة: {M(f30, L)}\nمثال توضيحي، مو نصيحة استثمارية.',
          tags=['#ادخار', '#استثمار', '#فلوس', '#السعودية', '#calcrely']))(
          num(R(1, 'ciFuture'), L), num(R(1, 'ciContribs'), L), num(R(2, 'ciFuture'), L)))

topic('ar', 'bmi', url='/ar/bmi-calculator.html', card='bmi', tool='حاسبة كتلة الجسم', music='calm',
      kw=['رجيم', 'وزن', 'دايت', 'رياضة', 'نادي'],
      variants=[(165, 75), (175, 95), (160, 70), (180, 100), (155, 60), (172, 80), (185, 110), (168, 90), (178, 72), (162, 85)],
      scenes=lambda v: sc_bmi_metric(*v),
      beats=lambda v, R, L: (lambda b, cat, rg: dict(
          beats=[{'say': f'طول {v[0]} ووزن {v[1]} كيلو. وزنك طبيعي ولا لا؟', 'show': {'kind': 'hook', 'lines': [f'{v[0]} سم و{v[1]} كيلو', 'طبيعي ولا لا؟']}},
                 {'say': f'مؤشر كتلة الجسم {b}. التصنيف: {cat}.', 'show': {'kind': 'num', 'label': 'مؤشر كتلة الجسم', 'value': b, 'sub': cat}},
                 proof(L, 1, 'bpBmi', 'محسوبة بحاسبة حقيقية.'),
                 {'say': f'الوزن الطبيعي لهالطول من {rg[0]} إلى {rg[1]} كيلو. المؤشر تقريبي، مو تشخيص.', 'show': {'kind': 'num', 'label': f'الوزن الطبيعي لطول {v[0]}', 'value': f'{rg[0]}-{rg[1]} كيلو', 'color': 'green', 'sub': 'مؤشر تقريبي، مو تشخيص'}},
                 end(L, 'حاسبة كتلة الجسم', 'خمّن مؤشرك قبل لا تحسبه!')],
          title=f'طول {v[0]} ووزن {v[1]}: طبيعي ولا لا؟ ⚖️ #shorts',
          desc=f'طول {v[0]} سم ووزن {v[1]} كيلو ← مؤشر {b} ({cat})\nالطبيعي لهالطول تقريبًا {rg[0]}–{rg[1]} كيلو\nمؤشر تقريبي، مو تشخيص.',
          tags=['#رجيم', '#صحة', '#وزن', '#رياضة', '#calcrely']))(R(1, 'bpBmi').strip(), R(1, 'bpCat').strip(), rng(R, 1, L)))

topic('ar', 'home', url='/ar/mortgage-calculator.html', card='hm', tool='حاسبة التمويل العقاري', music='drama',
      kw=['عقار', 'تمويل عقاري', 'سكني', 'بيت', 'فيلا', 'شقة'],
      variants=[500000, 600000, 700000, 900000, 1000000, 1200000, 750000, 650000, 1500000, 850000],
      scenes=lambda p: sc_mortgage(p, 10, 25, 5, 6),
      beats=lambda p, R, L: (lambda a, b: dict(
          beats=[{'say': f'واحد بالمية بس على بيت {p} ريال يكلفك {round((b - a) * 300)} ريال!', 'show': {'kind': 'hook', 'lines': ['1% بس =', f'{M((b - a) * 300, L)}؟!']}},
                 {'say': f'دفعة 10 بالمية على 25 سنة. بنسبة 5 بالمية القسط {round(a)} ريال. بنسبة 6: {round(b)}.', 'show': {'kind': 'vs', 'a': ('نسبة 5%', M(a, L)), 'b': ('نسبة 6%', M(b, L)), 'good': 'a'}},
                 proof(L, 2, 'hmPI', 'أرقام حقيقية من حاسبة التمويل.'),
                 {'say': f'يعني {round(b - a)} ريال زيادة كل شهر، و{round((b - a) * 300)} على المدة كلها.', 'show': {'kind': 'num', 'label': 'زيادة على 25 سنة', 'value': '+' + M((b - a) * 300, L), 'color': 'red', 'sub': f'+{M(b - a, L)} كل شهر'}},
                 end(L, 'حاسبة التمويل العقاري', 'تشتري الحين ولا تنتظر النسبة تنزل؟')],
          title=f'بيت {p:,} ريال: 1% بس يكلفك {M((b - a) * 300, L)} 😳 #shorts',
          desc=f'بيت {p:,} ريال ودفعة 10% على 25 سنة:\nبنسبة 5% القسط {M(a, L)} — بنسبة 6% القسط {M(b, L)}\nالفرق تقريبًا {M((b - a) * 300, L)} على المدة.',
          tags=['#تمويل_عقاري', '#عقار', '#السعودية', '#بيت', '#calcrely']))(num(R(1, 'hmPI'), L), num(R(2, 'hmPI'), L)))

VOICE = {'en': 'en-US-AndrewNeural', 'de': 'de-DE-ConradNeural', 'ar': 'ar-SA-HamedNeural'}
LOCALE = {'en': ('en-US', 'America/New_York'), 'de': ('de-DE', 'Europe/Berlin'), 'ar': ('ar-SA', 'Asia/Riyadh')}
HOUR = {'en': '02:00', 'de': '20:00', 'ar': '18:00'}       # KSA time = 6 pm New York / 6 pm Berlin / 6 pm Riyadh
GEO = {'en': 'US', 'de': 'DE', 'ar': 'SA'}
PLATFORMS = {'en': ['youtube'], 'de': ['youtube'], 'ar': ['youtube', 'facebook', 'instagram', 'threads', 'tiktok']}
CTA = {'en': '🧮 Check your own numbers free (no sign-up):', 'de': '🧮 Kostenlos selbst rechnen (ohne Anmeldung):', 'ar': '🧮 احسبها بنفسك مجانًا (بدون تسجيل):'}
ORDER = {'en': ['mortgage', 'carloan', 'compound', 'bmi', 'downpay', 'rental'],
         'de': ['zins', 'auto', 'bmi', 'miete'],
         'ar': ['vat', 'loan', 'disc', 'save', 'bmi', 'home']}
SEASON = {12: {'en': ['compound', 'bmi'], 'de': ['zins', 'bmi'], 'ar': ['disc', 'save']},
          1: {'en': ['bmi', 'compound'], 'de': ['bmi', 'zins'], 'ar': ['bmi', 'save']}}
