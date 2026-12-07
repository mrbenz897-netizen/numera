/* ============ Calcrely — header search (all pages) ============
   Uses window.NUMERA_TOOLS (search-data.js). Titles/categories are translated at render
   time from I18N; a query matches the tool name in any of the 8 site languages. */
(function(){
  "use strict";
  const input = document.getElementById('siteSearch');
  const results = document.getElementById('searchResults');
  if(!input || !results) return;

  /* The same calculator (identical markup, checked 7 Dec 2026) also has its own page with a full guide:
     search shows only the stand-alone page so results are not listed twice. */
  const SAME = {'finance-calculators.html#loan': 'loan-calculator.html#loan', 'finance-calculators.html#ci': 'compound-interest-calculator.html#ci',
    'everyday-calculators.html#dc': 'discount-calculator.html#dc', 'date-calculators.html#diff': 'days-between-dates-calculator.html#diff',
    'labor-calculators.html#hourly': 'hourly-to-salary-calculator.html#hourly'};
  const tools = () => (Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : []).filter(x => !SAME[x.href]);
  const ownPage = tool => /PageTitle$/.test(tool.key || '');   // stand-alone page with a guide: wins a tie
  const lang = () => (document.documentElement.lang || 'en');
  const dict = () => (window.I18N && (I18N[lang()] || I18N.en)) || {};
  const plain = v => { const d = document.createElement('span'); d.innerHTML = v || ''; return d.textContent || ''; };
  const t = key => { const d = dict(); const en = (window.I18N && I18N.en) || {}; return plain(d[key] !== undefined ? d[key] : en[key]); };
  const norm = s => String(s || '').toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const titleOf = tool => t(tool.key) || tool.title;
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  let active = -1;

  // Current page language: match anywhere. English and other languages: Latin-letter queries must match the
  // start of a word (avoids noise like "emi" inside "remise"); Arabic/Cyrillic/CJK queries match anywhere.
  const matchWord = (w, primary, other) => primary.includes(w) ||
    (/^[a-z0-9]+$/.test(w) ? (' ' + other).includes(' ' + w) : other.includes(w));
  // Matches the tool name in ALL 8 site languages (tool.n from search-data.js), plus category names.
  const catNames = c => ((window.NUMERA_CATS && NUMERA_CATS[c]) || []).join(' ');
  /* ---- typo tolerance (spec step 4): used only when the normal search finds nothing ---- */
  const stripAl = w => (w.length > 4 && w.indexOf('ال') === 0) ? w.slice(2) : w;   // Arabic article
  function dist(a, b, max){                     // Damerau-Levenshtein (adjacent swaps count 1), stops early above max
    if(Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = null, p1 = Array.from({length: b.length + 1}, (_, j) => j);
    for(let i = 1; i <= a.length; i++){
      const c = [i]; let low = i;
      for(let j = 1; j <= b.length; j++){
        let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if(p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if(v < low) low = v;
      }
      if(low > max) return max + 1;
      p2 = p1; p1 = c;
    }
    return p1[b.length];
  }
  const allowed = w => /[\u3400-\u9fff]/.test(w) ? 0 : w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0;
  function wordCost(w, toks, joined){
    if(joined.includes(w)) return 0;
    const k = allowed(w); if(!k) return null;
    const ws = stripAl(w); let best = null;
    for(const tok0 of toks){
      const tok = stripAl(tok0);
      let d = dist(ws, tok, k);
      if(d > k && tok.length > ws.length)                                     // compound word or still typing
        d = Math.min(...[ws.length, ws.length + 1].filter(n => n <= tok.length).map(n => dist(ws, tok.slice(0, n), k))) + 0.5;
      if(d <= k + 0.5 && (best === null || d < best)) best = d;
    }
    return best;
  }
  function fuzzy(q){
    const words = norm(q).split(' ').filter(Boolean);
    if(!words.length || words.every(w => !allowed(w))) return [];
    return tools().map(tool => {
      const names = [norm(titleOf(tool)), norm(tool.title)].concat((tool.n || []).map(norm));
      const joined = names.join(' '), toks = joined.split(' ');
      let cost = 0;
      for(const w of words){ const c = wordCost(w, toks, joined); if(c === null) return null; cost += c; }
      return {tool, cost};
    }).filter(Boolean).sort((a, b) => a.cost - b.cost || (a.tool.category === 'navArticles') - (b.tool.category === 'navArticles') || ownPage(b.tool) - ownPage(a.tool) || titleOf(a.tool).length - titleOf(b.tool).length)
      .slice(0, 8).map(x => x.tool);
  }
  /* ---- suggested calculators, shown when the search box is empty (chosen by us, not live usage data) ---- */
  const SUGGEST = {
    ar: ['end-of-service-calculator.html#eos', 'vat-calculator.html#vat', 'zakat-calculator.html#zakat', 'age-calculator.html#age', 'hijri-date-converter.html#toHijri', 'percentage-calculator.html#pct'],
    other: ['percentage-calculator.html#pct', 'bmi-calculator.html#bmi', 'loan-calculator.html#loan', 'age-calculator.html#age', 'compound-interest-calculator.html#ci', 'discount-calculator.html#dc']
  };
  const suggested = () => (SUGGEST[lang()] || SUGGEST.other).map(h => tools().find(x => x.href === h)).filter(Boolean);

  function find(q){ const r = findStrict(q); return r.length ? r : fuzzy(q); }
  function findStrict(q){
    const nq = norm(q);
    if(!nq) return [];
    const words = nq.split(' ');
    return tools().map(tool => {
      const local = norm(titleOf(tool));
      const primary = local + ' ' + norm(t(tool.category));
      const other = norm(tool.title) + ' ' + (tool.n || []).map(norm).join(' ') + ' ' + norm(catNames(tool.category));
      const names = [local, norm(tool.title)].concat((tool.n || []).map(norm));
      if(!words.every(w => matchWord(w, primary, other))) return null;
      let score = 0;
      if(names.some(n => n === nq)) score += 120;
      if(names.some(n => n.startsWith(nq))) score += 100;
      else if(names.some(n => n.includes(nq))) score += 60;
      if(local.includes(nq)) score += 10;
      if(norm(t(tool.category)).includes(nq)) score += 15;
      if(tool.category === 'navArticles') score -= 5;
      if(ownPage(tool)) score += 5;
      return {tool, score};
    }).filter(Boolean).sort((a, b) => b.score - a.score || titleOf(a.tool).length - titleOf(b.tool).length).slice(0, 8).map(x => x.tool);
  }

  const item = (tool, i) =>
      '<a class="sr-item" role="option" href="' + escapeHtml(window.numeraToolHref ? numeraToolHref(tool) : tool.href) + '" data-i="' + i + '">' +
        '<span class="sr-title">' + escapeHtml(titleOf(tool)) + '</span>' +
        '<span class="sr-cat">' + escapeHtml(t(tool.category)) + '</span>' +
      '</a>';
  function render(q){
    active = -1;
    if(!q){
      const list = document.activeElement === input ? suggested() : [];
      if(!list.length){ results.innerHTML = ''; results.classList.remove('open'); return; }
      results.innerHTML = '<div class="sr-head">' + escapeHtml(t('hSearchSuggested') || 'Suggested calculators') + '</div>' + list.map(item).join('');
      results.classList.add('open');
      return;
    }
    const found = find(q);
    if(!found.length){
      results.innerHTML = '<div class="sr-empty">' + escapeHtml(t('searchNone') || 'No calculators found') + '</div>';
      results.classList.add('open');
      return;
    }
    results.innerHTML = found.map(item).join('');
    results.classList.add('open');
  }

  function setActive(i){
    const opts = results.querySelectorAll('.sr-item');
    opts.forEach(o => o.classList.remove('active'));
    if(i >= 0 && i < opts.length){ opts[i].classList.add('active'); opts[i].scrollIntoView({block:'nearest'}); }
    active = i;
  }

  let debounce;
  input.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => render(input.value.trim()), 100); });
  input.addEventListener('focus', () => render(input.value.trim()));
  input.addEventListener('keydown', e => {
    const opts = results.querySelectorAll('.sr-item');
    if(e.key === 'ArrowDown'){ e.preventDefault(); setActive(Math.min(active + 1, opts.length - 1)); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if(e.key === 'Enter'){
      e.preventDefault();
      const target = (active >= 0 && opts[active]) ? opts[active] : opts[0];
      if(target) location.href = target.getAttribute('href');
    } else if(e.key === 'Escape'){ input.blur(); results.classList.remove('open'); }
  });
  document.addEventListener('click', e => { if(!e.target.closest('.search-wrap')) results.classList.remove('open'); });
  document.addEventListener('numera:languagechange', () => { if(results.classList.contains('open')) render(input.value.trim()); });
  window.NumeraSearch = {fuzzy, suggested, same: SAME};   // shared with the home-page search box (home.js)
  document.addEventListener('keydown', e => {
    if(e.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName) && !document.getElementById('searchInput')){
      e.preventDefault(); input.focus();
    }
  });
})();
