/* ============ Numera — Related Calculators (smart internal links) ============ */
(function(){
  "use strict";
  if(typeof SEARCH_INDEX === 'undefined') return;

  const lang = (document.documentElement && document.documentElement.lang) || 'en';
  const i18n = (typeof I18N !== 'undefined') ? I18N[lang] : null;
  const L = {
    title: (i18n && i18n.relTitle) || 'Related Calculators',
    sub: (i18n && i18n.relSub) || 'Explore more tools from this category and beyond.',
    open: (i18n && i18n.relOpen) || 'Open calculator'
  };

  // Current page name
  const path = (location.pathname.split('/').pop() || '').toLowerCase();
  if(!path || path === 'index.html' || path === '' || path === 'about.html' || path === 'contact.html' || path === 'privacy.html') return;

  // Entries belonging to this page
  const samePage = SEARCH_INDEX.filter(e => e.u.toLowerCase() === path);
  const sameCat = SEARCH_INDEX.filter(e => {
    if(e.u.toLowerCase() === path) return false;
    const ec = (samePage[0] && samePage[0].c) ? samePage[0].c : '';
    return e.c === ec;
  });
  // A few popular from other categories (stable pick)
  const popOther = SEARCH_INDEX.filter(e => !samePage.some(s => s.u === e.u) && !sameCat.some(s => s.u === e.u));

  const picks = [];
  sameCat.slice(0, 4).forEach(e => picks.push(e));
  popOther.filter(e => /Gold|Compound Interest|Profit|Mortgage|BMI|GPA|Percentage/i.test(e.t)).slice(0, 3).forEach(e => {
    if(!picks.some(p => p.u === e.u)) picks.push(e);
  });
  if(picks.length === 0) return;
  const final = picks.slice(0, 7);

  const cardHTML = (e) => {
    const name = String(e.t).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
    return '<a class="card cat-rel" href="' + e.u + '">' +
             '<h3 class="rel-name">' + name + '</h3>' +
             '<span class="more">' + L.open + ' →</span>' +
           '</a>';
  };

  const section = document.createElement('section');
  section.className = 'related-section';
  section.innerHTML =
    '<h2 class="section rel-title">' + L.title + '</h2>' +
    '<p class="lead rel-sub">' + L.sub + '</p>' +
    '<div class="grid cards4 rel-grid">' + final.map(cardHTML).join('') + '</div>';

  // Insert before footer
  const footer = document.querySelector('footer');
  if(footer && footer.parentNode){
    footer.parentNode.insertBefore(section, footer);
  } else {
    document.body.appendChild(section);
  }
})();
