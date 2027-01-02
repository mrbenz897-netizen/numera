/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
function pftCalc(){
  if(!$('pft')) return; const ids = ['pftL', 'pftK', 'pftR', 'pftE'], N = uxV('pftN'), P = uxV('pftP'), W = uxV('pftW'), T = uxV('pftT');
  if(!(N > 0 && N < 1e8 && P >= 1 && W > 0 && W < 100 && T > 0)) return uxDash(ids);
  const pal = Math.ceil(N / P - 1e-9), kg = N * W;
  setT('pftL', uxN(pal, 0)); setT('pftK', u2F(kg / 1000, 1)); setT('pftR', uxN(Math.ceil(kg / 1000 / T - 1e-9), 0)); setT('pftE', uxN(Math.round(pal * P - N), 0));
}
const U16_CEM = {I: [4, 0.85], III: [2.3, 0.92]};
function gkxCalc(){
  if(!$('gkx')) return; const ids = ['gkxS', 'gkxP', 'gkxT'], F = uxV('gkxF'), D = uxV('gkxD'), c = U16_CEM[$('gkxC').value];
  if(!(c && F > 0 && F < 1e5 && D >= 1 && D <= 365)) return uxDash(ids);
  const p = D / (c[0] + c[1] * D);
  setT('gkxS', u2F(F * p, 1)); setT('gkxP', u2F(p * 100, 1) + ' %'); setT('gkxT', u2F(c[0] * 0.7 / (1 - c[1] * 0.7), 1));
}
function kmxCalc(){
  if(!$('kmx')) return; const ids = ['kmxC', 'kmxI', 'kmxM'], s0 = uxV('kmxS'), um = $('kmxU').value === 'u', A = uxV('kmxA'), W = uxV('kmxW'), H = uxV('kmxH'), f = $('kmxX').value === 'f';
  const s = um ? s0 / 88.42 : s0;
  if(!(s > 0.05 && s < 30 && A >= 18 && A < 120 && W > 20 && W < 400)) return uxDash(ids);
  const k = (140 - A) / (72 * s) * (f ? 0.85 : 1);
  setT('kmxC', uxN(Math.round(k * W), 0)); setT('kmxM', u2F(s, 2));
  if(H > 120 && H < 250){ const ibw = (f ? 45.5 : 50) + 2.3 * (H - 152.4) / 2.54; setT('kmxI', ibw > 0 ? uxN(Math.round(k * Math.min(W, ibw)), 0) : '—'); } else setT('kmxI', '—');
}
function sbxCalc(){
  if(!$('sbx')) return; const ids = ['sbxDue', 'sbxL', 'sbxG'], t = u15D('sbxD'), e = +$('sbxE').value;
  if(isNaN(t) || !(e >= 2 && e <= 7)) return uxDash(ids);
  const due = t + (266 - e) * 864e5, lmp = due - 280 * 864e5, g = Math.round((u15Today() - lmp) / 864e5);
  setT('sbxDue', u15Fmt(due, true)); setT('sbxL', u15Fmt(lmp, false));
  setT('sbxG', g < 0 || g > 300 ? '—' : uxN(Math.floor(g / 7), 0) + ' ' + u15Tr('sbx', 'w') + ' ' + uxN(g % 7, 0) + ' ' + u15Tr('sbx', 'd'));
}
const U16_CALCS = {pft: pftCalc, gkx: gkxCalc, kmx: kmxCalc, sbx: sbxCalc};
function u16All(){ Object.values(U16_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pft|gkx|kmx|sbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U16_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u16All);
document.addEventListener('DOMContentLoaded', u16All);
