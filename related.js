/* ============ Calcrely — related calculators (internal links) ============
   Built from window.NUMERA_TOOLS (search-data.js). Rendered after the dictionaries load and
   re-rendered on every language change, so titles always match the selected language. */
(function(){
  "use strict";
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const SKIP = ['index.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html', '404.html'];
  if(SKIP.includes(page) || document.querySelector('meta[name="robots"][content*="noindex"]')) return;

  const ARTICLE_PAGE = {
    'article-bmi-healthy-weight-guide.html': 'health-calculators.html',
    'article-budget-savings-guide.html': 'finance-calculators.html',
    'article-compound-interest.html': 'finance-calculators.html',
    'article-construction-guide.html': 'construction-calculators.html',
    'article-credit-card-payoff-guide.html': 'finance-calculators.html',
    'article-date-age-calculation-guide.html': 'date-calculators.html',
    'article-gpa-guide.html': 'education-calculators.html',
    'article-health-metrics.html': 'health-calculators.html',
    'article-loan-emi-guide.html': 'finance-calculators.html',
    'article-mortgage-payment-guide.html': 'mortgage-calculators.html',
    'article-pay-time-clock-guide.html': 'labor-calculators.html',
    'article-percentage-discount-guide.html': 'math-calculators.html',
    'article-retirement-planning-guide.html': 'finance-calculators.html',
    'article-roi-profit-guide.html': 'profit-loss.html',
    'article-standard-deviation-guide.html': 'statistics-calculators.html',
    'article-unit-conversion-guide.html': 'converters.html',
    'article-calorie-guide.html': 'health-calculators.html'
  };
  const POPULAR = [
    'finance-calculators.html#ci', 'mortgage-calculators.html#mtPay', 'everyday-calculators.html#bmi',
    'math-calculators.html#mp', 'date-calculators.html#age', 'finance-calculators.html#loan',
    'gold-calculator.html#value', 'profit-loss.html#margin', 'education-calculators.html#gp',
    'converters.html#conv', 'labor-calculators.html#hourly', 'statistics-calculators.html#stMean'
  ];

  // cross-links between related tools (shown first)
  const EXTRA = {
    'gold-calculator.html': ['zakat-calculator.html#zakat'],
    'health-calculators.html': ['article-calorie-guide.html'],
    'article-bmi-healthy-weight-guide.html': ['article-calorie-guide.html'],
    'date-calculators.html': ['hijri-date-converter.html#toHijri', 'hijri-date-converter.html#hijriAge'],
    'labor-calculators.html': ['end-of-service-calculator.html#eos'],
    'everyday-calculators.html': ['vat-calculator.html#vat'],
    'education-calculators.html': ['weighted-percentage-calculator.html#weighted'],
    'vat-calculator.html': ['everyday-calculators.html#tax', 'everyday-calculators.html#dc', 'profit-loss.html#margin'],
    'zakat-calculator.html': ['gold-calculator.html#value', 'hijri-date-converter.html#toHijri', 'finance-calculators.html#sav'],
    'end-of-service-calculator.html': ['labor-calculators.html#paycheck', 'labor-calculators.html#hourly', 'date-calculators.html#diff'],
    'hijri-date-converter.html': ['date-calculators.html#age', 'date-calculators.html#diff', 'zakat-calculator.html#zakat'],
    'weighted-percentage-calculator.html': ['education-calculators.html#gp', 'education-calculators.html#gr', 'math-calculators.html#mp']
  };
  const plain = v => { const d = document.createElement('span'); d.innerHTML = v || ''; return d.textContent || ''; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function t(key, fallback){
    if(!window.I18N) return fallback;
    const d = I18N[document.documentElement.lang] || {}, en = I18N.en || {};
    const v = d[key] !== undefined ? d[key] : en[key];
    return v !== undefined ? plain(v) : fallback;
  }

  function picks(){
    const tools = Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : [];
    const byHref = h => tools.find(x => x.href === h);
    const fileOf = x => x.href.split('#')[0];
    const out = [];
    const add = x => { if(x && fileOf(x) !== page && !out.includes(x)) out.push(x); };
    (EXTRA[page] || []).map(byHref).forEach(add);
    const home = ARTICLE_PAGE[page];
    if(home){
      tools.filter(x => fileOf(x) === home).slice(0, 4).forEach(add);   // tools this guide talks about
    } else {
      const guide = Object.keys(ARTICLE_PAGE).find(a => ARTICLE_PAGE[a] === page);
      if(guide) add(byHref(guide));                                      // the guide for this category
    }
    POPULAR.map(byHref).forEach(x => { if(out.length < 8) add(x); });
    return out.slice(0, 8);
  }

  let section = null;
  function render(){
    const list = picks();
    if(!list.length) return;
    if(!section){
      section = document.createElement('section');
      section.className = 'related-section';
      const footer = document.querySelector('footer');
      (footer && footer.parentNode) ? footer.parentNode.insertBefore(section, footer) : document.body.appendChild(section);
    }
    const open = t('relOpen', 'Open calculator');
    section.innerHTML =
      '<h2 class="section rel-title">' + esc(t('relTitle', 'Related Calculators')) + '</h2>' +
      '<p class="lead rel-sub">' + esc(t('relSub', 'Explore more tools from this category and beyond.')) + '</p>' +
      '<div class="grid cards4 rel-grid">' + list.map(x =>
        '<a class="card cat-rel" href="' + esc(window.numeraToolHref ? numeraToolHref(x) : x.href) + '">' +
          '<h3 class="rel-name">' + esc(t(x.key, x.title)) + '</h3>' +
          '<span class="more">' + esc(x.category === 'navArticles' ? t('navArticles', 'Guides') : open) + ' →</span>' +
        '</a>').join('') + '</div>';
  }

  document.addEventListener('numera:languagechange', render);
  if(window.I18N && I18N.en) render();
})();
