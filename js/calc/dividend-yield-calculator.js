/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u7Iso(t){ return '\u2066' + t + '\u2069'; }
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
function u7AgeYM(a){ const m = Math.round(a * 12); return u6YM(Math.floor(m / 12), m % 12) || u6YM(0, 0) || '0'; }
function dgpCalc(){
  if(!$('dgp')) return; const ids = ['dgpE', 'dgpV', 'dgpR'], H = uxV('dgpH'); u2Msg('dgp');
  if(!(H > 0 && H <= 130)) return uxDash(ids);
  const e = Math.exp((H - 31) / 16), v = H <= 15 ? H / 15 : H <= 24 ? 1 + (H - 15) / 9 : 2 + (H - 24) / 5;
  if(v > 20 || e > 20) u2Msg('dgp', tr('dgpBig'));
  setT('dgpE', e > 20 ? '—' : u7AgeYM(e)); setT('dgpV', v > 20 ? '—' : u7AgeYM(v)); setT('dgpR', e > 20 ? '—' : uxN(16 / e, 1));
}
function u7C(n, k){ if(k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for(let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
function lodCalc(){
  if(!$('lod')) return; const ids = ['lodO', 'lodP', 'lodA'], N = uxV('lodN'), K = uxV('lodK'), M = uxV('lodM');
  if(!([N, K, M].every(Number.isInteger) && N >= 1 && N <= 1000 && K >= 1 && K <= N && M >= 0 && M <= K)) return uxDash(ids);
  const T = u7C(N, K), p = u7C(K, M) * u7C(N - K, K - M) / T; let a = 0; for(let j = M; j <= K; j++) a += u7C(K, j) * u7C(N - K, K - j) / T;
  const f = q => q <= 0 ? '—' : tr('lodIn').replace('{x}', u7Iso(uxN(1 / q, 1 / q < 1000 ? 2 : 0)));
  setT('lodO', f(p)); setT('lodP', p > 0 ? u2P(Number((p * 100).toPrecision(4)), 12) : '—'); setT('lodA', f(a));
}
function cybCalc(){
  if(!$('cyb')) return; const ids = ['cybW', 'cybMt', 'cybB', 'cybTr'], V = uxV('cybV'), D = +$('cybM').value, Bs = uxV('cybBs'), T = uxV('cybT');
  if(!(V > 0 && D > 0 && Bs > 0 && T > 0)) return uxDash(ids);
  const lb = V * D; setT('cybW', uxN(lb / 2000, 2)); setT('cybMt', uxN(lb * 0.45359237 / 1000, 2)); setT('cybB', uxN(Math.ceil(V * 27 / Bs - 1e-9), 0)); setT('cybTr', uxN(Math.ceil(V / T - 1e-9), 0));
}
function gdlCalc(){
  if(!$('gdl')) return; const ids = ['gdlA', 'gdlO', 'gdlC', 'gdlR'], g = dsParse($('gdlG').value, u7Comma()), K = uxV('gdlK'), low = $('gdlD').value === 'low';
  if(!g || !(Number.isInteger(K) && K >= 0 && g.length - K >= 1)) return uxDash(ids);
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length, s = g.map((x, i) => [x, i]).sort((a, b) => low ? b[0] - a[0] : a[0] - b[0]), drop = s.slice(0, K), keep = s.slice(K).map(x => x[0]);
  const o = avg(g), n = avg(keep), c = n - o;
  setT('gdlA', uxN(n, 2)); setT('gdlO', uxN(o, 2)); setT('gdlC', (c > 0.0000001 ? '+' : '') + uxN(c, 2)); setT('gdlR', drop.length ? drop.map(x => uxN(x[0], 2)).join(' · ') : '—');
}
function dvgCalc(){
  if(!$('dvg')) return; const ids = ['dvgC', 'dvgA', 'dvg10', 'dvgD'], I = uxV('dvgI'), Y = uxV('dvgY'), Tv = uxV('dvgT'), Gv = uxV('dvgG'), T = isFinite(Tv) ? Tv : 0, G = isFinite(Gv) ? Gv : 0;
  if(!(I > 0 && Y > 0 && Y <= 100 && T >= 0 && T < 100 && G > -100 && G <= 100)) return uxDash(ids);
  const gross = I * 12 / (1 - T / 100);
  setT('dvgC', u2F(gross / (Y / 100), 2)); setT('dvgA', u2F(gross, 2)); setT('dvg10', u2F(I * Math.pow(1 + G / 100, 10), 2)); setT('dvgD', G > 0 ? uxN(Math.log(2) / Math.log(1 + G / 100), 1) : '—');
}
function bskCalc(){
  if(!$('bsk')) return; const ids = ['bskM', 'bskW', 'bskY', 'bskP'], v = ['bskA', 'bskB', 'bskC', 'bskD', 'bskE'].map(uxV), I = uxV('bskI');
  if(v.some(x => x < 0) || v.every(x => !isFinite(x))) return uxDash(ids);
  const t = v.reduce((s, x) => s + (isFinite(x) ? x : 0), 0); if(!(t > 0)) return uxDash(ids);
  setT('bskM', u2F(t / 12, 2)); setT('bskW', u2F(t / 52, 2)); setT('bskY', u2F(t, 2)); setT('bskP', I > 0 ? u2P(t / 12 / I * 100, 2) : '—');
}
function dwyCalc(){
  if(!$('dwy')) return; const ids = ['dwyN', 'dwyL', 'dwyC'], m = /^\d{4}-(\d{2})-(\d{2})$/.exec($('dwyD').value || ''), W = +$('dwyW').value, Y0 = uxV('dwyY');
  if(!m || !(Number.isInteger(Y0) && Y0 >= 1 && Y0 <= 9000)) return uxDash(ids);
  const mo = +m[1] - 1, d = +m[2], hits = [];
  if(new Date(Date.UTC(2000, mo, d)).getUTCDate() !== d) return uxDash(ids);
  let c = 0; for(let y = Y0; y < Y0 + 400; y++){ const t = new Date(Date.UTC(2000, mo, d)); t.setUTCFullYear(y); if(t.getUTCDate() !== d || t.getUTCMonth() !== mo) continue; if(t.getUTCDay() === W){ hits.push(t); if(y < Y0 + 100) c++; } }
  if(!hits.length) return uxDash(ids);
  setT('dwyN', new Intl.DateTimeFormat(nwLoc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn'}).format(hits[0]));
  setT('dwyL', hits.slice(0, 5).map(t => t.getUTCFullYear()).join(' · ')); setT('dwyC', uxN(c, 0));
}
function phxConv(){
  const s = $('phxU'), u = s.value, p = s.dataset.u || u; s.dataset.u = u; if(p === u) return;
  const us = u === 'us', v = (id, x, d) => { const e = $(id), n = uxV(id); if(isFinite(n)) e.value = String(Number((n * x).toFixed(d))); };
  v('phxV', us ? 1 / 3.785411784 : 3.785411784, 0); v('phxT', us ? 1.8 : 1 / 1.8, 1);
}
function phxCalc(){
  if(!$('phx')) return; phxConv(); const ids = ['phxCst', 'phxH', 'phxE', 'phxHr'], us = $('phxU').value === 'us', V = uxV('phxV'), T = uxV('phxT'), C = uxV('phxC'), K = uxV('phxK'), P = uxV('phxP');
  if(!(V > 0 && T > 0 && C > 0 && C <= 10 && P >= 0)) return uxDash(ids);
  const kg = us ? V * 3.785411784 : V, dT = us ? T / 1.8 : T, q = kg * 4.186 * dT / 3600, e = q / C, ku = pageLangCode() === 'ru' ? ' кВт·ч' : pageLangCode() === 'zh' ? ' 千瓦时' : ' kWh';
  const hu = {en: ' h', ar: ' ساعة', de: ' h', fr: ' h', es: ' h', pt: ' h', ru: ' ч', zh: ' 小时'}[pageLangCode()] || ' h';
  setT('phxH', uxN(q, 1) + ku); setT('phxE', uxN(e, 1) + ku); setT('phxCst', isFinite(P) ? u2F(e * P, 2) : '—'); setT('phxHr', K > 0 ? uxN(q / K, 1) + hu : '—');
}
function bszCalc(){
  if(!$('bsz')) return; const ids = ['bszO', 'bszP', 'bszX', 'bszW', 'bszD'], n0 = uxV('bszN'), mul = {B: 1, KiB: 1024, MiB: 1048576}[$('bszU').value] || 1, n = Math.round(n0 * mul);
  if(!(n0 > 0 && n >= 1 && n <= 1e15)) return uxDash(ids);
  const o = 4 * Math.ceil(n / 3), pad = [0, 2, 1][n % 3];
  setT('bszO', uxN(o, 0)); setT('bszP', pad ? u7Iso('='.repeat(pad) + ' (' + pad + ')') : '0'); setT('bszX', u2P((o - n) / n * 100, 2, true));
  setT('bszW', uxN(o + 2 * (Math.ceil(o / 76) - 1), 0)); setT('bszD', uxN(o + 22, 0));
}
function u7Num(x){ return uxN(Number(x.toPrecision(12)), 6); }
function sqdCalc(){
  if(!$('sqd')) return; const ids = ['sqdT', 'sqdN', 'sqdF', 'sqd10'], a = dsParse($('sqdL').value, u7Comma());
  if(!a || a.length < 3 || a.length > 1000) return uxDash(ids);
  const n = a.length, eq = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)), nx = [], sg = x => x < 0 ? ' − ' : ' + ';
  const d = a.map((x, i) => i ? x - a[i - 1] : 0).slice(1); let typ = '', f, F = '';
  if(d.every(x => eq(x, d[0]))){ const D = d[0], c = a[0] - D; typ = tr('sqdA').replace('{x}', u7Iso(u7Num(D))); f = k => a[0] + (k - 1) * D;
    F = 'aₙ = ' + (eq(D, 0) ? u7Num(a[0]) : (eq(D, 1) ? '' : eq(D, -1) ? '−' : u7Num(D)) + 'n' + (eq(c, 0) ? '' : sg(c) + u7Num(Math.abs(c)))); }
  else if(a.every(x => x !== 0) && a.slice(1).every((x, i) => eq(x / a[i], a[1] / a[0]))){ const r = a[1] / a[0]; typ = tr('sqdG').replace('{x}', u7Iso(u7Num(r))); f = k => a[0] * Math.pow(r, k - 1);
    F = 'aₙ = ' + (eq(a[0], 1) ? '' : eq(a[0], -1) ? '−' : u7Num(a[0]) + ' × ') + (r < 0 ? '(' + u7Num(r) + ')' : u7Num(r)) + 'ⁿ⁻¹'; }
  else if(n >= 4){ const s = d.slice(1).map((x, i) => x - d[i]); if(s.every(x => eq(x, s[0]))){ const A = s[0] / 2, B = d[0] - 3 * A, C = a[0] - A - B; typ = tr('sqdQ').replace('{x}', u7Iso(u7Num(s[0]))); f = k => A * k * k + B * k + C;
      const t = [[A, 'n²'], [B, 'n'], [C, '']].filter(x => !eq(x[0], 0)); F = 'aₙ = ' + t.map((x, i) => { const v = Math.abs(x[0]), num = (eq(v, 1) && x[1]) ? '' : u7Num(v); return (i ? sg(x[0]) : x[0] < 0 ? '−' : '') + num + x[1]; }).join('') || 'aₙ = 0'; } }
  if(!f){ setT('sqdT', tr('sqdNo')); setT('sqdN', '—'); setT('sqdF', '—'); setT('sqd10', '—'); return; }
  for(let k = n + 1; k <= n + 3; k++) nx.push(u7Num(f(k)));
  setT('sqdT', typ); setT('sqdN', nx.join(' · ')); setT('sqdF', F.replace(/\+ −/g, '− ')); setT('sqd10', u7Num(f(10)));
}
const U7_CALCS = {dgp: dgpCalc, lod: lodCalc, cyb: cybCalc, gdl: gdlCalc, dvg: dvgCalc, bsk: bskCalc, dwy: dwyCalc, phx: phxCalc, bsz: bszCalc, sqd: sqdCalc};
function u7All(){ Object.values(U7_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dgp|lod|cyb|gdl|dvg|bsk|dwy|phx|bsz|sqd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U7_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u7All);
document.addEventListener('DOMContentLoaded', u7All);
function dsParse(raw, commaDec){
  let s = String(raw == null ? '' : raw).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/٫/g, commaDec ? ',' : '.').replace(/[−–]/g, '-').trim();
  if(!s) return [];
  let tok = commaDec ? s.split(/[\s;،]+/) : s.split(/[\s,;،]+/);
  if(commaDec) tok = tok.flatMap(t => (t.match(/,/g) || []).length > 1 ? t.split(',') : [t]);
  const out = [];
  for(let t of tok){ if(!t) continue; if(commaDec) t = t.replace(',', '.'); if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null; const v = Number(t); if(!isFinite(v)) return null; out.push(v); }
  return out;
}
const b18Txt = id => { const e = $(id); return e ? String(e.value || '').trim() : ''; };
const b19Num = id => { const s = b18Txt(id); return s === '' ? NaN : fnV(id); };
const b20Z = id => { const v = b19Num(id); return isNaN(v) ? 0 : v; };
const b22M = x => !isFinite(x) ? '—' : b4Fix(x, 2).replace(/[\u200e\u200f]/g, '').replace(/^[-\u2212]/, '−');
const b23C = x => Math.ceil(Math.round(x * 1e6) / 1e6);
const b23F = x => Math.floor(Math.round(x * 1e6) / 1e6);
const b23I = x => nwNum(x, 0);
function plvCalc(){
  if(!$('plv')) return;
  const ids = ['plvArea', 'plvAvg', 'plvVol', 'plvGal', 'plvLit', 'plvFill'], msg = $('plvMsg');
  const sh = $('plvShape').value, m = $('plvSys').value === 'm';
  const L = fnV('plvL'), W = sh === 'round' ? 1 : fnV('plvW'), d1 = fnV('plvD1'), d2 = fnV('plvD2'), fl = b20Z('plvFlow');
  if(!fnOk(L, 1e-9, 1e5) || !fnOk(W, 1e-9, 1e5) || !fnOk(d1, 1e-9, 1e3) || !fnOk(d2, 1e-9, 1e3) || !fnOk(fl, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = sh === 'round' ? Math.PI * L * L / 4 : sh === 'oval' ? Math.PI * L * W / 4 : L * W;
  const avg = (d1 + d2) / 2, vol = area * avg;
  const lit = m ? vol * 1000 : vol * 28.316846592, gal = lit / 3.785411784, u = m ? 'm' : 'ft';
  setT('plvArea', b22M(area) + ' ' + u + '²'); setT('plvAvg', b22M(avg) + ' ' + u); setT('plvVol', b22M(vol) + ' ' + u + '³');
  setT('plvGal', b22M(gal) + ' gal'); setT('plvLit', b22M(lit) + ' L');
  setT('plvFill', fl > 0 ? b22M((m ? lit : gal) / fl / 60) + ' h' : '—');
}
function pvrCalc(){
  if(!$('pvr')) return;
  const ids = ['pvrArea', 'pvrPer', 'pvrNeed', 'pvrBuy', 'pvrBaseV', 'pvrSandV', 'pvrCost'], msg = $('pvrMsg');
  const m = $('pvrSys').value === 'm';
  const L = fnV('pvrL'), W = fnV('pvrW'), pl = fnV('pvrPL'), pw = fnV('pvrPW'), w = b20Z('pvrWaste'), bs = b20Z('pvrBase'), sd = b20Z('pvrSand'), pr = b20Z('pvrPrice');
  if(!fnOk(L, 1e-9, 1e5) || !fnOk(W, 1e-9, 1e5) || !fnOk(pl, 1e-9, 1e4) || !fnOk(pw, 1e-9, 1e4) || !fnOk(w, 0, 50) || !fnOk(bs, 0, 1e3) || !fnOk(sd, 0, 1e3) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = L * W, face = m ? pl * pw / 10000 : pl * pw / 144, need = b23C(area / face), buy = b23C(area / face * (1 + w / 100));
  const vol = d => { if(!(d > 0)) return '—'; const v = m ? area * d / 100 : area * d / 12; return m ? b22M(v) + ' m³' : b22M(v) + ' ft³ · ' + b22M(v / 27) + ' yd³'; };
  setT('pvrArea', b22M(area) + (m ? ' m²' : ' ft²')); setT('pvrPer', b22M(1 / face)); setT('pvrNeed', b23I(need)); setT('pvrBuy', b23I(buy));
  setT('pvrBaseV', vol(bs)); setT('pvrSandV', vol(sd)); setT('pvrCost', pr > 0 ? b22M(buy * pr) : '—');
}
function wlpCalc(){
  if(!$('wlp')) return;
  const ids = ['wlpArea', 'wlpStrips', 'wlpDrops', 'wlpRolls', 'wlpRollsA', 'wlpCost'], msg = $('wlpMsg');
  const m = $('wlpSys').value === 'm', k = m ? 100 : 12;
  const L = fnV('wlpL'), W = fnV('wlpW'), H = fnV('wlpH'), op = b20Z('wlpOpen'), rw = fnV('wlpRw'), rl = fnV('wlpRl'), rep = b20Z('wlpRep'), pr = b20Z('wlpPrice');
  if(!fnOk(L, 1e-9, 1e4) || !fnOk(W, 1e-9, 1e4) || !fnOk(H, 1e-9, 1e3) || !fnOk(op, 0, 1e7) || !fnOk(rw, 1e-9, 1e4) || !fnOk(rl, 1e-9, 1e4) || !fnOk(rep, 0, 1e4) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  const per = 2 * (L + W), net = per * H - op, width = (per - op / H) * k;
  if(!(net > 0)) return b4Fail(ids, msg, 'v');
  const drops = b23F(rl * k / (H * k + rep));
  if(drops < 1) return b4Fail(ids, msg, 'r');
  b4Ok(msg);
  const strips = b23C(width / rw), rolls = Math.ceil(strips / drops), rollsA = b23C(net / (rw / k * rl));
  setT('wlpArea', b22M(net) + (m ? ' m²' : ' ft²')); setT('wlpStrips', b23I(strips)); setT('wlpDrops', b23I(drops));
  setT('wlpRolls', b23I(rolls)); setT('wlpRollsA', b23I(rollsA)); setT('wlpCost', pr > 0 ? b22M(rolls * pr) : '—');
}
function dvyCalc(){
  if(!$('dvy')) return;
  const ids = ['dvyAnnual', 'dvyYield', 'dvyIncome', 'dvyMonthly', 'dvyYoc'], msg = $('dvyMsg');
  const p = fnV('dvyPrice'), d = fnV('dvyDiv'), f = +$('dvyFreq').value, sh = b20Z('dvyShares'), c = b20Z('dvyCost');
  if(!fnOk(p, 1e-9, 1e9) || !fnOk(d, 0, 1e9) || ![1, 2, 4, 12].includes(f) || !fnOk(sh, 0, 1e12) || !fnOk(c, 0, 1e9)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const a = d * f, inc = a * sh;
  setT('dvyAnnual', b22M(a)); setT('dvyYield', b22M(a / p * 100) + ' %');
  setT('dvyIncome', sh > 0 ? b22M(inc) : '—'); setT('dvyMonthly', sh > 0 ? b22M(inc / 12) : '—'); setT('dvyYoc', c > 0 ? b22M(a / c * 100) + ' %' : '—');
}
[['plv', plvCalc], ['pvr', pvrCalc], ['wlp', wlpCalc], ['dvy', dvyCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
