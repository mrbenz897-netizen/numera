/* Calcrely smart fill (22 Dec 2026): a sentence such as «قرض 200 ألف بفائدة 6.5% لمدة 30 سنة» or
   "mortgage 350k 20% down 6% 25 years" → which calculator + which fields, so the visitor opens the real,
   tested calculator with the numbers already typed. No number is computed here: every result still comes
   from the calculator page itself. Runs only in the visitor's browser; nothing is sent anywhere.
   AIMSFILL.parse(text, lang) → null | {p: 'loan-calculator.html', id: 'loan', f: {loanAmount: '200000', ...}, show: [[fieldId, value, kind], ...]} */
(function (G) {
  'use strict';
  var W = '[\\u0621-\\u064Aa-zà-ÿа-яё]';   // letters that may glue to a keyword
  function kw(list) { return new RegExp('(?:^|[^\\u0621-\\u064Aa-zà-ÿа-яё])(?:' + list + ')', 'i'); }
  var K = {
    mortgage: kw('mortgage|home loan|house loan|رهن|تمويل عقاري|التمويل العقاري|قرض عقاري|قرض سكني|قرض بيت|قرض شقة|hypothek|baufinanzierung|immobilienkredit|hauskredit|hypothèque|prêt immobilier|crédit immobilier|hipoteca|préstamo hipotecario|crédito hipotecario|financiamento imobiliário|financiamento de imóvel|crédito habitação|ипотек') ,
    mortgageZh: /房贷|房屋贷款|按揭|抵押贷款/,
    emi: kw('emi'),
    compound: kw('compound|مركب|مركبة|التراكمي|zinseszins|intérêts composés|intérêt composé|interés compuesto|juros compostos|juro composto|сложн[а-я]* процент|капитализац'),
    compoundZh: /复利/,
    loan: kw('loan|borrow|قرض|سلفة|تمويل شخصي|kredit|darlehen|prêt|crédit|emprunt|préstamo|crédito|empréstimo|financiamento|кредит|займ|заём|ссуд'),
    loanZh: /贷款|借款/,
    vat: kw('vat|value added tax|ضريبة القيمة المضافة|القيمة المضافة|الضريبة المضافة|ضريبة مضافة|mwst|mehrwertsteuer|umsatzsteuer|ust|tva|iva|ндс'),
    vatZh: /增值税/,
    discount: kw('discount|% off|sale price|خصم|تخفيض|تنزيلات|rabatt|nachlass|remise|réduction|soldes|descuento|rebaja|desconto|скидк'),
    discountZh: /折扣|打折|优惠/,
    bmi: kw('bmi|body mass|مؤشر كتلة|كتلة الجسم|imc|индекс массы|имт'),
    bmiZh: /体重指数|身体质量指数|BMI/i
  };
  var PCT = /^\s*(?:%|٪|percent|per cent|pct|بالمئة|بالمائة|في المئة|في المائة|في المية|prozent|pour ?cent|por ?ciento|por ?cento|процент[а-я]*)/i;
  var YRS = /^\s*(?:years?|yrs?|y\b|سنة|سنه|سنوات|سنين|عام|أعوام|اعوام|jahre?n?|j\b|ans?\b|années?|años?|anos?|лет|года?|г(?![а-яё])|年)/i;
  var MON = /^\s*(?:months?(?!ly)|mos?\b|شهر(?![يى])|شهرًا|شهرا|أشهر|اشهر|شهور|monate?n?|mois|meses|mes\b|месяц[а-я]*|个月|月)/i;
  var KG = /^\s*(?:kg|kilo(?:gram(?:me)?s?)?|كجم|كغ|كيلو(?:جرام|غرام)?|кг|公斤|千克)/i;
  var CM = /^\s*(?:cm|centim[eè]t(?:er|re|ro|res|ers|ros)?s?|سم|سنتي(?:متر)?|см|厘米|公分)/i;
  var MET = /^\s*(?:m\b|met(?:er|re|ro)s?\b|mètres?|متر|م(?![\u0621-\u064A])|м(?![а-яё])|米)/i;
  var DOWN = /down ?payment|deposit|\bdown\b|مقدم|دفعة أولى|الدفعة الأولى|دفعه اولى|anzahlung|eigenkapital|apport|acompte|enganche|entrada|pie\b|первоначальн|взнос|首付/i;
  var MONTHLY = /monthly|per month|a month|\/mo|شهري|شهريا|شهريًا|كل شهر|في الشهر|monatlich|pro monat|par mois|mensuel|al mes|mensual|por mês|mensal|ежемесячн|в месяц|每月|每个月|月供/i;
  var REMOVE = /inclusive|incl\.?|includes|including vat|gross|remove|extract|شامل|شاملة|متضمن|استخراج|إزالة|ازالة|brutto|inkl|herausrechnen|ttc|incluido|incluye|con iva|incluso|incluído|com iva|включая|с ндс|выделить|含税/i;
  var MULT = [[/^\s*(?:k\b|тыс\.?|тысяч[а-я]*|tsd\.?|tausend|mil\b|mille|ألف|الف|آلاف|الاف|thousand)/i, 1e3], [/^\s*(?:万)/, 1e4], [/^\s*(?:lakh|lac|لاك)/i, 1e5],
    [/^\s*(?:m\b|mn\b|mio\.?|millions?|millionen|million|millones|millón|milhões|milhão|млн\.?|миллион[а-я]*|مليون|ملايين)/i, 1e6], [/^\s*(?:crore|cr\b)/i, 1e7], [/^\s*(?:亿)/, 1e8]];
  var GROUP_DOT = { de: 1, es: 1, pt: 1, ru: 0, fr: 0 };

  function digits(s) {
    return s.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; })
            .replace(/[\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) - 0x6F0; })
            .replace(/\u066B/g, '.').replace(/[\u066C\u202F\u00A0]/g, ' ').replace(/[，]/g, ',').replace(/[．]/g, '.');
  }
  function num(tok, lang) {     // "200,000" "200.000" "6,5" "1 250 000" "1.5"
    var t = tok.replace(/[ '’]/g, ''), dot = t.indexOf('.') >= 0, com = t.indexOf(',') >= 0;
    if (dot && com) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
    else if (com) t = /^\d{1,3}(,\d{3})+$/.test(t) && lang !== 'de' && lang !== 'fr' && lang !== 'es' && lang !== 'pt' && lang !== 'ru' ? t.replace(/,/g, '') : (/^\d{1,3}(,\d{3}){2,}$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.'));
    else if (dot && /^\d{1,3}(\.\d{3})+$/.test(t) && (GROUP_DOT[lang] || /^\d{1,3}(\.\d{3}){2,}$/.test(t))) t = t.replace(/\./g, '');
    var v = parseFloat(t);
    return isFinite(v) ? v : null;
  }
  function tokens(s, lang) {    // every number with what follows it and what comes just before it
    var out = [], rx = /(\d[\d ,.'’]*\d|\d)/g, m;
    while ((m = rx.exec(s))) {
      var raw = m[1].replace(/[ ,.]+$/, ''), end = m.index + raw.length;
      if (/ /.test(raw) && !(/^\d{1,3}( \d{3}){2,}$/.test(raw) || (/^\d{1,3}( \d{3})+$/.test(raw) && (lang === 'fr' || lang === 'ru')))) { raw = raw.split(' ')[0]; end = m.index + raw.length; }
      rx.lastIndex = end;
      var v = num(raw, lang); if (v == null) continue;
      var after = s.slice(end, end + 24), before = s.slice(Math.max(0, m.index - 28), m.index);
      for (var i = 0; i < MULT.length; i++) {
        var mm = MULT[i][0].exec(after);
        if (mm && !(MULT[i][1] === 1e6 && /^\s*m\b/i.test(after) && (lang === 'zh' || /^\s*m\s*(?:²|2|\/|ile)/i.test(after)))) { v *= MULT[i][1]; after = after.slice(mm[0].length); break; }
      }
      out.push({ v: v, after: after, before: before, near: before.split(/\d/).pop() + ' ' + after.split(/\d/)[0], at: m.index });
    }
    return out;
  }
  function kind(tk) {
    if (PCT.test(tk.after)) return 'pct';
    if (YRS.test(tk.after)) return 'yrs';
    if (MON.test(tk.after)) return 'mon';
    if (KG.test(tk.after)) return 'kg';
    if (CM.test(tk.after)) return 'cm';
    if (MET.test(tk.after)) return 'm';
    return 'n';
  }
  function fmt(v) { return String(Math.round(v * 1e6) / 1e6); }
  function intent(s) {
    if (K.bmi.test(s) || K.bmiZh.test(s)) return 'bmi';
    if (K.vat.test(s) || K.vatZh.test(s)) return 'vat';
    if (K.emi.test(s)) return 'emi';
    if (K.mortgage.test(s) || K.mortgageZh.test(s)) return 'mortgage';
    if (K.compound.test(s) || K.compoundZh.test(s)) return 'compound';
    if (K.loan.test(s) || K.loanZh.test(s)) return 'loan';
    if (K.discount.test(s) || K.discountZh.test(s)) return 'discount';
    return null;
  }

  function parse(text, lang) {
    if (!text || text.length > 300) return null;
    var s = digits(String(text)).toLowerCase(), it = intent(s);
    if (!it) return null;
    var tk = tokens(s, lang || 'en'); if (!tk.length) return null;
    tk.forEach(function (x) { x.k = kind(x); });
    var by = function (k) { return tk.filter(function (x) { return x.k === k; }); };
    var pcts = by('pct'), yrs = by('yrs'), mons = by('mon'), ns = by('n');
    var r = null, f = {}, show = [];
    var put = function (id, v, k) { if (v == null || !isFinite(v) || v < 0) return; f[id] = fmt(v); show.push([id, fmt(v), k]); };
    var term = function () { if (yrs.length) return yrs[0].v; if (mons.length && mons[0].v % 12 === 0) return mons[0].v / 12; return null; };
    var biggest = function (list) { return list.length ? list.reduce(function (a, b) { return b.v > a.v ? b : a; }).v : null; };

    if (it === 'loan' || it === 'emi') {
      var p = it === 'emi' ? { p: 'emi-calculator.html', id: 'emi', a: 'emiP', r: 'emiR', y: 'emiY' } : { p: 'loan-calculator.html', id: 'loan', a: 'loanAmount', r: 'loanRate', y: 'loanTerm' };
      var amt = biggest(ns), rate = pcts.length ? pcts[0].v : null, y = term();
      if (amt == null && rate == null && y == null) return null;
      if (rate != null && rate > 60) return null;
      r = { p: p.p, id: p.id };
      put(p.a, amt, 'money'); put(p.r, rate, 'pct'); put(p.y, y, 'yrs');
      if (it === 'emi' && y == null && mons.length) { put('emiY', Math.floor(mons[0].v / 12), 'yrs'); put('emiMo', mons[0].v % 12, 'n'); }
    } else if (it === 'mortgage') {
      var down = null, rate2 = null, rest = pcts.slice();
      pcts.forEach(function (x) { if (!down && DOWN.test(x.after.split(/\d/)[0])) down = x; });
      pcts.forEach(function (x) { if (!down && DOWN.test(x.before.split(/\d/).pop())) down = x; });
      if (down) rest = pcts.filter(function (x) { return x !== down; });
      if (rest.length) rate2 = rest[0].v;
      var price = biggest(ns);
      if (price == null && rate2 == null && term() == null) return null;
      r = { p: 'mortgage-calculator.html', id: 'hm' };
      put('hmPrice', price, 'money'); if (down) put('hmDown', down.v, 'pct'); put('hmRate', rate2, 'pct'); put('hmYears', term(), 'yrs');
    } else if (it === 'compound') {
      var monthly = null, rest2 = ns.slice();
      ns.forEach(function (x) { if (!monthly && MONTHLY.test(x.after.split(/\d/)[0])) monthly = x; });
      ns.forEach(function (x) { if (!monthly && MONTHLY.test(x.before.split(/\d/).pop())) monthly = x; });
      if (monthly) rest2 = ns.filter(function (x) { return x !== monthly; });
      var pr = biggest(rest2);
      if (pr == null && !pcts.length) return null;
      r = { p: 'compound-interest-calculator.html', id: 'ci' };
      put('ciPrincipal', pr, 'money'); put('ciRate', pcts.length ? pcts[0].v : null, 'pct'); put('ciYears', term(), 'yrs');
      put('ciContrib', monthly ? monthly.v : (pr != null ? 0 : null), 'money');
    } else if (it === 'vat') {
      var am = biggest(ns); if (am == null) return null;
      r = { p: 'vat-calculator.html', id: 'vat' };
      var rm = REMOVE.test(s);
      f.vtMode = rm ? 'remove' : 'add'; show.push(['vtMode', f.vtMode, 'mode']);
      put('vtAmount', am, 'money');
      if (pcts.length && pcts[0].v <= 100) { f.vtPreset = 'custom'; put('vtRate', pcts[0].v, 'pct'); }
    } else if (it === 'discount') {
      var pr2 = biggest(ns); if (pr2 == null || !pcts.length || pcts[0].v > 100) return null;
      r = { p: 'discount-calculator.html', id: 'dc' };
      put('dcPrice', pr2, 'money'); put('dcPct', pcts[0].v, 'pct');
    } else if (it === 'bmi') {
      var kg = by('kg')[0], cm = by('cm')[0], m = by('m')[0];
      var h = cm ? cm.v : (m && m.v < 3 ? m.v * 100 : null), w = kg ? kg.v : null;
      if (h == null || w == null) {     // «bmi 75 175» — the bigger number in a human range is the height in cm
        var two = ns.filter(function (x) { return x.v >= 2 && x.v <= 400; });
        if (h == null && w == null && two.length === 2) { var a = two[0].v, b = two[1].v; if (Math.max(a, b) >= 100 && Math.max(a, b) <= 260) { h = Math.max(a, b); w = Math.min(a, b); } }
        else if (h == null && two.length === 1 && two[0].v >= 100 && two[0].v <= 260) h = two[0].v;
        else if (w == null && two.length === 1) w = two[0].v;
      }
      if (h == null || w == null || h < 50 || h > 260 || w < 2 || w > 400) return null;
      r = { p: 'bmi-calculator.html', id: 'bmi' };
      f.bpUnit = 'metric'; put('bpCm', h, 'cm'); put('bpKg', w, 'kg');
    }
    if (!r || !show.length) return null;
    r.f = f; r.show = show; r.kind = it;
    return r;
  }
  function href(r, lang) {
    var q = Object.keys(r.f).map(function (k) { return k + '=' + encodeURIComponent(r.f[k]); }).join('&');
    return (lang === 'en' || !lang ? '/' : '/' + lang + '/') + r.p + '#' + r.id + '/' + q;
  }
  G.AIMSFILL = { parse: parse, href: href, intent: intent };
})(typeof self !== 'undefined' ? self : this);
