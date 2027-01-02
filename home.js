(() => {
  'use strict';

  const currentLanguage = () => I18N[document.documentElement.lang] ? document.documentElement.lang : 'en';
  const copy = key => (I18N[currentLanguage()] && I18N[currentLanguage()][key]) || (I18N.en && I18N.en[key]) || '';
  const plainText = value => {
    const s = value == null ? '' : String(value);
    if (s.indexOf('<') === -1 && s.indexOf('&') === -1) return s;
    return new DOMParser().parseFromString(s, 'text/html').documentElement.textContent || '';
  };
  const normalize = text => String(text || '').toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const toolTitle = tool => plainText((I18N[currentLanguage()] || {})[tool.key] || tool.title);
  const toolCategory = tool => plainText((I18N[currentLanguage()] || {})[tool.category] || '');

  // Header menus
  const navButton = document.getElementById('menuToggle');
  const nav = document.getElementById('primaryNav');
  const langButton = document.getElementById('langBtn');
  const langMenu = document.getElementById('langMenu');
  navButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navButton.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    navButton.setAttribute('aria-expanded', 'false');
  }));
  langButton.addEventListener('click', () => langButton.setAttribute('aria-expanded', String(langMenu.classList.contains('open'))));
  document.addEventListener('click', event => {
    if (!event.target.closest('.lang-wrap')) langButton.setAttribute('aria-expanded', 'false');
    if (!event.target.closest('.site-header')) {
      nav.classList.remove('open');
      navButton.setAttribute('aria-expanded', 'false');
    }
  });
  langMenu.querySelectorAll('button').forEach(button => button.addEventListener('click', () => langButton.setAttribute('aria-expanded', 'false')));

  // Search the real, locally indexed calculator pages; no network is required.
  const searchInput = document.getElementById('searchInput');
  const searchForm = document.getElementById('searchForm');
  const searchResults = document.getElementById('homeSearchResults');
  const suggestedHrefs = ['math-calculators.html#mp','everyday-calculators.html#bmi','mortgage-calculators.html#mtPay','date-calculators.html#age'];
  const allTools = Array.isArray(window.NUMERA_TOOLS) ? window.NUMERA_TOOLS : [];
  let foundTools = [];

  function findTools(query) {
    const q = normalize(query);
    if (!q) return (window.NumeraSearch ? NumeraSearch.suggested() : suggestedHrefs.map(href => allTools.find(tool => tool.href === href)).filter(Boolean));
    const words = q.split(' ').filter(Boolean);
    const same = (window.NumeraSearch && NumeraSearch.same) || {};
    const found = allTools.filter(tool => !same[tool.href]).map(tool => {
      const localized = normalize(toolTitle(tool));
      const english = normalize(tool.title);
      const category = normalize(toolCategory(tool));
      const names = [localized, english].concat((tool.n || []).map(normalize));
      const cats = ((window.NUMERA_CATS && window.NUMERA_CATS[tool.category]) || []).join(' ');
      const primary = localized + ' ' + category;
      const other = english + ' ' + (tool.n || []).map(normalize).join(' ') + ' ' + normalize(cats);
      // English + other languages: Latin-letter queries must match the start of a word; other scripts match anywhere.
      const matchWord = w => primary.includes(w) || (/^[a-z0-9]+$/.test(w) ? (' ' + other).includes(' ' + w) : other.includes(w));
      if (!words.every(matchWord)) return null;
      let score = 0;
      if (names.some(n => n === q)) score += 100;
      if (names.some(n => n.startsWith(q))) score += 55;
      else if (names.some(n => n.includes(q))) score += 35;
      if (localized.includes(q)) score += 5;
      if (category.includes(q)) score += 12;
      if (/PageTitle$/.test(tool.key || '')) score += 5;   // stand-alone page with a guide wins a tie
      return {tool, score};
    }).filter(Boolean).sort((a,b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title)).map(item => item.tool);
    return found.length || !window.NumeraSearch ? found : NumeraSearch.fuzzy(query);   // typo tolerance
  }
  function svgIcon(id, className) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg','use');
    use.setAttribute('href', '#' + id);
    svg.setAttribute('aria-hidden','true');
    if (className) svg.setAttribute('class',className);
    svg.appendChild(use);
    return svg;
  }
  function showResults() {
    const query = searchInput.value.trim();
    foundTools = findTools(query);
    searchResults.replaceChildren();
    const label = document.createElement('div');
    label.className = 'search-label';
    label.textContent = query ? copy('hSearchResults') : copy('hSearchSuggested');
    searchResults.appendChild(label);
    if (!foundTools.length) {
      const empty = document.createElement('div');
      empty.className = 'no-results';
      empty.textContent = copy('hSearchEmpty');
      searchResults.appendChild(empty);
    } else {
      foundTools.slice(0,7).forEach(tool => {
        const link = document.createElement('a');
        link.href = window.numeraToolHref ? numeraToolHref(tool) : tool.href;
        const icon = document.createElement('span'); icon.className = 'result-icon'; icon.appendChild(svgIcon('i-logo'));
        const details = document.createElement('span'); details.className = 'result-copy';
        const title = document.createElement('strong'); title.textContent = toolTitle(tool);
        const category = document.createElement('small'); category.textContent = toolCategory(tool);
        details.append(title,category);
        link.append(icon,details,svgIcon('i-arrow','result-arrow arrow-icon'));
        searchResults.appendChild(link);
      });
    }
    searchResults.hidden = false;
    searchInput.setAttribute('aria-expanded','true');
  }
  function closeResults() {
    searchResults.hidden = true;
    searchInput.setAttribute('aria-expanded','false');
  }
  searchInput.addEventListener('focus', showResults);
  document.addEventListener('calcrely:searchnames', () => { if (!searchResults.hidden && searchInput.value.trim()) showResults(); });
  searchInput.addEventListener('input', showResults);
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!searchInput.value.trim()) { searchInput.focus(); showResults(); return; }
    foundTools = findTools(searchInput.value);
    if (foundTools.length) window.location.href = window.numeraToolHref ? numeraToolHref(foundTools[0]) : foundTools[0].href;
    else showResults();
  });
  document.addEventListener('click', event => { if (!searchForm.contains(event.target)) closeResults(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeResults(); nav.classList.remove('open'); navButton.setAttribute('aria-expanded','false');
      langMenu.classList.remove('open'); langButton.setAttribute('aria-expanded','false');
    }
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) && !event.target.isContentEditable) {
      event.preventDefault(); searchInput.focus();
    }
  });

  // Featured calculator filters.
  const filters = document.querySelectorAll('.filter');
  const featuredCards = document.querySelectorAll('#featuredTools .tool-card');
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active',selected);
      item.setAttribute('aria-pressed',String(selected));
    });
    featuredCards.forEach(card => { card.hidden = filter !== 'all' && card.dataset.group !== filter; });
  }));

  // A real four-function quick calculator; starts at 0 so it is clearly live (owner audit 21 Dec).
  const calculator = document.getElementById('quickCalculator');
  const display = document.getElementById('calcDisplay');
  const history = document.getElementById('calcHistory');
  let entry = '0', previous = null, operator = null, replaceEntry = true, failed = false;
  const symbols = {'+':'+','-':'−','*':'×','/':'÷'};
  function format(number) {
    const value = String(number);
    if (/[eE]/.test(value)) return value;
    const negative = value.startsWith('-');
    const unsigned = negative ? value.slice(1) : value;
    const parts = unsigned.split('.');
    const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (negative ? '−' : '') + whole + (parts.length > 1 ? '.' + parts[1] : '');
  }
  function updateDisplay() { display.textContent = failed ? copy('hError') : format(entry); }
  function clear() { entry='0'; previous=null; operator=null; replaceEntry=true; failed=false; history.textContent=''; updateDisplay(); }
  function tidy(value) { return Number.parseFloat(Number(value).toPrecision(12)); }
  function calculate(left,right,op) {
    if (op === '+') return tidy(left + right);
    if (op === '-') return tidy(left - right);
    if (op === '*') return tidy(left * right);
    if (op === '/') return right === 0 ? NaN : tidy(left / right);
    return right;
  }
  function fail() { failed=true; previous=null; operator=null; replaceEntry=true; updateDisplay(); }
  function press(key) {
    if (key === 'clear') { clear(); return; }
    if (failed) clear();
    if (/^\d$/.test(key) || key === '.') {
      if (replaceEntry) { entry = key === '.' ? '0.' : key; replaceEntry=false; if (operator === null) history.textContent=''; }
      else if (key === '.') { if (!entry.includes('.')) entry += '.'; }
      else if (entry.replace(/[-.]/g,'').length < 14) { entry = entry === '0' ? key : entry + key; }
      updateDisplay(); return;
    }
    if (key === 'back') {
      if (!replaceEntry) { entry=entry.slice(0,-1); if (!entry || entry === '-') entry='0'; }
      updateDisplay(); return;
    }
    if (key === 'sign') { if (Number(entry) !== 0) entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry; updateDisplay(); return; }
    if (key === 'percent') { entry=String(tidy(Number(entry)/100)); replaceEntry=false; updateDisplay(); return; }
    if (symbols[key]) {
      if (operator && !replaceEntry) {
        const result = calculate(previous,Number(entry),operator);
        if (!Number.isFinite(result)) { fail(); return; }
        entry=String(result);
      }
      previous=Number(entry); operator=key; replaceEntry=true;
      history.textContent = format(entry) + ' ' + symbols[key]; updateDisplay(); return;
    }
    if (key === '=' && operator !== null && previous !== null && !replaceEntry) {
      const right=Number(entry), left=previous, used=operator;
      const result=calculate(left,right,used);
      if (!Number.isFinite(result)) { fail(); return; }
      history.textContent = format(left) + ' ' + symbols[used] + ' ' + format(entry) + ' =';
      entry=String(result); previous=null; operator=null; replaceEntry=true; updateDisplay();
    }
  }
  calculator.addEventListener('click', event => {
    const key = event.target.closest('button[data-key]');
    if (key) press(key.dataset.key);
  });
  calculator.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.closest('button')) return;
    const keyboard = {'Enter':'=','=':'=','Escape':'clear','Backspace':'back','Delete':'clear','%':'percent','+':'+','-':'-','*':'*','/':'/','.':'.',',':'.'};
    const key = /^\d$/.test(event.key) ? event.key : keyboard[event.key];
    if (key) { event.preventDefault(); event.stopPropagation(); press(key); }
  });

  function updateLanguage() {
    const placeholder = copy('hSearchPlaceholder');
    if (placeholder) searchInput.placeholder = placeholder;
    const quickLabel = copy('hQuickCalc');
    if (quickLabel) calculator.setAttribute('aria-label', quickLabel);
    if (!searchResults.hidden) showResults();
    if (failed) updateDisplay();
  }
  document.addEventListener('numera:languagechange', updateLanguage);
  updateLanguage();
})();

/* homepage-compact:start — owner audit 20 Dec: search + categories + picks first; the full list opens per category */
(function () {
  const lang = () => document.documentElement.lang || 'en';
  const t = k => { const d = window.I18N || {}; return (d[lang()] && d[lang()][k]) || (d.en && d.en[k]) || ''; };
  const sub = document.querySelector('[data-i18n="hStdPages"]');
  const grid = sub && sub.nextElementSibling;
  if (grid && grid.classList.contains('directory-grid')) {
    grid.classList.add('dg-compact');
    let head = null;
    Array.from(grid.children).forEach(el => {
      if (el.classList.contains('directory-group')) {
        head = el; head.dataset.n = 0;
        head.setAttribute('role', 'button'); head.setAttribute('tabindex', '0'); head.setAttribute('aria-expanded', 'false');
      } else if (head) { el.classList.add('dg-hide'); head.dataset.n = +head.dataset.n + 1; el.dataset.g = head.dataset.i18n; }
    });
    grid.querySelectorAll('.directory-group').forEach(h => {
      const toggle = () => {
        const open = h.getAttribute('aria-expanded') !== 'true';
        h.setAttribute('aria-expanded', open ? 'true' : 'false');
        grid.querySelectorAll('[data-g="' + h.dataset.i18n + '"]').forEach(c => c.classList.toggle('dg-hide', !open));
      };
      h.addEventListener('click', toggle);
      h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }
  const gg = document.querySelector('.guide-grid');
  if (gg) {
    const cards = gg.querySelectorAll('.guide-card');
    if (cards.length > 4) {
      cards.forEach((c, i) => { if (i >= 4) c.classList.add('dg-hide'); });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dg-more';
      const label = () => { b.textContent = t('hAllGuidesBtn').replace('{n}', cards.length); };
      label(); document.addEventListener('numera:languagechange', label);
      b.addEventListener('click', () => { cards.forEach(c => c.classList.remove('dg-hide')); b.remove(); });
      gg.after(b);
    }
  }
})();
/* homepage-compact:end */
