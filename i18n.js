/* Calcrely — i18n loader
   Loads only the English base dictionary + the saved language file,
   instead of bundling all four languages in one file. Saves ~60-80% of
   translation payload on first load. */
window.I18N = {};
/* Safe HTML helpers (2 Jan 2027): translation strings may hold simple markup (<b>, <a>, <sup>, <bdi>).
   htmlText() turns markup into plain text without ever rendering it; setSafeHTML() renders only an allowlist
   of tags/attributes and drops everything else (no on* handlers, no javascript:/data: links). */
var SAFE_TAGS = {B:1, STRONG:1, I:1, EM:1, SUP:1, SUB:1, A:1, BDI:1, BR:1, SPAN:1, SMALL:1, CODE:1};
var SAFE_ATTR = {href:1, target:1, rel:1, dir:1, lang:1, 'class':1, title:1, style:1};
function htmlEsc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function htmlText(v){
  var s = v == null ? '' : String(v);
  if(s.indexOf('<') === -1 && s.indexOf('&') === -1) return s;
  return new DOMParser().parseFromString(s, 'text/html').documentElement.textContent || '';
}
function cleanNode(root){
  Array.prototype.slice.call(root.childNodes).forEach(function(n){
    if(n.nodeType === 3) return;
    if(n.nodeType !== 1){ n.parentNode.removeChild(n); return; }
    cleanNode(n);
    if(!SAFE_TAGS[n.tagName]){
      if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH)$/i.test(n.tagName)){ n.parentNode.removeChild(n); return; }
      while(n.firstChild) n.parentNode.insertBefore(n.firstChild, n);
      n.parentNode.removeChild(n); return;
    }
    Array.prototype.slice.call(n.attributes).forEach(function(a){
      var k = a.name.toLowerCase();
      if(!SAFE_ATTR[k] && k.indexOf('aria-') !== 0){ n.removeAttribute(a.name); return; }
      if(k === 'href' && /^\s*(javascript|data|vbscript):/i.test(a.value)) n.removeAttribute(a.name);
      if(k === 'style' && /url\s*\(|expression\s*\(/i.test(a.value)) n.removeAttribute(a.name);
    });
    if(n.tagName === 'A' && n.getAttribute('target') === '_blank'){
      var rel = (n.getAttribute('rel') || '').split(/\s+/);
      if(rel.indexOf('noopener') === -1) rel.push('noopener');
      n.setAttribute('rel', rel.join(' ').trim());
    }
  });
}
function setSafeHTML(el, v){
  var s = v == null ? '' : String(v);
  if(s.indexOf('<') === -1 && s.indexOf('&') === -1){ el.textContent = s; return; }
  var tpl = document.createElement('template');
  tpl.innerHTML = s;                 /* template content is inert: no scripts run, no images load */
  cleanNode(tpl.content);
  el.replaceChildren(tpl.content);
}
window.calcrelyHtmlText = htmlText;
window.calcrelySetSafeHTML = setSafeHTML;
/* 2 Jan 2027: storage keys renamed numera-* -> calcrely-*. Old values are copied once (then removed);
   reads still fall back to the old key if the copy could not be written. */
(function migrateKeys(){
  try {
    var ls = window.localStorage, i, k, moves = [];
    for(i = 0; i < ls.length; i++){ k = ls.key(i); if(k && k.indexOf('numera-') === 0) moves.push(k); }
    moves.forEach(function(oldK){
      var newK = 'calcrely-' + oldK.slice(7);
      if(ls.getItem(newK) === null) ls.setItem(newK, ls.getItem(oldK));
      if(ls.getItem(newK) !== null) ls.removeItem(oldK);
    });
  } catch (_) {}
})();
function lsGet(k){
  try { var v = localStorage.getItem(k); if(v === null && k.indexOf('calcrely-') === 0) v = localStorage.getItem('numera-' + k.slice(9)); return v; } catch (_) { return null; }
}
var SAVE_KEY = 'calcrely-lang';
/* Each language has its own URL: / (English), /ar/, /de/ ... The page language comes from the URL. */
var SITE_LANGS = ['en','ar','de','fr','es','zh','pt','ru'];
var PART_LANGS = ['hi'];   /* only on the pages that list it in calcrely-langs (India pages) */
var PAGE_LANG = (function(){ var m = /^\/(ar|de|fr|es|zh|pt|ru|hi)(\/|$)/.exec(location.pathname); return m ? m[1] : 'en'; })();
function pageLangs(){
  var m = document.querySelector('meta[name="calcrely-langs"]');
  return m ? m.getAttribute('content').split(',') : SITE_LANGS;
}
function langUrl(lang){
  var file = location.pathname.replace(/^\/(ar|de|fr|es|zh|pt|ru|hi)(?=\/|$)/, '').replace(/^\//, '');
  if(file === 'index.html') file = '';
  if(pageLangs().indexOf(lang) === -1) return (lang === 'en' || PART_LANGS.indexOf(lang) !== -1) ? '/' : '/' + lang + '/';
  return (lang === 'en' ? '/' : '/' + lang + '/') + file + location.search + location.hash;
}
window.numeraLangUrl = langUrl;
window.calcrelyLangUrl = langUrl;
/* link to a tool that may not exist in the current language -> fall back to its English page */
window.numeraToolHref = function(t){ var ls = (t && t.l) || (PART_LANGS.indexOf(PAGE_LANG) !== -1 ? [] : null); return (ls && ls.indexOf(PAGE_LANG) === -1) ? '/' + t.href : t.href; };
/* ---- Currency (label only, no conversion) ---- */
var CUR_KEY = 'calcrely-currency';
var CUR_LIST = ['USD','EUR','GBP','SAR','AED','EGP','KWD','QAR','BHD','OMR','JOD','IQD','LBP','SYP','YER','SDG','LYD','TND','DZD','MAD','MRU','TRY','INR','PKR','BDT','IDR','MYR','PHP','NGN','KES','ZAR','CNY','JPY','KRW','RUB','UAH','KZT','BRL','MXN','ARS','COP','CLP','PEN','CAD','AUD','NZD','CHF','SEK','NOK','DKK','PLN','CZK','HUF','RON'];
var CUR_BY_REGION = {US:'USD',SA:'SAR',AE:'AED',EG:'EGP',KW:'KWD',QA:'QAR',BH:'BHD',OM:'OMR',JO:'JOD',IQ:'IQD',LB:'LBP',SY:'SYP',YE:'YER',SD:'SDG',LY:'LYD',TN:'TND',DZ:'DZD',MA:'MAD',MR:'MRU',TR:'TRY',IN:'INR',PK:'PKR',BD:'BDT',ID:'IDR',MY:'MYR',PH:'PHP',NG:'NGN',KE:'KES',ZA:'ZAR',CN:'CNY',JP:'JPY',KR:'KRW',RU:'RUB',UA:'UAH',KZ:'KZT',BR:'BRL',MX:'MXN',AR:'ARS',CO:'COP',CL:'CLP',PE:'PEN',CA:'CAD',AU:'AUD',NZ:'NZD',CH:'CHF',SE:'SEK',NO:'NOK',DK:'DKK',PL:'PLN',CZ:'CZK',HU:'HUF',RO:'RON',GB:'GBP',
  DE:'EUR',FR:'EUR',ES:'EUR',PT:'EUR',IT:'EUR',NL:'EUR',BE:'EUR',AT:'EUR',IE:'EUR',FI:'EUR',GR:'EUR',LU:'EUR',SK:'EUR',SI:'EUR',EE:'EUR',LV:'EUR',LT:'EUR',CY:'EUR',MT:'EUR',HR:'EUR'};
var CUR_BY_TZ = {'Asia/Riyadh':'SA','Africa/Cairo':'EG','Asia/Dubai':'AE','Asia/Kuwait':'KW','Asia/Qatar':'QA','Asia/Bahrain':'BH','Asia/Muscat':'OM','Asia/Amman':'JO','Asia/Baghdad':'IQ','Asia/Beirut':'LB','Asia/Damascus':'SY','Asia/Aden':'YE','Africa/Khartoum':'SD','Africa/Tripoli':'LY','Africa/Tunis':'TN','Africa/Algiers':'DZ','Africa/Casablanca':'MA','Africa/El_Aaiun':'MA','Africa/Nouakchott':'MR','Europe/Istanbul':'TR','Asia/Istanbul':'TR','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Karachi':'PK','Asia/Dhaka':'BD','Asia/Jakarta':'ID','Asia/Kuala_Lumpur':'MY','Asia/Manila':'PH','Africa/Lagos':'NG','Africa/Nairobi':'KE','Africa/Johannesburg':'ZA','Asia/Shanghai':'CN','Asia/Urumqi':'CN','Asia/Tokyo':'JP','Asia/Seoul':'KR','Europe/Moscow':'RU','Europe/Samara':'RU','Europe/Volgograd':'RU','Europe/Kaliningrad':'RU','Asia/Yekaterinburg':'RU','Asia/Omsk':'RU','Asia/Novosibirsk':'RU','Asia/Krasnoyarsk':'RU','Asia/Irkutsk':'RU','Asia/Vladivostok':'RU','Europe/Kiev':'UA','Europe/Kyiv':'UA','Asia/Almaty':'KZ','America/Sao_Paulo':'BR','America/Fortaleza':'BR','America/Recife':'BR','America/Bahia':'BR','America/Manaus':'BR','America/Belem':'BR','America/Mexico_City':'MX','America/Monterrey':'MX','America/Tijuana':'MX','America/Cancun':'MX','America/Argentina/Buenos_Aires':'AR','America/Buenos_Aires':'AR','America/Bogota':'CO','America/Santiago':'CL','America/Lima':'PE','America/Toronto':'CA','America/Vancouver':'CA','America/Edmonton':'CA','America/Winnipeg':'CA','America/Halifax':'CA','America/St_Johns':'CA','America/Regina':'CA','Pacific/Auckland':'NZ','Europe/London':'GB','Europe/Zurich':'CH','Europe/Stockholm':'SE','Europe/Oslo':'NO','Europe/Copenhagen':'DK','Europe/Warsaw':'PL','Europe/Prague':'CZ','Europe/Budapest':'HU','Europe/Bucharest':'RO',
  'Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Madrid':'ES','Atlantic/Canary':'ES','Europe/Lisbon':'PT','Atlantic/Madeira':'PT','Atlantic/Azores':'PT','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Brussels':'BE','Europe/Vienna':'AT','Europe/Dublin':'IE','Europe/Helsinki':'FI','Europe/Athens':'GR','Europe/Luxembourg':'LU','Europe/Bratislava':'SK','Europe/Ljubljana':'SI','Europe/Tallinn':'EE','Europe/Riga':'LV','Europe/Vilnius':'LT','Asia/Nicosia':'CY','Europe/Nicosia':'CY','Europe/Malta':'MT','Europe/Zagreb':'HR'};
/* Default currency = the visitor's local currency when it fits the page language
   (Cairo on /ar/ -> EGP, Riyadh -> SAR, Zurich on /de/ -> CHF, Sao Paulo on /pt/ -> BRL),
   otherwise the language default (/ar/ -> SAR, /de/ -> EUR ...). English accepts any local currency.
   Pages built on one country's law (Saudi end of service) default to that country's currency.
   A currency the visitor picked manually is saved and always wins over these defaults. */
var CUR_BY_LANG = {en:'USD',ar:'SAR',de:'EUR',fr:'EUR',es:'EUR',zh:'CNY',pt:'EUR',ru:'RUB'};
var CUR_FIT = {
  ar:['SAR','AED','EGP','KWD','QAR','BHD','OMR','JOD','IQD','LBP','SYP','YER','SDG','LYD','TND','DZD','MAD','MRU'],
  de:['EUR','CHF'], fr:['EUR','CHF','CAD','MAD','DZD','TND'], es:['EUR','MXN','ARS','COP','CLP','PEN'],
  pt:['EUR','BRL'], ru:['RUB','UAH','KZT'], zh:['CNY']
};
var CUR_BY_PAGE = {'end-of-service-calculator.html':'SAR'};
var PAGE_FILE = location.pathname.split('/').pop() || 'index.html';
var PAGE_CUR = CUR_BY_PAGE[PAGE_FILE] || null;
/* a law-bound page keeps its own saved choice, so a currency picked elsewhere does not override it */
var CUR_SAVE_KEY = PAGE_CUR ? CUR_KEY + ':' + PAGE_FILE : CUR_KEY;
function detectCurrency(){
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if(CUR_BY_TZ[tz]) return CUR_BY_REGION[CUR_BY_TZ[tz]];
    if(tz.indexOf('Australia/') === 0) return 'AUD';
  } catch (_) {}
  try {
    var langs = navigator.languages || [navigator.language || ''];
    for(var i = 0; i < langs.length; i++){
      var m = /[-_]([A-Za-z]{2})\b/.exec(langs[i] || '');
      if(m && CUR_BY_REGION[m[1].toUpperCase()]) return CUR_BY_REGION[m[1].toUpperCase()];
    }
  } catch (_) {}
  return 'USD';
}
function defaultCurrency(){
  if(PAGE_CUR) return PAGE_CUR;
  var d = detectCurrency(), fit = CUR_FIT[PAGE_LANG];
  if(!fit) return d;
  return fit.indexOf(d) !== -1 ? d : CUR_BY_LANG[PAGE_LANG];
}
var CURRENT_CUR = null;
function numeraCurrency(){
  if(CURRENT_CUR) return CURRENT_CUR;
  var c = null;
  c = lsGet(CUR_SAVE_KEY);
  if(!c || CUR_LIST.indexOf(c) === -1) c = defaultCurrency();
  if(CUR_LIST.indexOf(c) === -1) c = 'USD';
  CURRENT_CUR = c;
  return c;
}
function curName(code, lang){
  try { return new Intl.DisplayNames([lang], {type:'currency'}).of(code); } catch (_) { return code; }
}
function numeraCurLabel(lang){
  var c = numeraCurrency();
  lang = lang || (document.documentElement && document.documentElement.lang) || 'en';
  return (lang === 'ar' || lang === 'zh') ? curName(c, lang) : c;
}
function fillCurrencySelect(lang){
  var sel = document.getElementById('curSel');
  if(!sel) return;
  var cur = numeraCurrency();
  while (sel.firstChild) sel.removeChild(sel.firstChild);
  CUR_LIST.forEach(function(code){
    var n = curName(code, lang), o = document.createElement('option');
    o.value = code; o.textContent = code + (n && n !== code ? ' — ' + n : '');
    if (code === cur) o.selected = true;
    sel.appendChild(o);
  });
  sel.value = cur;
  if(!sel.dataset.bound){
    sel.dataset.bound = '1';
    sel.addEventListener('change', function(){
      if(CUR_LIST.indexOf(sel.value) === -1) return;
      CURRENT_CUR = sel.value;
      try { localStorage.setItem(CUR_SAVE_KEY, sel.value); } catch (_) {}
      applyLang(document.documentElement.lang || 'en');
    });
  }
}
window.numeraCurrency = numeraCurrency;
window.numeraCurLabel = numeraCurLabel;

var langNames = {en:"English",ar:"العربية",de:"Deutsch",fr:"Français",es:"Español",zh:"中文",pt:"Português",ru:"Русский",hi:"हिन्दी"};

function applyLang(lang){
  const dict = I18N[lang] || I18N.en;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const en = I18N.en || {};
  const curLbl = numeraCurLabel(lang);
  const val = k => { const v = (dict[k] !== undefined ? dict[k] : en[k]); return (typeof v === 'string' && v.indexOf('{cur}') !== -1) ? v.split('{cur}').join(curLbl) : v; };
  const plain = htmlText;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = val(el.dataset.i18n);
    if(v !== undefined) setSafeHTML(el, v);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const v = val(el.dataset.i18nPh);
    if(v !== undefined) el.setAttribute('placeholder', plain(v));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const v = val(el.dataset.i18nAria);
    if(v !== undefined) el.setAttribute('aria-label', plain(v));
  });
  document.querySelectorAll('.lang-menu button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  const cur = document.getElementById('langCurrent');
  if(cur) cur.textContent = langNames[lang] || lang;
  if(typeof buildUnitOptions === 'function'){
    const catSel = document.getElementById('cvCategory');
    if(catSel && catSel.value) buildUnitOptions(catSel.value);
  }
  fillCurrencySelect(lang);
  document.dispatchEvent(new CustomEvent('numera:languagechange', {detail:{lang}}));
}

function initLangSwitcher(){
  const btn = document.getElementById('langBtn');
  const menu = document.getElementById('langMenu');
  if(!btn || !menu) return;
  btn.addEventListener('click', e => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });
  document.addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      const lang = b.dataset.lang;
      menu.classList.remove('open');
      if(SITE_LANGS.indexOf(lang) === -1 && PART_LANGS.indexOf(lang) === -1) return;
      try { localStorage.setItem(SAVE_KEY, lang); } catch (_) {}
      if(lang !== PAGE_LANG) location.href = langUrl(lang);
    });
  });
  applyLang(PAGE_LANG);
}

function loadLang(lang){
  return new Promise((resolve) => {
    if(I18N[lang]) { resolve(); return; }
    const s = document.createElement('script');
    s.src = '/i18n-' + lang + '.js';
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
}

function bootI18n(){
  const saved = PAGE_LANG;
  loadLang('en')
    .then(() => (saved !== 'en') ? loadLang(saved) : null)
    .then(() => initLangSwitcher());
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bootI18n);
} else {
  bootI18n();
}

/* Header: visible Home button + short language code for phones */
(function () {
  function run() {
    var nav = document.querySelector('header .nav'); if (!nav) return;
    var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    var btn = document.getElementById('langBtn'); if (btn) { btn.setAttribute('data-code', lang.toUpperCase());
      /* accessible name for screen readers (the visible text is hidden on small screens) */
      var LN = { ar: 'اللغة: العربية', en: 'Language: English', de: 'Sprache: Deutsch', fr: 'Langue : Français', es: 'Idioma: Español', pt: 'Idioma: Português', zh: '语言：中文', ru: 'Язык: Русский' };
      if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', LN[lang] || LN.en); }
    var logo = nav.querySelector('.logo'); if (!logo || nav.querySelector('.home-btn')) return;
    var L = { ar: 'الرئيسية', en: 'Home', de: 'Startseite', fr: 'Accueil', es: 'Inicio', pt: 'Início', zh: '首页', ru: 'Главная' };
    var a = document.createElement('a'); a.className = 'home-btn'; a.href = logo.getAttribute('href') || '/';
    a.setAttribute('aria-label', L[lang] || L.en); a.title = L[lang] || L.en;
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>';
    var lw = nav.querySelector('.lang-wrap'); nav.insertBefore(a, lw || null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Dark mode (spec step 5, 7 Dec 2026).
   First paint: the inline <script id="themeInit"> in <head> sets html[data-theme] before the page is drawn (no white flash).
   Default = the device setting (prefers-color-scheme). The visitor's own choice is saved ONLY after pressing the button,
   in localStorage 'calcrely-theme' ('dark'|'light') — a display preference, no personal data (listed in privacy.html).
   Embedded calculators (?embed=) always stay light and show no button. */
(function () {
  var KEY = 'calcrely-theme', root = document.documentElement;
  var L = { ar: 'الوضع الليلي', en: 'Dark mode', de: 'Dunkelmodus', fr: 'Mode sombre', es: 'Modo oscuro', pt: 'Modo escuro', zh: '深色模式', ru: 'Тёмная тема' };
  var MOON = '<svg class="ti-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  var SUN = '<svg class="ti-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  var isEmbed = /[?&]embed=/.test(location.search);
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; } }
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function sync() {
    var on = String(current() === 'dark');
    var b = document.querySelectorAll('.theme-btn,.theme-item');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', on);
  }
  /* browser UI follows the theme: address-bar colour + native form controls (meta theme-color / color-scheme) */
  function metas(t) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { if (!m.getAttribute('data-light')) m.setAttribute('data-light', m.content); m.content = t === 'dark' ? '#0e1424' : m.getAttribute('data-light'); }
    var c = document.querySelector('meta[name="color-scheme"]'); if (c) c.content = t;
  }
  function set(t, remember) {
    root.setAttribute('data-theme', t); sync(); metas(t);
    if (remember) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  }
  if (isEmbed) { root.setAttribute('data-theme', 'light'); return; }
  if (!root.getAttribute('data-theme')) set(saved() || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false);
  /* follow the device setting live, unless the visitor chose a theme */
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (e) { if (!saved()) set(e.matches ? 'dark' : 'light', false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  function make(cls, withText, lang) {
    var b = document.createElement('button'); b.type = 'button'; b.className = cls;
    var label = L[lang] || L.en;
    b.setAttribute('aria-pressed', String(current() === 'dark'));
    if (withText) b.innerHTML = MOON + SUN + '<span class="theme-text">' + htmlEsc(label) + '</span><span class="theme-switch" aria-hidden="true"></span>';
    else { b.innerHTML = MOON + SUN; b.setAttribute('aria-label', label); b.title = label; }
    b.addEventListener('click', function () { set(current() === 'dark' ? 'light' : 'dark', true); });
    return b;
  }
  function run() {
    metas(current());
    var lang = (root.lang || 'en').slice(0, 2).toLowerCase();
    if (document.querySelector('.theme-btn')) return;
    var nav = document.querySelector('header .nav'), acts = document.querySelector('.site-header .header-actions');
    var bar = nav || acts; if (!bar) return;
    var lw = bar.querySelector('.lang-wrap');
    bar.insertBefore(make('theme-btn', false, lang), lw || null);          /* header icon (wide screens) */
    var menu = document.getElementById('siteNav') || document.getElementById('primaryNav');
    if (menu) menu.appendChild(make('theme-item', true, lang));            /* row inside the phone menu */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* lang-suggest:start — open the site in the visitor's language without breaking Google indexing.
   Google: never auto-redirect between language versions (Googlebot crawls from the US with no
   Accept-Language, so the other versions would disappear). So: (1) a small bar in the phone's language
   offers the same page in that language; (2) after the visitor CHOOSES a language once (bar or menu),
   the language-neutral entry "/" opens their language automatically. Bots never see either. */
(function(){
  try {
    if (/bot|crawl|spider|slurp|lighthouse|inspectiontool|headless|preview/i.test(navigator.userAgent || '')) return;
    if (window.self !== window.top) return;
    var saved = null, hidden = null;
    saved = lsGet(SAVE_KEY); hidden = lsGet('calcrely-lang-hint');
    var path = location.pathname;
    if (saved && saved !== 'en' && SITE_LANGS.indexOf(saved) !== -1 && PAGE_LANG === 'en' &&
        (path === '/' || path === '/index.html') && !/[?&]lang=en\b/.test(location.search) &&
        !(document.referrer && document.referrer.indexOf(location.origin + '/') === 0)) {   /* a click on our own English link stays in English */
      location.replace('/' + saved + '/' + location.search + location.hash); return;
    }
    var want = saved;
    if (!want) {
      var ls = navigator.languages || [navigator.language || ''];
      for (var i = 0; i < ls.length; i++) {
        var c = String(ls[i] || '').slice(0, 2).toLowerCase();
        if (c === PAGE_LANG) break;                                  /* top phone language = this page */
        if (pageLangs().indexOf(c) !== -1) { want = c; break; }       /* first phone language this page has */
      }
    }
    if (!want || want === PAGE_LANG || pageLangs().indexOf(want) === -1) return;
    if (!saved && hidden === '1') return;
    if (saved && hidden === saved + ':' + PAGE_LANG) return;
    var T = {
      en: ['This page is also available in English.', 'Open in English'],
      ar: ['هذه الصفحة متاحة باللغة العربية.', 'افتحها بالعربية'],
      de: ['Diese Seite gibt es auch auf Deutsch.', 'Auf Deutsch öffnen'],
      fr: ['Cette page existe aussi en français.', 'Ouvrir en français'],
      es: ['Esta página también está disponible en español.', 'Abrir en español'],
      pt: ['Esta página também está disponível em português.', 'Abrir em português'],
      ru: ['Эта страница есть и на русском языке.', 'Открыть на русском'],
      zh: ['此页面有中文版本。', '打开中文版'],
      hi: ['यह पेज हिंदी में भी उपलब्ध है।', 'हिंदी में खोलें']
    }[want];
    if (!T) return;
    var show = function(){
      if (document.getElementById('langHint')) return;
      var st = document.createElement('style');
      st.textContent = '#langHint{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;' +
        'display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:#0f172a;color:#fff;' +
        'box-shadow:0 10px 30px rgba(0,0,0,.25);font:500 14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
        '#langHint span{flex:1}#langHint a{background:#fff;color:#0f172a;padding:7px 12px;border-radius:10px;text-decoration:none;' +
        'font-weight:700;white-space:nowrap}#langHint button{background:none;border:0;color:#cbd5e1;font-size:20px;line-height:1;' +
        'cursor:pointer;padding:4px 6px}';
      document.head.appendChild(st);
      var bar = document.createElement('div');
      bar.id = 'langHint'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', T[1]);
      bar.lang = want; bar.dir = want === 'ar' ? 'rtl' : 'ltr';
      var tx = document.createElement('span'); tx.textContent = T[0];
      var a = document.createElement('a'); a.href = langUrl(want); a.textContent = T[1]; a.hreflang = want;
      a.addEventListener('click', function(){ try { localStorage.setItem(SAVE_KEY, want); } catch (_) {} });
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', '×');
      x.addEventListener('click', function(){
        try { localStorage.setItem('calcrely-lang-hint', saved ? saved + ':' + PAGE_LANG : '1'); } catch (_) {}
        bar.remove();
      });
      bar.appendChild(tx); bar.appendChild(a); bar.appendChild(x);
      document.body.appendChild(bar);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  } catch (_) {}
})();
/* lang-suggest:end */
