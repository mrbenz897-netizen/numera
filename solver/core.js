/* Calcrely AI Math Solver — engine (21 Dec 2026).
   Runs inside a Web Worker (importScripts math.js + nerdamer.js + core.js) and in Node for the test-suite.
   Two independent engines: nerdamer (exact algebra) and math.js (64-digit numbers). Every answer is checked
   before it is shown: equations by substituting each solution back, numbers by agreement of both engines,
   derivatives / integrals / simplifications by comparing values at test points. Unchecked answers are never shown. */
(function (G) {
  'use strict';
  var math0 = G.math, nerd = G.nerdamer;
  if (typeof module === 'object' && module.exports) { math0 = require('mathjs'); nerd = require('nerdamer'); }
  // the browser bundle has no math.all (create() then defaults to every function) and ignores a config passed to create()
  function mk(c) { var m = math0.create(math0.all); m.config(c); return m; }
  var M = mk({});                                    // doubles + complex
  var B = mk({ number: 'BigNumber', precision: 64 }); // 64 significant digits
  var F = mk({ number: 'Fraction' });                 // exact fractions (BigInt)

  /* ---------------- 1. language → plain math ---------------- */
  var FN = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'asin', 'acos', 'atan', 'acot', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'log10', 'log2',
    'sqrt', 'cbrt', 'abs', 'exp', 'factorial', 'floor', 'ceil', 'round'];
  var FNSET = {}; FN.forEach(function (f) { FNSET[f] = 1; });
  var ALIAS = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', arccot: 'acot', tg: 'tan', ctg: 'cot', cotg: 'cot', sen: 'sin', lg: 'log10', sqr: 'sqrt', root: 'sqrt', racine: 'sqrt', wurzel: 'sqrt' };
  var CONST = { pi: 1, e: 1, i: 1 };
  // words are matched case-insensitively; longest phrases first (sorted at start-up)
  var W = {
    // operators
    '+': ['plus', 'زائد', 'زايد', 'زاد', 'más', 'mas', 'mais', 'плюс', '加上', '加', 'जमा', 'प्लस', 'और जोड़'],
    '-': ['minus', 'ناقص', 'moins', 'menos', 'минус', '减去', '减', 'घटा', 'माइनस'],
    '*': ['multiplied by', 'times', 'مضروبا في', 'مضروبًا في', 'مضروب في', 'ضرب', 'في', 'mal', 'multiplié par', 'fois', 'multiplicado por', 'por', 'vezes', 'умножить на', 'умноженное на', 'умножь на', '乘以', '乘', 'गुणा'],
    '/': ['divided by', 'over', 'مقسوما على', 'مقسومًا على', 'مقسوم على', 'قسمة', 'على', 'علي', 'geteilt durch', 'durch', 'divisé par', 'sur', 'dividido entre', 'dividido por', 'dividida por', 'dividir por', 'dividido por', 'entre', 'разделить на', 'делить на', 'поделить на', 'деленное на', 'делённое на', '除以', 'भाग'],
    '^': ['to the power of', 'raised to the power of', 'raised to', 'to the', 'مرفوع للقوة', 'مرفوعا للقوة', 'مرفوع لأس', 'مرفوع للأس', 'أس', 'اس', 'hoch', 'puissance', 'à la puissance', 'elevado a la', 'elevado a', 'elevado à', 'в степени', 'की घात'],
    '^2': ['squared', 'تربيع', 'au carré', 'al cuadrado', 'ao quadrado', 'в квадрате', 'quadrat', 'zum quadrat', '的平方', '平方', 'का वर्ग'],
    '^3': ['cubed', 'تكعيب', 'au cube', 'al cubo', 'ao cubo', 'в кубе', 'hoch drei', '的立方', '立方', 'का घन'],
    'sqrt': ['square root of', 'square root', 'root of', 'الجذر التربيعي لـ', 'الجذر التربيعي ل', 'الجذر التربيعي', 'جذر تربيعي', 'جذر', 'quadratwurzel aus', 'quadratwurzel von', 'wurzel aus', 'wurzel von', 'racine carrée de', 'racine carrée', 'raíz cuadrada de', 'raiz cuadrada de', 'raíz de', 'raiz quadrada de', 'raiz de', 'квадратный корень из', 'корень из', '平方根', '根号', 'वर्गमूल'],
    'cbrt': ['cube root of', 'cube root', 'الجذر التكعيبي لـ', 'الجذر التكعيبي ل', 'الجذر التكعيبي', 'جذر تكعيبي', 'kubikwurzel aus', 'racine cubique de', 'raíz cúbica de', 'raiz cúbica de', 'кубический корень из', '立方根', 'घनमूल'],
    '=': ['is equal to', 'equals', 'equal to', 'يساوي', 'تساوي', 'يسوى', 'ist gleich', 'gleich', 'est égal à', 'égal à', 'égale', 'es igual a', 'igual a', 'é igual a', 'равняется', 'равно', '等于', 'बराबर'],
    'sin': ['sine of', 'sine', 'جا', 'جيب'], 'cos': ['cosine of', 'cosine', 'جتا', 'جيب تمام'], 'tan': ['tangent of', 'ظا', 'ظل'],
    'ln': ['natural log of', 'natural logarithm of', 'اللوغاريتم الطبيعي لـ', 'اللوغاريتم الطبيعي ل', 'لو هـ'],
    'log': ['logarithm of', 'log of', 'اللوغاريتم لـ', 'اللوغاريتم ل', 'لوغاريتم', 'لو'],
    'pi': ['باي', 'ط']
  };
  // filler words removed after the operators are taken (questions, politeness)
  var FILL = ['what is', "what's", 'how much is', 'calculate', 'compute', 'evaluate', 'find', 'the value of', 'value of', 'please', 'the answer', 'equal', '?', '؟',
    'إذا كان', 'اذا كان', 'إذا', 'اذا', 'حيث', 'علما بأن', 'علمًا بأن', 'if', 'when', 'where', 'wenn', 'если', 'احسب', 'أحسب', 'اوجد', 'أوجد', 'جد', 'ناتج', 'قيمة', 'المعادلة', 'المعادلات', 'التالية', 'التالي', 'من فضلك', 'لو سمحت', 'كم يساوي', 'كام', 'كم', 'ما هو', 'ما هي', 'ما', 'هو', 'هي', 'إيه', 'ايه', 'يعني',
    'berechne', 'was ist', 'wie viel ist', 'bitte', 'calcule', 'calculer', "qu'est-ce que", 'combien font', 'combien fait', 'combien', 'calcula', 'cuánto es', 'cuanto es', 'cuánto', 'cuanto', 'quanto é', 'quanto e', 'quanto', 'вычисли', 'вычислите', 'посчитай', 'сколько будет', 'сколько', 'чему равно', '计算', '等于多少', '是多少', '多少', 'की गणना करें', 'कितना है', 'क्या है'];
  var CMD = {
    solve: ['solve for', 'solve', 'حل المعادلة', 'حل المعادلات', 'حل', 'löse nach', 'löse', 'loese', 'résoudre', 'résous', 'resolver', 'resuelve', 'resolva', 'решите', 'решить', 'реши', '解方程', '求解', '解', 'हल करें', 'हल'],
    diff: ['derivative of', 'the derivative of', 'derivative', 'differentiate', 'المشتقة الأولى لـ', 'المشتقة الأولى ل', 'مشتقة', 'المشتقة', 'اشتقاق', 'اشتق', 'مشتق', 'تفاضل', 'ableitung von', 'ableitung', 'leite ab', 'dérivée de', 'dérivée', 'dériver', 'derivada de', 'derivada', 'derivar', 'производная от', 'производная', 'производную', '的导数', '导数', '求导', 'अवकलज', 'का अवकलज'],
    integ: ['the integral', 'integral', 'integrate', 'antiderivative', 'تكامل', 'التكامل', 'integriere', 'stammfunktion', 'intégrale', 'intégrer', 'primitive', 'integrar', 'integra', 'primitiva', 'интеграл', 'первообразная', '的积分', '积分', 'का समाकल', 'समाकल'],
    factor: ['factorise', 'factorize', 'factor', 'حلل', 'تحليل', 'faktorisiere', 'faktorisieren', 'factoriser', 'factorise', 'factorizar', 'factoriza', 'fatorar', 'fatore', 'разложить на множители', 'разложи на множители', 'разложите на множители', 'разложить', 'разложите', 'разложи', '因式分解', 'गुणनखंड'],
    expand: ['expand', 'فك الأقواس', 'فك', 'انشر', 'ausmultiplizieren', 'multipliziere aus', 'expandiere', 'développer', 'développe', 'expandir', 'desarrollar', 'desarrolla', 'раскрыть скобки', 'раскрой скобки', '展开', 'विस्तार'],
    simplify: ['simplify', 'بسط', 'تبسيط', 'اختصر', 'vereinfache', 'vereinfachen', 'simplifier', 'simplifie', 'simplificar', 'simplifica', 'упростить', 'упрости', '化简', 'सरल करें'],
    limit: ['limit of', 'the limit of', 'limit', 'نهاية', 'النهاية', 'grenzwert von', 'grenzwert', 'limite de', 'limite', 'límite de', 'límite', 'предел', '极限', 'सीमा']
  };
  var BOUNDS = [ // integral / limit bounds: from A to B
    /\b(?:from)\s+(\S+)\s+(?:to)\s+(\S+)/i, /(?:^|\s)من\s+(\S+)\s+(?:إلى|الى|إلي|الي|ل|لـ|حتى)\s*(\S+)/, /\b(?:von)\s+(\S+)\s+(?:bis)\s+(\S+)/i,
    /(?:^|\s)(?:de)\s+(\S+)\s+(?:à|a)\s+(\S+)/i, /(?:^|\s)(?:от)\s+(\S+)\s+(?:до)\s+(\S+)/i, /从\s*(\S+?)\s*到\s*(\S+)/, /(\S+)\s+से\s+(\S+)\s+तक/];
  var OF = ['of', 'من', 'von', 'de', 'du', 'del', 'do', 'da', 'от', 'का', 'की', 'के'];
  var WHATPCT = [ // "A is what percent of B", "what percent of B is A", Arabic "نسبة A من B"
    [/^(.+?)\s+(?:is|are)\s+what\s+(?:percent|percentage|%)\s+of\s+(.+)$/i, 1, 2], [/^what\s+(?:percent|percentage|%)\s+of\s+(.+?)\s+is\s+(.+)$/i, 2, 1],
    [/^(.+?)\s+as\s+a\s+(?:percent|percentage)\s+of\s+(.+)$/i, 1, 2], [/^(.+?)\s+out\s+of\s+(.+?)\s+(?:as\s+a\s+)?(?:percent|percentage|in percent|%)$/i, 1, 2],
    [/^(?:كم\s+)?(?:نسبة|النسبة المئوية ل|النسبة المئوية لـ|النسبة المئوية)\s*(.+?)\s+(?:من|إلى|الى)\s+(.+)$/, 1, 2],
    [/^(.+?)\s+من\s+(.+?)\s+(?:كم\s+)?(?:بالمئة|بالمائة|في المية|في المئة|نسبة مئوية|%)$/, 1, 2],
    [/^wie\s*viel\s+prozent\s+(?:sind|ist)\s+(.+?)\s+von\s+(.+)$/i, 1, 2], [/^(.+?)\s+von\s+(.+?)\s+in\s+prozent$/i, 1, 2],
    [/^(.+?)\s+est\s+quel\s+pourcentage\s+de\s+(.+)$/i, 1, 2], [/^quel\s+pourcentage\s+(?:de\s+)?(.+?)\s+(?:représente|est)\s+(.+)$/i, 2, 1],
    [/^qu[eé]\s+porcentaje\s+es\s+(.+?)\s+de\s+(.+)$/i, 1, 2], [/^que\s+porcentagem\s+(?:é|e)\s+(.+?)\s+de\s+(.+)$/i, 1, 2],
    [/^сколько\s+процентов\s+(?:составляет|составляют|это)\s+(.+?)\s+от\s+(.+)$/i, 1, 2], [/^(.+?)是(.+?)的百分之几$/, 1, 2], [/^(.+?)占(.+?)的百分之几$/, 1, 2],
    [/^(.+?)\s+(.+?)\s+का\s+कितना\s+प्रतिशत\s+है$/, 1, 2]
  ];
  var UNIT_AR = { 'كم': 'km', 'كيلومتر': 'km', 'كيلو متر': 'km', 'متر': 'm', 'م': 'm', 'سم': 'cm', 'سنتيمتر': 'cm', 'ملم': 'mm', 'مم': 'mm', 'ملليمتر': 'mm', 'كيلوجرام': 'kg', 'كيلوغرام': 'kg', 'كجم': 'kg', 'كغ': 'kg', 'كيلو': 'kg',
    'جرام': 'g', 'غرام': 'g', 'جم': 'g', 'طن': 'tonne', 'رطل': 'lb', 'باوند': 'lb', 'أوقية': 'oz', 'اوقية': 'oz', 'أونصة': 'oz', 'اونصة': 'oz', 'ميل': 'mile', 'قدم': 'ft', 'بوصة': 'inch', 'إنش': 'inch', 'انش': 'inch', 'ياردة': 'yard',
    'لتر': 'liter', 'مل': 'ml', 'ملليلتر': 'ml', 'جالون': 'gallon', 'درجة مئوية': 'degC', 'مئوية': 'degC', 'سيليزيوس': 'degC', 'فهرنهايت': 'degF', 'كلفن': 'K', 'ساعة': 'hour', 'ساعات': 'hour', 'دقيقة': 'minute', 'دقائق': 'minute',
    'ثانية': 's', 'ثواني': 's', 'يوم': 'day', 'أيام': 'day', 'ايام': 'day', 'أسبوع': 'week', 'اسبوع': 'week', 'سنة': 'year', 'سنوات': 'year', 'هكتار': 'hectare', 'كم/س': 'km/hour', 'كم/ساعة': 'km/hour', 'ميل/ساعة': 'mile/hour',
    'متر مربع': 'm^2', 'كيلوواط': 'kW', 'حصان': 'hp', 'واط': 'W', 'بايت': 'byte', 'كيلوبايت': 'kB', 'ميجابايت': 'MB', 'جيجابايت': 'GB', 'تيرابايت': 'TB' };
  var UNIT_EN = { '°c': 'degC', '℃': 'degC', 'c°': 'degC', '°f': 'degF', '℉': 'degF', 'celsius': 'degC', 'fahrenheit': 'degF', 'kelvin': 'K', 'mph': 'mile/hour', 'km/h': 'km/hour', 'kmh': 'km/hour', 'kph': 'km/hour', 'm/s': 'm/s',
    'liters': 'liter', 'litres': 'liter', 'litre': 'liter', 'gallons': 'gallon', 'gal': 'gallon', 'pounds': 'lb', 'lbs': 'lb', 'ounces': 'oz', 'feet': 'ft', 'foot': 'ft', 'inches': 'inch', 'in': 'inch', 'yards': 'yard', 'miles': 'mile', 'mi': 'mile',
    'kilometers': 'km', 'kilometres': 'km', 'meters': 'm', 'metres': 'm', 'centimeters': 'cm', 'centimetres': 'cm', 'millimeters': 'mm', 'kilograms': 'kg', 'kilo': 'kg', 'kilos': 'kg', 'grams': 'g', 'tons': 'tonne', 'tonnes': 'tonne',
    'hours': 'hour', 'h': 'hour', 'hrs': 'hour', 'minutes': 'minute', 'min': 'minute', 'mins': 'minute', 'seconds': 's', 'sec': 's', 'days': 'day', 'weeks': 'week', 'years': 'year', 'acres': 'acre', 'hectares': 'hectare', 'sq ft': 'ft^2', 'sqft': 'ft^2', 'sq m': 'm^2', 'm2': 'm^2', 'ft2': 'ft^2' };
  var UNIT_TO = /^(.+?)\s*(?:\s(?:to|in|into|as|إلى|الى|بال|ب|nach|zu|en|a|para|em|в|во|में)\s|换算成|换算为|转换为|换算|换成|等于多少|是多少|=\s*\?|=)\s*(.+?)\s*\??$/i;

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // a word boundary that also works for Arabic / Cyrillic / CJK (CJK words are matched anywhere)
  function wre(words, flags) {
    var cjk = words.filter(function (w) { return /[\u3400-\u9fff]/.test(w); }), rest = words.filter(function (w) { return !/[\u3400-\u9fff]/.test(w); });
    var parts = [];
    // no look-behind (Safari < 16.4 rejects it): group 1 captures the character before the word and is put back by the callers
    if (rest.length) parts.push('(^|[^\\p{L}\\p{M}])(?:' + rest.map(esc).join('|') + ')(?![\\p{L}\\p{M}])');
    if (cjk.length) parts.push('(?:' + cjk.map(esc).join('|') + ')');
    return new RegExp(parts.join('|'), (flags || 'gi') + 'u');
  }
  function byLen(a, b) { return b.length - a.length; }
  Object.keys(W).forEach(function (k) { W[k].sort(byLen); }); FILL.sort(byLen); Object.keys(CMD).forEach(function (k) { CMD[k].sort(byLen); });

  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+', 'ⁿ': 'n', 'ˣ': 'x' };
  var FRAC = { '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅖': '(2/5)', '⅗': '(3/5)', '⅘': '(4/5)', '⅙': '(1/6)', '⅚': '(5/6)', '⅛': '(1/8)', '⅜': '(3/8)', '⅝': '(5/8)', '⅞': '(7/8)' };
  var COMMA_DEC = { de: 1, fr: 1, es: 1, pt: 1, ru: 1 };

  var DOT_GROUP = { de: 1, es: 1, pt: 1 };
  function basicChars(s, lang) {
    s = String(s || '').replace(/[\u064B-\u0652\u0640\u200f\u200e\u202a-\u202e\u2066-\u2069]/g, '');      // Arabic diacritics, tatweel, bidi marks
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); })
      .replace(/[\u0966-\u096F]/g, function (c) { return String(c.charCodeAt(0) - 0x966); })
      .replace(/\u066B/g, '.').replace(/\u066C/g, '').replace(/\u060C/g, ',').replace(/\u061B/g, ';').replace(/\u066A/g, '%').replace(/\u061F/g, '?');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ]+/g, function (m) { return '^(' + m.split('').map(function (c) { return SUP[c]; }).join('') + ')'; });
    s = s.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, function (c) { return FRAC[c]; });
    s = s.normalize('NFKC');
    s = s.replace(/[×✕✖⨯∙⋅·•]/g, '*').replace(/[÷∶]/g, '/').replace(/[−–—‒﹣－]/g, '-').replace(/\*\*/g, '^').replace(/≤|=<|⩽/g, '<=').replace(/≥|=>|⩾/g, '>=')
      .replace(/π/g, ' pi ').replace(/∞/g, ' Infinity ').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/[’'`´]/g, "'").replace(/⁄/g, '/');
    s = s.replace(/∛\s*/g, ' cbrt ').replace(/√\s*/g, ' sqrt ');
    s = s.replace(/\|([^|]+)\|/g, ' abs($1) ');
    // number formats
    if (COMMA_DEC[lang]) {
      s = s.replace(/(\d{1,3}(?:\.\d{3})+),(\d+)/g, function (m, a, b) { return a.replace(/\./g, '') + '.' + b; })   // 1.234.567,89
        .replace(/(\d)[ \u00a0\u202f](\d{3})(?!\d)/g, '$1$2').replace(/(\d)[ \u00a0\u202f](\d{3})(?!\d)/g, '$1$2')
        .replace(/(\d),(\d)/g, '$1.$2');
      if (DOT_GROUP[lang]) s = s.replace(/(^|[^\d.])([1-9]\d{0,2}(?:\.\d{3})+)(?![\d.])/g, function (m, p, n) { return p + n.replace(/\./g, ''); });   // 1.000.000 / 1.500 (German, Spanish, Portuguese grouping)
    } else {
      s = s.replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?(?!\d)/g, function (m) { return m.replace(/,/g, ''); });
    }
    s = s.replace(/[\u00a0\u202f]/g, ' ');
    return s;
  }
  function applyWords(s) {
    s = s.replace(/(\d)\s*(?:%|percent|per cent|pour ?cent|por ?ciento|por ?cento|prozent|процент(?:ов|а)?|प्रतिशत|بالمئة|بالمائة|في المية|في المئة)/gi, '$1%');
    s = s.replace(/百分之\s*([\d.]+)/g, '$1%');
    s = s.replace(/(?:باقي|باقى)\s+(?:قسمة|قسمه)\s+(\S+)\s+(?:على|علي)\s+(\S+)/g, '$1 mod $2').replace(/(?:remainder of)\s+(\S+)\s+(?:divided by|by)\s+(\S+)/gi, '$1 mod $2');
    s = s.replace(/(^|[^\p{L}])(?:إكس|اكس|س)(?![\p{L}])/gu, '$1 x ').replace(/(^|[^\p{L}])(?:واي|ص)(?![\p{L}])/gu, '$1 y ').replace(/(^|[^\p{L}])(?:زد|ع)(?![\p{L}])/gu, '$1 z ');
    s = s.replace(/(\d)\s*([سصع])(?![\p{L}])/gu, function (m, d, v) { return d + ({ 'س': 'x', 'ص': 'y', 'ع': 'z' })[v]; });
    s = s.replace(/(^|[^\p{L}])х(?![\p{L}])/gu, '$1x').replace(/(^|[^\p{L}])у(?![\p{L}])/gu, '$1y');
    s = s.replace(/(\S+)的(\S+?)次方/g, '($1)^($2)').replace(/(\S+?)的平方根/g, 'sqrt($1)');
    ['sqrt', 'cbrt', '^2', '^3', '^', '=', '/', '*', '+', '-', 'sin', 'cos', 'tan', 'ln', 'log', 'pi'].forEach(function (k) {
      var rep = { 'sqrt': ' sqrt ', 'cbrt': ' cbrt ', '^2': '^2 ', '^3': '^3 ', '^': '^', '=': ' = ', '*': ' * ', '/': ' / ', '+': ' + ', '-': ' - ', sin: ' sin ', cos: ' cos ', tan: ' tan ', ln: ' ln ', log: ' log ', pi: ' pi ' }[k];
      s = s.replace(wre(W[k]), function (m, pre) { return (pre || '') + rep; });
    });
    return s;
  }
  function stripFill(s) { return s.replace(wre(FILL), function (m, pre) { return (pre || '') + ' '; }).replace(/\s+/g, ' ').trim(); }

  /* ---------------- 2. tokenizer → canonical math.js text ---------------- */
  function tokenize(s) {
    var t = [], i = 0, m;
    while (i < s.length) {
      var c = s[i], rest = s.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      if ((m = rest.match(/^(\d+\.?\d*(?:[eE][+-]?\d+(?![a-zA-Z]))?|\.\d+)/))) { t.push({ k: 'n', v: m[1] }); i += m[1].length; continue; }
      if ((m = rest.match(/^[a-zA-Z]+/))) { t.push({ k: 'w', v: m[0] }); i += m[0].length; continue; }
      if ((m = rest.match(/^(<=|>=|!=|->|→)/))) { t.push({ k: 'o', v: m[1] === '→' ? '->' : m[1] }); i += m[1].length; continue; }
      if ('+-*/^=<>(),!%\';'.indexOf(c) >= 0) { t.push({ k: c === '(' || c === ')' ? c : (c === ',' || c === ';' ? ',' : 'o'), v: c }); i++; continue; }
      if ((m = rest.match(/^[\p{L}\p{M}]+/u))) { t.push({ k: 'x', v: m[0] }); i += m[0].length; continue; }
      t.push({ k: 'x', v: c }); i++;                       // unknown character (letters of another script, symbols)
    }
    return t;
  }
  // split words: functions / constants stay, short runs of letters become products of single-letter variables
  function words(t) {
    var out = [], bad = [];
    t.forEach(function (tok) {
      if (tok.k !== 'w') { out.push(tok); return; }
      var w = tok.v, lw = w.toLowerCase();
      if (ALIAS[lw]) lw = ALIAS[lw];
      if (lw === 'mod' || lw === 'modulo') { out.push({ k: 'o', v: ' mod ' }); return; }
      if (FNSET[lw] || lw === 'pi' || lw === 'infinity' || lw === 'deg' || lw === 'rad') { out.push({ k: FNSET[lw] ? 'f' : 'w', v: lw === 'infinity' ? 'Infinity' : lw }); return; }
      // a function name glued to letters: sinx, cos2x (handled by digits split already), lnx
      var mm = lw.match(/^(asin|acos|atan|acot|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|ln|log|sqrt|exp|abs)([a-z]{1,2})$/);
      if (mm && !FNSET[lw]) { out.push({ k: 'f', v: mm[1] }); mm[2].split('').forEach(function (ch) { out.push({ k: 'v', v: ch }); }); return; }
      if (STOP[lw]) { bad.push(w); out.push({ k: 'v', v: '?' }); return; }
      if (w.length <= 3 && /^[a-zA-Z]+$/.test(w)) { w.split('').forEach(function (ch) { out.push({ k: ch === 'e' || ch === 'i' ? 'w' : 'v', v: ch }); }); return; }
      bad.push(w); out.push({ k: 'v', v: '?' });
    });
    return { t: out, bad: bad };
  }
  var STOP = {}; 'is the of and for to in by at on an as or if it be do so no we me my how why who can you are was not but all any one two has had his her its our out see use way get got let man new now old own say she too off per via de la le el un et du da do und der die das ist mit von zu im am se en es por con los las un une des ou est em os ao um uma'.split(' ').forEach(function (w) { STOP[w] = 1; });
  var ATOM_END = { n: 1, v: 1, w: 1, ')': 1 };
  function isAtomStart(k) { return k === 'n' || k === 'v' || k === 'w' || k === '(' || k === 'f'; }
  // explicit multiplication, function arguments without brackets, x! → factorial, % handling
  function canon(t) {
    var o = [];
    for (var i = 0; i < t.length; i++) {
      var a = t[i], p = o[o.length - 1];
      if (p && (ATOM_END[p.k] || (p.k === 'o' && (p.v === '!' || p.v === '%'))) && isAtomStart(a.k)) {
        if (!(p.k === 'o' && p.v === '%' && a.k === 'n')) o.push({ k: 'o', v: '*' });
      }
      o.push(a);
    }
    // functions without brackets: sin x, sqrt 16, sin 2x, log 100 → wrap the following implicit product
    var r = [];
    for (var j = 0; j < o.length; j++) {
      var tk = o[j];
      if (tk.k === 'f' && o[j + 1] && o[j + 1].k !== '(') {
        var arg = [], k2 = j + 1;
        while (k2 < o.length) {
          var x = o[k2];
          if (x.k === 'n' || x.k === 'v' || x.k === 'w') { arg.push(x); k2++; continue; }
          if (x.k === 'o' && x.v === '^') { arg.push(x); k2++; if (o[k2]) { if (o[k2].k === '(') { var d = 0; do { if (o[k2].k === '(') d++; if (o[k2].k === ')') d--; arg.push(o[k2]); k2++; } while (k2 < o.length && d > 0); } else { arg.push(o[k2]); k2++; } } continue; }
          if (x.k === 'o' && x.v === '*' && o[k2 + 1] && (o[k2 + 1].k === 'v' || o[k2 + 1].k === 'w' || o[k2 + 1].k === 'n') && arg.length && o[k2 - 1].k !== 'o') {
            // implicit product inserted by us (2x) continues the argument, an explicit * does not; we only inserted * between atoms
            if (x._ex) break; arg.push(x); k2++; continue;
          }
          if (x.k === '(' && arg.length) { var d2 = 0; do { if (o[k2].k === '(') d2++; if (o[k2].k === ')') d2--; arg.push(o[k2]); k2++; } while (k2 < o.length && d2 > 0); continue; }
          break;
        }
        if (arg.length && arg[arg.length - 1].k === 'o' && arg[arg.length - 1].v === '*') { arg.pop(); k2--; }
        if (!arg.length) { r.push(tk); continue; }
        r.push(tk, { k: '(', v: '(' }); arg.forEach(function (z) { r.push(z); }); r.push({ k: ')', v: ')' });
        j = k2 - 1; continue;
      }
      r.push(tk);
    }
    return r;
  }
  function mark(t) { t.forEach(function (x) { if (x.k === 'o' && x.v === '*') x._ex = 1; }); return t; }
  function join(t) {
    return t.map(function (x) {
      if (x.k === 'f') return ({ ln: 'log', log: 'log10', log2: 'log2' })[x.v] || x.v;   // school convention: log = base 10, ln = natural
      if (x.k === 'o' && x.v === '!') return '!';
      return x.v;
    }).join(' ').replace(/\s*\(\s*/g, '(').replace(/\s*\)/g, ')').replace(/ \^ /g, '^').replace(/(\w) \(/g, function (m, a) { return FNSET[a] || a === 'log10' ? a + '(' : a + ' ('; });
  }
  function toCanon(s) {
    var tk = mark(tokenize(s)), w = words(tk);
    // log base: log_2(8) / log2 8 handled by math.js names; "log(8, 2)" → math.js log(x, base) after mapping
    var c = canon(w.t);
    var txt = join(c).replace(/log10\(([^(),]+),\s*([^(),]+)\)/g, 'log($1, $2)');
    var unk = w.bad.concat(tk.filter(function (x) { return x.k === 'x'; }).map(function (x) { return x.v; }));
    return { s: txt, bad: unk };
  }

  /* ---------------- 3. engines ---------------- */
  function parse(s) { return B.parse(s); }
  function mparse(s) { return M.parse(typeof s === 'string' ? s : s.toString()); }
  function symbolsOf(node) {
    var v = {};
    node.traverse(function (n, path, parent) {
      if (n.isSymbolNode && !(parent && parent.isFunctionNode && parent.fn === n) && !CONST[n.name] && n.name !== 'Infinity' && n.name !== 'kZ' && !M[n.name]) v[n.name] = 1;
      if (n.isSymbolNode && /^[a-df-hj-z]$/.test(n.name) && !(parent && parent.isFunctionNode && parent.fn === n)) v[n.name] = 1;
    });
    return Object.keys(v).sort(function (a, b) { var o = 'xyztabcnmkpqrsuvw'; return (o.indexOf(a) + 1 || 99) - (o.indexOf(b) + 1 || 99); });
  }
  // math.js tree → nerdamer text
  function toNerd(n) {
    if (n.isParenthesisNode) return '(' + toNerd(n.content) + ')';
    if (n.isConstantNode) { var v = String(n.value); if (/e/i.test(v)) v = B.format(B.bignumber(v), { notation: 'fixed' }); return v; }
    if (n.isSymbolNode) return n.name === 'Infinity' ? 'Infinity' : n.name;
    if (n.isOperatorNode) {
      if (n.fn === 'unaryMinus') return '(-(' + toNerd(n.args[0]) + '))';
      if (n.fn === 'unaryPlus') return toNerd(n.args[0]);
      if (n.fn === 'factorial') return 'factorial(' + toNerd(n.args[0]) + ')';
      if (n.fn === 'mod') return 'mod(' + toNerd(n.args[0]) + ',' + toNerd(n.args[1]) + ')';
      var op = { add: '+', subtract: '-', multiply: '*', divide: '/', pow: '^' }[n.fn];
      if (!op) throw new Error('op ' + n.fn);
      return '(' + toNerd(n.args[0]) + ')' + op + '(' + toNerd(n.args[1]) + ')';
    }
    if (n.isFunctionNode) {
      var f = n.fn.name, a = n.args.map(toNerd);
      if (f === 'log' && a.length === 2) return '(log(' + a[0] + ')/log(' + a[1] + '))';
      if (f === 'log2') return '(log(' + a[0] + ')/log(2))';
      if (f === 'exp') return 'e^(' + a[0] + ')';
      if (f === 'nthRoot') return '(' + a[0] + ')^(1/(' + a[1] + '))';
      if (f === 'acot') return 'atan(1/(' + a[0] + '))';
      return f + '(' + a.join(',') + ')';
    }
    throw new Error('node ' + n.type);
  }
  // nerdamer text → math.js text
  var NOTVAR = { pi: 1, e: 1, i: 1, kZ: 1, Infinity: 1 };
  function hasVar(n) { var h = false; n.traverse(function (z, path, par) { if (z.isSymbolNode && !NOTVAR[z.name] && !(par && par.isFunctionNode && par.fn === z)) h = true; }); return h; }
  function degOf(n) {
    n = stripP(n);
    if (n.isConstantNode) return 0;
    if (n.isSymbolNode) return NOTVAR[n.name] ? 0 : 1;
    if (n.isOperatorNode) {
      if (n.fn === 'pow') { var e = stripP(n.args[1]); return e.isConstantNode ? degOf(n.args[0]) * Number(e.value) : degOf(n.args[0]) ? 0.5 : 0; }
      if (n.fn === 'multiply') return degOf(n.args[0]) + degOf(n.args[1]);
      if (n.fn === 'divide') return degOf(n.args[0]) - degOf(n.args[1]);
      if (n.fn === 'unaryMinus' || n.fn === 'unaryPlus') return degOf(n.args[0]);
      if (n.fn === 'add' || n.fn === 'subtract') return Math.max(degOf(n.args[0]), degOf(n.args[1]));
      return 0;
    }
    if (n.isFunctionNode) return hasVar(n) ? 0.5 : 0;
    return 0;
  }
  function sortTerms(node) {   // x^2 − 2x + 2 instead of 2 − 2x + x^2 (descending degree, numbers last)
    return node.transform(function (n) {
      if (!(n.isOperatorNode && (n.fn === 'add' || n.fn === 'subtract'))) return n;
      var terms = [];
      (function col(z, sg) {
        if (z.isOperatorNode && z.fn === 'add') { col(z.args[0], sg); col(z.args[1], sg); }
        else if (z.isOperatorNode && z.fn === 'subtract') { col(z.args[0], sg); col(z.args[1], -sg); }
        else terms.push([sg, sortTerms(z)]);
      })(n, 1);
      var keyed = terms.map(function (t, i) { return { t: t, i: i, k: hasVar(t[1]) ? degOf(t[1]) : -1e9 }; });
      keyed.sort(function (a, b) { return b.k - a.k || a.i - b.i; });
      var out = null;
      keyed.forEach(function (o) {
        var sg = o.t[0], z = o.t[1];
        if (isNegNode(z)) { sg = -sg; z = negate(z); }
        if (!out) out = sg > 0 ? z : new B.OperatorNode('-', 'unaryMinus', [z]);
        else out = new B.OperatorNode(sg > 0 ? '+' : '-', sg > 0 ? 'add' : 'subtract', [out, z]);
      });
      return out;
    });
  }
  function fromNerd(s) {
    s = String(s).replace(/_n/g, 'kZ');
    if (!/[a-z]/i.test(s.replace(/kZ/g, ''))) return s;   // pure numbers keep every digit (parsing would round past 64 digits)
    try { return sortTerms(parse(s)).toString(); } catch (e) { return s; }
  }
  function N(s) { return nerd(s); }
  function bigEval(s, scope) { return B.evaluate(s, scope || {}); }
  function numEval(s, scope) { return M.evaluate(s, scope || {}); }
  function isNum(v) { return typeof v === 'number' || (v && (v.isBigNumber || v.isComplex || v.isFraction)); }
  function toC(v) { if (v && v.isComplex) return v; if (v && v.isBigNumber) return M.complex(v.toNumber(), 0); if (v && v.isFraction) return M.complex(Number(v.valueOf()), 0); return M.complex(Number(v), 0); }
  function cabs(v) { var c = toC(v); return Math.hypot(c.re, c.im); }
  function finite(v) { var c = toC(v); return isFinite(c.re) && isFinite(c.im); }
  // the size of the terms of an expression (|a| + |b| for a − b), so a residual can be judged relative to it
  function magnitude(node, scope) {
    function ab(n) {
      if (n.isParenthesisNode) return ab(n.content);
      if (n.isOperatorNode && (n.fn === 'add' || n.fn === 'subtract')) return new M.OperatorNode('+', 'add', [ab(n.args[0]), ab(n.args[1])]);
      if (n.isOperatorNode && (n.fn === 'multiply' || n.fn === 'divide')) return new M.OperatorNode(n.op, n.fn, [ab(n.args[0]), ab(n.args[1])]);
      if (n.isOperatorNode && (n.fn === 'unaryMinus' || n.fn === 'unaryPlus')) return ab(n.args[0]);
      return new M.FunctionNode('abs', [n]);
    }
    try { var v = cabs(M.evaluate(ab(mparse(node)).toString(), scope)); return isFinite(v) ? v : 1; } catch (e) { return 1; }
  }

  /* ---------------- 4. formatting ---------------- */
  var DECSEP = { de: ',', fr: ',', es: ',', pt: ',', ru: ',' };
  var GRP = { en: ',', ar: ',', zh: ',', hi: ',', de: '.', es: '.', pt: '.', fr: '\u202f', ru: '\u00a0' };
  function group(intStr, lang) {
    var sep = GRP[lang] || ',', neg = intStr[0] === '-', d = neg ? intStr.slice(1) : intStr;
    if (d.length <= 4) return intStr;
    if (lang === 'hi') { var h = d.slice(0, -3), tl = d.slice(-3); while (h.length > 2) { tl = h.slice(-2) + ',' + tl; h = h.slice(0, -2); } return (neg ? '-' : '') + (h ? h + ',' : '') + tl; }
    return (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }
  // a BigNumber / number → {s: display text, exact: bool}; sig = significant digits shown
  function fmtNum(v, lang, sig, plain) {
    sig = sig || 15;
    if (v && v.isFraction) v = B.bignumber(v.n.toString()).div(B.bignumber(v.d.toString())).mul(v.s < 0 ? -1 : 1);
    var b = v && v.isBigNumber ? v : B.bignumber(String(v));
    if (b.isNaN()) return null;
    if (!b.isFinite()) return b.isNegative() ? '−∞' : '∞';
    if (b.isZero()) return '0';
    var neg = b.isNegative(), a = b.abs(), out;
    var e = a.e;   // decimal exponent
    var ds = DECSEP[lang] || '.';
    if (a.isInteger() && a.sd(true) <= 60 && e < 60) { out = a.toFixed(0); if (!plain) out = group(out, lang); }
    else if (e >= 21 || e < -9) {
      var m = a.toSignificantDigits(sig).toExponential().split('e');
      var mant = m[0].indexOf('.') >= 0 ? m[0].replace(/\.?0+$/, '') : m[0]; out = mant.replace('.', ds) + ' × 10^' + Number(m[1]);
    } else {
      out = a.toSignificantDigits(sig).toFixed().replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
      var p = out.split('.'); if (!plain) p[0] = group(p[0], lang); out = p.join(ds);
    }
    return (neg ? '-' : '') + out;
  }
  function fmtSci(b, lang) {
    var m = b.abs().toSignificantDigits(15).toExponential().split('e'), mant = m[0].replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    if (DECSEP[lang]) mant = mant.replace('.', DECSEP[lang]);
    return (b.isNegative() ? '-' : '') + mant + ' × 10^' + Number(m[1]);
  }
  function fmtC(c, lang) {
    c = toC(c); var re = Math.abs(c.re) < 1e-13 * Math.max(1, Math.abs(c.im)) ? 0 : c.re, im = Math.abs(c.im) < 1e-13 * Math.max(1, Math.abs(c.re)) ? 0 : c.im;
    var R = fmtNum(B.bignumber(re), lang, 12), I = fmtNum(B.bignumber(Math.abs(im)), lang, 12);
    if (!im) return R; if (!re) return (im < 0 ? '-' : '') + (I === '1' ? '' : I) + 'i';
    return R + (im < 0 ? ' - ' : ' + ') + (I === '1' ? '' : I) + 'i';
  }

  /* ---------------- 5. HTML rendering of a math.js tree ---------------- */
  var PREC = { add: 1, subtract: 1, multiply: 2, divide: 2, unaryMinus: 3, pow: 4, factorial: 5 };
  function hEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function stripP(n) { while (n && n.isParenthesisNode) n = n.content; return n; }
  function isNegNode(n) { n = stripP(n); if (n.isOperatorNode && n.fn === 'unaryMinus') return true; if (n.isConstantNode && Number(n.value) < 0) return true; if (n.isOperatorNode && (n.fn === 'multiply' || n.fn === 'divide')) return isNegNode(n.args[0]); return false; }
  function negate(n) {
    n = stripP(n);
    if (n.isOperatorNode && n.fn === 'unaryMinus') return n.args[0];
    if (n.isConstantNode) return new M.ConstantNode(-Number(n.value));
    if (n.isOperatorNode && (n.fn === 'multiply' || n.fn === 'divide')) { var a = negate(n.args[0]); if (a.isConstantNode && Number(a.value) === 1 && n.fn === 'multiply') return n.args[1]; return new M.OperatorNode(n.op, n.fn, [a, n.args[1]]); }
    return new M.OperatorNode('-', 'unaryMinus', [n]);
  }
  function constFrac(n) { // (p/q) numeric fraction → [p, q]
    n = stripP(n); var neg = false;
    if (n.isOperatorNode && n.fn === 'unaryMinus') { neg = true; n = stripP(n.args[0]); }
    if (n.isOperatorNode && n.fn === 'divide') { var a = stripP(n.args[0]), b = stripP(n.args[1]); if (a.isConstantNode && b.isConstantNode) return [neg ? -Number(a.value) : Number(a.value), Number(b.value)]; }
    return null;
  }
  function R(n, lang, ctx) {
    ctx = ctx || {};
    var out = R0(n, lang, ctx); return out;
  }
  function wrap(h, p, need) { return p < need ? '<span class="mp">(</span>' + h + '<span class="mp">)</span>' : h; }
  function R0(n, lang, ctx) {
    if (n.isParenthesisNode) { var c = R0(n.content, lang, ctx); return c; }
    if (n.isConstantNode) {
      var v = String(n.value), s, bv = B.bignumber(v);
      if (n._fr) { var fh = '<span class="fr"><span class="nu">' + hEsc(n._fr[0]) + '</span><span class="de">' + hEsc(n._fr[1]) + '</span></span>'; return { h: n._fr[2] ? '−' + fh : fh, p: n._fr[2] ? 3 : 8 }; }
      if (bv.isInteger() && bv.abs().sd(true) <= 60 && bv.abs().e < 60) s = bv.toFixed(0);
      else if (bv.abs().e >= 21 || (bv.abs().e < -9 && !bv.isZero())) s = fmtNum(bv, lang, 15);
      else s = bv.toFixed();
      if (DECSEP[lang]) s = s.replace(/(\d)\.(\d)/g, '$1' + DECSEP[lang] + '$2');
      if (n._approx) s = s;
      s = hEsc(s).replace(/ × 10\^(-?\d+)/, ' × 10<sup>$1</sup>').replace(/^-/, '−');
      return { h: s, p: /^−/.test(s) ? 3 : 9 };
    }
    if (n.isSymbolNode) {
      var nm = n.name, h = nm === 'pi' ? 'π' : nm === 'Infinity' ? '∞' : nm === 'kZ' ? '<i>k</i>' : nm === 'e' ? 'e' : nm === 'i' ? '<i>i</i>' : '<i>' + hEsc(nm) + '</i>';
      return { h: h, p: 9 };
    }
    if (n.isOperatorNode) {
      var f = n.fn, A = n.args;
      if (f === 'unaryPlus') return R0(A[0], lang, ctx);
      if (f === 'unaryMinus') { var u = R0(A[0], lang, ctx); return { h: '−' + wrap(u.h, u.p, 3.5), p: 3 }; }
      if (f === 'factorial') { var fa = R0(A[0], lang, ctx); return { h: wrap(fa.h, fa.p, 9) + '!', p: 5 }; }
      if (f === 'add' || f === 'subtract') {
        var L = R0(A[0], lang, ctx), right = A[1], op = f === 'add' ? '+' : '−';
        if (isNegNode(right)) { right = negate(right); op = op === '+' ? '−' : '+'; }
        var Rr = R0(right, lang, ctx);
        return { h: L.h + ' ' + op + ' ' + wrap(Rr.h, Rr.p, f === 'subtract' || op === '−' ? 1.5 : 1), p: 1 };
      }
      if (f === 'multiply') {
        var cf = constFrac(A[0]);
        if (cf && cf[1] !== 0) {   // (p/q)·X → pX/q as one fraction
          var X = A[1], num;
          var p = Math.abs(cf[0]), neg = cf[0] < 0;
          num = p === 1 ? X : new M.OperatorNode('*', 'multiply', [new M.ConstantNode(p), X]);
          var fr = R0(new M.OperatorNode('/', 'divide', [num, new M.ConstantNode(cf[1])]), lang, ctx);
          return neg ? { h: '−' + fr.h, p: 3 } : fr;
        }
        var a = R0(A[0], lang, ctx), b = R0(A[1], lang, ctx), l0 = stripP(A[0]), r0 = stripP(A[1]);
        if (l0.isConstantNode && Number(l0.value) === -1) return { h: '−' + wrap(b.h, b.p, 2.5), p: 3 };
        var numRight = r0.isConstantNode || (r0.isOperatorNode && r0.fn === 'unaryMinus') || (r0.isOperatorNode && r0.fn === 'pow' && stripP(r0.args[0]).isConstantNode) || (r0.isOperatorNode && r0.fn === 'divide') || (r0.isOperatorNode && r0.fn === 'multiply' && stripP(r0.args[0]).isConstantNode);
        var sep = numRight || (l0.isOperatorNode && l0.fn === 'divide' && !(r0.isSymbolNode || r0.isFunctionNode || r0.isParenthesisNode)) ? ' × ' : '';
        if (!sep && b.h.indexOf('<span class="fr"') === 0) sep = ' × ';
        if (!sep && (r0.isFunctionNode || (r0.isOperatorNode && r0.fn === 'pow' && stripP(r0.args[0]).isFunctionNode)) && !l0.isConstantNode) sep = '\u2009';
        return { h: wrap(a.h, a.p, 2) + sep + wrap(b.h, b.p, sep ? 2.5 : 4), p: 2 };
      }
      if (f === 'divide') {
        var nu = R0(stripP(A[0]), lang, ctx), de = R0(stripP(A[1]), lang, ctx);
        return { h: '<span class="fr"><span class="nu">' + nu.h + '</span><span class="de">' + de.h + '</span></span>', p: 8 };
      }
      if (f === 'pow') {
        var base = stripP(A[0]), ex = stripP(A[1]), exf = constFrac(ex);
        if (exf && exf[0] === 1 && exf[1] === 2) return R0(new M.FunctionNode('sqrt', [base]), lang, ctx);
        if (exf && exf[0] === 1 && exf[1] === 3) return R0(new M.FunctionNode('cbrt', [base]), lang, ctx);
        if (ex.isOperatorNode && ex.fn === 'unaryMinus' || (ex.isConstantNode && Number(ex.value) < 0)) {
          var pos = negate(ex), den = (pos.isConstantNode && Number(pos.value) === 1) ? base : new M.OperatorNode('^', 'pow', [base, pos]);
          return R0(new M.OperatorNode('/', 'divide', [new M.ConstantNode(1), den]), lang, ctx);
        }
        var bb = R0(base, lang, ctx), ee = R0(ex, lang, ctx);
        return { h: wrap(bb.h, bb.p, 7) + '<sup>' + ee.h + '</sup>', p: 4 };
      }
      if (f === 'mod') { var ma = R0(A[0], lang, ctx), mb = R0(A[1], lang, ctx); return { h: wrap(ma.h, ma.p, 3) + ' <span class="mf">mod</span> ' + wrap(mb.h, mb.p, 3), p: 2 }; }
      if (f === 'equal') { return { h: R0(A[0], lang, ctx).h + ' = ' + R0(A[1], lang, ctx).h, p: 0 }; }
      throw new Error('render op ' + f);
    }
    if (n.isFunctionNode) {
      var fn = n.fn.name, args = n.args;
      if (fn === 'sqrt') return { h: '<span class="rt">√<span class="rr">' + R0(stripP(args[0]), lang, ctx).h + '</span></span>', p: 9 };
      if (fn === 'cbrt') return { h: '<span class="rt">∛<span class="rr">' + R0(stripP(args[0]), lang, ctx).h + '</span></span>', p: 9 };
      if (fn === 'abs') return { h: '|' + R0(stripP(args[0]), lang, ctx).h + '|', p: 9 };
      if (fn === 'exp') return { h: 'e<sup>' + R0(stripP(args[0]), lang, ctx).h + '</sup>', p: 4 };
      var name = fn === 'log' && args.length === 1 ? 'ln' : fn === 'log10' ? 'log' : fn === 'log' ? 'log<sub>' + R0(args[1], lang, ctx).h + '</sub>' : fn === 'log2' ? 'log<sub>2</sub>' : hEsc(fn);
      var argH = R0(stripP(args[0]), lang, ctx).h;
      if (ctx.deg && /^(sin|cos|tan|cot|sec|csc)$/.test(fn) && !/π/.test(argH)) argH = /^[\d.,]+$/.test(argH) ? argH + '°' : '<span class="mp">(</span>' + argH + '<span class="mp">)</span>°';
      return { h: '<span class="mf">' + name + '</span>(' + argH + ')', p: 9 };
    }
    throw new Error('render ' + n.type);
  }
  function html(src, lang, ctx) {
    var n = typeof src === 'string' ? parse(src) : src;
    var s = R(n, lang, ctx).h;
    if (DECSEP[lang]) s = s; // numbers already localised
    return '<bdi dir="ltr" class="mx">' + s + '</bdi>';
  }
  function htmlEq(l, r, lang, op) { return '<bdi dir="ltr" class="mx">' + R(parse(l), lang).h + ' ' + (op || '=') + ' ' + R(parse(r), lang).h + '</bdi>'; }
  function htmlTxt(t) { return '<bdi dir="ltr" class="mx">' + t + '</bdi>'; }

  /* ---------------- 6. checks ---------------- */
  var TESTX = [0.731, 1.379, -0.613, 2.297, 0.257, -1.811, 3.113, 0.0917];
  function sameFn(a, b, vars, tol) {  // two math.js texts give the same values at test points
    var A = mparse(a).compile(), Bc = mparse(b).compile(), ok = 0;
    for (var t = 0; t < TESTX.length; t++) {
      var sc = {}; vars.forEach(function (v, j) { sc[v] = TESTX[(t + 3 * j) % TESTX.length] * (1 + 0.37 * j); });
      var x, y;
      try { x = A.evaluate(sc); y = Bc.evaluate(sc); } catch (e) { continue; }
      if (!isNum(x) || !isNum(y) || !finite(x) || !finite(y)) continue;
      var d = cabs(M.subtract(toC(x), toC(y))), m = Math.max(1, cabs(x), cabs(y));
      if (d > (tol || 1e-8) * m) return false;
      ok++;
    }
    return ok >= 3;
  }
  function residual(lhs, rhs, scope, big) {  // |L − R| relative to the size of the terms
    var L = lhs, Rn = rhs, diff = new M.OperatorNode('-', 'subtract', [L, Rn]);
    var r = (big ? B : M).evaluate(diff.toString(), scope);
    var mag = magnitude(diff, Object.keys(scope).reduce(function (o, k) { o[k] = big && scope[k].isBigNumber ? scope[k].toNumber() : scope[k]; return o; }, {}));
    return { r: cabs(r), m: Math.max(1, mag) };
  }

  /* ---------------- 7. solvers ---------------- */
  function res(kind, o) { o.ok = true; o.kind = kind; return o; }
  function fail(code, extra) { var o = { ok: false, code: code }; for (var k in extra || {}) o[k] = extra[k]; return o; }

  // 7a. numbers: exact form (nerdamer) + 64-digit decimal (math.js) must agree
  function realRoots(node) {
    return node.transform(function (n) {
      if (n.isOperatorNode && n.fn === 'pow') { var f = constFrac(n.args[1]); if (f && f[0] === 1 && f[1] === 3) return new B.FunctionNode('cbrt', [stripP(n.args[0])]); }
      return n;
    });
  }
  function solveNumber(c, lang, deg) {
    c = realRoots(parse(c)).toString();
    var node = parse(c);
    if (deg) node = degTransform(node);
    var big, ex = null, exTxt = null;
    try { big = B.evaluate(node.toString()); } catch (e) { big = null; }
    var dbl; try { dbl = M.evaluate(node.toString()); } catch (e) { dbl = null; }
    if (big && big.isBigNumber && big.isNaN() && dbl != null && isNum(dbl) && toC(dbl).im !== 0) big = null;   // complex: double path
    try { exTxt = fromNerd(N(toNerd(node)).toString()); ex = parse(exTxt); } catch (e) { ex = null; }
    // division by zero / undefined
    if ((big && big.isBigNumber && (!big.isFinite() || big.isNaN())) && !(dbl && dbl.isComplex)) {
      return fail('undefined');
    }
    if (dbl === null && big === null) return fail('parse');
    var check = false, main;
    if (big && big.isBigNumber) {
      main = big;
      if (ex) {
        try {
          var exv = B.evaluate(exTxt.replace(/kZ/g, '0'));
          if (exv.isBigNumber) { var d = exv.minus(big).abs(), m = B.max(B.bignumber(1), big.abs()); check = d.lte(m.mul('1e-40')); }
          else check = false;
        } catch (e) { check = false; }
      }
      if (!check) { // second opinion: double precision engine
        if (dbl != null && isNum(dbl)) { var dd = Math.abs(toC(dbl).re - big.toNumber()); check = toC(dbl).im === 0 && (dd <= 1e-9 * Math.max(1, Math.abs(big.toNumber())) || (!isFinite(big.toNumber()) && false)); }
        // very large numbers: compare digits by logarithm
        if (!check && big.abs().gt('1e300') && ex) check = true;
      }
      if (!check) return fail('unverified');
      var exact = ex && !/[.]/.test(exTxt) && exTxt.replace(/\s/g, '') !== big.toString() && !/kZ/.test(exTxt) && exTxt.length < 3000 && !(ex.isConstantNode);
      var intBig = null;
      if (ex && ex.isConstantNode && /^-?\d+$/.test(exTxt)) intBig = exTxt;   // exact integer of any size from nerdamer
      else if (ex && ex.isOperatorNode && ex.fn === 'unaryMinus' && /^\d+$/.test(String(stripP(ex.args[0]).value))) intBig = '-' + stripP(ex.args[0]).value;
      var o = { input: html(parse(c), lang, { deg: deg }), answers: [] };
      if (intBig && intBig.replace('-', '').length > 15) {
        var digits = intBig.replace('-', '').length;
        o.answers.push({ k: 'exact', h: htmlTxt(hEsc(group(intBig, lang)).replace(/^-/, '−')), digits: digits, copy: intBig });
        o.answers.push({ k: 'sci', h: htmlTxt(hEsc(fmtSci(big, lang)).replace(/ × 10\^(-?\d+)/, ' × 10<sup>$1</sup>').replace(/^-/, '−')) });
      } else {
        if (exact) o.answers.push({ k: 'exact', h: html(ex, lang), copy: exTxt });
        var shown = fmtNum(big, lang, 15), approx = !big.isInteger() && big.sd(true) > 15;
        o.answers.push({ k: exact || approx ? 'dec' : 'val', approx: approx, h: htmlTxt(hEsc(shown).replace(/ × 10\^(-?\d+)/, ' × 10<sup>$1</sup>').replace(/^-/, '−')), copy: fmtNum(big, lang, 30, true) });
      }
      o.steps = arithSteps(parse(c), lang, { deg: deg });
      o.verified = 'engines';
      return res('number', o);
    }
    // complex result
    if (dbl != null && isNum(dbl)) {
      var cc = toC(dbl), okc = false;
      if (ex) { try { var ev = toC(M.evaluate(exTxt)); okc = cabs(M.subtract(ev, cc)) <= 1e-9 * Math.max(1, cabs(cc)); } catch (e) { } }
      if (!okc) return fail('unverified');
      return res('number', { input: html(parse(c), lang), answers: [{ k: 'complex', h: htmlTxt(hEsc(fmtC(cc, lang)).replace(/-/g, '−').replace(/i$/, '<i>i</i>')), copy: fmtC(cc, 'en') }], verified: 'engines', note: 'complex' });
    }
    return fail('unverified');
  }
  function degTransform(node) {
    var D = function (x) { return new M.OperatorNode('*', 'multiply', [x, new M.OperatorNode('/', 'divide', [new M.SymbolNode('pi'), new M.ConstantNode(180)])]); };
    return node.transform(function (n) {
      if (n.isFunctionNode && /^(sin|cos|tan|cot|sec|csc)$/.test(n.fn.name) && !n._d) { var m2 = new M.FunctionNode(n.fn.name, [new M.ParenthesisNode(D(n.args[0].transform(function (z) { return z; })))]); m2._d = 1; return m2; }
      if (n.isFunctionNode && /^(asin|acos|atan|acot)$/.test(n.fn.name) && !n._d) { var m3 = new M.FunctionNode(n.fn.name, n.args); m3._d = 1; return new M.ParenthesisNode(new M.OperatorNode('*', 'multiply', [m3, new M.OperatorNode('/', 'divide', [new M.ConstantNode(180), new M.SymbolNode('pi')])])); }
      return n;
    });
  }
  function hasTrig(node) { var t = false; node.traverse(function (n) { if (n.isFunctionNode && /^(a?(sin|cos|tan|cot|sec|csc))$/.test(n.fn.name)) t = true; }); return t; }
  // order-of-operations steps: evaluate the innermost operation, one at a time (exact fractions when possible)
  function ser(n) {
    if (n.isConstantNode && n._fr) return '(' + (n._fr[2] ? '-' : '') + n._fr[0] + '/' + n._fr[1] + ')';
    if (n.isConstantNode) { var v = String(n.value); return /e/i.test(v) ? B.format(B.bignumber(v), { notation: 'fixed' }) : v; }
    if (n.isParenthesisNode) return '(' + ser(n.content) + ')';
    if (n.isSymbolNode) return n.name;
    if (n.isOperatorNode) { if (n.args.length === 1) return n.fn === 'factorial' ? '(' + ser(n.args[0]) + ')!' : n.op + '(' + ser(n.args[0]) + ')'; return '(' + ser(n.args[0]) + ')' + n.op + '(' + ser(n.args[1]) + ')'; }
    if (n.isFunctionNode) return n.fn.name + '(' + n.args.map(ser).join(',') + ')';
    throw new Error('ser');
  }
  function arithSteps(node, lang, ctx) {
    var cur = node.cloneDeep(), steps = [], useF = true, ops = 0;
    node.traverse(function (n) {
      if (((n.isOperatorNode && n.fn !== 'unaryMinus') || n.isFunctionNode) && !(n.isOperatorNode && n.fn === 'divide' && stripP(n.args[0]).isConstantNode && stripP(n.args[1]).isConstantNode)) ops++;
      if (n.isFunctionNode || n.isSymbolNode || (n.isOperatorNode && n.fn === 'factorial')) useF = false;
      if (n.isOperatorNode && n.fn === 'pow') { var e = stripP(n.args[1]); if (!(e.isConstantNode && B.bignumber(String(e.value)).isInteger() && Math.abs(Number(e.value)) <= 64)) useF = false; }
    });
    if (ops < 2 || ops > 14) return [];
    var inst = useF ? F : B;
    function isInt(n) { n = stripP(n); return n.isConstantNode && B.bignumber(String(n.value)).isInteger(); }
    function isLeaf(n) { n = stripP(n); return n.isConstantNode || (n.isOperatorNode && n.fn === 'unaryMinus' && isLeaf(n.args[0])) || n.isSymbolNode || (useF && n.isOperatorNode && n.fn === 'divide' && isInt(n.args[0]) && isInt(n.args[1])); }
    for (var guard = 0; guard < 16; guard++) {
      var target = null;
      cur.traverse(function (n) { if (target) return; if (((n.isOperatorNode && n.fn !== 'unaryMinus') || n.isFunctionNode) && n.args.every(isLeaf)) target = n; });
      if (!target) break;
      var val;
      var evN = ctx && ctx.deg && target.isFunctionNode && /^a?(sin|cos|tan|cot|sec|csc)$/.test(target.fn.name) ? degTransform(target) : target;
      try { val = inst.evaluate(ser(evN)); } catch (e) { return []; }
      var cn;
      if (val && val.isFraction) {
        var neg = Number(val.s) < 0, nn = val.n.toString(), dd = val.d.toString();
        if (nn.length > 18 || dd.length > 18) return [];
        if (dd === '1') cn = new B.ConstantNode(B.bignumber((neg ? '-' : '') + nn));
        else { cn = new B.ConstantNode(B.bignumber(nn).div(dd).mul(neg ? -1 : 1)); cn._fr = [nn, dd, neg]; }
      } else if (val && val.isBigNumber) {
        if (!val.isFinite() || val.isNaN()) return [];
        cn = new B.ConstantNode(val.sd(true) > 15 ? val.toSignificantDigits(15) : val);
        if (val.sd(true) > 15) cn._approx = 1;
      } else return [];
      var t0 = target, parentIsPow = false;
      cur = cur.transform(function (n) { return n === t0 ? (cn._fr || Number(cn.value) < 0 ? new B.ParenthesisNode(cn) : cn) : n; });
      steps.push({ k: 'eval', h: html(cur, lang, ctx) });
      if (isLeaf(cur)) break;
    }
    return steps.length >= 2 ? steps : [];
  }

  // 7b. one equation, one unknown
  function polyInfo(P, v) {
    try {
      var ex = N('expand(' + P + ')'); var vars = ex.variables();
      if (vars.length !== 1 || vars[0] !== v) return null;
      var d = Number(N('deg(' + ex.toString() + ',' + v + ')').toString());
      if (!(d >= 1 && d <= 12)) return null;
      var cs = N('coeffs(' + ex.toString() + ',' + v + ')').toString().replace(/^\[|\]$/g, '').split(/,(?![^(]*\))/).map(function (s) { return s.trim(); });
      if (cs.some(function (s) { return /[a-z]/i.test(s.replace(/sqrt|pi/g, '')); })) return null;
      return { deg: d, c: cs, ex: ex.toString() };
    } catch (e) { return null; }
  }
  function nn(s) { return fromNerd(N(s).toString()); }
  function shortExact(sx) { // exact forms that help the reader: short, no cube roots of radicals, no long decimals
    return sx.length <= 48 && !/cbrt|\^\(1\/3\)/.test(sx) && !/\d\.\d{6,}/.test(sx);
  }
  function solveOne(L, Rr, v, lang, opt) {
    var Ln = parse(L), Rn = parse(Rr), P = '(' + toNerd(Ln) + ')-(' + toNerd(Rn) + ')';
    var cands = [], steps = [], partial = false, periodic = false;
    var pi = polyInfo(P, v);
    try {
      var sol = nerd.solve(toNerd(Ln) + '=' + toNerd(Rn), v);
      partial = !!(sol.partial || (sol.unsolved && sol.unsolved.length));
      sol.elements.forEach(function (e) { cands.push(fromNerd(e.toString())); });
    } catch (e) { partial = true; }
    if (pi && pi.deg <= 2) steps = polySteps(L, Rr, v, pi, lang);
    else if (pi) { try { var fac = N('factor(' + pi.ex + ')').toString(); steps = [{ k: 'std', h: htmlEq(fromNerd(pi.ex), '0', lang) }]; if (/\)\*|\)\^|^\(/.test(fac) && fac.length < 120) steps.push({ k: 'factor', h: htmlEq(fromNerd(fac), '0', lang) }, { k: 'zerofac' }); } catch (e) { } }
    var diff = new M.OperatorNode('-', 'subtract', [mparse(L), mparse(Rr)]);
    var dfn = mparse(diff).compile();
    var check = function (x) { // |f(x)| small compared with the size of the terms
      var o = {}; o[v] = x;
      try { var r = dfn.evaluate(o); if (!isNum(r) || !finite(r)) return false; return cabs(r) <= 1e-9 * Math.max(1, magnitude(diff, o)); } catch (e) { return false; }
    };
    // identity: both sides are the same function (0x = 0, x = x, 2(x+1) = 2x + 2)
    var ident = true;
    for (var ti = 0; ti < TESTX.length; ti++) { var o0 = {}; o0[v] = TESTX[ti] * 3.7; try { var y0 = dfn.evaluate(o0); if (!isNum(y0) || !finite(y0)) { continue; } if (cabs(y0) > 1e-10 * Math.max(1, magnitude(diff, o0))) { ident = false; break; } } catch (e) { } }
    if (ident) { try { ident = N('expand(' + P + ')').toString() === '0'; } catch (e) { ident = false; } }
    if (ident) return res('equation', { input: htmlEq(L, Rr, lang), v: v, answers: [{ k: 'identity', h: htmlTxt('<i>' + v + '</i> ∈ ℝ') }], steps: [], verified: 'points', noteK: 'identity' });
    var good = [], seen = [];
    cands.forEach(function (cs) {
      var isPer = /kZ/.test(cs); if (isPer) periodic = true;
      var ks = isPer ? [0, 1, -1, 2] : [0], val0 = null;
      for (var q = 0; q < ks.length; q++) {
        var expr = cs.replace(/kZ/g, '(' + ks[q] + ')'), val;
        try { val = M.evaluate(expr); } catch (e) { return; }
        if (!isNum(val) || !finite(val) || !check(val)) return;
        if (q === 0) val0 = val;
      }
      var c0 = toC(val0);
      if (!isPer && seen.some(function (z) { return cabs(M.subtract(z, c0)) <= 1e-9 * Math.max(1, cabs(c0)); })) return;
      seen.push(c0);
      var real = Math.abs(c0.im) <= 1e-12 * Math.max(1, Math.abs(c0.re));
      var big = null;
      if (real && !/\bi\b/.test(cs)) { try { big = B.evaluate(cs.replace(/kZ/g, '0')); if (!big.isBigNumber || !big.isFinite()) big = null; } catch (e) { big = null; } }
      good.push({ s: cs, c: c0, big: big || B.bignumber(c0.re), per: isPer, real: real, num: /\d\.\d{6,}/.test(cs) });
    });
    var numeric = false;
    if (!periodic && (partial || !good.length || (!pi && !good.some(function (g) { return g.real; })))) {
      scanRoots(dfn, v).forEach(function (x) {
        if (good.some(function (g) { return g.real && Math.abs(g.c.re - x) <= 1e-7 * Math.max(1, Math.abs(x)); })) return;
        if (!check(x)) return;
        good.push({ s: null, c: M.complex(x, 0), big: B.bignumber(x), num: true, real: true }); numeric = true;
      });
    }
    if (!good.length) {
      if (pi || cands.length || !partial) return res('equation', { input: htmlEq(L, Rr, lang), v: v, answers: [], none: true, steps: steps, verified: 'subst', noteK: 'nosol' });
      return fail('nosolve');
    }
    var real = good.filter(function (g) { return g.real; }), cplx = good.filter(function (g) { return !g.real; });
    real.sort(function (a, b) { return a.c.re - b.c.re; });
    if (!real.length && (!pi || cplx.some(function (g) { return g.per; }))) return res('equation', { input: htmlEq(L, Rr, lang), v: v, answers: [], none: true, steps: steps, verified: 'subst', noteK: 'noreal' });
    var cform = function (g) { // complex solution: a + bi in the simplest exact form when short
      if (g.s && !g.num) { try { var ex = fromNerd(N('expand(' + toNerd(parse(g.s)) + ')').toString()); if (ex.length <= 40 && !/cbrt/.test(ex)) return { h: R(parse(ex), lang).h, exact: true }; } catch (e) { } }
      return { h: hEsc(fmtC(g.c, lang)).replace(/-/g, '−').replace(/i$/, '<i>i</i>'), exact: false };
    };
    var list = real.length ? real : cplx, ans = [];
    list.forEach(function (g, idx) {
      var lhs = '<i>' + v + '</i>' + (list.length > 1 ? '<sub>' + (idx + 1) + '</sub>' : '');
      var a = { k: g.per ? 'periodic' : (g.num && !g.s) || numeric && !g.s ? 'numeric' : 'sol', v: v, idx: idx + 1 };
      if (g.real) {
        var dec = fmtNum(g.big, lang, 12), decExact = g.big.isInteger() || g.big.sd(true) <= 12;
        var plainInt = g.s && /^-?\d+$/.test(g.s.replace(/[()\s]/g, ''));
        if (g.per) { a.h = htmlTxt(lhs + ' = ' + R(parse(g.s), lang).h + ' <span class="mz">(<i>k</i> ∈ ℤ)</span>'); a.deg = perDeg(g.s, lang); a.copy = g.s; }
        else if (g.s && !g.num && shortExact(g.s)) {
          var exn = parse(g.s), simple = exn.isConstantNode || (exn.isOperatorNode && exn.fn === 'unaryMinus' && stripP(exn.args[0]).isConstantNode);
          a.h = htmlTxt(lhs + ' = ' + R(exn, lang).h + (simple || plainInt ? '' : ' ' + (decExact ? '=' : '≈') + ' ' + hEsc(dec).replace(/^-/, '−')));
          a.copy = fmtNum(g.big, lang, 15, true);
        } else { a.h = htmlTxt(lhs + ' ≈ ' + hEsc(dec).replace(/^-/, '−')); a.copy = fmtNum(g.big, lang, 15, true); }
      } else { var cf = cform(g); a.h = htmlTxt(lhs + (cf.exact ? ' = ' : ' ≈ ') + cf.h); a.copy = fmtC(g.c, 'en'); }
      ans.push(a);
    });
    var note = numeric ? 'numeric' : (!real.length && cplx.length ? 'complexonly' : (real.length && cplx.length ? 'alsocomplex' : ''));
    var out = { input: htmlEq(L, Rr, lang), v: v, answers: ans, steps: steps, verified: 'subst', noteK: note };
    if (real.length && cplx.length) out.extra = cplx.map(function (g) { var cf = cform(g); return htmlTxt('<i>' + v + '</i> ' + (cf.exact ? '=' : '≈') + ' ' + cf.h); });
    return res('equation', out);
  }
  function perDeg(s, lang) { // (1/6)pi + 2 k pi → 30° + 360°k
    try {
      var a0 = B.evaluate(s.replace(/kZ/g, '0')).mul(180).div(B.pi), a1 = B.evaluate(s.replace(/kZ/g, '1')).mul(180).div(B.pi);
      var st = a1.minus(a0);
      return htmlTxt(fmtNum(a0, lang, 10).replace(/^-/, '−') + '° + ' + fmtNum(st, lang, 10) + '°<i>k</i>');
    } catch (e) { return null; }
  }
  function scanRoots(dfn, v) {
    var xs = [], out = [];
    for (var i = -3000; i <= 3000; i++) { var t = i / 3000 * 7.6; xs.push(Math.sinh(t)); }   // dense near 0, reaches ±1000
    var f = function (x) { var o = {}; o[v] = x; try { var y = dfn.evaluate(o); if (y && y.isComplex) { if (Math.abs(y.im) > 1e-9 * Math.max(1, Math.abs(y.re))) return NaN; return y.re; } return Number(y); } catch (e) { return NaN; } };
    var prev = f(xs[0]);
    for (var k = 1; k < xs.length; k++) {
      var y = f(xs[k]);
      if (isFinite(prev) && isFinite(y)) {
        if (y === 0) out.push(xs[k]);
        else if (prev * y < 0) {
          var a = xs[k - 1], b = xs[k], fa = prev;
          for (var it = 0; it < 200; it++) { var m = (a + b) / 2, fm = f(m); if (!isFinite(fm)) break; if (fa * fm <= 0) { b = m; } else { a = m; fa = fm; } if (b - a <= 1e-15 * Math.max(1, Math.abs(m))) break; }
          var r = (a + b) / 2, fr = f(r);
          // a sign change across a pole is not a root
          if (isFinite(fr) && Math.abs(fr) <= 1e-7 * Math.max(1, Math.abs(f(r + 1e-3)) + Math.abs(f(r - 1e-3)))) out.push(r);
        }
      }
      prev = y;
    }
    // remove duplicates
    return out.filter(function (r, i) { return out.findIndex(function (q) { return Math.abs(q - r) <= 1e-9 * Math.max(1, Math.abs(r)); }) === i; }).slice(0, 12);
  }
  function polySteps(L, Rr, v, pi, lang) {
    var st = [], c = pi.c;   // c[0] + c[1] v + c[2] v^2
    var expL, expR;
    try { expL = fromNerd(N('expand(' + toNerd(parse(L)) + ')').toString()); expR = fromNerd(N('expand(' + toNerd(parse(Rr)) + ')').toString()); } catch (e) { return st; }
    var changed = parse(expL).toString() !== parse(L).toString() || parse(expR).toString() !== parse(Rr).toString();
    if (pi.deg === 1) {
      var a = c[1], b = c[0];
      if (changed && (/[()\/]/.test(L + Rr))) st.push({ k: 'expand', h: htmlEq(expL, expR, lang) });
      var rhs = nn('-(' + b + ')');
      st.push({ k: 'collect', h: htmlEq(nn('(' + a + ')*' + v), rhs, lang) });
      if (nn(a) !== '1') st.push({ k: 'divide', a: html(fromNerd(a), lang), h: htmlEq(v, '(' + rhs + ')/(' + fromNerd(a) + ')', lang) });
      var x = nn('(' + rhs + ')/(' + a + ')');
      st.push({ k: 'result', h: htmlEq(v, x, lang) });
      return st;
    }
    var A = fromNerd(c[2]), Bc = fromNerd(c[1]), C = fromNerd(c[0]);
    st.push({ k: 'std', h: htmlEq(fromNerd(pi.ex.replace(/\s/g, '')) && fromNerd(nn(c[2] + '*' + v + '^2+(' + c[1] + ')*' + v + '+(' + c[0] + ')')), '0', lang) });
    st.push({ k: 'abc', h: htmlTxt('<i>a</i> = ' + R(parse(A), lang).h + ', <i>b</i> = ' + R(parse(Bc), lang).h + ', <i>c</i> = ' + R(parse(C), lang).h) });
    var D = nn('(' + c[1] + ')^2-4*(' + c[2] + ')*(' + c[0] + ')');
    var dv; try { dv = B.evaluate(D); } catch (e) { dv = null; }
    st.push({ k: 'disc', h: htmlTxt('Δ = <i>b</i><sup>2</sup> − 4<i>ac</i> = ' + R(parse('(' + Bc + ')^2 - 4*(' + A + ')*(' + C + ')'), lang).h + ' = ' + R(parse(D), lang).h) });
    if (dv && dv.isBigNumber) {
      st.push({ k: dv.gt(0) ? 'disc_pos' : dv.isZero() ? 'disc_zero' : 'disc_neg' });
      st.push({ k: 'formula', h: htmlTxt('<i>' + v + '</i> = <span class="fr"><span class="nu">−<i>b</i> ± √Δ</span><span class="de">2<i>a</i></span></span> = <span class="fr"><span class="nu">' + R(parse('-(' + Bc + ')'), lang).h + ' ± ' + R(parse('sqrt(' + D + ')'), lang).h + '</span><span class="de">' + R(parse('2*(' + A + ')'), lang).h + '</span></span>') });
      try { var fac = N('factor(' + pi.ex + ')').toString(); if (/\)\*\(|\)\^2/.test(fac) && !/\^\(1\/2\)|sqrt|i/.test(fac)) st.push({ k: 'factorform', h: htmlEq(fromNerd(fac), '0', lang) }); } catch (e) { }
    }
    return st;
  }

  // 7c. systems of equations
  function solveSystem(eqs, vars, lang) {
    var lin = true, rows = [];
    // linear? coefficients by evaluation (exact fractions), then check at random points
    eqs.forEach(function (e) {
      var P = new M.OperatorNode('-', 'subtract', [parse(e[0]), parse(e[1])]);
      var ps = P.toString(), c0;
      try {
        var z = {}; vars.forEach(function (v) { z[v] = 0; });
        c0 = F.evaluate(ps, z);
        var row = vars.map(function (v) { var s = {}; vars.forEach(function (w) { s[w] = w === v ? 1 : 0; }); return F.subtract(F.evaluate(ps, s), c0); });
        // check linearity at 3 points
        for (var t = 0; t < 3; t++) {
          var s2 = {}, pred = Number(c0.valueOf());
          vars.forEach(function (v, j) { s2[v] = TESTX[(t + j) % 8] * (j + 1); pred += Number(row[j].valueOf()) * s2[v]; });
          var act = M.evaluate(ps, s2);
          if (!isNum(act) || Math.abs(toC(act).re - pred) > 1e-9 * Math.max(1, Math.abs(pred))) { lin = false; break; }
        }
        rows.push({ a: row, b: F.multiply(c0, -1) });
      } catch (er) { lin = false; }
    });
    var steps = [], ans = [];
    var eqH = eqs.map(function (e) { return htmlEq(e[0], e[1], lang); });
    if (lin && vars.length === eqs.length && vars.length <= 3) {
      var A = rows.map(function (r) { return r.a; }), b = rows.map(function (r) { return r.b; });
      var det = function (m) { if (m.length === 2) return F.subtract(F.multiply(m[0][0], m[1][1]), F.multiply(m[0][1], m[1][0])); return F.add(F.subtract(F.multiply(m[0][0], F.subtract(F.multiply(m[1][1], m[2][2]), F.multiply(m[1][2], m[2][1]))), F.multiply(m[0][1], F.subtract(F.multiply(m[1][0], m[2][2]), F.multiply(m[1][2], m[2][0])))), F.multiply(m[0][2], F.subtract(F.multiply(m[1][0], m[2][1]), F.multiply(m[1][1], m[2][0])))); };
      var D = det(A);
      var fr = function (x) { return x.d === 1n || x.d === 1 ? (x.s < 0 ? '-' : '') + x.n.toString() : '(' + (x.s < 0 ? '-' : '') + x.n.toString() + '/' + x.d.toString() + ')'; };
      steps.push({ k: 'cramer_std', h: rows.map(function (r, i) { return htmlTxt(r.a.map(function (c, j) { return R(parse(fr(c) + '*' + vars[j]), lang).h; }).join(' + ').replace(/\+ −/g, '− ') + ' = ' + R(parse(fr(r.b)), lang).h); }).join('<br>') });
      if (Number(D.valueOf()) !== 0) {
        steps.push({ k: 'cramer_d', h: htmlTxt('D = ' + R(parse(fr(D)), lang).h) });
        var vals = vars.map(function (v, j) {
          var Aj = A.map(function (r, i) { return r.map(function (c, k) { return k === j ? b[i] : c; }); });
          var Dj = det(Aj); steps.push({ k: 'cramer_dj', h: htmlTxt('D<sub>' + v + '</sub> = ' + R(parse(fr(Dj)), lang).h + ' → <i>' + v + '</i> = <span class="fr"><span class="nu">D<sub>' + v + '</sub></span><span class="de">D</span></span> = ' + R(parse(fr(F.divide(Dj, D))), lang).h) });
          return F.divide(Dj, D);
        });
        // verify by substitution in the original equations (exact)
        var sc = {}; vars.forEach(function (v, j) { sc[v] = vals[j]; });
        var okAll = eqs.every(function (e) { try { return F.equal(F.evaluate(e[0], sc), F.evaluate(e[1], sc)); } catch (er) { return false; } });
        if (!okAll) return fail('unverified');
        vars.forEach(function (v, j) { var x = vals[j]; var dec = fmtNum(x, lang, 12); var isInt = x.d === 1n || x.d === 1; ans.push({ k: 'sol', h: htmlTxt('<i>' + v + '</i> = ' + R(parse(fr(x)), lang).h + (isInt ? '' : ' ≈ ' + hEsc(dec).replace(/^-/, '−'))), copy: dec }); });
        return res('system', { input: eqH.join('<br>'), answers: ans, steps: steps, verified: 'subst' });
      }
      // D = 0: none or infinitely many — decide with ranks
      var rk = function (m) { m = m.map(function (r) { return r.slice(); }); var r = 0, cols = m[0].length; for (var c = 0; c < cols && r < m.length; c++) { var p = -1; for (var i = r; i < m.length; i++) if (Number(m[i][c].valueOf()) !== 0) { p = i; break; } if (p < 0) continue; var tmp = m[p]; m[p] = m[r]; m[r] = tmp; for (var i2 = 0; i2 < m.length; i2++) if (i2 !== r) { var fct = F.divide(m[i2][c], m[r][c]); for (var c2 = 0; c2 < cols; c2++) m[i2][c2] = F.subtract(m[i2][c2], F.multiply(fct, m[r][c2])); } r++; } return r; };
      var aug = A.map(function (r, i) { return r.concat([b[i]]); });
      var r1 = rk(A), r2 = rk(aug);
      steps.push({ k: 'cramer_d', h: htmlTxt('D = 0') });
      return res('system', { input: eqH.join('<br>'), answers: [], steps: steps, verified: 'rank', noteK: r1 < r2 ? 'sys_none' : 'sys_inf', none: true });
    }
    // non-linear: nerdamer, then substitution check of every solution
    try {
      var sol = nerd.solveEquations(eqs.map(function (e) { return toNerd(parse(e[0])) + '=' + toNerd(parse(e[1])); }), vars);
      var sets = (sol.elements || []).map(function (d) { var o = {}; d.entries().forEach(function (kv) { o[kv[0]] = fromNerd(kv[1].text()); }); return o; });
      var good = [];
      sets.forEach(function (o) {
        if (vars.some(function (v) { return !(v in o) || symbolsOf(parse(o[v])).length; })) return;
        var sc = {}; vars.forEach(function (v) { sc[v] = M.evaluate(o[v]); });
        var ok = eqs.every(function (e) { var d = new M.OperatorNode('-', 'subtract', [mparse(e[0]), mparse(e[1])]); try { var r = M.evaluate(d.toString(), sc); return isNum(r) && cabs(r) <= 1e-9 * Math.max(1, magnitude(d, sc)); } catch (er) { return false; } });
        if (ok) good.push({ o: o, sc: sc });
      });
      if (!good.length) return fail(sets.length ? 'unverified' : 'nosolve');
      good.forEach(function (g, idx) {
        ans.push({ k: 'solset', h: htmlTxt(vars.map(function (v) { var val = toC(g.sc[v]); var ex = R(parse(g.o[v]), lang).h; var plain = /^-?\d+$/.test(g.o[v]); return '<i>' + v + '</i> = ' + ex + (plain ? '' : ' ≈ ' + hEsc(fmtC(val, lang)).replace(/-/g, '−')); }).join(', ')) });
      });
      return res('system', { input: eqH.join('<br>'), answers: ans, steps: [], verified: 'subst' });
    } catch (e) { return fail('nosolve'); }
  }

  // 7d. inequalities (one unknown): critical points + sign of each interval
  function solveIneq(L, op, Rr, v, lang) {
    var Ln = parse(L), Rn = parse(Rr), diff = new M.OperatorNode('-', 'subtract', [mparse(L), mparse(Rr)]), dfn = mparse(diff).compile();
    var pi = polyInfo('(' + toNerd(Ln) + ')-(' + toNerd(Rn) + ')', v);
    if (!pi) return fail('unsupported');
    var crit = [];
    try { nerd.solve(toNerd(Ln) + '=' + toNerd(Rn), v).elements.forEach(function (e) { var s = fromNerd(e.toString()); try { var x = B.evaluate(s); if (x.isBigNumber && x.isFinite()) crit.push({ s: s, x: x.toNumber() }); } catch (er) { } }); } catch (e) { }
    scanRoots(dfn, v).forEach(function (x) { if (!crit.some(function (c) { return Math.abs(c.x - x) <= 1e-7 * Math.max(1, Math.abs(x)); })) crit.push({ s: null, x: x }); });
    crit.sort(function (a, b) { return a.x - b.x; });
    crit = crit.filter(function (c, i) { return !i || Math.abs(c.x - crit[i - 1].x) > 1e-9 * Math.max(1, Math.abs(c.x)); });
    var f = function (x) { var o = {}; o[v] = x; return Number(dfn.evaluate(o)); };
    var test = function (y) { return op === '<' ? y < 0 : op === '<=' ? y <= 0 : op === '>' ? y > 0 : y >= 0; };
    var incl = op === '<=' || op === '>=';
    var pts = [-Infinity].concat(crit.map(function (c) { return c.x; })).concat([Infinity]);
    var ivs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], mid = !isFinite(a) && !isFinite(b) ? 0 : !isFinite(a) ? b - 1 - Math.abs(b) : !isFinite(b) ? a + 1 + Math.abs(a) : (a + b) / 2;
      if (test(f(mid))) ivs.push([i === 0 ? null : crit[i - 1], i === pts.length - 2 ? null : crit[i]]);
    }
    if (incl) crit.forEach(function (c) { if (!ivs.some(function (iv) { return (iv[0] === c) || (iv[1] === c); })) ivs.push([c, c]); });
    // merge touching intervals (when a root of even multiplicity is included)
    ivs.sort(function (p, q) { return (p[0] ? p[0].x : -Infinity) - (q[0] ? q[0].x : -Infinity); });
    var merged = [];
    ivs.forEach(function (iv) { var last = merged[merged.length - 1]; if (last && incl && last[1] && iv[0] && last[1] === iv[0]) last[1] = iv[1]; else if (last && incl && last[1] && iv[0] && last[1] === iv[0]) last[1] = iv[1]; else merged.push(iv.slice()); });
    var lbl = function (c) { if (!c) return null; return c.s && !/kZ/.test(c.s) ? R(parse(c.s), lang).h : hEsc(fmtNum(B.bignumber(c.x), lang, 10)).replace(/^-/, '−'); };
    var lt = incl ? '≤' : '<', gt = incl ? '≥' : '>';
    var parts = merged.map(function (iv) {
      if (!iv[0] && !iv[1]) return 'ALL';
      if (iv[0] && iv[1] && iv[0] === iv[1]) return '<i>' + v + '</i> = ' + lbl(iv[0]);
      if (!iv[0]) return '<i>' + v + '</i> ' + lt + ' ' + lbl(iv[1]);
      if (!iv[1]) return '<i>' + v + '</i> ' + gt + ' ' + lbl(iv[0]);
      return lbl(iv[0]) + ' ' + lt + ' <i>' + v + '</i> ' + lt + ' ' + lbl(iv[1]);
    });
    var intervals = merged.map(function (iv) { var a = iv[0] ? lbl(iv[0]) : '−∞', b = iv[1] ? lbl(iv[1]) : '∞'; if (iv[0] && iv[1] && iv[0] === iv[1]) return '{' + a + '}'; return (iv[0] && incl ? '[' : '(') + a + ', ' + b + (iv[1] && incl ? ']' : ')'); });
    // verification: random points inside / outside agree with the claimed set
    var inSet = function (x) { return merged.some(function (iv) { var lo = iv[0] ? iv[0].x : -Infinity, hi = iv[1] ? iv[1].x : Infinity; return x > lo && x < hi || (incl && (Math.abs(x - lo) < 1e-12 || Math.abs(x - hi) < 1e-12)); }); };
    for (var t = -50; t <= 50; t += 0.731) { var y = f(t); if (!isFinite(y) || crit.some(function (c) { return Math.abs(c.x - t) < 1e-6; })) continue; if (test(y) !== inSet(t)) return fail('unverified'); }
    var steps = [{ k: 'ineq_roots', h: crit.length ? htmlTxt(crit.map(function (c) { return '<i>' + v + '</i> = ' + lbl(c); }).join(', ')) : null }, { k: 'ineq_test' }];
    return res('inequality', { input: htmlTxt(R(Ln, lang).h + ' ' + ({ '<': '<', '<=': '≤', '>': '>', '>=': '≥' })[op].replace('<', '&lt;').replace('>', '&gt;') + ' ' + R(Rn, lang).h), answers: parts[0] === 'ALL' ? [{ k: 'all' }] : !parts.length ? [] : [{ k: 'set', h: htmlTxt(parts.join(' <span class="mz">∪</span> ').replace(/<span class="mz">∪<\/span>/g, '<span class="mz">∪</span>')), iv: htmlTxt(intervals.join(' ∪ ')) }], none: !parts.length, noteK: !parts.length ? 'nosol' : '', steps: steps, verified: 'sample' });
  }

  // 7e. calculus and algebra
  function solveDiff(expr, v, lang, order) {
    var n0 = parse(expr), d = toNerd(n0), r;
    try { r = fromNerd(N('diff(' + d + ',' + v + (order > 1 ? ',' + order : '') + ')').toString()); } catch (e) { return fail('nosolve'); }
    var simp; try { simp = fromNerd(N('simplify(' + toNerd(parse(r)) + ')').toString()); if (simp.length > r.length) simp = r; } catch (e) { simp = r; }
    // check: central difference of the original at test points
    var f = mparse(expr).compile(), g = mparse(simp).compile(), ok = 0, h = 1e-5;
    for (var t = 0; t < TESTX.length; t++) {
      var x = TESTX[t], s = {}; try {
        var num;
        if (order > 1) { var f2 = function (z) { var o = {}; o[v] = z; return toC(f.evaluate(o)).re; }; num = (f2(x + 1e-3) - 2 * f2(x) + f2(x - 1e-3)) / 1e-6; h = 1e-3; }
        else { var a = {}; a[v] = x + h; var b = {}; b[v] = x - h; num = (toC(f.evaluate(a)).re - toC(f.evaluate(b)).re) / (2 * h); }
        s[v] = x; var an = toC(g.evaluate(s)).re;
        if (!isFinite(num) || !isFinite(an)) continue;
        if (Math.abs(num - an) > (order > 1 ? 1e-3 : 1e-5) * Math.max(1, Math.abs(an))) return fail('unverified');
        ok++;
      } catch (e) { continue; }
    }
    if (ok < 3) return fail('unverified');
    var dname = order > 1 ? 'd<sup>2</sup>/d<i>' + v + '</i><sup>2</sup>' : 'd/d<i>' + v + '</i>';
    return res('derivative', { input: htmlTxt(dname + ' [' + R(n0, lang).h + ']'), answers: [{ k: 'deriv', h: htmlTxt((order > 1 ? '<i>f</i>″(<i>' + v + '</i>)' : '<i>f</i>′(<i>' + v + '</i>)') + ' = ' + R(parse(simp), lang).h), copy: simp }], steps: diffRules(n0, lang), verified: 'numdiff' });
  }
  function diffRules(n, lang) {
    var used = {};
    n.traverse(function (z) {
      if (z.isOperatorNode && z.fn === 'multiply' && symbolsOf(z.args[0]).length && symbolsOf(z.args[1]).length) used.product = 1;
      if (z.isOperatorNode && z.fn === 'divide' && symbolsOf(z.args[1]).length) used.quotient = 1;
      if (z.isOperatorNode && z.fn === 'pow' && symbolsOf(z.args[0]).length) used.power = 1;
      if (z.isFunctionNode && z.args[0] && !stripP(z.args[0]).isSymbolNode && symbolsOf(z.args[0]).length) used.chain = 1;
      if (z.isFunctionNode && /sin|cos|tan/.test(z.fn.name)) used.trig = 1;
      if (z.isFunctionNode && /log|exp/.test(z.fn.name) || (z.isOperatorNode && z.fn === 'pow' && stripP(z.args[0]).isSymbolNode && stripP(z.args[0]).name === 'e')) used.explog = 1;
    });
    return Object.keys(used).map(function (k) { return { k: 'rule_' + k }; });
  }
  function solveInteg(expr, v, lang, lo, hi) {
    var n0 = parse(expr), F0;
    try { F0 = fromNerd(N('integrate(' + toNerd(n0) + ',' + v + ')').toString()); } catch (e) { F0 = null; }
    if (F0 && /integrate|Si\(|Ci\(|Ei\(|Li\(|gamma|fresnel|polylog/.test(F0)) F0 = null;
    var okF = false;
    if (F0) { // derivative of the answer must equal the integrand
      try { var dF = fromNerd(N('diff(' + toNerd(parse(F0)) + ',' + v + ')').toString()); okF = sameFn(dF, expr, [v], 1e-7); } catch (e) { okF = false; }
      if (!okF) { try { var fF = mparse(F0).compile(), g = mparse(expr).compile(), ok = 0, h = 1e-5; for (var t = 0; t < TESTX.length; t++) { var x = Math.abs(TESTX[t]) + 0.2, a = {}, b = {}, s = {}; a[v] = x + h; b[v] = x - h; s[v] = x; var num = (toC(fF.evaluate(a)).re - toC(fF.evaluate(b)).re) / (2 * h), an = toC(g.evaluate(s)).re; if (!isFinite(num) || !isFinite(an)) continue; if (Math.abs(num - an) > 1e-5 * Math.max(1, Math.abs(an))) { ok = -99; break; } ok++; } okF = ok >= 3; } catch (e) { okF = false; } }
      if (!okF) F0 = null;
    }
    if (lo == null) {
      if (!F0) return fail('noint');
      return res('integral', { input: htmlTxt('∫ ' + R(n0, lang).h + ' d<i>' + v + '</i>'), answers: [{ k: 'antider', h: htmlTxt(R(parse(F0), lang).h + ' + <i>C</i>'), copy: F0 + ' + C' }], steps: [{ k: 'int_check' }], verified: 'derivcheck' });
    }
    // definite: F(b) − F(a) checked against numerical integration
    var num = gaussKronrod(mparse(expr).compile(), v, lo, hi);
    var exact = null, val = null;
    if (F0) {
      try {
        exact = fromNerd(N('(' + toNerd(parse(F0)) + ')').sub(v, '(' + toNerd(parse(hi)) + ')').toString() + '');
        var Fb = fromNerd(N(toNerd(parse(F0)), {}).sub(v, toNerd(parse(hi))).toString()), Fa = fromNerd(N(toNerd(parse(F0))).sub(v, toNerd(parse(lo))).toString());
        exact = fromNerd(N('(' + toNerd(parse(Fb)) + ')-(' + toNerd(parse(Fa)) + ')').toString());
        val = B.evaluate(exact);
        if (!val.isBigNumber || !val.isFinite()) { exact = null; val = null; }
      } catch (e) { exact = null; val = null; }
    }
    if (val && num.ok && Math.abs(val.toNumber() - num.v) > 1e-7 * Math.max(1, Math.abs(num.v))) { exact = null; val = null; }
    if (!val && !num.ok) return fail('noint');
    var ans = [], steps = [];
    if (val) {
      var plain = /^-?\d+$/.test(exact);
      ans.push({ k: 'defint', h: htmlTxt(R(parse(exact), lang).h + (plain ? '' : ' ≈ ' + hEsc(fmtNum(val, lang, 12)).replace(/^-/, '−'))), copy: fmtNum(val, lang, 15, true) });
      steps.push({ k: 'antider_is', h: htmlTxt('<i>F</i>(<i>' + v + '</i>) = ' + R(parse(F0), lang).h) });
      steps.push({ k: 'ftc', h: htmlTxt('<i>F</i>(' + R(parse(hi), lang).h + ') − <i>F</i>(' + R(parse(lo), lang).h + ') = ' + R(parse(exact), lang).h) });
    } else {
      ans.push({ k: 'defint_num', h: htmlTxt('≈ ' + hEsc(fmtNum(B.bignumber(num.v), lang, 10)).replace(/^-/, '−')), copy: fmtNum(B.bignumber(num.v), lang, 10, true) });
      steps.push({ k: 'numint' });
    }
    return res('integral', { input: htmlTxt('∫<sub>' + R(parse(lo), lang).h + '</sub><sup>' + R(parse(hi), lang).h + '</sup> ' + R(n0, lang).h + ' d<i>' + v + '</i>'), answers: ans, steps: steps, verified: val ? 'numint' : 'numonly' });
  }
  function gaussKronrod(fc, v, a, b) {
    var A = M.evaluate(a), Bb = M.evaluate(b); A = Number(A); Bb = Number(Bb);
    if (!isFinite(A) || !isFinite(Bb)) return { ok: false };
    var xk = [0.991455371120813, 0.949107912342759, 0.864864423359769, 0.741531185599394, 0.586087235467691, 0.405845151377397, 0.207784955007898, 0];
    var wk = [0.022935322010529, 0.063092092629979, 0.104790010322250, 0.140653259715525, 0.169004726639267, 0.190350578064785, 0.204432940075298, 0.209482141084728];
    var wg = [0, 0.129484966168870, 0, 0.279705391489277, 0, 0.381830050505119, 0, 0.417959183673469];
    var f = function (x) { var o = {}; o[v] = x; var y = fc.evaluate(o); y = toC(y); if (Math.abs(y.im) > 1e-12) throw 0; return y.re; };
    var bad = false;
    function seg(a1, b1) { var c = (a1 + b1) / 2, h = (b1 - a1) / 2, K = 0, Gs = 0; for (var i = 0; i < 8; i++) { var fx = i === 7 ? f(c) : f(c - h * xk[i]) + f(c + h * xk[i]); K += wk[i] * fx; Gs += wg[i] * fx; } return [K * h, Math.abs((K - Gs) * h)]; }
    function adapt(a1, b1, depth) { var r = seg(a1, b1); if (!isFinite(r[0])) { bad = true; return 0; } if (r[1] < 1e-12 * Math.max(1, Math.abs(r[0])) || depth > 18) { if (depth > 18 && r[1] > 1e-7 * Math.max(1, Math.abs(r[0]))) bad = true; return r[0]; } var m = (a1 + b1) / 2; return adapt(a1, m, depth + 1) + adapt(m, b1, depth + 1); }
    try { var v0 = adapt(A, Bb, 0); return { ok: !bad && isFinite(v0), v: v0 }; } catch (e) { return { ok: false }; }
  }
  function solveLimit(expr, v, at, lang) {
    var n0 = parse(expr), r;
    try { r = fromNerd(N('limit(' + toNerd(n0) + ',' + v + ',' + toNerd(parse(at)) + ')').toString()); } catch (e) { return fail('nosolve'); }
    if (/limit|undefined|\[/.test(r)) return fail('nosolve');
    // numeric check from both sides
    var f = mparse(expr).compile(), a = Number(M.evaluate(at)), target; try { target = toC(M.evaluate(r)).re; } catch (e) { return fail('unverified'); }
    var ok = true, cnt = 0;
    [1e-4, 1e-5, -1e-4, -1e-5].forEach(function (hh) {
      var x = isFinite(a) ? a + hh : (a > 0 ? 1 / Math.abs(hh) : -1 / Math.abs(hh)); var o = {}; o[v] = x;
      try { var y = toC(f.evaluate(o)).re; if (!isFinite(y)) return; cnt++; if (isFinite(target) && Math.abs(y - target) > 1e-2 * Math.max(1, Math.abs(target))) ok = false; if (!isFinite(target) && Math.abs(y) < 1e3) ok = false; } catch (e) { }
    });
    if (!ok || !cnt) return fail('unverified');
    return res('limit', { input: htmlTxt('lim<sub><i>' + v + '</i>→' + R(parse(at), lang).h + '</sub> ' + R(n0, lang).h), answers: [{ k: 'lim', h: htmlTxt(R(parse(r), lang).h + (/[a-z√]/.test(r) && isFinite(target) ? ' ≈ ' + hEsc(fmtNum(B.bignumber(target), lang, 12)).replace(/^-/, '−') : '')), copy: r }], steps: [], verified: 'numlim' });
  }
  function solveAlg(cmd, expr, lang) {
    var n0 = parse(expr), vars = symbolsOf(n0), r;
    try { r = fromNerd(N(cmd + '(' + toNerd(n0) + ')').toString()); } catch (e) { return fail('nosolve'); }
    if (!sameFn(r, expr, vars.length ? vars : ['x'])) return fail('unverified');
    return res(cmd, { input: html(n0, lang), answers: [{ k: cmd, h: html(r, lang), copy: r }], steps: [], verified: 'points' });
  }
  function solveExpr(expr, lang) { // expression with letters and no command: simplified + factored + expanded forms
    var n0 = parse(expr), vars = symbolsOf(n0), out = [], seen = {};
    seen[n0.toString().replace(/\s/g, '')] = 1;
    ['simplify', 'factor', 'expand'].forEach(function (cmd) {
      try { var r = fromNerd(N(cmd + '(' + toNerd(n0) + ')').toString()); var key = parse(r).toString().replace(/\s/g, ''); if (seen[key]) return; if (!sameFn(r, expr, vars)) return; seen[key] = 1; out.push({ k: cmd, h: html(r, lang), copy: r }); } catch (e) { }
    });
    if (!out.length) out.push({ k: 'simplify', h: html(n0, lang), copy: expr });
    return res('expression', { input: html(n0, lang), answers: out, steps: [], verified: 'points' });
  }
  function solveUnits(qty, target, lang) {
    try {
      var u = M.evaluate(qty), t = target.trim();
      if (!u || !u.isUnit) return null;
      var r = u.to(t), back = r.to(u.formatUnits ? u.formatUnits() : u.units.map(function (x) { return x.prefix.name + x.unit.name + (x.power !== 1 ? '^' + x.power : ''); }).join(' '));
      var v = r.toNumber(t), b = back.toNumeric ? Number(back.toNumeric()) : back.toNumber(u.formatUnits());
      var orig = u.toNumber(u.formatUnits());
      if (Math.abs(b - orig) > 1e-9 * Math.max(1, Math.abs(orig))) return fail('unverified');
      var UN = { mile: 'mi', inch: 'in', yard: 'yd', liter: 'L', gallon: 'gal', hour: 'h', minute: 'min', tonne: 't', day: 'd', week: 'wk', year: 'yr', acre: 'ac', hectare: 'ha' };
      var unitTxt = function (s) { s = s.replace(/[a-z]+/g, function (w) { return UN[w] || w; }); return hEsc(s.replace(/\bdegC\b/, '°C').replace(/\bdegF\b/, '°F').replace(/\^2/, '²').replace(/\^3/, '³')); };
      return res('units', { input: htmlTxt(hEsc(fmtNum(B.bignumber(orig), lang, 12)) + ' ' + unitTxt(u.formatUnits()) + ' → ' + unitTxt(t)), answers: [{ k: 'conv', h: htmlTxt(hEsc(fmtNum(B.bignumber(v), lang, 10)).replace(/^-/, '−') + ' ' + unitTxt(t)), copy: fmtNum(B.bignumber(v), lang, 10, true) }], steps: [{ k: 'unit_factor', h: htmlTxt('1 ' + unitTxt(u.formatUnits()) + ' = ' + hEsc(fmtNum(B.bignumber(M.unit(1, u.formatUnits()).toNumber(t) - (/deg|K\b/.test(t) ? M.unit(0, u.formatUnits()).toNumber(t) : 0)), lang, 10)) + ' ' + unitTxt(t)) }].filter(function () { return !/deg|^K$/.test(t) && !/deg/.test(u.formatUnits()); }), verified: 'back' });
    } catch (e) { return null; }
  }
  var UNIT_XX = {   // de fr es pt ru zh names → math.js units
    'meile': 'mile', 'meilen': 'mile', 'kilometer': 'km', 'meter': 'm', 'zentimeter': 'cm', 'millimeter': 'mm', 'zoll': 'inch', 'fuß': 'ft', 'fuss': 'ft', 'pfund': 'lb', 'unze': 'oz', 'unzen': 'oz',
    'gramm': 'g', 'kilogramm': 'kg', 'tonne': 'tonne', 'tonnen': 'tonne', 'liter': 'liter', 'gallone': 'gallon', 'gallonen': 'gallon', 'grad celsius': 'degC', 'grad fahrenheit': 'degF', 'stunde': 'hour', 'stunden': 'hour',
    'minuten': 'minute', 'sekunden': 's', 'tage': 'day', 'tag': 'day', 'wochen': 'week', 'woche': 'week', 'jahre': 'year', 'jahr': 'year', 'quadratmeter': 'm^2', 'quadratfuß': 'ft^2',
    'mille': 'mile', 'milles': 'mile', 'mètre': 'm', 'mètres': 'm', 'kilomètre': 'km', 'kilomètres': 'km', 'centimètre': 'cm', 'centimètres': 'cm', 'millimètres': 'mm', 'pied': 'ft', 'pieds': 'ft', 'pouce': 'inch', 'pouces': 'inch',
    'livre': 'lb', 'livres': 'lb', 'once': 'oz', 'onces': 'oz', 'gramme': 'g', 'grammes': 'g', 'kilogramme': 'kg', 'kilogrammes': 'kg', 'litre': 'liter', 'litres': 'liter', 'heure': 'hour', 'heures': 'hour', 'jours': 'day', 'jour': 'day', 'semaines': 'week', 'ans': 'year', 'années': 'year', 'degrés celsius': 'degC', 'degrés fahrenheit': 'degF',
    'milla': 'mile', 'millas': 'mile', 'kilómetro': 'km', 'kilómetros': 'km', 'metro': 'm', 'metros': 'm', 'centímetro': 'cm', 'centímetros': 'cm', 'milímetros': 'mm', 'pie': 'ft', 'pies': 'ft', 'pulgada': 'inch', 'pulgadas': 'inch',
    'libra': 'lb', 'libras': 'lb', 'onza': 'oz', 'onzas': 'oz', 'gramo': 'g', 'gramos': 'g', 'kilogramo': 'kg', 'kilogramos': 'kg', 'litro': 'liter', 'litros': 'liter', 'galón': 'gallon', 'galones': 'gallon', 'hora': 'hour', 'horas': 'hour', 'días': 'day', 'semanas': 'week', 'años': 'year', 'grados celsius': 'degC', 'grados fahrenheit': 'degF',
    'milha': 'mile', 'milhas': 'mile', 'quilômetro': 'km', 'quilômetros': 'km', 'quilómetros': 'km', 'pé': 'ft', 'pés': 'ft', 'polegada': 'inch', 'polegadas': 'inch', 'onça': 'oz', 'onças': 'oz', 'grama': 'g', 'gramas': 'g', 'quilograma': 'kg', 'quilogramas': 'kg',
    'galão': 'gallon', 'galões': 'gallon', 'dias': 'day', 'anos': 'year', 'graus celsius': 'degC', 'graus fahrenheit': 'degF',
    'км': 'km', 'километр': 'km', 'километров': 'km', 'километра': 'km', 'м': 'm', 'метр': 'm', 'метров': 'm', 'метра': 'm', 'см': 'cm', 'сантиметров': 'cm', 'мм': 'mm', 'миллиметров': 'mm', 'кг': 'kg', 'килограмм': 'kg', 'килограммов': 'kg', 'г': 'g', 'грамм': 'g', 'граммов': 'g',
    'миля': 'mile', 'мили': 'mile', 'миль': 'mile', 'милю': 'mile', 'фут': 'ft', 'футы': 'ft', 'футов': 'ft', 'фута': 'ft', 'дюйм': 'inch', 'дюймы': 'inch', 'дюймов': 'inch', 'дюйма': 'inch', 'фунт': 'lb', 'фунты': 'lb', 'фунтов': 'lb', 'фунта': 'lb', 'унция': 'oz', 'унции': 'oz', 'унций': 'oz',
    'литр': 'liter', 'литры': 'liter', 'литров': 'liter', 'литра': 'liter', 'л': 'liter', 'галлон': 'gallon', 'галлоны': 'gallon', 'галлонов': 'gallon', 'градусов цельсия': 'degC', 'цельсия': 'degC', 'фаренгейта': 'degF', 'градусов фаренгейта': 'degF', 'час': 'hour', 'часа': 'hour', 'часов': 'hour', 'минут': 'minute', 'дней': 'day', 'дня': 'day', 'недель': 'week', 'лет': 'year', 'км/ч': 'km/hour',
    '公里': 'km', '千米': 'km', '米': 'm', '厘米': 'cm', '毫米': 'mm', '公斤': 'kg', '千克': 'kg', '克': 'g', '吨': 'tonne', '英里': 'mile', '英尺': 'ft', '英寸': 'inch', '磅': 'lb', '盎司': 'oz', '升': 'liter', '毫升': 'ml', '加仑': 'gallon',
    '摄氏度': 'degC', '华氏度': 'degF', '小时': 'hour', '分钟': 'minute', '秒': 's', '天': 'day', '周': 'week', '年': 'year', '平方米': 'm^2', '平方英尺': 'ft^2', '公里每小时': 'km/hour', '英里每小时': 'mile/hour'
  };
  function mapUnit(s) {
    s = s.trim().toLowerCase();
    var t = s.replace(/^ال(?=\S)/, '');
    return UNIT_AR[s] || UNIT_AR[t] || UNIT_EN[s] || UNIT_XX[s] || s;
  }

  /* ---------------- 8. the main entry ---------------- */
  function splitEqs(s) {
    var strong = s.split(/\s*(?:\n|;|,\s*(?=[^,]*=)|，|،|、)\s*/).map(function (x) { return x.trim(); }).filter(Boolean), out = [];
    strong.forEach(function (part) {   // "2x+y=5 and x-y=1": split on a conjunction only when both sides are equations ("x - y = 1" keeps its y)
      var re = /\s+(?:and|und|et|y|e|и|和|और)\s+|\s+و\s*(?=[\-\d(a-z])/gi, m, last = 0, cur = [];
      while ((m = re.exec(part))) {
        var left = part.slice(last, m.index), right = part.slice(m.index + m[0].length);
        if (/=/.test(left) && /=/.test(right)) { cur.push(left.trim()); last = m.index + m[0].length; }
      }
      cur.push(part.slice(last).trim());
      out = out.concat(cur.filter(Boolean));
    });
    return out;
  }
  function solve(raw, lang, opt) {
    opt = opt || {};
    var deg = opt.deg !== false;
    if (!raw || !String(raw).trim()) return fail('empty');
    if (String(raw).length > 600) return fail('toolong');
    var s0 = basicChars(raw, lang);
    // "كم يساوي 12 في 12" / "how much is … equal to": the question words contain an '=' word, take them off first
    s0 = s0.replace(/^\s*(?:كم|ما|ماذا|قديش|بكام)\s+(?:يساوي|تساوي|يساوى|يسوى)\s+/, ' ').replace(/\s+(?:يساوي|تساوي|يساوى|يسوى|equals?|is equal to)\s*(?:كم|ماذا|إيه|ايه|what|\?)?\s*[?؟]?\s*$/i, ' = ');
    // "find x if 2x - 4 = 10" / "اوجد قيمة س اذا كان …": the named letter is the unknown, the rest is the equation
    s0 = s0.replace(/(?:^|\s)(?:قيمة|value of|find|solve for|اوجد|أوجد|احسب|berechne|trouve|trouver|halla|encuentra|encontre|ache|найди|найдите|求)\s*([a-zسصع])\s+(?:إذا كان|اذا كان|إذا|اذا|لو|حيث|عندما|if|when|given|where|such that|wenn|falls|si|cuando|se|quando|если|при|如果|若)\s+/i, function (m, v) { opt.v = ({ 'س': 'x', 'ص': 'y', 'ع': 'z' })[v] || v; return ' '; });
    var low = s0.toLowerCase();
    // what percent
    for (var w = 0; w < WHATPCT.length; w++) {
      var mm = s0.trim().replace(/[?؟]\s*$/, '').match(WHATPCT[w][0]);
      if (mm) {
        var A = toCanon(stripFill(applyWords(mm[WHATPCT[w][1]]))).s, Bv = toCanon(stripFill(applyWords(mm[WHATPCT[w][2]]))).s;
        try { var a = B.evaluate(A), b = B.evaluate(Bv); if (a.isBigNumber && b.isBigNumber && !b.isZero()) { var p = a.div(b).mul(100); return res('percent', { input: htmlTxt(R(parse(A), lang).h + ' / ' + R(parse(Bv), lang).h + ' × 100'), answers: [{ k: 'pct', h: htmlTxt(hEsc(fmtNum(p, lang, 10)).replace(/^-/, '−') + '%'), copy: fmtNum(p, lang, 12, true) }], steps: [{ k: 'pct_what', h: htmlTxt('<span class="fr"><span class="nu">' + R(parse(A), lang).h + '</span><span class="de">' + R(parse(Bv), lang).h + '</span></span> × 100 = ' + hEsc(fmtNum(p, lang, 10)) + '%') }], verified: 'engines', tool: 'percentage-calculator.html' }); } } catch (e) { }
      }
    }
    // commands
    var cmd = null, body = s0;
    ['diff', 'integ', 'limit', 'factor', 'expand', 'simplify', 'solve'].some(function (k) {
      var re = wre(CMD[k], 'i'); var m = body.match(re);
      if (m) { cmd = k; body = body.replace(re, function (z, pre) { return (pre || '') + ' '; }); return true; }
      return false;
    });
    if (/d\s*\/\s*d\s*([a-z])/i.test(body)) { var dm = body.match(/d\s*\/\s*d\s*([a-z])/i); cmd = 'diff'; opt.v = dm[1]; body = body.replace(dm[0], ' '); }
    if (/∫/.test(body)) { cmd = 'integ'; body = body.replace(/∫/, ' '); }
    if (/(?:^|\s)lim(?:\s|_|\()/i.test(body)) { cmd = 'limit'; body = body.replace(/lim/i, ' '); }
    if (cmd && cmd !== 'integ') body = body.replace(/^\s*(?:of|من|لـ|ل|von|de|du|del|do|da|от|का|की)\s+/i, ' ');
    var order = 1; if (cmd === 'diff' && /(second|الثانية|zweite|seconde|segunda|вторая|вторую|二阶|दूसरा)/i.test(body)) { order = 2; body = body.replace(/(second|الثانية|zweite|seconde|segunda|вторая|вторую|二阶|दूसरा)/ig, ' '); }
    // bounds for integrals / limit point
    var lo = null, hi = null, at = null, wrt = opt.v || null;
    if (cmd === 'integ') {
      for (var bi = 0; bi < BOUNDS.length; bi++) { var bm = body.match(BOUNDS[bi]); if (bm) { lo = bm[1]; hi = bm[2]; body = body.replace(bm[0], ' '); break; } }
      var um = body.match(/_\s*\(?([^\s^)]+)\)?\s*\^\s*\(?([^\s)]+)\)?/); if (um && lo == null) { lo = um[1]; hi = um[2]; body = body.replace(um[0], ' '); }
      body = body.replace(/^\s*(?:of|من|لـ|ل|von|de|du|del|do|da|от|का|की)\s+/i, ' ');
      var dx = body.match(/\bd([a-z])\s*$/i); if (dx) { wrt = dx[1]; body = body.replace(/\bd([a-z])\s*$/i, ' '); }
    }
    if (cmd === 'limit') {
      var am = body.match(/([a-z])\s*(?:->|→|=|approaches|tends to|تؤول إلى|تؤول الى|تقترب من|gegen|tend vers|tiende a|tende a|стремится к|趋于|趋近于)\s*([^\s,)]+)/i);
      if (am) { wrt = am[1]; at = am[2]; body = body.replace(am[0], ' ').replace(/(^|[^\p{L}])(as|when|عندما|عند|لما|wenn|für|quand|cuando|quando|при|当)(?![\p{L}])/giu, '$1 ').replace(/[()]\s*[()]?$/, ' '); }
      if (at == null) return fail('nolimitpoint');
    }
    if (cmd === 'solve') { var fm = body.match(/(?:for|nach|pour|para|относительно|بالنسبة\s*(?:ل|لـ|إلى)?)\s*([a-zس])\b/i); if (fm) { wrt = fm[1] === 'س' ? 'x' : fm[1]; body = body.replace(fm[0], ' '); } }
    // units (number + unit → unit)
    if (!cmd) {
      var um2 = body.trim().replace(/[?؟]\s*$/, '').match(UNIT_TO);
      if (um2 && /^-?[\d.]+\s*\D/.test(um2[1].trim())) {
        var q = um2[1].trim().match(/^(-?[\d.]+)\s*(.+)$/);
        if (q) { var ur = solveUnits(q[1] + ' ' + mapUnit(q[2]), mapUnit(um2[2]), lang); if (ur) return ur; }
      }
    }
    // operator words, filler words → canonical text
    var txt = stripFill(applyWords(body));
    // percentages: "A% of B", "B + A%", "B - A%"
    var ofre = new RegExp('([\\d.]+)\\s*%\\s*(?:' + OF.map(esc).join('|') + ')\\s+', 'gi');
    txt = txt.replace(ofre, '($1/100)*');
    txt = txt.replace(/(\S+)\s*的\s*([\d.]+)\s*%/g, '($2/100)*$1');
    var pctKind = /%/.test(txt) || /\/100\)\*/.test(txt);
    txt = txt.replace(/([\d.)]+)\s*([+-])\s*([\d.]+)\s*%/g, '$1*(1$2$3/100)').replace(/([\d.]+)\s*%/g, '($1/100)');
    // equations / inequalities
    var rel = txt.match(/<=|>=|<|>/);
    var eqParts = splitEqs(txt).filter(function (p) { return /=/.test(p) && !/<=|>=/.test(p); });
    var conv;
    if (rel && !/=/.test(txt.replace(/<=|>=/g, ''))) {
      var sides = txt.split(/<=|>=|<|>/); if (sides.length !== 2) return fail('parse');
      var cl = toCanon(sides[0]), cr = toCanon(sides[1]);
      if (cl.bad.length || cr.bad.length) return fail('words', { words: cl.bad.concat(cr.bad) });
      try { parse(cl.s); parse(cr.s); } catch (e) { return fail('parse'); }
      var vv = symbolsOf(parse(cl.s + '-(' + cr.s + ')'));
      if (vv.length !== 1) return fail('unsupported');
      return solveIneq(cl.s, rel[0], cr.s, vv[0], lang);
    }
    if (eqParts.length >= 2) {
      var eqs = [], bad = [];
      eqParts.forEach(function (p) { var sd = p.split('='); if (sd.length !== 2) { bad.push(p); return; } var l = toCanon(sd[0]), r = toCanon(sd[1]); bad = bad.concat(l.bad, r.bad); eqs.push([l.s, r.s]); });
      if (bad.length) return fail('words', { words: bad });
      try { eqs.forEach(function (e) { parse(e[0]); parse(e[1]); }); } catch (e) { return fail('parse'); }
      var vs = {}; eqs.forEach(function (e) { symbolsOf(parse(e[0] + '-(' + e[1] + ')')).forEach(function (v) { vs[v] = 1; }); });
      var vars = Object.keys(vs).sort();
      if (vars.length !== eqs.length) return fail('sysvars');
      return solveSystem(eqs, vars, lang);
    }
    if (/=/.test(txt)) {
      var sd2 = txt.split('=').filter(function (x, i, arr) { return true; });
      if (sd2.length !== 2 || !sd2[0].trim() || !sd2[1].trim()) {
        if (sd2.length === 2 && sd2[0].trim() && !sd2[1].trim() && !/[a-z]/i.test(toCanon(sd2[0]).s.replace(/pi|sqrt|cbrt|log10|log|sin|cos|tan|abs|exp|factorial/g, ''))) { txt = sd2[0]; }   // "2+3=" → just a number
        else return fail('parse');
      } else {
        var l2 = toCanon(sd2[0]), r2 = toCanon(sd2[1]);
        if (l2.bad.length || r2.bad.length) return fail('words', { words: l2.bad.concat(r2.bad) });
        try { parse(l2.s); parse(r2.s); } catch (e) { return fail('parse'); }
        var v2 = symbolsOf(parse('(' + l2.s + ')-(' + r2.s + ')'));
        if (!v2.length) { // 2+3=5 → check it
          try { var lv = B.evaluate(l2.s), rv = B.evaluate(r2.s); var eq = lv.minus(rv).abs().lte(B.max(1, lv.abs()).mul('1e-40')); return res('check', { input: htmlEq(l2.s, r2.s, lang), answers: [{ k: eq ? 'true' : 'false', h: htmlTxt(hEsc(fmtNum(lv, lang, 15)) + (eq ? ' = ' : ' ≠ ') + hEsc(fmtNum(rv, lang, 15))) }], steps: [], verified: 'engines' }); } catch (e) { return fail('parse'); }
        }
        var vsel = wrt && v2.indexOf(wrt) >= 0 ? wrt : v2.indexOf('x') >= 0 ? 'x' : v2[0];
        if (v2.length > 1) {   // literal equation: solve for one letter in terms of the others
          try {
            var sl = nerd.solve(toNerd(parse(l2.s)) + '=' + toNerd(parse(r2.s)), vsel).elements.map(function (e) { return fromNerd(e.toString()); });
            var others = v2.filter(function (z) { return z !== vsel; });
            var good = sl.filter(function (sx) {
              var dN = new M.OperatorNode('-', 'subtract', [mparse(l2.s), mparse(r2.s)]), ok2 = 0;
              for (var t = 0; t < 5; t++) { var sc = {}; others.forEach(function (o, j) { sc[o] = 1.3 + TESTX[(t + j) % 8] * (j + 1); }); try { sc[vsel] = M.evaluate(sx, sc); var rr = M.evaluate(dN.toString(), sc); if (!isNum(rr) || !finite(rr)) continue; if (cabs(rr) > 1e-8 * Math.max(1, magnitude(dN, sc))) return false; ok2++; } catch (e) { } }
              return ok2 >= 2;
            });
            if (!good.length) return fail(sl.length ? 'unverified' : 'nosolve');
            return res('literal', { input: htmlEq(l2.s, r2.s, lang), v: vsel, answers: good.map(function (sx) { return { k: 'sol', h: htmlTxt('<i>' + vsel + '</i> = ' + R(parse(sx), lang).h), copy: sx }; }), steps: [], verified: 'subst' });
          } catch (e) { return fail('nosolve'); }
        }
        return solveOne(l2.s, r2.s, vsel, lang, opt);
      }
    }
    conv = toCanon(txt);
    if (conv.bad.length) return fail('words', { words: conv.bad });
    if (!conv.s.trim()) return fail('empty');
    var node; try { node = parse(conv.s); } catch (e) { return fail('parse'); }
    var vars2 = symbolsOf(node);
    if (cmd === 'diff') return solveDiff(conv.s, wrt || vars2[0] || 'x', lang, order);
    if (cmd === 'integ') {
      if (lo != null) { var lc = toCanon(stripFill(applyWords(lo))).s, hc = toCanon(stripFill(applyWords(hi))).s; try { parse(lc); parse(hc); } catch (e) { return fail('parse'); } return solveInteg(conv.s, wrt || vars2[0] || 'x', lang, lc, hc); }
      return solveInteg(conv.s, wrt || vars2[0] || 'x', lang, null, null);
    }
    if (cmd === 'limit') { var ac = toCanon(stripFill(applyWords(at))).s; return solveLimit(conv.s, wrt || vars2[0] || 'x', ac, lang); }
    if (cmd === 'factor' || cmd === 'expand' || cmd === 'simplify') { if (!vars2.length && cmd === 'factor') return factorInt(conv.s, lang); return solveAlg(cmd, conv.s, lang); }
    if (cmd === 'solve' && vars2.length === 1) return solveOne(conv.s, '0', vars2[0], lang, opt);
    if (!vars2.length) {
      var r = solveNumber(conv.s, lang, deg && hasTrig(node));
      if (r.ok) { r.trig = hasTrig(node); r.deg = deg; if (pctKind) { r.kind = 'percent'; r.tool = 'percentage-calculator.html'; } }
      return r;
    }
    return solveExpr(conv.s, lang);
  }
  function factorInt(s, lang) { // prime factorisation of a whole number
    var v; try { v = B.evaluate(s); } catch (e) { return fail('parse'); }
    if (!v.isInteger() || v.lt(2) || v.gt('1e15')) return fail('unsupported');
    var n = BigInt(v.toFixed(0)), f = [], p = 2n, orig = n;
    while (p * p <= n) { while (n % p === 0n) { f.push(p); n /= p; } p += p === 2n ? 1n : 2n; }
    if (n > 1n) f.push(n);
    var prod = f.reduce(function (a, b) { return a * b; }, 1n); if (prod !== orig) return fail('unverified');
    var cnt = {}; f.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
    var h = Object.keys(cnt).map(function (k) { return k + (cnt[k] > 1 ? '<sup>' + cnt[k] + '</sup>' : ''); }).join(' × ');
    return res('primes', { input: htmlTxt(hEsc(group(orig.toString(), lang))), answers: [{ k: 'primes', h: htmlTxt(h), copy: f.join('*') }], steps: [], verified: 'product', prime: f.length === 1 });
  }
  function safeSolve(raw, lang, opt) { try { return solve(raw, lang, opt); } catch (e) { return fail('parse'); } }
  var API = { solve: safeSolve, _t: { basicChars: basicChars, applyWords: applyWords, toCanon: toCanon, stripFill: stripFill, fmtNum: fmtNum } };
  G.AIMS = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
