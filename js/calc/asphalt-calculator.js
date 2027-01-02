/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function hmaTons(yd2, inch, rate){ return yd2 * inch * rate / 2000; }
function hmaCalc(){
  if(!$('hmaL')) return;
  const ids = ['hmaA', 'hmaV', 'hmaN', 'hmaTon', 'hmaTm', 'hmaCov', 'hmaScr', 'hmaCost'], msg = $('hmaMsg');
  const ft = $('hmaU').value !== 'm', L = b4In('hmaL'), W = b4In('hmaW'), T = b4In('hmaT'), w = b4In('hmaWs'), pr = b4In('hmaPr');
  if(!(L > 0) || !(W > 0) || !(T > 0) || !(pr >= 0)) return b4Fail(ids, msg, 'x');
  if(!(w >= 0 && w <= 50)) return b4Fail(ids, msg, 'w');
  const sel = $('hmaR').value, rate = sel === 'c' ? b4In('hmaC') : +sel;
  if(!(rate >= 50 && rate <= 200)) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const ft2 = ft ? L * W : L * W / 0.09290304, yd2 = ft2 / 9, inch = ft ? T : T / 2.54;
  const net = hmaTons(yd2, inch, rate), tons = net * (1 + w / 100), tm = tons * 0.90718474, yd3 = yd2 * inch / 36;
  const scr = T * (sel === '88' ? 1.15 : 1.25);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : nwLoc(), F = (x, d) => new Intl.NumberFormat(loc, {minimumFractionDigits: d, maximumFractionDigits: d}).format(x);
  if(ft){
    setT('hmaA', F(ft2, 0) + '\u00a0ft² (' + F(yd2, 2) + '\u00a0yd²)'); setT('hmaV', F(yd3, 2) + '\u00a0yd³');
    setT('hmaCov', F(2000 / (rate * inch), 2) + '\u00a0yd² / ton'); setT('hmaScr', F(scr, 2) + '\u00a0in');
  } else {
    setT('hmaA', F(L * W, 2) + '\u00a0m²'); setT('hmaV', F(yd3 * 0.764554857984, 2) + '\u00a0m³');
    setT('hmaCov', F(2204.62262185 / (rate * inch) * 0.83612736, 2) + '\u00a0m² / t'); setT('hmaScr', F(scr, 1) + '\u00a0cm');
  }
  setT('hmaN', F(net, 2) + ' US tons'); setT('hmaTon', F(tons, 2) + ' US tons'); setT('hmaTm', F(tm, 2) + '\u00a0t');
  setT('hmaCost', pr > 0 ? F((ft ? tons : tm) * pr, 2) : '—');
}
[['hma', hmaCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z0-9]');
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
