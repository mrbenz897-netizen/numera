/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
