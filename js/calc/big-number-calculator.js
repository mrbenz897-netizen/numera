/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const BN_MAXD = 100000;
function bnParse(raw){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/[\s\u00a0\u202f\u2009'’_]/g, '').replace(/٬/g, ',').replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[×xX]10\^/g, 'e').replace(/\*10\^/g, 'e').replace(/E/g, 'e');
  if(!s || s.length > 60000) return null;
  let ex = 0; const ei = s.indexOf('e');
  if(ei >= 0){ const t = s.slice(ei + 1); if(!/^[+-]?\d{1,6}$/.test(t)) return null; ex = parseInt(t, 10); s = s.slice(0, ei); }
  const m0 = /^([+-]?)([\d.,]+)$/.exec(s); if(!m0) return null;
  let b = m0[2]; const nc = (b.match(/,/g) || []).length, nd = (b.match(/\./g) || []).length;
  const commaThou = ['en', 'zh', 'ar'].includes(typeof pageLangCode === 'function' ? pageLangCode() : 'en');
  let dec = '';
  if(nc && nd) dec = b.lastIndexOf(',') > b.lastIndexOf('.') ? ',' : '.';
  else if(nc) dec = nc === 1 && !commaThou ? ',' : (nc === 1 && !/,\d{3}$/.test(b) ? ',' : '');
  else if(nd) dec = nd === 1 ? '.' : '';
  const thou = dec === ',' ? '.' : dec === '.' ? ',' : (nc ? ',' : '.');
  b = b.split(thou).join(''); if(dec === ',') b = b.replace(',', '.');
  const m1 = /^(\d*)(?:\.(\d*))?$/.exec(b); if(!m1 || !(m1[1] + (m1[2] || '')).length) return null;
  const fr = m1[2] || '', digits = (m1[1] + fr).replace(/^0+/, '');
  if(digits.length > 50000) return null;
  const r = bnNorm(BigInt((m0[1] === '-' ? '-' : '') + (digits || '0')), ex - fr.length);
  return Math.abs(r.e) > 50000 ? null : r;
}
const bnIsInt = a => a.e >= 0;
const bnToInt = a => a.m * bnP10(a.e);
function bnAlign(a, b){ const e = Math.min(a.e, b.e); return [a.m * bnP10(a.e - e), b.m * bnP10(b.e - e), e]; }
function bnAdd(a, b, neg){ const [x, y, e] = bnAlign(a, b); return bnNorm(neg ? x - y : x + y, e); }
const bnMul = (a, b) => bnNorm(a.m * b.m, a.e + b.e);
function bnDiv(a, b, sig){
  const la = bnLen(a.m) + a.e, lb = bnLen(b.m) + b.e, s = sig + 2 - la + lb, k = a.e - b.e + s;
  const num = k >= 0 ? a.m * bnP10(k) : a.m, den = k >= 0 ? b.m : b.m * bnP10(-k);
  const q = num / den; return bnRound(q, -s, sig, num % den !== 0n);
}
function bnIsqrt(n){ if(n < 2n) return n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); for(;;){ const y = (x + n / x) >> 1n; if(y >= x) return x; x = y; } }
function bnSqrt(a, sig){
  const la = bnLen(a.m) + a.e; let s = sig + 2 - Math.ceil(la / 2); if(a.e + 2 * s < 0) s = Math.ceil(-a.e / 2);
  const N = a.m * bnP10(a.e + 2 * s), r = bnIsqrt(N); return bnRound(r, -s, sig, r * r !== N);
}
function bnFact(n){ const pr = (lo, hi) => hi - lo < 8 ? (() => { let p = 1n; for(let i = lo; i <= hi; i++) p *= BigInt(i); return p; })() : (() => { const mid = (lo + hi) >> 1; return pr(lo, mid) * pr(mid + 1, hi); })(); return n < 2 ? 1n : pr(2, n); }
function bnGcd(x, y){ x = x < 0n ? -x : x; y = y < 0n ? -y : y; while(y){ [x, y] = [y, x % y]; } return x; }
function bnStr(v, grp){ // plain decimal string, '−' sign
  const neg = v.m < 0n; let d = (neg ? -v.m : v.m).toString(), ip, fp = '';
  if(v.e >= 0) ip = d + '0'.repeat(v.e); else { if(d.length <= -v.e) d = '0'.repeat(-v.e - d.length + 1) + d; ip = d.slice(0, d.length + v.e); fp = d.slice(d.length + v.e); }
  if(grp) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return {s: (neg ? '−' : '') + ip + (fp ? '.' + fp : ''), ip: v.m === 0n ? 1 : (v.e >= 0 ? d.length + v.e : Math.max(d.length + v.e, 0) || 1), fp: fp.length};
}
const bnShowLen = v => bnLen(v.m) + Math.abs(v.e) + 2;
function bnRun(op, X, Y, sig){ // returns {v, exact} or error key
  const uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  if(!X || (!uni && !Y)) return 'x';
  if(op === 'add' || op === 'sub') return {v: bnAdd(X, Y, op === 'sub'), exact: true};
  if(op === 'mul' || op === 'sq'){ const B = op === 'sq' ? X : Y; if(bnLen(X.m) + bnLen(B.m) > BN_MAXD) return 'b'; return {v: bnMul(X, B), exact: true}; }
  if(op === 'div'){ if(Y.m === 0n) return 'z'; return bnDiv(X, Y, sig); }
  if(op === 'sqrt'){ if(X.m < 0n) return 'n'; return X.m === 0n ? {v: X, exact: true} : bnSqrt(X, sig); }
  if(op === 'fact'){ if(!bnIsInt(X) || X.m < 0n) return 'i'; const n = Number(bnToInt(X)); if(n > 20000) return 'b'; return {v: bnNorm(bnFact(n), 0), exact: true}; }
  if(op === 'pow'){
    if(!bnIsInt(Y)) return 'w'; const yb = bnToInt(Y), ay = yb < 0n ? -yb : yb;
    if(X.m === 0n){ if(yb < 0n) return 'z'; return {v: bnNorm(yb === 0n ? 1n : 0n, 0), exact: true}; }
    const am = X.m < 0n ? -X.m : X.m;
    if(am === 1n && ay > 1000000n && X.e === 0) return {v: bnNorm(X.m < 0n && ay % 2n ? -1n : 1n, 0), exact: true};
    const ams = am.toString(), lg = Math.max(ams.length - 15, 0) + Math.log10(Number(ams.slice(0, 15)));
    if(ay > 1000000n || Number(ay) * lg > BN_MAXD || Number(ay) * Math.abs(X.e) > BN_MAXD) return 'b';
    const P = bnNorm(X.m ** ay, X.e * Number(ay));
    return yb >= 0n ? {v: P, exact: true} : bnDiv({m: 1n, e: 0}, P, sig);
  }
  if(op === 'mod' || op === 'gcd' || op === 'lcm'){
    if(!bnIsInt(X) || !bnIsInt(Y)) return 'i'; const x = bnToInt(X), y = bnToInt(Y);
    if(op === 'mod'){ if(y === 0n) return 'z'; let r = x % y; if(r !== 0n && (r < 0n) !== (y < 0n)) r += y; return {v: bnNorm(r, 0), exact: true}; }
    const g = bnGcd(x, y); if(op === 'gcd') return {v: bnNorm(g, 0), exact: true};
    const l = g === 0n ? 0n : (x / g) * y; return {v: bnNorm(l < 0n ? -l : l, 0), exact: true};
  }
  return 'x';
}
function bnCalc(){
  const box = $('bn'); if(!box) return;
  const op = $('bnOp').value, uni = op === 'sqrt' || op === 'sq' || op === 'fact';
  b7Hide('bnY', uni);
  const ids = ['bnSci', 'bnIntD', 'bnFracD', 'bnExact'], msg = $('bnMsg'), out = $('bnOut');
  const fail = k => { if(out) out.textContent = '—'; b4Fail(ids, msg, k); };
  let sig = Number(String($('bnP').value).trim()); if(!Number.isInteger(sig) || sig < 1 || sig > 1000) return fail('p');
  const X = bnParse($('bnX').value), Y = uni ? null : bnParse($('bnY').value);
  let r; try { r = bnRun(op, X, Y, sig); } catch(e){ r = 'b'; }
  if(typeof r === 'string') return fail(r);
  if(bnShowLen(r.v) > BN_MAXD * 2) return fail('b');
  b4Ok(msg);
  const st = bnStr(r.v, $('bnGrp').value === 'y');
  if(out) out.textContent = st.s;
  setT('bnSci', bnSci(r.v)); setT('bnIntD', String(st.ip)); setT('bnFracD', String(st.fp));
  const ex = $('bnExact'); if(ex) setT('bnExact', r.exact ? ex.dataset.yes : (ex.dataset.no || '').replace('%n', sig));
}
document.addEventListener('input', e => { if(e.target && /^bn[A-Z]/.test(e.target.id || '')) bnCalc(); });
document.addEventListener('change', e => { if(e.target && /^bn[A-Z]/.test(e.target.id || '')) bnCalc(); });
document.addEventListener('numera:languagechange', bnCalc);
document.addEventListener('DOMContentLoaded', bnCalc);
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
