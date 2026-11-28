/* Numera — i18n loader
   Loads only the English base dictionary + the saved language file,
   instead of bundling all four languages in one file. Saves ~60-80% of
   translation payload on first load. */
window.I18N = {};
var SAVE_KEY = 'numera-lang';
var langNames = {en:"English",ar:"العربية",de:"Deutsch",fr:"Français",es:"Español",zh:"中文",pt:"Português",ru:"Русский"};

function applyLang(lang){
  const dict = I18N[lang] || I18N.en;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if(dict[k] !== undefined) el.innerHTML = dict[k];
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
  try { localStorage.setItem(SAVE_KEY, lang); } catch (_) {}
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
      loadLang(lang).then(() => { applyLang(lang); });
      menu.classList.remove('open');
    });
  });
  let saved = 'en';
  try { saved = localStorage.getItem(SAVE_KEY) || 'en'; } catch (_) {}
  applyLang(saved);
}

function loadLang(lang){
  return new Promise((resolve) => {
    if(I18N[lang]) { resolve(); return; }
    const s = document.createElement('script');
    s.src = 'i18n-' + lang + '.js';
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
}

function bootI18n(){
  let saved = 'en';
  try { saved = localStorage.getItem(SAVE_KEY) || 'en'; } catch (_) {}
  loadLang('en')
    .then(() => (saved !== 'en') ? loadLang(saved) : null)
    .then(() => initLangSwitcher());
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bootI18n);
} else {
  bootI18n();
}
