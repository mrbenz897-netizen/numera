/* ============ Numera — Site Search ============ */
(function(){
  "use strict";

  function decode(s){
    return String(s).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#039;/g,"'");
  }
  function norm(s){ return decode(s).toLowerCase().replace(/\s+/g,' ').trim(); }

  const input = document.getElementById('siteSearch');
  const results = document.getElementById('searchResults');
  if(!input || !results || typeof SEARCH_INDEX === 'undefined') return;

  let items = [];
  let active = -1;

  function highlight(text, q){
    const n = norm(text);
    if(!q) return decode(text);
    const i = n.indexOf(q);
    if(i === -1) return decode(text);
    const pre = decode(text.slice(0, i));
    const match = decode(text.slice(i, i + q.length));
    const post = decode(text.slice(i + q.length));
    return pre + '<b>' + match + '</b>' + post;
  }

  function render(q){
    items = [];
    if(!q){ results.innerHTML=''; results.classList.remove('open'); active=-1; return; }
    const ql = norm(q);
    const seen = {};
    for(const e of SEARCH_INDEX){
      const title = e.t;
      const hay = (norm(title) + ' ' + norm(e.c)).toLowerCase();
      const ti = norm(title).indexOf(ql);
      const ci = norm(e.c).toLowerCase().indexOf(ql);
      let score = 0;
      if(ti === 0) score = 100;
      else if(ti > 0) score = 60;
      else if(ci >= 0) score = 30;
      else if(hay.includes(ql)) score = 15;
      if(score > 0){
        const key = e.u + '|' + title;
        if(!seen[key]){ seen[key] = 1; items.push({...e, score}); }
      }
    }
    items.sort((a,b) => b.score - a.score);
    items = items.slice(0, 8);
    active = -1;
    if(items.length === 0){
      results.innerHTML = '<div class="sr-empty">' + (typeof I18N !== 'undefined' && I18N.en && I18N.en.searchNone ? I18N.en.searchNone : 'No calculators found') + '</div>';
      results.classList.add('open');
      return;
    }
    results.innerHTML = items.map((e, i) =>
      '<a class="sr-item" href="' + e.u + '" data-i="' + i + '">' +
        '<span class="sr-title">' + highlight(e.t, ql) + '</span>' +
        '<span class="sr-cat">' + decode(e.c) + '</span>' +
      '</a>'
    ).join('');
    results.classList.add('open');
  }

  function setActive(i){
    const opts = results.querySelectorAll('.sr-item');
    opts.forEach(o => o.classList.remove('active'));
    if(i >= 0 && i < opts.length){
      opts[i].classList.add('active');
      opts[i].scrollIntoView({block:'nearest'});
    }
    active = i;
  }

  let debounce;
  input.addEventListener('input', function(){
    clearTimeout(debounce);
    const q = input.value.trim();
    debounce = setTimeout(() => render(q), 120);
  });
  input.addEventListener('focus', function(){
    if(input.value.trim()) render(input.value.trim());
  });
  input.addEventListener('keydown', function(e){
    const opts = results.querySelectorAll('.sr-item');
    if(e.key === 'ArrowDown'){ e.preventDefault(); setActive(Math.min(active+1, opts.length-1)); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); setActive(Math.max(active-1, 0)); }
    else if(e.key === 'Enter'){
      e.preventDefault();
      if(active >= 0 && opts[active]){ location.href = opts[active].getAttribute('href'); }
      else if(opts.length){ location.href = opts[0].getAttribute('href'); }
    } else if(e.key === 'Escape'){ input.blur(); results.classList.remove('open'); }
  });

  // Click a result
  results.addEventListener('click', function(e){
    const a = e.target.closest('.sr-item');
    if(a){ location.href = a.getAttribute('href'); }
  });

  // Close on outside click / scroll
  document.addEventListener('click', function(e){
    if(!e.target.closest('.search-wrap')) results.classList.remove('open');
  });
  window.addEventListener('scroll', function(){ results.classList.remove('open'); }, {passive:true});

  // Global "/" to focus search
  document.addEventListener('keydown', function(e){
    if(e.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName)){
      e.preventDefault();
      input.focus();
    }
  });
})();
