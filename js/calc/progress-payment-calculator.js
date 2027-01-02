/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function prgCalc(){
  if(!$('prgC')) return;
  const ids = ['prgG', 'prgRt', 'prgAd', 'prgOt', 'prgVt', 'prgN', 'prgK'], msg = $('prgMsg');
  const C = b4In('prgC'), M = $('prgM').value === '' ? 0 : b4In('prgM'), Mp = b4In('prgMp'), P = $('prgP').value === '' ? 0 : b4In('prgP');
  const R = b4In('prgR'), A = b4In('prgA'), D = b4In('prgD'), V = b4In('prgV');
  const pc = x => x >= 0 && x <= 100;
  if(!(C >= 0) || !(M >= 0) || !(P >= 0) || !pc(Mp) || !pc(R) || !pc(A) || !pc(D) || !pc(V) || C > 1e13 || M > 1e13 || P > 1e13) return b4Fail(ids, msg, 'x');
  const T = C + M * Mp / 100, G = T - P;
  if(!(G > 0)) return b4Fail(ids, msg, 'p');
  b4Ok(msg);
  const r2 = x => Math.round(x * 100) / 100;
  const rt = r2(G * R / 100), ad = r2(G * A / 100), ot = r2(G * D / 100), vt = r2(G * V / 100), g = r2(G);
  setT('prgG', b4Fix(g, 2)); setT('prgRt', b4Fix(rt, 2)); setT('prgAd', b4Fix(ad, 2)); setT('prgOt', b4Fix(ot, 2)); setT('prgVt', b4Fix(vt, 2));
  setT('prgN', b4Fix(r2(g - rt - ad - ot + vt), 2)); setT('prgK', b4Fix(r2(T * R / 100), 2));
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^prg[A-Z]/.test(e.target.id || '')) prgCalc(); }));
document.addEventListener('numera:languagechange', prgCalc);
document.addEventListener('DOMContentLoaded', prgCalc);
function szxCalc(){
  if(!$('szx')) return; const ids = ['szxE', 'szxI', 'szxM'], L = uxV('szxL'), A = uxV('szxA');
  if(!(L >= 8 && L <= 40 && A >= 0 && A <= 3)) return uxDash(ids);
  const ins = L + A; setT('szxI', u2F(ins, 1)); setT('szxE', uxN(Math.round(ins * 1.5 * 2) / 2, 1)); setT('szxM', uxN(Math.round(L * 10), 0));
}
function egxCalc(){
  if(!$('egx')) return; const ids = ['egxR', 'egxN', 'egxV'], S = uxV('egxS'), R = uxV('egxP') / 100, I = uxV('egxI') / 100;
  if(!(S > 0 && S < 1e10 && R > -1 && R < 10 && I > -1 && I < 10)) return uxDash(ids);
  setT('egxN', u2F(S * (1 + R), 2)); setT('egxR', u2F(((1 + R) / (1 + I) - 1) * 100, 2) + '\u00a0%'); setT('egxV', u2F(S * (1 + R) / (1 + I), 2));
}
function efxCalc(){
  if(!$('efx')) return; const ids = ['efxP', 'efxT', 'efxL', 'efxK'], D = uxV('efxD'), C = uxV('efxC'), P = uxV('efxR'), N = uxV('efxN');
  if(!(D > 0 && D < 1e6 && C > 0 && C < 100 && P > 0 && P < 1e4 && N >= 1 && N <= 50)) return uxDash(ids);
  const l = D * C / 100, t = l * P;
  setT('efxL', u2F(l, 1)); setT('efxT', u2F(t, 2)); setT('efxP', u2F(t / Math.round(N), 2)); setT('efxK', u2F(t / D, 2));
}
function joxCalc(){
  if(!$('jox')) return; const ids = ['joxE', 'joxR', 'joxN', 'joxC'], W = uxV('joxW');
  if(!(W > 0 && W < 1e8)) return uxDash(ids);
  const b = Math.min(W, 3733), e = b * 0.075, r = b * 0.1425;
  setT('joxE', u2F(e, 2)); setT('joxR', u2F(r, 2)); setT('joxN', u2F(W - e, 2)); setT('joxC', u2F(W + r, 2));
}
function moxCalc(){
  if(!$('mox')) return; const ids = ['moxT', 'moxC', 'moxA', 'moxN', 'moxE'], G = uxV('moxG');
  if(!(G > 0 && G < 1e8)) return uxDash(ids);
  const b = Math.min(G, 6000), c = b * 0.0448, a = G * 0.0226, e = b * 0.0898 + G * (0.064 + 0.0411 + 0.016);
  setT('moxC', u2F(c, 2)); setT('moxA', u2F(a, 2)); setT('moxT', u2F(c + a, 2)); setT('moxN', u2F(G - c - a, 2)); setT('moxE', u2F(e, 2));
}
function sexCalc(){
  if(!$('sex')) return; const ids = ['sexC', 'sexK', 'sexN'], W = uxV('sexW'), H = uxV('sexH'), D = uxV('sexD'), P = uxV('sexP'), Q = uxV('sexQ');
  if(!(W > 0 && W < 1e6 && H > 0 && H <= 24 && D > 0 && D <= 366 && P >= 0 && P < 10 && Q >= 0 && Q < 10)) return uxDash(ids);
  const k = W / 1000 * H * D; setT('sexK', u2F(k, 1)); setT('sexC', u2F(k * P, 2)); setT('sexN', u2F(k * Q, 2));
}
function nsgCalc(){
  if(!$('nsg')) return; const ids = ['nsgG', 'nsgD', 'nsgY'], N = uxV('nsgN'), D = uxV('nsgP') / 100;
  if(!(N > 0 && N < 1e10 && D >= 0 && D < 0.9)) return uxDash(ids);
  const g = N / (1 - D); setT('nsgG', u2F(g, 2)); setT('nsgD', u2F(g - N, 2)); setT('nsgY', u2F(g * 12, 2));
}
function ihxCalc(){
  if(!$('ihx')) return; const ids = ['ihxS', 'ihxP', 'ihxR'], E = uxV('ihxE'), A = uxV('ihxA'), B = uxV('ihxB');
  if(!(E > 0 && E < 1e13 && A > 0 && B > 0 && A <= B && B <= 1000)) return uxDash(ids);
  const s = E * A / B; setT('ihxS', u2F(s, 2)); setT('ihxP', u2F(A / B * 100, 2) + '\u00a0%'); setT('ihxR', u2F(E - s, 2));
}
function pprCalc(){
  if(!$('ppr')) return; const ids = ['pprT', 'pprA', 'pprB'], C = uxV('pprC'), R = uxV('pprR') / 100, L = uxV('pprL') / 100, H = uxV('pprH') / 100;
  if(!(C > 0 && C < 1e13 && R >= 0 && R <= 0.5 && L >= 0 && L <= 0.5 && H >= 0 && H <= 1)) return uxDash(ids);
  const t = C * Math.min(R, L); setT('pprT', u2F(t, 2)); setT('pprA', u2F(t * H, 2)); setT('pprB', u2F(t * (1 - H), 2));
}
function sdxCalc(){
  if(!$('sdx')) return; const ids = ['sdxP', 'sdxT', 'sdxF'], I = uxV('sdxI'), M = uxV('sdxM'), R = uxV('sdxR') / 100;
  if(!(I > 0 && I < 1e9 && M >= 1 && M <= 600 && R >= 0 && R < 1)) return uxDash(ids);
  const t = I * Math.round(M), p = t / (1 + R * Math.round(M) / 12);
  setT('sdxP', u2F(p, 2)); setT('sdxT', u2F(t, 2)); setT('sdxF', u2F(t - p, 2));
}
const U21_CALCS = {szx: szxCalc, egx: egxCalc, efx: efxCalc, jox: joxCalc, mox: moxCalc, sex: sexCalc, nsg: nsgCalc, ihx: ihxCalc, ppr: pprCalc, sdx: sdxCalc};
function u21All(){ Object.values(U21_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(szx|egx|efx|jox|mox|sex|nsg|ihx|ppr|sdx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U21_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u21All);
document.addEventListener('DOMContentLoaded', u21All);
