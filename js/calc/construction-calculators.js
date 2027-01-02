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
function volumeCalc(){
  if(!$('volShape')) return;
  const s = $('volShape').value;
  const L1 = get('volL1'), L2 = get('volL2'), H = get('volH'), R = get('volR');
  let v = 0;
  if(s === 'cuboid') v = L1 * L2 * H;
  else if(s === 'cyl') v = Math.PI * R * R * H;
  else if(s === 'sph') v = 4/3 * Math.PI * Math.pow(R,3);
  setT('volResult', num(v,2) + ' m³');
}
function paintCalc(){
  if(!$('paintArea')) return;
  const coats = parseInt($('paintCoats').value, 10) || 1;
  setT('paintResult', get('paintCoverage') > 0 ? num(get('paintArea') * coats / get('paintCoverage'), 1) + ' ' + tr('unitL') : '—');
}
function tileCalc(){
  if(!$('tileArea')) return;
  const tileM2 = Math.pow(get('tileSize') / 100, 2);
  if(!(tileM2 > 0) || !(get('tileArea') > 0)){ setT('tileResult','—'); setT('tileResult2','—'); return; }
  const base = get('tileArea') / tileM2;
  setT('tileResult', Math.ceil(base - 1e-9) + ' ' + tr('units'));
  setT('tileResult2', Math.ceil(base * (1 + get('tileWaste') / 100)) + ' ' + tr('units'));
}
function stairCalc(){
  if(!$('stHeight')) return;
  const h = get('stHeight');
  const riser = get('stRiser');
  if(h <= 0 || riser <= 0) return;
  const steps = Math.ceil(h / riser);
  const actualRiser = h / steps;
  const tread = get('stTread');
  const run = Math.max(steps - 1, 0) * tread;
  setT('stSteps', steps);
  setT('stActualRiser', num(actualRiser,1) + ' ' + tr('unitMm'));
  setT('stRun', num(run,0) + ' ' + tr('unitMm'));
}
function concreteCalc(){
  if(!$('ccLength')) return;
  const l = get('ccLength'), w = get('ccWidth'), d = get('ccDepth');
  if(l <= 0 || w <= 0 || d <= 0) return;
  const m3 = l * w * d / 100;
  const bags = Math.ceil(m3 / 0.0185);
  setT('ccVolume', num(m3,2) + ' m³');
  setT('ccBags', bags);
}
function roofCalc(){
  if(!$('rcLength')) return;
  const l=get('rcLength'), w=get('rcWidth'), pitch=get('rcPitch');
  const slope = Math.sqrt(1 + (pitch/12)**2);
  const area = l * w * slope;
  setT('rcArea', num(area,2) + ' m²');
}
function floorCalc(){
  if(!$('flLength')) return;
  const l=get('flLength'), w=get('flWidth'), price=get('flPrice');
  const area = l * w;
  const cost = area * price;
  setT('flArea', num(area,2) + ' m²');
  setT('flCost', money(cost));
}
const VAT_CUR_REGION = {SAR:'SA',EGP:'EG',AED:'AE',OMR:'OM',BHD:'BH',JOD:'JO',MAD:'MA',TND:'TN',DZD:'DZ',TRY:'TR',GBP:'GB',CHF:'CH',
  MXN:'MX',ARS:'AR',COP:'CO',CLP:'CL',PEN:'PE',CAD:'CA',KZT:'KZ',UAH:'UA',JPY:'JP',KRW:'KR',AUD:'AU',NZD:'NZ'};
const VAT_REGION_ALIAS = {ar:{SA:'السعودية', AE:'الإمارات'}};
function vatPresetByCurrency(){
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(!preset || !rateEl || preset.dataset.user) return;
  if(/[#&\/](vtPreset|vtRate)=/.test(location.hash)) { preset.dataset.user = '1'; return; }
  const cur = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  const cc = VAT_CUR_REGION[cur], lang = pageLangCode();
  let idx = 0;
  if(cc){
    const names = [];
    try { names.push(new Intl.DisplayNames([lang], {type:'region'}).of(cc)); } catch (_) {}
    if(VAT_REGION_ALIAS[lang] && VAT_REGION_ALIAS[lang][cc]) names.push(VAT_REGION_ALIAS[lang][cc]);
    const opts = [...preset.options];
    const i = opts.findIndex(o => o.value !== 'custom' && names.some(n => n && o.textContent.normalize('NFC').indexOf(n.normalize('NFC')) !== -1));
    if(i >= 0) idx = i;
  }
  if(preset.selectedIndex !== idx){
    preset.selectedIndex = idx; rateEl.value = preset.value; preset.dataset.last = preset.value;
  }
}
document.addEventListener('change', e => {
  const t = e.target;
  if(!t || !t.id) return;
  if((t.id === 'vtPreset' || t.id === 'vtRate') && $('vtPreset')) $('vtPreset').dataset.user = '1';
  if(t.id === 'curSel' && $('vtPreset') && !$('vtPreset').dataset.user){ vatPresetByCurrency(); vatCalc(); }
});
function vatCalc(){
  if(!$('vtAmount')) return;
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(preset && !preset.dataset.auto){ preset.dataset.auto = '1'; vatPresetByCurrency(); }
  if(preset && preset.value !== preset.dataset.last){
    if(preset.value !== 'custom') rateEl.value = preset.value;
    preset.dataset.last = preset.value;
  } else if(preset && preset.value !== 'custom' && parseFloat(preset.value) !== parseFloat(rateEl.value)){
    preset.value = 'custom'; preset.dataset.last = 'custom';
  }
  const amt = get('vtAmount'), rate = get('vtRate');
  vtInvCalc();
  if(!(amt >= 0) || !(rate >= 0) || rate > 100){ ['vtNet','vtTax','vtGross'].forEach(id => setT(id, '—')); return; }
  let net, tax, gross;
  if($('vtMode').value === 'remove'){ gross = amt; net = amt / (1 + rate / 100); tax = gross - net; }
  else { net = amt; tax = amt * rate / 100; gross = net + tax; }
  setT('vtNet', money(net)); setT('vtTax', money(tax)); setT('vtGross', money(gross));
}
function vtInvCalc(){
  const box = $('vtInv'); if(!box) return;
  const rate = get('vtRate'), inc = $('vtInvMode') && $('vtInvMode').value === 'in';
  let sum = 0, n = 0, bad = false;
  box.querySelectorAll('.vt-line').forEach(r => {
    const q = parseFloat(r.querySelector('.vtQ').value), p = parseFloat(r.querySelector('.vtP').value);
    if(isNaN(q) && isNaN(p)) return;
    if(!(q >= 0) || !(p >= 0)){ bad = true; return; }
    sum += q * p; n++;
  });
  if(bad || !(rate >= 0) || rate > 100){ ['vtInvNet','vtInvTax','vtInvGross'].forEach(id => setT(id, '—')); return; }
  const net = inc ? sum / (1 + rate / 100) : sum, gross = inc ? sum : sum * (1 + rate / 100);
  setT('vtInvNet', money(net)); setT('vtInvTax', money(gross - net)); setT('vtInvGross', money(gross));
}
document.addEventListener('change', e => {
  const t = e.target; if(!t || !t.id || !$('zkNisab')) return;
  if(t.id === 'zkNisab' && e.isTrusted) $('zkNisab').dataset.user = '1';
  if(t.id === 'curSel'){ zakatNisabPreset(); zakatCalc(); }
});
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
function uxFr(n, den){ const w = Math.floor(n / den), r = n % den; if(!r) return String(w); const g = uxGcd(r, den), f = (r / g) + '/' + (den / g); return w ? w + ' ' + f : f; }
function uxPace(sec){ const r = Math.round(sec), m = Math.floor(r / 60), s = r % 60; return m + ':' + String(s).padStart(2, '0'); }
function uxaCalc(){
  if(!$('uxa')) return; const cm = uxV('uxaCm'), den = +$('uxaPr').value, ids = ['uxaFr', 'uxaFtIn', 'uxaDec', 'uxaErr'];
  if(!(cm >= 0) || !isFinite(cm)) return uxDash(ids);
  const inch = cm / 2.54, n = Math.round(inch * den), ft = Math.floor(n / (12 * den)), e = (n / den - inch) * 25.4;
  setT('uxaFr', uxFr(n, den) + '″'); setT('uxaFtIn', ft + '′ ' + uxFr(n - ft * 12 * den, den) + '″'); setT('uxaDec', uxN(inch, 4) + ' in');
  setT('uxaErr', (e > 0.0005 ? '+' : e < -0.0005 ? '−' : '') + uxN(Math.abs(e), 2) + ' mm');
}
function uxbCalc(){
  if(!$('uxb')) return; const f = uxV('uxbFt'), ids = ['uxbFtIn', 'uxbIn', 'uxbM', 'uxbCm'];
  if(!(f >= 0) || !isFinite(f)) return uxDash(ids);
  const n = Math.round(f * 12 * 16), ft = Math.floor(n / 192);
  setT('uxbFtIn', ft + '′ ' + uxFr(n - ft * 192, 16) + '″'); setT('uxbIn', uxN(f * 12, 3) + ' in'); setT('uxbM', uxN(f * 0.3048, 4) + ' m'); setT('uxbCm', uxN(f * 30.48, 2) + ' cm');
}
function uxcCalc(){
  if(!$('uxc')) return; const m = uxV('uxcMin'), s0 = uxV('uxcSec'), s = isNaN(s0) ? 0 : s0, ids = ['uxcPace', 'uxcKmh', 'uxcMph', 'uxcMar'];
  const t = (isNaN(m) ? 0 : m) * 60 + s;
  if((isNaN(m) && isNaN(s0)) || m < 0 || s < 0 || !(t > 0) || !isFinite(t)) return uxDash(ids);
  const km = $('uxcDir').value === 'km', spk = km ? t : t / 1.609344, kmh = 3600 / spk;
  setT('uxcPace', km ? uxPace(t * 1.609344) + ' /mi' : uxPace(spk) + ' /km');
  setT('uxcKmh', uxN(kmh, 2) + ' km/h'); setT('uxcMph', uxN(kmh / 1.609344, 2) + ' mph'); setT('uxcMar', uxHMS(spk * 42.195));
}
function uxdCalc(){
  if(!$('uxd')) return; const st = uxV('uxdSt'), lb = uxV('uxdLb'), k = uxV('uxdKgIn');
  if((isNaN(st) && isNaN(lb)) || st < 0 || lb < 0) uxDash(['uxdKg', 'uxdTot']);
  else { const tot = (isNaN(st) ? 0 : st) * 14 + (isNaN(lb) ? 0 : lb); setT('uxdKg', uxN(tot * 0.45359237, 2) + ' kg'); setT('uxdTot', uxN(tot, 2) + ' lb'); }
  if(!(k >= 0) || !isFinite(k)) setT('uxdStLb', '—');
  else { const r = Math.round(k / 0.45359237 * 10) / 10, s = Math.floor(r / 14), rem = Math.round((r - s * 14) * 10) / 10; setT('uxdStLb', s + ' st ' + uxN(rem, 1) + ' lb'); }
}
function uxeCalc(){
  if(!$('uxe')) return; const f = uxV('uxeFt'), i = uxV('uxeIn'), ids = ['uxeCm', 'uxeM', 'uxeTot'];
  if((isNaN(f) && isNaN(i)) || f < 0 || i < 0) return uxDash(ids);
  const tot = (isNaN(f) ? 0 : f) * 12 + (isNaN(i) ? 0 : i);
  setT('uxeCm', uxN(tot * 2.54, 2) + ' cm'); setT('uxeM', uxN(tot * 0.0254, 4) + ' m'); setT('uxeTot', uxN(tot, 2) + ' in');
}
function uxfCalc(){
  if(!$('uxf')) return; const g = uxV('uxfG'), t = uxV('uxfT');
  if(!(g >= 0) || !isFinite(g)) uxDash(['uxfTroy', 'uxfDwt', 'uxfOz']);
  else { setT('uxfTroy', uxN(g / 31.1034768, 4) + ' oz t'); setT('uxfDwt', uxN(g / 1.55517384, 3) + ' dwt'); setT('uxfOz', uxN(g / 28.349523125, 4) + ' oz'); }
  setT('uxfTG', (t >= 0 && isFinite(t)) ? uxN(t * 31.1034768, 4) + ' g' : '—');
}
function uxgCalc(){
  if(!$('uxg')) return; const p = uxV('uxgP'), d = $('uxgDir').value, ids = ['uxgMain', 'uxgL', 'uxgUS', 'uxgUK'];
  if(!(p >= 0) || !isFinite(p)) return uxDash(ids);
  const L = d === 'usg' ? p / 3.785411784 : d === 'ukg' ? p / 4.54609 : p, us = L * 3.785411784, uk = L * 4.54609;
  setT('uxgMain', d === 'l' ? uxN(us, 3) + ' / US gal' : uxN(L, 3) + ' / L');
  setT('uxgL', uxN(L, 3)); setT('uxgUS', uxN(us, 3)); setT('uxgUK', uxN(uk, 3));
}
function uxhCalc(){
  if(!$('uxh')) return; const L = uxV('uxhL'), W = uxV('uxhW'), m = $('uxhU').value === 'm', ids = ['uxhArea', 'uxhYd2', 'uxhPer'];
  if(!(L > 0 && W > 0) || !isFinite(L * W)) return uxDash(ids);
  const a = L * W, m2 = m ? a : a * 0.09290304, ft2 = m2 / 0.09290304, p = 2 * (L + W);
  setT('uxhArea', m ? uxN(m2, 2) + ' m² = ' + uxN(ft2, 2) + ' ft²' : uxN(ft2, 2) + ' ft² = ' + uxN(m2, 2) + ' m²');
  setT('uxhYd2', uxN(ft2 / 9, 2) + ' yd²'); setT('uxhPer', m ? uxN(p, 2) + ' m = ' + uxN(p / 0.3048, 2) + ' ft' : uxN(p, 2) + ' ft = ' + uxN(p * 0.3048, 2) + ' m');
}
function uxiCalc(){
  if(!$('uxi')) return; const d = uxV('uxiD'), c = $('uxiDir').value === 'c', ids = ['uxiOut', 'uxiK', 'uxiAbs'];
  if(!isFinite(d)) return uxDash(ids);
  if(c){ setT('uxiOut', uxN(d * 1.8, 2) + ' °F'); setT('uxiK', uxN(d, 2) + ' K'); setT('uxiAbs', uxN(d * 1.8 + 32, 2) + ' °F'); }
  else { setT('uxiOut', uxN(d / 1.8, 2) + ' °C'); setT('uxiK', uxN(d / 1.8, 2) + ' K'); setT('uxiAbs', uxN((d - 32) / 1.8, 2) + ' °C'); }
}
function uxjTime(h){
  const t = Math.round(h * 60), H = Math.floor(t / 60), M = t % 60;
  if(pageLangCode() === 'ar'){
    const aH = H === 1 ? 'ساعة' : H === 2 ? 'ساعتان' : H <= 10 ? H + ' ساعات' : H + ' ساعة', aM = M === 1 ? 'دقيقة' : M === 2 ? 'دقيقتان' : M <= 10 ? M + ' دقائق' : M + ' دقيقة';
    return H && M ? aH + ' و' + aM : H ? aH : aM;
  }
  const a = H ? H + ' ' + tr('uxjH') : '', b = M || !H ? M + ' ' + tr('uxjM') : '';
  return (a + ' ' + b).trim();
}
function uxjCalc(){
  if(!$('uxj')) return; const D = uxV('uxjD'), S = uxV('uxjS'), dk = $('uxjDU').value === 'km', sk = $('uxjSU').value === 'kmh', ids = ['uxjT', 'uxjDec', 'uxjAlt', 'uxjDist'];
  if(!(D > 0 && S > 0) || !isFinite(D / S)) return uxDash(ids);
  const h = (dk ? D : D * 1.609344) / (sk ? S : S * 1.609344);
  setT('uxjT', uxjTime(h)); setT('uxjDec', uxN(h, 2) + ' ' + (pageLangCode() === 'ar' ? 'ساعة' : tr('uxjH')));
  setT('uxjAlt', sk ? uxN(S / 1.609344, 2) + ' mph' : uxN(S * 1.609344, 2) + ' km/h'); setT('uxjDist', dk ? uxN(D / 1.609344, 2) + ' mi' : uxN(D * 1.609344, 2) + ' km');
}
const UX_CALCS = {a: uxaCalc, b: uxbCalc, c: uxcCalc, d: uxdCalc, e: uxeCalc, f: uxfCalc, g: uxgCalc, h: uxhCalc, i: uxiCalc, j: uxjCalc};
function uxAll(){ Object.values(UX_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', uxAll);
document.addEventListener('DOMContentLoaded', uxAll);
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
