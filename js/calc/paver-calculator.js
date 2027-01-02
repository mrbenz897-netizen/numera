/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function u7Comma(){ return ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()); }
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
function u9Int(id){ const v = uxV(id); return Number.isInteger(v) ? v : NaN; }
function wlxCalc(){
  if(!$('wlx')) return; const ids = ['wlxS', 'wlxSl', 'wlxPr', 'wlxR'], ft = $('wlxU').value === 'ft';
  const k = ft ? 30.48 : 100, ki = ft ? 2.54 : 1, L = uxV('wlxL') * k, W = uxV('wlxW') * k, rw = uxV('wlxRw') * ki, rl = uxV('wlxRl') * k;
  const rr = $('wlxP').value === '' ? 0 : uxV('wlxP') * ki;
  if(!(L > 0 && W > 0 && rw > 0 && rl > 0 && rr >= 0 && L < 1e6 && W < 1e6)) return uxDash(ids);
  let s = W + (ft ? 10.16 : 10); if(rr > 0) s = Math.ceil(s / rr - 1e-9) * rr;
  const n = Math.ceil(L / rw - 1e-9), pr = Math.floor(rl / s + 1e-9);
  setT('wlxS', uxN(n, 0)); setT('wlxSl', u2F(s / k, 2)); setT('wlxPr', uxN(pr, 0)); setT('wlxR', pr > 0 ? uxN(Math.ceil(n / pr), 0) : '—');
}
function cbxCalc(){
  if(!$('cbx')) return; const ids = ['cbxN', 'cbxH', 'cbxP'], T = uxV('cbxT'), F = $('cbxF').value === '' ? 0 : uxV('cbxF'), S = $('cbxS').value === '' ? 0 : uxV('cbxS'), K = uxV('cbxK');
  if(!(T >= 0 && F >= 0 && S >= 0 && F + S <= T && T < 1e5)) return uxDash(ids);
  setT('cbxN', uxN(T - F - S, 1)); setT('cbxH', uxN(T - F - S / 2, 1)); setT('cbxP', K > 0 ? u2P(T * 4 / K * 100, 0) : '—');
}
function cixCalc(){
  if(!$('cix')) return; const ids = ['cixS', 'cixI', 'cixZ'], z = {'90': 1.6448536269514722, '95': 1.959963984540054, '99': 2.5758293035489004}[$('cixC').value];
  const E = uxV('cixE') / 100, p = uxV('cixP') / 100, N = $('cixN').value === '' ? 0 : uxV('cixN');
  if(!(z && E > 0 && E < 1 && p > 0 && p < 1 && N >= 0)) return uxDash(ids);
  const n0 = z * z * p * (1 - p) / (E * E), n = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
  setT('cixS', uxN(Math.ceil(n - 1e-9), 0)); setT('cixI', uxN(Math.ceil(n0 - 1e-9), 0)); setT('cixZ', u2F(z, 3));
}
function shxCalc(){
  if(!$('shx')) return; const ids = ['shxWk', 'shxY', 'shxMo', 'shxE'], R = uxV('shxR'), H = uxV('shxH'), O = $('shxO').value === '' ? 0 : uxV('shxO'), M = uxV('shxM'), W = uxV('shxW');
  if(!(R >= 0 && H >= 0 && O >= 0 && M >= 1 && M <= 5 && W > 0 && W <= 53 && H + O <= 168 && H + O > 0)) return uxDash(ids);
  const wk = R * H + R * M * O;
  setT('shxWk', u2F(wk, 2)); setT('shxY', u2F(wk * W, 2)); setT('shxMo', u2F(wk * W / 12, 2)); setT('shxE', u2F(wk / (H + O), 2));
}
function bdxCalc(){
  if(!$('bdx')) return; const ids = ['bdxD', 'bdxE', 'bdxW', 'bdxH'], m = /^(\d{4})-(\d{2})/.exec($('bdxM').value || ''), hd = uxV('bdxHd');
  const we = {satsun: [6, 0], frisat: [5, 6], fri: [5], sun: [0]}[$('bdxWe').value];
  if(!m || !we || !(+m[2] >= 1 && +m[2] <= 12)) return uxDash(ids);
  const y = +m[1], mo = +m[2], d = new Date(Date.UTC(y, mo, 0)).getUTCDate(); let e = 0;
  for(let i = 1; i <= d; i++) if(we.includes(new Date(Date.UTC(y, mo - 1, i)).getUTCDay())) e++;
  setT('bdxD', uxN(d, 0)); setT('bdxE', uxN(e, 0)); setT('bdxW', uxN(d - e, 0)); setT('bdxH', hd >= 0 && hd <= 24 ? uxN((d - e) * hd, 2) : '—');
}
function u9Gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function ldxCalc(){
  if(!$('ldx')) return; const ids = ['ldxQ', 'ldxR', 'ldxMx', 'ldxD'], A = u9Int('ldxA'), B = u9Int('ldxB');
  if(!(A >= 0 && B >= 1 && A <= 1e12 && B <= 1e9)) return uxDash(ids);
  const q = Math.floor(A / B), r = A % B, g = u9Gcd(r, B), dec = u7Comma() ? ',' : '.';
  setT('ldxQ', uxN(q, 0)); setT('ldxR', uxN(r, 0));
  setT('ldxMx', '\u2066' + (r === 0 ? uxN(q, 0) : (q ? uxN(q, 0) + ' ' : '') + (r / g) + '/' + (B / g)) + '\u2069');
  let s = '', rem = r, seen = new Map(), rep = -1;
  while(rem && s.length < 60){ if(seen.has(rem)){ rep = seen.get(rem); break; } seen.set(rem, s.length); rem *= 10; s += Math.floor(rem / B); rem %= B; }
  const frac = rep >= 0 ? s.slice(0, rep) + '(' + s.slice(rep) + ')' : s + (rem ? '…' : '');
  const dv = uxN(q, 0) + (frac ? dec + frac : ''), de = $('ldxD'); de.dir = 'ltr'; de.style.whiteSpace = dv.length <= 18 ? 'nowrap' : 'normal'; de.style.wordBreak = 'break-all'; setT('ldxD', '\u2066' + dv + '\u2069');
}
function saxCalc(){
  if(!$('sax')) return; const ids = ['saxA2', 'saxV2', 'saxR1', 'saxR2'], A = uxV('saxA'), V = uxV('saxV'), k = uxV('saxK');
  if(!(A > 0 && V > 0 && k > 0 && k < 1e4)) return uxDash(ids);
  setT('saxA2', uxN(A * k * k, 4)); setT('saxV2', uxN(V * k * k * k, 4)); setT('saxR1', uxN(A / V, 4)); setT('saxR2', uxN(A / V / k, 4));
}
function wtxCalc(){
  if(!$('wtx')) return; const ids = ['wtxNow', 'wtxNeed', 'wtxT', 'wtxE'], V = uxV('wtxV'), F = uxV('wtxF'), P = $('wtxP').value === '' ? 0 : uxV('wtxP');
  if(!(V > 0 && F > 0 && P >= 0 && P <= 100 && V < 1e9)) return uxDash(ids);
  const now = V * P / 100, need = V - now;
  setT('wtxNow', uxN(now, 2)); setT('wtxNeed', uxN(need, 2)); setT('wtxT', u9HM(need / F)); setT('wtxE', u9HM(now / F));
}
function ctxCalc(){
  if(!$('ctx')) return; const ids = ['ctxY', 'ctxM', 'ctxS'], H = uxV('ctxH');
  if(!(H > 0 && H <= 136)) return uxDash(ids);
  const P = [[0, 0], [1, 1], [3, 4], [6, 10], [12, 15], [24, 24]]; let t = 24 + (H - 24) / 4 * 12;
  if(H <= 24) for(let i = 1; i < P.length; i++) if(H <= P[i][1]){ t = P[i - 1][0] + (H - P[i - 1][1]) / (P[i][1] - P[i - 1][1]) * (P[i][0] - P[i - 1][0]); break; }
  const r = Math.round(t), st = r < 12 ? 'k' : r < 84 ? 'y' : r <= 120 ? 'm' : 's', ds = ($('cagStage') && $('cagStage').dataset) || {};
  setT('ctxY', uxN(Math.floor(r / 12), 0)); setT('ctxM', uxN(r % 12, 0)); setT('ctxS', ds[st] || st);
}
function pvxCalc(){
  if(!$('pvx')) return; const ids = ['pvxP', 'pvxN', 'pvxI'], d = $('pvxU').value === 'ft' ? 12 : 100;
  const L = uxV('pvxL'), W = uxV('pvxW'), pl = uxV('pvxPl') / d, pw = uxV('pvxPw') / d;
  if(!(L > 0 && W > 0 && pl > 0 && pw > 0 && 2 * pw < Math.min(L, W) && L < 1e5 && W < 1e5)) return uxDash(ids);
  const P = 2 * (L + W);
  setT('pvxP', u2F(P, 2)); setT('pvxN', uxN(Math.ceil((P - 4 * pw) / pl - 1e-9), 0)); setT('pvxI', u2F((L - 2 * pw) * (W - 2 * pw), 2));
}
const U9_CALCS = {wlx: wlxCalc, cbx: cbxCalc, cix: cixCalc, shx: shxCalc, bdx: bdxCalc, ldx: ldxCalc, sax: saxCalc, wtx: wtxCalc, ctx: ctxCalc, pvx: pvxCalc};
function u9All(){ Object.values(U9_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(wlx|cbx|cix|shx|bdx|ldx|sax|wtx|ctx|pvx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U9_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u9All);
document.addEventListener('DOMContentLoaded', u9All);
