/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u3Hex(s){ const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim()); if(!m) return null; let h = m[1]; if(h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function u3ToHex(c){ return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function u3Lum(c){ const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function u3Ratio(a, b){ const x = u3Lum(a), y = u3Lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function u3Hsl(c){ const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if(mx !== mn){ const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function u3Rgb(h, s, l){ if(!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
function u3Ar(n, one, two, few, many){ return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
function ppvCalc(){
  if(!$('ppv')) return; const ids = ['ppvR', 'ppvN', 'ppvPPD', 'ppvV'], P = uxV('ppvP'), D = uxV('ppvD');
  if(!(P > 0 && D > 0)) return uxDash(ids);
  const K = 1 / Math.tan(Math.PI / 10800), dIn = $('ppvU').value === 'cm' ? D / 2.54 : D, R = K / P, N = K / dIn;
  setT('ppvR', uxN(R * 2.54, 1) + ' cm · ' + uxN(R, 1) + ' in'); setT('ppvN', uxN(N, 0) + ' PPI'); setT('ppvPPD', uxN(P * dIn * Math.tan(Math.PI / 180), 1)); setT('ppvV', tr(P >= N ? 'ppvYes' : 'ppvNo'));
}
function dtgCalc(){
  if(!$('dtg')) return; const ids = ['dtgU', 'dtgF', 'dtgf', 'dtgR', 'dtgd', 'dtgt'], d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(($('dtgD').value || '').trim()), t = /^(\d{1,2}):(\d{2})/.exec(($('dtgT').value || '').trim());
  let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){} setT('dtgZ', z || '—');
  if(!d) return uxDash(ids); const ms = new Date(+d[1], +d[2] - 1, +d[3], t ? +t[1] : 0, t ? +t[2] : 0, 0).getTime(); if(!isFinite(ms)) return uxDash(ids);
  const s = Math.floor(ms / 1000); setT('dtgU', String(s)); [['dtgF', 'F'], ['dtgf', 'f'], ['dtgR', 'R'], ['dtgd', 'd'], ['dtgt', 't']].forEach(([i, k]) => setT(i, '<t:' + s + ':' + k + '>'));
}
function stqCalc(){
  if(!$('stq')) return; const ids = ['stqN', 'stqPct', 'stqWk'], D = uxV('stqD'), L = uxV('stqL'), G = uxV('stqG');
  if(!(D > 0 && L > 0)) return uxDash(ids);
  const km = $('stqU').value === 'mi' ? D * 1.609344 : D, Lm = $('stqLU').value === 'in' ? L * 0.0254 : L / 100, N = km * 1000 / Lm;
  setT('stqN', uxN(Math.round(N), 0));
  if(G > 0){ const wk = G * 7 * Lm / 1000; setT('stqPct', u2P(N / G * 100, 0)); setT('stqWk', uxN(wk, 1) + ' km · ' + uxN(wk / 1.609344, 1) + ' mi'); } else { setT('stqPct', '—'); setT('stqWk', '—'); }
}
function prdCalc(){
  if(!$('prd')) return; const ids = ['prdA', 'prdG', 'prdAtm', 'prdPsi'], H = uxV('prdH');
  if(!(H >= 0) || !isFinite(H)) return uxDash(ids);
  const hm = $('prdU').value === 'ft' ? H * 0.3048 : H, g = ($('prdW').value === 'fresh' ? 1000 : 1025) * 9.80665 * hm, a = g + 101325;
  setT('prdA', u2F(a / 1e5, 3) + ' bar'); setT('prdG', u2F(g / 1e5, 3) + ' bar · ' + uxN(g / 1000, 1) + ' kPa'); setT('prdAtm', uxN(a / 101325, 3) + ' atm'); setT('prdPsi', uxN(a / 6894.757293168, 2) + ' psi');
}
function lgxCalc(){
  if(!$('lgx')) return; const ids = ['lgxX', 'lgxN', 'lgxP'], B = uxV('lgxB'), Y = uxV('lgxY'); u2Msg('lgx');
  if(isNaN(B) || isNaN(Y)) return uxDash(ids);
  if(!(B > 0 && B !== 1 && Y > 0)){ uxDash(ids); return u2Msg('lgx', tr('lgxErr')); }
  const x = Math.log(Y) / Math.log(B); setT('lgxX', uxN(x, 6));
  if(B > 1){ let n = Math.ceil(x - 1e-9); if(Math.pow(B, n) < Y * (1 - 1e-12)) n++; setT('lgxN', String(n).replace('-', '−')); setT('lgxP', uxN(Math.pow(B, n), 6)); } else { setT('lgxN', '—'); setT('lgxP', '—'); }
}
function hxkCalc(){
  if(!$('hxk')) return; const ids = ['hxkCmyk', 'hxkComp', 'hxkInv', 'hxkGray'], c = u3Hex($('hxkC').value);
  if(!c) return uxDash(ids);
  const mx = Math.max(...c), mn = Math.min(...c), K = 1 - mx / 255, p = v => Math.round(v * 100) + '%';
  const [C, M, Y] = c.map(v => K >= 1 ? 0 : (1 - v / 255 - K) / (1 - K));
  setT('hxkCmyk', 'C ' + p(C) + ' · M ' + p(M) + ' · Y ' + p(Y) + ' · K ' + p(K)); setT('hxkComp', u3ToHex(c.map(v => mx + mn - v))); setT('hxkInv', u3ToHex(c.map(v => 255 - v)));
  const g = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; setT('hxkGray', u3ToHex([g, g, g]));
}
function bflCalc(){
  if(!$('bfl')) return; const ids = ['bflBF', 'bflM3', 'bflFt3', 'bflPBF', 'bflPM3'], V = uxV('bflV'), P = uxV('bflP'), BFm3 = 0.002359737216;
  if(!(V > 0)) return uxDash(ids);
  const f = {m3: 1 / BFm3, bf: 1, ft3: 12}[$('bflU').value], bf = V * f;
  setT('bflBF', uxN(bf, 2)); setT('bflM3', uxN(bf * BFm3, 4)); setT('bflFt3', uxN(bf / 12, 3));
  if(P > 0){ setT('bflPBF', u2F(P / f, 2)); setT('bflPM3', u2F(P / f / BFm3, 2)); } else { setT('bflPBF', '—'); setT('bflPM3', '—'); }
}
function ccfCalc(){
  if(!$('ccf')) return; const ids = ['ccfS', 'ccfSR', 'ccfNow'], t = u3Hex($('ccfT').value), b = u3Hex($('ccfB').value), T = +$('ccfL').value; u2Msg('ccf');
  if(!t || !b) return uxDash(ids);
  const r0 = u3Ratio(t, b), R = x => uxN(Math.floor(x * 100 + 1e-9) / 100, 2) + ':1'; setT('ccfNow', R(r0));
  if(r0 >= T){ setT('ccfS', u3ToHex(t)); setT('ccfSR', R(r0)); return; }
  const [h, s, l] = u3Hsl(t), dark = u3Lum(b) > 0.18, dirs = dark ? [-1, 1] : [1, -1];
  for(const dir of dirs){ for(let k = 1; k <= 1000; k++){ const L = l + dir * k / 1000; if(L < 0 || L > 1) break; const c = u3Rgb(h, s, L).map(Math.round), r = u3Ratio(c, b);
    if(r >= T){ setT('ccfS', u3ToHex(c)); setT('ccfSR', R(r)); return; } } }
  setT('ccfS', '—'); setT('ccfSR', '—'); u2Msg('ccf', tr('ccfErr'));
}
function cdbCalc(){
  if(!$('cdb')) return; const ids = ['cdbN', 'cdbDate', 'cdbWk', 'cdbAge'], m = +$('cdbM').value, d = uxV('cdbD'), Y = uxV('cdbY');
  if(!(d >= 1 && d <= 31 && d % 1 === 0)) return uxDash(ids);
  const now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); let T = null, y;
  for(y = now.getFullYear(); y <= now.getFullYear() + 8; y++){ const u = Date.UTC(y, m - 1, d); if(new Date(u).getUTCDate() === d && u >= t0){ T = u; break; } }
  if(T === null) return uxDash(ids);
  const n = Math.round((T - t0) / 86400000), w = Math.floor(n / 7), r = n % 7, ar = pageLangCode() === 'ar';
  setT('cdbN', n === 0 ? tr('cdbToday') : uxN(n, 0));
  setT('cdbDate', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(T)));
  if(ar){ const a = w ? u3Ar(w, 'أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعًا') : '', b2 = r || !w ? (r === 0 ? '0 يوم' : u3Ar(r, 'يوم', 'يومان', 'أيام', 'يومًا')) : ''; setT('cdbWk', a && b2 ? a + ' و' + b2 : a || b2); }
  else setT('cdbWk', (w ? w + ' ' + tr('cdbW') + ' ' : '') + (r || !w ? r + ' ' + tr('cdbDd') : '').trim());
  setT('cdbAge', Y > 0 && Y <= y ? String(y - Y) : '—');
}
function trsCalc(){
  if(!$('trs')) return; const ids = ['trsS', 'trsAB', 'trsArea', 'trsP'], a = uxV('trsA'), b = uxV('trsB'), C = uxV('trsC');
  if(!(a > 0 && b > 0 && C > 0 && C < 180)) return uxDash(ids);
  const cr = C * Math.PI / 180, c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(cr)), A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180 / Math.PI;
  setT('trsS', uxN(c, 4)); setT('trsAB', uxN(A, 2) + '° · ' + uxN(180 - A - C, 2) + '°'); setT('trsArea', uxN(0.5 * a * b * Math.sin(cr), 4)); setT('trsP', uxN(a + b + c, 4));
}
const U3_CALCS = {ppv: ppvCalc, dtg: dtgCalc, stq: stqCalc, prd: prdCalc, lgx: lgxCalc, hxk: hxkCalc, bfl: bflCalc, ccf: ccfCalc, cdb: cdbCalc, trs: trsCalc};
function u3All(){ Object.values(U3_CALCS).forEach(f => f()); }
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
function sipFV(P, i, months, step){
  let fv = 0, inv = 0;
  for(let m = 0; m < months; m++){
    const a = P * Math.pow(1 + step, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, months - m);
  }
  return [fv, inv];
}
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpDec(){ const lc = pageLangCode(); return lc === 'en' || lc === 'ar' || lc === 'hi' ? 0 : 2; }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function fdcCalc(){
  if(!$('fdcP')) return;
  const ids = ['fdcA', 'fdcI', 'fdcE', 'fdcQ'], msg = $('fdcMsg');
  const P = b4In('fdcP'), r = b4In('fdcR') / 100, Y = b4In('fdcY'), M = b4In('fdcM'), D = b4In('fdcD'), C = $('fdcC').value;
  const t = Y + M / 12 + D / 365;
  if(!(P > 0) || !(r >= 0) || r > 1 || !(Y >= 0) || !(M >= 0) || !(D >= 0) || Y > 50 || M > 11 || D > 365 || !(t > 0) || P > 1e12) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const K = {m: 12, q: 4, h: 2, y: 1}[C];
  let A, per = '—', eff;
  if(K){ const n = Math.floor(t * K + 1e-9); A = P * Math.pow(1 + r / K, n) * (1 + r * (t - n / K)); eff = Math.pow(1 + r / K, K) - 1; }
  else { A = P * (1 + r * t); eff = r; if(C === 'pq') per = dpF(P * r / 4, 2); if(C === 'pm') per = dpF(P * r / 12, 2); }
  const I = A - P;
  const q = dpDec(), rd = x => q ? Math.round(x * 100) / 100 : Math.round(x);
  setT('fdcA', dpF(C === 'pq' || C === 'pm' ? P : rd(A), q)); setT('fdcI', dpF(rd(I), q));
  setT('fdcE', new Intl.NumberFormat(dpLoc(), {style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2}).format(eff));
  setT('fdcQ', per);
}
function rdcCalc(){
  if(!$('rdcP')) return;
  const ids = ['rdcA', 'rdcI', 'rdcD'], msg = $('rdcMsg');
  const P = b4In('rdcP'), r = b4In('rdcR') / 100, Y = b4In('rdcY'), M = b4In('rdcM'), C = $('rdcC').value;
  const N = Math.round(Y * 12 + M);
  if(!(P > 0) || !(r >= 0) || r > 1 || !(Y >= 0) || !(M >= 0) || Y > 50 || M > 11 || !(N >= 1) || P > 1e10) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const step = {m: 1, q: 3, y: 12}[C] || 3;
  let bal = 0, acc = 0;
  for(let k = 1; k <= N; k++){ bal += P; acc += bal * r / 12; if(k % step === 0){ bal += acc; acc = 0; } }
  bal += acc;
  const q = dpDec(), rd = x => q ? Math.round(x * 100) / 100 : Math.round(x);
  setT('rdcA', dpF(rd(bal), q)); setT('rdcI', dpF(rd(bal - P * N), q)); setT('rdcD', dpF(P * N, q));
}
[['fdc', fdcCalc], ['rdc', rdcCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function emxCalc(){
  if(!$('emx')) return; const ids = ['emxP', 'emxI', 'emxT'], E = uxV('emxE'), R = uxV('emxR'), Y = uxV('emxY');
  if(!(E > 0 && E < 1e9 && R >= 0 && R <= 50 && Y >= 1 && Y <= 40)) return uxDash(ids);
  const n = Math.round(Y * 12), i = R / 1200, P = i ? E * (1 - Math.pow(1 + i, -n)) / i : E * n;
  setT('emxP', uxN(Math.round(P), 0)); setT('emxI', uxN(Math.round(E * n - P), 0)); setT('emxT', uxN(Math.round(E * n), 0));
}
function sglCalc(){
  if(!$('sgl')) return; const ids = ['sglP', 'sglI', 'sglG'], G = uxV('sglG0'), Y = uxV('sglY'), R = uxV('sglR');
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 50 && Math.round(Y) === Y && R >= 0 && R <= 50)) return uxDash(ids);
  const n = Y * 12, i = R / 1200, f1 = typeof sipFV === 'function' ? sipFV(1, i, n, 0)[0] : (i ? (Math.pow(1 + i, n) - 1) / i * (1 + i) : n), P = G / f1;
  setT('sglP', uxN(Math.ceil(P), 0)); setT('sglI', uxN(Math.round(Math.ceil(P) * n), 0)); setT('sglG', uxN(Math.round(G - Math.ceil(P) * n), 0));
}
function fdxCalc(){
  if(!$('fdx')) return; const ids = ['fdxA', 'fdxB', 'fdxC'], R = uxV('fdxR'), T = uxV('fdxT'), N = uxV('fdxN');
  if(!(R >= 0 && R <= 30 && T >= 0 && T < 100 && N >= 0 && N <= 50)) return uxDash(ids);
  const p = R * (1 - T / 100), real = ((1 + p / 100) / (1 + N / 100) - 1) * 100;
  setT('fdxA', u2F(p, 2) + '\u00a0%'); setT('fdxB', u2F(real, 2) + '\u00a0%'); setT('fdxC', uxN(Math.round(100000 * p / 100), 0));
}
function rdxCalc(){
  if(!$('rdx')) return; const ids = ['rdxP', 'rdxD', 'rdxI'], G = uxV('rdxG'), Y = uxV('rdxY'), R = uxV('rdxR') / 100;
  if(!(G > 0 && G < 1e12 && Y >= 1 && Y <= 10 && Math.round(Y) === Y && R >= 0 && R <= 0.3)) return uxDash(ids);
  const N = Y * 12; let bal = 0, acc = 0;
  for(let k = 1; k <= N; k++){ bal += 1; acc += bal * R / 12; if(k % 3 === 0){ bal += acc; acc = 0; } }
  bal += acc; const P = Math.ceil(G / bal);
  setT('rdxP', uxN(P, 0)); setT('rdxD', uxN(P * N, 0)); setT('rdxI', uxN(Math.round(P * bal - P * N), 0));
}
function gtcCalc(){
  if(!$('gtc')) return; const ids = ['gtcN', 'gtcO', 'gtcC'], S = uxV('gtcS'), U = uxV('gtcU'), R = uxV('gtcR');
  if(!(S >= 0 && U >= 0 && S + U > 0 && S < 1e13 && U < 1e13 && R >= 0 && R <= 100)) return uxDash(ids);
  const o = S * R / 100, c = U * R / 100;
  setT('gtcN', uxN(Math.round(o - c), 0)); setT('gtcO', uxN(Math.round(o), 0)); setT('gtcC', uxN(Math.round(c), 0));
}
function pfeCalc(){
  if(!$('pfe')) return; const ids = ['pfeV', 'pfeI', 'pfeD'], B = uxV('pfeB'), D = uxV('pfeD0'), R = uxV('pfeR') / 100, Y = +$('pfeY').value;
  if(!(B >= 0 && D >= 0 && D <= 150000 && B + D > 0 && R >= 0 && R <= 0.3 && Y > 0)) return uxDash(ids);
  const g = Math.pow(1 + R, Y), V = B * g + (R ? D * (g - 1) / R * (1 + R) : D * Y);
  setT('pfeV', uxN(Math.round(V), 0)); setT('pfeI', uxN(Math.round(V - B - D * Y), 0)); setT('pfeD', uxN(D * Y, 0));
}
function ssqCalc(){
  if(!$('ssq')) return; const ids = ['ssqL', 'ssqW', 'ssqM'], b = $('ssqB').value, o = $('ssqO').value;
  if(!b || !o) return uxDash(ids);
  const B = b.split('-').map(Number), O = o.split('-').map(Number), ad = (p, y) => Date.UTC(p[0] + y, p[1] - 1, p[2]);
  if(!(ad(O, 0) >= ad(B, 0) && ad(O, 0) < ad(B, 10))) return uxDash(ids);
  setT('ssqL', u15Fmt(ad(O, 15), false)); setT('ssqW', u15Fmt(ad(B, 18), false)); setT('ssqM', u15Fmt(ad(O, 21), false));
}
function hrxCalc(){
  if(!$('hrx')) return; const ids = ['hrxR', 'hrxE', 'hrxY'], S = uxV('hrxS'), H = uxV('hrxH'), m = $('hrxM').value === 'm';
  if(!(S > 0 && S < 1e9 && H > 0 && H < 1e9)) return uxDash(ids);
  const ex = Math.min(H, S * (m ? 0.5 : 0.4));
  setT('hrxR', uxN(Math.round(ex + 0.1 * S), 0)); setT('hrxE', uxN(Math.round(ex), 0)); setT('hrxY', uxN(Math.round(ex * 12), 0));
}
function nsxCalc(){
  if(!$('nsx')) return; const ids = ['nsxD', 'nsxA', 'nsxF'], A = uxV('nsxA0'), R = uxV('nsxR') / 100;
  if(!(A >= 100 && A < 1e11 && R > 0 && R <= 0.3)) return uxDash(ids);
  setT('nsxD', uxN(Math.round(A * (Math.pow(1 + R, 4) - 1)), 0)); setT('nsxA', uxN(Math.round(A * R), 0)); setT('nsxF', uxN(Math.round(A * Math.pow(1 + R, 4) * R), 0));
}
function pmxCalc(){
  if(!$('pmx')) return; const ids = ['pmxP', 'pmxK', 'pmxG'], C = uxV('pmxC'), M = uxV('pmxM');
  if(!(C > 0 && C < 1e12 && M >= 0 && M < 100)) return uxDash(ids);
  const P = C / (1 - M / 100);
  setT('pmxP', u2F(P, 2)); setT('pmxK', u2F(M / (1 - M / 100), 2) + '\u00a0%'); setT('pmxG', u2F(P - C, 2));
}
function skxCalc(){
  if(!$('skx')) return; const ids = ['skxP', 'skxL'], L = uxV('skxL0'), W = uxV('skxW'), D = uxV('skxD'), P = uxV('skxPc'), X = uxV('skxX');
  if(!(L > 0 && W > 0 && L < 1e4 && W < 1e4 && D >= 0 && P > 0 && X >= 0 && X <= 100)) return uxDash(ids);
  const len = 2 * (L + W) - D; if(!(len > 0)) return uxDash(ids);
  setT('skxL', u2F(len, 2)); setT('skxP', uxN(Math.ceil(len * 100 / P * (1 + X / 100) - 1e-9), 0));
}
function shlCalc(){
  if(!$('shl')) return; const ids = ['shlA', 'shlH', 'shlP'], p = [1, 2, 3, 4].map(k => [uxV('shlE' + k), uxV('shlN' + k)]);
  if(p.some(q => !isFinite(q[0]) || !isFinite(q[1]))) return uxDash(ids);
  let a = 0, per = 0;
  for(let k = 0; k < 4; k++){ const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % 4]; a += x1 * y2 - x2 * y1; per += Math.hypot(x2 - x1, y2 - y1); }
  a = Math.abs(a) / 2; if(!(a > 0)) return uxDash(ids);
  setT('shlA', u2F(a, 2)); setT('shlH', u2F(a / 10000, 4)); setT('shlP', u2F(per, 2));
}
const U18_CALCS = {emx: emxCalc, sgl: sglCalc, fdx: fdxCalc, rdx: rdxCalc, gtc: gtcCalc, pfe: pfeCalc, ssq: ssqCalc, hrx: hrxCalc, nsx: nsxCalc, pmx: pmxCalc, skx: skxCalc, shl: shlCalc};
function u18All(){ Object.values(U18_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(emx|sgl|fdx|rdx|gtc|pfe|ssq|hrx|nsx|pmx|skx|shl)[A-Z0-9]/.exec(e.target.id || ''); if(m) U18_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u18All);
document.addEventListener('DOMContentLoaded', u18All);
