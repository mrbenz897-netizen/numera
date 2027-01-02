/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
function mscCalc(){
  if(!$('mscDue')) return;
  const ids = ['mscStart', 'mscBirthD', 'mscEnd', 'mscBack', 'mscPre', 'mscPost', 'mscExtra', 'mscTot'], msg = $('mscMsg');
  const due = hDate('mscDue'), bIn = $('mscBirth').value ? hDate('mscBirth') : null, type = $('mscType').value;
  if(!due || ($('mscBirth').value && !bIn)) return b4Fail(ids, msg, 'x');
  const D = 86400000, birth = bIn || due, gap = Math.round((due - birth) / D);
  if(gap > 140 || gap < -42) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const add = (d, n) => new Date(d.getTime() + n * D);
  let start = add(due, -42); if(birth < start) start = birth;
  const extra = gap > 0 ? Math.min(gap, 42) : 0, weeks = type === 'n' ? 56 : 84;
  const end = add(birth, weeks + extra);
  const f = d => new Intl.DateTimeFormat(pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'}).format(d);
  const pre = Math.round((birth - start) / D), post = weeks + extra;
  setT('mscStart', f(start)); setT('mscBirthD', f(birth)); setT('mscEnd', f(end)); setT('mscBack', f(add(end, 1)));
  setT('mscPre', String(pre)); setT('mscPost', String(post)); setT('mscExtra', String(extra)); setT('mscTot', String(pre + 1 + post));
}
[['msc', mscCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
function fgbCalc(){
  if(!$('fgb')) return; const ids = ['fgbF', 'fgbD', 'fgbT'], S = uxV('fgbS'), M = uxV('fgbM');
  if(!(S > 0 && S < 1e8 && M >= 1 && M <= 600)) return uxDash(ids);
  const d = S * 0.08, t = d * Math.round(M); setT('fgbD', u2F(d, 2)); setT('fgbT', u2F(t, 2)); setT('fgbF', u2F(t * 0.4, 2));
}
function bvxCalc(){
  if(!$('bvx')) return; const ids = ['bvxT', 'bvxA', 'bvxB', 'bvxC'], S = uxV('bvxS'), A = uxV('bvxDA'), B = uxV('bvxDB'), C = uxV('bvxDC');
  if(!(S > 0 && S < 1e8 && A >= 0 && B >= 0 && C >= 0 && A + B + C > 0 && A + B + C <= 30)) return uxDash(ids);
  const v = d => S / 30 * d * 4 / 3; setT('bvxA', u2F(v(A), 2)); setT('bvxB', u2F(v(B), 2)); setT('bvxC', u2F(v(C), 2)); setT('bvxT', u2F(v(A + B + C), 2));
}
function thxCalc(){
  if(!$('thx')) return; const ids = ['thxN', 'thxA', 'thxB'], G = uxV('thxG'), I = uxV('thxI'), R = uxV('thxR');
  if(!(G > 0 && G < 1e8 && I >= 0 && R >= 0 && I + R < G / 2)) return uxDash(ids);
  setT('thxA', u2F(G / 2, 2)); setT('thxB', u2F(G / 2 - I - R, 2)); setT('thxN', u2F(G - I - R, 2));
}
function rkxCalc(){
  if(!$('rkx')) return; const ids = ['rkxC', 'rkxD', 'rkxN'], D = uxV('rkxA'), M = uxV('rkxM'), T = uxV('rkxT'), Y = uxV('rkxY');
  if(!(D > 0 && D < 1e7 && M >= 0 && M <= 12 && T >= 0 && Y >= 28 && Y <= 80)) return uxDash(ids);
  const days = Y / 12 * M - T; if(!(days > 0)) return uxDash(ids);
  const c = days * D; setT('rkxD', u2F(days, 2)); setT('rkxC', u2F(c, 2)); setT('rkxN', u2F(c * 0.87, 2));
}
function fnxCalc(){
  if(!$('fnx')) return; const ids = ['fnxP', 'fnxM', 'fnxC'], S = uxV('fnxS'), Y = uxV('fnxY'), E = uxV('fnxE');
  if(!(S > 0 && S < 1e7 && Y >= 0 && Y < 70 && E >= 0 && E < 1e8)) return uxDash(ids);
  const m = Y < 0.5 ? 0 : (Y < 2 ? 1 : 2); setT('fnxM', uxN(m, 0)); setT('fnxP', u2F(S * m, 2)); setT('fnxC', u2F(E * 0.1, 2));
}
function sfnCalc(){
  if(!$('sfn')) return; const ids = ['sfnV', 'sfnD', 'sfnS'], A = uxV('sfnA'), W = uxV('sfnW'), T = uxV('sfnT'), V = uxV('sfnY');
  if(!(A > 0 && A < 1e8 && W >= 1 && W <= 366 && T >= 0 && V >= 22 && V <= 60)) return uxDash(ids);
  const daily = A / 365, p = V * W / 365 - T; setT('sfnS', u2F(daily, 2));
  if(!(p > 0)) { setT('sfnD', u2F(Math.max(p, 0), 2)); return setT('sfnV', u2F(0, 2)); }
  setT('sfnD', u2F(p, 2)); setT('sfnV', u2F(p * daily, 2));
}
function spuCalc(){
  if(!$('spu')) return; const ids = ['spuP', 'spuT'], P = uxV('spuP0'), H = uxV('spuH'), W = uxV('spuW');
  if(!(P > 0 && P < 1e5 && H > 0 && H < 100 && W >= 0 && W < 1e6)) return uxDash(ids);
  const p = P * (1 - H / 100); setT('spuP', u2F(p, 2)); setT('spuT', u2F(p + W, 2));
}
function guhCalc(){
  if(!$('guh')) return; const ids = ['guhD', 'guhH'], F = uxV('guhF'), K = uxV('guhK'), N = uxV('guhN'), H = uxV('guhH0');
  if(!(F > 0 && F < 100 && K >= 1 && K <= 7 && N > 0 && N <= 7 && H >= 0 && H <= 24)) return uxDash(ids);
  const d = F * N / K; setT('guhD', u2F(d, 1)); setT('guhH', u2F(d * H, 1));
}
function mgxCalc(){
  if(!$('mgx')) return; const ids = ['mgxT', 'mgxY', 'mgxK', 'mgxE'], N = uxV('mgxN'), D = uxV('mgxD');
  if(!(N > 0 && N < 1e6 && D >= 1 && D <= 200)) return uxDash(ids);
  const daily = N * 3 / 90, top = Math.max(daily - 13, 0), d = Math.round(D), k = Math.min(daily, 13) * d;
  setT('mgxY', u2F(daily, 2)); setT('mgxK', u2F(k, 2)); setT('mgxE', u2F(top * d, 2)); setT('mgxT', u2F(k + top * d, 2));
}
function rsxCalc(){
  if(!$('rsx')) return; const ids = ['rsxN', 'rsxE', 'rsxF'], A = uxV('rsxA'), D = uxV('rsxD');
  if(!(A > 0 && A < 1e6 && D >= 1 && D <= 366)) return uxDash(ids);
  const d = Math.round(D), e = A * Math.min(d, 3), f = A * Math.max(d - 3, 0);
  setT('rsxE', u2F(e, 2)); setT('rsxF', u2F(f, 2)); setT('rsxN', u2F((e + f) * 0.87, 2));
}
const U22_CALCS = {fgb: fgbCalc, bvx: bvxCalc, thx: thxCalc, rkx: rkxCalc, fnx: fnxCalc, sfn: sfnCalc, spu: spuCalc, guh: guhCalc, mgx: mgxCalc, rsx: rsxCalc};
function u22All(){ Object.values(U22_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(fgb|bvx|thx|rkx|fnx|sfn|spu|guh|mgx|rsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U22_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u22All);
document.addEventListener('DOMContentLoaded', u22All);
