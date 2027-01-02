/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtUnit(n, key){
  const f = String(tr(key)).split('|');
  if(f.length === 4){ if(n === 2) return f[1]; return n + ' ' + (n >= 3 && n <= 10 ? f[2] : n >= 11 ? f[3] : f[0]); }
  if(f.length === 3){ const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]); }  /* ru: 1 / 2-4 / 5+ */
  if(f.length === 2) return n + ' ' + ((n === 1 || (n === 0 && pageLangCode() === 'fr')) ? f[0] : f[1]);
  return n + ' ' + f[0];
}
function fromHijri(y, m, d){
  if(!HJ_PARTS || !(y >= 1343 && y <= 1500) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 30)) return null;
  const DAY = 864e5, EPOCH = Date.UTC(622, 6, 19, 12);
  let t = EPOCH + Math.round((y - 1) * 354.36667 + (m - 1) * 29.5306 + (d - 1)) * DAY;
  for(let i = 0; i < 60; i++){
    const h = toHijri(new Date(t)); if(!h) return null;
    const diff = (y - h.y) * 354 + (m - h.m) * 29.5 + (d - h.d);
    if(h.y === y && h.m === m && h.d === d) return new Date(t);
    if(Math.abs(diff) < 1){
      // day d does not exist in this month (29-day month) -> invalid
      for(const k of [-1, 1]){
        const nb = toHijri(new Date(t + k * DAY));
        if(nb && nb.y === y && nb.m === m && nb.d === d) return new Date(t + k * DAY);
      }
      return null;
    }
    t += Math.round(diff) * DAY;
  }
  return null;
}
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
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
const RD_DAY = 864e5;
function rdIso(t){ return '\u2066' + t + '\u2069'; }
function rdUnit(n, key){
  const f = String(tr(key)).split('|');
  if(pageLangCode() === 'ar' && f.length === 4 && typeof Intl !== 'undefined' && Intl.PluralRules){
    const c = new Intl.PluralRules('ar').select(n);
    return c === 'two' ? f[1] : n + ' ' + (c === 'few' ? f[2] : c === 'many' ? f[3] : f[0]);
  }
  return fmtUnit(n, key);
}
function rdShift(d, k){ return new Date(d.getTime() + k * RD_DAY); }
function rdMonthYear(d){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'long'}).format(d); }
  catch(_) { const h = toHijri(d); return h ? h.m + '/' + h.y : '—'; }
}
function rdAdj(id){ const v = $(id) ? parseInt($(id).value, 10) : 0; return v === 1 || v === -1 ? v : 0; }
function rdNext(adj){
  if(!HJ_PARTS) return null;
  const today = todayUTC(), h = toHijri(rdShift(today, -adj)); if(!h) return null;
  const y = h.m <= 9 ? h.y : h.y + 1;
  const s0 = fromHijri(y, 9, 1), e0 = fromHijri(y, 10, 1); if(!s0 || !e0) return null;
  const start = rdShift(s0, adj), eid = rdShift(e0, adj);
  return {y, start, eid, len: Math.round((e0 - s0) / RD_DAY), today, inRamadan: h.m === 9, day: h.m === 9 ? h.d : 0};
}
function rdLocalMidnight(d){ return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
function rdPad(n){ return (n < 10 ? '0' : '') + n; }
function rdTick(){
  if(!$('rdLeft')) return;
  const r = rdNext(rdAdj('rdAdjust'));
  if(!r){ setT('rdLeft', HJ_PARTS ? '—' : tr('hjNoSupport')); return; }
  if(r.inRamadan){ setT('rdLeft', tr('rdNowDay').replace('{d}', r.day).replace('{n}', r.len)); return; }
  let s = Math.max(0, Math.floor((rdLocalMidnight(r.start) - new Date()) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  setT('rdLeft', rdUnit(d, 'rdD') + ' · ' + rdIso(rdPad(hh) + ':' + rdPad(mm) + ':' + rdPad(ss)));
}
function ramadanCalc(){
  if(!$('rdAdjust')) return;
  const r = rdNext(rdAdj('rdAdjust'));
  if(!r){ ['rdStart','rdMonth','rdEid','rdEidLeft','rdLen','rdTen'].forEach(id => setT(id, '—')); rdTick(); return; }
  setT('rdStart', fmtGreg(r.start));
  setT('rdMonth', rdMonthYear(fromHijri(r.y, 9, 1)));
  setT('rdEid', fmtGreg(r.eid));
  setT('rdEidLeft', rdUnit(Math.round((r.eid - r.today) / RD_DAY), 'rdD'));
  setT('rdLen', rdUnit(r.len, 'rdD'));
  setT('rdTen', fmtGreg(rdShift(r.start, 19)));
  rdTick();
}
function ramadanYearCalc(){
  if(!$('rdYear')) return;
  const el = $('rdYear');
  if(!el.dataset.init){ el.dataset.init = '1'; if(!el.value){ const r = rdNext(0); if(r) el.value = r.y; } }
  const y = Math.round(get('rdYear'));
  const s = HJ_PARTS && fromHijri(y, 9, 1), e = HJ_PARTS && fromHijri(y, 10, 1), a = HJ_PARTS && fromHijri(y, 12, 10);
  const ok = !!(s && e);
  setT('rdYStart', ok ? fmtGreg(s) : (HJ_PARTS ? tr('hjInvalid') : tr('hjNoSupport')));
  setT('rdYEnd', ok ? fmtGreg(rdShift(e, -1)) : '—');
  setT('rdYLen', ok ? rdUnit(Math.round((e - s) / RD_DAY), 'rdD') : '—');
  setT('rdYEid', ok ? fmtGreg(e) : '—');
  setT('rdYTen', ok ? fmtGreg(rdShift(s, 19)) : '—');
  setT('rdYAdha', ok && a ? fmtGreg(a) : '—');
}
if(typeof window !== 'undefined' && typeof setInterval === 'function') setInterval(() => { if(typeof document !== 'undefined' && document.getElementById('rdLeft') && !document.hidden) rdTick(); }, 1000);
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
function dmxCalc(){
  if(!$('dmx')) return; const ids = ['dmxT', 'dmxC', 'dmxR'], A = uxV('dmxA'), m = $('dmxU').value === 'm';
  if(!(A > 0 && A < 1e7)) return uxDash(ids);
  const t = A * (m ? 1.21393 : 0.37), c = A * (m ? 0.67378 : 0.138);
  setT('dmxT', uxN(Math.round(t), 0)); setT('dmxC', uxN(Math.round(c), 0)); setT('dmxR', uxN(Math.ceil(t / (m ? 76.2 : 250) - 1e-9), 0));
}
function ibxCalc(){
  if(!$('ibx')) return; const ids = ['ibxN', 'ibxE'], A = uxV('ibxA'), C = uxV('ibxC'), X = uxV('ibxX');
  if(!(A > 0 && A < 1e7 && C > 0 && C < 1e5 && X >= 0 && X <= 50)) return uxDash(ids);
  const e = A / C * (1 + X / 100); setT('ibxE', u2F(e, 2)); setT('ibxN', uxN(Math.ceil(e - 1e-9), 0));
}
function cfxCalc(){
  if(!$('cfx')) return; const ids = ['cfxR', 'cfxL', 'cfxA', 'cfxG'], H = uxV('cfxH'), N = uxV('cfxN');
  if(!(H > 0 && H < 1e4 && N > 0 && N <= 100)) return uxDash(ids);
  setT('cfxR', u2F(H * N, 2)); setT('cfxL', u2F(H * Math.sqrt(1 + N * N), 2)); setT('cfxA', u2F(Math.atan(1 / N) * 180 / Math.PI, 2) + '°'); setT('cfxG', u2F(100 / N, 2) + '\u00a0%');
}
function abxCalc(){
  if(!$('abx')) return; const ids = ['abxG', 'abxL', 'abxM'], W = uxV('abxW'), F = uxV('abxF'), T = uxV('abxT');
  if(!(W > 0 && W < 2000 && F > 0 && F < 80 && T > 0 && T < 80)) return uxDash(ids);
  const lean = W * (1 - F / 100), g = lean / (1 - T / 100);
  setT('abxG', u2F(g, 1)); setT('abxL', u2F(W - g, 1)); setT('abxM', u2F(lean, 1));
}
function wtqCalc(){
  if(!$('wtq')) return; const ids = ['wtqR', 'wtqM', 'wtqD'], W = uxV('wtqW'), H = uxV('wtqH');
  if(!(W > 0 && H > 0 && W < 1000 && H < 1000)) return uxDash(ids);
  setT('wtqR', u2F(W / H, 2)); setT('wtqM', u2F(H / 2, 1)); setT('wtqD', u2F(W - H / 2, 1));
}
function fxmCalc(){
  if(!$('fxm')) return; const ids = ['fxmC', 'fxmP', 'fxmF', 'fxmR'], A = uxV('fxmA'), M = uxV('fxmM'), O = uxV('fxmO');
  if(!(A > 0 && A < 1e12 && M > 0 && M < 1e7 && O > 0 && O < 1e7)) return uxDash(ids);
  setT('fxmF', u2F(A * M, 2)); setT('fxmR', u2F(A * O, 2)); setT('fxmC', u2F(A * (M - O), 2)); setT('fxmP', u2F((M - O) / M * 100, 2) + '\u00a0%');
  const mg = $('fxmMsg'); if(mg) mg.textContent = O > M ? (mg.dataset.warn || '') : '';
}
function fgxCalc(){
  if(!$('fgx')) return; const ids = ['fgxN', 'fgxK', 'fgxZ'], C = uxV('fgxC'), W = uxV('fgxW') / 100, T = uxV('fgxT');
  if(!(C >= 0 && C <= 150 && W > 0 && W <= 1 && T >= 0 && T <= 150)) return uxDash(ids);
  setT('fgxN', u2F((T - C * (1 - W)) / W, 1) + '\u00a0%'); setT('fgxK', u2F(C * (1 - W) + 100 * W, 1) + '\u00a0%'); setT('fgxZ', u2F(C * (1 - W), 1) + '\u00a0%');
}
function vcxCalc(){
  if(!$('vcx')) return; const ids = ['vcxD', 'vcxC', 'vcxG'], a = [1, 2, 3].map(k => uxV('vcxA' + k)), b = [1, 2, 3].map(k => uxV('vcxB' + k));
  if(a.concat(b).some(v => !isFinite(v) || Math.abs(v) > 1e9)) return uxDash(ids);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], na = Math.hypot(...a), nb = Math.hypot(...b);
  setT('vcxD', uxN(d, 6)); setT('vcxC', '(' + c.map(v => uxN(v, 6)).join('; ') + ')');
  setT('vcxG', na && nb ? u2F(Math.acos(Math.max(-1, Math.min(1, d / (na * nb)))) * 180 / Math.PI, 2) + '°' : '—');
}
function sfxSup(n){ return String(n).replace(/-/g, '⁻').replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); }
function sfxCalc(){
  if(!$('sfx')) return; const ids = ['sfxR', 'sfxE', 'sfxO'], X = uxV('sfxX'), S = uxV('sfxS');
  if(!(isFinite(X) && X !== 0 && Math.abs(X) < 1e100 && Math.abs(X) > 1e-100 && S >= 1 && S <= 15 && Math.round(S) === S)) return uxDash(ids);
  const r = Number(X.toPrecision(S)), e = Math.floor(Math.log10(Math.abs(r)) + 1e-12), m = r / Math.pow(10, e);
  setT('sfxR', uxN(r, 15)); setT('sfxE', u2F(m, S - 1) + ' × 10' + sfxSup(e)); setT('sfxO', uxN(e, 0));
}
function kfxCalc(){
  if(!$('kfx')) return; const ids = ['kfxT', 'kfxM', 'kfxD'], P = uxV('kfxP'), N = uxV('kfxN');
  if(!(P > 0 && P < 1e7 && N >= 1 && N <= 1000 && Math.round(N) === N)) return uxDash(ids);
  setT('kfxT', u2F(10 * P * N, 2)); setT('kfxM', uxN(10 * N, 0)); setT('kfxD', uxN(3 * N, 0));
}
function hjxCalc(){
  if(!$('hjx')) return; const ids = ['hjxH', 'hjxD', 'hjxX'], Y = uxV('hjxY');
  if(!(Y > 0 && Y <= 1000)) return uxDash(ids);
  setT('hjxH', u2F(Y * 365.2425 / 354.36707, 2)); setT('hjxD', uxN(Math.round(Y * 365.2425), 0)); setT('hjxX', uxN(Math.round(Y * (365.2425 - 354.36707)), 0));
}
function rfxHM(min){ const h = Math.floor(min / 60), m = Math.round(min - h * 60); return h + ':' + String(m).padStart(2, '0'); }
function rfxCalc(){
  if(!$('rfx')) return; const ids = ['rfxH', 'rfxT', 'rfxE'], f = $('rfxF').value, g = $('rfxM').value, N = +$('rfxN').value;
  if(!/^\d\d:\d\d/.test(f) || !/^\d\d:\d\d/.test(g)) return uxDash(ids);
  const mi = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), d = mi(g) - mi(f);
  if(!(d > 0)) return uxDash(ids);
  setT('rfxH', rfxHM(d)); setT('rfxT', u2F(d * N / 60, 1)); setT('rfxE', rfxHM(1440 - d));
}
const U20_CALCS = {dmx: dmxCalc, ibx: ibxCalc, cfx: cfxCalc, abx: abxCalc, wtq: wtqCalc, fxm: fxmCalc, fgx: fgxCalc, vcx: vcxCalc, sfx: sfxCalc, kfx: kfxCalc, hjx: hjxCalc, rfx: rfxCalc};
function u20All(){ Object.values(U20_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dmx|ibx|cfx|abx|wtq|fxm|fgx|vcx|sfx|kfx|hjx|rfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U20_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u20All);
document.addEventListener('DOMContentLoaded', u20All);
