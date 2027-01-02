/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
const U4_UNITS = {kwh: {ru: 'кВт·ч'}, gb: {fr: 'Go', ru: 'ГБ'}, mb: {fr: 'Mo', ru: 'МБ'}};
function u4U(k){ const m = U4_UNITS[k] || {}; return m[pageLangCode()] || {kwh: 'kWh', gb: 'GB', mb: 'MB'}[k]; }
function u4Big(x){ const a = Math.abs(x); if(a !== 0 && (a >= 1e15 || a < 1e-6)){ const p = x.toExponential(6).replace(/\.?0+e/, 'e').split('e'), d = (p[0].split('.')[1] || '').length, sup = String(+p[1]).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); return '\u2066' + uxN(+p[0], d) + ' × 10' + sup + '\u2069'; } return uxN(x, 6); }
function u4Sep(){ return uxN(1.5, 1).indexOf(',') >= 0 ? (pageLangCode() === 'fr' ? '\u202f; ' : '; ') : ', '; }
function enbCalc(){
  if(!$('enb')) return; const ids = ['enbM', 'enbK', 'enbDay', 'enbY'], W = uxV('enbW'), H = uxV('enbH'), P = uxV('enbP');
  if(!(W > 0 && H > 0 && H <= 24 && P >= 0)) return uxDash(ids);
  const k = W * H / 1000, c = k * P;
  setT('enbK', uxN(k, 3) + ' ' + u4U('kwh')); setT('enbDay', u2F(c, 2)); setT('enbM', u2F(c * 30, 2)); setT('enbY', u2F(c * 365, 2));
}
function pydCalc(){
  if(!$('pyd')) return; const ids = ['pydD', 'pydM', 'pydDel', 'pydAng'], v = ['pydX1', 'pydY1', 'pydX2', 'pydY2'].map(uxV);
  if(v.some(x => !isFinite(x))) return uxDash(ids);
  const dx = v[2] - v[0], dy = v[3] - v[1], s = u4Sep();
  setT('pydD', uxN(Math.hypot(dx, dy), 6)); setT('pydM', '(' + uxN((v[0] + v[2]) / 2, 6) + s + uxN((v[1] + v[3]) / 2, 6) + ')');
  setT('pydDel', 'Δx = ' + uxN(dx, 6) + ' · Δy = ' + uxN(dy, 6)); setT('pydAng', (dx || dy) ? uxN(Math.atan2(dy, dx) * 180 / Math.PI, 2) + '°' : '—');
}
function ciaCalc(){
  if(!$('cia')) return; const ids = ['ciaL', 'ciaS', 'ciaC', 'ciaSeg'], r = uxV('ciaR'), A = uxV('ciaA');
  if(!(r > 0 && A > 0 && A <= 360)) return uxDash(ids);
  const t = A * Math.PI / 180, S = 0.5 * r * r * t;
  setT('ciaL', uxN(r * t, 4)); setT('ciaS', uxN(S, 4)); setT('ciaC', uxN(2 * r * Math.sin(t / 2), 4)); setT('ciaSeg', uxN(S - 0.5 * r * r * Math.sin(t), 4));
}
function wgsCalc(){
  if(!$('wgs')) return; const ids = ['wgsMo', 'wgsWk', 'wgsTwo', 'wgsPct'], T = uxV('wgsT'), S = isFinite(uxV('wgsS')) ? uxV('wgsS') : 0, M = uxV('wgsM');
  if(!(T > 0 && S >= 0 && M >= 1)) return uxDash(ids);
  const mo = Math.max(0, T - S) / M;
  setT('wgsMo', u2F(mo, 2)); setT('wgsWk', u2F(mo * 12 / 52, 2)); setT('wgsTwo', u2F(mo / 2, 2)); setT('wgsPct', u2P(Math.min(100, S / T * 100), 1));
}
function ipdCalc(){
  if(!$('ipd')) return; const ids = ['ipdC', 'ipdM', 'ipdU', 'ipdN'], H = uxV('ipdH'), P = uxV('ipdP');
  if(!(H >= 1 && H <= 2147483646 && Number.isInteger(H))) return uxDash(ids);
  const bits = Math.ceil(Math.log2(H + 2) - 1e-12), p = 32 - bits, m = [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, p - i * 8)); return 256 - Math.pow(2, 8 - b); });
  setT('ipdC', '/' + p); setT('ipdM', m.join('.')); setT('ipdU', uxN(Math.pow(2, bits) - 2, 0));
  setT('ipdN', (Number.isInteger(P) && P >= 0 && P <= 30) ? uxN(p >= P ? Math.pow(2, p - P) : 0, 0) : '—');
}
function dcpCalc(){
  if(!$('dcp')) return; const ids = ['dcpP', 'dcpO', 'dcpE', 'dcpZ'], N = uxV('dcpN'), S = uxV('dcpS'), K = uxV('dcpK');
  if(!(Number.isInteger(N) && N >= 1 && N <= 1000 && Number.isInteger(S) && S >= 2 && S <= 1000 && Number.isInteger(K) && K >= 0 && K <= N)) return uxDash(ids);
  const p = 1 / S, lr = Math.log(p / (1 - p)); let lp = N * Math.log(1 - p), P = 0;
  for(let i = 0; i <= N; i++){ if(i >= K) P += Math.exp(lp); lp += Math.log((N - i) / (i + 1)) + lr; }
  P = Math.min(1, P); const Z = Math.pow(1 - p, N), d = x => x > 0 && x < 0.01 ? 6 : 2;
  setT('dcpP', u2P(P * 100, d(P * 100))); setT('dcpO', P > 0 ? uxN(1 / P, 2) : '—'); setT('dcpE', uxN(N / S, 2)); setT('dcpZ', u2P(Z * 100, d(Z * 100)));
}
function exhCalc(){
  if(!$('exh')) return; const ids = ['exhX', 'exhLo', 'exhHi', 'exhL'], b = uxV('exhB'), y = uxV('exhY');
  if(!(b > 0 && b !== 1 && y > 0)) return uxDash(ids);
  let x = Math.log(y) / Math.log(b); if(Math.abs(x - Math.round(x)) < 1e-9) x = Math.round(x);
  const lo = Math.floor(x), hi = Number.isInteger(x) ? x + 1 : Math.ceil(x), bs = uxN(b, 6), pw = n => bs + '^' + uxN(n, 0).replace('−', '-').replace('-', '−') + ' = ' + u4Big(Math.pow(b, n));
  setT('exhX', uxN(x, 6)); setT('exhLo', pw(lo)); setT('exhHi', pw(hi)); setT('exhL', uxN(Math.log10(y), 6));
}
function fdpCalc(){
  if(!$('fdp')) return; const ids = ['fdpM', 'fdpK', 'fdpF', 'fdpS'], A = uxV('fdpA'), P = uxV('fdpP'), u = {fed: 4200, kir: 175, m2: 1}[$('fdpU').value];
  if(!(A > 0 && P > 0 && u)) return uxDash(ids);
  const pm = P / (A * u);
  setT('fdpM', u2F(pm, 2)); setT('fdpK', u2F(pm * 175, 2)); setT('fdpF', u2F(pm * 4200, 2)); setT('fdpS', u2F(pm * 175 / 24, 2));
}
function rpsCalc(){
  if(!$('rps')) return; const ids = ['rpsR', 'rpsT', 'rpsF', 'rpsX'], A = uxV('rpsA'), V = uxV('rpsV'), Wv = uxV('rpsW'), W = isFinite(Wv) ? Wv : 0, u = $('rpsU').value;
  if(!(A > 0 && V >= 0 && W >= 0 && W <= 100) || (u === 'deg' && V >= 90)) return uxDash(ids);
  const f = u === 'deg' ? 1 / Math.cos(V * Math.PI / 180) : Math.sqrt(1 + Math.pow(V / (u === 'x12' ? 12 : 100), 2)), R = A * f;
  setT('rpsR', u2F(R, 2)); setT('rpsT', u2F(R * (1 + W / 100), 2)); setT('rpsF', uxN(f, 4)); setT('rpsX', u2P((f - 1) * 100, 2));
}
function bwdCalc(){
  if(!$('bwd')) return; const ids = ['bwdMo', 'bwdHr', 'bwdDay', 'bwdMin'], S = uxV('bwdS'), H = uxV('bwdH'), D = uxV('bwdD');
  if(!(S > 0 && H > 0 && H <= 24 && D >= 1)) return uxDash(ids);
  const hr = S * 3600 / 8 / 1000, G = ' ' + u4U('gb');
  setT('bwdHr', uxN(hr, 2) + G); setT('bwdDay', uxN(hr * H, 2) + G); setT('bwdMo', uxN(hr * H * D, 2) + G); setT('bwdMin', uxN(S * 60 / 8, 2) + ' ' + u4U('mb'));
}
const U4_CALCS = {enb: enbCalc, pyd: pydCalc, cia: ciaCalc, wgs: wgsCalc, ipd: ipdCalc, dcp: dcpCalc, exh: exhCalc, fdp: fdpCalc, rps: rpsCalc, bwd: bwdCalc};
function u4All(){ Object.values(U4_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(enb|pyd|cia|wgs|ipd|dcp|exh|fdp|rps|bwd)[A-Z0-9]/.exec(e.target.id || ''); if(m) U4_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u4All);
document.addEventListener('DOMContentLoaded', u4All);
const fnP = (x, d) => isFinite(x) ? fnM(x, d == null ? 2 : d) + ' %' : '—';
const fnPmt = (P, r, n, due) => r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)) / (due ? 1 + r : 1);
const hDate = id => { const e = $(id); if(!e || !e.value) return null; const d = new Date(e.value + 'T12:00:00Z'); return isNaN(d) ? null : d; };
const b16z = v => isFinite(v) ? v : 0;
const B16US = {
  std: {2026: {s: 16100, j: 32200, m: 16100, h: 24150}, 2027: {s: 16600, j: 33200, m: 16600, h: 24925}},
  br: {2026: {s: [12400, 50400, 105700, 201775, 256225, 640600], j: [24800, 100800, 211400, 403550, 512450, 768700],
              m: [12400, 50400, 105700, 201775, 256225, 384350], h: [17700, 67450, 105700, 201750, 256200, 640600]},
       2027: {s: [12800, 52025, 109125, 208325, 264550, 661375], j: [25600, 104050, 218250, 416650, 529100, 793650],
              m: [12800, 52025, 109125, 208325, 264550, 396825], h: [18250, 69650, 109100, 208300, 264550, 661350]}},
  rates: [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37],
  roth: {2026: {s: [153000, 168000], j: [242000, 252000], m: [0, 10000]}, 2027: {s: [158000, 173000], j: [250000, 260000], m: [0, 10000]}}
};
function b16Tax(ti, yr, st){
  const b = B16US.br[yr][st], R = B16US.rates; let tax = 0, prev = 0, mr = R[0];
  for(let i = 0; i < R.length; i++){ const top = i < b.length ? b[i] : Infinity; if(ti > prev){ tax += (Math.min(ti, top) - prev) * R[i]; mr = R[i]; } prev = top; }
  return [Math.round(tax * 100) / 100, mr];
}
const B17CG = {2026: {s: [49450, 545500], j: [98900, 613700], m: [49450, 306850], h: [66200, 579600]}, 2027: {s: [51050, 563200], j: [102100, 633600], m: [51050, 316800], h: [68350, 598400]}};
const B17NIIT = {s: 200000, j: 250000, m: 125000, h: 200000};
const b17pv = (pay, r, n) => r === 0 ? pay * n : pay * (1 - Math.pow(1 + r, -n)) / r;
function plnCalc(){
  if(!$('pln')) return;
  const ids = ['plnPay', 'plnInt', 'plnFeeAmt', 'plnRecv', 'plnTotal', 'plnCost', 'plnApr'], msg = $('plnMsg');
  if($('plnSched')) $('plnSched').innerHTML = '';
  const amt = fnV('plnAmt'), rate = fnV('plnRate'), n = fnV('plnTerm'), fee = b16z(fnV('plnFee')), add = $('plnFeeMode').value === 'add';
  if(!fnOk(amt, 100, 1e9) || !fnOk(rate, 0, 100) || !(Number.isInteger(n) && n >= 1 && n <= 600) || !fnOk(fee, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const fa = amt * fee / 100, P = add ? amt + fa : amt, recv = add ? amt : amt - fa, pay = fnPmt(P, rate / 1200, n), tot = pay * n;
  let lo = 0, hi = 1;
  for(let i = 0; i < 200; i++){ const mid = (lo + hi) / 2; if(b17pv(pay, mid, n) > recv) lo = mid; else hi = mid; }
  const apr = fee === 0 ? rate : (lo + hi) / 2 * 1200;
  setT('plnPay', fnM(pay)); setT('plnInt', fnM(tot - P)); setT('plnFeeAmt', fnM(fa)); setT('plnRecv', fnM(recv));
  setT('plnTotal', fnM(tot)); setT('plnCost', fnM(tot - recv)); setT('plnApr', fnP(apr, 2));

  const tb = $('plnSched'); if(!tb) return;   /* yearly schedule (17 Dec 2026), whole currency units */
  const r = rate / 1200, w = v => num(Math.round(v), 0); let bal = P, yp = 0, yi = 0, rows = '';
  for(let k = 1; k <= n; k++){
    const i = bal * r, p = pay - i; bal -= p; yp += p; yi += i;
    if(k % 12 === 0 || k === n){ rows += '<tr><td style="padding:3px 4px">' + Math.ceil(k / 12) + '</td><td>' + w(yp) + '</td><td>' + w(yi) + '</td><td>' + w(Math.abs(bal) < 0.005 ? 0 : bal) + '</td></tr>'; yp = 0; yi = 0; }
  }
  tb.innerHTML = rows;
}
function hlcCalc(){
  if(!$('hlc')) return;
  const ids = ['hlcEq', 'hlcLine', 'hlcIo', 'hlcRep', 'hlcJump', 'hlcIntDraw', 'hlcIntRep', 'hlcTotal'], msg = $('hlcMsg');
  const home = fnV('hlcHome'), mort = b16z(fnV('hlcMort')), cltv = fnV('hlcCltv'), draw = fnV('hlcDraw'), rate = fnV('hlcRate'), dy = fnV('hlcDrawYrs'), ry = fnV('hlcRepYrs');
  if(!fnOk(home, 1000, 1e10) || !fnOk(mort, 0, 1e10) || !fnOk(cltv, 1, 100) || !fnOk(draw, 0, 1e10) || !fnOk(rate, 0, 40) || !fnOk(dy, 0, 30) || !fnOk(ry, 1, 40)) return b4Fail(ids, msg, 'v');
  const line = Math.max(0, home * cltv / 100 - mort);
  if(draw > line + 0.005) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const r = rate / 1200, io = draw * r, n = Math.round(ry * 12), rep = draw > 0 ? fnPmt(draw, r, n) : 0, iD = io * 12 * dy, iR = rep * n - draw;
  setT('hlcEq', fnM(home - mort)); setT('hlcLine', fnM(line)); setT('hlcIo', fnM(io)); setT('hlcRep', fnM(rep)); setT('hlcJump', fnM(rep - io));
  setT('hlcIntDraw', fnM(iD)); setT('hlcIntRep', fnM(iR)); setT('hlcTotal', fnM(iD + iR));
}
function cgtCalc(){
  if(!$('cgt')) return;
  const ids = ['cgtGain', 'cgtSplit', 'cgtTax', 'cgtNiit', 'cgtTotal', 'cgtEff', 'cgtNet'], msg = $('cgtMsg');
  const yr = $('cgtYear').value, st = $('cgtStatus').value, lt = $('cgtTerm').value === 'long';
  const inc = fnV('cgtInc'), buy = fnV('cgtBuy'), sell = fnV('cgtSell'), cost = b16z(fnV('cgtCost')), mg = fnV('cgtMagi');
  if(!fnOk(inc, 0, 1e10) || !fnOk(buy, 0, 1e12) || !fnOk(sell, 0, 1e12) || !fnOk(cost, 0, 1e12) || (isFinite(mg) && !fnOk(mg, 0, 1e12))) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const g = sell - buy - cost, se = $('cgtSplit');
  setT('cgtGain', fnM(g));
  if(g <= 0){
    const lim = st === 'm' ? 1500 : 3000, ded = Math.min(lim, -g), cf = Math.max(0, -g - lim);
    setT('cgtSplit', se.dataset.loss.replace('%s', fnM(ded)).replace('%c', fnM(cf)));
    ['cgtTax', 'cgtNiit', 'cgtTotal'].forEach(i => setT(i, fnM(0))); setT('cgtEff', '—'); setT('cgtNet', fnM(sell - cost)); return;
  }
  let tax, split;
  if(lt){
    const [t0, t15] = B17CG[yr][st], top = inc + g;
    const z0 = Math.max(0, Math.min(top, t0) - Math.min(inc, t0)), z15 = Math.max(0, Math.min(top, t15) - Math.max(inc, t0)), z20 = Math.max(0, g - z0 - z15);
    tax = 0.15 * z15 + 0.20 * z20;
    split = se.dataset.lt.replace('%a', fnM(z0)).replace('%b', fnM(z15)).replace('%c', fnM(z20));
  } else {
    const [a] = b16Tax(inc, yr, st), [b, mr] = b16Tax(inc + g, yr, st);
    tax = b - a; split = se.dataset.st.replace('%n', fnM(mr * 100, 0));
  }
  const magi = (isFinite(mg) ? mg : inc + B16US.std[yr][st]) + g, niit = 0.038 * Math.max(0, Math.min(g, magi - B17NIIT[st]));
  setT('cgtSplit', split); setT('cgtTax', fnM(tax)); setT('cgtNiit', fnM(niit)); setT('cgtTotal', fnM(tax + niit));
  setT('cgtEff', fnP((tax + niit) / g * 100, 2)); setT('cgtNet', fnM(sell - cost - tax - niit));
}
function fncCalc(){
  if(!$('fnc')) return;
  const ids = ['fncNet', 'fncSec', 'fncPosts', 'fncRails', 'fncPickets', 'fncCost'], msg = $('fncMsg');
  const ft = $('fncUnit').value === 'ft', L = fnV('fncLen'), sp = fnV('fncSpace'), gates = b16z(fnV('fncGates')), gw = b16z(fnV('fncGateW'));
  const rails = b16z(fnV('fncRailN')), pw = fnV('fncPicketW'), gap = b16z(fnV('fncGap')), pr = b16z(fnV('fncPrice'));
  if(!fnOk(L, 0.1, 1e6) || !fnOk(sp, 0.3, 100) || !(Number.isInteger(gates) && gates >= 0 && gates <= 50) || !fnOk(gw, 0, 100) || !fnOk(rails, 0, 10) || !fnOk(pw, 0.1, 100) || !fnOk(gap, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  const net = L - gates * gw;
  if(!(net > 0)) return b4Fail(ids, msg, 'g');
  b4Ok(msg);
  const sec = Math.ceil(net / sp - 1e-9), posts = sec + 1 + gates, pk = Math.ceil(net * (ft ? 12 : 100) / (pw + gap) - 1e-9), u = ft ? ' ft' : ' m', ce = $('fncCost');
  setT('fncNet', fnM(net) + u); setT('fncSec', fnM(sec, 0)); setT('fncPosts', fnM(posts, 0)); setT('fncRails', fnM(sec * rails, 0)); setT('fncPickets', fnM(pk, 0));
  setT('fncCost', pr > 0 ? fnM(pr * L) : ce.dataset.none);
}
function dckCalc(){
  if(!$('dck')) return;
  const ids = ['dckArea', 'dckRows', 'dckBoards', 'dckLin', 'dckJoists', 'dckScrews', 'dckCost'], msg = $('dckMsg');
  const imp = $('dckSys').value === 'imp', k = imp ? 12 : 1000, L = fnV('dckL'), W = fnV('dckW'), bw = fnV('dckBoardW'), gap = b16z(fnV('dckGap'));
  const bl = fnV('dckBoardLen'), js = fnV('dckJoist'), ws = b16z(fnV('dckWaste')), pr = b16z(fnV('dckPrice'));
  if(!fnOk(L, 0.3, 1000) || !fnOk(W, 0.3, 1000) || !fnOk(bw, 0.5, 1000) || !fnOk(gap, 0, 100) || !fnOk(bl, 0.3, 100) || !fnOk(js, 1, 2000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e6)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const rows = Math.ceil(W * k / (bw + gap) - 1e-9), per = Math.ceil(L / bl - 1e-9), boards = Math.ceil(rows * per * (1 + ws / 100) - 1e-9);
  const joists = Math.floor(L * k / js + 1e-9) + 1, A = L * W, ce = $('dckCost');
  setT('dckArea', imp ? fnM(A) + ' ft² · ' + fnM(A * 0.09290304) + ' m²' : fnM(A) + ' m² · ' + fnM(A / 0.09290304) + ' ft²');
  setT('dckRows', fnM(rows, 0)); setT('dckBoards', fnM(boards, 0)); setT('dckLin', fnM(rows * L) + (imp ? ' ft' : ' m'));
  setT('dckJoists', fnM(joists, 0)); setT('dckScrews', fnM(rows * joists * 2, 0)); setT('dckCost', pr > 0 ? fnM(boards * pr) : ce.dataset.none);
}
function cydCalc(){
  if(!$('cyd')) return;
  const ids = ['cydYd', 'cydFt', 'cydM', 'cydWasteA', 'cydCost'], msg = $('cydMsg');
  const circ = $('cydShape').value === 'circ'; b7Hide('cydL', circ); b7Hide('cydW', circ); b7Hide('cydDia', !circ);
  const f = {ft: 0.3048, m: 1, yd: 0.9144, in: 0.0254}[$('cydUnit').value], fd = {in: 0.0254, ft: 0.3048, cm: 0.01, m: 1}[$('cydDu').value];
  const L = fnV('cydL'), W = fnV('cydW'), Dm = fnV('cydDia'), D = fnV('cydD'), q = isFinite(fnV('cydQty')) ? fnV('cydQty') : 1, ws = b16z(fnV('cydWaste')), pr = b16z(fnV('cydPrice')), pu = $('cydPu').value;
  const okDim = circ ? fnOk(Dm, 0.001, 1e5) : fnOk(L, 0.001, 1e5) && fnOk(W, 0.001, 1e5);
  if(!okDim || !fnOk(D, 0.001, 1e5) || !fnOk(q, 1, 10000) || !fnOk(ws, 0, 100) || !fnOk(pr, 0, 1e7)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const area = circ ? Math.PI * Math.pow(Dm * f / 2, 2) : L * f * W * f, m3 = area * D * fd * q, yd3 = m3 / 0.764554857984, wf = 1 + ws / 100, ce = $('cydCost');
  setT('cydYd', fnM(yd3) + ' yd³'); setT('cydFt', fnM(m3 / 0.028316846592) + ' ft³'); setT('cydM', fnM(m3) + ' m³');
  setT('cydWasteA', fnM(yd3 * wf) + ' yd³ · ' + fnM(m3 * wf) + ' m³'); setT('cydCost', pr > 0 ? fnM((pu === 'm3' ? m3 : yd3) * wf * pr) : ce.dataset.none);
}
const B17ML = {us: {tsp: 4.92892159375, tbsp: 14.78676478125, floz: 29.5735295625, cup: 236.5882365, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000},
               met: {tsp: 5, tbsp: 15, floz: 29.5735295625, cup: 250, pint: 473.176473, quart: 946.352946, gal: 3785.411784, ml: 1, l: 1000}};
function ckcCalc(){
  if(!$('ckc')) return;
  const ids = ['ckcMl', 'ckcTsp', 'ckcTbsp', 'ckcFloz', 'ckcCup', 'ckcFrac', 'ckcPint', 'ckcQt', 'ckcL'], msg = $('ckcMsg');
  const M = B17ML[$('ckcSys').value], v = fnV('ckcVal'), from = $('ckcFrom').value, sf = isFinite(fnV('ckcSf')) ? fnV('ckcSf') : 1, sto = isFinite(fnV('ckcSt')) ? fnV('ckcSt') : sf;
  if(!fnOk(v, 0, 1e7)) return b4Fail(ids, msg, 'v');
  if(!fnOk(sf, 0.01, 10000) || !fnOk(sto, 0.01, 10000)) return b4Fail(ids, msg, 's');
  b4Ok(msg);
  const ml = v * M[from] * sto / sf, g = x => fnM(ml / M[x], 3).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
  setT('ckcMl', fnM(ml, 1) + ' mL'); setT('ckcTsp', g('tsp')); setT('ckcTbsp', g('tbsp')); setT('ckcFloz', g('floz')); setT('ckcCup', g('cup'));
  setT('ckcFrac', '≈ ' + ckcFrac(ml / M.cup)); setT('ckcPint', g('pint')); setT('ckcQt', g('quart')); setT('ckcL', g('l'));
}
function dgaCalc(){
  if(!$('dga')) return;
  const ids = ['dgaEpi', 'dgaAvma', 'dga7', 'dgaStage', 'dgaSenior'], msg = $('dgaMsg');
  const y = b16z(fnV('dgaYears')), mo = b16z(fnV('dgaMonths')), sz = $('dgaSize').value, age = y + mo / 12;
  if(!fnOk(y, 0, 30) || !fnOk(mo, 0, 11.99) || !fnOk(age, 0.15, 30)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const epi = 16 * Math.log(age) + 31, avma = age <= 1 ? 15 * age : age <= 2 ? 15 + 9 * (age - 1) : 24 + 5 * (age - 2), sen = {s: 7, l: 6, g: 5}[sz];
  const se = $('dgaStage'), so = $('dgaSenior');
  setT('dgaEpi', fnM(epi, 0)); setT('dgaAvma', fnM(avma, 0)); setT('dga7', fnM(age * 7, 0));
  setT('dgaStage', age < 0.5 ? se.dataset.p : age < 2 ? se.dataset.y : age < sen ? se.dataset.a : se.dataset.s);
  setT('dgaSenior', (age >= sen ? so.dataset.now : so.dataset.at).replace('%n', fnM(sen, 0)));
}
function cdnCalc(){
  if(!$('cdn')) return;
  const ids = ['cdnDays', 'cdnWeeks', 'cdnMonths', 'cdnWork', 'cdnDate', 'cdnLive'], msg = $('cdnMsg');
  const de = $('cdnTarget'); if(de && !de.value){ const t = todayUTC(); de.value = (t.getUTCFullYear() + 1) + '-01-01'; }
  const d = hDate('cdnTarget');
  if(!d) return b4Fail(ids, msg, 'd');
  b4Ok(msg);
  const t0 = todayUTC(), days = Math.round((d - t0) / 864e5), a = Math.abs(days), De = $('cdnDays');
  setT('cdnDays', days === 0 ? De.dataset.today : (days > 0 ? De.dataset.fut : De.dataset.ago).replace('%n', fnM(a, 0)));
  setT('cdnWeeks', $('cdnWeeks').dataset.wd.replace('%w', fnM(Math.floor(a / 7), 0)).replace('%d', fnM(a % 7, 0)));
  const [s, e] = days >= 0 ? [t0, d] : [d, t0];
  let m = (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + e.getUTCMonth() - s.getUTCMonth();
  const addM = k => { const x = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + k, 1, 12)); const dim = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0, 12)).getUTCDate(); x.setUTCDate(Math.min(s.getUTCDate(), dim)); return x; };
  if(addM(m) > e) m--;
  setT('cdnMonths', $('cdnMonths').dataset.md.replace('%m', fnM(m, 0)).replace('%d', fnM(Math.round((e - addM(m)) / 864e5), 0)));
  let wk = 0; for(let i = 1; i <= Math.min(a, 40000); i++){ const x = new Date(s.getTime() + i * 864e5).getUTCDay(); if(x !== 0 && x !== 6) wk++; }
  setT('cdnWork', fnM(wk, 0)); setT('cdnDate', fmtGreg(d));
  const now = new Date(), tgt = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), ms = tgt - now;
  if(ms > 0){ const S = Math.floor(ms / 1000), p = x => String(x).padStart(2, '0');
    setT('cdnLive', fnM(Math.floor(S / 86400), 0) + ' · ' + p(Math.floor(S % 86400 / 3600)) + ':' + p(Math.floor(S % 3600 / 60)) + ':' + p(S % 60)); }
  else setT('cdnLive', '—');
  if(!window.cdnTick) window.cdnTick = setInterval(() => { if($('cdn')) cdnCalc(); }, 1000);
}
function b17Phi(z){ const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
const b17FtIn = cm => { const ti = cm / 2.54; let f = Math.floor(ti / 12), i = Math.round((ti - f * 12) * 10) / 10; if(i >= 12){ f++; i -= 12; } return f + '′ ' + fnM(i, 1) + '″'; };
function hgtCalc(){
  if(!$('hgt')) return;
  const ids = ['hgtBoy', 'hgtBoyR', 'hgtBoyP', 'hgtGirl', 'hgtGirlR', 'hgtGirlP'], msg = $('hgtMsg');
  const fi = $('hgtUnit').value === 'ftin'; ['hgtMcm', 'hgtFcm'].forEach(i => b7Hide(i, fi)); ['hgtMft', 'hgtMin', 'hgtFft', 'hgtFin'].forEach(i => b7Hide(i, !fi));
  const rd = p => fi ? (b16z(fnV('hgt' + p + 'ft')) * 12 + b16z(fnV('hgt' + p + 'in'))) * 2.54 : fnV('hgt' + p + 'cm');
  const M = rd('M'), F = rd('F');
  if(!fnOk(M, 100, 230) || !fnOk(F, 100, 250)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const out = (pfx, th, L, Mu, S) => { const z = (Math.pow(th / Mu, L) - 1) / (L * S);
    setT(pfx, fnM(th, 1) + ' cm (' + b17FtIn(th) + ')');
    setT(pfx + 'R', fnM(th - 8.5, 1) + '–' + fnM(th + 8.5, 1) + ' cm (' + b17FtIn(th - 8.5) + ' – ' + b17FtIn(th + 8.5) + ')');
    setT(pfx + 'P', fnM(b17Phi(z) * 100, 0) + ' % · z ' + fnM(z, 2)); };
  out('hgtBoy', (M + 13 + F) / 2, 1.16863827, 176.8414914, 0.04036818);
  out('hgtGirl', (F - 13 + M) / 2, 1.107132561, 163.3354491, 0.039637105);
}
const B17WED = [['wedVenue', 50], ['wedPhoto', 13], ['wedAttire', 9], ['wedDecor', 11], ['wedMusic', 9], ['wedOther', 8]];
function wedCalc(){
  if(!$('wed')) return;
  const ids = ['wedPerGuest', 'wedBuffer', 'wedSpend'].concat(B17WED.map(x => x[0])), msg = $('wedMsg');
  const B = fnV('wedBudget'), G = fnV('wedGuests'), bf = fnV('wedBuf');
  if(!fnOk(B, 1, 1e9) || !fnOk(G, 1, 100000) || !fnOk(bf, 0, 50)) return b4Fail(ids, msg, 'v');
  b4Ok(msg);
  const buf = B * bf / 100, sp = B - buf;
  setT('wedPerGuest', fnM(B / G, 2)); setT('wedBuffer', fnM(buf, 2)); setT('wedSpend', fnM(sp, 2));
  B17WED.forEach(([id, pc]) => setT(id, fnM(sp * pc / 100, 2) + ' (' + pc + ' %)'));
}
[['pln', plnCalc], ['hlc', hlcCalc], ['cgt', cgtCalc], ['fnc', fncCalc], ['dck', dckCalc], ['cyd', cydCalc], ['ckc', ckcCalc], ['dga', dgaCalc], ['cdn', cdnCalc], ['hgt', hgtCalc], ['wed', wedCalc]].forEach(([p, fn]) => {
  const re = new RegExp('^' + p + '[A-Z]');
  document.addEventListener('input', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('change', e => { if(e.target && re.test(e.target.id || '')) fn(); });
  document.addEventListener('numera:languagechange', fn); document.addEventListener('DOMContentLoaded', fn);
});
