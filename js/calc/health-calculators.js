/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const DD_FORMS = {
  en: {d: {one: 'day', other: 'days'}, w: {one: 'week', other: 'weeks'}},
  de: {d: {one: 'Tag', other: 'Tage'}, w: {one: 'Woche', other: 'Wochen'}},
  fr: {d: {one: 'jour', other: 'jours'}, w: {one: 'semaine', other: 'semaines'}},
  es: {d: {one: 'día', other: 'días'}, w: {one: 'semana', other: 'semanas'}},
  pt: {d: {one: 'dia', other: 'dias'}, w: {one: 'semana', other: 'semanas'}},
  zh: {d: {other: '天'}, w: {other: '周'}},
  ru: {d: {one: 'день', few: 'дня', many: 'дней', other: 'дня'}, w: {one: 'неделя', few: 'недели', many: 'недель', other: 'недели'}},
  ar: {d: {zero: 'يوم', one: 'يوم', two: 'يومان', few: 'أيام', many: 'يومًا', other: 'يوم'}, w: {zero: 'أسبوع', one: 'أسبوع', two: 'أسبوعان', few: 'أسابيع', many: 'أسبوعًا', other: 'أسبوع'}}
};
function ddUnit(n, dec, kind){
  const l = pageLangCode(), F = DD_FORMS[l], shown = num(n, dec);
  if(!F || !isFinite(n)) return shown + ' ' + tr(kind === 'd' ? 'days' : 'weeks');
  let c = 'other';
  try { c = new Intl.PluralRules(l, {minimumFractionDigits: dec, maximumFractionDigits: dec}).select(Math.abs(Number(Math.abs(n).toFixed(dec)))); } catch(_) {}
  /* pt (CLDR "one" = 0 and 1) and es/en/de: only exactly 1 takes the singular */
  if(c === 'one' && (l === 'pt') && Math.abs(Number(n.toFixed(dec))) !== 1) c = 'other';
  const w = F[kind][c] || F[kind].other;
  return (l === 'ar' && c === 'two') ? w : shown + ' ' + w;
}
function idealWeight(){
  if(!$('hiHeight')) return;
  const h=get('hiHeight');
  const male=$('hiGender').value === 'male';
  const inch = h / 2.54;
  const base = male ? 50 : 45.5;
  const devine = base + 2.3 * (inch - 60);
  const lo = Math.round(devine * 0.9), hi = Math.round(devine * 1.1);
  setT('hiResult', num(devine,1) + ' ' + tr('unitKg'));
  setT('hiRange', lo + '–' + hi + ' ' + tr('unitKg'));
}
function waterCalc(){
  if(!$('hwWeight')) return;
  const w=get('hwWeight');
  const factor=parseFloat($('hwFactor').value) || 30;
  setT('hwResult', num(Math.round(w*factor),0) + ' ' + tr('unitMl'));
  setT('hwResultL', num((w*factor)/1000,2) + ' ' + tr('unitL'));
}
function dueDate(){
  if(!$('hdLmp')) return;
  const d=new Date($('hdLmp').value);
  if(isNaN(d)){ setT('hdResult', '—'); setT('hdWeeks', '—'); setT('hdGa', '—'); return; }   /* field emptied -> clear the old result */
  const lmp = d.getTime();
  /* optional cycle length (standalone page): due date = LMP + 280 days + (cycle − 28), as in the NHS due date calculator */
  let adj = 0;
  if($('hdCycle')){ const c = parseInt($('hdCycle').value, 10); if(c >= 20 && c <= 45) adj = c - 28; }
  d.setUTCDate(d.getUTCDate() + 280 + adj);
  setT('hdResult', d.toISOString().slice(0,10));
  const now=new Date();
  const weeks = Math.floor((d - now) / (7 * 86400000));
  setT('hdWeeks', weeks >= 0 ? ddUnit(weeks, 0, 'w') : tr('hdPassed'));   /* plural-aware (ar 25 أسبوعًا, ru 25 недель, en 1 week) */
  /* gestational age today (weeks + days), only for a plausible current pregnancy (0 … 300 days) */
  if($('hdGa')){
    const ga = Math.floor((todayUTC().getTime() - lmp) / 864e5) - adj;
    setT('hdGa', ga >= 0 && ga <= 300 ? ddUnit(Math.floor(ga / 7), 0, 'w') + ' + ' + ddUnit(ga % 7, 0, 'd') : '—');
  }
}
function bodyFatCalc(){
  if(!$('bfWeight')) return;
  const w = get('bfWeight'), h = get('bfHeight'), age = get('bfAge'), sex = $('bfSex') ? $('bfSex').value : 'm';
  if(w <= 0 || h <= 0){ setT('bfPct','—'); setT('bfCat','—'); return; }
  const bmi = w / Math.pow(h / 100, 2);
  const male = sex !== 'f';
  let bf = 1.2 * bmi + 0.23 * age - (male ? 16.2 : 5.4);
  bf = Math.max(0, bf);
  setT('bfPct', num(bf,1) + '%');
  // ranges match the table in our body-fat guide (ACE): men 14/18/25, women 21/25/32
  const t = male ? [14,18,25] : [21,25,32];
  let cat = bf < t[0] ? 'bfAthlete' : bf < t[1] ? 'bfFit' : bf < t[2] ? 'bfNormal' : 'bfOver';
  setT('bfCat', tr(cat));
}
function hrZones(){
  if(!$('hrAge')) return;
  const age = get('hrAge');
  const max = 220 - age;
  const zones = [
    { name:'hrZ1', lo: max*0.5, hi: max*0.6 },
    { name:'hrZ2', lo: max*0.6, hi: max*0.7 },
    { name:'hrZ3', lo: max*0.7, hi: max*0.8 },
    { name:'hrZ4', lo: max*0.8, hi: max*0.9 },
    { name:'hrZ5', lo: max*0.9, hi: max }
  ];
  setT('hrMax', Math.round(max));
  zones.forEach(z => {
    setT(z.name, Math.round(z.lo) + '–' + Math.round(z.hi));
  });
}
function calBurn(){
  if(!$('cbWeight')) return;
  const w=get('cbWeight'), mins=get('cbMins'), met=get('cbMet');
  const kcal = (w * met * mins) / 60;
  setT('cbKcal', num(kcal,0));
}
function bacCalc(){
  if(!$('bcDrinks')) return;
  const drinks=get('bcDrinks'), weight=get('bcWeight')||1, hours=get('bcHours')||0;
  const female=($('bcSex')&&$('bcSex').value==='f');
  const r=female?0.55:0.68;
  const grams=drinks*14; // US standard drink = 14 g of pure alcohol
  const bac=grams/(weight*1000*r)*100 - 0.015*hours;
  const bacN=Math.max(0,bac);
  const impaired = bacN>=0.08;
  const soberHours = bacN>0 ? bacN/0.015 : 0;
  setT('bcLevel', num(bacN,3)+'%');
  setT('bcStatus', tr(impaired ? 'bcDrunk' : 'bcUnder'));
  setT('bcSober', num(soberHours,1));
}
function paceCalc(){
  if(!$('pcDistance')) return;
  const dist=get('pcDistance'), pace=get('pcPace')||1;
  const totalMin=dist*pace;
  const h=Math.floor(totalMin/60), m=Math.floor(totalMin%60), s=Math.round((totalMin%1)*60);
  const timeStr = h>0 ? (h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')) : (m+':'+String(s).padStart(2,'0'));
  const speedKmh=60/pace;
  const pacePerMile=pace*1.60934;
  setT('pcTime', timeStr);
  setT('pcSpeed', num(speedKmh,1) + ' ' + tr('unitKmh'));
  setT('pcMile', num(pacePerMile,1) + ' ' + tr('unitMin'));
}
function bmrCalc(){
  if(!$('bmrWeight')) return;
  const w=get('bmrWeight'), h=get('bmrHeight'), age=get('bmrAge'), male=$('bmrGender') && $('bmrGender').value==='male';
  let base = 10*w + 6.25*h - 5*age;
  base = male ? base+5 : base-161;
  setT('bmrValue', num(Math.round(base),0) + ' ' + tr('unitKcal'));
}
function macroCalc(){
  if(!$('macroWeight')) return;
  const w=get('macroWeight');
  const p=w*1.6, f=w*0.8, c=w*3;
  setT('macroProtein', Math.round(p) + ' ' + tr('unitG'));
  setT('macroFat', Math.round(f) + ' ' + tr('unitG'));
  setT('macroCarb', Math.round(c) + ' ' + tr('unitG'));
}
function thrCalc(){
  if(!$('thrAge')) return;
  const age=get('thrAge');
  const max=220-age;
  setT('thrMax', Math.round(max) + ' ' + tr('unitBpm'));
  setT('thrZone', Math.round(max*0.7) + '–' + Math.round(max*0.85) + ' ' + tr('unitBpm'));
}
function ormCalc(){
  if(!$('ormWeight')) return;
  const w=get('ormWeight'), reps=get('ormReps');
  setT('ormMax', Math.round(w*(1+reps/30)) + ' ' + tr('unitKg'));
}
function tdeeCalc(){
  if(!$('tdeeWeight')) return;
  const w=get('tdeeWeight'), h=get('tdeeHeight'), age=get('tdeeAge'), act=get('tdeeActivity')||1.4;
  const female = $('tdeeGender') && $('tdeeGender').value === 'female';
  const bmr = 10*w + 6.25*h - 5*age + (female ? -161 : 5);
  setT('tdeeValue', num(Math.round(bmr*act),0) + ' ' + tr('unitKcal'));
}
function bsaCalc(){
  if(!$('bsaHeight')) return;
  const h=get('bsaHeight'), w=get('bsaWeight');
  const bsa=Math.sqrt(h*w/3600);
  setT('bsaValue', num(bsa,2)+' m²');
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
const AC = { items: [], entry: '', mem: 0, rate: 15, dec: 2, key: 'calcrely-ac-v1' };
function acRound(x){ return Math.round(x * 1e10) / 1e10; }
function acApply(op, a, b){ return acRound(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? (b === 0 ? NaN : a / b) : b); }
function acFmt(n){
  if(!isFinite(n)) return tr('acErr');
  const loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
  const d = AC.dec;
  if(d < 0) return n.toLocaleString(loc, {maximumFractionDigits: 10});
  return n.toLocaleString(loc, {minimumFractionDigits: d, maximumFractionDigits: d});
}
function acReplay(){
  let acc = null, pend = null, last = null, gt = 0; const rows = [];
  AC.items.forEach((it, i) => {
    const v = it.v;
    if(it.op === 'AC'){ acc = null; pend = null; rows.push({k: 'sep', i}); return; }
    if(it.op === 'T+' || it.op === 'T-'){
      const r = it.r, tax = it.op === 'T+' ? acRound(v * r / 100) : acRound(v - v / (1 + r / 100)), res = it.op === 'T+' ? acRound(v + tax) : acRound(v - tax);
      rows.push({k: 'num', i, v, sym: it.op === 'T+' ? tr('acNet') : tr('acGross')});
      rows.push({k: 'info', v: tax, sym: tr('acTax') + ' ' + r + '%'});
      rows.push({k: 'res', v: res, sym: it.op === 'T+' ? tr('acGross') : tr('acNet')});
      last = res; acc = null; pend = null; return;
    }
    if(it.op === '=' || it.op === '%'){
      let res;
      if(it.op === '=') res = acc === null ? v : acApply(pend, acc, v);
      else res = acc === null ? acRound(v / 100) : pend === '*' ? acRound(acc * v / 100) : pend === '/' ? acRound(acc / v * 100) : pend === '-' ? acRound(acc - acc * v / 100) : acRound(acc + acc * v / 100);
      const ps = pend ? {'+': '+', '-': '−', '*': '×', '/': '÷'}[pend] : '';
      rows.push({k: 'num', i, v, sym: it.op === '%' ? (ps + ' %').trim() : ps});
      rows.push({k: 'res', v: res, sym: '='});
      if(isFinite(res)) gt = acRound(gt + res);
      last = res; acc = null; pend = null; return;
    }
    rows.push({k: 'num', i, v, sym: acc === null ? '' : {'+': '+', '-': '−', '*': '×', '/': '÷'}[pend]});   /* sign = the operation applied to this number */
    acc = acc === null ? v : acApply(pend, acc, v); pend = it.op;
  });
  return {rows, acc, pend, last, gt};
}
function acSave(){ try { localStorage.setItem(AC.key, JSON.stringify({items: AC.items, mem: AC.mem, rate: AC.rate, dec: AC.dec})); } catch(_) {} }
function acLoad(){
  try { const d = JSON.parse(localStorage.getItem(AC.key) || 'null'); if(d){ AC.items = Array.isArray(d.items) ? d.items : []; AC.mem = +d.mem || 0; if(d.rate !== undefined) AC.rate = +d.rate; if(d.dec !== undefined) AC.dec = +d.dec; } } catch(_) {}
}
function acEsc(s){ return String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]); }
function acRender(){
  const st = acReplay();
  let disp = st.acc !== null ? acFmt(st.acc) : st.last !== null ? acFmt(st.last) : acFmt(0);
  if(AC.entry === '-') disp = '-';
  else if(AC.entry !== ''){   /* keep what the user typed (trailing dot / zeros) visible */
    const [ip, fp] = AC.entry.replace('-', '').split('.');
    const loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
    const sep = (1.5).toLocaleString(loc).charAt(1);
    disp = (AC.entry.startsWith('-') ? '-' : '') + Number(ip || 0).toLocaleString(loc) + (fp !== undefined ? sep + fp : '');
  }
  setT('acDisp', disp);
  setT('acOp', st.pend && AC.entry === '' ? {'+': '+', '-': '−', '*': '×', '/': '÷'}[st.pend] : '');
  setT('acMem', AC.mem ? 'M' : '');
  setT('acGt', st.gt ? 'GT ' + acFmt(st.gt) : '');
  const box = $('acTape'); if(!box) return;
  if(!st.rows.length){ box.innerHTML = '<p class="ac-empty">' + acEsc(tr('acEmpty')) + '</p>'; }
  else box.innerHTML = st.rows.map(r => {
    if(r.k === 'sep') return '<div class="ac-row ac-sep"><span>AC</span><button type="button" class="ac-del" data-acdel="' + r.i + '" aria-label="×">×</button></div>';
    const note = r.k === 'num' ? '<input class="ac-note" data-acnote="' + r.i + '" value="' + acEsc(AC.items[r.i].n || '') + '" placeholder="' + acEsc(tr('acNote')) + '" maxlength="60">' : '<span class="ac-note-sp"></span>';
    const amt = r.k === 'num' ? '<button type="button" class="ac-amt" data-acedit="' + r.i + '">' + acFmt(r.v) + '</button>' : '<b class="ac-amt">' + acFmt(r.v) + '</b>';
    const del = r.k === 'num' ? '<button type="button" class="ac-del" data-acdel="' + r.i + '" aria-label="×">×</button>' : '<span class="ac-del-sp"></span>';
    return '<div class="ac-row ac-' + r.k + '">' + note + amt + '<span class="ac-sym" dir="auto">' + acEsc(r.sym) + '</span>' + del + '</div>';
  }).join('');
  box.scrollTop = box.scrollHeight;
  acSave();
}
function acValue(){ const st = acReplay(); return AC.entry !== '' && AC.entry !== '-' ? parseFloat(AC.entry) : st.acc !== null ? st.acc : st.last !== null ? st.last : 0; }
function acPress(k){
  const st = acReplay();
  const fresh = AC.fresh; AC.fresh = false;
  if(fresh && (/^\d$/.test(k) || k === '00' || k === '000' || k === '.')) AC.entry = '';   /* a new number starts after M+/M−/MR/GT */
  if(/^\d$/.test(k) || k === '00' || k === '000'){
    if(AC.entry.replace(/[-.]/g, '').length >= 15) return;
    AC.entry = (AC.entry === '0' ? '' : AC.entry === '-0' ? '-' : AC.entry) + k;
    if(/^-?0{2,}$/.test(AC.entry)) AC.entry = AC.entry.startsWith('-') ? '-0' : '0';
  }
  else if(k === '.'){ if(!AC.entry.includes('.')) AC.entry = (AC.entry === '' || AC.entry === '-' ? AC.entry + '0' : AC.entry) + '.'; }
  else if(k === 'BS'){ AC.entry = AC.entry.slice(0, -1); }
  else if(k === 'C'){ AC.entry = ''; }
  else if(k === 'AC'){ AC.entry = ''; if(AC.items.length && AC.items[AC.items.length - 1].op !== 'AC' && (st.acc !== null)) AC.items.push({v: 0, op: 'AC'}); }
  else if(k === 'NEG'){
    if(AC.entry !== '') AC.entry = AC.entry.startsWith('-') ? AC.entry.slice(1) : '-' + AC.entry;
    else { const v = acValue(); AC.entry = String(-v); }
  }
  else if(['+', '-', '*', '/'].includes(k)){
    if(AC.entry !== '' && AC.entry !== '-'){ AC.items.push({v: parseFloat(AC.entry), op: k}); AC.entry = ''; }
    else if(st.acc !== null && AC.items.length){ const lastIt = AC.items[AC.items.length - 1]; if(['+', '-', '*', '/'].includes(lastIt.op)) lastIt.op = k; }
    else AC.items.push({v: st.last !== null && isFinite(st.last) ? st.last : 0, op: k});
  }
  else if(k === '=' || k === '%'){
    if(AC.entry !== '' && AC.entry !== '-'){ AC.items.push({v: parseFloat(AC.entry), op: k}); AC.entry = ''; }
    else if(st.acc !== null){ AC.items.push({v: st.acc, op: k}); }
  }
  else if(k === 'T+' || k === 'T-'){
    const v = acValue(); AC.entry = '';
    if(st.acc !== null) AC.items.push({v: 0, op: 'AC'});
    AC.items.push({v, op: k, r: AC.rate});
  }
  else if(k === 'M+'){ AC.mem = acRound(AC.mem + acValue()); AC.fresh = true; }
  else if(k === 'M-'){ AC.mem = acRound(AC.mem - acValue()); AC.fresh = true; }
  else if(k === 'MR'){ AC.entry = String(AC.mem); AC.fresh = true; }
  else if(k === 'MC'){ AC.mem = 0; }
  else if(k === 'GT'){ AC.entry = String(st.gt); AC.fresh = true; }
  acRender();
}
function acText(sepCsv){
  const st = acReplay(), loc = pageLangCode() === 'ar' ? 'en-US' : curLocale();
  if(sepCsv){
    const dc = (1.5).toLocaleString(loc).charAt(1), sep = dc === ',' ? ';' : ',';
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const num = v => isFinite(v) ? String(v).replace('.', dc) : '';
    return '\ufeff' + [[tr('acNote').replace(/[….\s]+$/, ''), tr('acAmount'), tr('acOpCol')].map(q).join(sep)].concat(st.rows.filter(r => r.k !== 'sep').map(r => [q(r.k === 'num' ? (AC.items[r.i].n || '') : ''), num(r.v), q(r.sym)].join(sep))).join('\r\n');
  }
  return st.rows.map(r => r.k === 'sep' ? '--------' : (acFmt(r.v) + ' ' + r.sym + (r.k === 'num' && AC.items[r.i].n ? '   ' + AC.items[r.i].n : ''))).join('\n');
}
function acToast(msg){ const t = $('acToast'); if(!t) return; t.textContent = msg; t.hidden = false; clearTimeout(acToast.h); acToast.h = setTimeout(() => { t.hidden = true; }, 1800); }
function acInit(){
  if(!$('acTape')) return;
  const lang = pageLangCode();
  const defRate = {en: 15, ar: 15, de: 19, fr: 20, es: 21, zh: 13, pt: 23, ru: 22}[lang] || 15;
  AC.rate = defRate; AC.key = 'calcrely-ac-v1-' + lang;
  acLoad();
  const rate = $('acRate'), dec = $('acDec');
  if(rate){ rate.value = AC.rate; rate.addEventListener('input', () => { const v = parseFloat(rate.value); if(v >= 0 && v <= 100){ AC.rate = v; acSave(); } }); }
  if(dec){ dec.value = String(AC.dec); dec.addEventListener('change', () => { AC.dec = parseInt(dec.value, 10); acRender(); }); }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ac],[data-acdel],[data-acedit],[data-acact]');
    if(!b) return;
    if(b.dataset.ac){ e.preventDefault(); acPress(b.dataset.ac); return; }
    if(b.dataset.acdel !== undefined){ AC.items.splice(+b.dataset.acdel, 1); acRender(); return; }
    if(b.dataset.acedit !== undefined){
      const i = +b.dataset.acedit, inp = document.createElement('input');
      inp.type = 'text'; inp.inputMode = 'decimal'; inp.className = 'ac-edit'; inp.value = String(AC.items[i].v);
      b.replaceWith(inp); inp.focus(); inp.select();
      const done = () => { const v = parseFloat(inp.value.replace(/\s/g, '').replace(',', '.')); if(isFinite(v)) AC.items[i].v = v; acRender(); };
      inp.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ ev.preventDefault(); inp.blur(); } if(ev.key === 'Escape'){ inp.value = String(AC.items[i].v); inp.blur(); } });
      inp.addEventListener('blur', done, {once: true});
      return;
    }
    const a = b.dataset.acact;
    if(a === 'copy'){ const t = acText(false); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => acToast(tr('acCopied'))).catch(() => { window.prompt('', t); }); }
    if(a === 'csv'){ const blob = new Blob([acText(true)], {type: 'text/csv;charset=utf-8'}); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'calcrely-tape-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
    if(a === 'print'){ document.body.classList.add('ac-printing'); window.print(); setTimeout(() => document.body.classList.remove('ac-printing'), 500); }
    if(a === 'clear'){ if(!AC.items.length || window.confirm(tr('acConfirm'))){ AC.items = []; AC.entry = ''; acRender(); } }
    if(a === 'install'){ if(acInit.prompt){ acInit.prompt.prompt(); acInit.prompt.userChoice.finally(() => { acInit.prompt = null; }); } else { const h = $('acIosHint'); if(h) h.hidden = false; } }
  });
  document.addEventListener('input', e => { const n = e.target && e.target.dataset && e.target.dataset.acnote; if(n !== undefined && AC.items[+n]){ AC.items[+n].n = e.target.value; acSave(); } });
  document.addEventListener('keydown', e => {
    const t = e.target, tag = t && t.tagName;
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    const map = {'Enter': '=', '=': '=', '+': '+', '-': '-', '*': '*', 'x': '*', 'X': '*', '/': '/', '%': '%', '.': '.', ',': '.', 'Backspace': 'BS', 'Delete': 'C', 'Escape': 'AC'};
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if(!k) return;
    const calc = $('accounting'); if(!calc) return;
    const r = calc.getBoundingClientRect(); if(r.bottom < 0 || r.top > window.innerHeight) return;   /* only while the calculator is on screen */
    e.preventDefault(); acPress(k);
    const btn = calc.querySelector('[data-ac="' + k + '"]'); if(btn){ btn.classList.add('ac-hit'); setTimeout(() => btn.classList.remove('ac-hit'), 120); }
  });
  /* installable app (PWA) */
  const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  const inst = $('acInstall');
  if(standalone && inst) inst.hidden = true;
  if(!document.querySelector('link[rel="manifest"]')){ const m = document.createElement('link'); m.rel = 'manifest'; m.href = '/manifest-' + (lang === 'hi' ? 'en' : lang) + '.webmanifest'; document.head.appendChild(m); }
  if(!document.querySelector('link[rel="apple-touch-icon"]')){ const m = document.createElement('link'); m.rel = 'apple-touch-icon'; m.href = '/assets/icons/icon-180.png'; document.head.appendChild(m); }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); acInit.prompt = e; });
  if('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  acRender();
}
window.addEventListener('DOMContentLoaded', acInit);
function u5Sup(n){ return String(n).replace('−', '-').split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join(''); }
function u5SciLog(lg, sig){ const k = Math.floor(lg + 1e-12); let c = Math.pow(10, lg - k), e = k; c = Number(c.toPrecision(sig)); if(c >= 10){ c /= 10; e++; } return uxN(c, sig - 1) + ' × 10' + u5Sup(e); }
function dnbCalc(){
  if(!$('dnb')) return; const ids = ['dnbV', 'dnbI', 'dnbFix', 'dnbX'], L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const toks = String($('dnbL').value || '').toUpperCase().split(/[\s,;]+/).map(t => t.replace(/[.\-]/g, '')).filter(Boolean);
  if(!toks.length) return uxDash(ids);
  let v = 0, w = 0, x = 0; const fix = [];
  toks.forEach(t => { const m = /^([XYZ])?(\d+)([A-Z])?$/.exec(t);
    if(!m || (m[1] ? m[2].length !== 7 : m[2].length > 8)){ x++; return; }
    const body = m[1] ? m[1] + m[2] : m[2].padStart(8, '0'), k = L[Number((m[1] ? String('XYZ'.indexOf(m[1])) : '') + m[2]) % 23];
    if(m[3] === k) v++; else { w++; fix.push(t + ' → ' + body + k); } });
  setT('dnbV', uxN(v, 0)); setT('dnbI', uxN(w, 0)); setT('dnbX', uxN(x, 0)); setT('dnbFix', fix.length ? fix.slice(0, 3).join(' · ') + (fix.length > 3 ? ' …' : '') : '—');
}
function hsgCalc(){
  if(!$('hsg')) return; const ids = ['hsgB', 'hsgS', 'hsgTot', 'hsgG'], C = uxV('hsgC'), T = uxV('hsgT'), R = uxV('hsgR'), Y = uxV('hsgY');
  if(!(C > 0 && T >= 0 && T <= 100 && R > -100 && R <= 100 && Number.isInteger(Y) && Y >= 1 && Y <= 100)) return uxDash(ids);
  const r = R / 100, B = Math.abs(r) < 1e-12 ? C * Y : C * (Math.pow(1 + r, Y) - 1) / r;
  setT('hsgB', u2F(B, 2)); setT('hsgS', u2F(C * T / 100, 2)); setT('hsgTot', u2F(C * T / 100 * Y, 2)); setT('hsgG', u2F(B - C * Y, 2));
}
function mlvCalc(){
  if(!$('mlv')) return; const ids = ['mlvM', 'mlvC', 'mlvFu', 'mlvK'], F = uxV('mlvF'), E = uxV('mlvE'), Ov = uxV('mlvO'), O = isFinite(Ov) ? Ov : 0, R = uxV('mlvR');
  if(!(F > 0 && E > 0 && O >= 0 && R >= 0)) return uxDash(ids);
  const fu = F / E, c = fu + O, m = R - c;
  setT('mlvFu', u2F(fu, 3)); setT('mlvC', u2F(c, 3)); setT('mlvM', u2F(m, 3)); setT('mlvK', u2F(m * 1000, 2));
}
function pwcCalc(){
  if(!$('pwc')) return; const ids = ['pwcT', 'pwcB', 'pwcN', 'pwcW'], Ln = uxV('pwcL'), S = Number($('pwcS').value), G = Number($('pwcG').value);
  if(!(Number.isInteger(Ln) && Ln >= 1 && Ln <= 256 && S > 1 && G > 0)) return uxDash(ids);
  const lgN = Ln * Math.log10(S), U = (tr('pwcU') || 'seconds|minutes|hours|days|years').split('|'), YS = 31557600;
  const fmt = lg => { const f = v => uxN(v, v < 10 ? 2 : v < 100 ? 1 : 0);
    if(lg < Math.log10(60)) return f(Math.pow(10, lg)) + ' ' + U[0];
    if(lg < Math.log10(3600)) return f(Math.pow(10, lg) / 60) + ' ' + U[1];
    if(lg < Math.log10(86400)) return f(Math.pow(10, lg) / 3600) + ' ' + U[2];
    if(lg < Math.log10(YS)) return f(Math.pow(10, lg) / 86400) + ' ' + U[3];
    const ly = lg - Math.log10(YS); return (ly < 9 ? f(Math.pow(10, ly)) : u5SciLog(ly, 3)) + ' ' + U[4]; };
  const lgAvg = lgN - Math.log10(2) - Math.log10(G);
  setT('pwcB', uxN(Ln * Math.log2(S), 1)); setT('pwcN', lgN < 6 ? uxN(Math.round(Math.pow(10, lgN)), 0) : u5SciLog(lgN, 3)); setT('pwcT', fmt(lgAvg)); setT('pwcW', fmt(lgAvg + Math.log10(2)));
}
function xpaCalc(){
  if(!$('xpa')) return; const ids = ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'], a = uxV('xpaA'), e = uxV('xpaE'), b = uxV('xpaB'), f = uxV('xpaF'), op = $('xpaO').value;
  if(![a, b].every(isFinite) || !Number.isInteger(e) || !Number.isInteger(f) || Math.abs(e) > 300 || Math.abs(f) > 300 || (op === 'div' && b === 0)) return uxDash(ids);
  let c, x;
  if(op === 'mul'){ c = a * b; x = e + f; } else if(op === 'div'){ c = a / b; x = e - f; }
  else { x = Math.max(e, f); c = a * Math.pow(10, e - x) + (op === 'sub' ? -1 : 1) * b * Math.pow(10, f - x); }
  if(c === 0 || !isFinite(c)){ if(c === 0){ ['xpaR', 'xpaEn', 'xpaEng', 'xpaD'].forEach(i => setT(i, '0')); return; } return uxDash(ids); }
  const k = Math.floor(Math.log10(Math.abs(c))); c = Number((c / Math.pow(10, k)).toPrecision(10)); x += k; if(Math.abs(c) >= 10){ c = Number((c / 10).toPrecision(10)); x++; }
  const x3 = Math.floor(x / 3) * 3, ce = Number((c * Math.pow(10, x - x3)).toPrecision(10));
  setT('xpaR', uxN(c, 9) + ' × 10' + u5Sup(x)); setT('xpaEn', String(c) + 'E' + x); setT('xpaEng', uxN(ce, 9) + ' × 10' + u5Sup(x3));
  setT('xpaD', x >= -12 && x <= 21 ? new Intl.NumberFormat(nwLoc(), {maximumSignificantDigits: 10, maximumFractionDigits: 20, numberingSystem: 'latn'}).format(Number(c + 'e' + x)).replace(/[\u200e\u200f\u061c]/g, '').replace(/^-/, '−') : '—');
}
function sqbCalc(){
  if(!$('sqb')) return; const ids = ['sqbN', 'sqbT', 'sqbCov', 'sqbL'], A = uxV('sqbA'), C = uxV('sqbC'), Wv = uxV('sqbW'), W = isFinite(Wv) ? Wv : 0, P = uxV('sqbP');
  if(!(A > 0 && C > 0 && W >= 0 && W <= 100)) return uxDash(ids);
  const need = A * (1 + W / 100), n = Math.ceil(need / C - 1e-9);
  setT('sqbN', uxN(n, 0)); setT('sqbT', P >= 0 ? u2F(n * P, 2) : '—'); setT('sqbCov', uxN(n * C, 2)); setT('sqbL', uxN(n * C - need, 2));
}
function mlrCalc(){
  if(!$('mlr')) return; const ids = ['mlrV', 'mlrF', 'mlrL', 'mlrA'], box = $('mlr');
  if(box && box.dataset && !box.dataset.u5){ box.dataset.u5 = '1'; if(pageLangCode() !== 'en' && $('mlrU').value === 'imp' && uxV('mlrD') === 6 && uxV('mlrH') === 3){ $('mlrU').value = 'met'; $('mlrD').value = '2'; $('mlrH').value = '8'; } }
  const met = $('mlrU').value === 'met', D = uxV('mlrD'), Iv = uxV('mlrI'), I = isFinite(Iv) ? Iv : 0, H = uxV('mlrH');
  if(!(D > 0 && I >= 0 && I < D && H > 0)) return uxDash(ids);
  const area = Math.PI / 4 * (D * D - I * I), vol = area * H / (met ? 100 : 12), ft3 = met ? vol / 0.028316846592 : vol, l = met ? vol * 1000 : vol * 28.316846592;
  setT('mlrV', met ? uxN(vol, 3) + ' m³' : uxN(vol / 27, 2) + ' yd³'); setT('mlrF', uxN(ft3, 2) + ' ft³'); setT('mlrL', uxN(l, 1) + ' ' + u5L()); setT('mlrA', uxN(area, 2) + (met ? ' m²' : ' ft²'));
}
function crpCalc(){
  if(!$('crp')) return; const ids = ['crpM', 'crpU', 'crpN', 'crpI'], B = uxV('crpB'), L = uxV('crpL'), T = uxV('crpT'), P = uxV('crpP'), Av = uxV('crpA'), A = isFinite(Av) ? Av : 0;
  if(!(B >= 0 && L > 0 && T >= 0 && T <= 100 && P > 0 && A >= 0 && A <= 100)) return uxDash(ids);
  const tgt = T / 100 * L; setT('crpU', u2P(B / L * 100, 1)); setT('crpN', u2F(Math.max(0, B - tgt), 2));
  if(B <= tgt){ setT('crpM', '0'); setT('crpI', u2F(0, 2)); return; }
  let bal = B, m = 0, sum = 0;
  while(bal > tgt + 1e-9 && m < 1200){ const i = bal * A / 1200; if(P <= i){ m = -1; break; } bal = bal + i - P; sum += i; m++; }
  if(m < 0 || m >= 1200){ setT('crpM', '—'); setT('crpI', '—'); return; }
  setT('crpM', uxN(m, 0)); setT('crpI', u2F(sum, 2));
}
function mtdCalc(){
  if(!$('mtd')) return; const ids = ['mtdD', 'mtdH', 'mtdM', 'mtdP'], pm = id => { const t = /^(\d{1,2}):(\d{2})/.exec(($(id).value || '').trim()); return t && +t[1] < 24 && +t[2] < 60 ? +t[1] * 60 + +t[2] : NaN; };
  const s = pm('mtdS'), e = pm('mtdE'), Bv = uxV('mtdB'), B = isFinite(Bv) ? Bv : 0, R = uxV('mtdR');
  if(!(isFinite(s) && isFinite(e) && B >= 0)) return uxDash(ids);
  let d = e - s; if(d < 0) d += 1440; const w = d - B;
  if(!(d > 0 && w > 0)) return uxDash(ids);
  setT('mtdD', Math.floor(w / 60) + ':' + String(Math.round(w % 60)).padStart(2, '0')); setT('mtdH', u2F(w / 60, 2)); setT('mtdM', uxN(w, 0)); setT('mtdP', R > 0 ? u2F(w / 60 * R, 2) : '—');
}
function dnmCalc(){
  if(!$('dnm')) return; const ids = ['dnmD', 'dnmM', 'dnmV', 'dnmW'], d1 = uxV('dnmD1'), v1 = uxV('dnmV1'), d2 = uxV('dnmD2'), v2 = uxV('dnmV2');
  if(!(d1 > 0 && d2 > 0 && v1 >= 0 && v2 >= 0 && v1 + v2 > 0)) return uxDash(ids);
  const m = d1 * v1 + d2 * v2, V = v1 + v2;
  setT('dnmD', uxN(m / V, 4)); setT('dnmM', uxN(m, 2)); setT('dnmV', uxN(V, 2)); setT('dnmW', u2P(d1 * v1 / m * 100, 2));
}
const U5_CALCS = {dnb: dnbCalc, hsg: hsgCalc, mlv: mlvCalc, pwc: pwcCalc, xpa: xpaCalc, sqb: sqbCalc, mlr: mlrCalc, crp: crpCalc, mtd: mtdCalc, dnm: dnmCalc};
function u5All(){ Object.values(U5_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u5All);
document.addEventListener('DOMContentLoaded', u5All);
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpDec(){ const lc = pageLangCode(); return lc === 'en' || lc === 'ar' || lc === 'hi' ? 0 : 2; }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function swpSim(C, W, i, s, beg, months){
  let b = C, w = W, tot = 0, full = 0, out = false; const yr = [];
  let yw = 0, yi = 0;
  for(let m = 1; m <= months; m++){
    if(m > 1 && (m - 1) % 12 === 0) w *= 1 + s;
    let take = 0;
    if(!out){
      if(beg){ take = Math.min(w, b); b -= take; const it = b * i; b += it; yi += it; }
      else { const it = b * i; b += it; yi += it; take = Math.min(w, b); b -= take; }
      if(take >= w - 1e-9) full++; else out = true;
      if(b < 1e-6){ b = 0; if(take >= w - 1e-9 && !out){ out = true; } }
    }
    tot += take; yw += take;
    if(m % 12 === 0){ yr.push([m / 12, yw, yi, b]); yw = 0; yi = 0; }
  }
  return {b, tot, full, yr};
}
function swpCalc(){
  if(!$('swpC')) return;
  const ids = ['swpB', 'swpW', 'swpG', 'swpL', 'swpS', 'swpK'], msg = $('swpMsg');
  const C = b4In('swpC'), W = b4In('swpW0'), R = b4In('swpR'), Y = b4In('swpY'), S = $('swpU').value === '' ? 0 : b4In('swpU'), beg = $('swpM').value === 'b';
  if(!(C > 0) || !(W > 0) || !(R >= 0) || !(Y >= 1) || !(S >= 0) || C > 1e12 || W > 1e12 || R > 30 || Y > 50 || S > 20 || Y % 1){ if($('swpT')) $('swpT').innerHTML = ''; return b4Fail(ids, msg, 'x'); }
  b4Ok(msg);
  const i = R / 1200, s = S / 100, n = Y * 12, d = dpDec();
  const r = swpSim(C, W, i, s, beg, n);
  setT('swpB', dpF(r.b, d)); setT('swpW', dpF(r.tot, d)); setT('swpG', dpF(r.tot + r.b - C, d));
  const L = swpSim(C, W, i, s, beg, 1200).full;
  const ds = (msg && msg.dataset) || {};
  setT('swpL', L >= 1200 ? (ds.n || '∞') : (ds.y || '@y y @m m').replace('@y', Math.floor(L / 12)).replace('@m', L % 12));
  let fv = 0, w = 1;   // future value at month n of a unit withdrawal stream with step-up
  for(let m = 1; m <= n; m++){ if(m > 1 && (m - 1) % 12 === 0) w *= 1 + s; fv += w * Math.pow(1 + i, n - m + (beg ? 1 : 0)); }
  setT('swpS', dpF(C * Math.pow(1 + i, n) / fv, d));
  setT('swpK', dpF(beg ? C * i / (1 + i) : C * i, d));
  const T = $('swpT');
  if(T){
    const h = (T.dataset.h || 'Year|Withdrawn|Returns|Balance').split('|');
    T.innerHTML = '<div style="overflow-x:auto"><table class="eng-table"><thead><tr>' + h.map(x => '<th>' + hEsc(x) + '</th>').join('') + '</tr></thead><tbody>' +
      r.yr.map(y => '<tr><td>' + y[0] + '</td><td dir="ltr">' + dpF(y[1], d) + '</td><td dir="ltr">' + dpF(y[2], d) + '</td><td dir="ltr">' + dpF(y[3], d) + '</td></tr>').join('') + '</tbody></table></div>';
  }
}
document.addEventListener('numera:languagechange', swpCalc);
document.addEventListener('DOMContentLoaded', swpCalc);
const LKC_U = {one: 1, th: 1e3, lakh: 1e5, crore: 1e7, arab: 1e9, lcr: 1e12, mn: 1e6, bn: 1e9, tn: 1e12};
function lkcLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function lkcF(x, loc){ return new Intl.NumberFormat(loc || lkcLoc(), {maximumFractionDigits: Math.abs(x) >= 1 ? 4 : 8}).format(Math.round(x * 1e8) / 1e8); }
function lkcCalc(){
  if(!$('lkcN')) return;
  const ids = ['lkcV', 'lkcI', 'lkcL', 'lkcC', 'lkcM', 'lkcB', 'lkcW', 'lkcW2'], msg = $('lkcMsg');
  const n = b4In('lkcN'), u = LKC_U[$('lkcU').value];
  if(!(n >= 0) || !u || n * u > 1e18) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const v = n * u, ds = (msg && msg.dataset) || {};
  setT('lkcV', lkcF(v, 'en-IN')); setT('lkcI', lkcF(v, 'en-US'));
  setT('lkcL', lkcF(v / 1e5)); setT('lkcC', lkcF(v / 1e7)); setT('lkcM', lkcF(v / 1e6)); setT('lkcB', lkcF(v / 1e9));
  const w = Math.round(v), cr = Math.floor(w / 1e7), lk = Math.floor(w % 1e7 / 1e5), th = Math.floor(w % 1e5 / 1e3), rest = w % 1e3, parts = [];
  const nm = k => ds[k] || k;
  if(cr) parts.push(lkcF(cr) + ' ' + nm('c')); if(lk) parts.push(lk + ' ' + nm('l')); if(th) parts.push(th + ' ' + nm('t')); if(rest || !parts.length) parts.push(String(rest));
  setT('lkcW', parts.join(' '));
  const big = v >= 1e12 ? [1e12, 'tn'] : v >= 1e9 ? [1e9, 'b'] : v >= 1e6 ? [1e6, 'm'] : v >= 1e3 ? [1e3, 't'] : [1, ''];
  setT('lkcW2', lkcF(v / big[0]) + (big[1] ? ' ' + nm(big[1]) : ''));
}
document.addEventListener('numera:languagechange', lkcCalc);
document.addEventListener('DOMContentLoaded', lkcCalc);
function cgpLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function cgpN(x, d){ return new Intl.NumberFormat(cgpLoc(), {minimumFractionDigits: 0, maximumFractionDigits: d}).format(x); }
function cgpPct(x){ return new Intl.NumberFormat(cgpLoc(), {style: 'percent', minimumFractionDigits: 0, maximumFractionDigits: 2}).format(Math.round(x * 100) / 10000); }
function cgpCalc(){
  if(!$('cgpC')) return;
  const ids = ['cgpP', 'cgpD', 'cgpR', 'cgpA', 'cgpAP'], msg = $('cgpMsg'), ds = (msg && msg.dataset) || {};
  const c = b4In('cgpC'), s = b4In('cgpS'), n = b4In('cgpN'), f = b4In('cgpF'), t = b4In('cgpT');
  if(!(s > 0 && s <= 100) || !(n >= 0 && n < s) || !(c >= 0 && c <= s) || !(f > 0 && f <= 20)) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const ten = s === 10;
  setT('cgpP', ten ? cgpPct(c * f) : '—');
  if(c < n) setT('cgpD', ds.f || '—');
  else { const X = 1 + 3 * (s - c) / (s - n); setT('cgpD', cgpN(Math.floor(X * 10 + 1e-9) / 10, 1)); }
  setT('cgpR', ten && t >= 0 && t <= 100 ? cgpN(Math.round(t / f * 100) / 100, 2) : '—');
  const gp = [1, 2, 3, 4, 5, 6].map(i => $('cgpG' + i)).filter(e => e && e.value !== '').map(e => Number(e.value));
  if(gp.length){ const a = gp.reduce((x, y) => x + y, 0) / gp.length; setT('cgpA', cgpN(Math.round(a * 100) / 100, 2)); setT('cgpAP', cgpPct(a * 9.5)); }
  else { setT('cgpA', '—'); setT('cgpAP', '—'); }
}
document.addEventListener('numera:languagechange', cgpCalc);
document.addEventListener('DOMContentLoaded', cgpCalc);
function mkpLoc(){ const lc = pageLangCode(); return lc === 'ar' ? 'ar-u-nu-latn' : (lc === 'en' || lc === 'hi' ? 'en-IN' : nwLoc()); }
function mkpN(x){ return new Intl.NumberFormat(mkpLoc(), {maximumFractionDigits: 2}).format(x); }
function mkpPct(x){ return new Intl.NumberFormat(mkpLoc(), {style: 'percent', maximumFractionDigits: 2}).format(Math.round(x * 100) / 10000); }
function mkpCalc(){
  if(!$('mkpO1')) return;
  const ids = ['mkpT', 'mkpP', 'mkpB', 'mkpH', 'mkpL'], msg = $('mkpMsg'), rows = [];
  for(let i = 1; i <= 8; i++){
    if(!$('mkpO' + i)) continue;
    const o = b4In('mkpO' + i), m = b4In('mkpM' + i);
    if(isNaN(o)) continue;
    if(!(m > 0) || !(o >= 0) || o > m) return b4Fail(ids, msg, 'x');
    rows.push([o, m]);
  }
  if(!rows.length) return b4Fail(ids, msg, 'e');
  b4Ok(msg);
  const so = rows.reduce((a, r) => a + r[0], 0), sm = rows.reduce((a, r) => a + r[1], 0), p = rows.map(r => r[0] / r[1] * 100);
  setT('mkpT', '\u2066' + mkpN(so) + ' / ' + mkpN(sm) + '\u2069'); setT('mkpP', mkpPct(so / sm * 100));
  setT('mkpH', mkpPct(Math.max(...p))); setT('mkpL', mkpPct(Math.min(...p)));
  const n = b4In('mkpN');
  if(n >= 1 && n < rows.length && Math.floor(n) === n){
    const top = rows.slice().sort((a, b) => b[0] / b[1] - a[0] / a[1]).slice(0, n);
    setT('mkpB', mkpPct(top.reduce((a, r) => a + r[0], 0) / top.reduce((a, r) => a + r[1], 0) * 100));
  } else setT('mkpB', '—');
}
document.addEventListener('numera:languagechange', mkpCalc);
document.addEventListener('DOMContentLoaded', mkpCalc);
function mkrCalc(){
  if(!$('mkrT')) return;
  const ids = ['mkrNeed', 'mkrLeft', 'mkrPct'], msg = $('mkrMsg');
  const tg = b4In('mkrT'), mx = b4In('mkrMax'), hv = isNaN(b4In('mkrHave')) ? 0 : b4In('mkrHave'), hm = isNaN(b4In('mkrHaveMax')) ? 0 : b4In('mkrHaveMax');
  if(msg) msg.textContent = '';
  if(!(tg >= 0 && tg <= 100) || !(mx > 0) || !(hv >= 0) || !(hm >= 0) || hv > hm || hm > mx){ ids.forEach(i => setT(i, '—')); return; }
  const need = tg * mx / 100, left = need - hv, rem = mx - hm;
  setT('mkrNeed', '\u2066' + mkpN(need) + ' / ' + mkpN(mx) + '\u2069');
  const pe = $('mkrPct'); if(pe) pe.dir = left <= 1e-9 ? 'auto' : 'ltr';
  if(left <= 1e-9){ setT('mkrLeft', '0'); setT('mkrPct', tr('mkrDone')); return; }
  setT('mkrLeft', '\u2066' + mkpN(left) + (rem > 0 ? ' / ' + mkpN(rem) : '') + '\u2069');
  setT('mkrPct', rem > 0 ? mkpPct(left / rem * 100) : '—');
  if(left > rem + 1e-9 && msg) msg.textContent = msg.dataset.imp || '';
}
document.addEventListener('numera:languagechange', mkrCalc);
document.addEventListener('DOMContentLoaded', mkrCalc);
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15Rg(lo, hi, d, unit){ return '\u2066' + u2F(lo, d) + '–' + u2F(hi, d) + '\u2069 ' + unit; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
const U15_PW = {u: [1, 1.3, 28, 40], n: [0.8, 1, 25, 35], o: [0.5, 0.7, 15, 25], b: [0.4, 0.6, 11, 20]};
function pnxCalc(){
  if(!$('pnx')) return; const ids = ['pnxR', 'pnxS', 'pnxT'], c = U15_PW[$('pnxC').value], w = uxV('pnxW'), kg = $('pnxU').value === 'kg';
  if(!(c && w >= 1 && w <= 42)) return uxDash(ids);
  const f = kg ? 0.45359237 : 1, u = u15Tr('pnx', kg ? 'kg' : 'lb'), ww = Math.min(w, 40);
  const lo = ww <= 13 ? 1.1 * ww / 13 : 1.1 + c[0] * (ww - 13), hi = ww <= 13 ? 4.4 * ww / 13 : 4.4 + c[1] * (ww - 13);
  setT('pnxR', u15Rg(c[0] * f, c[1] * f, 2, u) + ' ' + u15Tr('pnx', 'wk')); setT('pnxS', u15Rg(lo * f, hi * f, 1, u)); setT('pnxT', u15Rg(c[2] * f, c[3] * f, 1, u));
}
function vbxCalc(){
  if(!$('vbx')) return; const ids = ['vbxA', 'vbxN', 'vbxO', 'vbxV'], a = u15D('vbxD1'), b = u15D('vbxD2'), c = u15D('vbxD3');
  if(!(a < b && b < c)) return uxDash(ids);
  const c1 = (b - a) / 864e5, c2 = (c - b) / 864e5; if(!(c1 >= 15 && c1 <= 60 && c2 >= 15 && c2 <= 60)) return uxDash(ids);
  const avg = (c1 + c2) / 2, nx = c + Math.round(avg) * 864e5;
  setT('vbxA', uxN(avg, 1)); setT('vbxN', u15Fmt(nx, true)); setT('vbxO', u15Fmt(nx - 14 * 864e5, true)); setT('vbxV', uxN(Math.abs(c2 - c1), 0));
}
function qdxCalc(){
  if(!$('qdx')) return; const ids = ['qdxD', 'qdxR', 'qdxC'], kg = $('qdxU').value === 'kg', L = uxV('qdxL'), W = uxV('qdxW');
  if(!(L > 0 && L < 500 && W >= 1 && W <= 520)) return uxDash(ids);
  const d = L * (kg ? 7700 : 3500) / (W * 7), r = L / W, rk = kg ? r : r * 0.45359237;
  setT('qdxD', uxN(Math.round(d), 0)); setT('qdxR', u2F(r, 2) + ' ' + u15Tr('qdx', kg ? 'kg' : 'lb'));
  setT('qdxC', u15Tr('qdx', rk <= 0.5 ? 'ok' : rk <= 1 ? 'hi' : 'fast'));
}
function bteCalc(){
  if(!$('bte')) return; const ids = ['bteN', 'bteW', 'bteY'], e = $('bteD'); if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), t = isNaN(u15D('bteT')) ? u15Today() : u15D('bteT'), ty = new Date(t).getUTCFullYear();
  const on = y => { const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; return Date.UTC(y, p[1] - 1, p[1] === 2 && p[2] === 29 && !leap ? 28 : p[2]); };
  let y = ty, d = on(y); if(d < t) { y++; d = on(y); }
  if(!(y - p[0] >= 0)) return uxDash(ids);
  setT('bteN', uxN(Math.round((d - t) / 864e5), 0)); setT('bteW', u15Fmt(d, true)); setT('bteY', uxN(y - p[0], 0));
}
function u15Pay(P, r, n){ const i = r / 1200; return i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n; }
function mpbCalc(){
  if(!$('mpb')) return; const ids = ['mpbS', 'mpbA', 'mpbB', 'mpbC'], L = uxV('mpbL'), T = uxV('mpbT'), R = uxV('mpbR'), P = uxV('mpbP'), R2 = uxV('mpbR2');
  if(!(L > 0 && T > 0 && T <= 50 && R >= 0 && R < 40 && P > 0 && P < 20 && R2 >= 0 && R2 < 40)) return uxDash(ids);
  const cash = L * P / 100, n = Math.round(T * 12), a = u15Pay(L, R2, n), b = u15Pay(L - cash, R, n), df = Math.abs(a - b);
  setT('mpbA', u2F(a, 2)); setT('mpbB', u2F(b, 2)); setT('mpbC', u2F(cash, 2));
  setT('mpbS', df < 0.005 ? u15Tr('mpb', 'eq') : u15Tr('mpb', a < b ? 'pts' : 'pay').replace('{x}', u2F(df, 2)));
}
function psxCalc(){
  if(!$('psx')) return; const ids = ['psxF', 'psxM', 'psxL', 'psxT'], B = uxV('psxB'), r = uxV('psxR') / 100, g = u13Opt('psxG') / 100, n = uxV('psxN');
  if(!(B > 0 && r > -0.5 && r < 1 && g > -0.5 && g < 1 && n >= 1 && n <= 100 && Math.round(n) === n)) return uxDash(ids);
  const q = (1 + g) / (1 + r), p1 = Math.abs(r - g) < 1e-12 ? B * (1 + r) / n : B * (r - g) / (1 - Math.pow(q, n));
  let tot = 0; for(let k = 0; k < n; k++) tot += p1 * Math.pow(1 + g, k);
  setT('psxF', u2F(p1, 2)); setT('psxM', u2F(p1 / 12, 2)); setT('psxL', u2F(p1 * Math.pow(1 + g, n - 1), 2)); setT('psxT', u2F(tot, 2));
}
const U15_CALCS = {pnx: pnxCalc, vbx: vbxCalc, qdx: qdxCalc, bte: bteCalc, mpb: mpbCalc, psx: psxCalc};
function u15All(){ Object.values(U15_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u15All);
document.addEventListener('DOMContentLoaded', u15All);
