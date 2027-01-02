/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const DWL_S = {'4x8': [1.2192, 2.4384, 0], '4x10': [1.2192, 3.048, 0], '4x12': [1.2192, 3.6576, 0], '1.2x2.4': [1.2, 2.4, 1], '1.2x2.5': [1.2, 2.5, 1], '1.2x2.6': [1.2, 2.6, 1]};
function dwlCnt(len, sp){ return Math.ceil(Math.round(len / sp * 1e6) / 1e6) + 1; }
function dwlScrews(sz, f24, ceil){
  const s = DWL_S[sz], w = s[0], h = s[1], fr = s[2] ? (f24 ? 0.6 : 0.4) : (f24 ? 0.6096 : 0.4064);
  if(ceil) return dwlCnt(h, fr) * dwlCnt(w, 0.3048);          // long side across joists, screws 12 in along each joist
  return dwlCnt(w, fr) * dwlCnt(h, f24 ? 0.3048 : 0.4064);    // vertical on studs, screws 16 in (16 in framing) or 12 in (24 in framing)
}
function dwlCalc(){
  if(!$('dwlL')) return;
  const ids = ['dwlWa', 'dwlCa', 'dwlTa', 'dwlSw', 'dwlSc', 'dwlSt', 'dwlScr', 'dwlCost'], msg = $('dwlMsg');
  const ft = $('dwlU').value !== 'm', k = ft ? 0.3048 : 1, k2 = k * k;
  const L = b4In('dwlL'), W = b4In('dwlW'), H = b4In('dwlH'), O = b4In('dwlO'), wst = b4In('dwlWs'), pr = b4In('dwlPr');
  if(!(L > 0) || !(W > 0) || !(H > 0) || !(O >= 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(wst >= 0 && wst <= 50)) return b4Fail(ids, msg, 'w');
  const wallG = 2 * (L + W) * H; if(O >= wallG) return b4Fail(ids, msg, 'o');
  b4Ok(msg);
  const wall = wallG - O, ceil = $('dwlC').value === 'y' ? L * W : 0, sz = $('dwlS').value, f24 = $('dwlF').value === '24';
  const sa = DWL_S[sz][0] * DWL_S[sz][1] / k2, m = 1 + wst / 100;
  const sw = Math.ceil(Math.round(wall * m / sa * 1e6) / 1e6), sc = ceil > 0 ? Math.ceil(Math.round(ceil * m / sa * 1e6) / 1e6) : 0, st = sw + sc;
  const scr = sw * dwlScrews(sz, f24, false) + sc * dwlScrews(sz, f24, true);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x), u = ft ? '\u00a0ft²' : '\u00a0m²';
  setT('dwlWa', F(wall, ft ? 0 : 2) + u); setT('dwlCa', F(ceil, ft ? 0 : 2) + u); setT('dwlTa', F(wall + ceil, ft ? 0 : 2) + u);
  setT('dwlSw', F(sw, 0)); setT('dwlSc', F(sc, 0)); setT('dwlSt', F(st, 0)); setT('dwlScr', F(scr, 0)); setT('dwlCost', F(st * pr, 2));
}
[['dwl', dwlCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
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
