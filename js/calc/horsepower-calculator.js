/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const hDay = 864e5;
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
const hAdd = (d, n) => new Date(d.getTime() + n * hDay);
const hIso = d => d.toISOString().slice(0, 10);
function hFillToday(id, offset){ const e = $(id); if(e && !e.value) e.value = hIso(hAdd(todayUTC(), offset || 0)); }
function lbmCalc(){
  if(!$('lbm')) return;
  const ids = ['lbmBoer', 'lbmJames', 'lbmHume', 'lbmPct', 'lbmFat', 'lbmBf'], msg = $('lbmMsg');
  const m = $('lbmSex').value === 'm', wu = $('lbmWu').value, hu = $('lbmHu').value;
  let w = fnV('lbmW'), h = fnV('lbmH'), bf = fnV('lbmBfIn');
  if(wu === 'lb') w *= 0.45359237; if(hu === 'in') h *= 2.54;
  if(!fnOk(w, 20, 300) || !fnOk(h, 120, 230)) return b4Fail(ids, msg, 'v');
  if(isFinite(bf) && !fnOk(bf, 2, 70)) return b4Fail(ids, msg, 'b');
  b4Ok(msg);
  const boer = m ? 0.407 * w + 0.267 * h - 19.2 : 0.252 * w + 0.473 * h - 48.3;
  const james = m ? 1.1 * w - 128 * Math.pow(w / h, 2) : 1.07 * w - 148 * Math.pow(w / h, 2);
  const hume = m ? 0.32810 * w + 0.33929 * h - 29.5336 : 0.29569 * w + 0.41813 * h - 43.2933;
  const kg = x => { const lb = x / 0.45359237; return fnM(x, 1) + ' kg (' + fnM(lb, 1) + ' lb)'; };
  setT('lbmBoer', kg(boer)); setT('lbmJames', kg(james)); setT('lbmHume', kg(hume));
  setT('lbmPct', fnP(boer / w * 100, 1)); setT('lbmFat', kg(w - boer) + ' · ' + fnP((w - boer) / w * 100, 1));
  setT('lbmBf', isFinite(bf) ? kg(w * (1 - bf / 100)) : ($('lbmBf').dataset.none || '—'));
}
function cncCalc(){
  if(!$('cnc')) return;
  const ids = ['cncConc', 'cncWin', 'cncLmp', 'cncDue', 'cncGa'], msg = $('cncMsg');
  const mode = $('cncMode').value; b7Hide('cncCycle', mode !== 'lmp');
  const cb = $('cnc'); if(cb.dataset.m && cb.dataset.m !== mode) $('cncDate').value = ''; cb.dataset.m = mode;   // new default date when the option changes
  hFillToday('cncDate', mode === 'lmp' ? -42 : 238);
  const d = hDate('cncDate'), cyc = fnV('cncCycle');
  if(!d) return b4Fail(ids, msg, 'd');
  if(mode === 'lmp' && !(Number.isInteger(cyc) && cyc >= 20 && cyc <= 45)) return b4Fail(ids, msg, 'c');
  b4Ok(msg);
  let lmp, conc, due;
  if(mode === 'lmp'){ lmp = d; conc = hAdd(d, cyc - 14); due = hAdd(d, 280 + cyc - 28); }
  else { due = d; conc = hAdd(d, -266); lmp = hAdd(d, -280); }
  setT('cncConc', fmtGreg(conc)); setT('cncWin', fmtGreg(hAdd(conc, -5)) + ' – ' + fmtGreg(conc));
  setT('cncLmp', fmtGreg(lmp)); setT('cncDue', fmtGreg(due));
  const ga = Math.round((todayUTC() - lmp) / hDay) - (mode === 'lmp' ? cyc - 28 : 0), e = $('cncGa');
  setT('cncGa', ga < 0 || ga > 300 ? (e.dataset.na || '—') : e.dataset.f.replace('%w', Math.floor(ga / 7)).replace('%d', ga % 7));
}
function pwkCalc(){
  if(!$('pwk')) return;
  const ids = ['pwkGa', 'pwkWeek', 'pwkTri', 'pwkDue', 'pwkLeft', 'pwkPct', 'pwkDev'], msg = $('pwkMsg');
  const mode = $('pwkMode').value; const pb = $('pwk'); if(pb.dataset.m && pb.dataset.m !== mode) $('pwkDate').value = ''; pb.dataset.m = mode; hFillToday('pwkOn'); hFillToday('pwkDate', mode === 'lmp' ? -70 : mode === 'due' ? 210 : -56);
  const d = hDate('pwkDate'), on = hDate('pwkOn');
  if(!d || !on) return b4Fail(ids, msg, 'd');
  const lmp = mode === 'lmp' ? d : mode === 'due' ? hAdd(d, -280) : hAdd(d, -14);
  const ga = Math.round((on - lmp) / hDay);
  if(ga < 0 || ga > 300) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const w = Math.floor(ga / 7), dd = ga % 7, ds = $('pwkGa').dataset, due = hAdd(lmp, 280), left = 280 - ga;
  setT('pwkGa', ds.f.replace('%w', w).replace('%d', dd));
  setT('pwkWeek', ($('pwkWeek').dataset.f || '%n').replace('%n', Math.min(w + 1, 43)));
  const td = $('pwkTri').dataset; setT('pwkTri', w < 14 ? td.t1 : w < 28 ? td.t2 : td.t3);
  setT('pwkDue', fmtGreg(due));
  const ld = $('pwkLeft').dataset; setT('pwkLeft', left >= 0 ? ld.f.replace('%n', left).replace('%w', Math.floor(left / 7)).replace('%d', left % 7) : ld.past.replace('%n', -left));
  setT('pwkPct', fnP(Math.min(ga / 280 * 100, 100), 0));
  const wk = w + 1, b = wk <= 8 ? 1 : wk <= 12 ? 2 : wk <= 16 ? 3 : wk <= 20 ? 4 : wk <= 24 ? 5 : wk <= 28 ? 6 : wk <= 32 ? 7 : wk <= 36 ? 8 : 9;
  setT('pwkDev', $('pwkDev').dataset['m' + b] || '—');
}
function egfCalc(){
  if(!$('egf')) return;
  const ids = ['egfVal', 'egfStage', 'egfScr'], msg = $('egfMsg');
  let s = fnV('egfScr0'); const u = $('egfUnit').value, age = fnV('egfAge'), f = $('egfSex').value === 'f';
  if(u === 'umol') s /= 88.4;
  if(!fnOk(s, 0.1, 25)) return b4Fail(ids, msg, 'v');
  if(!fnOk(age, 18, 120)) return b4Fail(ids, msg, 'a');
  b4Ok(msg);
  const K = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302, r = s / K;
  const g = 142 * Math.pow(Math.min(r, 1), a) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1);
  const st = $('egfStage').dataset, v = Math.round(g);
  setT('egfVal', nwNum(v, 0) + ' mL/min/1.73 m²');
  setT('egfStage', v >= 90 ? st.g1 : v >= 60 ? st.g2 : v >= 45 ? st.g3a : v >= 30 ? st.g3b : v >= 15 ? st.g4 : st.g5);
  setT('egfScr', fnM(s, 2) + ' mg/dL = ' + fnM(s * 88.4, 0) + ' µmol/L');
}
function fnSwap(cid, imp, list){
  const box = $(cid), was = box.dataset.u || 'met', now = imp ? 'imp' : 'met';
  if(was === now) return; box.dataset.u = now;
  list.forEach(([id, f]) => { const e = $(id), v = fnV(id); if(e && isFinite(v)) e.value = +(imp ? v * f : v / f).toPrecision(4); });
}
function grvCalc(){
  if(!$('grv')) return;
  const ids = ['grvArea', 'grvVol', 'grvWt', 'grvBags', 'grvCost'], msg = $('grvMsg');
  const imp = $('grvUnits').value === 'imp', shp = $('grvShape').value;
  fnSwap('grv', imp, [['grvL', 3.280839895], ['grvW', 3.280839895], ['grvD', 0.3937007874], ['grvBag', 2.2046226218], ['grvPrice', 0.90718474]]);
  b7Hide('grvW', shp === 'circ');
  const L = fnV('grvL'), W = fnV('grvW'), D = fnV('grvD'), rho = fnV('grvRho'), bag = fnV('grvBag') || 0, pr = fnV('grvPrice') || 0, waste = fnV('grvWaste') || 0;
  if(!(L > 0) || (shp !== 'circ' && !(W > 0)) || !(D > 0) || !(rho > 0) || !fnOk(waste, 0, 50) || !fnOk(pr, 0, 1e9) || !fnOk(bag, 0, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const lm = imp ? L * 0.3048 : L, wm = imp ? W * 0.3048 : W, dm = imp ? D * 0.0254 : D / 100;
  const area = shp === 'circ' ? Math.PI * lm * lm / 4 : shp === 'tri' ? lm * wm / 2 : lm * wm;
  const vol = area * dm * (1 + waste / 100), t = vol * rho;   // rho in t/m³ (= g/cm³)
  const yd3 = vol / 0.764554858, st = t / 0.90718474;
  setT('grvArea', imp ? fnM(area / 0.09290304) + ' ft²' : fnM(area) + ' m²');
  setT('grvVol', fnM(vol) + ' m³ · ' + fnM(yd3) + ' yd³');
  setT('grvWt', imp ? fnM(st) + ' short tons (' + fnM(t * 1000 / 0.45359237, 0) + ' lb)' : fnM(t) + ' t (' + fnM(t * 1000, 0) + ' kg)');
  setT('grvBags', bag > 0 ? nwNum(Math.ceil((imp ? t * 1000 / 0.45359237 : t * 1000) / bag - 1e-9), 0) : '—');
  setT('grvCost', pr > 0 ? fnM(pr * (imp ? st : t)) : '—');
}
function mlcCalc(){
  if(!$('mlc')) return;
  const ids = ['mlcArea', 'mlcVol', 'mlcYd', 'mlcBags', 'mlcCost'], msg = $('mlcMsg');
  const imp = $('mlcUnits').value === 'imp';
  fnSwap('mlc', imp, [['mlcA', 10.763910417], ['mlcD', 0.3937007874], ['mlcBag', 0.0353146667]]);
  const A = fnV('mlcA'), D = fnV('mlcD'), bag = fnV('mlcBag'), pr = fnV('mlcPrice') || 0, ex = fnV('mlcExtra') || 0;
  if(!(A > 0) || !(D > 0) || !(bag > 0) || !fnOk(pr, 0, 1e9) || !fnOk(ex, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const am = imp ? A * 0.09290304 : A, dm = imp ? D * 0.0254 : D / 100, vol = am * dm * (1 + ex / 100);
  const bagM3 = imp ? bag * 0.028316846592 : bag / 1000, n = Math.ceil(vol / bagM3 - 1e-9);
  setT('mlcArea', imp ? fnM(A) + ' ft² = ' + fnM(am) + ' m²' : fnM(A) + ' m² = ' + fnM(A / 0.09290304) + ' ft²');
  setT('mlcVol', fnM(vol, 3) + ' m³ = ' + fnM(vol * 1000, 0) + ' L');
  setT('mlcYd', fnM(vol / 0.764554858) + ' yd³ = ' + fnM(vol / 0.028316846592) + ' ft³');
  setT('mlcBags', nwNum(n, 0)); setT('mlcCost', pr > 0 ? fnM(n * pr) : '—');
}
const HP_W = 745.69987158227022, PS_W = 735.49875, EHP_W = 746;
function hpwCalc(){
  if(!$('hpw')) return;
  const ids = ['hpwKw', 'hpwHp', 'hpwPs', 'hpwEhp', 'hpwTq'], msg = $('hpwMsg');
  const mode = $('hpwMode').value;
  ['hpwT', 'hpwTu'].forEach(i => b7Hide(i, mode !== 'tq'));
  ['hpwV', 'hpwI', 'hpwPh', 'hpwPf', 'hpwEff'].forEach(i => b7Hide(i, mode !== 'el'));
  ['hpwP', 'hpwPu'].forEach(i => b7Hide(i, mode !== 'cv'));
  let w;
  if(mode === 'tq'){
    const T = fnV('hpwT'), rpm = fnV('hpwRpm'), nm = $('hpwTu').value === 'lbft' ? T * 1.3558179483314004 : T;
    if(!(T > 0) || !(rpm > 0)) return b4Fail(ids, msg, 'v');
    w = nm * rpm * 2 * Math.PI / 60;
  } else if(mode === 'el'){
    const V = fnV('hpwV'), I = fnV('hpwI'), pf = fnV('hpwPf'), eff = fnV('hpwEff'), three = $('hpwPh').value === '3';
    if(!(V > 0) || !(I > 0) || !fnOk(pf, 0.01, 1) || !fnOk(eff, 1, 100)) return b4Fail(ids, msg, 'v');
    w = (three ? Math.sqrt(3) : 1) * V * I * pf * eff / 100;
  } else {
    const P = fnV('hpwP'), u = $('hpwPu').value;
    if(!(P > 0)) return b4Fail(ids, msg, 'v');
    w = P * ({kw: 1000, w: 1, hp: HP_W, ps: PS_W, ehp: EHP_W}[u] || 1);
  }
  b4Ok(msg);
  setT('hpwKw', fnM(w / 1000, 3) + ' kW'); setT('hpwHp', fnM(w / HP_W, 2) + ' hp'); setT('hpwPs', fnM(w / PS_W, 2) + ' PS'); setT('hpwEhp', fnM(w / EHP_W, 2) + ' hp(E)');
  const rpm = fnV('hpwRpm'); setT('hpwTq', rpm > 0 ? fnM(w * 60 / (2 * Math.PI * rpm), 1) + ' N·m = ' + fnM(w * 60 / (2 * Math.PI * rpm) / 1.3558179483314004, 1) + ' lb·ft' : '—');
}
[['lbm', lbmCalc], ['cnc', cncCalc], ['pwk', pwkCalc], ['egf', egfCalc], ['grv', grvCalc], ['mlc', mlcCalc], ['hpw', hpwCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
