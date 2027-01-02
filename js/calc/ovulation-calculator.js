/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function ovFmt(d, long){ return new Intl.DateTimeFormat(ovLocale(), long === false ? {day:'numeric', month:'short'} : {weekday:'short', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(d); }
function ovAdd(d, n){ return new Date(d.getTime() + n * 86400000); }
function ovulationCalc(){
  if(!$('ovLmp')) return;
  const v = $('ovLmp').value, cyc = Math.round(get('ovCycle'));
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(v) || !(cyc >= 21 && cyc <= 45);
  const msg = $('ovMsg'); if(msg) msg.hidden = !bad;
  ['ovDay','ovWindow','ovNext','ovTest','ovDue'].forEach(id => { if(bad) setT(id, '—'); });
  const list = $('ovList'); if(bad){ if(list) list.innerHTML = ''; return; }
  const lmp = new Date(v + 'T00:00:00Z');
  const ov = ovAdd(lmp, cyc - 14);
  const short = { timeZone:'UTC', day:'numeric', month:'short' };
  const f2 = d => new Intl.DateTimeFormat(ovLocale(), short).format(d);
  setT('ovDay', ovFmt(ov));
  setT('ovWindow', ovFmt(ovAdd(ov, -5)) + ' – ' + ovFmt(ovAdd(ov, 1)));
  setT('ovNext', ovFmt(ovAdd(lmp, cyc)));
  setT('ovTest', ovFmt(ovAdd(lmp, cyc)));
  setT('ovDue', ovFmt(ovAdd(lmp, 280 + cyc - 28)));
  if(list){
    list.innerHTML = '';
    for(let k = 1; k <= 3; k++){
      const s = ovAdd(lmp, cyc * k), o = ovAdd(s, cyc - 14);
      const li = document.createElement('li');
      li.textContent = (list.dataset.period || 'Period') + ': ' + f2(s) + ' · ' + (list.dataset.fertile || 'Fertile') + ': ' + f2(ovAdd(o, -5)) + ' – ' + f2(ovAdd(o, 1)) + ' · ' + (list.dataset.ov || 'Ovulation') + ': ' + f2(o);
      list.appendChild(li);
    }
  }
}
function ovInit(){
  const el = $('ovLmp'); if(!el) return;
  if(!el.value){ const t = new Date(); t.setUTCDate(t.getUTCDate() - 10); el.value = t.toISOString().slice(0, 10); }
  ovulationCalc();
}
document.addEventListener('input', ovulationCalc);
document.addEventListener('change', ovulationCalc);
document.addEventListener('numera:languagechange', ovulationCalc);
window.addEventListener('DOMContentLoaded', ovInit);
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pnx|vbx|qdx|bte|mpb|psx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U15_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u15All);
document.addEventListener('DOMContentLoaded', u15All);
