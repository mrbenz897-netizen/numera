/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dnb|hsg|mlv|pwc|xpa|sqb|mlr|crp|mtd|dnm)[A-Z0-9]/.exec(e.target.id || ''); if(m) U5_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u5All);
document.addEventListener('DOMContentLoaded', u5All);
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
