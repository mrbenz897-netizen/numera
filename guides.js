/* Guide library: local-only, progressive filtering. No search terms leave the browser. */
(function(){
  'use strict';
  const input = document.getElementById('libSearch');
  const grid = document.getElementById('libGrid');
  const count = document.getElementById('libCount');
  const empty = document.getElementById('libEmpty');
  const buttons = Array.from(document.querySelectorAll('.lib-filters [data-filter]'));
  if(!input || !grid || !count || !empty || !buttons.length) return;
  const cards = Array.from(grid.querySelectorAll('.lib-card[data-topic]'));
  const normalize = s => String(s || '').toLocaleLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  let topic = 'all';
  function update(){
    const words = normalize(input.value.trim()).split(/\s+/u).filter(Boolean);
    let visible = 0;
    cards.forEach(card => {
      const text = normalize(card.textContent);
      const matches = (topic === 'all' || card.dataset.topic === topic) && words.every(w => text.includes(w));
      card.hidden = !matches;
      if(matches) visible++;
    });
    count.textContent = String(visible);
    empty.hidden = visible !== 0;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.filter;
    buttons.forEach(b => {
      const selected = b === button;
      b.classList.toggle('selected', selected);
      b.setAttribute('aria-pressed', String(selected));
    });
    update();
  }));
  input.addEventListener('input', update);
  document.addEventListener('numera:languagechange', update);
})();
