/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function mtPayment(){
  if(!$('mtPrincipal')) return;
  const p = get('mtPrincipal'), r = get('mtRate')/100/12, n = get('mtYears')*12;
  const m = r === 0 ? p/n : p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
  setT('mtMonthly', money(m));
  setT('mtTotal', money(m*n));
  setT('mtInterest', money(m*n-p));
  amortSchedule('mtPay', p, get('mtRate'), get('mtYears'));
}
function amortRows(p, annualRate, years){
  const n = Math.round(years * 12), r = annualRate / 100 / 12;
  if(!(p > 0) || !(n > 0) || n > 1200 || !(r >= 0)) return null;
  const pay = r === 0 ? p / n : p * r / (1 - Math.pow(1 + r, -n));
  const rows = []; let bal = p, yp = 0, yi = 0;
  for(let k = 1; k <= n; k++){
    const it = bal * r; let pr = pay - it; if(k === n) pr = bal;
    bal = Math.max(0, bal - pr); yp += pr; yi += it;
    if(k % 12 === 0 || k === n){ rows.push({y: Math.ceil(k / 12), p: yp, i: yi, b: bal}); yp = 0; yi = 0; }
  }
  return rows;
}
function amortSchedule(calcId, p, annualRate, years){
  const calc = $(calcId); if(!calc) return;
  let box = calc.querySelector('.am-box');
  const rows = amortRows(p, annualRate, years);
  if(!rows){ if(box) box.hidden = true; return; }
  if(!box){
    box = document.createElement('div'); box.className = 'am-box';
    box.innerHTML = '<div class="am-chart" role="img"></div><div class="am-legend"><span class="am-k am-kp"></span><span class="am-lp"></span><span class="am-k am-ki"></span><span class="am-li"></span><span class="am-k am-kb"></span><span class="am-lb"></span></div>'
      + '<details class="am-det"><summary></summary><div class="am-tw"><table class="eng-table am-table"><thead><tr><th></th><th></th><th></th><th></th></tr></thead><tbody></tbody></table></div></details>';
    const res = calc.querySelector(':scope > .result');
    const after = calc.querySelector(':scope > .am-note') || res;
    if(after && after.nextSibling) calc.insertBefore(box, after.nextSibling); else calc.appendChild(box);
  }
  box.hidden = false;
  box.querySelector('.am-lp').textContent = tr('amPrinPaid'); box.querySelector('.am-li').textContent = tr('amIntPaid'); box.querySelector('.am-lb').textContent = tr('amBalance');
  box.querySelector('summary').textContent = tr('amSchedT');
  const th = box.querySelectorAll('thead th'); [tr('amYear'), tr('amPrinPaid'), tr('amIntPaid'), tr('amBalance')].forEach((t, i) => { th[i].textContent = t; });
  box.querySelector('tbody').innerHTML = rows.map(o => '<tr><td>' + o.y + '</td><td>' + money(o.p) + '</td><td>' + money(o.i) + '</td><td>' + money(o.b) + '</td></tr>').join('');
  /* SVG chart, always left-to-right (year 1 on the left) */
  const W = 640, H = 230, L = 8, R = 8, T = 10, B = 24, cw = W - L - R, ch = H - T - B;
  const maxY = Math.max(...rows.map(o => o.p + o.i)) || 1, bw = cw / rows.length;
  let bars = '', pts = [];
  rows.forEach((o, k) => {
    const x = L + k * bw + bw * 0.12, w = Math.max(1, bw * 0.76), hp = o.p / maxY * ch, hi = o.i / maxY * ch;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hp.toFixed(1) + '" fill="#4c60df"/>'
         +  '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp - hi).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hi.toFixed(1) + '" fill="#f2a33a"/>';
    pts.push((L + k * bw + bw / 2).toFixed(1) + ',' + (T + ch - o.b / p * ch).toFixed(1));
  });
  pts.unshift(L.toFixed(1) + ',' + T);
  const step = rows.length > 20 ? 5 : rows.length > 10 ? 2 : 1;
  let ticks = '';
  rows.forEach((o, k) => { if(o.y === 1 || o.y % step === 0) ticks += '<text x="' + (L + k * bw + bw / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + o.y + '</text>'; });
  const chart = box.querySelector('.am-chart');
  chart.setAttribute('aria-label', tr('amChartT'));
  chart.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" dir="ltr"><line x1="' + L + '" y1="' + (T + ch) + '" x2="' + (W - R) + '" y2="' + (T + ch) + '" stroke="#cfd6e6"/>' + bars
    + '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0f7a5a" stroke-width="2.5" vector-effect="non-scaling-stroke"/>'
    + '<g font-size="11" fill="#5a687e">' + ticks + '</g></svg>';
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
