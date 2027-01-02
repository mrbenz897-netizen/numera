"""Deep QA layer C: independent known answers for every calculator (English pages).

Expected values are computed HERE from the standard formulas stated on each page — never copied
from calculators.js. Numbers are parsed from the output and compared within the display rounding.
usage: python3 known.py [base]   -> qa/deep/out/known.json + printed summary
"""
import asyncio, json, math, os, re, sys
from playwright.async_api import async_playwright

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
JSON_OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
LANG_ARG = sys.argv[sys.argv.index('--langs') + 1] if '--langs' in sys.argv else None
for _x in (JSON_OUT, LANG_ARG):
    if _x in ARGS:
        ARGS.remove(_x)
BASE = (ARGS[0] if ARGS else 'http://127.0.0.1:8111/').rstrip('/') + '/'
# 22 Dec: same known answers on every language copy incl. Hindi (was English only -> language-specific bugs slipped through).
LANG = (LANG_ARG if LANG_ARG is not None else os.environ.get('KNOWN_LANG', '')).strip('/')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
if LANG:
    BASE += LANG + '/'
HERE = os.path.dirname(os.path.abspath(__file__))


def amort(P, apr, n):
    r = apr / 100 / 12
    return P * r * (1 + r) ** n / ((1 + r) ** n - 1) if r else P / n


def pv_annuity(M, apr, n):
    r = apr / 100 / 12
    return M * (1 - (1 + r) ** -n) / r


def fv_start(P, C, apr, n):
    r = apr / 100 / 12
    return P * (1 + r) ** n + C * ((1 + r) ** n - 1) / r * (1 + r)


def payoff_sim(B, apr, pay):
    r, m, interest = apr / 100 / 12, 0, 0.0
    while B > 1e-9 and m < 1200:
        i = B * r; interest += i; B = B + i - pay; m += 1
        if B < 0:
            B = 0
    return m, interest


def heron(a, b, c):
    s = (a + b + c) / 2
    return math.sqrt(s * (s - a) * (s - b) * (s - c))


def irr(cfs):
    lo, hi = -0.99, 10
    f = lambda r: sum(c / (1 + r) ** i for i, c in enumerate(cfs))
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(lo) * f(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return mid * 100


def dms(x):
    d = int(x); m = int((x - d) * 60); s = ((x - d) * 60 - m) * 60
    return d, m, s


T = lambda s: ('text', s)          # output must contain this text
A = lambda v, tol: ('approx', v, tol)  # explicit tolerance

bmi = 70 / 1.75 ** 2
bmr_m = 10 * 70 + 6.25 * 175 - 5 * 30 + 5
ci_fv = fv_start(10000, 250, 8, 180)
dca_fv = fv_start(1000, 200, 15, 60)
r = 0.005
fa = 200 * ((1 + r) ** 120 - 1) / r
mt = amort(300000, 6.5, 360)
loan = amort(200000, 6.5, 360)
cc_r = 0.22 / 12
cc_months = -math.log(1 - cc_r * 8000 / 300) / math.log(1 + cc_r)
dp_m, dp_i = payoff_sim(5000, 18, 300)
ret_fv = 500 * ((1 + 0.07 / 12) ** 360 - 1) / (0.07 / 12)
share = 200 / (1000 * 1e6)
mine_daily = share * 144 * 3.125 * 90000
az = math.degrees(math.atan2(30, 40))
pit_top = (12 + 2 * 0.5 * 3, 10 + 2 * 0.5 * 3)
pit_vol = 3 / 6 * (12 * 10 + 4 * ((12 + pit_top[0]) / 2) * ((10 + pit_top[1]) / 2) + pit_top[0] * pit_top[1])
lq = heron(30, 40, 50) + heron(36, 35, 50)
gram = 3745.80 / 31.1034768
dew_g = math.log(0.6) + 17.27 * 25 / (237.7 + 25)
V16 = 15 ** 0.16
wind = 13.12 + 0.6215 * 10 - 11.37 * V16 + 0.3965 * 10 * V16

V = [
 # ---------------- finance
 ('finance-calculators.html', {'ciPrincipal': 10000, 'ciRate': 8, 'ciYears': 15, 'ciContrib': 250}, {'ciFuture': ci_fv}),
 ('compound-interest-calculator.html', {'ciPrincipal': 10000, 'ciRate': 8, 'ciYears': 15, 'ciContrib': 250}, {'ciFuture': ci_fv, 'ciContribs': 55000, 'ciInterest': ci_fv - 55000}),   # standalone page (spec step 2)
 ('compound-interest-calculator.html', {'ciPrincipal': 0, 'ciRate': 7, 'ciYears': 40, 'ciContrib': 200}, {'ciFuture': fv_start(0, 200, 7, 480), 'ciContribs': 96000}),
 ('finance-calculators.html', {'loanAmount': 200000, 'loanRate': 6.5, 'loanTerm': 30}, {'loanMonthly': loan, 'loanTotal': loan * 360, 'loanInterest': loan * 360 - 200000}),
 ('loan-calculator.html', {'loanAmount': 200000, 'loanRate': 6.5, 'loanTerm': 30}, {'loanMonthly': loan, 'loanTotal': loan * 360, 'loanInterest': loan * 360 - 200000}),   # standalone page (spec step 2)
 ('loan-calculator.html', {'loanAmount': 20000, 'loanRate': 8, 'loanTerm': 5}, {'loanMonthly': amort(20000, 8, 60), 'loanInterest': amort(20000, 8, 60) * 60 - 20000}),
 ('finance-calculators.html', {'dtiIncome': 5000, 'dtiDebts': 1500}, {'dtiPct': 30}),
 ('finance-calculators.html', {'arInit': 10000, 'arFinal': 18000, 'arYears': 5}, {'arCagr': (1.8 ** 0.2 - 1) * 100, 'arAbs': 8000}),
 ('finance-calculators.html', {'rtAge': 30, 'rtTarget': 60, 'rtMonthly': 500, 'rtRate': 7}, {'retYears': 30, 'retFV': ret_fv, 'retContrib': 180000, 'retGain': ret_fv - 180000}),
 ('finance-calculators.html', {'ifAmount': 1000, 'ifRate': 3, 'ifYears': 10}, {'ifFuture': 1000 * 1.03 ** 10}),
 ('finance-calculators.html', {'scSal1': 50000, 'scSal2': 65000}, {'scDiff': 15000}),
 ('finance-calculators.html', {'clPrice': 25000, 'clDown': 5000, 'clApr': 6, 'clTerm': 60}, {'clPayment': amort(20000, 6, 60), 'clInterest': amort(20000, 6, 60) * 60 - 20000}),
 ('finance-calculators.html', {'ccBalance': 8000, 'ccApr': 22, 'ccPayment': 300}, {'ccMonths': A(cc_months, 1.01)}),
 ('finance-calculators.html', {'lpCapCost': 30000, 'lpResidual': 15000, 'lpTerm': 36, 'lpMoneyFactor': 0.0012}, {'lpPayment': 15000 / 36 + 45000 * 0.0012, 'lpDepreciation': 15000, 'lpFinance': 54 * 36, 'lpTotal': (15000 / 36 + 54) * 36}),
 ('finance-calculators.html', {'faPayment': 200, 'faRate': 0.5, 'faPeriods': 120}, {'faFuture': fa, 'faContrib': 24000, 'faInterest': fa - 24000}),
 ('finance-calculators.html', {'r72Principal': 10000, 'r72Rate': 8}, {'r72Years': 9, 'r72Doubled': 20000, 'r72Actual': 10000 * 1.08 ** 9}),
 ('finance-calculators.html', {'amPrincipal': 200000, 'amRate': 5, 'amTerm': 30}, {'amPayment': amort(200000, 5, 360), 'amTotal': amort(200000, 5, 360) * 360}),
 ('finance-calculators.html', {'dpBalance': 5000, 'dpRate': 18, 'dpPayment': 300}, {'dpMonths': dp_m, 'dpInterest': A(dp_i, 1.0)}),
 ('finance-calculators.html', {'slPrincipal': 30000, 'slRate': 5, 'slTerm': 10}, {'slPayment': amort(30000, 5, 120), 'slTotal': amort(30000, 5, 120) * 120}),
 ('finance-calculators.html', {'siPrincipal': 1000, 'siRate': 5, 'siTime': 3}, {'siInterest': 150, 'siTotal': 1150}),
 ('finance-calculators.html', {'affIncome': 5000, 'affExpenses': 2000, 'affRate': 5, 'affTerm': 30}, {'affPayment': 3000, 'affLoan': pv_annuity(3000, 5, 360)}),
 ('finance-calculators.html', {'ppInvest': 10000, 'ppCashflow': 2500}, {'ppYears': 4}),
 ('finance-calculators.html', {'pvFuture': 10000, 'pvRate': 5, 'pvPeriods': 10}, {'pvValue': 10000 / 1.05 ** 10}),
 ('finance-calculators.html', {'fvPrincipal': 1000, 'fvRate': 5, 'fvPeriods': 10}, {'fvValue': 1000 * 1.05 ** 10}),
 ('finance-calculators.html', {'irrCashflows': '-1000, 300, 400, 500'}, {'irrResult': irr([-1000, 300, 400, 500])}),
 ('finance-calculators.html', {'aprInterest': 2000, 'aprBalance': 20000, 'aprTerm': 5}, {'aprResult': 2 * 12 * 2000 / (20000 * 61) * 100}),
 ('finance-calculators.html', {'depCost': 30000, 'depSalvage': 5000, 'depLife': 10}, {'depYearly': 2500, 'depBook': 27500}),
 ('finance-calculators.html', {'commSale': 10000, 'commRate': 5}, {'commAmount': 500, 'commNet': 9500}),
 ('mortgage-calculators.html', {'mtPrincipal': 300000, 'mtRate': 6.5, 'mtYears': 30}, {'mtMonthly': mt, 'mtTotal': mt * 360, 'mtInterest': mt * 360 - 300000}),
 ('mortgage-calculators.html', {'mtPropValue': 400000, 'mtTaxRate': 1.2}, {'mtTaxAnnual': 4800, 'mtTaxMonthly': 400}),
 ('mortgage-calculators.html', {'mtLtvPropValue': 400000, 'mtLoanAmount': 320000}, {'mtLtvOut': 80}),
 ('mortgage-calculators.html', {'mtIncome': 90000, 'mtDebt': 400, 'mtDebtPct': 36, 'mtAffRate': 6.5, 'mtAffYears': 30}, {'mtMaxLoan': pv_annuity(2300, 6.5, 360)}),
 ('vat-calculator.html', {'vtMode': 'add', 'vtAmount': 1000, 'vtRate': 15}, {'vtNet': 1000, 'vtTax': 150, 'vtGross': 1150}),
 ('vat-calculator.html', {'vtMode': 'remove', 'vtAmount': 1150, 'vtRate': 15}, {'vtNet': 1000, 'vtTax': 150}),
 ('profit-loss.html', {'mmCost': 60, 'mmRevenue': 100}, {'mmProfit': 40, 'mmMargin': 40, 'mmMarkup': 200 / 3}),
 ('profit-loss.html', {'beFixed': 15000, 'bePrice': 75, 'beVar': 45}, {'beMargin': 30, 'beUnits': 500, 'beRevenue': 37500}),
 ('profit-loss.html', {'roiInit': 10000, 'roiFinal': 13500}, {'roiGain': 3500, 'roiPct': 35}),
 ('profit-loss.html', {'pnlRevenue': 250000, 'pnlCogs': 100000, 'pnlRent': 18000, 'pnlSalaries': 60000, 'pnlMarketing': 12000, 'pnlOther': 5000},
  {'pnlGross': 150000, 'pnlGrossMargin': 60, 'pnlOpExp': 95000, 'pnlNet': 55000, 'pnlNetMargin': 22}),
 ('crypto-calculators.html', {'crBuy': 2000, 'crSell': 2800, 'crQty': 2}, {'crProfitOut': 1600, 'crRoi': 40}),
 ('crypto-calculators.html', {'crInitial': 1000, 'crMonthly': 200, 'crRate': 15, 'crYears': 5}, {'crFuture': dca_fv, 'crInvested': 13000, 'crGain': dca_fv - 13000}),
 ('crypto-calculators.html', {'crHash': 200, 'crNetHash': 1000, 'crReward': 3.125, 'crPrice': 90000, 'crPower': 3500, 'crCost': 0.06},
  {'crMiningDaily': mine_daily, 'crMiningMonthly': mine_daily * 30, 'crMiningNet': mine_daily - 3500 * 24 / 1000 * 0.06}),
 ('ai-calculators.html', {'llmInputTokens': 20000, 'llmOutputTokens': 8000, 'llmInputPrice': 5, 'llmOutputPrice': 15}, {'llmInCost': 0.10, 'llmOutCost': 0.12, 'llmTotalCost': 0.22}),
 ('ai-calculators.html', {'gpuCount': 4, 'gpuPrice': 2.5, 'gpuHours': 720, 'gpuMonths': 12}, {'gpuMonthly': 7200, 'gpuAnnual': 86400}),
 ('labor-calculators.html', {'hrHourly': 25, 'hrHours': 40, 'hrWeeks': 52}, {'hrAnnual': 52000, 'hrMonthly': 52000 / 12}),
 ('hourly-to-salary-calculator.html', {'hrHourly': 25, 'hrHours': 40, 'hrWeeks': 52}, {'hrAnnual': 52000, 'hrMonthly': 52000 / 12}),   # standalone page (spec step 2)
 ('hourly-to-salary-calculator.html', {'hrHourly': 25, 'hrHours': 20, 'hrWeeks': 48}, {'hrAnnual': 24000, 'hrMonthly': 2000}),
 ('currency-converter.html', {'fxAmt': 100, 'fxFrom': 'USD', 'fxTo': 'SAR'}, {'fxOut': 375}),        # spec step 6: fixed (pegged) rates only — ECB rates change daily
 ('currency-converter.html', {'fxAmt': 1000, 'fxFrom': 'SAR', 'fxTo': 'AED'}, {'fxOut': 1000 * 3.6725 / 3.75}),
 ('currency-converter.html', {'fxAmt': 1, 'fxFrom': 'OMR', 'fxTo': 'USD'}, {'fxOut': 2.6008}),
 ('currency-converter.html', {'fxAmt': 500, 'fxFrom': 'AED', 'fxTo': 'QAR'}, {'fxOut': 500 * 3.64 / 3.6725}),
 ('labor-calculators.html', {'otHourly': 22, 'otRegHours': 40, 'otOtHours': 10, 'otMultiplier': 1.5}, {'otRegPay': 880, 'otPay': 330, 'otGross': 1210}),
 ('overtime-calculator.html', {'otHourly': 22, 'otRegHours': 40, 'otOtHours': 10, 'otMultiplier': 1.5}, {'otRegPay': 880, 'otPay': 330, 'otGross': 1210}),   # standalone page (spec step 2)
 ('overtime-calculator.html', {'otHourly': 25, 'otRegHours': 40, 'otOtHours': 5, 'otMultiplier': 1.5}, {'otRegPay': 1000, 'otPay': 187.5, 'otGross': 1187.5}),   # US FLSA example
 ('overtime-calculator.html', {'otHourly': 22, 'otRegHours': 40, 'otOtHours': 10, 'otMultiplier': 2}, {'otRegPay': 880, 'otPay': 440, 'otGross': 1320}),   # double time
 ('overtime-calculator.html', {'otHourly': 40, 'otRegHours': 0, 'otOtHours': 10, 'otMultiplier': 1.375}, {'otRegPay': 0, 'otPay': 550, 'otGross': 550}),   # KSA Art. 107 example
 ('labor-calculators.html', {'pcSalary': 75000, 'pcPeriods': '26', 'pcDeduction': 25}, {'pcGross': 75000 / 26, 'pcNet': 75000 / 26 * 0.75, 'pcYearlyNet': 56250}),
 ('labor-calculators.html', {'crTarget': 120000, 'crDays': 220, 'crExpenses': 20}, {'crDaily': 144000 / 220, 'crHourly': 144000 / 220 / 8, 'crMonthly': 12000}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'end', 'eosStart': '2019-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 45000}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'resign', 'eosStart': '2019-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 30000}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'resign', 'eosStart': '2023-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 5000}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'resign', 'eosStart': '2025-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 0}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'resign', 'eosStart': '2014-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 95000}),
 ('end-of-service-calculator.html', {'eosWage': 10000, 'eosReason': 'art80', 'eosStart': '2014-01-01', 'eosEnd': '2026-01-01', 'eosUnpaid': 0}, {'eosDue': 0}),
 # ---------------- health
 ('health-calculators.html', {'hiGender': 'male', 'hiHeight': 170}, {'hiResult': A(50 + 2.3 * (170 / 2.54 - 60), 0.15)}),
 ('health-calculators.html', {'hwWeight': 70, 'hwFactor': 30}, {'hwResult': 2100, 'hwResultL': 2.1}),
 ('health-calculators.html', {'bfWeight': 70, 'bfHeight': 175, 'bfAge': 30, 'bfSex': 'm'}, {'bfPct': 1.2 * bmi + 0.23 * 30 - 16.2}),
 ('health-calculators.html', {'bfWeight': 70, 'bfHeight': 175, 'bfAge': 30, 'bfSex': 'f'}, {'bfPct': 1.2 * bmi + 0.23 * 30 - 5.4}),
 ('health-calculators.html', {'hrAge': 25}, {'hrMax': 195}),
 ('health-calculators.html', {'cbWeight': 70, 'cbMins': 30, 'cbMet': 8}, {'cbKcal': 280}),
 ('health-calculators.html', {'pcDistance': 10, 'pcPace': 5}, {'pcSpeed': 12}),
 ('health-calculators.html', {'bmrWeight': 70, 'bmrHeight': 175, 'bmrAge': 30, 'bmrGender': 'male'}, {'bmrValue': A(bmr_m, 1)}),
 ('health-calculators.html', {'bmrWeight': 70, 'bmrHeight': 175, 'bmrAge': 30, 'bmrGender': 'female'}, {'bmrValue': A(bmr_m - 166, 1)}),
 ('health-calculators.html', {'thrAge': 30}, {'thrMax': 190, 'thrZone': T('133')}),
 ('health-calculators.html', {'ormWeight': 100, 'ormReps': 5}, {'ormMax': 100 * (1 + 5 / 30)}),
 ('health-calculators.html', {'tdeeWeight': 70, 'tdeeHeight': 175, 'tdeeAge': 30, 'tdeeGender': 'male', 'tdeeActivity': '1.55'}, {'tdeeValue': A(bmr_m * 1.55, 1)}),
 ('health-calculators.html', {'bsaHeight': 175, 'bsaWeight': 70}, {'bsaValue': math.sqrt(175 * 70 / 3600)}),
 ('bmi-calculator.html', {'bpUnit': 'metric', 'bpCm': 175, 'bpKg': 70}, {'bpBmi': bmi}),
 ('bmi-calculator.html', {'bpUnit': 'imperial', 'bpFt': 5, 'bpIn': 9, 'bpLb': 165}, {'bpBmi': 703 * 165 / 69 ** 2}),
 ('bmi-calculator.html', {'bpUnit': 'ftkg', 'bpFt': 5, 'bpIn': 7, 'bpKg': 70}, {'bpBmi': 70 / (67 * 0.0254) ** 2}),   # feet/inches + kg (India)
 ('calorie-calculator.html', {'clSex': 'm', 'clAge': 30, 'clUnit': 'metric', 'clCm': 175, 'clKg': 70, 'clAct': '1.55'}, {'clBmr': A(bmr_m, 1), 'clKeep': A(bmr_m * 1.55, 1)}),
 ('everyday-calculators.html', {'bmiHeight': 170, 'bmiWeight': 70}, {'bmiValue': 70 / 1.7 ** 2}),
 # ---------------- everyday / percentage / math
 ('everyday-calculators.html', {'tdBill': 80, 'tdTip': 15, 'tdDiscount': 10}, {'tdTotal': 84}),
 ('everyday-calculators.html', {'taxSubtotal': 200, 'taxRate': 8}, {'taxTax': 16, 'taxTotal': 216}),
 ('everyday-calculators.html', {'upPrice1': 10, 'upWeight1': 2, 'upPrice2': 18, 'upWeight2': 3}, {'upUnit1': 5, 'upUnit2': 6}),
 ('everyday-calculators.html', {'dcPrice': 200, 'dcPct': 15}, {'dcAmount': 30, 'dcFinal': 170}),
 ('discount-calculator.html', {'dcPrice': 200, 'dcPct': 15}, {'dcAmount': 30, 'dcFinal': 170}),   # standalone page (spec step 2)
 ('discount-calculator.html', {'dcPrice': 250, 'dcPct': 70}, {'dcAmount': 175, 'dcFinal': 75}),
 ('ovulation-calculator.html', {'ovLmp': '2026-01-01', 'ovCycle': 28}, {'ovDay': T('15 January'), 'ovWindow': T('10 January'), 'ovNext': T('29 January'), 'ovDue': T('8 October')}),
 ('ovulation-calculator.html', {'ovLmp': '2026-01-01', 'ovCycle': 35}, {'ovDay': T('22 January'), 'ovNext': T('5 February')}),
 ('sleep-calculator.html', {'sleepTime': '07:00', 'sleepLatency': 15}, {'sleepBest': T('21:45')}),
 ('sleep-calculator.html', {'sleepTime': '06:30', 'sleepLatency': 0}, {'sleepBest': T('21:30')}),
 ('roman-numeral-converter.html', {'romIn': '1994'}, {'romOut': T('MCMXCIV')}),
 ('roman-numeral-converter.html', {'romIn': 'MMXXVI'}, {'romOut': T('2026')}),
 ('number-base-converter.html', {'nbIn': '255', 'nbFrom': 10, 'nbTo': 36}, {'nbBin': T('11111111'), 'nbHex': T('FF'), 'nbOct': T('377'), 'nbCustom': T('73')}),
 ('prime-factorization-calculator.html', {'pfIn': '360'}, {'pfFactors': T('2³ × 3² × 5'), 'pfDivCount': 24}),
 ('prime-factorization-calculator.html', {'pfIn': '1001'}, {'pfFactors': T('7 × 11 × 13'), 'pfDivCount': 8}),
 ('prime-factorization-calculator.html', {'pfIn': '28'}, {'pfSum': 56, 'pfDivCount': 6, 'pfPairs': T('4 × 7')}),
 ('prime-factorization-calculator.html', {'pfIn': '18446744073709551617'}, {'pfFactors': T('274177 × 67280421310721'), 'pfDivCount': 4}),
 ('time-calculator.html', {'durH1': 1, 'durM1': 45, 'durS1': 30, 'durH2': 2, 'durM2': 30, 'durS2': 45}, {'durRes': T('4:16:15'), 'durSecs': 15375}),
 ('time-calculator.html', {'durDec': 7.75}, {'durDecMin': 465}),
 # time upgrade (17 Dec): overnight shift 22:30-06:15 = 465 min = 7.75 h; 09:45 + 7 h 30 min = 17:15
 ('time-calculator.html', {'twStart': '22:30', 'twEnd': '06:15', 'twBreak': 0}, {'twMin': 465, 'twDec': 7.75}),
 ('time-calculator.html', {'tmTime': '09:45', 'tmOp': 'add', 'tmH': 7, 'tmM': 30}, {'tmOut': T('17:15 (5:15 PM)')}),
 ('week-number-calculator.html', {'wkDate': '2026-12-11'}, {'wkIso': T('50'), 'wkLeft': 20, 'wkQ': T('Q4')}),
 ('week-number-calculator.html', {'wkDate': '2027-01-01'}, {'wkIso': T('53')}),
 # ---------------- batch 3 (12 Dec 2026)
 ('ac-btu-calculator.html', {'btuUnit': 'm', 'btuL': 4, 'btuW': 4, 'btuSun': 'normal', 'btuPeople': 2}, {'btuArea': T('172'), 'btuNeed': 6000, 'btuUnitSize': 9000}),
 ('ac-btu-calculator.html', {'btuL': 5, 'btuW': 6, 'btuSun': 'sunny', 'btuPeople': 4}, {'btuNeed': 10000, 'btuUnitSize': 12000}),
 ('ac-btu-calculator.html', {'btuSun': 'shade', 'btuPeople': 2}, {'btuNeed': 7200}),
 ('period-calculator.html', {'pdLmp': '2027-03-01', 'pdCycle': 28, 'pdLen': 5}, {'pdNext': T('29 March 2027'), 'pdOv': T('15 March'), 'pdFert': T('10 Mar – 16 Mar')}),
 ('period-calculator.html', {'pdLmp': '2027-03-01', 'pdCycle': 35, 'pdLen': 5}, {'pdNext': T('5 April 2027'), 'pdOv': T('22 March')}),
 ('period-calculator.html', {'pdaD1': '2026-10-29', 'pdaD2': '2026-09-01', 'pdaD3': '2026-11-26', 'pdaD4': '2026-09-29'}, {'pdaN': A(3, 0), 'pdaAvg': A(28.7, 0.05), 'pdaVar': A(2, 0), 'pdaNext': T('25 December')}),   # cycles 28, 30, 28; next = 26 Nov + 29
 ('car-loan-calculator.html', {'alPrice': 100000, 'alDown': 20000, 'alRate': 5, 'alYears': 5, 'alBalloon': 0, 'alType': 'reducing'},
  {'alFinanced': 80000, 'alMonthly': 80000 * (5 / 1200) / (1 - (1 + 5 / 1200) ** -60), 'alInterest': 80000 * (5 / 1200) / (1 - (1 + 5 / 1200) ** -60) * 60 - 80000}),
 ('car-loan-calculator.html', {'alType': 'flat'}, {'alMonthly': (80000 + 80000 * 0.05 * 5) / 60, 'alInterest': 20000, 'alApr': 9.15}),
 ('car-loan-calculator.html', {'alType': 'reducing', 'alBalloon': 20000},
  {'alMonthly': (80000 - 20000 / (1 + 5 / 1200) ** 60) * (5 / 1200) / (1 - (1 + 5 / 1200) ** -60)}),
 # car loan upgrade (17 Dec): trade-in 10,000 with 4,000 owed + 1,000 fees -> 75,000 financed; en sales tax 7 % after trade-in -> 6,300
 ('car-loan-calculator.html', {'alBalloon': 0, 'alTrade': 10000, 'alOwed': 4000, 'alFees': 1000},
  {'alFinanced': 75000, 'alMonthly': A(1415.34, 0.02), 'alInterest': A(9920.55, 0.05), 'alTotal': A(110920.55, 0.05)}),
 ('car-loan-calculator.html', {'alTax': 7, 'alTaxBase': 'after'}, {'alTaxAmt': 6300, 'alFinanced': 81300, 'alMonthly': A(1534.23, 0.02)}),
 ('personal-loan-calculator.html', {'plnAmt': 10000, 'plnRate': 11.5, 'plnTerm': 36, 'plnFee': 0, 'plnFeeMode': 'deduct'}, {'plnPay': A(329.76, 0.01), 'plnInt': A(329.76 * 36 - 10000, 0.3)}),
 ('ip-subnet-calculator.html', {'ipAddr': '192.168.1.10', 'ipCidr': 24}, {'ipNet': T('192.168.1.0/24'), 'ipBcast': T('192.168.1.255'), 'ipMask': T('255.255.255.0'), 'ipHosts': 254}),
 ('ip-subnet-calculator.html', {'ipAddr': '10.20.30.40/20'}, {'ipNet': T('10.20.16.0/20'), 'ipBcast': T('10.20.31.255'), 'ipMask': T('255.255.240.0'), 'ipHosts': 4094}),
 ('time-zone-converter.html', {'tzFrom': 'Asia/Riyadh', 'tzTo': 'Europe/Berlin', 'tzDate': '2026-12-11T12:00'}, {'tzRes': T('10:00'), 'tzFromOff': T('UTC+3'), 'tzToOff': T('UTC+1')}),
 ('time-zone-converter.html', {'tzDate': '2026-07-01T12:00'}, {'tzRes': T('11:00'), 'tzToOff': T('UTC+2')}),
 ('time-zone-converter.html', {'tzTo': 'Asia/Kolkata'}, {'tzRes': T('14:30'), 'tzToOff': T('UTC+5:30')}),
 ('log-calculator.html', {'lgX': '1000', 'lgBase': '10'}, {'lgRes': 3, 'lgLog10': 3, 'lgLn': A(math.log(1000), 0.001)}),
 ('log-calculator.html', {'lgX': '1024', 'lgBase': '2'}, {'lgRes': 10, 'lgLog2': 10}),
 ('log-calculator.html', {'lgX': '81', 'lgBase': '3'}, {'lgRes': 4}),
    # ---------------- batch 4 (12 Dec 2026)
 ('percent-error-calculator.html', {'pceObs': 9.6, 'pceTrue': 9.81}, {'pceErr': abs(9.6 - 9.81) / 9.81 * 100, 'pceSigned': (9.6 - 9.81) / 9.81 * 100, 'pceAbs': 0.21}),
 ('percent-error-calculator.html', {'pceObs': 110, 'pceTrue': 100}, {'pceErr': 10, 'pceSigned': 10}),
 ('half-life-calculator.html', {'hlfN0': 100, 'hlfH': 5730, 'hlfT': 11460, 'hlfPct': 10}, {'hlfN': 25, 'hlfHalves': 2, 'hlfTime': 5730 * math.log2(10), 'hlfLambda': math.log(2) / 5730, 'hlfTau': 5730 / math.log(2)}),
 ('half-life-calculator.html', {'hlfH': 8, 'hlfT': 24}, {'hlfN': 12.5, 'hlfHalves': 3}),
 ('rounding-calculator.html', {'rndX': '2.345', 'rndMode': 'dp', 'rndN': '2'}, {'rndHu': 2.35, 'rndHe': 2.34, 'rndUp': 2.35, 'rndDn': 2.34, 'rndTr': 2.34}),   # exact decimal; NIST SP 811 B.7.1 half-even
 ('rounding-calculator.html', {'rndX': '-2.5', 'rndN': '0'}, {'rndHu': -3, 'rndHe': -2, 'rndUp': -2, 'rndDn': -3, 'rndTr': -2}),
 ('rounding-calculator.html', {'rndX': '123456', 'rndMode': 'sig', 'rndN': '2'}, {'rndHu': 120000}),
 ('scientific-notation-calculator.html', {'xpnIn': '0.000345', 'xpnSig': ''}, {'xpnE': T('3.45E-4'), 'xpnMant': 3.45, 'xpnExp': -4, 'xpnDec': T('0.000345')}),
 ('scientific-notation-calculator.html', {'xpnIn': '6.022e23'}, {'xpnE': T('6.022E23'), 'xpnExp': 23, 'xpnEng': 602.2}),
 ('dice-roller.html', {'diceCount': 2, 'diceSides': '6', 'diceMod': 0, 'diceTarget': 7}, {'diceMin': 2, 'diceMax': 12, 'diceAvg': 7, 'diceEq': 6 / 36 * 100, 'diceGe': 21 / 36 * 100}),
 ('dice-roller.html', {'diceCount': 3, 'diceTarget': 15}, {'diceGe': 20 / 216 * 100, 'diceAvg': 10.5}),   # 15..18: 10 + 6 + 3 + 1 of 216
 ('protein-calculator.html', {'prtW': 70, 'prtUnit': 'kg', 'prtGroup': 'adult', 'prtCal': 2000}, {'prtDay': 56, 'prtPerKg': 0.8, 'prtAmdr': 2000 * 0.10 / 4, 'prtPct': 56 * 4 / 2000 * 100}),   # Health Canada RDA 0.80 g/kg
 ('protein-calculator.html', {'prtGroup': 'active'}, {'prtDay': 70 * 1.4, 'prtPerKg': 1.4}),   # ISSN 1.4-2.0 g/kg
 ('protein-calculator.html', {'prtGroup': 'preg', 'prtUnit': 'lb', 'prtW': 150}, {'prtDay': 150 * 0.45359237 * 1.1}),
 ('pregnancy-weight-gain-calculator.html', {'gwtUnit': 'metric', 'gwtH': 165, 'gwtW': 60, 'gwtNow': 65, 'gwtType': 'single'}, {'gwtBmi': 60 / 1.65 ** 2, 'gwtCat': T('Normal'), 'gwtGain': 25 * 0.45359237, 'gwtTarget': 60 + 25 * 0.45359237, 'gwtSoFar': 5}),   # CDC 25-35 lb
 ('pregnancy-weight-gain-calculator.html', {'gwtType': 'twins'}, {'gwtGain': 37 * 0.45359237}),   # CDC twins 37-54 lb
 ('pregnancy-weight-gain-calculator.html', {'gwtType': 'single', 'gwtW': 90}, {'gwtCat': T('Obese'), 'gwtGain': 11 * 0.45359237}),   # BMI 33.1 -> 11-20 lb
 ('rent-vs-buy-calculator.html', {'rvbPrice': 300000, 'rvbDown': 20, 'rvbRate': 6.5, 'rvbTerm': 30, 'rvbRent': 1500, 'rvbApp': 3, 'rvbRentUp': 3, 'rvbInv': 5, 'rvbOwn': 1.5, 'rvbBuyC': 3, 'rvbSellC': 6, 'rvbYears': 10},
  {'rvbMonthly': amort(240000, 6.5, 360), 'rvbEquity': A(300000 * 1.03 ** 10 - (240000 * (1 + 6.5 / 1200) ** 120 - amort(240000, 6.5, 360) * ((1 + 6.5 / 1200) ** 120 - 1) / (6.5 / 1200)), 0.5), 'rvbVerdict': T('Buying')}),
 ('rent-vs-buy-calculator.html', {'rvbYears': 2}, {'rvbVerdict': T('Renting')}),   # 9 % transaction costs not recovered in 2 years
 ('shoe-size-converter.html', {'shoeSys': 'eu', 'shoeVal': 42}, {'shoeUk': 8, 'shoeUsm': 9, 'shoeUsw': 10, 'shoeCm': 26.5, 'shoeMondo': 265}),   # last 28 cm = 11.02 in -> UK 3 x 11.02 - 25
 ('shoe-size-converter.html', {'shoeSys': 'cm', 'shoeVal': 25}, {'shoeEu': 40, 'shoeUk': 6.5, 'shoeMondo': 250}),
    # ---------------- batch 5 (12 Dec 2026): RFC 4648 §10 test vectors, RFC 3986 / MDN percent-encoding, calendar day counts
 ('base64-encoder-decoder.html', {'b64Mode': 'enc', 'b64Var': 'std', 'b64In': 'f'}, {'b64Out': T('Zg==')}),
 ('base64-encoder-decoder.html', {'b64In': 'foob'}, {'b64Out': T('Zm9vYg=='), 'b64OutLen': 8}),
 ('base64-encoder-decoder.html', {'b64In': 'foobar'}, {'b64Out': T('Zm9vYmFy'), 'b64InLen': 6, 'b64OutLen': 8}),
 ('base64-encoder-decoder.html', {'b64In': 'سلام'}, {'b64Out': T('2LPZhNin2YU='), 'b64InLen': 8}),
 ('base64-encoder-decoder.html', {'b64Var': 'url', 'b64In': '??>'}, {'b64Out': T('Pz8-')}),
 ('base64-encoder-decoder.html', {'b64Mode': 'dec', 'b64Var': 'std', 'b64In': 'Zm9vYmE='}, {'b64Out': T('fooba'), 'b64OutLen': 5}),
 ('url-encoder-decoder.html', {'uenMode': 'enc', 'uenScope': 'comp', 'uenIn': 'шеллы'}, {'uenOut': T('%D1%88%D0%B5%D0%BB%D0%BB%D1%8B'), 'uenCount': 10}),   # MDN example
 ('url-encoder-decoder.html', {'uenIn': 'a b&c=d/e?'}, {'uenOut': T('a%20b%26c%3Dd%2Fe%3F'), 'uenCount': 5}),
 ('url-encoder-decoder.html', {'uenScope': 'full'}, {'uenOut': T('a%20b&c=d/e?'), 'uenCount': 1}),
 ('url-encoder-decoder.html', {'uenScope': 'form'}, {'uenOut': T('a+b%26c%3Dd%2Fe%3F')}),
 ('url-encoder-decoder.html', {'uenMode': 'dec', 'uenScope': 'comp', 'uenIn': '%D8%B3%D9%84%D8%A7%D9%85'}, {'uenOut': T('سلام'), 'uenOutLen': 4}),
 ('day-counter.html', {'dcnFrom': '2027-01-01', 'dcnTo': '2027-12-31', 'dcnWeekend': 'satsun'}, {'dcnTotal': 365, 'dcnWork': 261, 'dcnOff': 104, 'dcnHours': 8760}),
 ('day-counter.html', {'dcnWeekend': 'frisat'}, {'dcnWork': 260, 'dcnOff': 105}),
 ('day-counter.html', {'dcnFrom': '2028-02-01', 'dcnTo': '2028-02-29', 'dcnWeekend': 'none'}, {'dcnTotal': 29, 'dcnWork': 29}),   # leap February, end day included
 ('day-counter.html', {'dcaStart': '2027-01-01', 'dcaDir': 'add', 'dcaN': 30, 'dcaMode': 'work', 'dcaWeekend': 'satsun'}, {'dcaIso': T('2027-02-12'), 'dcaCal': 42}),
 ('day-counter.html', {'dcaWeekend': 'frisat'}, {'dcaIso': T('2027-02-11')}),
 ('day-counter.html', {'dcaMode': 'cal', 'dcaN': 365}, {'dcaIso': T('2028-01-01'), 'dcaCal': 365}),
 # ---- batch 6 (12 Dec 2026)
 ('binary-hex-calculator.html', {'bhxBase': '16', 'bhxA': 'FF', 'bhxOp': 'add', 'bhxB': '1'}, {'bhxHex': T('100'), 'bhxBin': T('100000000')}),
 ('binary-hex-calculator.html', {'bhxBase': '10', 'bhxA': '17', 'bhxOp': 'div', 'bhxB': '5'}, {'bhxDec': 3, 'bhxRem': 2}),
 ('long-division-calculator.html', {'ldvA': '22', 'ldvB': '7'}, {'ldvRep': T('3.(142857)'), 'ldvQ': 3, 'ldvR': 1}),
 ('long-division-calculator.html', {'ldvA': '7', 'ldvB': '12'}, {'ldvRep': T('0.58(3)')}),
 ('number-sequence-calculator.html', {'seqType': 'geom', 'seqA1': 3, 'seqD': 2, 'seqN': 5}, {'seqNth': 48, 'seqSum': 93}),
 ('surface-area-calculator.html', {'sfaShape': 'cube', 'sfaL': 3}, {'sfaTotal': 54, 'sfaVol': 27}),
 ('p-value-calculator.html', {'pvlDist': 'z', 'pvlStat': 1.53, 'pvlTail': 'left'}, {'pvlP': A(0.93699, 1e-5)}),   # NIST eda3671
 ('p-value-calculator.html', {'pvlDist': 't', 'pvlDf': 10, 'pvlStat': 2.228, 'pvlTail': 'two'}, {'pvlP': A(0.05, 1e-4)}),   # NIST eda3672
 ('p-value-calculator.html', {'pvlDist': 'chi', 'pvlDf': 10, 'pvlStat': 18.307, 'pvlTail': 'right'}, {'pvlP': A(0.05, 1e-4)}),   # NIST eda3674
 ('heat-index-calculator.html', {'hixUnit': 'f', 'hixT': 100, 'hixRH': 55}, {'hixHI': A(124, 1)}),   # NWS
 ('heat-index-calculator.html', {'hixRH': 15}, {'hixHI': A(96, 1)}),
 ('resistor-color-code-calculator.html', {'rccBands': '3', 'rccB1': 'blue', 'rccB2': 'grey', 'rccB3': 'red'}, {'rccR': 6.8, 'rccTol': T('20')}),   # IEC 60062
 ('resistor-color-code-calculator.html', {'rccBands': '5', 'rccB1': 'red', 'rccB2': 'yellow', 'rccB3': 'white', 'rccB4': 'orange', 'rccB5': 'brown'}, {'rccR': 249, 'rccTol': T('1')}),
 ('voltage-drop-calculator.html', {'vdrPhase': '1', 'vdrMat': 'cu', 'vdrV': 230, 'vdrI': 16, 'vdrL': 30, 'vdrLU': 'm', 'vdrA': 2.5}, {'vdrDrop': 6.62, 'vdrR': 0.2069}),
 ('molarity-calculator.html', {'molFind': 'mass', 'molMw': 58.44, 'molVol': 250, 'molConc': 0.5}, {'molG': A(7.305, 1e-3)}),
 ('molarity-calculator.html', {'dilC1': 1, 'dilV1': 50, 'dilC2': 0.1}, {'dilV2': 500, 'dilAdd': 450}),
 ('molecular-weight-calculator.html', {'mwF': '(NH4)2SO4'}, {'mwM': A(132.134, 0.002), 'mwAtoms': 15}),   # CIAAW 2024
 ('molecular-weight-calculator.html', {'mwF': 'CuSO4*5H2O'}, {'mwM': A(249.677, 0.002)}),
 ('tire-size-calculator.html', {'tireW': 205, 'tireAR': 55, 'tireRim': 16, 'tireW2': 225, 'tireAR2': 45, 'tireRim2': 17}, {'tireD': A(631.9, 0.05), 'tireSW': A(112.8, 0.05), 'tireRev': 504}),
 ('refinance-calculator.html', {'rfiBal': 250000, 'rfiRate': 6.8, 'rfiLeft': 25, 'rfiNewRate': 6.3, 'rfiNewTerm': 25, 'rfiCost': 4000}, {'rfiOldPay': 1735.18, 'rfiNewPay': 1656.91, 'rfiBreak': 52, 'rfiNet': 19481.49}),
 ('mortgage-payoff-calculator.html', {'mpoBal': 200000, 'mpoRate': 6, 'mpoLeft': 25, 'mpoExtra': 0, 'mpoLump': 20000}, {'mpoPay': 1288.6, 'mpoIntSave': 57701.05}),
 ('debt-consolidation-calculator.html', {'dcsRate': 8, 'dcsTerm': 4, 'dcsFee': 0}, {'dcsOldPay': 570, 'dcsNewPay': 366.19, 'dcsSave': 866.44}),
 ('day-of-the-week-calculator.html', {'dowDate': '2000-01-01'}, {'dowIso': T('1999-W52-6')}),   # ISO 8601
 ('day-of-the-week-calculator.html', {'dowDate': '2024-12-30'}, {'dowIso': T('2025-W01-1')}),
 ('day-of-the-week-calculator.html', {'dowDate': '2027-01-01'}, {'dowIso': T('2026-W53-5'), 'dowDoy': 1}),
 ('water-tank-calculator.html', {'wtkShape': 'rect', 'wtkUnit': 'cm', 'wtkL': 200, 'wtkW': 100, 'wtkH': 150, 'wtkFill': 100, 'wtkUse': 500}, {'wtkCap': A(3000, 0.5), 'wtkUs': A(792.5, 0.1), 'wtkUk': A(659.9, 0.1), 'wtkNow': A(2000, 0.5), 'wtkDays': A(4.0, 0.05)}),   # NIST SP 811 B.9 gallons
 ('water-tank-calculator.html', {'wtkShape': 'hcyl', 'wtkUnit': 'cm', 'wtkL': 200, 'wtkD': 100, 'wtkFill': 25}, {'wtkCap': A(1570.8, 0.1), 'wtkNow': A(307.1, 0.1)}),
 ('amps-watts-converter.html', {'awcSys': 'ac1', 'awcFrom': 'a', 'awcVal': 16, 'awcV': 230, 'awcPf': 0.9}, {'awcW': A(3312, 0.5), 'awcKva': A(3.68, 0.001)}),
 ('amps-watts-converter.html', {'awcSys': 'ac3', 'awcFrom': 'kw', 'awcVal': 10, 'awcV': 400, 'awcPf': 0.85}, {'awcA': A(16.98, 0.01), 'awcKva': A(11.765, 0.001)}),
 ('linear-equation-solver.html', {'lesN': '2', 'lesA11': '12', 'lesA12': '3', 'lesB1': '15', 'lesA21': '2', 'lesA22': '-3', 'lesB2': '13'}, {'lesX': T('2'), 'lesY': T('−3'), 'lesDet': T('−42')}),   # OpenStax 7.8
 ('linear-equation-solver.html', {'lesN': '3', 'lesA11': '1', 'lesA12': '1', 'lesA13': '1', 'lesB1': '6', 'lesA21': '0', 'lesA22': '2', 'lesA23': '5', 'lesB2': '-4', 'lesA31': '2', 'lesA32': '5', 'lesA33': '-1', 'lesB3': '27'}, {'lesX': T('5'), 'lesY': T('3'), 'lesZ': T('−2'), 'lesDet': T('−21')}),
 ('decimal-to-fraction-converter.html', {'dtfIn': '1.2(45)', 'dtfMax': 100}, {'dtfFrac': T('137/110'), 'dtfApprox': T('71/57')}),
 ('decimal-to-fraction-converter.html', {'dtfIn': '3.14159', 'dtfMax': 1000}, {'dtfApprox': T('355/113')}),
 ('military-time-converter.html', {'mtcIn': '3:30 pm'}, {'mtc24': T('15:30'), 'mtcMin': 930}),
 ('military-time-converter.html', {'mtcIn': '12:00 am'}, {'mtc24': T('00:00')}),   # NIST times of day
 ('salary-increase-calculator.html', {'sriCur': 8000, 'sriPer': 'month', 'sriType': 'pct', 'sriVal': 10, 'sriInfl': 3, 'sriYears': 5}, {'sriNew': 8800, 'sriYearInc': 9600, 'sriReal': A(6.80, 0.005), 'sriProj': A(12884.08, 0.01)}),
 ('interest-rate-calculator.html', {'ircMode': 'pay', 'ircP': 100000, 'ircN': 60, 'ircPay': 2000, 'ircFee': 0}, {'ircApr': A(7.420, 0.001), 'ircEar': A(7.678, 0.001)}),   # Reg Z App J
 ('interest-rate-calculator.html', {'ircMode': 'flat', 'ircP': 100000, 'ircN': 60, 'ircFlat': 5, 'ircFee': 1000}, {'ircApr': A(9.154, 0.001), 'ircAprFee': A(9.586, 0.001), 'ircPayOut': 2083.33}),
 ('salary-to-hourly-calculator.html', {'sthAmt': 60000, 'sthPer': 'year', 'sthHrs': 40, 'sthWks': 52, 'sthDays': 5, 'sthOff': 15}, {'sthHour': 28.85, 'sthWeek': 1153.85, 'sthMonth': 5000, 'sthEff': 30.61}),   # OPM: annual ÷ hours
 ('salary-to-hourly-calculator.html', {'sthAmt': 8000, 'sthPer': 'month', 'sthHrs': 48, 'sthWks': 52, 'sthDays': 6, 'sthOff': 0}, {'sthHour': 38.46, 'sthYear': 96000}),
 ('significant-figures-calculator.html', {'sgfMode': 'count', 'sgfA': '0.00832407'}, {'sgfCount': T('6')}),   # OpenStax Chem 2e 1.5
 ('significant-figures-calculator.html', {'sgfMode': 'count', 'sgfA': '70.607'}, {'sgfCount': T('5')}),
 ('significant-figures-calculator.html', {'sgfMode': 'round', 'sgfA': '0.90275', 'sgfN': 4, 'sgfRnd': 'he'}, {'sgfRes': T('0.9028')}),   # OpenStax ex. 1.3(d)
 ('significant-figures-calculator.html', {'sgfMode': 'round', 'sgfA': '0.051065', 'sgfN': 4, 'sgfRnd': 'he'}, {'sgfRes': T('0.05106')}),   # OpenStax ex. 1.3(c)
 ('significant-figures-calculator.html', {'sgfMode': 'calc', 'sgfOp': 'mul', 'sgfA': '4.56', 'sgfB': '1.4', 'sgfRnd': 'hu'}, {'sgfRes': T('6.4')}),
 ('circle-calculator.html', {'cirKnown': 'a', 'cirVal': 100, 'cirUnit': 'cm'}, {'cirR': A(5.6419, 0.0001), 'cirD': A(11.2838, 0.0001), 'cirC': A(35.4491, 0.0001)}),
 ('circle-calculator.html', {'cirKnown': 'r', 'cirVal': 5, 'cirUnit': 'cm'}, {'cirC': A(31.4159, 0.0001), 'cirA': A(78.5398, 0.0001)}),
 ('cm-to-inches-converter.html', {'ucvDir': 'ab', 'ucvVal': 30}, {'ucvOut': A(11.811, 0.0001)}),
 ('cm-to-inches-converter.html', {'ucvDir': 'ba', 'ucvVal': 12}, {'ucvOut': A(30.48, 0.0001)}),
    # 18 Dec 2026 upgrades batch 23 (#gjx)
 ('gold-calculator.html', {'gjxW': 10, 'gjxR': 400, 'gjxK': '21', 'gjxM0': 25, 'gjxX': 15}, {'gjxT': A(4312.5, 0.005), 'gjxG': A(3500, 0.005), 'gjxM': A(250, 0.005), 'gjxV': A(562.5, 0.005), 'gjxP': A(431.25, 0.005)}),
 ('gold-calculator.html', {'gjxW': 10, 'gjxR': 400, 'gjxK': '18', 'gjxM0': 25, 'gjxX': 0}, {'gjxT': A(3250, 0.005)}),
    # 18 Dec 2026 upgrades batch 22 (#fgb..#rsx)
 ('brazil-termination-pay-calculator.html', {'fgbS': 3000, 'fgbM': 24}, {'fgbF': A(2304, 0.005), 'fgbD': A(240, 0.005), 'fgbT': A(5760, 0.005)}),
 ('brazil-vacation-pay-calculator.html', {'bvxS': 3000, 'bvxDA': 14, 'bvxDB': 10, 'bvxDC': 6}, {'bvxT': A(4000, 0.005), 'bvxA': A(1866.67, 0.005), 'bvxC': A(800, 0.005)}),
 ('thirteenth-salary-calculator.html', {'thxG': 3000, 'thxI': 250, 'thxR': 100}, {'thxN': A(2650, 0.005), 'thxA': A(1500, 0.005), 'thxB': A(1150, 0.005)}),
 ('vacation-pay-calculator.html', {'rkxA': 2000, 'rkxM': 8, 'rkxT': 5, 'rkxY': 28}, {'rkxC': A(27333.33, 0.01), 'rkxD': A(13.67, 0.005)}),
 ('france-severance-pay-calculator.html', {'fnxS': 3000, 'fnxY': 3, 'fnxE': 18000}, {'fnxP': A(6000, 0.005), 'fnxM': A(2, 0), 'fnxC': A(1800, 0.005)}),
 ('spain-severance-pay-calculator.html', {'sfnA': 30000, 'sfnW': 200, 'sfnT': 5, 'sfnY': 30}, {'sfnV': A(940.14, 0.01), 'sfnD': A(11.44, 0.005), 'sfnS': A(82.19, 0.005)}),
 ('spain-unemployment-benefit-calculator.html', {'spuP0': 1200, 'spuH': 50, 'spuW': 800}, {'spuP': A(600, 0.005), 'spuT': A(1400, 0.005)}),
 ('germany-holiday-entitlement-calculator.html', {'guhF': 30, 'guhK': 5, 'guhN': 3, 'guhH0': 8}, {'guhD': A(18, 0.05), 'guhH': A(144, 0.05)}),
 ('germany-maternity-leave-calculator.html', {'mgxN': 2400, 'mgxD': 98}, {'mgxT': A(7840, 0.005), 'mgxY': A(80, 0.005), 'mgxK': A(1274, 0.005), 'mgxE': A(6566, 0.005)}),
 ('russia-sick-pay-calculator.html', {'rsxA': 2000, 'rsxD': 10}, {'rsxN': A(17400, 0.005), 'rsxE': A(6000, 0.005), 'rsxF': A(14000, 0.005)}),
    # 18 Dec 2026 upgrades batch 21 (#szx..#sdx)
 ('shoe-size-converter.html', {'szxL': 26.5, 'szxA': 1.5}, {'szxE': A(42, 0), 'szxI': A(28, 0.05), 'szxM': A(265, 0)}),
 ('egypt-income-tax-calculator.html', {'egxS': 10000, 'egxP': 15, 'egxI': 12}, {'egxR': A(2.68, 0.005), 'egxN': A(11500, 0.005), 'egxV': A(10267.86, 0.005)}),
 ('egypt-fuel-price-calculator.html', {'efxD': 120, 'efxC': 8, 'efxR': 24.5, 'efxN': 4}, {'efxP': A(58.8, 0.005), 'efxT': A(235.2, 0.005), 'efxL': A(9.6, 0.05)}),
 ('jordan-income-tax-calculator.html', {'joxW': 1000}, {'joxE': A(75, 0.005), 'joxR': A(142.5, 0.005), 'joxN': A(925, 0.005), 'joxC': A(1142.5, 0.005)}),
 ('jordan-income-tax-calculator.html', {'joxW': 5000}, {'joxR': A(531.95, 0.01)}),
 ('morocco-income-tax-calculator.html', {'moxG': 10000}, {'moxT': A(494.8, 0.005), 'moxC': A(268.8, 0.005), 'moxA': A(226, 0.005), 'moxE': A(1749.8, 0.005)}),
 ('saudi-electricity-bill-calculator.html', {'sexW': 1500, 'sexH': 8, 'sexD': 30, 'sexP': 0.21, 'sexQ': 0.18}, {'sexC': A(75.6, 0.005), 'sexK': A(360, 0.05), 'sexN': A(64.8, 0.005)}),
 ('net-salary-calculator.html', {'nsgN': 10000, 'nsgP': 10}, {'nsgG': A(11111.11, 0.005), 'nsgD': A(1111.11, 0.005)}),
 ('inheritance-calculator.html', {'ihxE': 240000, 'ihxA': 1, 'ihxB': 8}, {'ihxS': A(30000, 0.005), 'ihxP': A(12.5, 0.005), 'ihxR': A(210000, 0.005)}),
 ('progress-payment-calculator.html', {'pprC': 1000000, 'pprR': 10, 'pprL': 5, 'pprH': 50}, {'pprT': A(50000, 0.005), 'pprA': A(25000, 0.005), 'pprB': A(25000, 0.005)}),
 ('salary-deduction-limit-calculator.html', {'sdxI': 3500, 'sdxM': 60, 'sdxR': 4}, {'sdxP': A(175000, 0.005), 'sdxT': A(210000, 0.005), 'sdxF': A(35000, 0.005)}),
    # 18 Dec 2026 upgrades batch 20 (#dmx..#rfx)
 ('drywall-calculator.html', {'dmxA': 1000, 'dmxU': 'f'}, {'dmxT': A(370, 0), 'dmxC': A(138, 0), 'dmxR': A(2, 0)}),
 ('drywall-calculator.html', {'dmxA': 100, 'dmxU': 'm'}, {'dmxT': A(121, 0), 'dmxC': A(67, 0)}),
 ('attic-insulation-calculator.html', {'ibxA': 1000, 'ibxC': 40, 'ibxX': 5}, {'ibxN': A(27, 0), 'ibxE': A(26.25, 0.005)}),
 ('cut-fill-calculator.html', {'cfxH': 3, 'cfxN': 1.5}, {'cfxR': A(4.5, 0.005), 'cfxL': A(5.41, 0.005), 'cfxA': A(33.69, 0.005), 'cfxG': A(66.67, 0.005)}),
 ('army-body-fat-calculator.html', {'abxW': 200, 'abxF': 28, 'abxT': 24}, {'abxG': A(189.5, 0.05), 'abxL': A(10.5, 0.05), 'abxM': A(144, 0.05)}),
 ('waist-to-hip-ratio-calculator.html', {'wtqW': 90, 'wtqH': 175}, {'wtqR': A(0.51, 0.005), 'wtqM': A(87.5, 0.05)}),
 ('currency-converter.html', {'fxmA': 1000, 'fxmM': 3.75, 'fxmO': 3.65}, {'fxmC': A(100, 0.005), 'fxmP': A(2.67, 0.005), 'fxmF': A(3750, 0.005), 'fxmR': A(3650, 0.005)}),
 ('gpa-calculator.html', {'fgxC': 82, 'fgxW': 30, 'fgxT': 85}, {'fgxN': A(92, 0.05), 'fgxK': A(87.4, 0.05), 'fgxZ': A(57.4, 0.05)}),
 ('matrix-calculator.html', {'vcxA1': 1, 'vcxA2': 2, 'vcxA3': 3, 'vcxB1': 4, 'vcxB2': 5, 'vcxB3': 6}, {'vcxD': A(32, 0), 'vcxG': A(12.93, 0.005)}),
 ('scientific-calculator.html', {'sfxX': 12345.678, 'sfxS': 3}, {'sfxR': A(12300, 0), 'sfxO': A(4, 0)}),
 ('zakat-al-fitr-calculator.html', {'kfxP': 15, 'kfxN': 3}, {'kfxT': A(450, 0.005), 'kfxM': A(30, 0), 'kfxD': A(9, 0)}),
 ('hijri-date-converter.html', {'hjxY': 10}, {'hjxH': A(10.31, 0.005), 'hjxD': A(3652, 0), 'hjxX': A(109, 0)}),
 ('ramadan-countdown.html', {'rfxF': '04:45', 'rfxM': '18:05', 'rfxN': '30'}, {'rfxH': T('13:20'), 'rfxE': T('10:40'), 'rfxT': A(400, 0.05)}),
    # 18 Dec 2026 upgrades batch 19 (#apx..#swx)
 ('atal-pension-yojana-calculator.html', {'apxA': 25, 'apxD': '5', 'apxL': '5000'}, {'apxM': A(577, 0), 'apxN': A(376, 0), 'apxX': A(49800, 0)}),
 ('cgpa-to-percentage-calculator.html', {'sgaS1': 8.2, 'sgaW1': 22, 'sgaS2': 7.6, 'sgaW2': 24, 'sgaS3': 8.8, 'sgaW3': 20, 'sgaS4': 9, 'sgaW4': 22}, {'sgaC': A(8.37, 0.005), 'sgaP': A(79.54, 0.005)}),
 ('ctc-to-in-hand-salary-calculator.html', {'hkxC': 1200000, 'hkxH': 10, 'hkxI': 5}, {'hkxN': A(1320000, 0), 'hkxR': A(4.76, 0.005)}),
 ('epf-calculator.html', {'epxS': 25000, 'epxY': 25, 'epxH': 'c'}, {'epxP': A(5786, 0), 'epxN': A(27, 0)}),
 ('epf-calculator.html', {'epxS': 25000, 'epxY': 25, 'epxH': 'a'}, {'epxP': A(9643, 0)}),
 ('gratuity-calculator-india.html', {'gyxS': 50000, 'gyxY': 10, 'gyxM': 7}, {'gyxN': A(250000, 0), 'gyxC': A(317308, 0)}),
 ('income-tax-calculator-india.html', {'atxT': 200000, 'atxD0': 50000}, {'atxN': A(150000, 0), 'atxJ': A(22500, 0), 'atxS': A(45000, 0), 'atxM': A(37500, 0)}),
 ('kvp-calculator.html', {'kvxA': 100000, 'kvxR': 7}, {'kvxK': A(200000, 0), 'kvxF': A(194455, 1)}),
 ('lakh-to-crore-converter.html', {'lkxL': 12}, {'lkxM': A(100000, 0), 'lkxY': A(1200000, 0), 'lkxD': A(3288, 0)}),
 ('nps-calculator.html', {'npxC': 50000, 'npxT': '30'}, {'npxS': A(15600, 0), 'npxN': A(34400, 0)}),
 ('post-office-mis-calculator.html', {'mrdA': 900000, 'mrdR': 7.4, 'mrdQ': 6.7}, {'mrdM': A(5550, 0), 'mrdD': A(396088, 2)}),
 ('scss-calculator.html', {'scqM': 15000, 'scqR': 8.2}, {'scqD': A(2196000, 0), 'scqQ': A(45018, 0), 'scqX': A(20500, 0)}),
 ('swp-calculator.html', {'swxW': 30000, 'swxY': 20, 'swxR': 8, 'swxG': 0}, {'swxC': A(3586629, 2), 'swxP': A(4500000, 0)}),
    # 17 Dec 2026 upgrades batch 18 (#emx..#shl)
 ('emi-calculator.html', {'emxE': 25000, 'emxR': 8.5, 'emxY': 20}, {'emxP': A(2880771, 1), 'emxT': A(6000000, 0)}),
 ('emi-calculator.html', {'emxE': 25000, 'emxR': 8.5, 'emxY': 30}, {'emxP': A(3251341, 1)}),
 ('sip-calculator.html', {'sglG0': 10000000, 'sglY': 15, 'sglR': 12}, {'sglP': A(19819, 0), 'sglI': A(3567420, 0)}),
 ('fd-calculator.html', {'fdxR': 7, 'fdxT': 30, 'fdxN': 5}, {'fdxA': A(4.9, 0.005), 'fdxC': A(4900, 0)}),
 ('rd-calculator.html', {'rdxG': 500000, 'rdxY': 5, 'rdxR': 7}, {'rdxP': A(6951, 0), 'rdxD': A(417060, 0)}),
 ('gst-calculator.html', {'gtcS': 500000, 'gtcU': 300000, 'gtcR': 18}, {'gtcN': A(36000, 0), 'gtcO': A(90000, 0)}),
 ('ppf-calculator.html', {'pfeB': 4000000, 'pfeD0': 150000, 'pfeR': 7.1, 'pfeY': '5'}, {'pfeV': A(6562173, 1), 'pfeD': A(750000, 0)}),
 ('ppf-calculator.html', {'pfeB': 4000000, 'pfeD0': 0, 'pfeR': 7.1, 'pfeY': '5'}, {'pfeV': A(5636472, 1)}),
 ('sukanya-samriddhi-yojana-calculator.html', {'ssqB': '2022-05-10', 'ssqO': '2026-12-01'}, {'ssqM': T('1 December 2047'), 'ssqL': T('1 December 2041'), 'ssqW': T('10 May 2040')}),
 ('hra-calculator.html', {'hrxS': 50000, 'hrxH': 20000, 'hrxM': 'm'}, {'hrxR': A(25000, 0), 'hrxY': A(240000, 0)}),
 ('hra-calculator.html', {'hrxS': 50000, 'hrxH': 30000, 'hrxM': 'n'}, {'hrxR': A(25000, 0), 'hrxE': A(20000, 0)}),
 ('nsc-calculator.html', {'nsxA0': 100000, 'nsxR': 7.7}, {'nsxD': A(34544, 1), 'nsxA': A(7700, 0), 'nsxF': A(10360, 1)}),
 ('profit-loss.html', {'pmxC': 80, 'pmxM': 20}, {'pmxP': A(100, 0.005), 'pmxK': A(25, 0.005), 'pmxG': A(20, 0.005)}),
 ('plaster-tile-calculator.html', {'skxL0': 5, 'skxW': 4, 'skxD': 0.9, 'skxPc': 60, 'skxX': 10}, {'skxP': A(32, 0), 'skxL': A(17.1, 0.005)}),
 ('surveying-calculator.html', {'shlE1': 0, 'shlN1': 0, 'shlE2': 50, 'shlN2': 0, 'shlE3': 55, 'shlN3': 40, 'shlE4': 0, 'shlN4': 30}, {'shlA': A(1825, 0.005), 'shlH': A(0.1825, 0.00005), 'shlP': A(176.21, 0.005)}),
    # 17 Dec 2026 upgrades batch 17 (#hmy..#fbx)
 ('asphalt-calculator.html', {'hmyU': 'i', 'hmyT': 10, 'hmyH': 2}, {'hmyA': A(818.2, 0.05), 'hmyP': A(81.8, 0.05)}),
 ('asphalt-calculator.html', {'hmyU': 'm', 'hmyT': 10, 'hmyH': 5}, {'hmyA': A(85.1, 0.05)}),
 ('sod-calculator.html', {'sdqD': 10, 'sdqB': 8, 'sdqH': 6}, {'sdqS': A(102.54, 0.005), 'sdqC': A(78.54, 0.005)}),
 ('siding-calculator.html', {'sgxN': 10, 'sgxW': 3, 'sgxH': 4, 'sgxPc': 12.5, 'sgxX': 10}, {'sgxP': A(13, 0), 'sgxL': A(140, 0)}),
 ('conception-date-calculator.html', {'cnxD': '2026-11-01'}, {'cnxE': T('25 July 2027'), 'cnxL': T('30 July 2027')}),
 ('pregnancy-week-calculator.html', {'pwxL': '2026-09-01', 'pwxW': 20}, {'pwxD': T('19 January 2027')}),
 ('rmd-calculator.html', {'rdqA': 10000, 'rdqF': 20, 'rdqS': 5}, {'rdqN': A(7500, 0.005), 'rdqM': A(625, 0.005)}),
 ('roth-ira-calculator.html', {'rtxC': 7000, 'rtxN': 22, 'rtxL': 12, 'rtxY': 25, 'rtxG': 7}, {'rtxR': A(29634, 0), 'rtxT': A(33433, 0)}),
 ('social-security-calculator.html', {'ssxA1': 62, 'ssxB1': 1400, 'ssxA2': 70, 'ssxB2': 2480, 'ssxX': 85}, {'ssxB': A(80.4, 0.05), 'ssxE': A(386400, 0), 'ssxL': A(446400, 0)}),
 ('capital-gains-tax-calculator.html', {'cgxP': '2026-03-15'}, {'cgxD': T('16 March 2027')}),
 ('weighted-percentage-calculator.html', {'wfxH': 95, 'wfxQ': 80, 'wfxW1': 30, 'wfxW2': 30, 'wfxW3': 40, 'wfxT': 93}, {'wfxN': A(101.25, 0.005), 'wfxM': A(92.5, 0.005)}),
 ('federal-income-tax-calculator.html', {'fbxB': 5000, 'fbxS': 5}, {'fbxN': A(3267.5, 0.005), 'fbxF': A(1100, 0.005)}),
    # 17 Dec 2026 upgrades batch 16 (#pft..#sbx)
 ('brick-calculator.html', {'pftN': 5200, 'pftP': 500, 'pftW': 2.5, 'pftT': 10}, {'pftL': A(11, 0), 'pftK': A(13.0, 0.05), 'pftR': A(2, 0), 'pftE': A(300, 0)}),
 ('concrete-mix-calculator.html', {'gkxF': 30, 'gkxD': 14, 'gkxC': 'I'}, {'gkxS': A(26.4, 0.05), 'gkxT': A(6.9, 0.05)}),
 ('egfr-calculator.html', {'kmxS': 1.0, 'kmxU': 'm', 'kmxA': 60, 'kmxW': 80, 'kmxH': 175, 'kmxX': 'f'}, {'kmxC': A(76, 0), 'kmxI': A(62, 0), 'kmxM': A(1.00, 0.005)}),
 ('egfr-calculator.html', {'kmxS': 88.42, 'kmxU': 'u', 'kmxA': 60, 'kmxW': 80, 'kmxH': 175, 'kmxX': 'm'}, {'kmxC': A(89, 0), 'kmxM': A(1.00, 0.005)}),
 ('due-date-calculator.html', {'sbxD': '2026-12-01', 'sbxE': '3'}, {'sbxDue': T('21 August 2027'), 'sbxL': T('14 November 2026')}),
    # 17 Dec 2026 upgrades batch 15 (#pnx..#psx)
 ('pregnancy-weight-gain-calculator.html', {'pnxC': 'n', 'pnxW': 30, 'pnxU': 'lb'}, {'pnxT': T('25.0–35.0')}),
 ('ovulation-calculator.html', {'vbxD1': '2026-10-01', 'vbxD2': '2026-10-29', 'vbxD3': '2026-11-29'}, {'vbxA': A(29.5, 0.05), 'vbxV': A(3, 0)}),
 ('calorie-deficit-calculator.html', {'qdxU': 'kg', 'qdxL': 5, 'qdxW': 4}, {'qdxD': A(1375, 0)}),
 ('day-counter.html', {'bteD': '1990-03-15', 'bteT': '2027-01-01'}, {'bteN': A(73, 0), 'bteY': A(37, 0)}),
 ('mortgage-points-calculator.html', {'mpbL': 300000, 'mpbT': 30, 'mpbR': 7, 'mpbP': 2, 'mpbR2': 6.5}, {'mpbA': A(1896.20, 0.005), 'mpbB': A(1955.99, 0.005), 'mpbC': A(6000, 0.005)}),
 ('annuity-payout-calculator.html', {'psxB': 300000, 'psxR': 5, 'psxG': 2, 'psxN': 25}, {'psxF': A(17457.95, 0.005), 'psxM': A(1454.83, 0.005), 'psxL': A(28080.01, 0.005), 'psxT': A(559183.31, 0.005)}),
    # 17 Dec 2026 upgrades batch 14 (#bex..#dhx)
 ('bmi-calculator.html', {'bexU': 'i', 'bexH': 69, 'bexW': 200, 'bexT2': 25}, {'bexT': A(169.3, 0.05), 'bexB': A(29.5, 0.05), 'bexD': A(-30.7, 0.05)}),
 ('waist-to-height-ratio-calculator.html', {'whxHt': 69}, {'whxM': A(34.5, 0.05), 'whxL': A(27.6, 0.05), 'whxH': A(41.4, 0.05)}),
 ('overtime-calculator.html', {'otxR': 20, 'otxM': '2', 'otxH': 40, 'otxG': 1000}, {'otxN': A(5, 0.05), 'otxP': A(200, 0.005), 'otxE': A(22.22, 0.005)}),
 ('rental-yield-calculator.html', {'rtmR': 1500, 'rtmE': 3000, 'rtmY': 5}, {'rtmP': A(300000, 0), 'rtmG': A(6, 0.005), 'rtmN': A(15000, 0.005)}),
 ('p-value-calculator.html', {'czxC': 99}, {'czxT': A(2.5758, 0.00005), 'czxO': A(2.3263, 0.00005), 'czxA': A(0.01, 0.0000005)}),
 ('debt-consolidation-calculator.html', {'fexB': 6000, 'fexR': 22, 'fexP': 5, 'fexM': 12, 'fexPay': 300}, {'fexS': A(775.45, 0.01), 'fexI': A(1075.45, 0.01), 'fexF': A(300, 0.005), 'fexL': A(2700, 0.005)}),
 ('bond-yield-calculator.html', {'teyY': 3.5, 'teyT': '35', 'teyS': 0}, {'teyF': A(5.38, 0.005), 'teyC': A(5.38, 0.005)}),
 ('url-encoder-decoder.html', {'upxU': 'example.org/a?x=1&y=2'}, {'upxH': T('example.org'), 'upxQ': A(2, 0)}),
 ('linear-equation-solver.html', {'lixM1': 0.5, 'lixB1': 0, 'lixM2': -2, 'lixB2': 5}, {'lixA': A(90, 0)}),
 ('down-payment-calculator.html', {'dhxS': 60000, 'dhxDp': 10, 'dhxCp': 3}, {'dhxP': A(461538, 0), 'dhxD': A(46153.85, 0.005), 'dhxC': A(13846.15, 0.005)}),
    # 17 Dec 2026 upgrades batch 13 (#mcx..#fcx)
 ('macro-calculator.html', {'mcxP': 150, 'mcxC': 200, 'mcxF': 70, 'mcxA': 14}, {'mcxK': A(2128, 0), 'mcxPP': A(28.2, 0.005), 'mcxCP': A(37.6, 0.005), 'mcxFP': A(29.6, 0.005)}),
 ('debt-snowball-calculator.html', {'mnxB': 5000, 'mnxR': 20, 'mnxP': 3, 'mnxF': 25}, {'mnxM': A(183, 0), 'mnxI': A(5601.5, 0.01), 'mnxT': A(10601.5, 0.01)}),
 ('401k-calculator.html', {'wrxA': 20000, 'wrxF': '12', 'wrxS': 0}, {'wrxN': A(15600, 0.005), 'wrxX': A(2000, 0.005), 'wrxT': A(4400, 0.005)}),
 ('closing-cost-calculator.html', {'spxP': 400000, 'spxM': 250000, 'spxC': 6, 'spxO': 3000, 'spxT': 0}, {'spxN': A(123000, 0.005), 'spxK': A(24000, 0.005), 'spxS': A(27000, 0.005)}),
 ('land-area-calculator.html', {'luxV': 1, 'luxU': 'acre'}, {'luxM': A(4046.86, 0.005), 'luxH': A(0.4047, 0.00005), 'luxF': A(0.9633, 0.00005), 'luxS': A(43560, 0.005)}),
 ('protein-calculator.html', {'pgxG': 30, 'pgxF': '12.6'}, {'pgxW': A(238, 0), 'pgxO': A(8.4, 0.05)}),
 ('mortgage-calculator.html', {'bwxL': 200000, 'bwxR': 5, 'bwxY': 15}, {'bwxI': A(10453.85, 0.01), 'bwxP': A(790.79, 0.005), 'bwxT': A(13.3, 0.05)}),
 ('molarity-calculator.html', {'ppxC': 250, 'ppxM': 100.09}, {'ppxN': A(2.498, 0.0005), 'ppxL': A(0.002498, 0.0000005), 'ppxW': A(0.025, 0.00005)}),
 ('accounting-calculator.html', {'mmxC': 60, 'mmxP': 80}, {'mmxM': A(25, 0.005), 'mmxG': A(20, 0.005), 'mmxK': A(33.33, 0.005)}),
 ('big-number-calculator.html', {'fcxN': 100}, {'fcxS': T('10¹⁵⁷'), 'fcxD': A(158, 0), 'fcxZ': A(24, 0)}),
    # 17 Dec 2026 upgrades batch 12 (#dsx..#zsx)
 ('discount-calculator.html', {'dsxP': 200, 'dsxA': 30, 'dsxB': 15, 'dsxC': 0}, {'dsxF': A(119, 0.005), 'dsxE': A(40.5, 0.005), 'dsxS': A(81, 0.005)}),
 ('compound-interest-calculator.html', {'gsxG': 1000000, 'gsxS': 0, 'gsxR': 8, 'gsxY': 30}, {'gsxM': A(670.98, 0.005), 'gsxC': A(241552.47, 0.01), 'gsxI': A(758447.53, 0.01)}),
 ('loan-calculator.html', {'laxP': 1000, 'laxR': 6, 'laxY': 30}, {'laxL': A(166791.61, 0.005), 'laxT': A(360000, 0.005), 'laxI': A(193208.39, 0.005)}),
 ('auto-lease-calculator.html', {'mfxM': 'apr', 'mfxV': 6}, {'mfxA': A(6, 0.005), 'mfxF': A(0.0025, 0.000001)}),
 ('blood-pressure-calculator.html', {'mpxS': 140, 'mpxD': 90}, {'mpxM': A(107, 0), 'mpxP': A(50, 0)}),
 ('a1c-calculator.html', {'gmxU': 'mmol', 'gmxV': 10}, {'gmxG': A(7.6, 0.005), 'gmxI': A(60, 0)}),
 ('hourly-to-salary-calculator.html', {'hwxS': 60000, 'hwxH': 37.5, 'hwxWk': 48}, {'hwxR': A(33.33, 0.005), 'hwxM': A(5000, 0.005), 'hwxW': A(1250, 0.005)}),
 ('calorie-calculator.html', {'kbxA': '6.8', 'kbxU': 'lb', 'kbxW': 180, 'kbxM': 45}, {'kbxK': A(437, 0), 'kbxH': A(583, 0), 'kbxF': A(57, 0)}),
 ('significant-figures-calculator.html', {'snxN': '6.02e23'}, {'snxS': T('10²³'), 'snxE': T('10²¹'), 'snxC': T('6.02E23')}),
 ('descriptive-statistics-calculator.html', {'zsxX': 85, 'zsxM': 100, 'zsxS': 15}, {'zsxZ': A(-1, 0.005), 'zsxB': A(15.87, 0.005), 'zsxA': A(84.13, 0.005)}),
    # 17 Dec 2026 upgrades batch 11 (#brx..#tlx)
 ('amps-watts-converter.html', {'brxAh': 100, 'brxV': 12, 'brxW': 500, 'brxD': 80, 'brxE': 90}, {'brxWh': A(1200, 0.005), 'brxU': A(864, 0.005), 'brxT': T('1:44'), 'brxA': A(46.3, 0.005)}),
 ('resistor-color-code-calculator.html', {'rpxL': '4.7k 4.7k'}, {'rpxS': A(9400, 0.005), 'rpxP': A(2350, 0.005), 'rpxN': A(2, 0)}),
 ('ac-btu-calculator.html', {'btxU': 'kw', 'btxV': 5}, {'btxB': A(17061, 0), 'btxK': A(5, 0.005), 'btxT': A(1.42, 0.005), 'btxC': A(4299, 0)}),
 ('binary-hex-calculator.html', {'tcxN': '16', 'tcxV': -1000}, {'tcxB': T('1111 1100 0001 1000'), 'tcxH': T('FC18'), 'tcxU': A(64536, 0)}),
 ('refinance-calculator.html', {'coxH': 400000, 'coxB': 200000, 'coxM': 90}, {'coxL': A(360000, 0.005), 'coxC': A(160000, 0.005), 'coxN': A(50, 0.005)}),
 ('mortgage-payoff-calculator.html', {'mqxB': 200000, 'mqxR': 6, 'mqxY': 5}, {'mqxP': A(3866.56, 0.005), 'mqxI': A(31993.62, 0.005), 'mqxT': A(231993.62, 0.01)}),
 ('height-calculator.html', {'hcxU': 'ftin', 'hcxA': 6, 'hcxB': 0}, {'hcxC': A(182.9, 0.05), 'hcxF': T('6′'), 'hcxI': A(72, 0.005)}),
 ('tire-size-calculator.html', {'doxC': '0120'}, {'doxW': A(1, 0), 'doxY': A(2020, 0)}),
 ('rent-vs-buy-calculator.html', {'prxP': 300000, 'prxM': 1000}, {'prxR': A(25, 0.005), 'prxY': A(4, 0.005)}),
 ('grout-calculator.html', {'tlxU': 'ft', 'tlxA': 100, 'tlxL': 24, 'tlxW': 12, 'tlxWs': 10, 'tlxB': 8}, {'tlxN': A(55, 0), 'tlxBx': A(7, 0), 'tlxE': A(2, 0.005)}),
    # 17 Dec 2026 upgrades batch 10 (#wbx..#ffx)
 ('wind-chill-calculator.html', {'wbxU': 'kn', 'wbxV': 50}, {'wbxMs': A(25.72, 0.005), 'wbxKm': A(92.6, 0.005), 'wbxMph': A(57.54, 0.005), 'wbxB': A(10, 0)}),
 ('ev-charging-cost-calculator.html', {'ecxB': 60, 'ecxF': 20, 'ecxT': 80, 'ecxP': 7.4, 'ecxE': 90}, {'ecxK': A(36, 0.005), 'ecxG': A(40, 0.005), 'ecxH': T('5:24')}),
 ('heat-index-calculator.html', {'dpxU': 'c', 'dpxT': 30, 'dpxRH': 60}, {'dpxD': A(21.4, 0.05), 'dpxS': A(8.6, 0.05), 'dpxA': A(18.2, 0.05)}),
 ('voltage-drop-calculator.html', {'vsxPh': '3', 'vsxM': 'cu', 'vsxV': 400, 'vsxI': 32, 'vsxLU': 'm', 'vsxL': 50, 'vsxPct': 3}, {'vsxA': A(3.98, 0.005), 'vsxS': T('4 mm'), 'vsxP': A(2.99, 0.005)}),
 ('interest-rate-calculator.html', {'dtxR': 10}, {'dtxD': A(7.27, 0.005), 'dtx72': A(7.2, 0.005), 'dtxT': A(11.53, 0.005)}),
 ('carpet-calculator.html', {'scxU': 'in', 'scxN': 13, 'scxT': 10, 'scxR': 7.5, 'scxW': 36}, {'scxLen': A(18.96, 0.005), 'scxA': A(56.88, 0.005), 'scxPer': A(17.5, 0.005)}),
 ('rent-affordability-calculator.html', {'rixR': 1500, 'rixP': 25}, {'rixM': A(6000, 0.005), 'rixY': A(72000, 0.005), 'rix40': A(60000, 0.005)}),
 ('days-between-dates-calculator.html', {'adxS': '2027-01-01', 'adxOp': 'sub', 'adxN': 100}, {'adxD': T('2026-09-23'), 'adxWk': A(14, 0), 'adxDy': A(2, 0)}),
 ('salary-increase-calculator.html', {'srxC': 50000, 'srxG': 60000, 'srxY': 3}, {'srxT': A(20, 0.005), 'srxA': A(6.27, 0.005), 'srxN': A(3132.93, 0.005)}),
 ('lean-body-mass-calculator.html', {'ffxU': 'imp', 'ffxW': 180, 'ffxH': 70, 'ffxB': 15}, {'ffxL': A(153, 0.05), 'ffxF': A(21.95, 0.005), 'ffxN': A(22.09, 0.005)}),
    # 17 Dec 2026 upgrades batch 9 (#wlx..#pvx)
 ('wallpaper-calculator.html', {'wlxU': 'ft', 'wlxL': 14, 'wlxW': 11, 'wlxRw': 20.5, 'wlxRl': 33, 'wlxP': 0}, {'wlxS': A(9, 0), 'wlxSl': A(11.33, 0.005), 'wlxPr': A(2, 0), 'wlxR': A(5, 0)}),
 ('carb-calculator.html', {'cbxT': 30, 'cbxF': 8, 'cbxS': 6, 'cbxK': 250}, {'cbxN': A(16, 0.05), 'cbxH': A(19, 0.05), 'cbxP': A(48, 0)}),
 ('confidence-interval-calculator.html', {'cixC': '99', 'cixE': 3, 'cixP': 50, 'cixN': 0}, {'cixS': A(1844, 0), 'cixZ': A(2.576, 0.0005)}),
 ('salary-to-hourly-calculator.html', {'shxR': 25, 'shxH': 40, 'shxO': 5, 'shxM': 1.5, 'shxW': 52}, {'shxWk': A(1187.5, 0.005), 'shxY': A(61750, 0.005), 'shxMo': A(5145.83, 0.005), 'shxE': A(26.39, 0.005)}),
 ('business-days-calculator.html', {'bdxM': '2027-02-10', 'bdxWe': 'frisat', 'bdxHd': 8}, {'bdxD': A(28, 0), 'bdxE': A(8, 0), 'bdxW': A(20, 0), 'bdxH': A(160, 0)}),
 ('long-division-calculator.html', {'ldxA': 22, 'ldxB': 7}, {'ldxQ': A(3, 0), 'ldxR': A(1, 0), 'ldxMx': T('1/7'), 'ldxD': T('(142857)')}),
 ('surface-area-calculator.html', {'saxA': 94, 'saxV': 60, 'saxK': 0.5}, {'saxA2': A(23.5, 0.00005), 'saxV2': A(7.5, 0.00005), 'saxR2': A(3.1333, 0.00005)}),
 ('water-tank-calculator.html', {'wtxV': 2000, 'wtxF': 20, 'wtxP': 40}, {'wtxNow': A(800, 0.005), 'wtxNeed': A(1200, 0.005), 'wtxT': T('1:00'), 'wtxE': T('0:40')}),
 ('cat-age-calculator.html', {'ctxH': 60}, {'ctxY': A(11, 0), 'ctxM': A(0, 0)}),
 ('paver-calculator.html', {'pvxU': 'ft', 'pvxL': 12, 'pvxW': 10, 'pvxPl': 8, 'pvxPw': 4}, {'pvxP': A(44, 0.005), 'pvxN': A(64, 0), 'pvxI': A(105.78, 0.005)}),
    # 17 Dec 2026 upgrades batch 8 (#gpx..#pfx)
 ('wire-gauge-calculator.html', {'gpxG': '10', 'gpxN': 3}, {'gpxA': A(15.78, 0.005), 'gpxS': T('5 AWG'), 'gpxM': A(16, 0)}),
 ('molecular-weight-calculator.html', {'mlxM': 58.44, 'mlxG': 10, 'mlxT': 2}, {'mlxN': A(0.1711, 0.00005), 'mlxW': A(116.88, 0.005)}),
 ('loan-comparison-calculator.html', {'lcaL': 20000, 'lcaR': 7, 'lcaY': 5, 'lcaF': 500}, {'lcaX': A(94.04, 0.005), 'lcaP1': A(396.02, 0.005), 'lcaP2': A(405.92, 0.005), 'lcaT': A(24355.47, 0.005)}),
 ('cd-calculator.html', {'cdwD': 10000, 'cdwA': 4.25, 'cdwM': 6, 'cdwP': 3}, {'cdwN': A(105.69, 0.005), 'cdwE': A(210.29, 0.005), 'cdwX': A(104.6, 0.005), 'cdwY': A(2.13, 0.005)}),
 ('deck-calculator.html', {'dkrL': 480, 'dkrS': 72, 'dkrB': 1.5, 'dkrG': 4}, {'dkrT': A(84, 0), 'dkrN': A(12, 0), 'dkrA': A(3.89, 0.005), 'dkrP': A(8, 0), 'dkrW': A(68.57, 0.005)}),
 ('rounding-calculator.html', {'rmxL': '12.46 27.38 60.16', 'rmxD': 1}, {'rmxA': T('60.1'), 'rmxR': A(100.1, 0.005), 'rmxE': A(100, 0)}),
 ('sleep-calculator.html', {'slbT': 8, 'slbL': '6.5 7 6 5.5 7 8 9'}, {'slbD': T('7:00'), 'slbS': T('49:00'), 'slbN': T('5 / 7')}),
 ('horsepower-calculator.html', {'hprP': 150, 'hprPu': 'hp', 'hprW': 1300, 'hprWu': 'kg'}, {'hprH': A(115.4, 0.05), 'hprK': A(86, 0.05), 'hprKg': A(8.67, 0.005), 'hprLb': A(19.11, 0.005)}),
 ('gravel-calculator.html', {'grcQ': 5, 'grcR': 1.6, 'grcD': 5}, {'grcA': A(62.5, 0.05), 'grcV': A(3.13, 0.005), 'grcX': A(672.7, 0.05)}),
 ('prime-factorization-calculator.html', {'pfxL': '84 126'}, {'pfxG': A(42, 0), 'pfxM': A(252, 0), 'pfxR': T('2 : 3')}),
    # 17 Dec 2026 upgrades batch 7 (#dgp..#sqd)
 ('dog-age-calculator.html', {'dgpH': 20}, {'dgpR': A(31.8, 0.05), 'dgpE': T('6 months')}),
 ('random-number-generator.html', {'lodN': 49, 'lodK': 6, 'lodM': 3}, {'lodO': T('56.66'), 'lodP': A(1.765, 0.0005), 'lodA': T('53.66')}),
 ('cubic-yard-calculator.html', {'cybV': 5, 'cybM': '2800', 'cybBs': 2, 'cybT': 10}, {'cybW': A(7, 0.005), 'cybMt': A(6.35, 0.005), 'cybB': A(68, 0), 'cybTr': A(1, 0)}),
 ('grade-average-calculator.html', {'gdlG': '12 15 9 14 16 11', 'gdlK': 1, 'gdlD': 'high'}, {'gdlA': A(13.6, 0.005), 'gdlO': A(12.83, 0.005), 'gdlR': A(9, 0)}),
 ('dividend-yield-calculator.html', {'dvgI': 500, 'dvgY': 4, 'dvgT': 15, 'dvgG': 5}, {'dvgC': A(176470.59, 0.005), 'dvgA': A(7058.82, 0.005), 'dvg10': A(814.45, 0.005), 'dvgD': A(14.2, 0.05)}),
 ('budget-calculator.html', {'bskA': 1200, 'bskB': 800, 'bskC': 1000, 'bskD': 300, 'bskE': 700, 'bskI': 4000}, {'bskM': A(333.33, 0.005), 'bskW': A(76.92, 0.005), 'bskP': A(8.33, 0.005)}),
 ('day-of-the-week-calculator.html', {'dwyD': '2026-06-15', 'dwyW': '0', 'dwyY': 2026}, {'dwyN': T('2031'), 'dwyL': T('2031 · 2036 · 2042 · 2053 · 2059'), 'dwyC': A(14, 0)}),
 ('pool-volume-calculator.html', {'phxV': 50000, 'phxT': 5, 'phxC': 5, 'phxK': 12, 'phxP': 0.3}, {'phxCst': A(17.44, 0.005), 'phxH': A(290.7, 0.05), 'phxE': A(58.1, 0.05), 'phxHr': A(24.2, 0.05)}),
 ('base64-encoder-decoder.html', {'bszN': 1000, 'bszU': 'B'}, {'bszO': A(1336, 0), 'bszW': A(1370, 0), 'bszD': A(1358, 0)}),
 ('number-sequence-calculator.html', {'sqdL': '1 4 9 16 25'}, {'sqdN': T('36 · 49 · 64'), 'sqdF': T('n²'), 'sqd10': A(100, 0)}),
    # 17 Dec 2026 upgrades batch 6 (#ckb..#fnp)
 ('cooking-measurement-converter.html', {'ckbS1': 'round', 'ckbA': 20, 'ckbS2': 'round', 'ckbB': 26, 'ckbQ': 250}, {'ckbF': T('× 1.69'), 'ckbQ2': A(422.5, 0.05), 'ckbEq': A(17.7, 0.05)}),
 ('decimal-to-fraction-converter.html', {'dtrN': 17, 'dtrD': 12}, {'dtrX': T('1.41(6)'), 'dtrP': A(141.67, 0.005), 'dtrM': T('17/12 = 1 5/12')}),
 ('time-zone-converter.html', {'tzmT': '23:30', 'tzmA': 3, 'tzmH': 6, 'tzmM': 45, 'tzmB': 1}, {'tzmR': T('04:15'), 'tzmDay': T('next day'), 'tzmU': T('03:15 UTC')}),
 ('birthday-calculator.html', {'bdwD': '1990-06-15', 'bdwN': 40}, {'bdwDate': T('2030'), 'bdwW': T('Saturday'), 'bdwDays': A(14610, 0)}),
 ('debt-to-income-ratio-calculator.html', {'tdpL': 200000, 'tdpR': 3.5, 'tdpY': 25, 'tdpS': 40, 'tdpO': 300, 'tdpLim': 35}, {'tdpI': A(3832.13, 0.005), 'tdpA': A(45985.62, 0.005), 'tdpP': A(1001.25, 0.005)}),
 ('apy-calculator.html', {'apcRa': 4.9, 'apcCa': '365', 'apcRb': 5, 'apcCb': '1', 'apcD': 10000, 'apcY': 3}, {'apcA': A(5.02, 0.005), 'apcIa': A(1583.43, 0.005), 'apcW': T('Offer A, 7.18 more')}),
 ('half-life-calculator.html', {'hlxA': 100, 'hlxB': 30, 'hlxT': 10}, {'hlxH': A(5.757, 0.0005), 'hlxN': A(1.737, 0.0005), 'hlxOne': A(38.25, 0.005)}),
 ('heloc-calculator.html', {'hldB': 50000, 'hldR': 8.5, 'hldP': 800}, {'hldT': T('6 years 11 months'), 'hldM': A(83, 0), 'hldI': A(16266.91, 0.005)}),
 ('emergency-fund-calculator.html', {'efmF': 15000, 'efmE': 3000, 'efmI': 1000, 'efmC': 10}, {'efmM': A(7.5, 0.05), 'efmG': A(2000, 0.005), 'efmMc': A(8.8, 0.05)}),
 ('fence-calculator.html', {'fnpU': 'in', 'fnpN': 20, 'fnpD': 10, 'fnpH': 30, 'fnpP': 3.5, 'fnpY': 0.6, 'fnpW': 10}, {'fnpB': A(43, 0), 'fnpV': A(1.15, 0.005), 'fnpT': A(25.32, 0.005)}),
    # 17 Dec 2026 upgrades batch 5 (#dnb..#dnm)
 ('dni-letter-calculator.html', {'dnbL': '12345678Z, X1234567L, 87654321A, 00000001R'}, {'dnbV': A(3, 0), 'dnbI': A(1, 0), 'dnbFix': T('87654321X')}),
 ('hsa-calculator.html', {'hsgC': 4000, 'hsgT': 30, 'hsgR': 5, 'hsgY': 20}, {'hsgB': A(132263.82, 0.005), 'hsgS': A(1200, 0.005), 'hsgG': A(52263.82, 0.005)}),
 ('mileage-reimbursement-calculator.html', {'mlvF': 3.5, 'mlvE': 30, 'mlvO': 0.1, 'mlvR': 0.65}, {'mlvM': A(0.433, 0.0005), 'mlvC': A(0.217, 0.0005), 'mlvK': A(433.33, 0.005)}),
 ('password-generator.html', {'pwcL': 12, 'pwcS': '94', 'pwcG': '1e10'}, {'pwcB': A(78.7, 0.05), 'pwcT': A(754050, 0.5)}),
 ('scientific-notation-calculator.html', {'xpaA': 3, 'xpaE': 8, 'xpaO': 'mul', 'xpaB': 2, 'xpaF': 5}, {'xpaR': T('6 × 10¹³'), 'xpaEn': T('6E13'), 'xpaEng': T('60 × 10¹²')}),
 ('square-footage-calculator.html', {'sqbA': 250, 'sqbC': 20, 'sqbW': 10, 'sqbP': 45}, {'sqbN': A(14, 0), 'sqbT': A(630, 0.005), 'sqbL': A(5, 0.005)}),
 ('mulch-soil-calculator.html', {'mlrU': 'imp', 'mlrD': 6, 'mlrI': 0, 'mlrH': 3}, {'mlrV': A(0.26, 0.005), 'mlrF': A(7.07, 0.005), 'mlrA': A(28.27, 0.005)}),
 ('credit-utilization-calculator.html', {'crpB': 3000, 'crpL': 10000, 'crpT': 10, 'crpP': 300, 'crpA': 24}, {'crpM': A(8, 0), 'crpU': A(30, 0.05), 'crpI': A(340.09, 0.005)}),
 ('military-time-converter.html', {'mtdS': '22:00', 'mtdE': '06:30', 'mtdB': 30, 'mtdR': 20}, {'mtdD': T('8:00'), 'mtdH': A(8, 0.005), 'mtdP': A(160, 0.005)}),
 ('density-calculator.html', {'dnmD1': 1, 'dnmV1': 700, 'dnmD2': 0.8, 'dnmV2': 300}, {'dnmD': A(0.94, 0.00005), 'dnmM': A(940, 0.005), 'dnmW': A(74.47, 0.005)}),
    # 17 Dec 2026 upgrades batch 4 (#enb..#bwd)
 ('energy-converter.html', {'enbW': 1000, 'enbH': 3, 'enbP': 0.3}, {'enbK': A(3, 0.0005), 'enbDay': A(0.9, 0.005), 'enbM': A(27, 0.005), 'enbY': A(328.5, 0.005)}),
 ('pythagorean-theorem-calculator.html', {'pydX1': -1, 'pydY1': 0, 'pydX2': 3, 'pydY2': 4}, {'pydD': A(5.656854, 0.000001), 'pydM': T('(1, 2)'), 'pydAng': A(45, 0.005)}),
 ('circle-calculator.html', {'ciaR': 10, 'ciaA': 60}, {'ciaL': A(10.472, 0.0001), 'ciaS': A(52.3599, 0.0001), 'ciaC': A(10, 0.0001), 'ciaSeg': A(9.0586, 0.0001)}),
 ('wedding-budget-calculator.html', {'wgsT': 20000, 'wgsS': 5000, 'wgsM': 12}, {'wgsMo': A(1250, 0.005), 'wgsWk': A(288.46, 0.005), 'wgsTwo': A(625, 0.005), 'wgsPct': A(25, 0.05)}),
 ('ip-subnet-calculator.html', {'ipdH': 50, 'ipdP': 24}, {'ipdC': T('/26'), 'ipdM': T('255.255.255.192'), 'ipdU': A(62, 0), 'ipdN': A(4, 0)}),
 ('dice-roller.html', {'dcpN': 4, 'dcpS': 6, 'dcpK': 1}, {'dcpP': A(51.77, 0.005), 'dcpO': A(1.93, 0.005), 'dcpZ': A(48.23, 0.005)}),
 ('exponent-calculator.html', {'exhB': 2, 'exhY': 1000}, {'exhX': A(9.965784, 0.000001), 'exhLo': T('2^9 = 512'), 'exhHi': T('2^10 = 1,024'), 'exhL': A(3, 0.000001)}),
 ('feddan-converter.html', {'fdpA': 2, 'fdpU': 'kir', 'fdpP': 350000}, {'fdpM': A(1000, 0.005), 'fdpK': A(175000, 0.005), 'fdpF': A(4200000, 0.005), 'fdpS': A(7291.67, 0.005)}),
 ('roof-pitch-calculator.html', {'rpsA': 120, 'rpsU': 'x12', 'rpsV': 6, 'rpsW': 10}, {'rpsR': A(134.16, 0.005), 'rpsT': A(147.58, 0.005), 'rpsF': A(1.118, 0.00005)}),
 ('bandwidth-converter.html', {'bwdS': 25, 'bwdH': 2, 'bwdD': 30}, {'bwdMo': A(675, 0.005), 'bwdHr': A(11.25, 0.005), 'bwdMin': A(187.5, 0.005)}),
    # 17 Dec 2026 upgrades batch 3 (#ppv..#trs)
 ('ppi-calculator.html', {'ppvP': 326, 'ppvD': 30, 'ppvU': 'cm'}, {'ppvN': A(291, 0.5), 'ppvPPD': A(67.2, 0.05)}),
 ('unix-timestamp-converter.html', {'dtgD': '2027-01-01', 'dtgT': '20:00'}, {'dtgU': A(1798833600, 0), 'dtgF': T('<t:1798833600:F>')}),
 ('steps-to-distance-calculator.html', {'stqD': 5, 'stqU': 'km', 'stqL': 75, 'stqLU': 'cm', 'stqG': 8000}, {'stqN': A(6667, 0.5), 'stqPct': A(83, 0.5)}),
 ('pressure-converter.html', {'prdH': 10, 'prdU': 'm', 'prdW': 'sea'}, {'prdA': A(2.018, 0.001), 'prdAtm': A(1.992, 0.001), 'prdPsi': A(29.27, 0.01)}),
 ('log-calculator.html', {'lgxB': 2, 'lgxY': 1000}, {'lgxX': A(9.965784, 0.000001), 'lgxN': A(10, 0), 'lgxP': A(1024, 0)}),
 ('hex-to-rgb-converter.html', {'hxkC': '#1E90FF'}, {'hxkCmyk': T('C 88% · M 44% · Y 0% · K 0%'), 'hxkComp': T('#FF8D1E'), 'hxkGray': T('#7B7B7B')}),
 ('board-foot-calculator.html', {'bflV': 1, 'bflU': 'm3', 'bflP': 500}, {'bflBF': A(423.78, 0.01), 'bflPBF': A(1.18, 0.01), 'bflFt3': A(35.315, 0.001)}),
 ('color-contrast-checker.html', {'ccfT': '#777777', 'ccfB': '#FFFFFF', 'ccfL': '4.5'}, {'ccfS': T('#767676'), 'ccfSR': A(4.54, 0.005), 'ccfNow': A(4.47, 0.005)}),
 ('trig-calculator.html', {'trsA': 5, 'trsB': 7, 'trsC': 60}, {'trsS': A(6.245, 0.0001), 'trsArea': A(15.1554, 0.0001), 'trsP': A(18.245, 0.0001)}),
    # 17 Dec 2026 upgrades batch 2 (#rmy..#pcm)
 ('roman-numeral-converter.html', {'rmyD': '2027-06-12', 'rmyF': 'mdy', 'rmyS': 'dot'}, {'rmyOut': T('VI.XII.MMXXVII'), 'rmyY': T('MMXXVII')}),
 ('week-number-calculator.html', {'wkrY': 2026, 'wkrW': 53}, {'wkrN': A(53, 0), 'wkrMon': T('28 December 2026'), 'wkrSun': T('3 January 2027')}),
 ('stock-average-calculator.html', {'staS': 100, 'staA': 50, 'staP': 30, 'staT': 35}, {'staN': A(300, 0.01), 'staC': A(9000, 0.01), 'staInv': A(14000, 0.01)}),
 ('square-root-calculator.html', {'sqnX': -32, 'sqnN': 5}, {'sqnR': A(-2, 0.000001), 'sqnChk': A(-32, 0.0001)}),
 ('data-storage-converter.html', {'dltS': 50, 'dltSU': 'GB', 'dltV': 100, 'dltVU': 'mbps'}, {'dltT': T('1:06:40'), 'dltSec': A(4000, 0.5), 'dltMb': A(400000, 0.5)}),
 ('fuel-economy-converter.html', {'ftcD': 300, 'ftcDU': 'mi', 'ftcC': 30, 'ftcCU': 'mpgus', 'ftcP': 3.5, 'ftcPU': 'usg'}, {'ftcCost': A(35, 0.01), 'ftcL': A(37.85, 0.01)}),
 ('aspect-ratio-calculator.html', {'asdD': 55, 'asdU': 'in', 'asdW': 16, 'asdH': 9}, {'asdWH': A(47.9, 0.05), 'asdWH2': A(121.8, 0.05), 'asdD2': A(139.7, 0.05)}),
 ('number-base-converter.html', {'nbtN': -42, 'nbtB': '8'}, {'nbtBin': T('1101 0110'), 'nbtHex': T('0xD6')}),
 ('cagr-calculator.html', {'cgyP': 10000, 'cgyR': 7, 'cgyN': 10}, {'cgyF': A(19671.51, 0.01), 'cgyD': A(10.24, 0.01)}),
 ('percent-error-calculator.html', {'pcmA': 50, 'pcmB': 75}, {'pcmCh': A(50, 0.01), 'pcmBack': A(-33.33, 0.01), 'pcmDiff': A(40, 0.01)}),
    # 17 Dec 2026 converter upgrades (#uxa..#uxj)
 ('cm-to-inches-converter.html', {'uxaCm': 30, 'uxaPr': '16'}, {'uxaFr': T('11 13/16'), 'uxaDec': A(11.811, 0.001)}),
 ('feet-to-meters-converter.html', {'uxbFt': 6.2}, {'uxbFtIn': T('2 3/8'), 'uxbM': A(1.88976, 0.0001)}),
 ('km-to-miles-converter.html', {'uxcMin': 5, 'uxcSec': 30, 'uxcDir': 'km'}, {'uxcPace': T('8:51'), 'uxcKmh': A(10.91, 0.01), 'uxcMar': T('3:52:04')}),
 ('kg-to-lbs-converter.html', {'uxdSt': 11, 'uxdLb': 4, 'uxdKgIn': 70}, {'uxdKg': A(71.67, 0.01), 'uxdTot': A(158, 0.01), 'uxdStLb': T('11 st 0.3 lb')}),
 ('cm-to-feet-converter.html', {'uxeFt': 5, 'uxeIn': 10}, {'uxeCm': A(177.8, 0.01), 'uxeTot': A(70, 0.01)}),
 ('grams-to-ounces-converter.html', {'uxfG': 100, 'uxfT': 1}, {'uxfTroy': A(3.2151, 0.0001), 'uxfDwt': A(64.301, 0.001), 'uxfTG': A(31.1035, 0.0001)}),
 ('liters-to-gallons-converter.html', {'uxgP': 1.8, 'uxgDir': 'l'}, {'uxgUS': A(6.814, 0.001), 'uxgUK': A(8.183, 0.001)}),
 ('square-meters-to-square-feet-converter.html', {'uxhL': 4, 'uxhW': 3.5, 'uxhU': 'm'}, {'uxhArea': A(14, 0.01), 'uxhYd2': A(16.74, 0.01)}),
 ('celsius-to-fahrenheit-converter.html', {'uxiD': 10, 'uxiDir': 'c'}, {'uxiOut': A(18, 0.01), 'uxiAbs': A(50, 0.01)}),
 ('kmh-to-mph-converter.html', {'uxjD': 100, 'uxjDU': 'km', 'uxjS': 80, 'uxjSU': 'kmh'}, {'uxjT': T('1 h 15 min'), 'uxjAlt': A(49.71, 0.01)}),
 ('cm-to-feet-converter.html', {'ucvDir': 'ab', 'ucvVal': 180}, {'ucvOut': A(5.9055, 0.0001)}),
 ('feet-to-meters-converter.html', {'ucvDir': 'ab', 'ucvVal': 35000}, {'ucvOut': A(10668, 0.001)}),
 ('feet-to-meters-converter.html', {'ucvDir': 'ba', 'ucvVal': 1}, {'ucvOut': A(3.2808, 0.0001)}),
 ('km-to-miles-converter.html', {'ucvDir': 'ab', 'ucvVal': 42.195}, {'ucvOut': A(26.2188, 0.0001)}),
 ('kg-to-lbs-converter.html', {'ucvDir': 'ab', 'ucvVal': 70}, {'ucvOut': A(154.3236, 0.0001)}),
 ('kg-to-lbs-converter.html', {'ucvDir': 'ba', 'ucvVal': 200}, {'ucvOut': A(90.7185, 0.0001)}),
 ('grams-to-ounces-converter.html', {'ucvDir': 'ab', 'ucvVal': 100}, {'ucvOut': A(3.5274, 0.0001)}),
 ('celsius-to-fahrenheit-converter.html', {'ucvDir': 'ab', 'ucvVal': 37}, {'ucvOut': A(98.6, 0.0001)}),
 ('celsius-to-fahrenheit-converter.html', {'ucvDir': 'ba', 'ucvVal': -40}, {'ucvOut': A(-40, 0.0001)}),
 ('celsius-to-fahrenheit-converter.html', {'ucvDir': 'ba', 'ucvVal': 350}, {'ucvOut': A(176.6667, 0.0001)}),
 ('square-meters-to-square-feet-converter.html', {'ucvDir': 'ab', 'ucvVal': 100}, {'ucvOut': A(1076.391, 0.001)}),
 ('liters-to-gallons-converter.html', {'ucvDir': 'ab', 'ucvVal': 20}, {'ucvOut': A(5.2834, 0.0001)}),
 ('liters-to-gallons-converter.html', {'ucvDir': 'ba', 'ucvVal': 1}, {'ucvOut': A(3.7854, 0.0001)}),
 ('kmh-to-mph-converter.html', {'ucvDir': 'ab', 'ucvVal': 100}, {'ucvOut': A(62.1371, 0.0001)}),
 ('inheritance-calculator.html', {'inhEstate': 10000, 'inhFuneral': 500, 'inhDebt': 500, 'inhBeq': 6000, 'inhBeqMode': 'cap'}, {'inhNet': 9000, 'inhBeqOut': 3000, 'inhDist': 6000}),
 ('inheritance-calculator.html', {'inhEstate': 10000, 'inhFuneral': 0, 'inhDebt': 0, 'inhBeq': 6000, 'inhBeqMode': 'all'}, {'inhBeqOut': 6000, 'inhDist': 4000}),
 ('inheritance-calculator.html', {'inhSpouse': 'h', 'inhSons': 0, 'inhDaus': 1, 'inhFa': '1', 'inhMo': '1', 'inhEstate': 130000, 'inhBeq': 0}, {'inhCase': T('Awl')}),
 ('matrix-calculator.html', {'mtxOp': 'inv', 'mtxAr': '3', 'mtxAc': '3', 'mtxA11': 1, 'mtxA12': 0, 'mtxA13': 2, 'mtxA21': 3, 'mtxA22': 0, 'mtxA23': 0, 'mtxA31': 2, 'mtxA32': 1, 'mtxA33': 4}, {'mtxDet': 6, 'mtxRank': 3, 'mtxTrace': 5}),
 ('matrix-calculator.html', {'mtxOp': 'rref', 'mtxAr': '3', 'mtxAc': '3', 'mtxA11': 1, 'mtxA12': 2, 'mtxA13': 3, 'mtxA21': 4, 'mtxA22': 5, 'mtxA23': 6, 'mtxA31': 7, 'mtxA32': 8, 'mtxA33': 9}, {'mtxDet': 0, 'mtxRank': 2, 'mtxDim': T('3 × 3')}),
 ('big-number-calculator.html', {'bnOp': 'pow', 'bnX': '2', 'bnY': '100'}, {'bnOut': T('1267650600228229401496703205376'), 'bnIntD': 31}),
 ('big-number-calculator.html', {'bnOp': 'div', 'bnX': '22', 'bnY': '7', 'bnP': 10}, {'bnOut': T('3.142857143'), 'bnFracD': 9}),
 ('descriptive-statistics-calculator.html', {'dstData': '2 4 4 4 5 5 7 9'}, {'dstSdP': 2, 'dstMean': 5, 'dstMode': T('4 (×3)')}),
 ('descriptive-statistics-calculator.html', {'dstData': '389950; 230500; 158000; 479000; 639000; 114950; 5500000; 387000; 659000; 529000; 575000; 488800; 1095000', 'dstDec': 0}, {'dstQ1': T('308,750'), 'dstQ3': T('649,000'), 'dstOut': T('5,500,000')}),
 ('everyday-calculators.html', {'tcStart': '22:00', 'tcEnd': '06:00'}, {'tcHoursOut': T('8')}),
 ('everyday-calculators.html', {'tipBill': 50, 'tipPct': 15, 'tipPeople': 2}, {'tipAmount': 7.5, 'tipTotal': 57.5, 'tipPer': 28.75}),
 ('everyday-calculators.html', {'tcHours': 8, 'tcOt': 2, 'tcRate': 15}, {'tcReg': 120, 'tcOtp': 45, 'tcTotal': 165}),
 ('percentage-calculator.html', {'pq1a': 15, 'pq1b': 200}, {'pq1r': 30}),
 ('percentage-calculator.html', {'pq2a': 30, 'pq2b': 120}, {'pq2r': 25}),
 ('percentage-calculator.html', {'pq3a': 80, 'pq3b': 100}, {'pq3r': 25, 'pq3d': 20}),
 ('percentage-calculator.html', {'pq3a': 100, 'pq3b': 80}, {'pq3r': -20}),
 ('percentage-calculator.html', {'pq4a': 200, 'pq4b': 15}, {'pq4up': 230, 'pq4dn': 170}),
 ('percentage-calculator.html', {'pq5a': 45, 'pq5b': 30}, {'pq5r': 150}),
 ('weighted-percentage-calculator.html', {'wpHs': 92, 'wpQd': 88, 'wpTh': 85, 'wpPreset': 'custom', 'wpW1': 30, 'wpW2': 30, 'wpW3': 40}, {'wpResult': 0.3 * 92 + 0.3 * 88 + 0.4 * 85}),
 ('math-calculators.html', {'mpValue': 250, 'mpPercent': 15}, {'mpResult': 37.5}),
 ('math-calculators.html', {'mcFrom': 80, 'mcTo': 100}, {'mcResult': 25}),
 ('math-calculators.html', {'mfA1': 3, 'mfB1': 4, 'mfA2': 1, 'mfB2': 2, 'mfOp': 'add'}, {'mfResult': T('5/4')}),
 ('math-calculators.html', {'mfA1': 3, 'mfB1': 4, 'mfA2': 1, 'mfB2': 2, 'mfOp': 'div'}, {'mfResult': T('3/2')}),
 ('math-calculators.html', {'mxBase': 2, 'mxExp': 10}, {'mxResult': 1024}),
 ('math-calculators.html', {'mrValue': 64, 'mrRoot': 3}, {'mrResult': 4}),
 ('math-calculators.html', {'triA': 3, 'triB': 4, 'triC': 5}, {'triArea': 6, 'triPerim': 12}),
 ('math-calculators.html', {'quadA': 1, 'quadB': -3, 'quadC': 2}, {'quadX1': T('2'), 'quadX2': T('1')}),
 ('math-calculators.html', {'slpX1': 1, 'slpY1': 2, 'slpX2': 4, 'slpY2': 8}, {'slpSlope': 2, 'slpAngle': math.degrees(math.atan(2))}),
 ('math-calculators.html', {'ciRadius': 5}, {'ciArea': math.pi * 25, 'ciCirc': math.pi * 10}),
 ('math-calculators.html', {'dtX1': 1, 'dtY1': 2, 'dtX2': 4, 'dtY2': 6}, {'dtDist': 5}),
 ('math-calculators.html', {'mdX1': 2, 'mdY1': 4, 'mdX2': 8, 'mdY2': 10}, {'mdX': 5, 'mdY': 7}),
 ('math-calculators.html', {'raA1': 3, 'raA2': 6, 'raB1': 10}, {'raB2': 20}),
 ('math-calculators.html', {'spRadius': 5}, {'spVolume': 4 / 3 * math.pi * 125, 'spSurface': 4 * math.pi * 25, 'spDiameter': 10}),
 ('math-calculators.html', {'asRadius': 5, 'asAngle': 60}, {'asArc': 5 * math.pi / 3, 'asSector': 0.5 * 25 * math.pi / 3}),
 ('math-calculators.html', {'matA': 1, 'matB': 2, 'matC': 3, 'matD': 4}, {'matDet': -2}),
 ('math-calculators.html', {'pythA': 3, 'pythB': 4}, {'pythC': 5, 'pythArea': 6}),
 ('math-calculators.html', {'gclA': 12, 'gclB': 18}, {'gclGcf': 6, 'gclLcm': 36}),
 ('math-calculators.html', {'permN': 5, 'permR': 3}, {'permResult': 60, 'permComb': 10}),
 ('math-calculators.html', {'meanInput': '2 4 6 8 10'}, {'meanMean': 6, 'meanMedian': 6, 'meanRange': 8}),
 # ---------------- statistics
 ('statistics-calculators.html', {'stMeanValue': '10, 20, 30, 40, 50'}, {'stMeanResult': 30}),
 ('statistics-calculators.html', {'stMedianValue': '15, 22, 8, 4'}, {'stMedianResult': 11.5}),
 ('statistics-calculators.html', {'stModeValue': '5, 3, 7, 3, 9'}, {'stModeResult': T('3')}),
 ('statistics-calculators.html', {'stStdValue': '2, 4, 4, 4, 5, 5, 7, 9'}, {'stStdPop': 2, 'stStdSample': math.sqrt(32 / 7)}),
 ('statistics-calculators.html', {'corrX': '1 2 3 4 5', 'corrY': '2 4 6 8 10'}, {'corrR': 1}),
 ('statistics-calculators.html', {'ssPop': 10000, 'ssMargin': 5, 'ssConf': 95, 'ssP': 50}, {'ssSize': 370}),
 ('statistics-calculators.html', {'ciMean': 50, 'ciSd': 10, 'ciN': 100, 'ciZ': 1.96}, {'ciLow': 48.04, 'ciHigh': 51.96}),
 ('statistics-calculators.html', {'zValue': 70, 'zMean': 50, 'zSd': 10}, {'zResult': 2}),
 # ---------------- tech / travel / energy
 ('tech-calculators.html', {'dlSize': 500, 'dlSpeed': 10}, {'dlTime': T('6')}),
 ('tech-calculators.html', {'btCapacity': 50, 'btConsumption': 10}, {'btHours': 5}),
 ('tech-calculators.html', {'spDistance': 120, 'spTime': 2}, {'spResult': 60}),
 ('tech-calculators.html', {'dSpeed': 60, 'dTime': 2.5}, {'distResult': 150}),
 ('tech-calculators.html', {'densMass': 10, 'densVol': 2}, {'densResult': 5}),
 ('tech-calculators.html', {'wcTemp': 10, 'wcWind': 15}, {'wcResult': A(35.74 + 0.6215 * 10 - 35.75 * V16 + 0.4275 * 10 * V16, 0.5)}),
 ('tech-calculators.html', {'dewTemp': 25, 'dewHum': 60}, {'dewResult': A(237.7 * dew_g / (17.27 - dew_g), 0.5)}),
 ('travel-calculators.html', {'ttDist': 300, 'ttSpeed': 100}, {'ttResult': T('3')}),
 ('travel-calculators.html', {'tfDist': 500, 'tfCons': 7, 'tfPrice': 1.5}, {'tfLiters': 35, 'tfCost': 52.5}),
 ('travel-calculators.html', {'tsDist': 180, 'tsTime': 2.5}, {'tsResult': 72}),
 ('travel-calculators.html', {'mgDistance': 300, 'mgFuel': 10, 'mgPrice': 3.5}, {'mgMpg': 30, 'mgL100': 235.215 / 30}),
 ('energy-calculators.html', {'ecPower': 1500, 'ecHours': 3, 'ecDays': 30, 'ecPrice': 0.15}, {'ecKwh': 135, 'ecCost': 20.25}),
 ('energy-calculators.html', {'ekPower': 1000, 'ekHours': 5}, {'ekResult': 5}),
 ('energy-calculators.html', {'epVolt': 220, 'epAmp': 10, 'epPf': 0.9}, {'epResult': 1980, 'epResultKw': 1.98}),
 ('energy-calculators.html', {'e3Volt': 400, 'e3Amp': 20, 'e3Pf': 0.85}, {'e3Result': math.sqrt(3) * 400 * 20 * 0.85, 'e3ResultKw': math.sqrt(3) * 400 * 20 * 0.85 / 1000}),
 ('energy-calculators.html', {'soSize': 5, 'soCost': 15000, 'soPrice': 0.15, 'soUsage': 6000}, {'soSavings': 900, 'soPayback': 15000 / 900, 'soTotal': 22500}),
 ('marketing-calculators.html', {'mkCost': 500, 'mkClicks': 250}, {'mkCpcOut': 2}),
 ('marketing-calculators.html', {'mkCpmCost': 200, 'mkImpressions': 100000}, {'mkCpmOut': 2}),
 ('marketing-calculators.html', {'mkConversions': 120, 'mkVisitors': 10000}, {'mkCvrOut': 1.2}),
 ('marketing-calculators.html', {'mkRevenue': 2500, 'mkAdCost': 500}, {'mkRoasOut': T('5')}),
 ('marketing-calculators.html', {'lcLtv': 9000, 'lcCac': 3000}, {'lcRatio': T('3')}),
 # ---------------- construction / land / survey
 ('construction-calculators.html', {'areaShape': 'rect', 'areaL1': 5, 'areaL2': 4}, {'areaResult': 20}),
 ('construction-calculators.html', {'areaShape': 'tri', 'areaL1': 5, 'areaH': 4}, {'areaResult': 10}),
 ('construction-calculators.html', {'areaShape': 'circ', 'areaR': 2}, {'areaResult': math.pi * 4}),
 ('construction-calculators.html', {'volShape': 'cuboid', 'volL1': 3, 'volL2': 2, 'volH': 4}, {'volResult': 24}),
 ('construction-calculators.html', {'volShape': 'cyl', 'volR': 1.5, 'volH': 4}, {'volResult': math.pi * 2.25 * 4}),
 ('construction-calculators.html', {'volShape': 'sph', 'volR': 1.5}, {'volResult': 4 / 3 * math.pi * 1.5 ** 3}),
 ('construction-calculators.html', {'paintArea': 50, 'paintCoverage': 11, 'paintCoats': 2}, {'paintResult': 100 / 11}),
 ('construction-calculators.html', {'tileArea': 30, 'tileSize': 30, 'tileWaste': 10}, {'tileResult': 334}),
 ('construction-calculators.html', {'stHeight': 3000, 'stRiser': 180, 'stTread': 250}, {'stSteps': 17, 'stActualRiser': 3000 / 17, 'stRun': 4000}),
 ('construction-calculators.html', {'ccLength': 5, 'ccWidth': 4, 'ccDepth': 10}, {'ccVolume': 2}),
 ('construction-calculators.html', {'rcLength': 10, 'rcWidth': 8, 'rcPitch': 6}, {'rcArea': 80 * math.sqrt(1.25)}),
 ('construction-calculators.html', {'flLength': 5, 'flWidth': 4, 'flPrice': 20}, {'flArea': 20, 'flCost': 400}),
 ('rebar-weight-calculator.html', {'rbDia': '12', 'rbLen': 12, 'rbCount': 100}, {'rbKgm': A(144 / 162, 0.002), 'rbTotal': A(math.pi / 4 * 0.012 ** 2 * 7850 * 1200, 0.05), 'rbMeters': 1200}),
 # steel list (17 Dec): defaults Ø12 6 m x20 + Ø8 6 m x30 + Ø16 12 m x10 = 366.96 kg; +10 % = 403.66 kg
 ('rebar-weight-calculator.html', {'rlAllow': 10}, {'rlNet': A(366.96, 0.06), 'rlTotal': A(403.66, 0.06)}),
 ('land-area-calculator.html', {'lcU': 'm', 'lcX1': 0, 'lcY1': 0, 'lcX2': 42, 'lcY2': 0, 'lcX3': 47, 'lcY3': 31, 'lcX4': -4, 'lcY4': 28}, {'lcM2': 1371, 'lcHa': 0.1371, 'lcDun': 1.371}),
 ('land-area-calculator.html', {'lqU': 'm', 'lqA': 30, 'lqB': 40, 'lqC': 36, 'lqD': 35, 'lqP': 50}, {'lqM2': A(lq, 0.6)}),
 ('land-area-calculator.html', {'ltU': 'm', 'ltA': 30, 'ltB': 40, 'ltC': 50}, {'ltM2': 600, 'ltPer': 120, 'ltAcre': 600 / 4046.8564224}),
 ('land-area-calculator.html', {'lzU': 'm', 'lzA': 25, 'lzB': 35, 'lzH': 20}, {'lzM2': 600, 'lzFt2': 600 / 0.09290304}),
 ('surveying-calculator.html', {'svE1': 1000, 'svN1': 2000, 'svE2': 1030, 'svN2': 2040, 'svZ1': '', 'svZ2': ''}, {'svDist': 50, 'svAzDec': az}),
 ('surveying-calculator.html', {'svPE': 1000, 'svPN': 2000, 'svPd': 36, 'svPm': 52, 'svPs': 11.6, 'svPdist': 50}, {'svPE2': A(1030, 0.005), 'svPN2': A(2040, 0.005)}),
 ('surveying-calculator.html', {'svAm': 'dec', 'svAdec': 36.8699}, {'svArad': math.radians(36.8699), 'svAgon': 36.8699 / 0.9}),
 ('surveying-calculator.html', {'svL1': 100, 'svL2': 101.5, 'svLd': 60, 'svLx': 20}, {'svGp': 2.5, 'svGdh': 1.5, 'svGx': 100.5}),
 ('cut-fill-calculator.html', {'ctL': 20, 'ctW': 0.6, 'ctD': 1.2, 'ctS': 0, 'ctN': 1, 'ctSwell': 25, 'ctTruck': 10}, {'ctVol': 14.4, 'ctLoose': 18, 'ctTrucks': 2}),
 ('cut-fill-calculator.html', {'cpL': 12, 'cpW': 10, 'cpD': 3, 'cpS': 0.5, 'cpSwell': 25, 'cpTruck': 10}, {'cpVol': A(pit_vol, 0.6), 'cpLoose': A(pit_vol * 1.25, 0.8), 'cpTrucks': math.ceil(pit_vol * 1.25 / 10)}),
 # ---------------- dates / education / religious
 ('date-calculators.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-12-31'}, {'diffDays': 364}),
 ('days-between-dates-calculator.html', {'diffFrom': '2026-01-01', 'diffTo': '2026-12-31'}, {'diffDays': 364, 'diffWeeks': 52}),   # standalone page (spec step 2)
 ('days-between-dates-calculator.html', {'diffFrom': '2028-02-01', 'diffTo': '2028-03-01'}, {'diffDays': 29, 'diffWeeks': 29 / 7}),   # leap February
 ('date-calculators.html', {'addDate': '2026-11-26', 'addDays': 30}, {'addResult': T('26')}),
 ('age-calculator.html', {'agBirth': '1990-05-15', 'agTo': '2026-12-04'}, {'agYmd': T('36')}),
 ('education-calculators.html', {'gpaGrade1': 'A', 'gpaGrade2': 'B', 'gpaGrade3': 'A'}, {'gpaResult': 11 / 3}),
 ('education-calculators.html', {'grPoints': 85, 'grTotal': 100}, {'grPct': 85, 'grLetter': T('B')}),
 ('education-calculators.html', {'snCurrent': 75, 'snCurTotal': 100, 'snTarget': 85, 'snTgtTotal': 100}, {'snScore': 95}),
 ('education-calculators.html', {'wcText': 'One two three. Four five.'}, {'wcWords': 5}),
 ('gpa-calculator.html', {'ugScale': 'sa5', 'ugG1': 'B+', 'ugH1': 2, 'ugG2': 'C', 'ugH2': 3, 'ugG3': 'A', 'ugH3': 3, 'ugG4': 'B', 'ugH4': 4},
  {'ugSem': (4.5 * 2 + 3 * 3 + 4.75 * 3 + 4 * 4) / 12}),
 ('gpa-calculator.html', {'utScale': 'sa5', 'utCur': 3.8, 'utDone': 60, 'utHrs': 15, 'utTarget': 4}, {'utNeed': (4 * 75 - 3.8 * 60) / 15}),
 ('gold-calculator.html', {'gvPrice': 3745.80, 'gvBasis': 'oz', 'gvWeight': 10, 'gvUnit': 'g', 'gvPurity': '100'}, {'gvPerGram': gram, 'gvValue': gram * 10}),
 ('gold-calculator.html', {'gvPrice': 3745.80, 'gvBasis': 'oz', 'gvWeight': 10, 'gvUnit': 'g', 'gvPurity': '87.5'}, {'gvValue': gram * 10 * 0.875}),
 ('gold-calculator.html', {'guPrice': 3745.80}, {'guGram': gram, 'guKg': A(gram * 1000, 0.6)}),
 ('gold-calculator.html', {'gvPrice': 3110.34768, 'gvBasis': 'oz', 'gvWeight': 10, 'gvUnit': 'g', 'gvPurity': '75', 'gvDisc': 8}, {'gvValue': A(750, 0.006), 'gvBuy': A(690, 0.006)}),
 ('gold-calculator.html', {'gvPrice': 3110.34768, 'gvBasis': 'oz', 'gvWeight': 5, 'gvUnit': 'g', 'gvPurity': '33.3', 'gvDisc': 0}, {'gvValue': A(166.5, 0.006), 'gvBuy': A(166.5, 0.006)}),
 ('gold-calculator.html', {'gvPrice': 3745.80, 'gvBasis': 'oz', 'gvWeight': 10, 'gvUnit': 'dwt', 'gvPurity': '37.5'}, {'gvValue': gram * 10 * 1.55517384 * 0.375}),
 ('zakat-calculator.html', {'zkCash': 20000, 'zkGoldG': 50, 'zkGoldK': '21', 'zkGoldPrice': 120.43, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 2000, 'zkNisab': 'gold'},
  {'zkTotal': 20000 + 50 * 21 / 24 * 120.43 - 2000, 'zkDue': (20000 + 50 * 21 / 24 * 120.43 - 2000) * 0.025, 'zkNisabVal': 85 * 120.43}),
 ('zakat-calculator.html', {'zkCash': 5000, 'zkGoldG': 0, 'zkGoldK': '21', 'zkGoldPrice': 120.43, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'gold'},
  {'zkDue': T('0')}),
 ('zakat-calculator.html', {'zkCash': 5000, 'zkGoldG': 0, 'zkGoldK': '21', 'zkGoldPrice': 120.43, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'silver'},
  {'zkNisabVal': 595 * 1.6, 'zkDue': 125}),
 ('zakat-calculator.html', {'zkCash': 5000, 'zkGoldG': 0, 'zkGoldK': '21', 'zkGoldPrice': 120.43, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'silverH'},
  {'zkNisabVal': 612.36 * 1.6, 'zkDue': 125}),
 ('zakat-calculator.html', {'zkCash': 10300, 'zkGoldG': 0, 'zkGoldK': '21', 'zkGoldPrice': 120.43, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'goldH'},
  {'zkNisabVal': 87.48 * 120.43, 'zkDue': T('0')}),
 ('zakat-calculator.html', {'zkCash': 0, 'zkGoldG': 50, 'zkGoldK': '21', 'zkGold2G': 50, 'zkGold2K': '18', 'zkGoldPrice': 100, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'gold'},
  {'zkPure': 81.25, 'zkGoldVal': 8125, 'zkDue': T('0')}),
 ('zakat-calculator.html', {'zkCash': 0, 'zkGoldG': 60, 'zkGoldK': '21', 'zkGold2G': 50, 'zkGold2K': '18', 'zkGoldPrice': 100, 'zkJewelG': 0, 'zkJewelRule': 'include', 'zkSilverG': 0, 'zkSilverPrice': 1.6, 'zkInvest': 0, 'zkRecv': 0, 'zkDebts': 0, 'zkNisab': 'gold'},
  {'zkPure': 90, 'zkGoldVal': 9000, 'zkDue': 225}),
 ('age-calculator.html', {'agBirth': '1990-05-15', 'agTo': '2027-03-01', 'agBirth2': '1993-11-03'}, {'agDays': 13439}),
 ('hijri-date-converter.html', {'hjHDay': 1, 'hjHMonth': '9', 'hjHYear': 1448}, {'hjHNum': T('2027-02-08')}),
 ('ramadan-countdown.html', {'rdYear': 1448}, {'rdYStart': T('8'), 'rdYEid': T('9')}),
]

# ---- remaining calculators (added in deep QA round 1) ----
import datetime as _dt
_today = _dt.date.today()
def _age(b):
    y = _today.year - b.year - ((_today.month, _today.day) < (b.month, b.day))
    return y
_r = 0.06 / 12
_sav = 50000 * _r / (((1 + _r) ** 120 - 1) * (1 + _r))
_r8 = 0.08 / 12
_ig = 10000 * (1 + _r8) ** 120 + 200 * ((1 + _r8) ** 120 - 1) / _r8
_bac = 2 * 14 / (75 * 1000 * 0.68) * 100 - 0.015 * 2
# next Ramadan start / Eid (Umm al-Qura, verified with an independent table): page shows the upcoming one
_RAM = [(_dt.date(2027, 2, 8), '8 February 2027', '9 March 2027'), (_dt.date(2028, 1, 28), '28 January 2028', '26 February 2028')]
_next = next((x for x in _RAM if x[0] > _today), None)
V += [
 ('finance-calculators.html', {'savGoal': 50000, 'savRate': 6, 'savYears': 10}, {'savMonthly': _sav, 'savDeposited': _sav * 120}),
 ('finance-calculators.html', {'igPrincipal': 10000, 'igMonthly': 200, 'igRate': 8, 'igYears': 10}, {'igFV': _ig, 'igContrib': 34000, 'igGain': _ig - 34000}),
 ('ai-calculators.html', {'aiInvest': 50000, 'aiGain': 40000, 'aiOpCost': 12000}, {'aiNetGain': 28000, 'aiRoi': 56, 'aiBreakeven': 50000 / 28000 * 12}),
 ('converters.html', {'cvCategory': 'length', 'cvValue': 1, 'cvFrom': 'in', 'cvTo': 'cm'}, {'cvResult': 2.54}),
 ('converters.html', {'cvCategory': 'length', 'cvValue': 1, 'cvFrom': 'km', 'cvTo': 'm'}, {'cvResult': 1000}),
 ('converters.html', {'cvCategory': 'temp', 'cvValue': 100, 'cvFrom': 'c', 'cvTo': 'f'}, {'cvResult': 212}),
 ('converters.html', {'cvCategory': 'temp', 'cvValue': 32, 'cvFrom': 'f', 'cvTo': 'c'}, {'cvResult': 0}),
 ('date-calculators.html', {'ageBirth': '1995-06-15'}, {'ageResult': T(str(_age(_dt.date(1995, 6, 15)))), 'ageDays': (_today - _dt.date(1995, 6, 15)).days}),
 ('countdown-calculator.html', {'cdbM': '12', 'cdbD': 25, 'cdbY': 2000}, {'cdbDate': T(str(_today.year if (_today.month, _today.day) <= (12, 25) else _today.year + 1)), 'cdbAge': A((_today.year if (_today.month, _today.day) <= (12, 25) else _today.year + 1) - 2000, 0)}),
 ('gpa-calculator.html', {'umScale': 'sa5', 'umMark': 87}, {'umLetter': T('B+'), 'umPts': 4.5}),
 ('gpa-calculator.html', {'umScale': 'sa5', 'umMark': 96}, {'umLetter': T('A+'), 'umPts': 5}),
 ('health-calculators.html', {'hdLmp': '2026-01-01'}, {'hdResult': T('2026-10-08')}),
 ('due-date-calculator.html', {'hdLmp': '2026-01-01', 'hdCycle': 28}, {'hdResult': T('2026-10-08')}),   # standalone page (spec step 2)
 ('due-date-calculator.html', {'hdLmp': '2026-01-01', 'hdCycle': 35}, {'hdResult': T('2026-10-15')}),   # 35-day cycle: +7 days (NHS method)
 ('due-date-calculator.html', {'hdLmp': '2026-01-01', 'hdCycle': 32}, {'hdResult': T('2026-10-12')}),
 ('due-date-calculator.html', {'hdLmp': '2026-01-01', 'hdCycle': 60}, {'hdResult': T('2026-10-08')}),   # out of 20-45 range -> 28-day rule
 ('health-calculators.html', {'bcDrinks': 2, 'bcWeight': 75, 'bcHours': 2, 'bcSex': 'm'}, {'bcLevel': _bac, 'bcSober': _bac / 0.015}),
 ('health-calculators.html', {'macroWeight': 70}, {'macroProtein': 112, 'macroFat': 56, 'macroCarb': 210}),
 ('net-salary-calculator.html', {'npBasic': 10000, 'npHousing': 2500, 'npOther': 1000, 'npType': 'old', 'npSoc': 0, 'npTax': 0, 'npDed': 0}, {'npGosi': 1218.75, 'npNet': 12281.25, 'npEmployer': 1468.75, 'npBase': 12500}),   # standalone page 11: GOSI 9.75 % on basic+housing
 ('net-salary-calculator.html', {'npBasic': 10000, 'npHousing': 2500, 'npOther': 1000, 'npType': 'non', 'npSoc': 0, 'npTax': 0, 'npDed': 0}, {'npGosi': 0, 'npNet': 13500, 'npEmployer': 250}),   # non-Saudi: employer 2 % only
 ('net-salary-calculator.html', {'npBasic': 50000, 'npHousing': 0, 'npOther': 0, 'npType': 'old', 'npSoc': 0, 'npTax': 0, 'npDed': 0}, {'npBase': 45000, 'npGosi': 4387.5, 'npNet': 45612.5}),   # cap 45,000
 ('net-salary-calculator.html', {'npBasic': 5000, 'npHousing': 0, 'npOther': 0, 'npType': 'other', 'npSoc': 8, 'npTax': 12, 'npDed': 100}, {'npGosi': 400, 'npTaxAmt': 600, 'npNet': 3900}),   # other country: 8 % + 12 % + 100
 ('mortgage-calculator.html', {'hmPrice': 400000, 'hmDown': 20, 'hmRate': 6.5, 'hmYears': 30, 'hmTax': 1.2, 'hmIns': 1800, 'hmPmi': 0.5, 'hmHoa': 0}, {'hmPI': 2022.62, 'hmTotal': 2572.62, 'hmLoan': 320000, 'hmPmiM': 0}),   # standalone page 10: P&I + tax 400 + ins 150, no PMI at 20 %
 ('mortgage-calculator.html', {'hmPrice': 400000, 'hmDown': 10, 'hmRate': 6.5, 'hmYears': 30, 'hmTax': 1.2, 'hmIns': 1800, 'hmPmi': 0.5, 'hmHoa': 0}, {'hmPI': 2275.44, 'hmPmiM': 150, 'hmTotal': 2975.44, 'hmLtv': 90}),   # 10 % down -> PMI 0.5 %/yr
 ('mortgage-calculator.html', {'hmPrice': 400000, 'hmDown': 20, 'hmRate': 6.5, 'hmYears': 15, 'hmTax': 0, 'hmIns': 0, 'hmPmi': 0.5, 'hmHoa': 200}, {'hmPI': 2787.54, 'hmTotal': 2987.54}),   # 15 yr + HOA 200
 ('mortgage-calculator.html', {'hmPrice': 300000, 'hmDown': 0, 'hmRate': 0, 'hmYears': 25, 'hmTax': 0, 'hmIns': 0, 'hmPmi': 0, 'hmHoa': 0}, {'hmPI': 1000, 'hmTotal': 1000}),   # 0 % rate -> L / n
 ('macro-calculator.html', {'msKcal': 2000, 'msP': 25, 'msF': 30}, {'msGP': 125, 'msGF': 67, 'msGC': 225, 'msC': 45, 'msCheck': T('Inside')}),   # standalone page 9: kcal x share / 4 or / 9
 ('macro-calculator.html', {'msKcal': 2500, 'msP': 40, 'msF': 20}, {'msGP': 250, 'msGF': 56, 'msGC': 250, 'msC': 40, 'msCheck': T('Outside')}),   # carbs 40% < AMDR 45%
 ('macro-calculator.html', {'msKcal': 2000, 'msP': 60, 'msF': 50}, {'msCheck': T('100%')}),   # protein+fat > 100 -> error text
 ('macro-calculator.html', {'macroWeight': 70}, {'macroProtein': 112, 'macroFat': 56, 'macroCarb': 210}),
 ('hijri-date-converter.html', {'hjGDate': '2026-12-04'}, {'hjGNum': T('24/6/1448')}),
 ('hijri-date-converter.html', {'hjGDate': '2027-02-08'}, {'hjGNum': T('1/9/1448')}),
 ('hijri-date-converter.html', {'hjBirth': '2000-01-01'}, {'hjAgeG': T(str(_age(_dt.date(2000, 1, 1))))}),
 ('math-calculators.html', {'probFav': 3, 'probTotal': 10}, {'probValue': 30}),
 ('tech-calculators.html', {'ohmV': 12, 'ohmI': 2, 'ohmR': 6}, {'ohmRes': T('R=6')}),
 ('zakat-al-fitr-calculator.html', {'zfPeople': 5, 'zfBasis': 'sa3'}, {'zfTotal': 15, 'zfPer': 3}),
 ('zakat-al-fitr-calculator.html', {'zfPeople': 4, 'zfBasis': 'eg204'}, {'zfTotal': 8.16}),
 ('zakat-al-fitr-calculator.html', {'fdDays': 30, 'fdAmount': 10}, {'fdFood': 45, 'fdTotal': 300}),
 ('brick-calculator.html', {'bkPreset': 'eg', 'bkL': 25, 'bkW': 12, 'bkH': 6, 'bkThick': 'half', 'bkJoint': 10, 'bkLen': 10, 'bkHt': 3, 'bkOpen': 0, 'bkMix': '4', 'bkWaste': 5},
  {'bkArea': 30, 'bkPerM2': 1 / (0.26 * 0.07), 'bkCount': math.ceil(30 / (0.26 * 0.07) * 1.05)}),
 ('concrete-mix-calculator.html', {'cmShape': 'rect', 'cmL': 5, 'cmW': 4, 'cmT': 0.15, 'cmCount': 1, 'cmMix': '350', 'cmBag': 50, 'cmWaste': 5},
  {'cmVol': 3.15, 'cmCement': 350 * 3.15, 'cmBags': math.ceil(350 * 3.15 / 50)}),
 ('plaster-tile-calculator.html', {'plArea': 100, 'plOpen': 0, 'plThick': 20, 'plMix': '4', 'plWaste': 5}, {'plWet': 2, 'plCement': A(2 * 1.27 * 1.05 / 5 * 1440, 1)}),
 ('plaster-tile-calculator.html', {'tbLen': 5, 'tbWid': 4, 'tbTL': 60, 'tbTW': 60, 'tbBox': 4, 'tbWaste': 10, 'tbAdh': 5},
  {'tbArea': 20, 'tbCount': math.ceil(20 / 0.36 * 1.1), 'tbBoxes': math.ceil(math.ceil(20 / 0.36 * 1.1) / 4)}),
 ('cut-fill-calculator.html', {'cfL': 30, 'cfW': 20, 'cfD': 100, 'cfH1': 100.8, 'cfH2': 100.4, 'cfH3': 99.6, 'cfH4': 100.2, 'cfSwell': 25, 'cfComp': 20, 'cfTruck': 10},
  {'cfArea': 600, 'cfCut': (0.8 + 0.4 + 0.2) / 4 * 600, 'cfFill': 0.4 / 4 * 600}),
]
# ---- Batch 15 (13 Dec 2026): expected values computed here from the formulas stated on each page ----
def _egtax(N):   # Egypt Law 91/2005 art. 8 as replaced by Law 7/2024 (yearly net taxable income N)
    def prog(N, bands):
        t, lo = 0.0, 0.0
        for hi, r in bands:
            if N > lo: t += (min(N, hi) - lo) * r
            lo = hi
        return t
    inf = float('inf')
    if N <= 600000: return prog(N, [(40000, 0), (55000, .10), (70000, .15), (200000, .20), (400000, .225), (inf, .25)])
    if N <= 700000: return prog(N, [(55000, .10), (70000, .15), (200000, .20), (400000, .225), (inf, .25)])
    if N <= 800000: return prog(N, [(70000, .15), (200000, .20), (400000, .225), (inf, .25)])
    if N <= 900000: return prog(N, [(200000, .20), (400000, .225), (inf, .25)])
    if N <= 1200000: return prog(N, [(400000, .225), (inf, .25)])
    return prog(N, [(1200000, .25), (inf, .275)])
def _bond_price(F, c, yrs, f, y):
    C, i, n = F * c / 100 / f, y / 100 / f, int(yrs * f)
    return sum(C / (1 + i) ** k for k in range(1, n + 1)) + F / (1 + i) ** n
def _bond_ytm(F, c, yrs, f, P):
    lo, hi = 0.0, 100.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if _bond_price(F, c, yrs, f, mid) > P: lo = mid
        else: hi = mid
    return mid
def _egfr(scr, age, fem):
    K, a = (0.7, -0.241) if fem else (0.9, -0.302)
    return 142 * min(scr / K, 1) ** a * max(scr / K, 1) ** -1.200 * 0.9938 ** age * (1.012 if fem else 1)
_ryl_pmt = amort(150000, 7, 360)
_ryl_noi = 18000 * 0.95 - 4000 - 0.08 * 18000 * 0.95
_hp_w = 300 * 5000 * 2 * math.pi / 60
V += [
 ('rental-yield-calculator.html', {'rylPrice': 200000, 'rylCost': 10000, 'rylRent': 1500, 'rylOther': 0, 'rylVac': 5, 'rylExp': 4000, 'rylMgmt': 8, 'rylDown': 25, 'rylRate': 7, 'rylYears': 30},
  {'rylGross': 9, 'rylNoi': _ryl_noi, 'rylNet': _ryl_noi / 210000 * 100, 'rylCap': _ryl_noi / 200000 * 100, 'rylPmt': _ryl_pmt, 'rylCf': _ryl_noi / 12 - _ryl_pmt, 'rylDscr': _ryl_noi / (12 * _ryl_pmt), 'rylGrm': 200000 / 18000}),
 ('bond-yield-calculator.html', {'bdyMode': 'ytm', 'bdyFace': 1000, 'bdyCoupon': 5, 'bdyYears': 10, 'bdyFreq': '2', 'bdyPx': 950},
  {'bdyYtm': _bond_ytm(1000, 5, 10, 2, 950), 'bdyEff': ((1 + _bond_ytm(1000, 5, 10, 2, 950) / 200) ** 2 - 1) * 100, 'bdyCur': 50 / 950 * 100, 'bdyCpn': 25}),
 ('bond-yield-calculator.html', {'bdyMode': 'price', 'bdyFace': 1000, 'bdyCoupon': 5, 'bdyYears': 10, 'bdyFreq': '2', 'bdyYld': 6}, {'bdyPrice': _bond_price(1000, 5, 10, 2, 6)}),
 ('annuity-payout-calculator.html', {'anpMode': 'pay', 'anpPrin': 100000, 'anpRate': 6, 'anpFreq': '12', 'anpTime': 'e', 'anpYears': 20}, {'anpPay': amort(100000, 6, 240), 'anpTotal': amort(100000, 6, 240) * 240}),
 ('annuity-payout-calculator.html', {'anpMode': 'pay', 'anpPrin': 100000, 'anpRate': 6, 'anpFreq': '12', 'anpTime': 'b', 'anpYears': 20}, {'anpPay': amort(100000, 6, 240) / 1.005}),
 ('down-payment-calculator.html', {'dpmPrice': 300000, 'dpmPct': 10, 'dpmClosePct': 3, 'dpmRate': 6.5, 'dpmYears': 30, 'dpmPmiRate': 0.5, 'dpmHave': 20000, 'dpmSave': 1000},
  {'dpmDown': 30000, 'dpmLoan': 270000, 'dpmLtv': 90, 'dpmCash': 39000, 'dpmPi': amort(270000, 6.5, 360), 'dpmPmi': 112.5, 'dpmMonthly': amort(270000, 6.5, 360) + 112.5, 'dpmTime': T('19')}),
 ('lean-body-mass-calculator.html', {'lbmSex': 'm', 'lbmW': 80, 'lbmWu': 'kg', 'lbmH': 180, 'lbmHu': 'cm', 'lbmBfIn': ''},
  {'lbmBoer': 0.407 * 80 + 0.267 * 180 - 19.2, 'lbmJames': 1.10 * 80 - 128 * (80 / 180) ** 2, 'lbmHume': 0.32810 * 80 + 0.33929 * 180 - 29.5336}),
 ('lean-body-mass-calculator.html', {'lbmSex': 'f', 'lbmW': 60, 'lbmWu': 'kg', 'lbmH': 165, 'lbmHu': 'cm', 'lbmBfIn': 25},
  {'lbmBoer': 0.252 * 60 + 0.473 * 165 - 48.3, 'lbmHume': 0.29569 * 60 + 0.41813 * 165 - 43.2933, 'lbmBf': 45}),
 ('conception-date-calculator.html', {'cncMode': 'lmp', 'cncDate': '2026-01-01', 'cncCycle': 28}, {'cncConc': T('15 January 2026'), 'cncDue': T('8 October 2026')}),
 ('conception-date-calculator.html', {'cncMode': 'lmp', 'cncDate': '2026-01-01', 'cncCycle': 35}, {'cncConc': T('22 January 2026'), 'cncDue': T('15 October 2026')}),
 ('conception-date-calculator.html', {'cncMode': 'due', 'cncDate': '2026-10-08'}, {'cncConc': T('15 January 2026'), 'cncLmp': T('1 January 2026')}),
 ('pregnancy-week-calculator.html', {'pwkMode': 'lmp', 'pwkDate': '2026-01-01', 'pwkOn': '2026-04-01'}, {'pwkGa': T('12 wk + 6 d'), 'pwkWeek': T('13'), 'pwkTri': T('First'), 'pwkDue': T('8 October 2026')}),
 ('pregnancy-week-calculator.html', {'pwkMode': 'conc', 'pwkDate': '2026-01-15', 'pwkOn': '2026-07-16'}, {'pwkGa': T('28 wk + 0 d'), 'pwkTri': T('Third')}),
 ('egfr-calculator.html', {'egfScr0': 1.0, 'egfUnit': 'mgdl', 'egfAge': 60, 'egfSex': 'f'}, {'egfVal': _egfr(1.0, 60, True)}),
 ('egfr-calculator.html', {'egfScr0': 1.2, 'egfUnit': 'mgdl', 'egfAge': 50, 'egfSex': 'm'}, {'egfVal': _egfr(1.2, 50, False), 'egfStage': T('G2')}),
 ('egfr-calculator.html', {'egfScr0': 221, 'egfUnit': 'umol', 'egfAge': 70, 'egfSex': 'm'}, {'egfVal': _egfr(221 / 88.4, 70, False), 'egfStage': T('G4')}),
 ('gravel-calculator.html', {'grvUnits': 'met', 'grvShape': 'rect', 'grvL': 5, 'grvW': 3, 'grvD': 5, 'grvRho': 1.6, 'grvWaste': 10, 'grvBag': 25, 'grvPrice': ''},
  {'grvArea': 15, 'grvVol': 15 * 0.05 * 1.1, 'grvWt': 15 * 0.05 * 1.1 * 1.6, 'grvBags': math.ceil(15 * 0.05 * 1.1 * 1.6 * 1000 / 25)}),
 ('gravel-calculator.html', {'grvUnits': 'met', 'grvShape': 'circ', 'grvL': 4, 'grvD': 10, 'grvRho': 1.5, 'grvWaste': 0, 'grvBag': 25}, {'grvArea': math.pi * 16 / 4, 'grvWt': math.pi * 4 * 0.1 * 1.5}),
 ('mulch-soil-calculator.html', {'mlcUnits': 'met', 'mlcA': 20, 'mlcD': 7.5, 'mlcBag': 50, 'mlcExtra': 5, 'mlcPrice': ''}, {'mlcVol': 20 * 0.075 * 1.05, 'mlcYd': 20 * 0.075 * 1.05 / 0.764555, 'mlcBags': math.ceil(1575 / 50)}),
 ('horsepower-calculator.html', {'hpwMode': 'tq', 'hpwT': 300, 'hpwTu': 'nm', 'hpwRpm': 5000}, {'hpwKw': _hp_w / 1000, 'hpwHp': _hp_w / 745.699872, 'hpwPs': _hp_w / 735.49875, 'hpwEhp': _hp_w / 746}),
 ('horsepower-calculator.html', {'hpwMode': 'el', 'hpwV': 400, 'hpwI': 20, 'hpwPh': '3', 'hpwPf': 0.85, 'hpwEff': 90}, {'hpwKw': math.sqrt(3) * 400 * 20 * 0.85 * 0.9 / 1000}),
 ('egypt-income-tax-calculator.html', {'egtPer': 'y', 'egtGross': 180000, 'egtSi': 0, 'egtOther': 0}, {'egtTaxable': 160000, 'egtTaxY': _egtax(160000), 'egtMarg': 20}),
 ('egypt-income-tax-calculator.html', {'egtPer': 'y', 'egtGross': 620010, 'egtSi': 0, 'egtOther': 0}, {'egtTaxable': 600010, 'egtTaxY': _egtax(600010)}),
 ('egypt-income-tax-calculator.html', {'egtPer': 'y', 'egtGross': 1220010, 'egtSi': 0, 'egtOther': 0}, {'egtTaxY': _egtax(1200010), 'egtMarg': 27.5}),
 ('egypt-income-tax-calculator.html', {'egtPer': 'm', 'egtGross': 15000, 'egtSi': 0, 'egtOther': 0}, {'egtTaxable': 160000, 'egtTaxM': _egtax(160000) / 12}),
 ('egypt-income-tax-calculator.html', {'egtPer': 'y', 'egtGross': 300005, 'egtSi': 20000, 'egtOther': 0}, {'egtTaxable': 260000, 'egtTaxY': _egtax(260000)}),   # rounded down to 10 EGP
 ('feddan-converter.html', {'fdnU': 'm2', 'fdnV': 10000}, {'fdnFed': 10000 / 4200, 'fdnAc': 10000 / 4046.8564224, 'fdnFks': T('2 feddan'), 'fdnFt2': 10000 / 0.09290304}),
 ('feddan-converter.html', {'fdnU': 'fks', 'fdnF': 2, 'fdnK': 6, 'fdnS': 0}, {'fdnM2': 2.25 * 4200, 'fdnHa': 2.25 * 0.42}),
 ('square-root-calculator.html', {'sqrX': 72}, {'sqrRoot': math.sqrt(72), 'sqrSimp': T('6√2'), 'sqrCube': 72 ** (1 / 3)}),
 ('square-root-calculator.html', {'sqrX': 48}, {'sqrSimp': T('4√3')}),
 ('exponent-calculator.html', {'exnB': 2, 'exnE': 10}, {'exnRes': 1024}),
 ('exponent-calculator.html', {'exnB': 2, 'exnE': 100}, {'exnExact': T(str(2 ** 100)), 'exnSci': T('× 10³⁰'), 'exnLog': 100 * math.log10(2)}),
 ('exponent-calculator.html', {'exnB': 2, 'exnE': -3}, {'exnRes': 0.125, 'exnExact': T('1/8')}),
 ('pythagorean-theorem-calculator.html', {'pytSolve': 'c', 'pytA': 3, 'pytB': 4}, {'pytRes': 5, 'pytArea': 6, 'pytPer': 12, 'pytAngA': T(f'{math.degrees(math.atan2(3, 4)):.2f}'), 'pytH': 2.4}),
 ('pythagorean-theorem-calculator.html', {'pytSolve': 'a', 'pytB': 12, 'pytC': 13}, {'pytRes': 5}),
 ('slope-calculator.html', {'sloX1': 1, 'sloY1': 2, 'sloX2': 3, 'sloY2': 8}, {'sloM': 3, 'sloAng': math.degrees(math.atan(3)), 'sloDist': math.sqrt(40), 'sloEq': T('y = 3x − 1'), 'sloMid': T('(2, 5)')}),
 ('slope-calculator.html', {'sloX1': 0, 'sloY1': 0, 'sloX2': 3, 'sloY2': 2}, {'sloFrac': T('2/3'), 'sloGrade': 200 / 3}),
 # slope converter (17 Dec): ratio 1:12 -> 100/12 = 8.33 %, atan(1/12) = 4.76 deg
 ('slope-calculator.html', {'slxMode': 'ratio', 'slxVal': 12, 'slxRun': 5}, {'slxPct': 100 / 12, 'slxDeg': math.degrees(math.atan(1 / 12))}),
 ('confidence-interval-calculator.html', {'cinMode': 't', 'cinMean': 50, 'cinSd': 10, 'cinN': 25, 'cinLvl': '95'}, {'cinLo': 50 - 2.063899 * 2, 'cinHi': 50 + 2.063899 * 2, 'cinSe': 2}),   # t(0.975, 24) table value
 ('confidence-interval-calculator.html', {'cinMode': 'z', 'cinMean': 50, 'cinSd': 10, 'cinN': 25, 'cinLvl': '99'}, {'cinLo': 50 - 2.575829 * 2, 'cinHi': 50 + 2.575829 * 2}),
 ('confidence-interval-calculator.html', {'cinMode': 't', 'cinMean': 50, 'cinSd': 10, 'cinN': 10, 'cinLvl': '95'}, {'cinCrit': T('2.2622')}),
]
if _next:
    V.append(('ramadan-countdown.html', {'rdAdjust': '0'}, {'rdStart': T(_next[1]), 'rdEid': T(_next[2])}))


# Batch 16 (13 Dec 2026): US tax / retirement / budgeting / health / area — expected values computed here.
def _b16_tax26s(ti):   # 2026 single brackets (Rev. Proc. 2025-32 §4.01)
    tops, rates, t, lo = [12400, 50400, 105700, 201775, 256225, 640600, 1e18], [.10, .12, .22, .24, .32, .35, .37], 0.0, 0
    for hi, r in zip(tops, rates):
        if ti > lo: t += (min(ti, hi) - lo) * r
        lo = hi
    return t
def _b16_roth(magi, lo, w, lim):
    if magi <= lo: return lim
    if magi >= lo + w: return 0
    x = math.ceil(lim * (lo + w - magi) / w / 10) * 10
    return max(x, 200)
_cdfB = 10 * 90 + 6.25 * 178 - 5 * 35 + 5
V += [
 ('federal-income-tax-calculator.html', {'fitYear': '2026', 'fitStatus': 's', 'fitGross': 85000, 'fitPre': 5000, 'fitItem': 0, 'fitCredits': 0, 'fitWith': 9000},
  {'fitTi': 85000 - 5000 - 16100, 'fitTax': _b16_tax26s(63900), 'fitEff': _b16_tax26s(63900) / 85000 * 100, 'fitBal': T('230')}),
 ('federal-income-tax-calculator.html', {'fitYear': '2026', 'fitStatus': 's', 'fitGross': 250000, 'fitPre': 0, 'fitItem': 0, 'fitCredits': 0, 'fitWith': 0},
  {'fitTi': 250000 - 16100, 'fitTax': _b16_tax26s(233900)}),
 ('401k-calculator.html', {'fokSalary': 60000, 'fokPct': 4, 'fokMatch': 50, 'fokMatchUp': 6, 'fokRaise': 2, 'fokBal': 20000, 'fokRet': 7, 'fokAge': 30, 'fokRetAge': 67},
  {'fokMiss': T('600')}),
 ('roth-ira-calculator.html', {'rthYear': '2026', 'rthStatus': 's', 'rthMagi': 160000, 'rthComp': 160000, 'rthAge': 35, 'rthWant': 7500, 'rthBal': 0, 'rthRet': 7, 'rthRetAge': 65},
  {'rthMax': _b16_roth(160000, 153000, 15000, 7500)}),
 ('roth-ira-calculator.html', {'rthYear': '2026', 'rthStatus': 's', 'rthMagi': 167950, 'rthComp': 167950, 'rthAge': 35, 'rthWant': 7500},
  {'rthMax': _b16_roth(167950, 153000, 15000, 7500)}),
 ('roth-ira-calculator.html', {'rthYear': '2027', 'rthStatus': 'j', 'rthMagi': 255000, 'rthComp': 255000, 'rthAge': 52, 'rthWant': 8600},
  {'rthMax': _b16_roth(255000, 250000, 10000, 8600)}),
 ('roth-ira-calculator.html', {'rthYear': '2026', 'rthStatus': 's', 'rthMagi': 120000, 'rthComp': 120000, 'rthAge': 35, 'rthWant': 7500},
  {'rthMax': 7500}),
 ('cd-calculator.html', {'cdcDep': 10000, 'cdcRate': 4.25, 'cdcType': 'apy', 'cdcComp': '365', 'cdcTerm': 12, 'cdcTax': 22},
  {'cdcValue': 10425, 'cdcInt': 425, 'cdcAfter': 425 * 0.78}),
 ('cd-calculator.html', {'cdcDep': 10000, 'cdcRate': 4.25, 'cdcType': 'apr', 'cdcComp': '12', 'cdcTerm': 18, 'cdcTax': 0},
  {'cdcValue': 10000 * (1 + 0.0425 / 12) ** 18, 'cdcApy': ((1 + 0.0425 / 12) ** 12 - 1) * 100}),
 ('net-worth-calculator.html', {'nwtCash': 15000, 'nwtInv': 25000, 'nwtRet': 60000, 'nwtHome': 350000, 'nwtCar': 18000, 'nwtOther': 5000,
   'nwtMort': 240000, 'nwtCarLoan': 12000, 'nwtStud': 20000, 'nwtCc': 3500, 'nwtDebt': 0},
  {'nwtAssets': 473000, 'nwtLiab': 275500, 'nwtNet': 197500, 'nwtEquity': 110000, 'nwtLiquid': 36500, 'nwtRatio': 275500 / 473000 * 100}),
 # net worth vs US families by age (17 Dec): default net worth 197,500, age 40 -> Fed SCF 2022 median 135,600 (Table 2)
 ('net-worth-calculator.html', {'nwaAge': 40}, {'nwaMed': 135600, 'nwaMean': 549600}),
 ('emergency-fund-calculator.html', {'efcHousing': 1500, 'efcUtil': 250, 'efcFood': 500, 'efcTrans': 350, 'efcIns': 300, 'efcDebt': 200, 'efcOther': 150,
   'efcMonths': 6, 'efcHave': 3000, 'efcSave': 400},
  {'efcMonthly': 3250, 'efcTarget': 19500, 'efcGap': 16500, 'efcCover': 3000 / 3250, 'efcTime': T(str(math.ceil(16500 / 400)))}),
 ('budget-calculator.html', {'bgtIncome': 4000, 'bgtNeedsPct': 50, 'bgtWantsPct': 30, 'bgtSavePct': 20, 'bgtNeeds': 2300, 'bgtWants': 1100, 'bgtSave': 600},
  {'bgtN': 2000, 'bgtW': 1200, 'bgtS': 800, 'bgtYear': 9600, 'bgtDN': T('300'), 'bgtDW': T('100'), 'bgtDS': T('200'), 'bgtLeft': 0}),
 ('credit-utilization-calculator.html', {'cruB1': 1200, 'cruL1': 5000, 'cruB2': 800, 'cruL2': 3000, 'cruB3': 0, 'cruL3': 2000, 'cruB4': '', 'cruL4': '', 'cruTarget': 10},
  {'cruBal': 2000, 'cruLim': 10000, 'cruUtil': 20.0, 'cruMax': T('2'), 'cruAvail': 8000, 'cruPay': 1000}),
 ('calorie-deficit-calculator.html', {'cdfSex': 'm', 'cdfAge': 35, 'cdfWu': 'kg', 'cdfW': 90, 'cdfGoal': 80, 'cdfHu': 'cm', 'cdfH': 178, 'cdfAct': '1.375', 'cdfDef': 500},
  {'cdfBmr': A(_cdfB, 1), 'cdfTdee': A(_cdfB * 1.375, 1), 'cdfIntake': A(_cdfB * 1.375 - 500, 1), 'cdfWeek': 500 * 7 / 7700, 'cdfWeeks': 10 / (500 * 7 / 7700)}),
 ('square-footage-calculator.html', {'sqfUnit': 'ft', 'sqfL1': 12, 'sqfW1': 10, 'sqfL2': 8, 'sqfW2': 6, 'sqfL3': '', 'sqfW3': '', 'sqfWaste': 10, 'sqfPrice': 4.5, 'sqfPu': 'ft2'},
  {'sqfFt': 168, 'sqfM': 168 * 0.09290304, 'sqfYd': 168 / 9, 'sqfCost': 168 * 1.1 * 4.5}),
 ('square-footage-calculator.html', {'sqfUnit': 'm', 'sqfL1': 5, 'sqfW1': 4, 'sqfL2': '', 'sqfW2': '', 'sqfWaste': 0, 'sqfPrice': 30, 'sqfPu': 'm2'},
  {'sqfM': 20, 'sqfFt': 20 / 0.09290304, 'sqfCost': 600}),
]

# Batch 17 (13 Dec 2026): personal loan, HELOC, capital gains, fence, deck, cubic yard, cooking, dog age, height, wedding.
_b17p = 10000 * (0.115 / 12) / (1 - (1 + 0.115 / 12) ** -36)
V += [
 ('personal-loan-calculator.html', {'plnAmt': 10000, 'plnRate': 11.5, 'plnTerm': 36, 'plnFee': 5, 'plnFeeMode': 'deduct'},
  {'plnPay': _b17p, 'plnRecv': 9500, 'plnInt': _b17p * 36 - 10000, 'plnCost': _b17p * 36 - 9500, 'plnApr': A(15.09, 0.01)}),
 ('heloc-calculator.html', {'hlcHome': 450000, 'hlcMort': 250000, 'hlcCltv': 85, 'hlcDraw': 50000, 'hlcRate': 8.5, 'hlcDrawYrs': 10, 'hlcRepYrs': 20},
  {'hlcEq': 200000, 'hlcLine': 132500, 'hlcIo': 50000 * 0.085 / 12, 'hlcRep': 50000 * (0.085 / 12) / (1 - (1 + 0.085 / 12) ** -240)}),
 ('capital-gains-tax-calculator.html', {'cgtYear': '2026', 'cgtStatus': 's', 'cgtTerm': 'long', 'cgtInc': 80000, 'cgtBuy': 20000, 'cgtSell': 50000, 'cgtCost': 0, 'cgtMagi': ''},
  {'cgtGain': 30000, 'cgtTax': 4500, 'cgtNiit': 0, 'cgtEff': 15}),
 ('capital-gains-tax-calculator.html', {'cgtYear': '2026', 'cgtStatus': 'j', 'cgtTerm': 'long', 'cgtInc': 60000, 'cgtBuy': 0, 'cgtSell': 300000, 'cgtCost': 0, 'cgtMagi': ''},
  {'cgtTax': (300000 - 38900) * 0.15, 'cgtNiit': 5403.60}),   # MAGI blank → taxable income + gain + 32,200 std deduction
 ('capital-gains-tax-calculator.html', {'cgtYear': '2027', 'cgtStatus': 'm', 'cgtTerm': 'long', 'cgtInc': 40000, 'cgtBuy': 0, 'cgtSell': 200000, 'cgtCost': 0, 'cgtMagi': ''},
  {'cgtTax': (240000 - 51050) * 0.15, 'cgtNiit': 5000.80}),
 ('fence-calculator.html', {'fncUnit': 'ft', 'fncLen': 150, 'fncSpace': 8, 'fncGates': 1, 'fncGateW': 4, 'fncRailN': 2, 'fncPicketW': 5.5, 'fncGap': 0.5, 'fncPrice': 25},
  {'fncNet': 146, 'fncSec': 19, 'fncPosts': 21, 'fncRails': 38, 'fncPickets': 292, 'fncCost': 3750}),
 ('deck-calculator.html', {'dckSys': 'imp', 'dckL': 16, 'dckW': 12, 'dckBoardW': 5.5, 'dckGap': 0.125, 'dckBoardLen': 16, 'dckJoist': 16, 'dckWaste': 10, 'dckPrice': 30},
  {'dckArea': 192, 'dckRows': 26, 'dckBoards': 29, 'dckJoists': 13, 'dckScrews': 676, 'dckCost': 870}),
 ('cubic-yard-calculator.html', {'cydShape': 'rect', 'cydUnit': 'ft', 'cydL': 10, 'cydW': 10, 'cydDu': 'in', 'cydD': 4, 'cydQty': 1, 'cydWaste': 10, 'cydPrice': 150, 'cydPu': 'yd3'},
  {'cydYd': 100 / 3 / 27, 'cydFt': 100 / 3, 'cydM': 100 / 3 * 0.028316846592, 'cydCost': 100 / 3 / 27 * 1.1 * 150}),
 ('cooking-measurement-converter.html', {'ckcSys': 'us', 'ckcVal': 1, 'ckcFrom': 'cup', 'ckcSf': 4, 'ckcSt': 6},
  {'ckcMl': A(354.9, 0.1), 'ckcTsp': 72, 'ckcCup': 1.5}),
 ('dog-age-calculator.html', {'dgaYears': 4, 'dgaMonths': 0, 'dgaSize': 'l'},
  {'dgaEpi': A(16 * math.log(4) + 31, 0.6), 'dgaAvma': 34, 'dga7': 28}),
 ('height-calculator.html', {'hgtUnit': 'cm', 'hgtMcm': 165, 'hgtFcm': 178},
  {'hgtBoy': 178.0, 'hgtGirl': 165.0, 'hgtBoyR': T('169.5'), 'hgtGirlR': T('173.5'), 'hgtBoyP': T('z 0.16'), 'hgtGirlP': T('z 0.26')}),
 ('wedding-budget-calculator.html', {'wedBudget': 30000, 'wedGuests': 120, 'wedBuf': 10},
  {'wedPerGuest': 250, 'wedBuffer': 3000, 'wedSpend': 27000, 'wedVenue': 13500, 'wedPhoto': 3510, 'wedOther': 2160}),
]

# Batch 18 (13 Dec 2026): RMD, HSA, mileage, A1C, WHR, WHtR, pace, Unix time, contrast.
V += [
 ('rmd-calculator.html', {'rmdBal': 500000, 'rmdAge': 75, 'rmdGrow': 5},
  {'rmdDiv': 24.6, 'rmdAmt': A(20325.20, 0.01), 'rmdPct': A(4.07, 0.01), 'rmdMonthly': A(1693.77, 0.01), 'rmdLeft': A(503658.54, 0.02), 'rmdNext': A(21251.42, 0.02)}),
 ('hsa-calculator.html', {'hsaCov': 's', 'hsaAge': 'y', 'hsaMonths': 12, 'hsaEmp': 500, 'hsaRate': 22},
  {'hsaLimit': 5400, 'hsaRoom': 4900, 'hsaMonthly': A(408.33, 0.01), 'hsaSave': 1078}),
 ('mileage-reimbursement-calculator.html', {'mlgYear': '2027', 'mlgUnit': 'mi', 'mlgBiz': 1000, 'mlgMed': 200, 'mlgChar': 100},
  {'mlgBizAmt': 765, 'mlgMedAmt': 45, 'mlgChAmt': 14, 'mlgTotal': 824}),
 ('mileage-reimbursement-calculator.html', {'mlgYear': '2026b', 'mlgUnit': 'mi', 'mlgBiz': 1000, 'mlgMed': 200, 'mlgChar': 100},
  {'mlgBizAmt': 760, 'mlgMedAmt': 47, 'mlgChAmt': 14, 'mlgTotal': 821}),
 ('a1c-calculator.html', {'a1cMode': 'a', 'a1cGu': 'mg', 'a1cVal': 7},
  {'a1cMg': 154, 'a1cMmol': 8.6}),
 ('waist-to-hip-ratio-calculator.html', {'whrSex': 'm', 'whrUnit': 'cm', 'whrWaist': 96, 'whrHip': 100},
  {'whrRatio': 0.96, 'whrTarget': 90}),
 ('waist-to-height-ratio-calculator.html', {'whtUnit': 'cm', 'whtWaist': 96.5, 'whtH': 170},
  {'whtRatio': 0.57, 'whtHalf': 85, 'whtDiff': 11.5}),
 ('pace-calculator.html', {'pacDist': 10, 'pacU': 'km', 'pacH': 0, 'pacM': 50, 'pacS': 0},
  {'pacKm': T('5:00'), 'pacKmh': 12, 'pacMph': A(7.46, 0.01), 'pacHalf': T('1:45:29'), 'pacFull': T('3:30:59')}),
 # pace upgrade (17 Dec): 5:30 /km over a half marathon 21.0975 km = 6962 s = 1:56:02; 3600/330 = 10.91 km/h
 ('pace-calculator.html', {'pcxM': 5, 'pcxS': 30, 'pcxU': 'km', 'pcxRace': '21.0975'}, {'pcxTime': T('1:56:02'), 'pcxSpeed': 3600 / 330}),
 ('unix-timestamp-converter.html', {'unxTs': '1798761600', 'unxUnit': 'auto', 'unxD': '2027-01-01', 'unxTime': '00:00:00'},
  {'unxIso': T('2027-01-01T00:00:00.000Z'), 'unxBack': 1798761600}),
 ('color-contrast-checker.html', {'ccrFg': '#767676', 'ccrBg': '#FFFFFF'}, {'ccrRatio': T('4.54')}),
 ('color-contrast-checker.html', {'ccrFg': '#777777', 'ccrBg': '#FFFFFF'}, {'ccrRatio': T('4.47')}),
]

# Batch 19 (13 Dec 2026): CAGR, APY, stock average, steps, HEX/RGB/HSL, data storage, aspect ratio, PPI, board feet.
V += [
 ('cagr-calculator.html', {'cgrStart': 10000, 'cgrEnd': 20000, 'cgrYears': 5},
  {'cgrRate': A(14.87, 0.01), 'cgrTotal': 100, 'cgrMult': 2, 'cgrNext': A(22973.97, 0.01)}),
 ('apy-calculator.html', {'apyRate': 5, 'apyComp': '12', 'apyDep': 10000, 'apyDays': 365},
  {'apyApy': T('5.12'), 'apyInt': A(511.62, 0.001), 'apyBal': A(10511.62, 0.001), 'apyPer': A(0.4167, 0.0001)}),
 ('apy-calculator.html', {'apyRate': 6, 'apyComp': '365', 'apyDep': 1000, 'apyDays': 365},
  {'apyApy': T('6.18'), 'apyInt': A(61.83, 0.001)}),
 ('stock-average-calculator.html', {'stkS1': 100, 'stkP1': 50, 'stkS2': 100, 'stkP2': 30, 'stkFee': 0, 'stkNow': 35},
  {'stkShares': 200, 'stkCost': 8000, 'stkAvg': 40, 'stkValue': 7000, 'stkPl': -1000, 'stkPlPct': A(-12.5, 0.001)}),
 ('steps-to-distance-calculator.html', {'stpSteps': 10000, 'stpStride': 76.2, 'stpSu': 'cm'},
  {'stpKm': A(7.62, 0.001), 'stpMi': A(4.73, 0.001), 'stpPerKm': 1312, 'stpPerMi': 2112}),
 ('steps-to-distance-calculator.html', {'stpSteps': 10000, 'stpStride': 30, 'stpSu': 'in'}, {'stpKm': A(7.62, 0.001)}),
 ('hex-to-rgb-converter.html', {'hxcIn': '#1E90FF'},
  {'hxcHexO': T('#1E90FF'), 'hxcRgb': T('rgb(30, 144, 255)'), 'hxcHsl': T('hsl(210, 100%, 56%)'), 'hxcLum': A(0.2744, 0.0001)}),
 ('hex-to-rgb-converter.html', {'hxcIn': 'hsl(120, 100%, 25%)'}, {'hxcHexO': T('#008000')}),
 ('hex-to-rgb-converter.html', {'hxcIn': '#abc'}, {'hxcHexO': T('#AABBCC'), 'hxcHsl': T('hsl(210, 25%, 73%)')}),
 ('data-storage-converter.html', {'dscVal': 1, 'dscFrom': 'GB'},
  {'dscBit': 8000000000, 'dscKiB': 976563, 'dscMiB': A(953.674, 0.001), 'dscGiB': A(0.931323, 0.000001)}),
 ('data-storage-converter.html', {'dscVal': 500, 'dscFrom': 'GB'}, {'dscGiB': A(465.661, 0.001)}),
 ('aspect-ratio-calculator.html', {'asrW': 1920, 'asrH': 1080, 'asrNW': 1280, 'asrNH': 2160},
  {'asrRatio': T('16:9'), 'asrDec': T('1.778:1'), 'asrNewH': 720, 'asrNewW': 3840}),
 ('ppi-calculator.html', {'ppiW': 1920, 'ppiH': 1080, 'ppiD': 24},
  {'ppiPpi': A(91.79, 0.01), 'ppiDiagPx': A(2202.91, 0.01), 'ppiDot': A(0.2767, 0.0001), 'ppiCm': A(60.96, 0.01)}),
 ('board-foot-calculator.html', {'bftT': 2, 'bftW': 6, 'bftL': 8, 'bftQty': 10, 'bftRule': 'y', 'bftPrice': 1.5},
  {'bftEach': 8, 'bftTotal': 80, 'bftCost': 120, 'bftM3': A(0.1888, 0.0001)}),
 ('board-foot-calculator.html', {'bftT': 0.75, 'bftW': 6, 'bftL': 8, 'bftQty': 1, 'bftRule': 'y'}, {'bftEach': 4}),
 ('board-foot-calculator.html', {'bftT': 0.75, 'bftW': 6, 'bftL': 8, 'bftQty': 1, 'bftRule': 'n'}, {'bftEach': 3}),
]

# Batch 20 (13 Dec 2026): closing costs, Social Security, carbs, pressure, torque, trig, birthday, bandwidth.
V += [
 ('closing-cost-calculator.html', {'ccsPrice': 400000, 'ccsDown': 20, 'ccsOrig': 1, 'ccsPts': 0, 'ccsAppr': 600, 'ccsTitle': 2000, 'ccsTax': 1500, 'ccsOther': 1000, 'ccsPre': 3000, 'ccsCred': 0},
  {'ccsLoan': 320000, 'ccsLender': 3200, 'ccsThird': 5100, 'ccsTotal': 11300, 'ccsPct': A(2.83, 0.01), 'ccsCash': 91300}),
 ('closing-cost-calculator.html', {'ccsPrice': 400000, 'ccsDown': 20, 'ccsOrig': 1, 'ccsPts': 1, 'ccsAppr': 600, 'ccsTitle': 2000, 'ccsTax': 1500, 'ccsOther': 1000, 'ccsPre': 3000, 'ccsCred': 5000},
  {'ccsLender': 6400, 'ccsTotal': 14500, 'ccsNet': 9500, 'ccsCash': 89500}),
 ('social-security-calculator.html', {'ssbAime': 5000, 'ssbBp': '2026', 'ssbBirth': 1964, 'ssbAgeY': 62, 'ssbAgeM': 0},
  {'ssbPia': A(2345.80, 0.001), 'ssbFra': T('67'), 'ssbBen': A(1642.06, 0.001), 'ssbPct': A(70, 0.001), 'ssbYear': A(19704.72, 0.001), 'ssbSpouse': A(1172.90, 0.001)}),
 ('social-security-calculator.html', {'ssbAime': 5000, 'ssbBp': '2026', 'ssbBirth': 1964, 'ssbAgeY': 70, 'ssbAgeM': 0}, {'ssbBen': A(2908.79, 0.001), 'ssbPct': A(124, 0.001)}),
 ('social-security-calculator.html', {'ssbAime': 5000, 'ssbBp': '2026', 'ssbBirth': 1964, 'ssbAgeY': 64, 'ssbAgeM': 1}, {'ssbBen': A(1889.67, 0.001), 'ssbPct': A(80.56, 0.001)}),
 ('social-security-calculator.html', {'ssbAime': 9000, 'ssbBp': '2026', 'ssbBirth': 1957, 'ssbAgeY': 62, 'ssbAgeM': 0}, {'ssbPia': A(3413.20, 0.001), 'ssbFra': T('66'), 'ssbBen': A(2474.57, 0.001), 'ssbPct': A(72.5, 0.001)}),
 ('carb-calculator.html', {'crbCal': 2000, 'crbPct': 50, 'crbMeals': 3},
  {'crbG': 250, 'crbKcal': 1000, 'crbRange': T('225'), 'crbMeal': A(83.3, 0.05), 'crbDv': A(90.9, 0.05), 'crbRda': T('Yes')}),
 ('pressure-converter.html', {'prsVal': 1, 'prsFrom': 'bar'},
  {'prsPa': 100000, 'prsPsi': A(14.5038, 0.0001), 'prsAtm': A(0.986923, 0.000001), 'prsMmhg': A(750.062, 0.001), 'prsInhg': A(29.53, 0.01), 'prsKgf': A(1.01972, 0.00001)}),
 ('pressure-converter.html', {'prsVal': 1, 'prsFrom': 'atm'}, {'prsPsi': A(14.6959, 0.0001), 'prsMmhg': A(760, 0.001), 'prsTorr': A(760, 0.001), 'prsInhg': A(29.9213, 0.0001)}),
 ('torque-converter.html', {'trqVal': 100, 'trqFrom': 'Nm'},
  {'trqLbfft': A(73.7562, 0.0001), 'trqLbfin': A(885.075, 0.001), 'trqOzfin': A(14161.2, 0.1), 'trqKgfm': A(10.1972, 0.0001), 'trqKgfcm': A(1019.72, 0.01)}),
 ('torque-converter.html', {'trxF': 200, 'trxFU': 'N', 'trxL': 0.3, 'trxLU': 'm', 'trxA': 90}, {'trxNm': A(60, 0.001), 'trxLbft': A(44.2537, 0.001)}),
 ('torque-converter.html', {'trwT': 100, 'trwL': 45, 'trwE': 10}, {'trwSet': A(81.818, 0.01)}),   # 100 x 45 / 55
 ('trig-calculator.html', {'trgAng': 30, 'trgUnit': 'deg', 'trgX': 0.5},
  {'trgSin': A(0.5, 1e-6), 'trgCos': A(0.866025, 1e-6), 'trgTan': A(0.57735, 1e-6), 'trgCsc': A(2, 1e-6), 'trgSec': A(1.154701, 1e-6), 'trgCot': A(1.732051, 1e-6), 'trgRad': A(0.523599, 1e-6),
   'trgAsin': T('30'), 'trgAcos': T('60'), 'trgAtan': T('26.5651')}),
 ('trig-calculator.html', {'trgAng': 90, 'trgUnit': 'deg', 'trgX': 0.5}, {'trgTan': T('undefined'), 'trgSec': T('undefined'), 'trgCot': A(0, 1e-9)}),
 ('trig-calculator.html', {'trgAng': -180, 'trgUnit': 'deg', 'trgX': 0.5}, {'trgSin': A(0, 1e-9), 'trgTan': A(0, 1e-9), 'trgCsc': T('undefined'), 'trgCot': T('undefined')}),
 ('trig-calculator.html', {'trgAng': 1, 'trgUnit': 'rad', 'trgX': 0.5}, {'trgSin': A(0.841471, 1e-6), 'trgDeg': A(57.29578, 1e-5)}),
 ('trig-calculator.html', {'trgAng': 100, 'trgUnit': 'grad', 'trgX': 0.5}, {'trgDeg': A(90, 1e-6), 'trgSin': A(1, 1e-6)}),
 ('birthday-calculator.html', {'bthDob': '2000-02-29', 'bthOn': '2026-12-13'},
  {'bthAge': T('26'), 'bthWd': T('Tuesday'), 'bthNext': T('28'), 'bthDays': 77, 'bthTurn': 27, 'bthLived': 9784}),
 ('birthday-calculator.html', {'bthDob': '1990-06-15', 'bthOn': '2026-06-15'}, {'bthDays': T('Today'), 'bthTurn': 36, 'bthLived': 13149}),
 ('birthday-calculator.html', {'bthDob': '1990-06-15', 'bthOn': '2026-06-16'}, {'bthDays': 364, 'bthTurn': 37}),
 ('bandwidth-converter.html', {'bwcVal': 100, 'bwcFrom': 'Mbps'},
  {'bwcByte': 12500000, 'bwcMB': A(12.5, 0.001), 'bwcGB': A(0.0125, 0.00001), 'bwcKiB': A(12207, 1), 'bwcMiB': A(11.9209, 0.0001), 'bwcHour': A(45, 0.01), 'bwcDay': A(1080, 0.1), 'bwcMonth': A(32.4, 0.01)}),
]

# Batch 21 (13 Dec 2026): energy, fuel economy, wind chill, auto lease, rent affordability, fractions.
V += [
 ('energy-converter.html', {'encVal': 1, 'encFrom': 'kWh'}, {'encJ': A(3600000, 1), 'encKj': A(3600, 0.01), 'encKcal': A(860.421, 0.001), 'encBtu': A(3412.14, 0.01), 'encWh': A(1000, 0.001)}),
 ('energy-converter.html', {'encVal': 2000, 'encFrom': 'kcal'}, {'encKj': A(8368, 0.01), 'encKwh': A(2.32444, 0.00001), 'encCal': A(2000000, 1)}),
 ('fuel-economy-converter.html', {'fecVal': 30, 'fecFrom': 'mpgus'}, {'fecMpgUk': A(36.03, 0.01), 'fecL100': A(7.84, 0.01), 'fecKml': A(12.75, 0.01), 'fecGal': A(3.33, 0.01)}),
 ('fuel-economy-converter.html', {'fecVal': 8, 'fecFrom': 'l100'}, {'fecMpgUs': A(29.4, 0.01), 'fecKml': A(12.5, 0.001)}),
 ('wind-chill-calculator.html', {'wchTu': 'f', 'wchT': 0, 'wchVu': 'mph', 'wchV': 15}, {'wchWc': A(-19.4, 0.05), 'wchWc2': A(-28.6, 0.05)}),
 ('wind-chill-calculator.html', {'wchTu': 'c', 'wchT': -5, 'wchVu': 'kmh', 'wchV': 30}, {'wchWc': A(-13, 0.05), 'wchWc2': A(8.6, 0.05)}),
 ('auto-lease-calculator.html', {'lsePrice': 35000, 'lseFees': 700, 'lseDown': 2000, 'lseMsrp': 38000, 'lseRes': 58, 'lseTerm': 36, 'lseMf': 0.0025, 'lseTax': 0},
  {'lseAdj': 33700, 'lseResV': 22040, 'lseDep': A(323.89, 0.001), 'lseRent': A(139.35, 0.001), 'lseBase': A(463.24, 0.001), 'lseTotal': A(18676.6, 0.01), 'lseApr': A(6, 0.001)}),
 ('auto-lease-calculator.html', {'lsePrice': 18800, 'lseFees': 0, 'lseDown': 0, 'lseMsrp': 12350, 'lseRes': 100, 'lseTerm': 24, 'lseMf': 0.00354, 'lseTax': 0}, {'lseRent': A(110.27, 0.001)}),   # Federal Reserve example
 ('rent-affordability-calculator.html', {'rnaInc': 60000, 'rnaPer': 'y', 'rnaPct': 30, 'rnaUtil': 150, 'rnaDebt': 300},
  {'rnaMonthly': 5000, 'rnaMax': 1500, 'rnaRent': 1350, 'rnaYear': 16200, 'rnaSevere': 2500, 'rnaLeft': 3200}),
 ('fraction-calculator.html', {'frcA': '3/4', 'frcOp': 'add', 'frcB': '1 1/2'}, {'frcRes': T('9/4'), 'frcMix': T('2 1/4'), 'frcDec': A(2.25, 1e-6)}),
 ('fraction-calculator.html', {'frcA': '5/8', 'frcOp': 'div', 'frcB': '1/4'}, {'frcRes': T('5/2'), 'frcMix': T('2 1/2')}),
 ('fraction-calculator.html', {'frcA': '1/2', 'frcOp': 'sub', 'frcB': '3/4'}, {'frcRes': T('−1/4'), 'frcDec': A(-0.25, 1e-6)}),
 # fraction upgrade (17 Dec): 0.1(6) = (16 - 1)/90 = 1/6; 62.5% = 625/1000 = 5/8
 ('fraction-calculator.html', {'frxIn': '0.1(6)'}, {'frxFrac': T('1/6')}),
 ('fraction-calculator.html', {'frxIn': '62.5%'}, {'frxFrac': T('5/8')}),
]


# Batch 22 (14 Dec 2026): business days, cat age, mortgage points, EV charging cost, blood pressure, roof pitch.
V += [
 ('business-days-calculator.html', {'bdcStart': '2026-12-14', 'bdcEnd': '2026-12-31', 'bdcWe': 'satsun', 'bdcInc': 'y', 'bdcHol': '', 'bdcAdd': 10}, {'bdcBiz': 14, 'bdcCal': 18, 'bdcWkd': 4, 'bdcHolN': 0, 'bdcPlus': T('2026-12-28')}),
 ('business-days-calculator.html', {'bdcStart': '2026-12-14', 'bdcEnd': '2026-12-31', 'bdcWe': 'satsun', 'bdcInc': 'y', 'bdcHol': '2026-12-25', 'bdcAdd': 10}, {'bdcBiz': 13, 'bdcHolN': 1, 'bdcPlus': T('2026-12-29')}),
 ('business-days-calculator.html', {'bdcStart': '2027-01-01', 'bdcEnd': '2027-12-31', 'bdcWe': 'frisat', 'bdcInc': 'y', 'bdcHol': '', 'bdcAdd': 0}, {'bdcBiz': 260, 'bdcCal': 365, 'bdcPlus': T('2027-01-01')}),
 ('cat-age-calculator.html', {'cagY': 10, 'cagM': 0}, {'cagHuman': 56, 'cagStage': T('Mature'), 'cagNext': 60}),
 ('cat-age-calculator.html', {'cagY': 0, 'cagM': 6}, {'cagHuman': 10, 'cagStage': T('Kitten'), 'cagNext': 15}),
 ('cat-age-calculator.html', {'cagY': 15, 'cagM': 0}, {'cagHuman': 76, 'cagStage': T('Senior'), 'cagVet': T('6 months')}),
 ('mortgage-points-calculator.html', {'mptLoan': 180000, 'mptTerm': 30, 'mptRate': 5, 'mptPts': 0.375, 'mptNew': 4.875, 'mptKeep': 10}, {'mptCost': A(675, 0.01), 'mptPay0': A(966.28, 0.01), 'mptPay1': A(952.57, 0.01), 'mptSave': A(13.70, 0.01), 'mptBe': A(49.3, 0.05), 'mptNet': A(969.49, 0.02), 'mptLife': A(4258.48, 0.05)}),
 ('mortgage-points-calculator.html', {'mptLoan': 300000, 'mptTerm': 30, 'mptRate': 7, 'mptPts': 1, 'mptNew': 6.75, 'mptKeep': 7}, {'mptCost': A(3000, 0.01), 'mptSave': A(50.11, 0.01), 'mptBe': A(59.9, 0.05), 'mptNet': A(1209.51, 0.05)}),
 ('ev-charging-cost-calculator.html', {'evcSys': 'km', 'evcCons': 18, 'evcDist': 1500, 'evcPrice': 0.18, 'evcLoss': 0, 'evcGasEff': 7, 'evcGasPrice': 1.6}, {'evcKwh': 270, 'evcCost': A(48.60, 0.005), 'evcYear': A(583.20, 0.005), 'evcPer': A(3.24, 0.005), 'evcGas': A(168, 0.005), 'evcSave': A(119.40, 0.005)}),
 ('ev-charging-cost-calculator.html', {'evcSys': 'mi', 'evcCons': 30, 'evcDist': 1000, 'evcPrice': 0.16, 'evcLoss': 10, 'evcGasEff': 30, 'evcGasPrice': 3.2}, {'evcKwh': 330, 'evcCost': A(52.80, 0.005), 'evcGas': A(106.67, 0.005)}),
 ('blood-pressure-calculator.html', {'bpcSys': 118, 'bpcDia': 76}, {'bpcCat': T('Normal'), 'bpcPP': 42}),
 ('blood-pressure-calculator.html', {'bpcSys': 118, 'bpcDia': 76}, {'bpcMap': T('90 mm Hg'), 'bpcPP': T('42 mm Hg')}),   # StatPearls NBK538226
 ('blood-pressure-calculator.html', {'bpcSys': 128, 'bpcDia': 85}, {'bpcCat': T('Stage 1'), 'bpcBy': T('Diastolic')}),
 ('blood-pressure-calculator.html', {'bpcSys': 142, 'bpcDia': 88}, {'bpcCat': T('Stage 2'), 'bpcBy': T('Systolic')}),
 ('blood-pressure-calculator.html', {'bpcSys': 185, 'bpcDia': 100}, {'bpcCat': T('Severe')}),
 ('roof-pitch-calculator.html', {'rptRise': 6, 'rptRun': 12, 'rptLen': 12, 'rptArea': 1500}, {'rptAng': A(26.57, 0.005), 'rptPct': 50, 'rptMul': A(1.118, 0.0005), 'rptRaf': A(13.42, 0.005), 'rptSurf': A(1677.1, 0.05)}),
 ('roof-pitch-calculator.html', {'rptRise': 9, 'rptRun': 12, 'rptLen': 10, 'rptArea': 0}, {'rptAng': A(36.87, 0.005), 'rptPct': 75, 'rptMul': 1.25, 'rptRaf': 12.5}),
]
# Batch 23 (14 Dec 2026): pool volume, paver, wallpaper, dividend yield.
V += [
 ('pool-volume-calculator.html', {'plvShape': 'rect', 'plvSys': 'ft', 'plvL': 32, 'plvW': 16, 'plvD1': 3.5, 'plvD2': 8, 'plvFlow': 10}, {'plvArea': A(512, 0.01), 'plvVol': A(2944, 0.01), 'plvGal': A(22022.65, 0.01), 'plvLit': A(83364.80, 0.01), 'plvFill': A(36.70, 0.01)}),
 ('pool-volume-calculator.html', {'plvShape': 'round', 'plvSys': 'ft', 'plvL': 24, 'plvW': 16, 'plvD1': 4, 'plvD2': 4, 'plvFlow': 0}, {'plvArea': A(452.39, 0.01), 'plvGal': A(13536.43, 0.01)}),
 ('pool-volume-calculator.html', {'plvShape': 'oval', 'plvSys': 'ft', 'plvL': 30, 'plvW': 15, 'plvD1': 4.5, 'plvD2': 4.5, 'plvFlow': 0}, {'plvArea': A(353.43, 0.01), 'plvGal': A(11897.25, 0.01)}),
 ('pool-volume-calculator.html', {'plvShape': 'rect', 'plvSys': 'm', 'plvL': 8, 'plvW': 4, 'plvD1': 1.5, 'plvD2': 1.5, 'plvFlow': 40}, {'plvVol': A(48, 0.01), 'plvLit': A(48000, 0.01), 'plvGal': A(12680.26, 0.01), 'plvFill': A(20, 0.01)}),
 ('paver-calculator.html', {'pvrSys': 'ft', 'pvrL': 12, 'pvrW': 10, 'pvrPL': 8, 'pvrPW': 4, 'pvrWaste': 10, 'pvrBase': 4, 'pvrSand': 1, 'pvrPrice': 0.6}, {'pvrArea': A(120, 0.01), 'pvrPer': A(4.5, 0.01), 'pvrNeed': 540, 'pvrBuy': 594, 'pvrBaseV': T('1.48 yd³'), 'pvrSandV': T('0.37 yd³'), 'pvrCost': A(356.40, 0.01)}),
 ('paver-calculator.html', {'pvrSys': 'm', 'pvrL': 4, 'pvrW': 3, 'pvrPL': 20, 'pvrPW': 10, 'pvrWaste': 10, 'pvrBase': 15, 'pvrSand': 3, 'pvrPrice': 0}, {'pvrPer': A(50, 0.01), 'pvrNeed': 600, 'pvrBuy': 660, 'pvrBaseV': A(1.8, 0.01), 'pvrSandV': A(0.36, 0.01)}),
 ('paver-calculator.html', {'pvrSys': 'ft', 'pvrL': 12, 'pvrW': 12, 'pvrPL': 8, 'pvrPW': 4, 'pvrWaste': 10, 'pvrBase': 0, 'pvrSand': 0, 'pvrPrice': 0}, {'pvrNeed': 648, 'pvrBuy': 713}),
 ('wallpaper-calculator.html', {'wlpSys': 'ft', 'wlpL': 12, 'wlpW': 10, 'wlpH': 8, 'wlpOpen': 36, 'wlpRw': 20.5, 'wlpRl': 33, 'wlpRep': 0, 'wlpPrice': 30}, {'wlpArea': A(316, 0.01), 'wlpStrips': 24, 'wlpDrops': 4, 'wlpRolls': 6, 'wlpRollsA': 6, 'wlpCost': A(180, 0.01)}),
 ('wallpaper-calculator.html', {'wlpSys': 'm', 'wlpL': 4, 'wlpW': 3.5, 'wlpH': 2.5, 'wlpOpen': 3.5, 'wlpRw': 53, 'wlpRl': 10.05, 'wlpRep': 0, 'wlpPrice': 0}, {'wlpArea': A(34, 0.01), 'wlpStrips': 26, 'wlpDrops': 4, 'wlpRolls': 7, 'wlpRollsA': 7}),
 ('wallpaper-calculator.html', {'wlpSys': 'm', 'wlpL': 4, 'wlpW': 3.5, 'wlpH': 2.5, 'wlpOpen': 3.5, 'wlpRw': 53, 'wlpRl': 10.05, 'wlpRep': 64, 'wlpPrice': 0}, {'wlpDrops': 3, 'wlpRolls': 9}),
 ('dividend-yield-calculator.html', {'dvyPrice': 50, 'dvyDiv': 0.5, 'dvyFreq': '4', 'dvyShares': 100, 'dvyCost': 40}, {'dvyAnnual': A(2, 0.001), 'dvyYield': A(4, 0.001), 'dvyIncome': A(200, 0.001), 'dvyMonthly': A(16.67, 0.001), 'dvyYoc': A(5, 0.001)}),
 ('dividend-yield-calculator.html', {'dvyPrice': 20, 'dvyDiv': 0.1, 'dvyFreq': '12', 'dvyShares': 0, 'dvyCost': 0}, {'dvyAnnual': A(1.2, 0.001), 'dvyYield': A(6, 0.001)}),
 ('grade-average-calculator.html', {'gavGrades': '88 92 75 95 81', 'gavWeights': '', 'gavTarget': 90, 'gavNext': 100, 'gavDec': 2}, {'gavAvg': A(86.2, 0.001), 'gavCount': 5, 'gavSum': 431, 'gavRound': 86}),
 ('grade-average-calculator.html', {'gavGrades': '80 90', 'gavWeights': '1 3', 'gavTarget': 90, 'gavNext': 100, 'gavDec': 2}, {'gavAvg': A(87.5, 0.001), 'gavSum': 350}),
 ('density-calculator.html', {'dnsFind': 'd', 'dnsMass': 500, 'dnsMu': 'g', 'dnsVol': 200, 'dnsVu': 'cm3'}, {'dnsKgm3': A(2500, 0.01), 'dnsGcm3': A(2.5, 0.0001), 'dnsLbft3': A(156.0699, 0.001)}),   # NIST B.9 16.01846
 ('density-calculator.html', {'dnsFind': 'v', 'dnsMass': 10, 'dnsMu': 'kg', 'dnsDen': 800, 'dnsDu': 'kgm3'}, {'dnsVolO': T('12.5 L')}),
 ('density-calculator.html', {'dnsFind': 'm', 'dnsVol': 3, 'dnsVu': 'l', 'dnsDen': 1.2, 'dnsDu': 'gcm3'}, {'dnsMassO': T('3.6 kg')}),
 ('dni-letter-calculator.html', {'dniNum': '12345678'}, {'dniLetter': T('Z'), 'dniRest': 14}),   # Ministerio del Interior example
 ('dni-letter-calculator.html', {'dniNum': 'X1234567'}, {'dniLetter': T('L'), 'dniFull': T('X1234567L')}),
 ('thirteenth-salary-calculator.html', {'dctSal': 3000, 'dctVar': 0, 'dctStart': '2026-05-10', 'dctEnd': '2026-12-31'}, {'dctAvos': T('8/12'), 'dctFull': A(2000, 0.01)}),   # MTE example: 10 May -> 8/12
 ('thirteenth-salary-calculator.html', {'dctSal': 3000, 'dctVar': 0, 'dctStart': '2026-03-20', 'dctEnd': '2026-12-31'}, {'dctAvos': T('9/12'), 'dctFull': A(2250, 0.01)}),
 ('thirteenth-salary-calculator.html', {'dctSal': 3000, 'dctVar': 600, 'dctStart': '2026-01-15', 'dctEnd': '2026-12-31'}, {'dctAvos': T('12/12'), 'dctFull': A(3600, 0.01), 'dctP1': A(1800, 0.01)}),
 ('debt-to-income-ratio-calculator.html', {'tedInc': 3800, 'tedOld': 150, 'tedNew': 1150, 'tedIns': 55, 'tedLim': 35, 'tedRate': 3.3, 'tedYears': 25}, {'tedRatio': A(35.66, 0.01), 'tedMax': A(1330, 0.01), 'tedRoom': A(1125, 0.01), 'tedCap': A(229610, 1), 'tedLeft': A(2445, 0.01)}),   # HCSF 35 % worked example
 ('debt-to-income-ratio-calculator.html', {'tedInc': 3800, 'tedOld': 150, 'tedNew': 1000, 'tedIns': 55, 'tedLim': 35, 'tedRate': 0, 'tedYears': 25}, {'tedRatio': A(31.71, 0.01), 'tedCap': A(337500, 1)}),
 ('vacation-pay-calculator.html', {'vpyPay': 720000, 'vpyFull': 12, 'vpyD1': 0, 'vpyD2': 0, 'vpyDays': 14}, {'vpyAvg': A(2047.78, 0.01), 'vpyOut': A(28668.94, 0.01), 'vpy28': A(57337.88, 0.01)}),   # TK RF art. 139: 720000/12/29.3
 ('vacation-pay-calculator.html', {'vpyPay': 700000, 'vpyFull': 11, 'vpyD1': 20, 'vpyK1': 31, 'vpyD2': 0, 'vpyDays': 28}, {'vpyCal': A(341.2, 0.01), 'vpyAvg': A(2051.56, 0.01), 'vpyOut': A(57443.77, 0.01)}),   # partial month 29.3/31*20
 ('brazil-vacation-pay-calculator.html', {'frsSal': 3000, 'frsVar': 0, 'frsAbs': 0, 'frsMon': 12, 'frsSell': 'y1'}, {'frsPay': A(2000, 0.01), 'frsThird': A(666.67, 0.01), 'frsAb': A(1000, 0.01), 'frsAbT': A(333.33, 0.01), 'frsTotal': A(4000, 0.01)}),   # CLT art. 143 sell 10 days
 ('brazil-vacation-pay-calculator.html', {'frsSal': 3000, 'frsVar': 0, 'frsAbs': 10, 'frsMon': 12, 'frsSell': 'no'}, {'frsDays': A(24, 0.01), 'frsPay': A(2400, 0.01), 'frsTotal': A(3200, 0.01)}),   # CLT art. 130: 6-14 absences -> 24 days
 ('brazil-vacation-pay-calculator.html', {'frsSal': 3000, 'frsVar': 0, 'frsAbs': 0, 'frsMon': 7, 'frsSell': 'no'}, {'frsTotal': A(2333.33, 0.01)}),
    ('salary-deduction-limit-calculator.html', {'sdlBasic': 8000, 'sdlAllow': 3500, 'sdlPens': 1000, 'sdlOther': 0, 'sdlDed': 1000, 'sdlCards': 0, 'sdlRe': 0, 'sdlRate': 5, 'sdlMon': 60, 'sdlStat': 'emp'}, {'sdlGross': A(10500, 0.01), 'sdlCap': A(3499.65, 0.01), 'sdl45': A(3725, 0.01), 'sdlTot': A(4775, 0.01), 'sdlMax': A(2499.65, 0.01), 'sdlAmt': A(119983, 1)}),   # SAMA RLP 15: 33.33 %, 45 %, 55 %
    ('salary-deduction-limit-calculator.html', {'sdlBasic': 8000, 'sdlAllow': 3500, 'sdlPens': 1000, 'sdlOther': 0, 'sdlDed': 1000, 'sdlCards': 0, 'sdlRe': 0, 'sdlRate': 5, 'sdlMon': 60, 'sdlStat': 'ret'}, {'sdlCap': A(2625, 0.01), 'sdlMax': A(1625, 0.01), 'sdlAmt': A(78000, 1)}),   # retirees 25 %
    ('brazil-termination-pay-calculator.html', {'rscSal': 3000, 'rscYrs': 2, 'rscDays': 15, 'rscM13': 6, 'rscVenc': 0, 'rscMf': 6, 'rscFgts': 8000, 'rscNotice': 'ind', 'rscType': 'sjc'}, {'rscSaldo': A(1500, 0.01), 'rscAvVal': A(3600, 0.01), 'rscT13': A(1750, 0.01), 'rscFp': A(2333.33, 0.01), 'rscTot': A(9183.33, 0.01), 'rscMulta': A(3200, 0.01), 'rscSaque': A(11200, 0.01)}),   # Lei 12.506 36 days, art. 487 §1 projection, Lei 8.036 art. 18 §1 40 %
    ('brazil-termination-pay-calculator.html', {'rscSal': 3000, 'rscYrs': 2, 'rscDays': 15, 'rscM13': 6, 'rscVenc': 0, 'rscMf': 6, 'rscFgts': 8000, 'rscNotice': 'ind', 'rscType': 'acd'}, {'rscAvVal': A(1800, 0.01), 'rscTot': A(6800, 0.01), 'rscMulta': A(1600, 0.01), 'rscSaque': A(8000, 0.01)}),   # CLT art. 484-A
    ('brazil-termination-pay-calculator.html', {'rscSal': 3000, 'rscYrs': 2, 'rscDays': 15, 'rscM13': 6, 'rscVenc': 0, 'rscMf': 6, 'rscFgts': 8000, 'rscNotice': 'ind', 'rscType': 'jc'}, {'rscTot': A(1500, 0.01), 'rscMulta': A(0, 0.01)}),
    ('france-severance-pay-calculator.html', {'ilcAvg12': 2800, 'ilcAvg3': 3000, 'ilcYrs': 12, 'ilcMon': 6, 'ilcFault': 'no'}, {'ilcRef': A(3000, 0.01), 'ilcP1': A(7500, 0.01), 'ilcP2': A(2500, 0.01), 'ilcTot': A(10000, 0.01)}),   # R1234-2: 1/4 to 10 y, 1/3 beyond
    ('france-severance-pay-calculator.html', {'ilcAvg12': 3000, 'ilcAvg3': 2000, 'ilcYrs': 0, 'ilcMon': 8, 'ilcFault': 'no'}, {'ilcTot': A(500, 0.01)}),   # L1234-9 8-month threshold
    ('spain-severance-pay-calculator.html', {'isvSal': 30000, 'isvStart': '2015-03-01', 'isvEnd': '2026-12-15', 'isvType': 'imp'}, {'isvDays': A(390.5, 0.01), 'isvAmt': A(32095.89, 0.01)}),   # ET art. 56.1: 33 days/year
    ('spain-severance-pay-calculator.html', {'isvSal': 30000, 'isvStart': '2015-03-01', 'isvEnd': '2026-12-15', 'isvType': 'obj'}, {'isvDays': A(236.67, 0.01), 'isvAmt': A(19452.05, 0.01)}),   # ET art. 53.1.b: 20 days/year
    ('spain-severance-pay-calculator.html', {'isvSal': 30000, 'isvStart': '2000-01-01', 'isvEnd': '2026-12-15', 'isvType': 'imp'}, {'isvPre': A(547.5, 0.01), 'isvDays': A(720, 0.01), 'isvAmt': A(59178.08, 0.01)}),   # DT 11a: 45/33, 720-day cap
    ('spain-severance-pay-calculator.html', {'isvSal': 30000, 'isvStart': '1990-01-01', 'isvEnd': '2026-12-15', 'isvType': 'imp'}, {'isvDays': A(997.5, 0.01), 'isvAmt': A(81986.30, 0.01)}),   # DT 11a: pre-2012 days above 720 become the cap
    ('russia-sick-pay-calculator.html', {'skpStart': '2026-12-10', 'skpE1': 900000, 'skpE2': 1100000, 'skpStaz': '8', 'skpType': 'ill', 'skpDays': 10}, {'skpAvg': A(2739.73, 0.01), 'skpEmp': A(8219.19, 0.01), 'skpTot': A(27397.30, 0.01)}),   # 255-FZ art. 14: 2 years / 730; art. 3: employer days 1-3
    ('russia-sick-pay-calculator.html', {'skpStart': '2026-12-10', 'skpE1': 900000, 'skpE2': 1100000, 'skpStaz': '0', 'skpType': 'ill', 'skpDays': 10}, {'skpDaily': A(1643.84, 0.01), 'skpTot': A(16438.40, 0.01)}),   # 255-FZ art. 7: 60% under 5 years
    ('russia-sick-pay-calculator.html', {'skpStart': '2026-12-10', 'skpE1': 5000000, 'skpE2': 5000000, 'skpStaz': '8', 'skpType': 'ill', 'skpDays': 10}, {'skpAvg': A(6827.40, 0.01), 'skpTot': A(68274.00, 0.01)}),   # caps 2024 2,225,000 + 2025 2,759,000
    ('russia-sick-pay-calculator.html', {'skpStart': '2027-03-01', 'skpE1': 0, 'skpE2': 0, 'skpStaz': '8', 'skpType': 'ill', 'skpDays': 10}, {'skpAvg': A(951.29, 0.01), 'skpTot': A(9512.90, 0.01)}),   # MROT 2027 28,935 x 24 / 730 floor
    ('germany-maternity-leave-calculator.html', {'mscDue': '2026-11-02', 'mscBirth': '2026-10-31', 'mscType': 'n'}, {'mscPre': A(40, 0), 'mscPost': A(58, 0), 'mscTot': A(99, 0)}),   # AOK example: 21.9.-28.12. = 99 days (MuSchG 3(2) s.3)
    ('germany-maternity-leave-calculator.html', {'mscDue': '2026-11-01', 'mscBirth': '2026-11-04', 'mscType': 'n'}, {'mscPre': A(45, 0), 'mscTot': A(102, 0)}),   # AOK example: late birth 20.9.-30.12. = 102 days
    ('germany-maternity-leave-calculator.html', {'mscDue': '2026-03-15', 'mscBirth': '2026-03-01', 'mscType': 'p'}, {'mscExtra': A(14, 0), 'mscPost': A(98, 0), 'mscTot': A(127, 0)}),   # premature: 12 weeks + 14 unused days
    ('germany-holiday-entitlement-calculator.html', {'ulaStart': '2020-03-01', 'ulaEnd': '2027-04-15', 'ulaMode': 'exit', 'ulaWeek': 5, 'ulaDays': 30, 'ulaTaken': 0, 'ulaPay': 10500}, {'ulaMonths': A(3, 0), 'ulaEnt': A(8, 0), 'ulaDaily': A(161.54, 0.01), 'ulaPayout': A(1292.32, 0.01)}),   # BUrlG 5(1)c + 5(2) round-up, 11: 13 weeks / 65
    ('germany-holiday-entitlement-calculator.html', {'ulaStart': '2020-03-01', 'ulaEnd': '2027-09-30', 'ulaMode': 'exit', 'ulaWeek': 5, 'ulaDays': 30, 'ulaTaken': 0, 'ulaPay': 10500}, {'ulaEnt': A(30, 0), 'ulaPayout': A(4846.20, 0.01)}),   # second half: full leave, 7(4) payout
    ('germany-holiday-entitlement-calculator.html', {'ulaStart': '2026-11-01', 'ulaEnd': '2027-02-28', 'ulaMode': 'exit', 'ulaWeek': 6, 'ulaDays': 20, 'ulaTaken': 0, 'ulaPay': 10500}, {'ulaMin': A(24, 0), 'ulaEnt': A(4, 0), 'ulaPayout': A(538.48, 0.01)}),   # 3: 24 Werktage floor; 5(1)b
    ('spain-unemployment-benefit-calculator.html', {'uprBase': 2000, 'uprDays': 1800, 'uprKids': '0'}, {'uprDur': A(600, 0), 'uprP1': A(1225, 0.01), 'uprP2': A(1200, 0.01), 'uprTot': A(24150, 0.01)}),   # LGSS 269 scale; 270.3 max 175% x 700
    ('spain-unemployment-benefit-calculator.html', {'uprBase': 1000, 'uprDays': 900, 'uprKids': '1'}, {'uprDur': A(300, 0), 'uprP1': A(749, 0.01), 'uprP2': A(749, 0.01), 'uprTot': A(7490, 0.01)}),   # 270.3 min 107% x 700 = SEPE 749
    ('spain-unemployment-benefit-calculator.html', {'uprBase': 1500, 'uprDays': 2160, 'uprKids': '2'}, {'uprDur': A(720, 0), 'uprP1': A(1050, 0.01), 'uprP2': A(900, 0.01), 'uprTot': A(22500, 0.01), 'uprMax': A(1575, 0.01)}),   # 270.2 70/60; max 225%
    ('debt-snowball-calculator.html', {'dsnB1': 6000, 'dsnR1': 24, 'dsnM1': 180, 'dsnB2': 3000, 'dsnR2': 9, 'dsnM2': 100, 'dsnB3': 900, 'dsnR3': 19, 'dsnM3': 35, 'dsnX': 200, 'dsnMeth': 'aval'}, {'dsnMonths': A(23, 0), 'dsnInt': A(1855.05, 0.01), 'dsnTot': A(11755.05, 0.01), 'dsnAlt': A(2262.04, 0.01)}),   # avalanche; independent python sim
    ('debt-snowball-calculator.html', {'dsnB1': 6000, 'dsnR1': 24, 'dsnM1': 180, 'dsnB2': 3000, 'dsnR2': 9, 'dsnM2': 100, 'dsnB3': 900, 'dsnR3': 19, 'dsnM3': 35, 'dsnX': 200, 'dsnMeth': 'snow'}, {'dsnMonths': A(24, 0), 'dsnInt': A(2262.04, 0.01), 'dsnTot': A(12162.04, 0.01)}),   # snowball
    ('debt-snowball-calculator.html', {'dsnB1': 1000, 'dsnR1': 12, 'dsnM1': 100, 'dsnB2': 0, 'dsnB3': 0, 'dsnX': 0, 'dsnMeth': 'aval'}, {'dsnMonths': A(11, 0), 'dsnInt': A(58.98, 0.01)}),   # annuity check n=10.59
    ('loan-comparison-calculator.html', {'lcmAmt': 20000, 'lcmRA': 6.5, 'lcmYA': 5, 'lcmFA': 0, 'lcmRB': 5.9, 'lcmYB': 5, 'lcmFB': 750}, {'lcmPA': A(391.32, 0.01), 'lcmPB': A(385.73, 0.01), 'lcmCA': A(3479.38, 0.01), 'lcmCB': A(3893.60, 0.01), 'lcmEB': A(7.50, 0.01), 'lcmSave': A(414.22, 0.01)}),   # annuity + IRR (Newton cross-check 7.4996)
    ('loan-comparison-calculator.html', {'lcmAmt': 20000, 'lcmRA': 0, 'lcmYA': 5, 'lcmFA': 0, 'lcmRB': 6.5, 'lcmYB': 3, 'lcmFB': 0}, {'lcmPA': A(333.33, 0.01), 'lcmPB': A(612.98, 0.01), 'lcmIB': A(2067.28, 0.01), 'lcmSave': A(2067.28, 0.01)}),   # 0 % and 36-month term
    ('wire-gauge-calculator.html', {'awgMode': 'gauge', 'awgG': '12', 'awgL': 10, 'awgT': 20}, {'awgDmm': A(2.053, 0.001), 'awgMm2': A(3.309, 0.001), 'awgOkm': A(5.2108, 0.0001), 'awgOft': A(1.5883, 0.0001), 'awgR': A(0.0521, 0.0001)}),   # NBS HB100: 12 AWG 1.588 ohm/1000 ft
    ('wire-gauge-calculator.html', {'awgMode': 'gauge', 'awgG': '4/0', 'awgL': 10, 'awgT': 20}, {'awgDmm': A(11.684, 0.001), 'awgMm2': A(107.219, 0.001), 'awgOft': A(0.0490, 0.0001)}),   # 0000 = 0.46 in
    ('wire-gauge-calculator.html', {'awgMode': 'gauge', 'awgG': '12', 'awgL': 10, 'awgT': 75}, {'awgOkm': A(6.3371, 0.0001)}),   # alpha20 0.00393
    ('wire-gauge-calculator.html', {'awgMode': 'area', 'awgA': 2.5, 'awgL': 10, 'awgT': 20}, {'awgMm2': A(2.624, 0.001)}),   # 2.5 mm2 -> 13 AWG
    ('army-body-fat-calculator.html', {'abfSex': 'm', 'abfU': 'us', 'abfAge': 30, 'abfW': 210, 'abfA': 35, 'abfX': 'n'}, {'abfPct': A(17, 0), 'abfRaw': A(17.48, 0.001), 'abfMax': A(24, 0)}),   # AD 2023-11 sample: men 35 in / 210 lb -> 17 %
    ('army-body-fat-calculator.html', {'abfSex': 'f', 'abfU': 'us', 'abfAge': 25, 'abfW': 165, 'abfA': 30, 'abfX': 'n'}, {'abfPct': A(26, 0), 'abfRaw': A(26.475, 0.001), 'abfMax': A(32, 0)}),   # women 30 in / 165 lb -> 26 %; AR 600-9 Table B-2 21-27 = 32 %
    ('army-body-fat-calculator.html', {'abfSex': 'm', 'abfU': 'us', 'abfAge': 45, 'abfW': 180, 'abfA': 40, 'abfX': 'n'}, {'abfPct': A(31, 0), 'abfMax': A(26, 0)}),   # 40+ male max 26 %; 31.03 -> 31
    ('army-body-fat-calculator.html', {'abfSex': 'f', 'abfU': 'm', 'abfAge': 19, 'abfW': 74.84, 'abfA': 76.2, 'abfX': 'n'}, {'abfPct': A(26, 0), 'abfMax': A(30, 0)}),   # metric = 165 lb / 30 in; 17-20 female 30 %
    # body-fat-calculator (Batch 79) — US Navy tape method, DoDI 1308.3 (2002): men 86.010·log10(abd−neck) − 70.041·log10(h) + 36.76;
    # women 163.205·log10(waist+hip−neck) − 97.684·log10(h) − 78.387 (inches). Expected values computed independently in Python (23 Dec 2026).
    ('body-fat-calculator.html', {'bfcS': 'm', 'bfcU': 'us', 'bfcH': 70, 'bfcN': 15, 'bfcW': 34, 'bfcKg': 180}, {'bfcP': A(17.5, 0.001), 'bfcFm': A(31.5, 0.001), 'bfcLm': A(148.5, 0.001), 'bfcBm': A(25.8, 0.001)}),   # 17.513 %
    ('body-fat-calculator.html', {'bfcS': 'f', 'bfcU': 'us', 'bfcH': 65, 'bfcN': 13, 'bfcW': 28, 'bfcHp': 38, 'bfcKg': 140}, {'bfcP': A(25.9, 0.001), 'bfcFm': A(36.3, 0.001), 'bfcLm': A(103.7, 0.001), 'bfcBm': A(23.3, 0.001)}),   # 25.931 %
    ('body-fat-calculator.html', {'bfcS': 'm', 'bfcU': 'm', 'bfcH': 178, 'bfcN': 38, 'bfcW': 86, 'bfcKg': 80}, {'bfcP': A(17.3, 0.001), 'bfcFm': A(13.8, 0.001), 'bfcLm': A(66.2, 0.001), 'bfcBm': A(25.2, 0.001)}),   # metric 17.277 %
    ('drywall-calculator.html', {'dwlU': 'ft', 'dwlL': 14, 'dwlW': 12, 'dwlH': 8, 'dwlO': 41, 'dwlC': 'y', 'dwlS': '4x8', 'dwlF': '16', 'dwlWs': 10, 'dwlPr': 15}, {'dwlWa': A(375, 0), 'dwlCa': A(168, 0), 'dwlSw': A(13, 0), 'dwlSc': A(6, 0), 'dwlSt': A(19, 0), 'dwlScr': A(574, 0), 'dwlCost': A(285, 0.001)}),   # 4x8: 28/wall sheet, 35/ceiling sheet (IRC R702.3.5)
    ('drywall-calculator.html', {'dwlU': 'ft', 'dwlL': 14, 'dwlW': 12, 'dwlH': 8, 'dwlO': 41, 'dwlC': 'y', 'dwlS': '4x8', 'dwlF': '24', 'dwlWs': 10, 'dwlPr': 15}, {'dwlScr': A(501, 0)}),   # 24 in framing: 27 wall, 25 ceiling
    ('drywall-calculator.html', {'dwlU': 'm', 'dwlL': 4, 'dwlW': 3, 'dwlH': 2.5, 'dwlO': 3.5, 'dwlC': 'y', 'dwlS': '1.2x2.5', 'dwlF': '16', 'dwlWs': 10, 'dwlPr': 15}, {'dwlWa': A(31.5, 0.001), 'dwlSw': A(12, 0), 'dwlSc': A(5, 0), 'dwlSt': A(17, 0), 'dwlScr': A(584, 0)}),   # metric 1.2x2.5
    ('drywall-calculator.html', {'dwlU': 'ft', 'dwlL': 14, 'dwlW': 12, 'dwlH': 8, 'dwlO': 41, 'dwlC': 'y', 'dwlS': '4x12', 'dwlF': '16', 'dwlWs': 10, 'dwlPr': 15}, {'dwlSw': A(9, 0), 'dwlSc': A(4, 0), 'dwlScr': A(560, 0)}),   # 4x12: 40 wall, 50 ceiling
    ('asphalt-calculator.html', {'hmaU': 'ft', 'hmaL': 60, 'hmaW': 12, 'hmaT': 2, 'hmaR': '110', 'hmaC': 110, 'hmaWs': 5, 'hmaPr': 0}, {'hmaN': A(8.8, 0.001), 'hmaTon': A(9.24, 0.001), 'hmaTm': A(8.38, 0.005), 'hmaCov': A(9.09, 0.005), 'hmaScr': A(2.5, 0.001)}),   # 80 yd2 x 2 in x 110 / 2000
    ('asphalt-calculator.html', {'hmaU': 'ft', 'hmaL': 10560, 'hmaW': 24, 'hmaT': 2.5, 'hmaR': '110', 'hmaC': 110, 'hmaWs': 0, 'hmaPr': 0}, {'hmaN': A(3872, 0.01)}),   # Asphalt Institute example: 28,160 yd2 at 2.5 in = 3,872 tons
    ('asphalt-calculator.html', {'hmaU': 'ft', 'hmaL': 10560, 'hmaW': 24, 'hmaT': 2.5, 'hmaR': '88', 'hmaC': 110, 'hmaWs': 0, 'hmaPr': 0}, {'hmaN': A(3097.6, 0.01), 'hmaScr': A(2.88, 0.005)}),   # TDOT OGFC 88; screed 1.15x
    ('asphalt-calculator.html', {'hmaU': 'm', 'hmaL': 20, 'hmaW': 4, 'hmaT': 5, 'hmaR': '110', 'hmaC': 110, 'hmaWs': 5, 'hmaPr': 80}, {'hmaV': A(4.0, 0.005), 'hmaTm': A(9.87, 0.005), 'hmaCov': A(8.51, 0.005), 'hmaCost': A(789.39, 0.01)}),   # metric 80 m2 x 5 cm
    ('carpet-calculator.html', {'cptU': 'ft', 'cptL': 15, 'cptW': 13, 'cptR': '12ft', 'cptWs': 5, 'cptPr': 0}, {'cptA': A(195, 0), 'cptDir': A(2, 0), 'cptSeam': A(1, 0), 'cptLen': A(27.3, 0.001), 'cptBuy': A(328, 0.5), 'cptWst': A(40.5, 0.05)}),   # 2 strips x 13 ft of 12 ft roll, +5 %
    ('carpet-calculator.html', {'cptU': 'ft', 'cptL': 15, 'cptW': 13, 'cptR': '12ft', 'cptWs': 0, 'cptPr': 30}, {'cptLen': A(26, 0.001), 'cptBuy': A(312, 0.5), 'cptWst': A(37.5, 0.05), 'cptCost': A(1040, 0.01)}),   # 34.67 yd2 x 30
    ('carpet-calculator.html', {'cptU': 'm', 'cptL': 5, 'cptW': 3.6, 'cptR': '4m', 'cptWs': 0, 'cptPr': 30}, {'cptA': A(18, 0.001), 'cptDir': A(1, 0), 'cptSeam': A(0, 0), 'cptLen': A(5, 0.001), 'cptBuy': A(20, 0.001), 'cptWst': A(10, 0.05), 'cptCost': A(600, 0.01)}),   # metric 4 m roll, one strip
    ('carpet-calculator.html', {'cptU': 'm', 'cptL': 5, 'cptW': 4.5, 'cptR': '5m', 'cptWs': 0, 'cptPr': 0}, {'cptDir': A(1, 0), 'cptLen': A(4.5, 0.001), 'cptBuy': A(22.5, 0.001), 'cptWst': A(0, 0.05)}),   # rotated: 5 m roll across 5 m side
    ('sod-calculator.html', {'sodU': 'ft', 'sodL': 30, 'sodW': 20, 'sodP': 'slab', 'sodWs': 5, 'sodPl': 450, 'sodPr': 0.5}, {'sodA': A(600, 0), 'sodN': A(630, 0), 'sodPc': A(237, 0), 'sodPal': A(2, 0), 'sodCost': A(315, 0.01)}),   # 630 / 2.667 = 236.25 -> 237; 630 / 450 = 1.4 -> 2
    ('sod-calculator.html', {'sodU': 'ft', 'sodL': 30, 'sodW': 20, 'sodP': 'roll10', 'sodWs': 5, 'sodPl': 450, 'sodPr': 0}, {'sodPc': A(63, 0)}),   # 2 x 5 ft rolls
    ('sod-calculator.html', {'sodU': 'm', 'sodL': 10, 'sodW': 6, 'sodP': 'roll1m', 'sodWs': 5, 'sodPl': 50, 'sodPr': 0}, {'sodA': A(60, 0.001), 'sodN': A(63, 0.001), 'sodPc': A(63, 0), 'sodPal': A(2, 0)}),   # metric 1 m2 rolls
    ('sod-calculator.html', {'sodU': 'm', 'sodL': 100, 'sodW': 1, 'sodP': 'slab', 'sodWs': 5, 'sodPl': 50, 'sodPr': 0}, {'sodPc': A(424, 0), 'sodPal': A(3, 0)}),   # 105 m2 / 0.2477 = 423.8 -> 424; 2.1 -> 3
    ('siding-calculator.html', {'sdgU': 'ft', 'sdgL': 40, 'sdgW': 30, 'sdgH': 9, 'sdgG': '2', 'sdgGr': 6, 'sdgO': 150, 'sdgWs': 10, 'sdgPr': 120}, {'sdgWa': A(1260, 0), 'sdgGa': A(180, 0), 'sdgNet': A(1290, 0), 'sdgOrd': A(1419, 0), 'sdgSq': A(15, 0), 'sdgCost': A(1702.8, 0.01)}),   # 14.19 squares x 120
    ('siding-calculator.html', {'sdgU': 'ft', 'sdgL': 40, 'sdgW': 30, 'sdgH': 9, 'sdgG': '1', 'sdgGr': 6, 'sdgO': 150, 'sdgWs': 10, 'sdgPr': 0}, {'sdgGa': A(90, 0), 'sdgOrd': A(1320, 0), 'sdgSq': A(14, 0)}),   # one gable: 13.2 -> 14
    ('siding-calculator.html', {'sdgU': 'ft', 'sdgL': 50, 'sdgW': 25, 'sdgH': 8, 'sdgG': '0', 'sdgGr': 0, 'sdgO': 100, 'sdgWs': 0, 'sdgPr': 0}, {'sdgNet': A(1100, 0), 'sdgSq': A(11, 0)}),   # exactly 11.00 squares stays 11
    ('siding-calculator.html', {'sdgU': 'm', 'sdgL': 12, 'sdgW': 9, 'sdgH': 2.8, 'sdgG': '2', 'sdgGr': 2, 'sdgO': 15, 'sdgWs': 10, 'sdgPr': 20}, {'sdgWa': A(117.6, 0.001), 'sdgGa': A(18, 0.001), 'sdgNet': A(120.6, 0.001), 'sdgOrd': A(132.66, 0.001), 'sdgSq': A(15, 0), 'sdgCost': A(2653.2, 0.01)}),   # metric: 14.28 squares
    ('grout-calculator.html', {'grtU': 'mm', 'grtA': 300, 'grtB': 300, 'grtC': 8, 'grtD': 3, 'grtS': 12, 'grtK': 1.6, 'grtWs': 10, 'grtBag': 5, 'grtPr': 0}, {'grtQ': A(0.256, 0.0005), 'grtNet': A(3.07, 0.005), 'grtTot': A(3.38, 0.005), 'grtBags': A(1, 0), 'grtCov': A(19.53, 0.005)}),   # Mapei formula (A+B)/(AxB) x C x D x 1.6
    ('grout-calculator.html', {'grtU': 'mm', 'grtA': 300, 'grtB': 300, 'grtC': 10, 'grtD': 3, 'grtS': 1, 'grtK': 1.6, 'grtWs': 0, 'grtBag': 5, 'grtPr': 0}, {'grtQ': A(0.32, 0.0005)}),   # Mapei TDS table 300x300x10 @3 mm = 0.3
    ('grout-calculator.html', {'grtU': 'mm', 'grtA': 600, 'grtB': 600, 'grtC': 10, 'grtD': 3, 'grtS': 40, 'grtK': 1.6, 'grtWs': 10, 'grtBag': 5, 'grtPr': 12}, {'grtQ': A(0.16, 0.0005), 'grtTot': A(7.04, 0.005), 'grtBags': A(2, 0), 'grtCost': A(24, 0.01)}),   # 7.04 kg -> 2 bags x 12
    ('grout-calculator.html', {'grtU': 'in', 'grtA': 12, 'grtB': 12, 'grtC': 0.375, 'grtD': 0.125, 'grtS': 100, 'grtK': 1.6, 'grtWs': 10, 'grtBag': 10, 'grtPr': 0}, {'grtQ': A(6.50, 0.005), 'grtNet': A(6.50, 0.005), 'grtTot': A(7.15, 0.005), 'grtBags': A(1, 0), 'grtCov': A(153.8, 0.05)}),   # US 12x12x3/8 in, 1/8 in joint, 100 ft2
    ('attic-insulation-calculator.html', {'insU': 'ft', 'insZ': '4ab', 'insE': 'none', 'insRc': 6, 'insM': 'cel', 'insA': 1000, 'insBc': 0}, {'insR': A(60, 0), 'insD': A(15.8, 0.05), 'insI': A(19.7, 0.05), 'insFl': A(19, 0)}),   # ENERGY STAR zone 4A uninsulated attic R60; PNNL cellulose 3.8/in, 20 % settling
    ('attic-insulation-calculator.html', {'insU': 'ft', 'insZ': '4ab', 'insE': 'none', 'insRc': 6, 'insM': 'fg', 'insA': 1000, 'insBc': 40}, {'insR': A(60, 0), 'insD': A(22.2, 0.05), 'insI': A(23.1, 0.05), 'insBags': A(25, 0)}),   # fiberglass 2.7/in, 4 % settling; 1000/40 bags
    ('attic-insulation-calculator.html', {'insU': 'm', 'insZ': '2', 'insE': 'some', 'insRc': 6, 'insM': 'rw', 'insA': 100, 'insBc': 0}, {'insR': A(38, 0), 'insD': A(29, 0), 'insI': A(30, 0), 'insFl': A(13, 0)}),   # zone 2 with 3-4 in: R38; rock wool 3.3/in -> 29 cm (PNNL R-38: 29-33 cm)
    ('attic-insulation-calculator.html', {'insU': 'm', 'insZ': 'c', 'insE': 'none', 'insRc': 6, 'insM': 'cel', 'insA': 80, 'insBc': 10}, {'insR': A(34.1, 0.05), 'insD': A(23, 0), 'insI': A(28, 0), 'insBags': A(8, 0)}),   # custom RSI 6 = R 34.07
    ('attic-insulation-calculator.html', {'insU': 'ft', 'insZ': '78', 'insE': 'some', 'insRc': 6, 'insM': 'cel', 'insA': 1500, 'insBc': 45}, {'insR': A(49, 0), 'insD': A(12.9, 0.05), 'insI': A(16.1, 0.05), 'insBags': A(34, 0), 'insFl': A(38, 0)}),   # zone 7-8 with 3-4 in: R49; floor R38
    ('attic-insulation-calculator.html', {'insU': 'ft', 'insZ': '4ab', 'insE': 'meas', 'insXt': 'lfg', 'insXd': 4, 'insM': 'cel', 'insA': 1000, 'insBc': 0, 'insPr': 0}, {'insEx': A(10, 0), 'insR': A(50, 0), 'insD': A(13.2, 0.05), 'insI': A(16.4, 0.05)}),   # ENERGY STAR DIY checks: 4 in loose fiberglass x 2.5 = R10; add 60 - 10
    ('attic-insulation-calculator.html', {'insU': 'm', 'insZ': '78', 'insE': 'rv', 'insXr': 2, 'insM': 'fg', 'insA': 100, 'insBc': 0, 'insPr': 0}, {'insEx': A(11.4, 0.05), 'insR': A(48.6, 0.05), 'insD': A(46, 0), 'insI': A(48, 0)}),   # label RSI 2 = R11.36; add 60 - 11.36
    ('attic-insulation-calculator.html', {'insU': 'ft', 'insZ': '4ab', 'insE': 'none', 'insM': 'fg', 'insA': 1000, 'insBc': 40, 'insPr': 35.5}, {'insBags': A(25, 0), 'insCost': A(887.5, 0.005)}),   # 25 bags x 35.50
    ('saudi-electricity-bill-calculator.html', {'sebC': 'res', 'sebK': 1000, 'sebB': '1', 'sebD': 30, 'sebM': 0}, {'sebE': A(210, 0.005), 'sebF': A(70, 0.005), 'sebV': A(42, 0.005), 'sebT': A(322, 0.005), 'sebPk': A(32.2, 0.05), 'sebO': A(207, 0.005)}),   # Saudi Energy 2027: 1000 x 0.21 + 70 fixed, +15 % VAT = 322; current 18 halalas x 1.15 = 207
    ('saudi-electricity-bill-calculator.html', {'sebC': 'res', 'sebK': 7000, 'sebB': '2', 'sebD': 30, 'sebM': 0}, {'sebE': A(1590, 0.005), 'sebF': A(80, 0.005), 'sebV': A(250.5, 0.005), 'sebT': A(1920.5, 0.005)}),   # 6000 x 0.21 + 1000 x 0.33; 100-<200 A band 80
    ('saudi-electricity-bill-calculator.html', {'sebC': 'com', 'sebK': 8000, 'sebB': '1', 'sebD': 15, 'sebM': 0}, {'sebE': A(2200, 0.005), 'sebF': A(175, 0.005), 'sebV': A(356.25, 0.005), 'sebT': A(2731.25, 0.005)}),   # commercial 25/35; fixed 350 x 15 / 30 (guide p.8 pro-rata)
    ('saudi-electricity-bill-calculator.html', {'sebC': 'ind', 'sebK': 10000, 'sebB': '3', 'sebD': 30, 'sebM': 0}, {'sebE': A(2300, 0.005), 'sebF': A(700, 0.005), 'sebT': A(3450, 0.005)}),   # industrial single rate 23
    ('saudi-electricity-bill-calculator.html', {'sebC': 'cha', 'sebK': 6500, 'sebB': '4', 'sebD': 31, 'sebM': 0}, {'sebE': A(1125, 0.005), 'sebF': A(206.67, 0.005), 'sebT': A(1531.42, 0.005)}),   # charitable 17/21; 200 x 31 / 30
    ('saudi-electricity-bill-calculator.html', {'sebC': 'res', 'sebK': 1000, 'sebB': '1', 'sebD': 30, 'sebM': 10}, {'sebO': A(218.5, 0.005), 'sebT': A(322, 0.005)}),   # current bill (180 + meter 10) x 1.15
    ('sip-calculator.html', {'sipP': 5000, 'sipR': 12, 'sipY': 10, 'sipS': 0, 'sipL': 0, 'sipN': 0}, {'sipI': A(600000, 0.5), 'sipV': A(1161695, 0.5), 'sipG': A(561695, 0.5), 'sipX': A(1.94, 0.005)}),   # AMFI SIP formula: 5000 x [(1.01)^120 - 1]/0.01 x 1.01 = 11,61,695
    ('sip-calculator.html', {'sipP': 5000, 'sipR': 12, 'sipY': 10, 'sipS': 10, 'sipL': 0, 'sipN': 0}, {'sipI': A(956245, 0.5), 'sipV': A(1687163, 0.5), 'sipF': A(1161695, 0.5), 'sipD': A(525468, 0.5)}),   # AMFI step-up example: invested 9,56,245, total 16,87,163
    ('sip-calculator.html', {'sipP': 0, 'sipR': 10, 'sipY': 5, 'sipS': 0, 'sipL': 100000, 'sipN': 0}, {'sipI': A(100000, 0.5), 'sipV': A(161051, 0.5)}),   # AMFI lumpsum PV(1+r)^n
    ('sip-calculator.html', {'sipP': 5000, 'sipR': 12, 'sipY': 10, 'sipS': 0, 'sipL': 0, 'sipN': 6}, {'sipReal': A(648685, 0.5)}),   # 11,61,695 / 1.06^10
    ('sip-calculator.html', {'sipP': 5000, 'sipR': 12, 'sipY': 10, 'sipS': 10, 'sipL': 50000, 'sipN': 0}, {'sipI': A(1006245, 0.5), 'sipV': A(1842456, 0.5)}),   # step-up + lumpsum 50000 x 1.12^10
    ('sip-calculator.html', {'sipP': 1000, 'sipR': 0, 'sipY': 2, 'sipS': 0, 'sipL': 0, 'sipN': 0}, {'sipV': A(24000, 0.5), 'sipG': A(0, 0.5)}),   # zero return
    ('gst-calculator.html', {'gstA': 1000, 'gstM': 'add', 'gstR': '18', 'gstT': 'intra'}, {'gstN': A(1000, 0.005), 'gstG': A(180, 0.005), 'gstCg': A(90, 0.005), 'gstSg': A(90, 0.005), 'gstTot': A(1180, 0.005)}),   # CBIC 9/2025-CTR: 9% CGST + 9% SGST
    ('gst-calculator.html', {'gstA': 1180, 'gstM': 'rem', 'gstR': '18', 'gstT': 'intra'}, {'gstN': A(1000, 0.005), 'gstG': A(180, 0.005)}),   # 1180 / 1.18
    ('gst-calculator.html', {'gstA': 1000, 'gstM': 'add', 'gstR': '18', 'gstT': 'inter'}, {'gstIg': A(180, 0.005), 'gstTot': A(1180, 0.005)}),   # IGST = CGST + SGST
    ('gst-calculator.html', {'gstA': 1000, 'gstM': 'add', 'gstR': '3', 'gstT': 'intra'}, {'gstG': A(30, 0.005), 'gstCg': A(15, 0.005)}),   # Schedule IV 1.5% + 1.5%
    ('gst-calculator.html', {'gstA': 1050, 'gstM': 'rem', 'gstR': '5', 'gstT': 'intra'}, {'gstN': A(1000, 0.005), 'gstSg': A(25, 0.005)}),   # 2.5% + 2.5%
    ('gst-calculator.html', {'gstA': 1000, 'gstM': 'add', 'gstR': 'c', 'gstC': 12, 'gstT': 'intra'}, {'gstG': A(120, 0.005), 'gstTot': A(1120, 0.005)}),   # custom rate
    ('emi-calculator.html', {'emiP': 2500000, 'emiR': 8.5, 'emiY': 20, 'emiMo': 0, 'emiX': 0, 'emiF': 'y', 'emiS': 12, 'emiO': 't'}, {'emiE': A(21696, 0.5), 'emiI': A(2706939, 1), 'emiT': A(5206939, 1)}),   # EMI = P r (1+r)^n / ((1+r)^n - 1)
    ('emi-calculator.html', {'emiP': 1000000, 'emiR': 10, 'emiY': 10, 'emiMo': 0, 'emiX': 0, 'emiF': 'y', 'emiS': 12, 'emiO': 't'}, {'emiE': A(13215, 0.5), 'emiI': A(585809, 1)}),
    ('emi-calculator.html', {'emiP': 2500000, 'emiR': 8.5, 'emiY': 20, 'emiMo': 0, 'emiX': 100000, 'emiF': 'y', 'emiS': 12, 'emiO': 't'}, {'emiIP': A(1356661, 1), 'emiSv': A(1350279, 1), 'emiN': A(11, 0.001)}),   # yearly part payment, reduce tenure -> 132 months
    ('emi-calculator.html', {'emiP': 2500000, 'emiR': 8.5, 'emiY': 20, 'emiMo': 0, 'emiX': 100000, 'emiF': 'y', 'emiS': 12, 'emiO': 'e'}, {'emiE2': A(20810, 0.5)}),   # reduce EMI after first part payment
    ('emi-calculator.html', {'emiP': 120000, 'emiR': 0, 'emiY': 1, 'emiMo': 0, 'emiX': 0, 'emiF': 'y', 'emiS': 12, 'emiO': 't'}, {'emiE': A(10000, 0.5), 'emiI': A(0, 0.5)}),   # zero rate
    ('emi-calculator.html', {'emiP': 500000, 'emiR': 12, 'emiY': 5, 'emiMo': 0, 'emiX': 5000, 'emiF': 'm', 'emiS': 1, 'emiO': 't'}, {'emiIP': A(101548, 1)}),   # monthly part payment
    ('income-tax-calculator-india.html', {'itxG': 1500000, 'itxS': 'sal', 'itxD': 150000, 'itxA': 'u60', 'itxR': 'res'}, {'itxNX': A(97500, 1), 'itxOX': A(210600, 1), 'itxMo': A(8125, 1)}),   # FY 2026-27 new slabs + 4% cess; old 50k std + deductions
    ('income-tax-calculator-india.html', {'itxG': 1275000, 'itxS': 'sal', 'itxD': 0, 'itxA': 'u60', 'itxR': 'res'}, {'itxNX': A(0, 0.5)}),   # rebate up to 12L taxable
    ('income-tax-calculator-india.html', {'itxG': 1300000, 'itxS': 'sal', 'itxD': 0, 'itxA': 'u60', 'itxR': 'res'}, {'itxNX': A(26000, 1)}),   # marginal relief above 12L
    ('income-tax-calculator-india.html', {'itxG': 1275000, 'itxS': 'sal', 'itxD': 0, 'itxA': 'u60', 'itxR': 'nr'}, {'itxNX': A(62400, 1)}),   # NRI: no rebate
    ('income-tax-calculator-india.html', {'itxG': 800000, 'itxS': 'oth', 'itxD': 0, 'itxA': '80', 'itxR': 'res'}, {'itxNX': A(0, 0.5), 'itxOX': A(62400, 1)}),   # super senior 5L exemption old regime
    ('income-tax-calculator-india.html', {'itxG': 6000000, 'itxS': 'oth', 'itxD': 0, 'itxA': 'u60', 'itxR': 'res'}, {'itxNX': A(1578720, 1), 'itxOX': A(1844700, 1)}),   # 10% surcharge
    ('income-tax-calculator-india.html', {'itxG': 5100000, 'itxS': 'oth', 'itxD': 0, 'itxA': 'u60', 'itxR': 'res'}, {'itxNX': A(1227200, 1), 'itxOX': A(1469000, 1)}),   # surcharge marginal relief
    ('jordan-income-tax-calculator.html', {'jotG': 12000, 'jotP': 'y', 'jotD': 'n', 'jotE': 0}, {'jotT': A(3000, 0.5), 'jotTot': A(150, 0.5)}),   # Jordan ITL 34/2014 as amended 38/2018 art. 9 + 11(A)
    ('jordan-income-tax-calculator.html', {'jotG': 1000, 'jotP': 'm', 'jotD': 'n', 'jotE': 0}, {'jotTot': A(150, 0.5), 'jotM': A(12.5, 0.01)}),   # monthly input
    ('jordan-income-tax-calculator.html', {'jotG': 30000, 'jotP': 'y', 'jotD': 'y', 'jotE': 0}, {'jotT': A(12000, 0.5), 'jotTot': A(1050, 0.5)}),   # family exemption 18,000
    ('jordan-income-tax-calculator.html', {'jotG': 17000, 'jotP': 'y', 'jotD': 'y', 'jotE': 0}, {'jotTot': A(0, 0.5)}),
    ('jordan-income-tax-calculator.html', {'jotG': 40000, 'jotP': 'y', 'jotD': 'y', 'jotE': 9999}, {'jotT': A(17000, 0.5), 'jotTot': A(1900, 0.5)}),   # bills capped 5,000, total cap 23,000
    ('jordan-income-tax-calculator.html', {'jotG': 300000, 'jotP': 'y', 'jotD': 'n', 'jotE': 0}, {'jotX': A(70250, 0.5), 'jotNC': A(910, 0.5), 'jotTot': A(71160, 0.5)}),   # national contribution 1% > 200,000
    ('jordan-income-tax-calculator.html', {'jotG': 1500000, 'jotP': 'y', 'jotD': 'n', 'jotE': 0}, {'jotX': A(394800, 0.5), 'jotNC': A(12910, 0.5)}),   # 30% above 1,000,000
    ('morocco-income-tax-calculator.html', {'mirG': 10000, 'mirP': 'm', 'mirK': 0}, {'mirFp': A(2916.67, 0.01), 'mirSni': A(6588.53, 0.01), 'mirIr': A(158.85, 0.01), 'mirNet': A(9346.35, 0.01)}),   # LF 2027 (60-26): barème 0% to 60,000 / 10% (6,000), FP 45% cap 35,000, CNSS 4.48% cap 6,000, AMO 2.26%
    ('morocco-income-tax-calculator.html', {'mirG': 10000, 'mirP': 'm', 'mirK': 2}, {'mirIr': A(42.19, 0.01)}),   # LF 2027 family reduction 700/yr per person
    ('morocco-income-tax-calculator.html', {'mirG': 6000, 'mirP': 'm', 'mirK': 0}, {'mirFp': A(2700, 0.01), 'mirIr': A(0, 0.005), 'mirNet': A(5595.6, 0.01)}),   # 45% professional expenses below the cap
    ('morocco-income-tax-calculator.html', {'mirG': 8000, 'mirP': 'm', 'mirK': 0}, {'mirSni': A(4633.73, 0.01), 'mirIr': A(0, 0.005), 'mirNet': A(7550.4, 0.01)}),   # under 5,000/month net taxable -> no IR in 2027
    ('morocco-income-tax-calculator.html', {'mirG': 3500, 'mirP': 'm', 'mirK': 0}, {'mirIr': A(0, 0.005), 'mirNet': A(3264.1, 0.01)}),
    ('morocco-income-tax-calculator.html', {'mirG': 15000, 'mirP': 'm', 'mirK': 3}, {'mirIr': A(1393.35, 0.01), 'mirNet': A(12998.85, 0.01)}),   # 34% band (28,000), 3 dependants
    ('morocco-income-tax-calculator.html', {'mirG': 40000, 'mirP': 'm', 'mirK': 7}, {'mirFp': A(2916.67, 0.01), 'mirIr': A(10153.56, 0.01)}),   # 37% band (33,400), family cap 4,200
    ('morocco-income-tax-calculator.html', {'mirG': 120000, 'mirP': 'y', 'mirK': 0}, {'mirIr': A(1906.24, 0.01)}),   # yearly input
    ('gratuity-calculator-india.html', {'gtyB': 50000, 'gtyX': 0, 'gtyY': 10, 'gtyM': 0, 'gtyT': 'reg'}, {'gtyG': A(288462, 0.5)}),   # Code on Social Security 2020 s.53 Expl.3: wages / 26 x 15 x years
    ('gratuity-calculator-india.html', {'gtyB': 50000, 'gtyX': 0, 'gtyY': 5, 'gtyM': 7, 'gtyT': 'reg'}, {'gtyYc': A(6, 0), 'gtyG': A(173077, 0.5)}),   # part over six months = full year
    ('gratuity-calculator-india.html', {'gtyB': 50000, 'gtyX': 0, 'gtyY': 5, 'gtyM': 6, 'gtyT': 'reg'}, {'gtyYc': A(5, 0), 'gtyG': A(144231, 0.5)}),
    ('gratuity-calculator-india.html', {'gtyB': 30000, 'gtyX': 0, 'gtyY': 4, 'gtyM': 11, 'gtyT': 'reg'}, {'gtyG': A(0, 0)}),   # 5 years needed
    ('gratuity-calculator-india.html', {'gtyB': 30000, 'gtyX': 0, 'gtyY': 4, 'gtyM': 11, 'gtyT': 'dth'}, {'gtyG': A(86538, 0.5)}),   # death/disablement: no minimum
    ('gratuity-calculator-india.html', {'gtyB': 20000, 'gtyX': 0, 'gtyY': 1, 'gtyM': 7, 'gtyT': 'fte'}, {'gtyG': A(23077, 0.5)}),   # fixed-term after 1 year (FAQ 25.10.2026)
    ('gratuity-calculator-india.html', {'gtyB': 30000, 'gtyX': 50000, 'gtyY': 10, 'gtyM': 0, 'gtyT': 'reg'}, {'gtyW': A(40000, 0), 'gtyG': A(230769, 0.5)}),   # s.2(88) 50% add-back
    ('gratuity-calculator-india.html', {'gtyB': 200000, 'gtyX': 0, 'gtyY': 30, 'gtyM': 0, 'gtyT': 'reg'}, {'gtyG': A(2000000, 0)}),   # Rs 20 lakh ceiling
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 5, 'fdcM': 0, 'fdcD': 0, 'fdcC': 'q'}, {'fdcA': A(141478, 0.5), 'fdcI': A(41478, 0.5)}),   # quarterly compounding (SBI reinvestment plan)
    ('fd-calculator.html', {'fdcP': 10000, 'fdcR': 7.5, 'fdcY': 1, 'fdcM': 0, 'fdcD': 0, 'fdcC': 'q'}, {'fdcI': A(771, 0.5)}),   # India Post TD: Rs 771 a year per Rs 10,000 at 7.5%
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 1, 'fdcM': 6, 'fdcD': 0, 'fdcC': 'q'}, {'fdcA': A(110970, 0.5)}),
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 0, 'fdcM': 0, 'fdcD': 45, 'fdcC': 'q'}, {'fdcI': A(863, 0.5)}),   # part period simple
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 1, 'fdcM': 0, 'fdcD': 0, 'fdcC': 'pm'}, {'fdcQ': A(583.33, 0.005), 'fdcA': A(100000, 0)}),   # monthly payout before discount
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 2, 'fdcM': 0, 'fdcD': 0, 'fdcC': 'm'}, {'fdcA': A(114981, 0.5)}),
    ('fd-calculator.html', {'fdcP': 100000, 'fdcR': 7, 'fdcY': 1, 'fdcM': 0, 'fdcD': 0, 'fdcC': 's'}, {'fdcI': A(7000, 0)}),
    ('rd-calculator.html', {'rdcP': 100, 'rdcR': 6.7, 'rdcY': 5, 'rdcM': 0, 'rdcC': 'q'}, {'rdcA': A(7137, 0.5), 'rdcD': A(6000, 0)}),   # India Post RD 6.7% quarterly compounded
    ('rd-calculator.html', {'rdcP': 5000, 'rdcR': 6.7, 'rdcY': 5, 'rdcM': 0, 'rdcC': 'q'}, {'rdcA': A(356836, 0.5), 'rdcI': A(56836, 0.5)}),
    ('rd-calculator.html', {'rdcP': 10000, 'rdcR': 7, 'rdcY': 1, 'rdcM': 0, 'rdcC': 'm'}, {'rdcA': A(124649, 0.5)}),
    ('rd-calculator.html', {'rdcP': 10000, 'rdcR': 7, 'rdcY': 1, 'rdcM': 0, 'rdcC': 'y'}, {'rdcA': A(124550, 0.5)}),
    ('ppf-calculator.html', {'ppfA': 150000, 'ppfF': 'y', 'ppfR': 7.1, 'ppfN': 15}, {'ppfM': A(4068209, 0.5), 'ppfD': A(2250000, 0)}),   # PPF Scheme 2019 para 7: monthly interest on lowest balance after the 5th, credited yearly
    ('ppf-calculator.html', {'ppfA': 12500, 'ppfF': 'm', 'ppfR': 7.1, 'ppfN': 15}, {'ppfM': A(3944599, 0.5)}),
    ('ppf-calculator.html', {'ppfA': 1000, 'ppfF': 'm', 'ppfR': 7.1, 'ppfN': 15}, {'ppfM': A(315568, 0.5), 'ppfI': A(135568, 0.5)}),
    ('ppf-calculator.html', {'ppfA': 150000, 'ppfF': 'y', 'ppfR': 7.1, 'ppfN': 20}, {'ppfM': A(6658288, 0.5)}),   # one 5-year extension with deposits
    ('sukanya-samriddhi-yojana-calculator.html', {'ssyA': 150000, 'ssyF': 'y', 'ssyR': 8.2, 'ssyG': 5}, {'ssyM': A(7182127, 0.5), 'ssyD': A(2250000, 0), 'ssyAge': A(26, 0)}),   # SSA Scheme 2019: 15 years of deposits, maturity at 21 years, yearly interest rounded to the rupee
    ('sukanya-samriddhi-yojana-calculator.html', {'ssyA': 1000, 'ssyF': 'm', 'ssyR': 8.2, 'ssyG': 0}, {'ssyM': A(554613, 0.5)}),
    ('sukanya-samriddhi-yojana-calculator.html', {'ssyA': 250, 'ssyF': 'y', 'ssyR': 8.2, 'ssyG': 0}, {'ssyM': A(11974, 0.5)}),
    ('hra-calculator.html', {'hraB': 60000, 'hraD': 0, 'hraH': 30000, 'hraR': 40000, 'hraC': 'blr', 'hraN': 12}, {'hraE': A(360000, 0), 'hraT': A(0, 0), 'hraXb': A(408000, 0)}),   # Income-tax Rules 2026 r.279: Bengaluru 50% from 1 April 2026
    ('hra-calculator.html', {'hraB': 60000, 'hraD': 0, 'hraH': 30000, 'hraR': 40000, 'hraC': 'oth', 'hraN': 12}, {'hraE': A(288000, 0), 'hraT': A(72000, 0)}),   # 40% elsewhere
    ('hra-calculator.html', {'hraB': 50000, 'hraD': 0, 'hraH': 20000, 'hraR': 4000, 'hraC': 'del', 'hraN': 12}, {'hraE': A(0, 0), 'hraT': A(240000, 0)}),   # rent below 10% of salary: nothing exempt
    ('hra-calculator.html', {'hraB': 40000, 'hraD': 5000, 'hraH': 16000, 'hraR': 20000, 'hraC': 'mum', 'hraN': 7}, {'hraE': A(108500, 0), 'hraEm': A(15500, 0)}),   # DA counts as salary; 7 months of rent
    ('ctc-to-in-hand-salary-calculator.html', {'ctcC': 1200000, 'ctcV': 0, 'ctcB': 50, 'ctcP': 'cap', 'ctcG': 'y', 'ctcT': 2400, 'ctcI': 0, 'ctcO': 0}, {'ctcMN': A(91396, 0), 'ctcMO': A(80431, 0), 'ctcTN': A(0, 0), 'ctcTO': A(131587, 0), 'ctcGS': A(1135154, 0)}),   # 12 LPA, PF capped at the Rs 25,000 EPF ceiling (17 Sep 2026)
    ('ctc-to-in-hand-salary-calculator.html', {'ctcC': 1200000, 'ctcV': 0, 'ctcB': 50, 'ctcP': 'full', 'ctcG': 'y', 'ctcT': 2400, 'ctcI': 0, 'ctcO': 0}, {'ctcMN': A(85396, 0), 'ctcPF': A(72000, 0)}),   # PF on full basic
    ('ctc-to-in-hand-salary-calculator.html', {'ctcC': 2500000, 'ctcV': 0, 'ctcB': 50, 'ctcP': 'cap', 'ctcG': 'y', 'ctcT': 2400, 'ctcI': 0, 'ctcO': 0}, {'ctcMN': A(172666, 0), 'ctcTN': A(293515, 0)}),   # 25 LPA, new-regime slabs s.202(1)
    ('ctc-to-in-hand-salary-calculator.html', {'ctcC': 1500000, 'ctcV': 100000, 'ctcB': 50, 'ctcP': 'cap', 'ctcG': 'y', 'ctcT': 2400, 'ctcI': 0, 'ctcO': 0}, {'ctcMN': A(102866, 0), 'ctcYN': A(1305312, 0), 'ctcTN': A(86634, 0)}),   # variable pay: monthly from fixed part only
    ('ctc-to-in-hand-salary-calculator.html', {'ctcC': 1200000, 'ctcV': 0, 'ctcB': 50, 'ctcP': 'cap', 'ctcG': 'y', 'ctcT': 2400, 'ctcI': 100000, 'ctcO': 200000}, {'ctcTO': A(64325, 0), 'ctcMO': A(86036, 0), 'ctcMN': A(91396, 0)}),   # old-regime deductions do not touch the new regime
    ('epf-calculator.html', {'epfB': 30000, 'epfA': 30, 'epfR': 58, 'epfX': 0, 'epfI': 5, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'full', 'epfS': 'y'}, {'epfC': A(11998636, 1), 'epfOwn': A(2522964, 0), 'epfEr': A(1823076, 0), 'epfInt': A(7652596, 1), 'epfEPS': A(699888, 0), 'epfMe': A(3600, 0), 'epfMr': A(1517, 0), 'epfMs': A(2083, 0)}),   # EPS 8.33% of up to Rs 25,000 = 2,083 (PIB 23 Sep 2026)
    ('epf-calculator.html', {'epfB': 30000, 'epfA': 30, 'epfR': 58, 'epfX': 0, 'epfI': 5, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'cap', 'epfS': 'y'}, {'epfC': A(4850994, 1), 'epfMe': A(3000, 0), 'epfMr': A(917, 0)}),   # PF capped at the Rs 25,000 ceiling
    ('epf-calculator.html', {'epfB': 30000, 'epfA': 30, 'epfR': 58, 'epfX': 500000, 'epfI': 5, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'full', 'epfS': 'y'}, {'epfC': A(16600687, 1)}),   # existing balance
    ('epf-calculator.html', {'epfB': 30000, 'epfA': 30, 'epfR': 58, 'epfX': 0, 'epfI': 5, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'full', 'epfS': 'n'}, {'epfC': A(14578320, 1), 'epfMr': A(3600, 0), 'epfMs': A(0, 0)}),   # not an EPS member
    ('epf-calculator.html', {'epfB': 15000, 'epfA': 30, 'epfR': 58, 'epfX': 0, 'epfI': 0, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'cap', 'epfS': 'y'}, {'epfC': A(2910349, 1), 'epfMe': A(1800, 0), 'epfMr': A(550, 0), 'epfMs': A(1250, 0)}),   # 15,000 wages: 1,800 / 550 / 1,250
    ('epf-calculator.html', {'epfB': 50000, 'epfA': 30, 'epfR': 58, 'epfX': 0, 'epfI': 5, 'epfRt': 8.25, 'epfV': 10, 'epfP': 'full', 'epfS': 'y'}, {'epfC': A(31841819, 1), 'epfMe': A(11000, 0)}),   # VPF 10%
    ('epf-calculator.html', {'epfB': 10000, 'epfA': 30, 'epfR': 31, 'epfX': 0, 'epfI': 0, 'epfRt': 8.25, 'epfV': 0, 'epfP': 'full', 'epfS': 'n'}, {'epfC': A(29889, 0), 'epfInt': A(1089, 0)}),   # year 1: opening balance x 8.25%/12, no interest in month 1
    ('nps-calculator.html', {'npsB': 50000, 'npsE': 10, 'npsG': 14, 'npsO': 0, 'npsA': 30, 'npsR': 60, 'npsX': 0, 'npsI': 5, 'npsRt': 10, 'npsS': 'g', 'npsL': 60, 'npsAn': 6}, {'npsC': A(43116252, 1), 'npsP': A(86233, 0), 'npsM1': A(12000, 0), 'npsInv': A(9567194, 1), 'npsLS': A(25869751, 1), 'npsAP': A(17246501, 1)}),   # defaults: central govt 10% + 14% of basic + DA (PFRDA), 60% lump sum
    ('nps-calculator.html', {'npsB': 0, 'npsE': 0, 'npsG': 0, 'npsO': 5000, 'npsA': 30, 'npsR': 60, 'npsX': 0, 'npsI': 5, 'npsRt': 10, 'npsS': 'n', 'npsL': 80, 'npsAn': 6}, {'npsC': A(17965105, 1), 'npsP': A(17965, 0), 'npsM1': A(5000, 0)}),   # private: own Rs 5,000 a month, 80% lump sum (PFRDA 19 Dec 2025)
    ('nps-calculator.html', {'npsB': 50000, 'npsE': 10, 'npsG': 14, 'npsO': 0, 'npsA': 30, 'npsR': 60, 'npsX': 500000, 'npsI': 5, 'npsRt': 10, 'npsS': 'g', 'npsL': 60, 'npsAn': 6}, {'npsC': A(53034952, 1), 'npsP': A(106070, 0), 'npsM1': A(12000, 0)}),   # existing corpus
    ('nps-calculator.html', {'npsB': 50000, 'npsE': 10, 'npsG': 14, 'npsO': 0, 'npsA': 30, 'npsR': 60, 'npsX': 0, 'npsI': 0, 'npsRt': 10, 'npsS': 'g', 'npsL': 60, 'npsAn': 6}, {'npsC': A(27351904, 1), 'npsP': A(54704, 0), 'npsM1': A(12000, 0)}),   # no yearly increase
    ('nps-calculator.html', {'npsB': 50000, 'npsE': 10, 'npsG': 10, 'npsO': 0, 'npsA': 30, 'npsR': 60, 'npsX': 0, 'npsI': 5, 'npsRt': 10, 'npsS': 'n', 'npsL': 80, 'npsAn': 6}, {'npsC': A(35930210, 1), 'npsP': A(35930, 0), 'npsM1': A(10000, 0)}),   # corporate 10% + 10%, 80/20
    ('nps-calculator.html', {'npsB': 0, 'npsE': 0, 'npsG': 0, 'npsO': 1000, 'npsA': 50, 'npsR': 60, 'npsX': 0, 'npsI': 0, 'npsRt': 10, 'npsS': 'g', 'npsL': 60, 'npsAn': 6}, {'npsC': A(206552, 1), 'npsP': A(413, 0), 'npsM1': A(1000, 0)}),   # small corpus (<= Rs 8 lakh)
    ('atal-pension-yojana-calculator.html', {'atlA': 30, 'atlS': '5', 'atlF': 'm'}, {'atlC': A(577, 0), 'atlN': A(360, 0), 'atlT': A(207720, 0), 'atlP': A(5000, 0), 'atlR': A(850000, 0), 'atlM': A(577, 0)}),   # default: 30, Rs 5,000, monthly 577 (APY Annex-1)
    ('atal-pension-yojana-calculator.html', {'atlA': 18, 'atlS': '1', 'atlF': 'm'}, {'atlC': A(42, 0), 'atlN': A(504, 0), 'atlT': A(21168, 0), 'atlP': A(1000, 0), 'atlR': A(170000, 0), 'atlM': A(42, 0)}),   # 18, Rs 1,000: 42 a month
    ('atal-pension-yojana-calculator.html', {'atlA': 40, 'atlS': '5', 'atlF': 'q'}, {'atlC': A(4333, 0), 'atlN': A(80, 0), 'atlT': A(346640, 0), 'atlP': A(5000, 0), 'atlR': A(850000, 0), 'atlM': A(1454, 0)}),   # 40, Rs 5,000 quarterly 4,333
    ('atal-pension-yojana-calculator.html', {'atlA': 40, 'atlS': '5', 'atlF': 'h'}, {'atlC': A(8581, 0), 'atlN': A(40, 0), 'atlT': A(343240, 0), 'atlP': A(5000, 0), 'atlR': A(850000, 0), 'atlM': A(1454, 0)}),   # 40, Rs 5,000 half-yearly 8,581
    ('atal-pension-yojana-calculator.html', {'atlA': 32, 'atlS': '3', 'atlF': 'm'}, {'atlC': A(414, 0), 'atlN': A(336, 0), 'atlT': A(139104, 0), 'atlP': A(3000, 0), 'atlR': A(510000, 0), 'atlM': A(414, 0)}),   # 32, Rs 3,000: 414
    ('atal-pension-yojana-calculator.html', {'atlA': 25, 'atlS': '2', 'atlF': 'h'}, {'atlC': A(891, 0), 'atlN': A(70, 0), 'atlT': A(62370, 0), 'atlP': A(2000, 0), 'atlR': A(340000, 0), 'atlM': A(151, 0)}),   # 25, Rs 2,000 half-yearly 891
    ('post-office-mis-calculator.html', {'pomP': 500000, 'pomJ': 's', 'pomR': 7.4}, {'pomM': A(3083, 0), 'pomY': A(36996, 0), 'pomT': A(184980, 0), 'pomB': A(684980, 0)}),   # default: Rs 5 lakh MIS at 7.4% (India Post)
    ('post-office-mis-calculator.html', {'pomP': 900000, 'pomJ': 's', 'pomR': 7.4}, {'pomM': A(5550, 0), 'pomY': A(66600, 0), 'pomT': A(333000, 0), 'pomB': A(1233000, 0)}),   # single cap 9 lakh
    ('post-office-mis-calculator.html', {'pomP': 1500000, 'pomJ': 'j', 'pomR': 7.4}, {'pomM': A(9250, 0), 'pomY': A(111000, 0), 'pomT': A(555000, 0), 'pomB': A(2055000, 0)}),   # joint cap 15 lakh
    ('scss-calculator.html', {'scsP': 1000000, 'scsR': 8.2}, {'scsQ': A(20500, 0), 'scsM': A(6833, 0), 'scsY': A(82000, 0), 'scsT': A(410000, 0), 'scsB': A(1410000, 0)}),   # default: Rs 10 lakh SCSS at 8.2%
    ('scss-calculator.html', {'scsP': 3000000, 'scsR': 8.2}, {'scsQ': A(61500, 0), 'scsM': A(20500, 0), 'scsY': A(246000, 0), 'scsT': A(1230000, 0), 'scsB': A(4230000, 0)}),   # cap 30 lakh
    ('nsc-calculator.html', {'nscP': 100000, 'nscR': 7.7}, {'nscA': A(144903, 0), 'nscI': A(44903, 0), 'nscY1': A(7700, 0), 'nscY5': A(10360, 0)}),   # default: Rs 1 lakh NSC at 7.7%
    ('nsc-calculator.html', {'nscP': 1000000, 'nscR': 7.7}, {'nscA': A(1449034, 0), 'nscI': A(449034, 0), 'nscY1': A(77000, 0), 'nscY5': A(103599, 0)}),   # Rs 10 lakh
    ('nsc-calculator.html', {'nscP': 25000, 'nscR': 7.7}, {'nscA': A(36226, 0), 'nscI': A(11226, 0), 'nscY1': A(1925, 0), 'nscY5': A(2590, 0)}),   # Rs 25,000
    ('kvp-calculator.html', {'kvpP': 100000}, {'kvpA': A(200000, 0), 'kvpI': A(100000, 0)}),   # default: Rs 1 lakh doubles in 115 months
    ('kvp-calculator.html', {'kvpP': 50000}, {'kvpA': A(100000, 0), 'kvpI': A(50000, 0)}),   # Rs 50,000
    ('progress-payment-calculator.html', {'prgC': 1000000, 'prgP': 400000, 'prgM': 0, 'prgMp': 75, 'prgR': 5, 'prgA': 10, 'prgD': 0, 'prgV': 0}, {'prgG': A(600000, 2), 'prgRt': A(30000, 2), 'prgAd': A(60000, 2), 'prgN': A(510000, 2), 'prgK': A(50000, 2)}),   # default: 2nd certificate, 5% retention, 10% advance
    ('progress-payment-calculator.html', {'prgC': 1000000, 'prgP': 0, 'prgM': 0, 'prgMp': 75, 'prgR': 5, 'prgA': 10, 'prgD': 1, 'prgV': 14}, {'prgG': A(1000000, 2), 'prgVt': A(140000, 2), 'prgN': A(980000, 2)}),   # article example with VAT 14% and 1% other deduction
    ('progress-payment-calculator.html', {'prgC': 500000, 'prgP': 300000, 'prgM': 200000, 'prgMp': 75, 'prgR': 10, 'prgA': 0, 'prgD': 0, 'prgV': 15}, {'prgG': A(350000, 2), 'prgRt': A(35000, 2), 'prgN': A(367500, 2), 'prgK': A(65000, 2)}),   # materials on site paid at 75%
    ('swp-calculator.html', {'swpC': 1000000, 'swpW0': 10000, 'swpR': 8, 'swpY': 10, 'swpU': 0, 'swpM': 'e'}, {'swpB': A(390180, 0), 'swpW': A(1200000, 0), 'swpG': A(590180, 0), 'swpS': A(12133, 0), 'swpK': A(6667, 0)}),   # default: Rs 10 lakh, Rs 10,000 a month, 8%, 10 years
    ('swp-calculator.html', {'swpC': 500000, 'swpW0': 10000, 'swpR': 8, 'swpY': 5, 'swpU': 0, 'swpM': 'e'}, {'swpB': A(10154, 0), 'swpW': A(600000, 0)}),   # 5 lakh, end of month
    ('swp-calculator.html', {'swpC': 500000, 'swpW0': 10000, 'swpR': 8, 'swpY': 5, 'swpU': 0, 'swpM': 'b'}, {'swpB': A(5256, 0)}),   # 5 lakh, start of month
    ('swp-calculator.html', {'swpC': 1000000, 'swpW0': 10000, 'swpR': 8, 'swpY': 10, 'swpU': 6, 'swpM': 'e'}, {'swpB': A(0, 0), 'swpW': A(1481879, 0), 'swpS': A(9563, 0)}),   # 6% yearly step-up runs out in year 10
    ('lakh-to-crore-converter.html', {'lkcN': 1, 'lkcU': 'crore'}, {'lkcL': A(100, 0), 'lkcC': A(1, 0), 'lkcM': A(10, 0), 'lkcB': A(0.01, 0)}),   # default: 1 crore = 100 lakh = 10 million (NCERT Grade 7 ch. 1)
    ('lakh-to-crore-converter.html', {'lkcN': 12.5, 'lkcU': 'lakh'}, {'lkcC': A(0.125, 0), 'lkcM': A(1.25, 0), 'lkcI': A(1250000, 0)}),   # 12.5 lakh
    ('lakh-to-crore-converter.html', {'lkcN': 5, 'lkcU': 'mn'}, {'lkcL': A(50, 0), 'lkcC': A(0.5, 0)}),   # 5 million = 50 lakh
    ('lakh-to-crore-converter.html', {'lkcN': 1, 'lkcU': 'arab'}, {'lkcC': A(100, 0), 'lkcB': A(1, 0)}),   # 1 arab = 100 crore = 1 billion
    ('cgpa-to-percentage-calculator.html', {'cgpC': 8.6, 'cgpS': 10, 'cgpF': 9.5, 'cgpT': 75, 'cgpN': 4}, {'cgpP': A(81.7, 0), 'cgpR': A(7.89, 0), 'cgpD': A(1.7, 0)}),   # default: CBSE 9.5 x CGPA (Circular 24/2010); KMK Bavarian formula
    ('cgpa-to-percentage-calculator.html', {'cgpC': 9, 'cgpS': 10, 'cgpF': 9.5, 'cgpT': 90, 'cgpN': 4}, {'cgpP': A(85.5, 0), 'cgpR': A(9.47, 0), 'cgpD': A(1.5, 0)}),   # CGPA 9
    ('cgpa-to-percentage-calculator.html', {'cgpC': 7.2, 'cgpS': 10, 'cgpF': 9.5, 'cgpT': 75, 'cgpN': 4}, {'cgpP': A(68.4, 0), 'cgpD': A(2.4, 0)}),   # CGPA 7.2
    ('cgpa-to-percentage-calculator.html', {'cgpC': 8, 'cgpS': 10, 'cgpF': 9.5, 'cgpT': 75, 'cgpN': 4, 'cgpG1': '10', 'cgpG2': '9', 'cgpG3': '9', 'cgpG4': '8', 'cgpG5': '10'}, {'cgpA': A(9.2, 0), 'cgpAP': A(87.4, 0)}),   # grades A1 A2 A2 B1 A1
    ('cgpa-to-percentage-calculator.html', {'cgpC': 3.2, 'cgpS': 4, 'cgpF': 9.5, 'cgpT': 75, 'cgpN': 1}, {'cgpD': A(1.8, 0)}),   # 4-point scale, pass 1: German grade only
    ('marks-percentage-calculator.html', {'mkpO1': 85, 'mkpO2': 78, 'mkpO3': 92, 'mkpO4': 66, 'mkpO5': 74}, {'mkpP': A(79, 0), 'mkpH': A(92, 0), 'mkpL': A(66, 0)}),   # default: 395 / 500 = 79% (OpenStax 6.1)
    ('marks-percentage-calculator.html', {'mkpO1': 85, 'mkpO2': 78, 'mkpO3': 92, 'mkpO4': 66, 'mkpO5': 74, 'mkpN': 4}, {'mkpB': A(82.25, 0)}),   # best 4 subjects 329 / 400
    ('marks-percentage-calculator.html', {'mkpO1': 37, 'mkpM1': 40, 'mkpO2': 45, 'mkpM2': 50, 'mkpO3': '', 'mkpO4': '', 'mkpO5': ''}, {'mkpP': A(91.11, 0)}),   # different maxima: 82 / 90
 # marks needed (17 Dec): 85 % of 600 with 330/400 so far -> 180 of 200 = 90 %
 ('marks-percentage-calculator.html', {'mkrT': 85, 'mkrMax': 600, 'mkrHave': 330, 'mkrHaveMax': 400}, {'mkrPct': 90}),
    ('egypt-fuel-price-calculator.html', {'efpF': '92', 'efpK': 1000, 'efpC': 8, 'efpA': 500}, {'efpP': A(24.50, 0.005), 'efpQ': A(80, 0.005), 'efpN': A(1960, 0.005), 'efpO': A(1780, 0.005), 'efpD': A(180, 0.005), 'efpKm': A(1.96, 0.005), 'efpL': A(20.41, 0.006)}),   # default: 92, 1,000 km at 8 L/100 km (prices from 10 Dec 2026)
    ('egypt-fuel-price-calculator.html', {'efpF': 'd', 'efpK': 250, 'efpC': 10, 'efpA': 1000}, {'efpP': A(22.50, 0.005), 'efpN': A(562.50, 0.005), 'efpO': A(512.50, 0.005), 'efpD': A(50, 0.005), 'efpL': A(44.44, 0.006)}),   # diesel 22.50 (was 20.50)
    ('egypt-fuel-price-calculator.html', {'efpF': '95', 'efpK': 400, 'efpC': 7, 'efpA': 300}, {'efpP': A(26.50, 0.005), 'efpQ': A(28, 0.005), 'efpN': A(742, 0.005), 'efpO': A(672, 0.005), 'efpD': A(70, 0.005), 'efpL': A(11.32, 0.006)}),   # 95: 26.50 (was 24)
    ('ideal-weight-calculator.html', {'iwcU': 'm', 'iwcS': 'm', 'iwcH': 178, 'iwcW': 80}, {'iwcD': A(73.2, 0.06), 'iwcR': A(71.1, 0.06), 'iwcM': A(70.4, 0.06), 'iwcHw': A(75.2, 0.06), 'iwcA': A(72.5, 0.06), 'iwcB': A(25.2, 0.06)}),   # default: man 178 cm 80 kg (Devine 50+2.3/in over 60 in)
    ('ideal-weight-calculator.html', {'iwcU': 'm', 'iwcS': 'f', 'iwcH': 165, 'iwcW': 60}, {'iwcD': A(56.9, 0.06), 'iwcR': A(57.4, 0.06), 'iwcM': A(59.8, 0.06), 'iwcHw': A(56.4, 0.06), 'iwcB': A(22.0, 0.06)}),   # woman 165 cm (matches youcalc worked example)
    ('ideal-weight-calculator.html', {'iwcU': 'us', 'iwcS': 'm', 'iwcH': 70, 'iwcW': 180}, {'iwcD': A(160.9, 0.06), 'iwcR': A(156.5, 0.06), 'iwcM': A(155.0, 0.06), 'iwcHw': A(165.3, 0.06), 'iwcB': A(25.8, 0.06)}),   # US 5 ft 10 in, lb
    ('simple-interest-calculator.html', {'sicF': 'i', 'sicP': 5000, 'sicR': 6, 'sicT': 270, 'sicU': 'd', 'sicB': '365'}, {'sicI': A(221.92, 0.006), 'sicTot': A(5221.92, 0.006), 'sicDd': A(0.82, 0.006)}),   # default: 5,000 at 6 % for 270 days actual/365
    ('simple-interest-calculator.html', {'sicF': 'i', 'sicP': 50000, 'sicR': 9, 'sicT': 181, 'sicU': 'd', 'sicB': '360'}, {'sicI': A(2262.5, 0.006)}),   # banker's year actual/360
    ('simple-interest-calculator.html', {'sicF': 'i', 'sicP': 50000, 'sicR': 9, 'sicT': 6, 'sicU': 'm', 'sicB': '365'}, {'sicI': A(2250.0, 0.006)}),   # 6 months = half a year (30/360)
    ('simple-interest-calculator.html', {'sicF': 'r', 'sicP': 2000, 'sicT': 3, 'sicU': 'y', 'sicI0': 360}, {'sicRr': A(6.0, 0.0006)}),   # solve rate: 2,000 earns 360 in 3 years
    ('simple-interest-calculator.html', {'sicF': 't', 'sicP': 2000, 'sicR': 4, 'sicU': 'm', 'sicI0': 100}, {'sicN': A(15.0, 0.06)}),   # solve time: 15 months
    ('lcm-gcf-calculator.html', {'lcgIn': '12, 18'}, {'lcgG': A(6, 0.01), 'lcgL': A(36, 0.01)}),   # default: GCF 6, LCM 36 (OpenStax Prealgebra 2e 2.5)
    ('lcm-gcf-calculator.html', {'lcgIn': '8, 12, 20'}, {'lcgG': A(4, 0.01), 'lcgL': A(120, 0.01)}),   # three numbers, pairwise
    ('lcm-gcf-calculator.html', {'lcgIn': '12 15 75'}, {'lcgG': A(3, 0.01), 'lcgL': A(300, 0.01)}),   # space separated
    ('lcm-gcf-calculator.html', {'lcgIn': '7, 13'}, {'lcgG': A(1, 0.01), 'lcgL': A(91, 0.01)}),   # coprime: LCM = product
    ('bmr-calculator.html', {'bmxU': 'm', 'bmxS': 'm', 'bmxA': 30, 'bmxH': 180, 'bmxW': 80, 'bmxF': 15}, {'bmxM': A(1780, 0.6), 'bmxHb': A(1854, 0.6), 'bmxK': A(1839, 0.6), 'bmxSe': A(2136, 0.6)}),   # default man 30 y 180 cm 80 kg 15 % (Mifflin 1990)
    ('bmr-calculator.html', {'bmxU': 'm', 'bmxS': 'f', 'bmxA': 30, 'bmxH': 165, 'bmxW': 60, 'bmxF': 25}, {'bmxM': A(1320, 0.6), 'bmxHb': A(1384, 0.6), 'bmxK': A(1342, 0.6)}),   # woman 30 y 165 cm 60 kg; Katch 370 + 21.6 × 45
    ('bmr-calculator.html', {'bmxU': 'us', 'bmxS': 'm', 'bmxA': 50, 'bmxH': 70, 'bmxW': 200, 'bmxF': 20}, {'bmxM': A(1773, 0.6)}),   # US units: 70 in = 177.8 cm, 200 lb = 90.72 kg → 1773
    ('uae-gratuity-calculator.html', {'uagB': 10000, 'uagS': '2021-01-01', 'uagE': '2027-12-31', 'uagA': 0}, {'uagG': A(55027.40, 0.006), 'uagF5': A(35000, 0.006), 'uagCap': A(240000, 0.006)}),   # default: 2556 days = 7.0027 y (Art. 51)
    ('uae-gratuity-calculator.html', {'uagB': 12000, 'uagS': '2024-01-01', 'uagE': '2027-12-31', 'uagA': 30}, {'uagG': A(32932.60, 0.006)}),   # 1461 − 30 unpaid days, basic only
    ('uae-gratuity-calculator.html', {'uagB': 8000, 'uagS': '2027-01-01', 'uagE': '2027-09-30', 'uagA': 0}, {'uagG': A(0, 0.006)}),   # under 1 year: no gratuity
    ('saudi-social-security-calculator.html', {'ssaD': 3, 'ssaE': 3000, 'ssaU': 0}, {'ssaH': A(3300, 0.006), 'ssaC': A(1500, 0.006), 'ssaP': A(1800, 0.006), 'ssaX': A(2300, 0.006), 'ssaS': A(6600, 0.006)}),   # art. 9/13: 1320+3x660, half salary
    ('saudi-social-security-calculator.html', {'ssaD': 0, 'ssaE': 2000, 'ssaU': 0}, {'ssaP': A(500, 0.006)}),   # gap 320 -> minimum 500
    ('saudi-social-security-calculator.html', {'ssaD': 7, 'ssaE': 0, 'ssaU': 0}, {'ssaH': A(5940, 0.006), 'ssaP': A(5000, 0.006)}),   # cap 5,000
    ('saudi-social-security-calculator.html', {'ssaD': 2, 'ssaE': 0, 'ssaU': 900}, {'ssaP': A(1740, 0.006)}),   # Citizen Account counted in full
    ('saudi-social-security-calculator.html', {'ssaD': 3, 'ssaE': 7000, 'ssaU': 0}, {'ssaP': A(0, 0.006), 'ssaX': A(0, 0.006)}),   # above threshold: no pension
    ('uae-gratuity-calculator.html', {'uagB': 10000, 'uagS': '1995-01-01', 'uagE': '2027-12-31', 'uagA': 0}, {'uagG': A(240000, 0.006)}),   # capped at 2 years' wage
    ('egypt-building-reconciliation-calculator.html', {'ebrZ': 'v', 'ebrV': 'u100', 'ebrS': '100', 'ebrA': 400, 'ebrP': 65, 'ebrM': 'cash', 'ebrJ': 0}, {'ebrRate': A(65, 0.005), 'ebrGross': A(26000, 0.01), 'ebrEx': A(250, 0.01), 'ebrSer': A(6500, 0.01), 'ebrNow': A(6750, 0.01), 'ebrCash': A(19500, 0.01), 'ebrRem': A(13000, 0.01), 'ebrQ': A(0, 0.005), 'ebrTot': A(19750, 0.01)}),   # village 400 m² × 65 EGP, unlicensed non-compliant, cash 25% off
    ('egypt-building-reconciliation-calculator.html', {'ebrZ': 'v', 'ebrV': 'u50', 'ebrS': '100', 'ebrA': 400, 'ebrP': 65, 'ebrM': 'cash', 'ebrJ': 0}, {'ebrRate': A(50, 0.005), 'ebrGross': A(20000, 0.01), 'ebrEx': A(250, 0.01), 'ebrSer': A(5000, 0.01), 'ebrNow': A(5250, 0.01), 'ebrCash': A(15000, 0.01), 'ebrRem': A(10000, 0.01), 'ebrTot': A(15250, 0.01)}),   # Art. 10 floor: 65 × 50% = 32.5 -> clamped to 50 EGP/m²
    ('egypt-building-reconciliation-calculator.html', {'ebrZ': 'c', 'ebrV': 'u50', 'ebrS': '100', 'ebrA': 200, 'ebrP': 300, 'ebrM': 'y3', 'ebrJ': 0}, {'ebrRate': A(150, 0.005), 'ebrGross': A(30000, 0.01), 'ebrEx': A(500, 0.01), 'ebrSer': A(7500, 0.01), 'ebrNow': A(8000, 0.01), 'ebrRem': A(22500, 0.01), 'ebrQ': A(1875, 0.01), 'ebrTot': A(30500, 0.01)}),   # city 200 m² compliant (50% = 150), 3-yr interest-free (12 quarters = 1,875)
    ('egypt-building-reconciliation-calculator.html', {'ebrZ': 'c', 'ebrV': 'u100', 'ebrS': '75', 'ebrA': 300, 'ebrP': 400, 'ebrM': 'y4', 'ebrJ': 0}, {'ebrRate': A(300, 0.005), 'ebrGross': A(90000, 0.01), 'ebrEx': A(1000, 0.01), 'ebrSer': A(22500, 0.01), 'ebrNow': A(23500, 0.01), 'ebrRem': A(70875, 0.01), 'ebrQ': A(4429.69, 0.02), 'ebrTot': A(94375, 0.01)}),   # Decree 36/2026 shell 75% (walls+cols+roof), 4-yr +5% on 67,500 = 70,875 / 16
    ('egypt-building-reconciliation-calculator.html', {'ebrZ': 'n', 'ebrV': 'u100', 'ebrS': '100', 'ebrA': 600, 'ebrP': 2000, 'ebrM': 'y5', 'ebrJ': 50000}, {'ebrRate': A(2000, 0.005), 'ebrGross': A(1200000, 0.01), 'ebrEx': A(2000, 0.01), 'ebrSer': A(250000, 0.01), 'ebrNow': A(252000, 0.01), 'ebrCash': A(900000, 0.01), 'ebrRem': A(963000, 0.01), 'ebrQ': A(48150, 0.01), 'ebrTot': A(1215000, 0.01)}),   # new city cap 250k seriousness + 50k prior court fine + 5-yr +7% on 900k = 963k / 20
]


LANG_SKIP_OUT = {'lkcI'}   # 'international format' line deliberately shows 1,250,000 on every language
COMMA_DEC = {'de', 'fr', 'es', 'pt', 'ru'}
AR_DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹०१२३४५६७८९٬٫', '012345678901234567890123456789,.')
EXT_BLOCK = re.compile(r'^https?://(?!127\.0\.0\.1|localhost|calcrely\.com)')


def parse_num(t, lang=''):
    if t is None:
        return None
    t = t.translate(AR_DIG)
    if lang in COMMA_DEC:
        t = t.replace('\u2212', '-')
        m = re.search(r'(\d[\d.\s\u00a0\u202f\u2009\']*(?:,\d+)?)', t)
        if not m:
            return None
        s = re.sub(r'[.\s\u00a0\u202f\u2009\']', '', m.group(1).rstrip())
        neg = '-' in t[:m.start(1)][-6:]
        return (-1 if neg else 1) * float(s.replace(',', '.')), (len(s.split(',')[1]) if ',' in s else 0)
    t = t.replace('\u2212', '-').replace('\u00a0', ' ')
    m = re.search(r'(-?)\s*[^\d\-]{0,4}?(\d[\d,]*(?:\.\d+)?)', t)
    if not m:
        if lang == 'ar':
            if re.search(r'\b(يومان|يومين|شهران|شهرين|عامان|عامين|سنتان|سنتين)\b', t):
                return 2.0, 0
            if re.search(r'\b(يوم واحد|شهر واحد|عام واحد|سنة واحدة)\b', t):
                return 1.0, 0
        return None
    s = m.group(2)
    neg = '-' in t[:m.start(2)][-6:]
    return (-1 if neg else 1) * float(s.replace(',', '')), (len(s.split('.')[1]) if '.' in s else 0)


BATCH_JS = '''async ([vecs, isLang, skipOut]) => {
  await new Promise(r => setTimeout(r, 25));
  const have = isLang ? new Set(
    [...new Set(vecs.flatMap(([ins, exp]) => [...Object.keys(ins), ...exp]))]
      .filter(i => document.getElementById(i))
  ) : null;
  const out = [];
  for (const [ins, exp] of vecs) {
    if (isLang && Object.keys(ins).some(k => !have.has(k))) { out.push(null); continue; }
    const expUse = isLang ? exp.filter(k => have.has(k) && !skipOut.includes(k)) : exp;
    if (!expUse.length) { out.push(null); continue; }
    const inErrs = [];
    for (const [k, v] of Object.entries(ins)) {
      const e = document.getElementById(k);
      if (!e) { inErrs.push([k, 'missing']); continue; }
      if (e.tagName === 'SELECT' && ![...e.options].some(o => o.value === v)) {
        inErrs.push([k, 'no-option ' + v]); continue;
      }
      e.value = v;
      e.dispatchEvent(new Event('input', {bubbles: true}));
      e.dispatchEvent(new Event('change', {bubbles: true}));
    }
    await new Promise(r => setTimeout(r, 15));
    const got = {};
    for (const oid of expUse) {
      const el = document.getElementById(oid);
      got[oid] = el ? el.textContent : null;
    }
    out.push([inErrs, got]);
  }
  return out;
}'''


async def run_lang(br, raw_base, lang):
    base = raw_base.rstrip('/') + '/' + (lang + '/' if lang else '')
    by_page, order = {}, []
    for page, ins, exp in V:
        if lang and not os.path.exists(os.path.join(ROOT, lang, page)):
            continue
        e2 = {k: v for k, v in exp.items() if not (isinstance(v, tuple) and v[0] == 'text')} if lang else dict(exp)
        if not e2:
            continue
        if page not in by_page:
            by_page[page] = []; order.append(page)
        by_page[page].append((ins, e2))
    ctx = await br.new_context(service_workers='block')
    await ctx.clock.set_fixed_time(_dt.datetime.combine(_today, _dt.time(12, 0)))
    await ctx.route(EXT_BLOCK, lambda r: r.abort())
    queue = order[::-1]
    res_map, errs = {}, []
    skip_list = list(LANG_SKIP_OUT)

    async def worker():
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'{lang or "en"}: {e}'))
        while queue:
            page = queue.pop()
            vecs = by_page[page]
            out_list = []
            await pg.goto(base + page, wait_until='load', timeout=30000)
            payload = [[{k: str(v) for k, v in ins.items()}, list(exp.keys())] for ins, exp in vecs]
            batch = await pg.evaluate(BATCH_JS, [payload, bool(lang), skip_list])
            for (ins, exp), item in zip(vecs, batch):
                if item is None:
                    continue
                in_errs, got = item
                for k, st in in_errs:
                    out_list.append({'page': page, 'out': k, 'status': 'FAIL', 'detail': f'input {k}: {st}'})
                for oid, g in got.items():
                    e = exp[oid]
                    ok, detail = False, ''
                    if isinstance(e, tuple) and e[0] == 'text':
                        ok = g is not None and e[1] in g.replace('\u00a0', ' ')
                        detail = f'expected text {e[1]!r}'
                    else:
                        val, tol = (e[1], e[2]) if isinstance(e, tuple) else (e, None)
                        if lang and tol is not None and tol < 0.5 and abs(val) >= 100:
                            tol = 0.5
                        pn = parse_num(g, lang)
                        if pn:
                            n, dec = pn
                            if tol is None:
                                tol = max(0.5 * 10 ** -dec + 1e-9, abs(val) * 1e-6)
                                if dec == 0 and abs(val) >= 1 and abs(n - round(val)) <= 1 and abs(val - round(val)) > 0.3:
                                    tol = 1
                            ok = abs(n - val) <= tol
                        detail = f'expected {val:.6g} (±{tol if tol is not None else "?"})'
                    out_list.append({'page': page, 'out': oid, 'status': 'ok' if ok else 'FAIL', 'got': g, 'detail': detail, 'inputs': ins})
            res_map[page] = out_list
        await pg.close()

    n_workers = min(4, max(1, len(order)))
    await asyncio.gather(*[worker() for _ in range(n_workers)])
    await ctx.close()
    results = [r for p0 in order for r in res_map.get(p0, [])]
    fails = sum(1 for r in results if r['status'] != 'ok')
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    json.dump({'results': results, 'js_errors': errs}, open(os.path.join(HERE, 'out', f'known{"_" + lang if lang else ""}.json'), 'w'), ensure_ascii=False, indent=1)
    for r in results:
        if r['status'] != 'ok':
            print('FAIL', f'{lang + "/" if lang else ""}{r["page"]}', r['out'], '| got', repr(r.get('got')), '|', r['detail'])
    print(f'KNOWN[{lang or "en"}]: {len(results) - fails} passed, {fails} failed; vectors {len(V)}; JS errors {len(errs)}', flush=True)
    return results, fails, errs


async def main():
    raw_base = (ARGS[0] if ARGS else 'http://127.0.0.1:8111/').rstrip('/') + '/'
    langs = ['' if x in ('', 'en') else x for x in (['', 'ar', 'de', 'fr', 'es', 'pt', 'ru', 'zh', 'hi'] if LANG == 'all' else [x.strip('/') for x in LANG.split(',')])]
    tot_pass, all_gf, any_err = 0, [], False
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for lg in langs:
            results, fails, errs = await run_lang(br, raw_base, lg)
            tot_pass += len(results) - fails
            all_gf += [{'severity': 'high', 'code': 'wrong_result', 'message': f"{lg + '/' if lg else ''}{r['page']} {r['out']}: got {r.get('got')!r}, {r['detail']}"} for r in results if r['status'] != 'ok']
            all_gf += [{'severity': 'critical', 'code': 'js_error', 'message': 'known-answer run: ' + e[:200]} for e in errs[:3]]
            if fails or errs:
                any_err = True
        await br.close()
    if JSON_OUT:
        json.dump({'passed': tot_pass, 'fails': all_gf}, open(JSON_OUT, 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if any_err else 0)

asyncio.run(main())
