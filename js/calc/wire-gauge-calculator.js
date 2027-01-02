/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
function u7Num(x){ return uxN(Number(x.toPrecision(12)), 6); }
function u8Sig(x, s){ return uxN(Number(x.toPrecision(s)), 12); }
function u8Sci(x){
  if(!(x > 0) || !isFinite(x)) return '—'; let e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if(Number(m.toFixed(3)) >= 10){ m /= 10; e++; }
  if(e >= -3 && e <= 6) return u8Sig(x, 4);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return uxN(Number(m.toFixed(3)), 3) + ' × 10' + sup;
}
function u8Ru(a, b){ return pageLangCode() === 'ru' ? b : a; }
function u8AwgN(t){
  t = String(t || '').replace(/awg/i, '').trim(); let m;
  if((m = /^([1-4])\s*\/\s*0$/.exec(t))) return 1 - +m[1];
  if(/^0{2,4}$/.test(t)) return 1 - t.length;
  if(/^\d{1,2}$/.test(t) && +t <= 40) return +t; return NaN;
}
function u8AwgL(n){ return (n > 0 ? String(n) : (1 - n) + '/0') + ' AWG'; }
function u8AwgA(n){ const d = 0.127 * Math.pow(92, (36 - n) / 39); return Math.PI / 4 * d * d; }
function gpxCalc(){
  if(!$('gpx')) return; const ids = ['gpxA', 'gpxE', 'gpxS', 'gpxM'], n = u8AwgN($('gpxG').value), N = uxV('gpxN'); u2Msg('gpx');
  if(!isFinite(n) || !(Number.isInteger(N) && N >= 1 && N <= 1000)) return uxDash(ids);
  const A = N * u8AwgA(n), eq = n - 19.5 * Math.log(N) / Math.log(92), mm = u8Ru(' mm²', ' мм²');
  let s = null; for(let g = 40; g >= -3; g--) if(u8AwgA(g) >= A * (1 - 1e-9)){ s = g; break; }
  const iec = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630].find(v => v >= A * (1 - 1e-9));
  setT('gpxA', uxN(A, 2) + mm); setT('gpxE', eq >= -0.05 ? '≈ ' + uxN(Math.max(eq, 0), 1) + ' AWG' : eq >= -3.5 ? '≈ ' + u8AwgL(Math.round(eq)) : '—');
  setT('gpxS', s === null ? '—' : u8AwgL(s)); setT('gpxM', iec ? uxN(iec, 2) + mm : '—'); if(s === null) u2Msg('gpx', tr('gpxBig'));
}
function mlxCalc(){
  if(!$('mlx')) return; const M = uxV('mlxM'), G = uxV('mlxG'), T = uxV('mlxT');
  if(!(M > 0 && M < 1e7)) return uxDash(['mlxN', 'mlxP', 'mlxW']);
  if(G >= 0){ const n = G / M; setT('mlxN', G === 0 ? '0' : u8Sci(n)); setT('mlxP', G === 0 ? '0' : u8Sci(n * 6.02214076e23)); } else uxDash(['mlxN', 'mlxP']);
  setT('mlxW', T >= 0 ? (T * M >= 1e7 ? u8Sci(T * M) : uxN(T * M, 2)) : '—');
}
function u8Pay(B, R, n){ const r = R / 1200; return r ? B * r / (1 - Math.pow(1 + r, -n)) : B / n; }
function lcaCalc(){
  if(!$('lca')) return; const ids = ['lcaX', 'lcaP1', 'lcaP2', 'lcaT'], L = uxV('lcaL'), R = uxV('lcaR'), Y = uxV('lcaY'), F = uxV('lcaF'), n = Math.round(Y * 12);
  if(!(L > 0 && R >= 0 && R <= 100 && n >= 1 && n <= 600 && F >= 0)) return uxDash(ids);
  const p1 = u8Pay(L, R, n), p2 = u8Pay(L + F, R, n);
  setT('lcaX', u2F(Math.max(0, (p2 - p1) * n - F), 2)); setT('lcaP1', u2F(p1, 2)); setT('lcaP2', u2F(p2, 2)); setT('lcaT', u2F(p2 * n, 2));
}
function cdwCalc(){
  if(!$('cdw')) return; const ids = ['cdwN', 'cdwE', 'cdwX', 'cdwY'], D = uxV('cdwD'), A = uxV('cdwA'), M = uxV('cdwM'), P = uxV('cdwP');
  if(!(D > 0 && A >= 0 && A <= 100 && M > 0 && M <= 600 && P >= 0 && P <= 600)) return uxDash(ids);
  const g = 1 + A / 100, e = D * (Math.pow(g, M / 12) - 1), p = D * (Math.pow(g, P / 12) - 1), net = e - p, y = (Math.pow(1 + net / D, 12 / M) - 1) * 100;
  setT('cdwN', (net > 0.004 ? '+' : '') + u2F(net, 2)); setT('cdwE', u2F(e, 2)); setT('cdwX', u2F(p, 2)); setT('cdwY', u2P(y, 2));
}
function dkrCalc(){
  if(!$('dkr')) return; const ids = ['dkrT', 'dkrN', 'dkrA', 'dkrP', 'dkrW'], L = uxV('dkrL'), S = uxV('dkrS'), B = uxV('dkrB'), G = uxV('dkrG');
  if(!(L > 0 && S > 0 && B > 0 && G > 0 && L / S <= 10000)) return uxDash(ids);
  const k = Math.ceil(L / S - 1e-9), s = L / k, n = Math.max(0, Math.ceil((s - G) / (B + G) - 1e-9)), gap = (s - n * B) / (n + 1);
  if(gap < 0) return uxDash(ids);
  setT('dkrT', uxN(k * n, 0)); setT('dkrN', uxN(n, 0)); setT('dkrA', uxN(gap, 2)); setT('dkrP', uxN(k + 1, 0)); setT('dkrW', uxN(s, 2));
}
function rmxCalc(){
  if(!$('rmx')) return; const ids = ['rmxA', 'rmxQ', 'rmxR', 'rmxE'], a = dsParse($('rmxL').value, u7Comma()), d = uxV('rmxD');
  if(!a || a.length < 1 || a.length > 500 || !(Number.isInteger(d) && d >= 0 && d <= 8)) return uxDash(ids);
  const f = Math.pow(10, d), x = a.map(v => v * f), fl = x.map(v => Math.floor(v + 1e-9)), sum = a.reduce((s, v) => s + v, 0), t = Math.round(x.reduce((s, v) => s + v, 0) + 1e-9);
  let r = t - fl.reduce((s, v) => s + v, 0); const ord = x.map((v, i) => [v - fl[i], i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]), adj = fl.slice();
  for(let j = 0; j < ord.length && r > 0; j++, r--) adj[ord[j][1]]++;
  const q = x.map(v => Math.round(v + 1e-9) / f), fmt = v => u2F(v, d), sep = ' · ';
  setT('rmxA', adj.map(v => fmt(v / f)).join(sep)); setT('rmxQ', q.map(fmt).join(sep)); setT('rmxR', fmt(q.reduce((s, v) => s + v, 0))); setT('rmxE', u7Num(sum));
}
function u8HM(h){ const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
function slbCalc(){
  if(!$('slb')) return; const ids = ['slbD', 'slbA', 'slbS', 'slbN'], T = uxV('slbT'), el = $('slbD');
  const raw = String($('slbL').value || '').replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/٫/g, '.').trim(), tok = raw ? raw.split(/[\s;،]+/) : [];
  const v = tok.map(t => { let m = /^(\d{1,2})[:h](\d{1,2})$/.exec(t); if(m && +m[2] < 60) return +m[1] + m[2] / 60; return /^\d+([.,]\d+)?$/.test(t) ? parseFloat(t.replace(',', '.')) : NaN; });
  el.dir = 'ltr';
  if(!(T > 0 && T <= 24) || !v.length || v.length > 366 || v.some(x => !(x >= 0 && x <= 24))) return uxDash(ids);
  const S = v.reduce((s, x) => s + x, 0), debt = T * v.length - S;
  if(debt > 1 / 120) setT('slbD', u8HM(debt)); else { el.dir = 'auto'; setT('slbD', tr('slbNone')); }
  setT('slbA', u8HM(S / v.length)); setT('slbS', u8HM(S)); setT('slbN', v.filter(x => x < T - 1e-9).length + ' / ' + v.length);
}
function hprCalc(){
  if(!$('hpr')) return; const ids = ['hprH', 'hprK', 'hprKg', 'hprLb'], P = uxV('hprP'), W = uxV('hprW');
  if(!(P > 0 && W > 0)) return uxDash(ids);
  const w = P * ({hp: 745.699872, kW: 1000, PS: 735.49875}[$('hprPu').value] || 745.699872), kg = $('hprWu').value === 'lb' ? W * 0.45359237 : W, hp = w / 745.699872;
  setT('hprH', uxN(hp / kg * 1000, 1)); setT('hprK', uxN(w / kg, 1)); setT('hprKg', uxN(kg / hp, 2)); setT('hprLb', uxN(kg / 0.45359237 / hp, 2));
}
function grcConv(){
  const s = $('grcU'), u = s.value, p = s.dataset.u || u; s.dataset.u = u; if(p === u) return;
  const us = u === 'us', v = (id, x) => { const e = $(id), n = uxV(id); if(isFinite(n)) e.value = String(Number((n * x).toFixed(3))); };
  v('grcQ', us ? 1 / 0.90718474 : 0.90718474); v('grcD', us ? 1 / 2.54 : 2.54);
}
function grcCalc(){
  if(!$('grc')) return; grcConv(); const ids = ['grcA', 'grcV', 'grcX'], us = $('grcU').value === 'us', Q = uxV('grcQ'), R = uxV('grcR'), D = uxV('grcD');
  if(!(Q > 0 && R > 0 && R < 25 && D > 0)) return uxDash(ids);
  const t = us ? Q * 0.90718474 : Q, cm = us ? D * 2.54 : D, V = t / R, A = V / (cm / 100), ft = A / 0.09290304;
  const m2 = u8Ru(' m²', ' м²'), f2 = u8Ru(' ft²', ' фут²'), m3 = u8Ru(' m³', ' м³'), y3 = u8Ru(' yd³', ' ярд³');
  setT('grcA', us ? uxN(ft, 1) + f2 : uxN(A, 1) + m2); setT('grcV', us ? uxN(V / 0.764554857984, 2) + y3 : uxN(V, 2) + m3); setT('grcX', us ? uxN(A, 1) + m2 : uxN(ft, 1) + f2);
}
function u8Gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function pfxCalc(){
  if(!$('pfx')) return; const ids = ['pfxG', 'pfxM', 'pfxR'], raw = String($('pfxL').value || '').replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).trim(), tok = raw ? raw.split(/[\s,;،]+/).filter(Boolean) : [];
  if(tok.length < 2 || tok.length > 100 || tok.some(t => !/^\d{1,30}$/.test(t))) return uxDash(ids);
  const b = tok.map(t => BigInt(t)); if(b.every(x => x === 0n)) return uxDash(ids);
  const g = b.reduce((a, x) => u8Gcd(a, x), 0n), l = b.some(x => x === 0n) ? 0n : b.reduce((a, x) => a / u8Gcd(a, x) * x, 1n), F = new Intl.NumberFormat(nwLoc(), {numberingSystem: 'latn'});
  setT('pfxG', F.format(g)); setT('pfxM', String(l).length > 60 ? '—' : F.format(l)); setT('pfxR', b.map(x => F.format(x / g)).join(' : '));
}
const U8_CALCS = {gpx: gpxCalc, mlx: mlxCalc, lca: lcaCalc, cdw: cdwCalc, dkr: dkrCalc, rmx: rmxCalc, slb: slbCalc, hpr: hprCalc, grc: grcCalc, pfx: pfxCalc};
function u8All(){ Object.values(U8_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(gpx|mlx|lca|cdw|dkr|rmx|slb|hpr|grc|pfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U8_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u8All);
document.addEventListener('DOMContentLoaded', u8All);
function dsParse(raw, commaDec){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/٫/g, commaDec ? ',' : '.').replace(/[−–]/g, '-').trim();
  if(!s) return [];
  let tok = commaDec ? s.split(/[\s;،]+/) : s.split(/[\s,;،]+/);
  if(commaDec) tok = tok.flatMap(t => (t.match(/,/g) || []).length > 1 ? t.split(',') : [t]);
  const out = [];
  for(let t of tok){ if(!t) continue; if(commaDec) t = t.replace(',', '.'); if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null; const v = Number(t); if(!isFinite(v)) return null; out.push(v); }
  return out;
}
function awgN(s){
  s = String(s || '').trim().toUpperCase().replace(/\s*AWG$/, '').replace(/\s+/g, '');
  const m = s.match(/^([1-4])\/0$/); if(m) return 1 - +m[1];
  if(/^0{1,4}$/.test(s)) return 1 - s.length;
  if(/^\d{1,2}$/.test(s) && +s >= 1 && +s <= 40) return +s;
  return null;
}
function awgD(n){ return 0.005 * Math.pow(92, (36 - n) / 39); }
function awgName(n){ return n <= 0 ? (n === 0 ? '0 (1/0)' : '0'.repeat(1 - n) + ' (' + (1 - n) + '/0)') : String(n); }
function awgCalc(){
  if(!$('awgG')) return;
  const ids = ['awgNo', 'awgDin', 'awgDmm', 'awgMm2', 'awgCm', 'awgOkm', 'awgOft', 'awgR'], msg = $('awgMsg');
  const mode = $('awgMode').value, t = b4In('awgT'), len = b4In('awgL');
  if(!(t >= -100 && t <= 300) || !(len >= 0)) return b4Fail(ids, msg, 'x');
  let n;
  if(mode === 'area'){
    const a = b4In('awgA'); if(!(a > 0)) return b4Fail(ids, msg, 'a');
    n = null; for(let k = 40; k >= -3; k--){ const d = awgD(k) * 25.4; if(Math.round(Math.PI / 4 * d * d * 1000) / 1000 >= a - 1e-9){ n = k; break; } }
    if(n === null) return b4Fail(ids, msg, 'b');
  } else { n = awgN($('awgG').value); if(n === null) return b4Fail(ids, msg, 'g'); }
  b4Ok(msg);
  const din = awgD(n), dmm = din * 25.4, mm2 = Math.PI / 4 * dmm * dmm, cm = Math.pow(din * 1000, 2);
  const okm = 1000 / (58 * mm2) * (1 + 0.00393 * (t - 20)), oft = okm * 0.3048;
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  setT('awgNo', awgName(n)); setT('awgDin', F(din, 4) + ' in'); setT('awgDmm', F(dmm, 3) + ' mm'); setT('awgMm2', F(mm2, 3) + ' mm²');
  setT('awgCm', F(Math.round(cm), 0) + ' cmil'); setT('awgOkm', F(okm, 4) + ' Ω/km'); setT('awgOft', F(oft, 4) + ' Ω/1000 ft'); setT('awgR', F(okm * len / 1000, 4) + ' Ω');
}
[['awg', awgCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
