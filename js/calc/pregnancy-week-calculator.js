/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^sleep/.test(id)) sleepCalc(); else if(/^rom/.test(id)) romanCalc(); else if(/^nb/.test(id)) nbCalc();
  else if(/^pf/.test(id)) pfCalc(); else if(/^dur/.test(id)) durCalc(); else if(/^tw/.test(id)) twCalc(); else if(/^tm/.test(id)) tmCalc(); else if(/^wk/.test(id)) wkCalc(); else if(/^pw/.test(id) && id !== 'pwOut') pwGo();
}));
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
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
function hmyCalc(){
  if(!$('hmy')) return; const ids = ['hmyA', 'hmyP'], T = uxV('hmyT'), H = uxV('hmyH'), imp = $('hmyU').value === 'i';
  if(!(T > 0 && T < 1e6 && H > 0 && H < (imp ? 40 : 100))) return uxDash(ids);
  const per = imp ? 2000 * 9 / (110 * H) : 1 / (2.35 * H / 100);
  setT('hmyA', u2F(T * per, 1)); setT('hmyP', u2F(per, 1));
}
function sdqCalc(){
  if(!$('sdq')) return; const ids = ['sdqC', 'sdqT', 'sdqS'], D = uxV('sdqD'), B = uxV('sdqB'), H = uxV('sdqH');
  if(!(D >= 0 && B >= 0 && H >= 0 && D < 1e5 && B < 1e5 && H < 1e5)) return uxDash(ids);
  const c = Math.PI * D * D / 4, t = B * H / 2;
  if(!(c + t > 0)) return uxDash(ids);
  setT('sdqC', u2F(c, 2)); setT('sdqT', u2F(t, 2)); setT('sdqS', u2F(c + t, 2));
}
function sgxCalc(){
  if(!$('sgx')) return; const ids = ['sgxL', 'sgxP'], N = uxV('sgxN'), W = uxV('sgxW'), H = uxV('sgxH'), P = uxV('sgxPc'), X = uxV('sgxX');
  if(!(N >= 1 && N < 1e4 && W > 0 && H > 0 && W < 1e3 && H < 1e3 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const L = N * 2 * (W + H);
  setT('sgxL', uxN(L, 1)); setT('sgxP', uxN(Math.ceil(L * (1 + X / 100) / P - 1e-9), 0));
}
function cnxCalc(){
  if(!$('cnx')) return; const ids = ['cnxE', 'cnxL', 'cnxT'], d = u15D('cnxD');
  if(isNaN(d)) return uxDash(ids);
  setT('cnxE', u15Fmt(d + 266 * 864e5, false)); setT('cnxL', u15Fmt(d + 271 * 864e5, false)); setT('cnxT', u15Fmt(d + 14 * 864e5, true));
}
function pwxCalc(){
  if(!$('pwx')) return; const ids = ['pwxD', 'pwxE', 'pwxN'], L = u15D('pwxL'), W = uxV('pwxW');
  if(isNaN(L) || !(W >= 1 && W <= 42 && Math.floor(W) === W)) return uxDash(ids);
  const s = L + 7 * W * 864e5;
  setT('pwxD', u15Fmt(s, true)); setT('pwxE', u15Fmt(s + 6 * 864e5, true)); setT('pwxN', uxN(Math.round((s - u15Today()) / 864e5), 0));
}
function rdqCalc(){
  if(!$('rdq')) return; const ids = ['rdqW', 'rdqN', 'rdqM'], A = uxV('rdqA'), F = uxV('rdqF'), S = uxV('rdqS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && F + S < 100)) return uxDash(ids);
  const w = A * (F + S) / 100;
  setT('rdqW', u2F(w, 2)); setT('rdqN', u2F(A - w, 2)); setT('rdqM', u2F((A - w) / 12, 2));
}
function rtxCalc(){
  if(!$('rtx')) return; const ids = ['rtxR', 'rtxT', 'rtxD'], C = uxV('rtxC'), t1 = uxV('rtxN'), t2 = uxV('rtxL'), Y = uxV('rtxY'), R = uxV('rtxG');
  if(!(C > 0 && C < 1e9 && t1 >= 0 && t1 < 100 && t2 >= 0 && t2 < 100 && Y >= 0 && Y <= 80 && R > -50 && R < 50)) return uxDash(ids);
  const g = Math.pow(1 + R / 100, Y), ro = C * (1 - t1 / 100) * g, tr = C * g * (1 - t2 / 100);
  setT('rtxR', uxN(Math.round(ro), 0)); setT('rtxT', uxN(Math.round(tr), 0)); setT('rtxD', u14S(Math.round(ro - tr), 0));
}
function ssxCalc(){
  if(!$('ssx')) return; const ids = ['ssxB', 'ssxE', 'ssxL'], A1 = uxV('ssxA1'), B1 = uxV('ssxB1'), A2 = uxV('ssxA2'), B2 = uxV('ssxB2'), L = uxV('ssxX');
  if(!(A1 >= 62 && A2 <= 70 && A2 > A1 && B1 > 0 && B2 > B1 && B2 < 1e6 && L >= 62 && L <= 110)) return uxDash(ids);
  const m = (B2 * A2 - B1 * A1) / (B2 - B1), t = (b, x) => b * Math.max(0, L - x) * 12;
  setT('ssxB', u2F(m, 1)); setT('ssxE', uxN(Math.round(t(B1, A1)), 0)); setT('ssxL', uxN(Math.round(t(B2, A2)), 0));
}
function cgxCalc(){
  if(!$('cgx')) return; const ids = ['cgxD', 'cgxN', 'cgxS'], e = $('cgxP');
  if(!e || !e.value) return uxDash(ids);
  const p = e.value.split('-').map(Number), d = Date.UTC(p[0] + 1, p[1] - 1, p[2] + 1), n = Math.round((d - u15Today()) / 864e5);
  if(isNaN(d)) return uxDash(ids);
  setT('cgxD', u15Fmt(d, true)); setT('cgxN', uxN(Math.max(0, n), 0)); setT('cgxS', u15Tr('cgx', n <= 0 ? 'y' : 'n'));
}
function wfxCalc(){
  if(!$('wfx')) return; const ids = ['wfxN', 'wfxM', 'wfxS'], h = uxV('wfxH'), q = uxV('wfxQ'), w1 = uxV('wfxW1'), w2 = uxV('wfxW2'), w3 = uxV('wfxW3'), T = uxV('wfxT');
  if(!(h >= 0 && h <= 100 && q >= 0 && q <= 100 && w1 >= 0 && w2 >= 0 && w3 > 0 && Math.abs(w1 + w2 + w3 - 100) < 0.01 && T > 0 && T <= 100)) return uxDash(ids);
  const base = h * w1 / 100 + q * w2 / 100, need = (T - base) / (w3 / 100);
  setT('wfxN', u2F(need, 2)); setT('wfxM', u2F(base + w3, 2)); setT('wfxS', u15Tr('wfx', need > 100 ? 'no' : need <= 0 ? 'done' : 'ok'));
}
function fbxCalc(){
  if(!$('fbx')) return; const ids = ['fbxF', 'fbxI', 'fbxN'], B = uxV('fbxB'), S = uxV('fbxS');
  if(!(B > 0 && B < 1e10 && S >= 0 && S < 30)) return uxDash(ids);
  const f = Math.min(B, 1e6) * 0.22 + Math.max(0, B - 1e6) * 0.37, i = B * 0.0765;
  setT('fbxF', u2F(f, 2)); setT('fbxI', u2F(i, 2)); setT('fbxN', u2F(B - f - i - B * S / 100, 2));
}
const U17_CALCS = {hmy: hmyCalc, sdq: sdqCalc, sgx: sgxCalc, cnx: cnxCalc, pwx: pwxCalc, rdq: rdqCalc, rtx: rtxCalc, ssx: ssxCalc, cgx: cgxCalc, wfx: wfxCalc, fbx: fbxCalc};
function u17All(){ Object.values(U17_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(hmy|sdq|sgx|cnx|pwx|rdq|rtx|ssx|cgx|wfx|fbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U17_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u17All);
document.addEventListener('DOMContentLoaded', u17All);
