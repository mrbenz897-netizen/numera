/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function areaCalc(){
  if(!$('areaShape')) return;
  const s = $('areaShape').value;
  const L1 = get('areaL1'), L2 = get('areaL2'), H = get('areaH'), R = get('areaR');
  let a = 0;
  if(s === 'rect') a = L1 * L2;
  else if(s === 'tri') a = L1 * H / 2;
  else if(s === 'circ') a = Math.PI * R * R;
  setT('areaResult', num(a,2) + ' m²');
}
function pctCalc(){
  if(!$('mpValue')) return;
  const v=get('mpValue'), p=get('mpPercent');
  setT('mpResult', num(v*p/100,2));
}
function pctChange(){
  if(!$('mcFrom')) return;
  const a=get('mcFrom'), b=get('mcTo');
  setT('mcResult', num(a > 0 ? (b-a)/a*100 : 0,1) + '%');
  setT('mcDelta', num(b-a,2));
}
function fracCalc(){
  if(!$('mfA1')) return;
  const a1=get('mfA1'), b1=get('mfB1'), a2=get('mfA2'), b2=get('mfB2');
  const op=$('mfOp').value;
  let r, den;
  if(op === 'add'){ r = a1*b2 + a2*b1; den = b1*b2; }
  else if(op === 'sub'){ r = a1*b2 - a2*b1; den = b1*b2; }
  else if(op === 'mul'){ r = a1*a2; den = b1*b2; }
  else { r = a1*b2; den = b1*a2; }
  if(den === 0){ setT('mfResult','—'); return; }
  let g = Math.abs(r), t = Math.abs(den);
  while(t){ const m = g % t; g = t; t = m; }
  g = g || 1;
  r /= g; den /= g;
  setT('mfResult', r + '/' + den);
}
function expCalc(){
  if(!$('mxBase')) return;
  const b=get('mxBase'), e=get('mxExp');
  setT('mxResult', num(Math.pow(b,e),4));
}
function rootCalc(){
  if(!$('mrValue')) return;
  const v=get('mrValue'), n=get('mrRoot');
  setT('mrResult', num(Math.pow(Math.abs(v), 1/(n || 2)),4));
}
function triCalc(){
  if(!$('triA')) return;
  const a = get('triA'), b = get('triB'), c = get('triC');
  const s = (a + b + c) / 2;
  const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
  setT('triArea', num(area,2));
  setT('triPerim', num(a + b + c,2));
}
function quadCalc(){
  if(!$('quadA')) return;
  const a = get('quadA'), b = get('quadB'), c = get('quadC');
  if(a === 0) { setT('quadX1', tr('noSolution')); setT('quadX2', '—'); return; }
  const disc = b * b - 4 * a * c;
  if(disc < 0) { setT('quadX1', tr('noSolution')); setT('quadX2', tr('noSolution')); return; }
  const sq = Math.sqrt(disc);
  const x1 = (-b + sq) / (2 * a);
  const x2 = (-b - sq) / (2 * a);
  setT('quadX1', num(x1,4));
  setT('quadX2', num(x2,4));
}
function slopeCalc(){
  if(!$('slpY2')) return;
  const y2 = get('slpY2'), y1 = get('slpY1'), x2 = get('slpX2'), x1 = get('slpX1');
  const dx = x2 - x1;
  const m = dx === 0 ? NaN : (y2 - y1) / dx;
  setT('slpSlope', isNaN(m) ? tr('noSolution') : num(m,3));
  setT('slpAngle', isNaN(m) ? '—' : num(Math.atan(m) * 180 / Math.PI, 1) + '°');
}
function circleCalc(){
  if(!$('ciRadius')) return;
  const r = get('ciRadius');
  const area = Math.PI * r * r;
  const circ = 2 * Math.PI * r;
  setT('ciArea', num(area,2));
  setT('ciCirc', num(circ,2));
}
function distPointsCalc(){
  if(!$('dtX1')) return;
  const x1=get('dtX1'),y1=get('dtY1'),x2=get('dtX2'),y2=get('dtY2');
  const d = Math.sqrt((x2-x1)**2 + (y2-y1)**2);
  setT('dtDist', num(d,2));
}
function midCalc(){
  if(!$('mdX1')) return;
  const x1=get('mdX1'),y1=get('mdY1'),x2=get('mdX2'),y2=get('mdY2');
  setT('mdX', num((x1+x2)/2,2));
  setT('mdY', num((y1+y2)/2,2));
}
function ratioCalc(){
  if(!$('raA1')) return;
  const a1=get('raA1'),a2=get('raA2'),b1=get('raB1');
  const ratio = a2>0 ? (a1/a2) : 0;
  const b2 = a1>0 ? b1 * a2 / a1 : 0;
  setT('raRatio', num(ratio,3));
  setT('raB2', num(b2,2));
}
function sphereCalc(){
  if(!$('spRadius')) return;
  const r=get('spRadius');
  const vol=4/3*Math.PI*Math.pow(r,3);
  const surf=4*Math.PI*Math.pow(r,2);
  setT('spVolume', num(vol,2)+' u³');
  setT('spSurface', num(surf,2)+' u²');
  setT('spDiameter', num(r*2,2));
}
function arcSector(){
  if(!$('asRadius')) return;
  const r=get('asRadius'), deg=get('asAngle')||0;
  const arc=2*Math.PI*r*(deg/360);
  const sector=Math.PI*Math.pow(r,2)*(deg/360);
  const circ=2*Math.PI*r;
  const area=Math.PI*Math.pow(r,2);
  setT('asArc', num(arc,2));
  setT('asSector', num(sector,2));
  setT('asCirc', num(circ,2));
  setT('asArea', num(area,2));
}
function matCalc(){
  if(!$('matA')) return;
  const a=get('matA'),b=get('matB'),c=get('matC'),d=get('matD');
  const det=a*d-b*c;
  setT('matDet', num(det,2));
  setT('matInv', det===0 ? tr('noSolution') : '[ ' + num(d/det,3) + ', ' + num(-b/det,3) + ' ; ' + num(-c/det,3) + ', ' + num(a/det,3) + ' ]');
}
function pythCalc(){
  if(!$('pythA')) return;
  const a=get('pythA'), b=get('pythB');
  const c=Math.sqrt(a*a+b*b);
  setT('pythC', num(c,2));
  setT('pythArea', num((a*b)/2,2));
}
function gclCalc(){
  if(!$('gclA')) return;
  const a=Math.abs(Math.round(get('gclA'))), b=Math.abs(Math.round(get('gclB')));
  if(!(a > 0) || !(b > 0)){ setT('gclGcf','—'); setT('gclLcm','—'); return; }
  const gcd=(x,y)=>y===0?x:gcd(y,x%y);
  const g=gcd(a,b), l=a*b/g;
  setT('gclGcf', g);
  setT('gclLcm', l);
}
function probCalc(){
  if(!$('probFav')) return;
  const fav=get('probFav'), total=get('probTotal');
  if(total<=0){ setT('probValue','—'); return; }
  setT('probValue', num(fav/total*100,1)+'%');
}
function permCalc(){
  if(!$('permN')) return;
  const n=Math.round(get('permN')), r=Math.round(get('permR'));
  if(n < 0 || r < 0 || r > n || n > 170){ setT('permResult','—'); setT('permComb','—'); return; }
  let perm = 1; for(let i = n - r + 1; i <= n; i++) perm *= i;
  let comb = 1; for(let i = 1; i <= r; i++) comb = comb * (n - r + i) / i;
  setT('permResult', num(perm,0));
  setT('permComb', num(Math.round(comb),0));
}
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
const FX_PEG = {SAR: [3.75, 'sama'], AED: [3.6725, 'cbuae'], QAR: [3.64, 'qcb'], BHD: [0.376, 'cbb'], OMR: [1 / 2.6008, 'cbo'], JOD: [0.709, 'cbj']};
const FX_ECB_CODES = ['AUD','BRL','CAD','CHF','CNY','CZK','DKK','GBP','HKD','HUF','IDR','ILS','INR','ISK','JPY','KRW','MXN','MYR','NOK','NZD','PHP','PLN','RON','SEK','SGD','THB','TRY','USD','ZAR'];
const FX_DEF = {en: ['USD', 'EUR'], ar: ['USD', 'SAR'], de: ['EUR', 'USD'], fr: ['EUR', 'USD'], es: ['EUR', 'USD'], pt: ['USD', 'BRL'], zh: ['USD', 'CNY'], ru: ['USD', 'EUR']};
const FX_T = {
 en: {ecb: 'ECB reference rate of {d}', peg: 'fixed rate {r} per US dollar ({b})', er: 'ExchangeRate-API, updated {d}', cross: 'Cross rate calculated by Calcrely.', usd: 'US dollar (base)',
      load: 'Loading more currencies…', ok: '{n} more currencies added. Rates by ExchangeRate-API.', fail: 'More currencies are not available right now. The main list above still works.', grp: 'More currencies (ExchangeRate-API)',
      stale: 'Note: these rates are from {d}. Check a current source before relying on them.', wait: 'Loading rates…', off: 'Rates could not be loaded. Please reload the page.', need: 'This link uses a currency from the extended list. Press “More currencies” to load it.'},
 ar: {ecb: 'سعر البنك المركزي الأوروبي المرجعي بتاريخ {d}', peg: 'سعر ثابت {r} لكل دولار أمريكي ({b})', er: 'ExchangeRate-API، آخر تحديث {d}', cross: 'السعر المتقاطع محسوب بواسطة Calcrely.', usd: 'الدولار الأمريكي (الأساس)',
      load: 'جارٍ تحميل عملات إضافية…', ok: 'أُضيفت {n} عملة. الأسعار من ExchangeRate-API.', fail: 'العملات الإضافية غير متاحة الآن. القائمة الأساسية أعلاه تعمل كالمعتاد.', grp: 'عملات إضافية (ExchangeRate-API)',
      stale: 'تنبيه: هذه الأسعار بتاريخ {d}. تحقّق من مصدر حديث قبل الاعتماد عليها.', wait: 'جارٍ تحميل الأسعار…', off: 'تعذّر تحميل الأسعار. أعد تحميل الصفحة.', need: 'هذا الرابط يستخدم عملة من القائمة الإضافية. اضغط «عملات إضافية» لتحميلها.'},
 de: {ecb: 'EZB-Referenzkurs vom {d}', peg: 'Festkurs {r} je US-Dollar ({b})', er: 'ExchangeRate-API, aktualisiert {d}', cross: 'Kreuzkurs von Calcrely berechnet.', usd: 'US-Dollar (Basis)',
      load: 'Weitere Währungen werden geladen…', ok: '{n} weitere Währungen hinzugefügt. Kurse von ExchangeRate-API.', fail: 'Weitere Währungen sind gerade nicht verfügbar. Die Hauptliste oben funktioniert weiterhin.', grp: 'Weitere Währungen (ExchangeRate-API)',
      stale: 'Hinweis: Diese Kurse stammen vom {d}. Prüfen Sie eine aktuelle Quelle, bevor Sie sich darauf verlassen.', wait: 'Kurse werden geladen…', off: 'Kurse konnten nicht geladen werden. Bitte laden Sie die Seite neu.', need: 'Dieser Link nutzt eine Währung aus der erweiterten Liste. Drücken Sie „Weitere Währungen“, um sie zu laden.'},
 fr: {ecb: 'taux de référence de la BCE du {d}', peg: 'taux fixe de {r} par dollar américain ({b})', er: 'ExchangeRate-API, mis à jour le {d}', cross: 'Taux croisé calculé par Calcrely.', usd: 'dollar américain (base)',
      load: 'Chargement d’autres devises…', ok: '{n} devises ajoutées. Taux fournis par ExchangeRate-API.', fail: 'Les autres devises ne sont pas disponibles pour le moment. La liste principale ci-dessus fonctionne toujours.', grp: 'Autres devises (ExchangeRate-API)',
      stale: 'Remarque : ces taux datent du {d}. Vérifiez une source à jour avant de vous y fier.', wait: 'Chargement des taux…', off: 'Impossible de charger les taux. Veuillez recharger la page.', need: 'Ce lien utilise une devise de la liste étendue. Appuyez sur « Autres devises » pour la charger.'},
 es: {ecb: 'tipo de referencia del BCE del {d}', peg: 'tipo fijo de {r} por dólar estadounidense ({b})', er: 'ExchangeRate-API, actualizado el {d}', cross: 'Tipo cruzado calculado por Calcrely.', usd: 'dólar estadounidense (base)',
      load: 'Cargando más monedas…', ok: 'Se añadieron {n} monedas. Tipos de ExchangeRate-API.', fail: 'Las monedas adicionales no están disponibles ahora. La lista principal de arriba sigue funcionando.', grp: 'Más monedas (ExchangeRate-API)',
      stale: 'Aviso: estos tipos son del {d}. Consulta una fuente actual antes de usarlos.', wait: 'Cargando tipos…', off: 'No se pudieron cargar los tipos. Vuelve a cargar la página.', need: 'Este enlace usa una moneda de la lista ampliada. Pulsa «Más monedas» para cargarla.'},
 pt: {ecb: 'taxa de referência do BCE de {d}', peg: 'taxa fixa de {r} por dólar americano ({b})', er: 'ExchangeRate-API, atualizado em {d}', cross: 'Taxa cruzada calculada pela Calcrely.', usd: 'dólar americano (base)',
      load: 'Carregando mais moedas…', ok: '{n} moedas adicionadas. Taxas da ExchangeRate-API.', fail: 'As moedas extras não estão disponíveis agora. A lista principal acima continua funcionando.', grp: 'Mais moedas (ExchangeRate-API)',
      stale: 'Aviso: estas taxas são de {d}. Confira uma fonte atual antes de usá-las.', wait: 'Carregando taxas…', off: 'Não foi possível carregar as taxas. Recarregue a página.', need: 'Este link usa uma moeda da lista ampliada. Toque em “Mais moedas” para carregá-la.'},
 zh: {ecb: '欧洲央行 {d} 参考汇率', peg: '固定汇率：1 美元 = {r}（{b}）', er: 'ExchangeRate-API，更新于 {d}', cross: '交叉汇率由 Calcrely 计算。', usd: '美元（基准）',
      load: '正在载入更多货币…', ok: '已添加 {n} 种货币。汇率来自 ExchangeRate-API。', fail: '更多货币暂时无法使用。上方的主要列表仍可正常使用。', grp: '更多货币（ExchangeRate-API）',
      stale: '注意：这些汇率的日期是 {d}。使用前请核对最新来源。', wait: '正在载入汇率…', off: '无法载入汇率，请刷新页面。', need: '此链接使用了扩展列表中的货币。请点击“更多货币”载入。'},
 ru: {ecb: 'справочный курс ЕЦБ на {d}', peg: 'фиксированный курс {r} за доллар США ({b})', er: 'ExchangeRate-API, обновлено {d}', cross: 'Кросс-курс рассчитан Calcrely.', usd: 'доллар США (база)',
      load: 'Загрузка других валют…', ok: 'Добавлено валют: {n}. Курсы от ExchangeRate-API.', fail: 'Другие валюты сейчас недоступны. Основной список выше работает.', grp: 'Другие валюты (ExchangeRate-API)',
      stale: 'Внимание: курсы на {d}. Сверьтесь с актуальным источником, прежде чем на них полагаться.', wait: 'Загрузка курсов…', off: 'Не удалось загрузить курсы. Обновите страницу.', need: 'В ссылке указана валюта из расширенного списка. Нажмите «Другие валюты», чтобы её загрузить.'}
};
const FX_BANK = {
 sama: {en: 'Saudi Central Bank', ar: 'البنك المركزي السعودي'}, cbuae: {en: 'Central Bank of the UAE', ar: 'مصرف الإمارات العربية المتحدة المركزي'},
 qcb: {en: 'Qatar Central Bank', ar: 'مصرف قطر المركزي'}, cbb: {en: 'Central Bank of Bahrain', ar: 'مصرف البحرين المركزي'},
 cbo: {en: 'Central Bank of Oman', ar: 'البنك المركزي العُماني'}, cbj: {en: 'Central Bank of Jordan', ar: 'البنك المركزي الأردني'}
};
const FX = {ecb: null, er: null, erDate: null, loading: false};
function fxL(){ return FX_T[pageLangCode()] ? pageLangCode() : 'en'; }
function fxT(k, v){ let s = FX_T[fxL()][k]; for(const x in (v || {})) s = s.replace('{' + x + '}', v[x]); return s; }
function fxLoc(){ return pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale(); }
function fxDate(iso){ try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}); } catch(_) { return iso; } }
function fxName(c){ try { const n = new Intl.DisplayNames([pageLangCode()], {type: 'currency'}).of(c); return n && n !== c ? n : ''; } catch(_) { return ''; } }
function fxPerUsd(c){
  if(c === 'USD') return 1;
  if(FX_PEG[c]) return FX_PEG[c][0];
  if(FX.ecb){ const u = FX.ecb.rates.USD; if(c === 'EUR') return 1 / u; if(FX.ecb.rates[c]) return FX.ecb.rates[c] / u; }
  if(FX.er && FX.er[c]) return FX.er[c];
  return null;
}
function fxSrcOf(c){
  if(c === 'USD') return '';
  if(FX_PEG[c]){ const b = FX_BANK[FX_PEG[c][1]]; return c + ': ' + fxT('peg', {r: (+FX_PEG[c][0].toFixed(6)).toLocaleString(fxLoc(), {maximumFractionDigits: 6}) + ' ' + c, b: b[fxL()] || b.en}); }
  if(c === 'EUR' || (FX.ecb && FX.ecb.rates[c])) return c + ': ' + fxT('ecb', {d: FX.ecb ? fxDate(FX.ecb.date) : '—'});
  if(FX.er && FX.er[c]) return c + ': ' + fxT('er', {d: FX.erDate || '—'});
  return '';
}
function fxBaseCodes(){ return [...new Set(['EUR', ...FX_ECB_CODES, ...Object.keys(FX_PEG)])].sort(); }
function fxOpt(c){ const o = document.createElement('option'); o.value = c; const n = fxName(c); o.textContent = n ? c + ' — ' + n : c; return o; }
function fxFill(sel){
  const keep = sel.value || sel.dataset.want || '';
  sel.innerHTML = '';
  fxBaseCodes().forEach(c => sel.appendChild(fxOpt(c)));
  if(FX.er){
    const base = new Set(fxBaseCodes()), g = document.createElement('optgroup'); g.label = fxT('grp');
    Object.keys(FX.er).filter(c => !base.has(c) && /^[A-Z]{3}$/.test(c)).sort().forEach(c => g.appendChild(fxOpt(c)));
    if(g.children.length) sel.appendChild(g);
  }
  if(keep && [...sel.options].some(o => o.value === keep)) sel.value = keep;
}
function calcFx(){
  const out = $('fxOut'); if(!out) return;
  const a = get('fxAmt'), f = $('fxFrom').value, t = $('fxTo').value, rf = fxPerUsd(f), rt = fxPerUsd(t);
  const note = $('fxSrc'), warn = $('fxStale');
  if(rf == null || rt == null){ out.textContent = '—'; setT('fxRate', '—'); setT('fxInv', '—'); note.textContent = FX.ecb === false ? fxT('off') : fxT('wait'); return; }
  const r = rt / rf, loc = fxLoc();
  const m = (v, c) => { try { return v.toLocaleString(loc, {style: 'currency', currency: c, currencyDisplay: 'code', maximumFractionDigits: Math.abs(v) < 1 && v ? 6 : undefined}); } catch(_) { return num(v) + ' ' + c; } };
  const s6 = v => v.toLocaleString(loc, {maximumSignificantDigits: 6});
  out.textContent = m(a * r, t);
  setT('fxRate', '1 ' + f + ' = ' + s6(r) + ' ' + t);
  setT('fxInv', '1 ' + t + ' = ' + s6(1 / r) + ' ' + f);
  const src = [fxSrcOf(f), fxSrcOf(t)].filter(Boolean);
  if(src.length === 2 && src[0].slice(5) === src[1].slice(5)) src.splice(0, 2, f + ', ' + t + src[0].slice(3));   /* same source: "EUR, JPY: ECB reference rate of …" */
  const ecbDirect = FX.ecb && ((f === 'EUR' && FX.ecb.rates[t]) || (t === 'EUR' && FX.ecb.rates[f]));   /* ECB publishes EUR rates directly */
  note.textContent = ((src.length ? src.join(' · ') + '. ' : '') + (f !== t && f !== 'USD' && t !== 'USD' && !ecbDirect ? fxT('cross') : '')).trim();
  const age = FX.ecb ? (Date.now() - Date.parse(FX.ecb.date + 'T16:00:00Z')) / 864e5 : 0;
  const usesEcb = [f, t].some(c => c === 'EUR' || (FX.ecb && FX.ecb.rates[c] && c !== 'USD'));
  warn.hidden = !(usesEcb && age > 6); if(!warn.hidden) warn.textContent = fxT('stale', {d: fxDate(FX.ecb.date)});
}
function fxSwap(){ const f = $('fxFrom'), t = $('fxTo'), v = f.value; f.value = t.value; t.value = v; calcFx(); f.dispatchEvent(new Event('change', {bubbles: true})); }
function fxEmbedded(){ try { return window.top !== window.self || /[?&]embed=/.test(location.search); } catch(_) { return true; } }
async function fxMore(){
  const btn = $('fxMore'), st = $('fxMoreNote'); if(!btn || FX.loading || FX.er) return;
  if(fxEmbedded()){ btn.hidden = true; return; }      /* ExchangeRate-API terms: no redistribution — never inside a frame/widget */
  FX.loading = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); st.textContent = fxT('load');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), 12000);
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', {signal: ctrl ? ctrl.signal : undefined, credentials: 'omit', referrerPolicy: 'no-referrer'});
    const d = await r.json();
    if(!r.ok || d.result !== 'success' || !d.rates || !(d.rates.EUR > 0)) throw new Error('data');
    FX.er = {}; for(const k in d.rates) if(d.rates[k] > 0 && isFinite(d.rates[k])) FX.er[k] = +d.rates[k];
    FX.erDate = new Date(d.time_last_update_unix * 1000).toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
    const base = new Set(fxBaseCodes()), n = Object.keys(FX.er).filter(c => !base.has(c)).length;
    ['fxFrom', 'fxTo'].forEach(id => fxFill($(id)));
    st.textContent = fxT('ok', {n}); btn.hidden = true; $('fxCredit').hidden = false;
    calcFx();
  } catch(_) {
    FX.er = null; st.textContent = fxT('fail'); btn.disabled = false;
  } finally { clearTimeout(timer); FX.loading = false; btn.removeAttribute('aria-busy'); }
}
function fxInit(){
  const box = $('fx'); if(!box) return;
  const d = FX_DEF[pageLangCode()] || FX_DEF.en;
  ['fxFrom', 'fxTo'].forEach((id, i) => { const s = $(id); fxFill(s); s.value = d[i]; });
  $('fxSwap').addEventListener('click', fxSwap);
  if(fxEmbedded()) $('fxMore').hidden = true; else $('fxMore').addEventListener('click', fxMore);
  /* shared link that needs an extended-list currency -> tell the visitor how to load it */
  const m = /^#fx\/(.+)$/.exec(location.hash);
  if(m){ const q = new URLSearchParams(m[1]), base = new Set(fxBaseCodes());
    const want = ['fxFrom', 'fxTo'].filter(id => q.get(id) && !base.has(q.get(id)));
    want.forEach(id => { $(id).dataset.want = q.get(id); });
    if(want.length && !fxEmbedded()) $('fxMoreNote').textContent = fxT('need'); }
  calcFx();
  fetch('/fx-rates.json', {cache: 'no-cache'}).then(r => { if(!r.ok) throw 0; return r.json(); })
    .then(j => { if(!j || !j.rates || !(j.rates.USD > 0)) throw 0; FX.ecb = j; calcFx(); })
    .catch(() => { FX.ecb = false; calcFx(); });
}
document.addEventListener('DOMContentLoaded', fxInit);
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
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function pomCalc(){
  if(!$('pomP')) return;
  const ids = ['pomM', 'pomY', 'pomT', 'pomB'], msg = $('pomMsg');
  const P = b4In('pomP'), r = b4In('pomR'), mx = $('pomJ').value === 'j' ? 15e5 : 9e5;
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > mx) return b4Fail(ids, msg, mx === 9e5 ? 'ms' : 'mj');
  b4Ok(msg);
  const m = Math.round(P * r / 1200);
  setT('pomM', dpF(m)); setT('pomY', dpF(m * 12)); setT('pomT', dpF(m * 60)); setT('pomB', dpF(P + m * 60));
}
function nscCalc(){
  if(!$('nscP')) return;
  const ids = ['nscA', 'nscI', 'nscY1', 'nscY5'], msg = $('nscMsg');
  const P = b4In('nscP'), r = b4In('nscR');
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const A = P * Math.pow(1 + r / 100, 5), y1 = P * r / 100, y5 = P * Math.pow(1 + r / 100, 4) * r / 100;
  setT('nscA', dpF(Math.round(A))); setT('nscI', dpF(Math.round(A - P))); setT('nscY1', dpF(Math.round(y1))); setT('nscY5', dpF(Math.round(y5)));
}
function kvpCalc(){
  if(!$('kvpP')) return;
  const ids = ['kvpA', 'kvpI', 'kvpD'], msg = $('kvpMsg');
  if(!$('kvpS').value && !$('kvpS').dataset.t){ $('kvpS').dataset.t = 1; $('kvpS').value = new Date().toISOString().slice(0, 10); }
  const P = b4In('kvpP'), d = $('kvpS').value;
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const t = new Date(d + 'T00:00:00Z'); const day = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + 115);
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(day, last));
  setT('kvpA', dpF(P * 2)); setT('kvpI', dpF(P));
  setT('kvpD', new Intl.DateTimeFormat(dpLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}).format(t));
}
function scsCalc(){
  if(!$('scsP')) return;
  const ids = ['scsQ', 'scsM', 'scsY', 'scsT', 'scsB'], msg = $('scsMsg');
  const P = b4In('scsP'), r = b4In('scsR');
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > 3e6) return b4Fail(ids, msg, 'mx');
  b4Ok(msg);
  const q = Math.round(P * r / 400);
  setT('scsQ', dpF(q)); setT('scsM', dpF(Math.round(q / 3))); setT('scsY', dpF(q * 4)); setT('scsT', dpF(q * 20)); setT('scsB', dpF(P + q * 20));
}
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { pomCalc(); nscCalc(); kvpCalc(); scsCalc(); }));
