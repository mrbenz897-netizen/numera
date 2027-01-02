/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function stMedian(){
  if(!$('stMedianValue')) return;
  const nums = parseNums($('stMedianValue').value).sort((a,b)=>a-b);
  if(!nums.length){ setT('stMedianResult','—'); return; }
  const mid = Math.floor(nums.length/2);
  const med = nums.length % 2 ? nums[mid] : (nums[mid-1]+nums[mid])/2;
  setT('stMedianResult', num(med,2));
}
function stMode(){
  if(!$('stModeValue')) return;
  const nums = parseNums($('stModeValue').value);
  if(!nums.length){ setT('stModeResult','—'); return; }
  const freq = {};
  let max = 0, vals = [];
  nums.forEach(n => { freq[n] = (freq[n]||0)+1; if(freq[n] > max){ max = freq[n]; vals = [n]; } else if(freq[n] === max){ vals.push(n); } });
  setT('stModeResult', max === 1 ? tr('stNoMode') : vals.join(', '));
}
function corrCalc(){
  if(!$('corrX')||!$('corrY')) return;
  const xs=parseNums($('corrX').value), ys=parseNums($('corrY').value);
  const n=Math.min(xs.length,ys.length);
  if(n<2){ setT('corrR','—'); setT('corrNote','—'); return; }
  const x=xs.slice(0,n), y=ys.slice(0,n);
  const mx=x.reduce((a,b)=>a+b,0)/n, my=y.reduce((a,b)=>a+b,0)/n;
  let sxy=0,sxx=0,syy=0;
  for(let i=0;i<n;i++){ sxy+=(x[i]-mx)*(y[i]-my); sxx+=Math.pow(x[i]-mx,2); syy+=Math.pow(y[i]-my,2); }
  const r = (sxx>0&&syy>0) ? sxy/Math.sqrt(sxx*syy) : 0;
  const a = Math.abs(r);
  const interp = a>=0.7 ? 'corrStrong' : a>=0.4 ? 'corrModerate' : a>=0.2 ? 'corrWeak' : 'corrVeryWeak';
  setT('corrR', num(r,3));
  setT('corrNote', tr(interp));
}
function sampleSize(){
  if(!$('ssPop')||!$('ssMargin')) return;
  const N=get('ssPop')||0, margin=get('ssMargin')/100, conf=get('ssConf')||95;
  const p=get('ssP')/100;
  const zMap={90:1.645,95:1.96,99:2.576};
  const z=zMap[conf]||1.96;
  let n0=Math.pow(z,2)*p*(1-p)/Math.pow(margin,2);
  if(N>0 && n0>0){ n0 = n0/(1+(n0-1)/N); }
  n0=Math.max(1,Math.ceil(n0));
  setT('ssSize', num(n0,0));
  setT('ssMarginOut', num(margin*100,1)+'%');
  setT('ssConfOut', num(conf,0)+'%');
}
function ciCalc(){
  if(!$('ciMean')) return;
  const mean=get('ciMean'), sd=get('ciSd'), n=get('ciN'), z=get('ciZ')||1.96;
  if(n<=0){ setT('ciLow','—'); return; }
  const margin=z*sd/Math.sqrt(n);
  setT('ciLow', num(mean-margin,2));
  setT('ciHigh', num(mean+margin,2));
}
function zscoreCalc(){
  if(!$('zValue')) return;
  const x=get('zValue'), mean=get('zMean'), sd=get('zSd');
  if(sd<=0){ setT('zResult','—'); return; }
  setT('zResult', num((x-mean)/sd,2));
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
const IH0 = [0n, 1n], ihF = (n, d) => b7Q(BigInt(n), BigInt(d)), ihPos = q => q[0] > 0n, ihCmp = (a, b) => { const x = a[0] * b[1] - b[0] * a[1]; return x > 0n ? 1 : x < 0n ? -1 : 0; };
function ihStr(q){ return q[0] === 0n ? '0' : q[1] === 1n ? q[0].toString() : q[0].toString() + '/' + q[1].toString(); }
function ihSolve(c){
  /* c: counts {hus, wiv, son, dau, ss, sd, fa, mo, gf, gmm, gmf, fb, fs, pb, ps, mb, ms, nf, np, uf, up, cf, cp}; returns {rows, kind, notes} with exact shares of the net estate */
  const R = [], add = (k, n, share, basis) => R.push({k, n, share, basis}), notes = [];
  const maleD = c.son + c.ss > 0, femD = c.dau + c.sd > 0, desc = maleD || femD, sibs = c.fb + c.fs + c.pb + c.ps + c.mb + c.ms;
  const B = {}; /* blocked flags */
  if(c.son) B.ss = 1;
  if(c.son || (c.dau >= 2 && !c.ss)) B.sd = 1;
  if(c.fa) B.gf = 1;
  if(c.mo){ B.gmm = 1; B.gmf = 1; }
  if(c.fa) B.gmf = 1;
  const gf = c.gf && !B.gf;
  if(maleD || c.fa){ ['fb', 'fs', 'pb', 'ps'].forEach(k => B[k] = 1); }
  if(desc || c.fa || gf){ B.mb = 1; B.ms = 1; }
  const sdLive = c.sd && !B.sd, femDL = c.dau > 0 || sdLive;
  const fsAsabaG = !B.fs && c.fs && !c.fb && femDL;                  /* full sisters residuary with daughters (Art. 20) */
  if(!B.pb && (c.fb || fsAsabaG)) B.pb = 1;
  if(!B.ps && (c.fb || fsAsabaG || (c.fs >= 2 && !c.pb))) B.ps = 1;  /* Art. 29 */
  const psAsabaG = !B.ps && c.ps && !c.pb && femDL && !c.fs;
  const sisAsaba = fsAsabaG || psAsabaG;
  const hiBlock = maleD || c.fa || gf || (c.fb && !B.fb) || (c.pb && !B.pb) || sisAsaba;
  const chain = ['nf', 'np', 'uf', 'up', 'cf', 'cp'];
  let prev = hiBlock; chain.forEach(k => { if(prev) B[k] = 1; else if(c[k]) prev = true; });
  /* fixed shares */
  if(c.hus) add('hus', 1, desc ? ihF(1, 4) : ihF(1, 2), 'f');
  if(c.wiv) add('wiv', c.wiv, desc ? ihF(1, 8) : ihF(1, 4), 'f');
  const res = []; /* residuary groups: {keys:[[k,n,units]], kind} in priority order; first one wins */
  if(c.son) res.push([['son', c.son, 2], ['dau', c.dau, 1]]);
  else if(c.dau) add('dau', c.dau, c.dau === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(c.ss && !B.ss) res.push([['ss', c.ss, 2], ['sd', sdLive ? c.sd : 0, 1]]);
  else if(sdLive) add('sd', c.sd, c.dau === 1 ? ihF(1, 6) : c.sd === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  let umar = false;
  if(c.fa){ if(desc) add('fa', 1, ihF(1, 6), maleD ? 'f' : 'fa'); if(!maleD) res.push([['fa', 1, 1]]); }
  if(c.mo){
    let m = desc || sibs >= 2 ? ihF(1, 6) : ihF(1, 3);
    if(c.fa && (c.hus || c.wiv) && !desc && sibs < 2){ umar = true; m = b7Mul(ihF(1, 3), b7Sub([1n, 1n], c.hus ? ihF(1, 2) : ihF(1, 4))); notes.push('u'); }
    add('mo', 1, m, 'f');
  }
  const gms = (c.gmm && !B.gmm ? 1 : 0) + (c.gmf && !B.gmf ? 1 : 0);
  if(c.gmm && !B.gmm) add('gmm', 1, ihF(1, 6 * gms), 'f');
  if(c.gmf && !B.gmf) add('gmf', 1, ihF(1, 6 * gms), 'f');
  const mm = (B.mb ? 0 : c.mb) + (B.ms ? 0 : c.ms);
  if(mm){ const q = mm === 1 ? ihF(1, 6) : ihF(1, 3); if(c.mb && !B.mb) add('mb', c.mb, b7Mul(q, ihF(c.mb, mm)), 'f'); if(c.ms && !B.ms) add('ms', c.ms, b7Mul(q, ihF(c.ms, mm)), 'f'); }
  if(!B.fs && c.fs && !c.fb && !fsAsabaG) add('fs', c.fs, c.fs === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(!B.ps && c.ps && !c.pb && !psAsabaG) add('ps', c.ps, c.fs === 1 ? ihF(1, 6) : c.ps === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  /* sibling residuary groups */
  const sibRes = [];
  if(!B.fb && c.fb) sibRes.push([['fb', c.fb, 2], ['fs', c.fs, 1]]);
  else if(fsAsabaG) sibRes.push([['fs', c.fs, 1]]);
  else if(!B.pb && c.pb) sibRes.push([['pb', c.pb, 2], ['ps', B.ps ? 0 : c.ps, 1]]);
  else if(psAsabaG) sibRes.push([['ps', c.ps, 1]]);
  /* grandfather (Art. 9, 21, 22) */
  let gfMode = '';
  if(gf){
    if(maleD) add('gf', 1, ihF(1, 6), 'f');
    else if(sibRes.length) gfMode = 'muq';                                   /* shares with residuary siblings as a brother */
    else if(!B.fs && c.fs || !B.ps && c.ps) gfMode = 'rest';                 /* sisters with fixed shares: grandfather takes the rest */
    else { if(femD) add('gf', 1, ihF(1, 6), 'fa'); res.push([['gf', 1, 1]]); }
  }
  if(!gfMode) sibRes.forEach(g => res.push(g));
  chain.forEach(k => { if(c[k] && !B[k]) res.push([[k, c[k], 1]]); });
  let S = R.reduce((s, r) => b7Add(s, r.share), IH0), rem = b7Sub([1n, 1n], S);
  if(gfMode){
    notes.push('g'); const sixth = ihF(1, 6);
    if(gfMode === 'muq'){
      const g = sibRes[0], units = g.reduce((s, x) => s + x[1] * x[2], 0) + 2;
      let gs = ihPos(rem) ? b7Mul(rem, ihF(2, units)) : IH0;
      if(ihCmp(gs, sixth) < 0){ add('gf', 1, sixth, 'f'); res.push(g); }
      else { add('gf', 1, gs, 'a'); const left = b7Sub(rem, gs), u = units - 2; g.forEach(x => { if(x[1]) add(x[0], x[1], b7Mul(left, ihF(x[1] * x[2], u)), 'a'); }); }
    } else {
      if(ihCmp(rem, sixth) < 0) add('gf', 1, sixth, 'f'); else add('gf', 1, rem, 'a');
    }
    S = R.filter(r => r.basis !== 'a').reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], R.reduce((s, r) => b7Add(s, r.share), IH0));
  }
  /* mushtaraka (Art. 10): fixed shares exhaust the estate, full brother(s) would get nothing, 2+ maternal siblings share their third with them */
  if(mm >= 2 && !B.fb && c.fb && !ihPos(rem) && !gfMode){
    const heads = mm + c.fb + c.fs, third = ihF(1, 3);
    for(let i = R.length - 1; i >= 0; i--) if(R[i].k === 'mb' || R[i].k === 'ms') R.splice(i, 1);
    [['mb', B.mb ? 0 : c.mb], ['ms', B.ms ? 0 : c.ms], ['fb', c.fb], ['fs', c.fs]].forEach(([k, n]) => { if(n) add(k, n, b7Mul(third, ihF(n, heads)), 'm'); });
    for(let i = res.length - 1; i >= 0; i--) if(res[i][0][0] === 'fb') res.splice(i, 1);
    notes.push('m');
  }
  S = R.reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], S);
  let kind = 'n';
  if(ihCmp(S, [1n, 1n]) > 0){ kind = 'awl'; R.forEach(r => r.share = b7Div(r.share, S)); rem = IH0; }
  else if(ihPos(rem)){
    const g = res.find(x => x.some(y => y[1] > 0));
    if(g){
      const units = g.reduce((s, x) => s + x[1] * x[2], 0);
      g.forEach(x => { if(!x[1]) return; const part = b7Mul(rem, ihF(x[1] * x[2], units)), have = R.find(r => r.k === x[0]);
        if(have){ have.share = b7Add(have.share, part); have.basis = 'fa'; } else add(x[0], x[1], part, 'a'); });
    } else {
      const blood = R.filter(r => r.k !== 'hus' && r.k !== 'wiv');
      if(blood.length){ const bs = blood.reduce((s, r) => b7Add(s, r.share), IH0); blood.forEach(r => { r.share = b7Add(r.share, b7Mul(rem, b7Div(r.share, bs))); r.basis = r.basis + 'r'; }); kind = 'radd'; }
      else if(R.length){ R.forEach(r => { r.share = b7Add(r.share, rem); r.basis = 'fr'; }); kind = 'sradd'; }
      else kind = 'none';
    }
  }
  /* blocked heirs that were entered */
  Object.keys(c).forEach(k => { if(c[k] && !R.some(r => r.k === k) && !['hus', 'wiv'].includes(k)) add(k, c[k], IH0, B[k] || (k === 'gf' && c.fa) ? 'b' : 'z'); });
  return {rows: R, kind, notes};
}
function inhCalc(){
  const box = $('inh'), tb = $('inhTable'); if(!box || !tb) return;
  const ids = ['inhNet', 'inhBeqOut', 'inhDist', 'inhCase'], msg = $('inhMsg');
  const v = id => { const e = $(id); if(!e) return 0; const s = String(e.value).trim(); return s === '' ? 0 : Number(s.replace(',', '.')); };
  const est = v('inhEstate'), debt = v('inhDebt'), fun = v('inhFuneral'), beq = v('inhBeq');
  const cnt = id => { const n = v(id); return Number.isInteger(n) && n >= 0 && n <= 99 ? n : NaN; };
  const sp = $('inhSpouse').value, c = {hus: sp === 'h' ? 1 : 0, wiv: sp === 'w' ? cnt('inhWives') : 0};
  b7Hide('inhWives', sp !== 'w');
  [['son', 'inhSons'], ['dau', 'inhDaus'], ['ss', 'inhSS'], ['sd', 'inhSD'], ['fa', 'inhFa'], ['mo', 'inhMo'], ['gf', 'inhGf'], ['gmm', 'inhGmm'], ['gmf', 'inhGmf'],
   ['fb', 'inhFB'], ['fs', 'inhFS'], ['pb', 'inhPB'], ['ps', 'inhPS'], ['mb', 'inhMB'], ['ms', 'inhMS'], ['nf', 'inhNF'], ['np', 'inhNP'], ['uf', 'inhUF'], ['up', 'inhUP'], ['cf', 'inhCF'], ['cp', 'inhCP']]
    .forEach(([k, id]) => c[k] = cnt(id));
  tb.textContent = '';
  if(![est, debt, fun, beq].every(x => isFinite(x) && x >= 0) || Object.values(c).some(x => !isFinite(x)) || (sp === 'w' && (c.wiv < 1 || c.wiv > 4))) return b4Fail(ids, msg, 'x');
  const net = est - fun - debt; if(net < 0) return b4Fail(ids, msg, 'd');
  const cap = $('inhBeqMode').value === 'all' ? net : net / 3, bq = Math.min(beq, cap), dist = net - bq;
  b4Ok(msg); setT('inhNet', money(net)); setT('inhBeqOut', money(bq) + (beq > cap + 1e-9 ? ' (' + (tb.dataset.cap || '≤ 1/3') + ')' : '')); setT('inhDist', money(dist));
  const out = ihSolve(c), K = tb.dataset, lab = k => {
    if(k === 'hus' || k === 'wiv') return $('inhSpouse').selectedOptions[0].textContent;
    const map = {son: 'inhSons', dau: 'inhDaus', ss: 'inhSS', sd: 'inhSD', fa: 'inhFa', mo: 'inhMo', gf: 'inhGf', gmm: 'inhGmm', gmf: 'inhGmf', fb: 'inhFB', fs: 'inhFS', pb: 'inhPB', ps: 'inhPS', mb: 'inhMB', ms: 'inhMS', nf: 'inhNF', np: 'inhNP', uf: 'inhUF', up: 'inhUP', cf: 'inhCF', cp: 'inhCP'};
    const l = document.querySelector('label[for="' + map[k] + '"]'); return l ? l.textContent : k; };
  setT('inhCase', (K['case' + out.kind] || out.kind) + out.notes.map(n => ' · ' + (K['note' + n] || n)).join(''));
  if(out.kind === 'none'){ msg.textContent = K.none || ''; return; }
  const lcm = out.rows.reduce((l, r) => { if(!ihPos(r.share)) return l; const d = b7Div(r.share, ihF(r.n, 1))[1]; let a = l, b = d; while(b){ [a, b] = [b, a % b]; } return l / a * d; }, 1n);
  const cols = (K.cols || 'Heir|No.|Share|Each|Amount|Each (amount)|Basis').split('|'), tbl = document.createElement('table'); tbl.className = 'eng-table';
  const hr = tbl.createTHead().insertRow(); cols.forEach(t => { const th = document.createElement('th'); th.textContent = t; hr.appendChild(th); });
  const body = tbl.createTBody(), bas = {f: K.bf, a: K.ba, fa: K.bfa, fr: K.bfr, far: K.bfr, ar: K.ba, m: K.bm, b: K.bb, z: K.bz};
  out.rows.forEach(r => {
    const tr = body.insertRow(), each = b7Div(r.share, ihF(r.n, 1)), pct = Number(r.share[0] * 1000000n / r.share[1]) / 10000, amt = dist * Number(r.share[0]) / Number(r.share[1]);
    [lab(r.k), String(r.n), ihStr(r.share) + (ihPos(r.share) ? ' (' + nwNum(pct, 2) + ' %)' : ''), ihPos(r.share) ? ihStr(each) + ' = ' + (each[0] * (lcm / each[1])).toString() + '/' + lcm.toString() : '0', money(amt), money(amt / r.n), bas[r.basis] || r.basis]
      .forEach((t, i) => { const td = tr.insertCell(); td.textContent = t; if(i > 0 && i < 6) td.dir = 'ltr'; });
    if(r.basis === 'b' || r.basis === 'z') tr.style.opacity = '.55';
  });
  const wrap = document.createElement('div'); wrap.style.overflowX = 'auto'; wrap.appendChild(tbl); tb.appendChild(wrap);
}
document.addEventListener('numera:languagechange', inhCalc);
window.addEventListener('DOMContentLoaded', inhCalc);
const BN_MAXD = 100000;
function bnParse(raw){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/[\s\u00a0\u202f\u2009'’_]/g, '').replace(/٬/g, ',').replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[×xX]10\^/g, 'e').replace(/\*10\^/g, 'e').replace(/E/g, 'e');
  if(!s || s.length > 60000) return null;
  let ex = 0; const ei = s.indexOf('e');
  if(ei >= 0){ const t = s.slice(ei + 1); if(!/^[+-]?\d{1,6}$/.test(t)) return null; ex = parseInt(t, 10); s = s.slice(0, ei); }
  const m0 = /^([+-]?)([\d.,]+)$/.exec(s); if(!m0) return null;
  let b = m0[2]; const nc = (b.match(/,/g) || []).length, nd = (b.match(/\./g) || []).length;
  const commaThou = ['en', 'zh', 'ar'].includes(typeof pageLangCode === 'function' ? pageLangCode() : 'en');
  let dec = '';
  if(nc && nd) dec = b.lastIndexOf(',') > b.lastIndexOf('.') ? ',' : '.';
  else if(nc) dec = nc === 1 && !commaThou ? ',' : (nc === 1 && !/,\d{3}$/.test(b) ? ',' : '');
  else if(nd) dec = nd === 1 ? '.' : '';
  const thou = dec === ',' ? '.' : dec === '.' ? ',' : (nc ? ',' : '.');
  b = b.split(thou).join(''); if(dec === ',') b = b.replace(',', '.');
  const m1 = /^(\d*)(?:\.(\d*))?$/.exec(b); if(!m1 || !(m1[1] + (m1[2] || '')).length) return null;
  const fr = m1[2] || '', digits = (m1[1] + fr).replace(/^0+/, '');
  if(digits.length > 50000) return null;
  const r = bnNorm(BigInt((m0[1] === '-' ? '-' : '') + (digits || '0')), ex - fr.length);
  return Math.abs(r.e) > 50000 ? null : r;
}
const bnIsInt = a => a.e >= 0;
const bnToInt = a => a.m * bnP10(a.e);
function bnAlign(a, b){ const e = Math.min(a.e, b.e); return [a.m * bnP10(a.e - e), b.m * bnP10(b.e - e), e]; }
function bnAdd(a, b, neg){ const [x, y, e] = bnAlign(a, b); return bnNorm(neg ? x - y : x + y, e); }
const bnMul = (a, b) => bnNorm(a.m * b.m, a.e + b.e);
function bnDiv(a, b, sig){
  const la = bnLen(a.m) + a.e, lb = bnLen(b.m) + b.e, s = sig + 2 - la + lb, k = a.e - b.e + s;
  const num = k >= 0 ? a.m * bnP10(k) : a.m, den = k >= 0 ? b.m : b.m * bnP10(-k);
  const q = num / den; return bnRound(q, -s, sig, num % den !== 0n);
}
function bnIsqrt(n){ if(n < 2n) return n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); for(;;){ const y = (x + n / x) >> 1n; if(y >= x) return x; x = y; } }
function bnSqrt(a, sig){
  const la = bnLen(a.m) + a.e; let s = sig + 2 - Math.ceil(la / 2); if(a.e + 2 * s < 0) s = Math.ceil(-a.e / 2);
  const N = a.m * bnP10(a.e + 2 * s), r = bnIsqrt(N); return bnRound(r, -s, sig, r * r !== N);
}
function bnFact(n){ const pr = (lo, hi) => hi - lo < 8 ? (() => { let p = 1n; for(let i = lo; i <= hi; i++) p *= BigInt(i); return p; })() : (() => { const mid = (lo + hi) >> 1; return pr(lo, mid) * pr(mid + 1, hi); })(); return n < 2 ? 1n : pr(2, n); }
function bnGcd(x, y){ x = x < 0n ? -x : x; y = y < 0n ? -y : y; while(y){ [x, y] = [y, x % y]; } return x; }
function bnStr(v, grp){ // plain decimal string, '−' sign
  const neg = v.m < 0n; let d = (neg ? -v.m : v.m).toString(), ip, fp = '';
  if(v.e >= 0) ip = d + '0'.repeat(v.e); else { if(d.length <= -v.e) d = '0'.repeat(-v.e - d.length + 1) + d; ip = d.slice(0, d.length + v.e); fp = d.slice(d.length + v.e); }
  if(grp) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return {s: (neg ? '−' : '') + ip + (fp ? '.' + fp : ''), ip: v.m === 0n ? 1 : (v.e >= 0 ? d.length + v.e : Math.max(d.length + v.e, 0) || 1), fp: fp.length};
}
const bnShowLen = v => bnLen(v.m) + Math.abs(v.e) + 2;
function bnRun(op, X, Y, sig){ // returns {v, exact} or error key
  const uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  if(!X || (!uni && !Y)) return 'x';
  if(op === 'add' || op === 'sub') return {v: bnAdd(X, Y, op === 'sub'), exact: true};
  if(op === 'mul' || op === 'sq'){ const B = op === 'sq' ? X : Y; if(bnLen(X.m) + bnLen(B.m) > BN_MAXD) return 'b'; return {v: bnMul(X, B), exact: true}; }
  if(op === 'div'){ if(Y.m === 0n) return 'z'; return bnDiv(X, Y, sig); }
  if(op === 'sqrt'){ if(X.m < 0n) return 'n'; return X.m === 0n ? {v: X, exact: true} : bnSqrt(X, sig); }
  if(op === 'fact'){ if(!bnIsInt(X) || X.m < 0n) return 'i'; const n = Number(bnToInt(X)); if(n > 20000) return 'b'; return {v: bnNorm(bnFact(n), 0), exact: true}; }
  if(op === 'pow'){
    if(!bnIsInt(Y)) return 'w'; const yb = bnToInt(Y), ay = yb < 0n ? -yb : yb;
    if(X.m === 0n){ if(yb < 0n) return 'z'; return {v: bnNorm(yb === 0n ? 1n : 0n, 0), exact: true}; }
    const am = X.m < 0n ? -X.m : X.m;
    if(am === 1n && ay > 1000000n && X.e === 0) return {v: bnNorm(X.m < 0n && ay % 2n ? -1n : 1n, 0), exact: true};
    const ams = am.toString(), lg = Math.max(ams.length - 15, 0) + Math.log10(Number(ams.slice(0, 15)));
    if(ay > 1000000n || Number(ay) * lg > BN_MAXD || Number(ay) * Math.abs(X.e) > BN_MAXD) return 'b';
    const P = bnNorm(X.m ** ay, X.e * Number(ay));
    return yb >= 0n ? {v: P, exact: true} : bnDiv({m: 1n, e: 0}, P, sig);
  }
  if(op === 'mod' || op === 'gcd' || op === 'lcm'){
    if(!bnIsInt(X) || !bnIsInt(Y)) return 'i'; const x = bnToInt(X), y = bnToInt(Y);
    if(op === 'mod'){ if(y === 0n) return 'z'; let r = x % y; if(r !== 0n && (r < 0n) !== (y < 0n)) r += y; return {v: bnNorm(r, 0), exact: true}; }
    const g = bnGcd(x, y); if(op === 'gcd') return {v: bnNorm(g, 0), exact: true};
    const l = g === 0n ? 0n : (x / g) * y; return {v: bnNorm(l < 0n ? -l : l, 0), exact: true};
  }
  return 'x';
}
function bnCalc(){
  const box = $('bn'); if(!box) return;
  const op = $('bnOp').value, uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  b7Hide('bnY', uni);
  const ids = ['bnSci', 'bnIntD', 'bnFracD', 'bnExact'], msg = $('bnMsg'), out = $('bnOut');
  const fail = k => { if(out) out.textContent = '—'; b4Fail(ids, msg, k); };
  let sig = Number(String($('bnP').value).trim()); if(!Number.isInteger(sig) || sig < 1 || sig > 1000) return fail('p');
  const X = bnParse($('bnX').value), Y = uni ? null : bnParse($('bnY').value);
  let r; try { r = bnRun(op, X, Y, sig); } catch(e){ r = 'b'; }
  if(typeof r === 'string') return fail(r);
  if(bnShowLen(r.v) > BN_MAXD * 2) return fail('b');
  b4Ok(msg);
  const st = bnStr(r.v, $('bnGrp').value === 'y');
  if(out) out.textContent = st.s;
  setT('bnSci', bnSci(r.v)); setT('bnIntD', String(st.ip)); setT('bnFracD', String(st.fp));
  const ex = $('bnExact'); if(ex) setT('bnExact', r.exact ? ex.dataset.yes : (ex.dataset.no || '').replace('%n', sig));
}
document.addEventListener('numera:languagechange', bnCalc);
document.addEventListener('DOMContentLoaded', bnCalc);
