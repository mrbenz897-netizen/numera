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
function wbxCalc(){
  if(!$('wbx')) return; const ids = ['wbxMs', 'wbxKm', 'wbxMph', 'wbxKn', 'wbxB'], v = uxV('wbxV');
  const f = {kmh: 1 / 3.6, mph: 0.44704, ms: 1, kn: 1852 / 3600}[$('wbxU').value];
  if(!(f && v >= 0 && v < 1e4)) return uxDash(ids);
  const ms = v * f, r = Math.round(ms * 10) / 10, B = [0.3, 1.6, 3.4, 5.5, 8.0, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7].filter(t => r >= t).length;
  setT('wbxMs', u2F(ms, 2)); setT('wbxKm', u2F(ms * 3.6, 2)); setT('wbxMph', u2F(ms / 0.44704, 2)); setT('wbxKn', u2F(ms * 3600 / 1852, 2)); setT('wbxB', uxN(B, 0));
}
function ecxCalc(){
  if(!$('ecx')) return; const ids = ['ecxK', 'ecxG', 'ecxH'], B = uxV('ecxB'), F = $('ecxF').value === '' ? 0 : uxV('ecxF'), T = uxV('ecxT'), P = uxV('ecxP'), E = uxV('ecxE');
  if(!(B > 0 && B < 1e4 && F >= 0 && T > F && T <= 100 && P > 0 && P < 1e4 && E > 0 && E <= 100)) return uxDash(ids);
  const k = B * (T - F) / 100, g = k / (E / 100);
  setT('ecxK', u2F(k, 2)); setT('ecxG', u2F(g, 2)); setT('ecxH', u9HM(g / P * 60));
}
function dpxCalc(){
  if(!$('dpx')) return; const ids = ['dpxD', 'dpxS', 'dpxA'], F = $('dpxU').value === 'f', t = uxV('dpxT'), RH = uxV('dpxRH');
  const T = F ? (t - 32) / 1.8 : t;
  if(!(T > -45 && T < 70 && RH > 0 && RH <= 100)) return uxDash(ids);
  const g = Math.log(RH / 100) + 17.62 * T / (243.12 + T), td = 243.12 * g / (17.62 - g), es = 6.112 * Math.exp(17.62 * T / (243.12 + T));
  const D = F ? td * 1.8 + 32 : td;
  setT('dpxD', u2F(D, 1) + (F ? ' °F' : ' °C')); setT('dpxS', u2F(t - D, 1) + (F ? ' °F' : ' °C')); setT('dpxA', u2F(216.7 * (RH / 100 * es) / (273.15 + T), 1));
}
function vsxCalc(){
  if(!$('vsx')) return; const ids = ['vsxA', 'vsxS', 'vsxP'], k = $('vsxPh').value === '3' ? Math.sqrt(3) : 2, rho = $('vsxM').value === 'al' ? 0.017241 / 0.61 : 0.017241;
  const V = uxV('vsxV'), I = uxV('vsxI'), L = uxV('vsxL') * ($('vsxLU').value === 'ft' ? 0.3048 : 1), p = uxV('vsxPct');
  if(!(V > 0 && I > 0 && L > 0 && p > 0 && p < 100 && V < 1e6 && I < 1e5 && L < 1e5)) return uxDash(ids);
  const A = k * L * I * rho / (V * p / 100), S = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630].find(x => x >= A - 1e-9);
  setT('vsxA', u2F(A, 2) + ' mm²'); $('vsxS').style.whiteSpace = 'nowrap'; setT('vsxS', S ? uxN(S, 1) + ' mm²' : '> 630 mm²'); setT('vsxP', S ? u2P(k * I * rho * L / S / V * 100, 2) : '—');
}
function dtxCalc(){
  if(!$('dtx')) return; const ids = ['dtxD', 'dtx72', 'dtxT'], r = uxV('dtxR');
  if(!(r > 0 && r <= 1000)) return uxDash(ids);
  setT('dtxD', u2F(Math.log(2) / Math.log(1 + r / 100), 2)); setT('dtx72', u2F(72 / r, 2)); setT('dtxT', u2F(Math.log(3) / Math.log(1 + r / 100), 2));
}
function scxCalc(){
  if(!$('scx')) return; const ids = ['scxLen', 'scxA', 'scxPer'], im = $('scxU').value === 'in', d = im ? 12 : 100;
  const N = uxV('scxN'), T = uxV('scxT'), R = $('scxR').value === '' ? 0 : uxV('scxR'), W = uxV('scxW');
  if(!(Number.isInteger(N) && N >= 1 && N <= 500 && T > 0 && R >= 0 && W > 0 && T < 1e4 && R < 1e4 && W < 1e4)) return uxDash(ids);
  const len = N * (T + R) / d;
  setT('scxLen', u2F(len, 2)); setT('scxA', u2F(len * W / d, 2)); setT('scxPer', uxN(T + R, 2));
}
function rixCalc(){
  if(!$('rix')) return; const ids = ['rixM', 'rixY', 'rix40'], R = uxV('rixR'), p = uxV('rixP');
  if(!(R > 0 && R < 1e9 && p > 0 && p <= 100)) return uxDash(ids);
  setT('rixM', u2F(R / (p / 100), 2)); setT('rixY', u2F(R / (p / 100) * 12, 2)); setT('rix40', u2F(R * 40, 2));
}
function adxCalc(){
  if(!$('adx')) return; const ids = ['adxD', 'adxW', 'adxWk', 'adxDy'], m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($('adxS').value || ''), n = uxV('adxN');
  if(!m || !(Number.isInteger(n) && n >= 0 && n <= 100000)) return uxDash(ids);
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]) + ($('adxOp').value === 'sub' ? -1 : 1) * n * 864e5, d = new Date(t);
  if(isNaN(t)) return uxDash(ids);
  $('adxD').style.whiteSpace = 'nowrap'; setT('adxD', '\u2066' + d.toISOString().slice(0, 10) + '\u2069'); setT('adxW', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', timeZone: 'UTC'}).format(d));
  setT('adxWk', uxN(Math.floor(n / 7), 0)); setT('adxDy', uxN(n % 7, 0));
}
function srxCalc(){
  if(!$('srx')) return; const ids = ['srxT', 'srxA', 'srxN'], C = uxV('srxC'), T = uxV('srxG'), Y = uxV('srxY');
  if(!(C > 0 && T > 0 && Y > 0 && Y <= 60 && C < 1e12 && T < 1e12)) return uxDash(ids);
  const a = Math.pow(T / C, 1 / Y) - 1;
  setT('srxT', u2P((T / C - 1) * 100, 2)); setT('srxA', u2P(a * 100, 2)); setT('srxN', u2F(C * a, 2));
}
function ffxCalc(){
  if(!$('ffx')) return; const ids = ['ffxL', 'ffxF', 'ffxN'], im = $('ffxU').value === 'imp', w = uxV('ffxW'), h = uxV('ffxH'), bf = uxV('ffxB');
  if(!(w > 0 && w < 2000 && h > 0 && h < 400 && bf >= 0 && bf < 100)) return uxDash(ids);
  const l = w * (1 - bf / 100), kg = im ? l * 0.45359237 : l, m = im ? h * 0.0254 : h / 100, f = kg / (m * m);
  setT('ffxL', u2F(l, 1)); setT('ffxF', u2F(f, 2)); setT('ffxN', u2F(f + 6.1 * (1.8 - m), 2));
}
const U10_CALCS = {wbx: wbxCalc, ecx: ecxCalc, dpx: dpxCalc, vsx: vsxCalc, dtx: dtxCalc, scx: scxCalc, rix: rixCalc, adx: adxCalc, srx: srxCalc, ffx: ffxCalc};
function u10All(){ Object.values(U10_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(wbx|ecx|dpx|vsx|dtx|scx|rix|adx|srx|ffx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U10_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u10All);
document.addEventListener('DOMContentLoaded', u10All);
