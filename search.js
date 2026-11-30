/* ============ Calcrely — header search (all pages) ============
   Uses window.NUMERA_TOOLS (search-data.js). Titles/categories are translated at render
   time from I18N; a query matches the tool name in any of the 8 site languages. */
(function(){
  "use strict";
  const input = document.getElementById('siteSearch');
  const results = document.getElementById('searchResults');
  if(!input || !results) return;

  const tools = () => (Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : []);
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
  function find(q){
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
      return {tool, score};
    }).filter(Boolean).sort((a, b) => b.score - a.score || titleOf(a.tool).length - titleOf(b.tool).length).slice(0, 8).map(x => x.tool);
  }

  function render(q){
    active = -1;
    if(!q){ results.innerHTML = ''; results.classList.remove('open'); return; }
    const found = find(q);
    if(!found.length){
      results.innerHTML = '<div class="sr-empty">' + escapeHtml(t('searchNone') || 'No calculators found') + '</div>';
      results.classList.add('open');
      return;
    }
    results.innerHTML = found.map((tool, i) =>
      '<a class="sr-item" role="option" href="' + escapeHtml(window.numeraToolHref ? numeraToolHref(tool) : tool.href) + '" data-i="' + i + '">' +
        '<span class="sr-title">' + escapeHtml(titleOf(tool)) + '</span>' +
        '<span class="sr-cat">' + escapeHtml(t(tool.category)) + '</span>' +
      '</a>').join('');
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
  input.addEventListener('focus', () => { if(input.value.trim()) render(input.value.trim()); });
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
  document.addEventListener('keydown', e => {
    if(e.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName) && !document.getElementById('searchInput')){
      e.preventDefault(); input.focus();
    }
  });
})();
