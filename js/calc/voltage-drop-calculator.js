/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(bhx|ldv|seq|pvl|sfa|hix|rcc|vdr|mol|dil|mw|tire|rfi|mpo|dcs|dow)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B6[m[1]]();
}));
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
