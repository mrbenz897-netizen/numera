/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ckb|dtr|tzm|bdw|tdp|apc|hlx|hld|efm|fnp)[A-Z0-9]/.exec(e.target.id || ''); if(m) U6_CALCS[m[1]](); }));
const b16z = v => isFinite(v) ? v : 0;
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b18Hex = s => { let h = String(s || '').trim().replace(/^#/, ''); if(/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) : null; };
const b18Lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
function cgrCalc(){
  if(!$('cgr')) return;
  const ids = ['cgrRate', 'cgrTotal', 'cgrMult', 'cgrNext'], msg = $('cgrMsg');
  const a = fnV('cgrStart'), b = fnV('cgrEnd'), n = fnV('cgrYears');
  if(!fnOk(a, 1e-9, 1e15) || !fnOk(b, 1e-9, 1e15) || !fnOk(n, 0.01, 200)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const r = Math.pow(b / a, 1 / n) - 1;
  setT('cgrRate', fnM(r * 100, 2) + ' %'); setT('cgrTotal', fnM((b / a - 1) * 100, 2) + ' %'); setT('cgrMult', fnM(b / a, 2) + '×'); setT('cgrNext', fnM(b * (1 + r), 2));
}
function apyCalc(){
  if(!$('apy')) return;
  const ids = ['apyApy', 'apyInt', 'apyBal', 'apyPer'], msg = $('apyMsg');
  const r = fnV('apyRate') / 100, c = $('apyComp').value, P = fnV('apyDep'), d = fnV('apyDays');
  if(!fnOk(r, 0, 1) || !fnOk(P, 0.01, 1e12) || !fnOk(d, 1, 36500) || Math.floor(d) !== d) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const t = d / 365, g = c === 'c' ? Math.exp(r * t) : Math.pow(1 + r / +c, +c * t), I = Math.round(P * (g - 1) * 100) / 100;
  const apy = Math.pow(1 + I / P, 365 / d) - 1;   // Regulation DD, Appendix A general formula; interest rounded to cents first
  setT('apyApy', b4Fix(apy * 100, 2) + ' %'); setT('apyInt', fnM(I, 2)); setT('apyBal', fnM(P + I, 2));
  setT('apyPer', c === 'c' ? '—' : fnM(r / +c * 100, 4) + ' %');
}
function stkCalc(){
  if(!$('stk')) return;
  const ids = ['stkShares', 'stkCost', 'stkAvg', 'stkValue', 'stkPl', 'stkPlPct'], msg = $('stkMsg');
  let sh = 0, cost = 0, bad = false;
  [1, 2, 3, 4].forEach(i => {
    const s = b19Num('stkS' + i), p = b19Num('stkP' + i);
    if(isNaN(s) && isNaN(p)) return;
    if(!fnOk(s, 1e-9, 1e12) || !fnOk(p, 0, 1e9)) { bad = true; return; }
    sh += s; cost += s * p;
  });
  const fee = b16z(fnV('stkFee'));
  if(bad || sh <= 0 || !fnOk(fee, 0, 1e9)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  cost += fee;
  const avg = cost / sh, now = b19Num('stkNow');
  setT('stkShares', fnM(sh, 4)); setT('stkCost', fnM(cost, 2)); setT('stkAvg', fnM(avg, 4));
  if(fnOk(now, 0, 1e9)) { const v = sh * now; setT('stkValue', fnM(v, 2)); setT('stkPl', (v - cost > 0 ? '+' : '') + fnM(v - cost, 2)); setT('stkPlPct', (v - cost > 0 ? '+' : '') + fnM((v - cost) / cost * 100, 2) + ' %'); }
  else ['stkValue', 'stkPl', 'stkPlPct'].forEach(i => setT(i, '—'));
}
function stpCalc(){
  if(!$('stp')) return;
  const ids = ['stpKm', 'stpMi', 'stpPerKm', 'stpPerMi'], msg = $('stpMsg');
  const n = fnV('stpSteps'), s = fnV('stpStride'), u = $('stpSu').value;
  const m = u === 'in' ? s * 0.0254 : s / 100;
  if(!fnOk(n, 1, 1e8) || !fnOk(m, 0.2, 2.5)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const km = n * m / 1000;
  setT('stpKm', fnM(km, 2) + ' km'); setT('stpMi', fnM(km / 1.609344, 2) + ' mi');
  setT('stpPerKm', fnM(Math.round(1000 / m), 0)); setT('stpPerMi', fnM(Math.round(1609.344 / m), 0));
}
const b19Hsl = (r, g, b) => {   // CSS Color 4 sample algorithm
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
  if(d !== 0){ s = (l === 0 || l === 1) ? 0 : (mx - l) / Math.min(l, 1 - l);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
};
const b19Rgb = (h, s, l) => {   // CSS Color 4 hslToRgb
  s /= 100; l /= 100; h = ((h % 360) + 360) % 360;
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
};
const b19Parse = str => {
  const s = String(str || '').trim().toLowerCase();
  const h = b18Hex(s); if(h && /^#?[0-9a-f]{3}([0-9a-f]{3})?$/.test(s)) return h;
  let m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
  if(m){ const c = [+m[1], +m[2], +m[3]]; return c.every(v => v <= 255) ? c : null; }
  m = /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%\s*\)$/.exec(s);
  if(m && +m[2] <= 100 && +m[3] <= 100) return b19Rgb(+m[1], +m[2], +m[3]);
  return null;
};
function hxcCalc(){
  if(!$('hxc')) return;
  const ids = ['hxcHexO', 'hxcRgb', 'hxcHsl', 'hxcLum'], msg = $('hxcMsg');
  const c = b19Parse(b18Txt('hxcIn'));
  if(!c) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const hex = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(), [h, s, l] = b19Hsl(...c);
  setT('hxcHexO', hex); setT('hxcRgb', 'rgb(' + c.join(', ') + ')'); setT('hxcHsl', 'hsl(' + Math.round(h) % 360 + ', ' + Math.round(s) + '%, ' + Math.round(l) + '%)');
  setT('hxcLum', fnM(b18Lum(c), 4));
  const sw = $('hxcSwatch'); if(sw && sw.style) sw.style.background = hex;
}
const B19DS = {B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, PB: 1e15, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776, PiB: 1125899906842624, bit: 0.125};
const b19Sig = x => { if(x === 0) return '0'; const a = Math.abs(x); if(a >= 1e15 || a < 1e-6){ const p = x.toExponential(4).split('e'), sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return '\u2066' + fnM(+p[0], 4) + ' × 10' + sup + '\u2069'; } return fnM(x, Math.max(0, Math.min(10, 5 - Math.floor(Math.log10(a))))); };
function dscCalc(){
  if(!$('dsc')) return;
  const outs = {dscBit: 'bit', dscB: 'B', dscKB: 'kB', dscMB: 'MB', dscGB: 'GB', dscTB: 'TB', dscKiB: 'KiB', dscMiB: 'MiB', dscGiB: 'GiB', dscTiB: 'TiB'}, ids = Object.keys(outs), msg = $('dscMsg');
  const v = fnV('dscVal'), f = $('dscFrom').value;
  if(!fnOk(v, 0, 1e21) || !B19DS[f]) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const bytes = v * B19DS[f];
  ids.forEach(i => setT(i, b19Sig(bytes / B19DS[outs[i]]) + ' ' + outs[i]));
}
const b19Gcd = (a, b) => { while(b) [a, b] = [b, a % b]; return a; };
function asrCalc(){
  if(!$('asr')) return;
  const ids = ['asrRatio', 'asrDec', 'asrNewH', 'asrNewW'], msg = $('asrMsg');
  const w = fnV('asrW'), h = fnV('asrH');
  if(!fnOk(w, 1, 1e6) || !fnOk(h, 1, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  if(Number.isInteger(w) && Number.isInteger(h)) { const g = b19Gcd(w, h); setT('asrRatio', (w / g) + ':' + (h / g)); } else setT('asrRatio', '—');
  setT('asrDec', fnM(w / h, 3) + ':1');
  const nw = b19Num('asrNW'), nh = b19Num('asrNH');
  setT('asrNewH', fnOk(nw, 1e-6, 1e7) ? fnM(nw * h / w, 2) : '—');
  setT('asrNewW', fnOk(nh, 1e-6, 1e7) ? fnM(nh * w / h, 2) : '—');
}
function ppiCalc(){
  if(!$('ppi')) return;
  const ids = ['ppiPpi', 'ppiDiagPx', 'ppiDot', 'ppiSize', 'ppiCm'], msg = $('ppiMsg');
  const w = fnV('ppiW'), h = fnV('ppiH'), d = fnV('ppiD');
  if(!fnOk(w, 1, 1e5) || !fnOk(h, 1, 1e5) || !fnOk(d, 0.1, 1000)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const dp = Math.hypot(w, h), ppi = dp / d;
  setT('ppiPpi', fnM(ppi, 2)); setT('ppiDiagPx', fnM(dp, 2)); setT('ppiDot', fnM(25.4 / ppi, 4) + ' mm');
  setT('ppiSize', fnM(w / ppi, 2) + ' × ' + fnM(h / ppi, 2) + ' in'); setT('ppiCm', fnM(d * 2.54, 2) + ' cm');
}
function bftCalc(){
  if(!$('bft')) return;
  const ids = ['bftEach', 'bftTotal', 'bftCost', 'bftM3'], msg = $('bftMsg');
  const t = fnV('bftT'), w = fnV('bftW'), l = fnV('bftL'), q = fnV('bftQty'), soft = $('bftRule').value === 'y';
  if(!fnOk(t, 0.01, 100) || !fnOk(w, 0.01, 200) || !fnOk(l, 0.01, 200) || !fnOk(q, 1, 1e6) || Math.floor(q) !== q) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const each = (soft ? Math.max(1, t) : t) * w * l / 12, tot = each * q, pr = b19Num('bftPrice');
  setT('bftEach', fnM(each, 3)); setT('bftTotal', fnM(tot, 3)); setT('bftM3', fnM(tot * 144 * 1.6387064e-5, 4) + ' m³');
  setT('bftCost', fnOk(pr, 0, 1e6) ? fnM(tot * pr, 2) : '—');
}
[['cgr', cgrCalc], ['apy', apyCalc], ['stk', stkCalc], ['stp', stpCalc], ['hxc', hxcCalc], ['dsc', dscCalc], ['asr', asrCalc], ['ppi', ppiCalc], ['bft', bftCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
