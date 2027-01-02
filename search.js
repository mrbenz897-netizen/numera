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
  const plain = v => window.calcrelyHtmlText ? window.calcrelyHtmlText(v) : (v == null ? '' : String(v).indexOf('<') === -1 && String(v).indexOf('&') === -1 ? String(v) : (new DOMParser().parseFromString(String(v), 'text/html').documentElement.textContent || ''));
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
  /* names in the other languages load on first use of a search box (search-data.js) -> refresh open results */
  document.addEventListener('calcrely:searchnames', () => { if(results.classList.contains('open') && input.value.trim()) render(input.value.trim()); });
  window.NumeraSearch = {fuzzy, suggested, same: SAME};   // shared with the home-page search box (home.js)
  /* ?q=... opens the search with that text (used by the WebSite SearchAction in the home-page JSON-LD) */
  try {
    const q0 = new URLSearchParams(location.search).get('q');
    if(q0){
      const go = () => { const box = document.getElementById('searchInput') || input; box.value = q0.slice(0, 100); box.focus(); box.dispatchEvent(new Event('input', {bubbles: true})); };
      const go2 = () => (window.calcrelySearchNames ? window.calcrelySearchNames() : Promise.resolve()).then(go, go);
      if(document.readyState === 'complete') setTimeout(go2, 0); else window.addEventListener('load', go2);
    }
  } catch(_){}
  document.addEventListener('keydown', e => {
    if(e.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName) && !document.getElementById('searchInput')){
      e.preventDefault(); input.focus();
    }
  });
})();

/* ============ Calcrely — "Your tools": favourites + recently used (added 13 Dec 2026) ============
   Stored only in this browser (localStorage keys calcrely-favs and calcrely-recent, listed in privacy.html):
   a list of calculator links such as "bmi-calculator.html#bmi" — never the numbers you type.
   Shown at the top of the "More" menu on every page and as a row on the home page (only when not empty). */
(function(){
  "use strict";
  const FK = 'calcrely-favs', RK = 'calcrely-recent', MAXR = 8, MAXF = 30;
  const TX = {
    en: {my: 'Your tools', favs: 'Favourites', rec: 'Recently used', clr: 'Clear', hint: 'Saved in this browser only.'},
    ar: {my: 'أدواتك', favs: 'المفضلة', rec: 'المستخدمة مؤخرًا', clr: 'مسح', hint: 'محفوظة في هذا المتصفح فقط.'},
    de: {my: 'Ihre Rechner', favs: 'Favoriten', rec: 'Zuletzt verwendet', clr: 'Leeren', hint: 'Nur in diesem Browser gespeichert.'},
    fr: {my: 'Vos outils', favs: 'Favoris', rec: 'Utilisés récemment', clr: 'Effacer', hint: 'Enregistré dans ce navigateur uniquement.'},
    es: {my: 'Tus herramientas', favs: 'Favoritos', rec: 'Usadas recientemente', clr: 'Borrar', hint: 'Guardado solo en este navegador.'},
    zh: {my: '我的工具', favs: '收藏', rec: '最近使用', clr: '清除', hint: '仅保存在此浏览器中。'},
    pt: {my: 'Suas ferramentas', favs: 'Favoritos', rec: 'Usadas recentemente', clr: 'Limpar', hint: 'Salvo só neste navegador.'},
    ru: {my: 'Ваши инструменты', favs: 'Избранное', rec: 'Недавние', clr: 'Очистить', hint: 'Хранится только в этом браузере.'}
  };
  const lang = () => (document.documentElement.lang || 'en').slice(0, 2);
  const tx = k => (TX[lang()] || TX.en)[k];
  const all = () => Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : [];
  const same = () => (window.NumeraSearch && window.NumeraSearch.same) || {};
  const canon = h => same()[h] || h;
  const tool = h => all().find(x => x.href === h);
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter(h => typeof h === 'string' && tool(h)) : []; } catch(_) { return []; } };
  const write = (k, v) => { try { if(v.length) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch(_) {} };
  const plain = v => (window.calcrelyHtmlText ? window.calcrelyHtmlText(v) : (new DOMParser().parseFromString(String(v == null ? '' : v), 'text/html').documentElement.textContent || '')).trim();
  const title = h => { const x = tool(h); if(!x) return h; const D = window.I18N && (I18N[lang()] || I18N.en); return plain(D && D[x.key]) || plain(window.I18N && I18N.en && I18N.en[x.key]) || x.title; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

  const api = {
    favs: () => read(FK), recent: () => read(RK), canon, title,
    known: h => !!tool(canon(h)),
    isFav: h => read(FK).includes(canon(h)),
    toggleFav(h){ h = canon(h); if(!tool(h)) return false; let f = read(FK); const on = !f.includes(h); f = on ? [h, ...f].slice(0, MAXF) : f.filter(x => x !== h); write(FK, f); render(); return on; },
    use(h){ h = canon(h); if(!tool(h)) return; write(RK, [h, ...read(RK).filter(x => x !== h)].slice(0, MAXR)); render(); },
    clear(k){ write(k === 'favs' ? FK : RK, []); render(); }
  };
  window.CalcrelyMy = api;

  const safeHref = h => typeof h === 'string' && /^\/?[a-z0-9][a-z0-9\-\/.]*\.html(#[\w\-]*)?$/i.test(h);   /* saved lists come from localStorage: only plain site pages */
  function links(list, cls){ return list.filter(safeHref).map(h => '<a class="' + cls + '" href="' + esc(window.numeraToolHref && tool(h) ? numeraToolHref(tool(h)) : h) + '">' + esc(title(h)) + '</a>').join(''); }   /* saved/recent tools: English page when the tool is not in this language */
  function render(){
    const f = api.favs(), r = api.recent().filter(h => !f.includes(h)).slice(0, 5);
    /* menu: top of the "More" drop-down (desktop and mobile) */
    document.querySelectorAll('.nav-dd-menu').forEach(m => {
      let box = m.querySelector('.my-dd');
      if(!f.length && !r.length){ if(box) box.remove(); return; }
      if(!box){ box = document.createElement('div'); box.className = 'my-dd'; m.prepend(box); }
      box.innerHTML = (f.length ? '<span class="my-dd-h">' + STAR + esc(tx('favs')) + '</span>' + links(f.slice(0, 6), 'my-dd-a') : '')
        + (r.length ? '<span class="my-dd-h">' + CLOCK + esc(tx('rec')) + '</span>' + links(r, 'my-dd-a') : '');
    });
    /* home page row, right before the category toolbox */
    const anchor = document.getElementById('toolbox');
    if(!anchor) return;
    let sec = document.getElementById('mytools');
    if(!f.length && !r.length){ if(sec) sec.remove(); return; }
    if(!sec){ sec = document.createElement('section'); sec.id = 'mytools'; sec.className = 'container my-tools'; anchor.parentNode.insertBefore(sec, anchor); }
    const row = (k, list, icon) => list.length ? '<div class="my-row"><span class="my-h">' + icon + esc(tx(k)) + '</span><div class="my-chips">' + links(list, 'my-chip') + '</div>'
      + '<button type="button" class="my-clr" data-my="' + k + '">' + esc(tx('clr')) + '</button></div>' : '';
    sec.innerHTML = '<h2 class="my-title">' + esc(tx('my')) + ' <small>' + esc(tx('hint')) + '</small></h2>' + row('favs', f, STAR) + row('rec', api.recent().slice(0, 6), CLOCK);
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.my-clr[data-my]'); if(b){ e.preventDefault(); api.clear(b.dataset.my); } });
  document.addEventListener('numera:languagechange', render);
  window.addEventListener('storage', e => { if(e.key === FK || e.key === RK) render(); });

  /* "recently used": a single-calculator page counts on open; on hub pages a calculator counts once you change one of its fields */
  if(!/[?&]embed=/.test(location.search)){
    const page = (location.pathname.split('/').pop() || 'index.html');
    const calcs = [...document.querySelectorAll('main .calc[id]')].filter(c => api.known(page + '#' + c.id));
    if(calcs.length === 1 && document.querySelectorAll('main .calc[id]').length === 1) api.use(page + '#' + calcs[0].id);
    else calcs.forEach(c => { const once = () => { api.use(page + '#' + c.id); c.removeEventListener('change', once); c.removeEventListener('input', once); };
      c.addEventListener('input', once); c.addEventListener('change', once); });
  }
  render();
})();
