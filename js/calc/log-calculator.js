/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const BTU_CHART = [[150, 5000], [250, 6000], [300, 7000], [350, 8000], [400, 9000], [450, 10000], [550, 12000], [700, 14000], [1000, 18000], [1200, 21000], [1400, 23000], [1500, 24000], [2000, 30000], [2500, 34000]];
const BTU_SPLIT = [9000, 12000, 18000, 24000, 30000, 36000];
function btuCalc(){
  if(!$('btuL')) return;
  const ids = ['btuArea', 'btuNeed', 'btuTon', 'btuUnitSize'];
  const ft = $('btuUnit').value === 'ft', L = get('btuL'), W = get('btuW');
  const people = Math.round(get('btuPeople')), sun = $('btuSun').value, kit = $('btuKitchen').checked;
  const sq = L * W * (ft ? 1 : 10.7639104), m2 = ft ? L * W / 10.7639104 : L * W;
  const msg = $('btuMsg');
  const bad = !(L > 0 && W > 0) || !(people >= 1 && people <= 50);
  if(bad || sq > 2500){ ids.forEach(i => setT(i, '—')); if(msg){ msg.textContent = bad ? (msg.dataset.err || '') : (msg.dataset.big || ''); } return; }
  if(msg) msg.textContent = '';
  let base = BTU_CHART.find(r => sq < r[0] || r[0] === 2500)[1];
  if(sun === 'shade') base *= 0.9; else if(sun === 'sunny') base *= 1.1;
  let need = Math.round(base + Math.max(0, people - 2) * 600 + (kit ? 4000 : 0));
  setT('btuArea', nwNum(m2, 1) + ' m² · ' + nwNum(sq, 0) + ' ft²');
  setT('btuNeed', nwNum(need, 0) + ' BTU/h');
  setT('btuTon', nwNum(need / 12000, 2));
  const u = $('btuUnitSize'), pick = BTU_SPLIT.find(s => s >= need);
  if(u) u.textContent = pick ? nwNum(pick, 0) + ' BTU/h (' + nwNum(pick / 12000, pick % 12000 ? 2 : 0) + ' ' + (u.dataset.ton || 'ton') + ')' : (u.dataset.more || '—');
}
function pdCalc(){
  if(!$('pdLmp')) return;
  const v = $('pdLmp').value, cyc = Math.round(get('pdCycle')), len = Math.round(get('pdLen')), ul = $('pdList');
  const ids = ['pdNext', 'pdEnd', 'pdOv', 'pdFert', 'pdDay'];
  const msg = $('pdMsg'), day = 86400000;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v) || !(cyc >= 20 && cyc <= 45) || !(len >= 1 && len <= 10)){
    ids.forEach(i => setT(i, '—')); if(ul) ul.innerHTML = ''; if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  const lmp = Date.parse(v + 'T00:00:00Z'), f = new Intl.DateTimeFormat(nwLoc(), {weekday:'short', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  const fs = new Intl.DateTimeFormat(nwLoc(), {day:'numeric', month:'short', timeZone:'UTC'});
  const D = t => f.format(new Date(t)), S = t => fs.format(new Date(t));
  /* first period start that is today or later */
  const today = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
  let k = 1; while(lmp + k * cyc * day < today - (len - 1) * day && k < 500) k++;
  const next = lmp + k * cyc * day, ov = next - 14 * day;
  setT('pdNext', D(next)); setT('pdEnd', D(next + (len - 1) * day));
  setT('pdOv', D(ov)); setT('pdFert', S(ov - 5 * day) + ' – ' + S(ov + day));
  const cd = $('pdDay'), dd = Math.floor((today - lmp) / day);
  if(cd) cd.textContent = dd < 0 ? '—' : (cd.dataset.tpl || 'Day {d} of {c}').replace('{d}', dd % cyc + 1).replace('{c}', cyc);
  if(ul){ ul.innerHTML = ''; for(let i = 0; i < 6; i++){ const s = next + i * cyc * day; const li = document.createElement('li'); li.textContent = S(s) + ' – ' + D(s + (len - 1) * day); ul.appendChild(li); } }
}
function alPay(P, r, n, B){ return r === 0 ? (P - B) / n : (P - B / Math.pow(1 + r, n)) * r / (1 - Math.pow(1 + r, -n)); }
function alCalc(){
  if(!$('alPrice')) return;
  /* upgraded 17 Dec 2026: trade-in, amount still owed on it, financed fees, (en) sales tax with full/after-trade-in basis,
     (ru) differentiated payments, yearly schedule. Every new field defaults to 0, so the original results are unchanged. */
  const price = get('alPrice'), down = get('alDown'), B = get('alBalloon'), rate = get('alRate'), yrs = get('alYears'), type = $('alType').value;
  const flat = type === 'flat', diff = type === 'diff', opt = id => $(id) && $(id).value !== '' ? get(id) : 0;
  const trade = opt('alTrade'), owed = opt('alOwed'), fees = opt('alFees'), taxR = opt('alTax'), after = $('alTaxBase') && $('alTaxBase').value === 'after';
  const ids = ['alMonthly', 'alFinanced', 'alInterest', 'alTotal', 'alApr', 'alTaxAmt'], msg = $('alMsg'), tb = $('alSched');
  const tax = taxR > 0 ? Math.max(0, after ? price - trade : price) * taxR / 100 : 0;
  const P = price - down - (trade - owed) + fees + tax, n = Math.round(yrs * 12), r = rate / 1200;
  if(!(price > 0) || down < 0 || B < 0 || trade < 0 || owed < 0 || fees < 0 || taxR < 0 || taxR > 30 || !(P > 0) || B >= P || rate < 0 || rate > 50 || !(n >= 1 && n <= 120)){
    ids.forEach(i => setT(i, '—')); if(tb) tb.innerHTML = ''; if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  let M, interest, first, last;
  const pp = (P - B) / n;
  if(flat){ interest = P * rate / 100 * (n / 12); M = (P + interest - B) / n; }
  else if(diff){ interest = 0; for(let k = 0; k < n; k++) interest += (P - k * pp) * r; first = pp + P * r; last = pp + (P - (n - 1) * pp) * r; M = (P - B + interest) / n; }
  else { M = alPay(P, r, n, B); interest = M * n + B - P; }
  setT('alMonthly', diff ? money(first) + ' → ' + money(last) : money(M)); setT('alFinanced', money(P)); setT('alInterest', money(interest));
  setT('alTotal', money(price + tax + fees + interest));
  setT('alApr', num(flat ? alApr(P, M, n, B) : rate, 2) + ' %');
  if($('alTaxAmt')) setT('alTaxAmt', money(tax));
  if(!tb) return;
  let bal = P, rows = '', yp = 0, yi = 0;
  for(let k = 1; k <= n; k++){
    let i, p;
    if(flat){ i = interest / n; p = pp; }
    else if(diff){ i = bal * r; p = pp; }
    else { i = bal * r; p = M - i; }
    if(k === n) p += B;
    bal -= p; yp += p; yi += i;
    if(k % 12 === 0 || k === n){
      const b = Math.abs(bal) < 0.005 ? 0 : bal;
      const w = v => num(Math.round(v), 0);
      rows += '<tr><td style="padding:3px 4px">' + Math.ceil(k / 12) + '</td><td>' + w(yp) + '</td><td>' + w(yi) + '</td><td>' + w(b) + '</td></tr>';
      yp = 0; yi = 0;
    }
  }
  tb.innerHTML = rows;
}
function ipToStr(x){ return [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join('.'); }
function ipCalc(){
  if(!$('ipAddr')) return;
  const ids = ['ipNet', 'ipBcast', 'ipMask', 'ipWild', 'ipFirst', 'ipLast', 'ipHosts', 'ipType', 'ipBin'], msg = $('ipMsg');
  let raw = $('ipAddr').value.trim(), cidr = Math.round(get('ipCidr'));
  const m = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\s*\/\s*(\d{1,2}))?$/);
  if(m && m[5] !== undefined) cidr = +m[5];
  if(!m || m.slice(1, 5).some(o => +o > 255) || !(cidr >= 0 && cidr <= 32) || $('ipCidr').value === ''){
    ids.forEach(i => setT(i, '—')); if(msg) msg.textContent = msg.dataset.err || ''; return;
  }
  if(msg) msg.textContent = '';
  const ip = ((+m[1] << 24) >>> 0) + (+m[2] << 16) + (+m[3] << 8) + +m[4];
  const mask = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0, net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - cidr);
  let first = net + 1, last = bc - 1, hosts = total - 2;
  if(cidr === 31){ first = net; last = bc; hosts = 2; } else if(cidr === 32){ first = net; last = net; hosts = 1; }
  setT('ipNet', ipToStr(net) + '/' + cidr); setT('ipBcast', cidr >= 31 ? '—' : ipToStr(bc));
  setT('ipMask', ipToStr(mask)); setT('ipWild', ipToStr(~mask >>> 0));
  setT('ipFirst', ipToStr(first)); setT('ipLast', ipToStr(last));
  setT('ipHosts', nwNum(hosts, 0) + ' / ' + nwNum(total, 0));
  const o1 = ip >>> 24, o2 = (ip >>> 16) & 255, t = $('ipType');
  const priv = o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168);
  const kind = priv ? 'priv' : o1 === 127 ? 'loop' : (o1 === 169 && o2 === 254) ? 'link' : o1 >= 224 && o1 <= 239 ? 'multi' : o1 >= 240 ? 'res' : 'pub';
  if(t) t.textContent = t.dataset[kind] || kind;
  setT('ipBin', [24, 16, 8, 0].map(s => ((mask >>> s) & 255).toString(2).padStart(8, '0')).join('.'));
}
function tzOffset(zone, t){
  const p = {}; new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'}).formatToParts(new Date(t)).forEach(x => p[x.type] = x.value);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(t / 1000) * 1000;
}
function tzOffStr(ms){ const s = ms < 0 ? '−' : '+', a = Math.abs(ms) / 60000; return 'UTC' + s + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''); }
function tzCalc(){
  if(!$('tzDate')) return;
  const v = $('tzDate').value, from = $('tzFrom').value, to = $('tzTo').value, ids = ['tzRes', 'tzDiff', 'tzFromOff', 'tzToOff'], ul = $('tzList');
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if(!m){ ids.forEach(i => setT(i, '—')); if(ul) ul.innerHTML = ''; return; }
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = wall - tzOffset(from, wall); t = wall - tzOffset(from, t);
  const f = z => new Intl.DateTimeFormat(nwLoc(), {timeZone: z, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(t));
  const oF = tzOffset(from, t), oT = tzOffset(to, t), d = (oT - oF) / 3600000;
  setT('tzRes', f(to)); setT('tzFromOff', tzOffStr(oF)); setT('tzToOff', tzOffStr(oT));
  setT('tzDiff', (d > 0 ? '+' : d < 0 ? '−' : '±') + nwNum(Math.abs(d), 2) + ' h');
  if(ul){ ul.innerHTML = ''; [...$('tzTo').options].forEach(o => { const li = document.createElement('li'); li.textContent = o.textContent + ': ' + f(o.value); if(o.value === to) li.className = 'sleep-best'; ul.appendChild(li); }); }
}
function lgCalc(){
  if(!$('lgX')) return;
  const ids = ['lgRes', 'lgLn', 'lgLog10', 'lgLog2', 'lgExp'], msg = $('lgMsg');
  const xs = $('lgX').value.trim(), bs = $('lgBase').value.trim().toLowerCase();
  const x = xs.toLowerCase() === 'e' ? Math.E : Number(xs.replace(',', '.')), b = bs === 'e' ? Math.E : Number(bs.replace(',', '.'));
  const g = y => { if(!isFinite(y)) return '—'; const r = Math.abs(y) >= 1e15 || (y !== 0 && Math.abs(y) < 1e-6) ? y.toExponential(10).replace(/\.?0+e/, 'e') : nwNum(y, 10); return r; };
  const okB = isFinite(b) && b > 0 && b !== 1 && bs !== '';
  if(!okB || !(isFinite(x) && x > 0) || xs === ''){
    ids.forEach(i => setT(i, '—'));
    if(msg) msg.textContent = !okB ? (msg.dataset.base || '') : (msg.dataset.x || '');
    if(okB && isFinite(x) && xs !== '') setT('lgExp', g(Math.pow(b, x)));
    return;
  }
  if(msg) msg.textContent = '';
  let r = Math.log(x) / Math.log(b); const ri = Math.round(r); if(Math.abs(r - ri) < 1e-12) r = ri;
  setT('lgRes', g(r)); setT('lgLn', g(Math.log(x))); setT('lgLog10', g(Math.log10(x))); setT('lgLog2', g(Math.log2(x)));
  setT('lgExp', g(Math.pow(b, x)));
}
function b3Init(){
  const p = $('pdLmp'); if(p && !p.value) p.value = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
  const z = $('tzDate'); if(z && !z.value){ const n = new Date(); z.value = new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
  btuCalc(); pdCalc(); alCalc(); ipCalc(); tzCalc(); lgCalc();
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^btu/.test(id)) btuCalc(); else if(/^pd/.test(id)) pdCalc(); else if(/^al[A-Z]/.test(id)) alCalc();
  else if(/^ip[A-Z]/.test(id)) ipCalc(); else if(/^tz/.test(id)) tzCalc(); else if(/^lg/.test(id)) lgCalc();
}));
document.addEventListener('numera:languagechange', () => { btuCalc(); pdCalc(); alCalc(); ipCalc(); tzCalc(); lgCalc(); });
window.addEventListener('DOMContentLoaded', b3Init);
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(ppv|dtg|stq|prd|lgx|hxk|bfl|ccf|cdb|trs)[A-Z]/.exec(e.target.id || ''); if(m) U3_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u3All);
document.addEventListener('DOMContentLoaded', u3All);
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function npsRun(B, E, G, O, A, R, X, I, rt){
  const n = Math.round((R - A) * 12), i = rt / 1200;
  let fv = X * Math.pow(1 + i, n), inv = 0;
  for(let m = 0; m < n; m++){
    const a = (B * (E + G) / 100 + O) * Math.pow(1 + I / 100, Math.floor(m / 12));
    inv += a; fv += a * Math.pow(1 + i, n - m);
  }
  return {fv, inv, first: B * (E + G) / 100 + O};
}
function npsCalc(){
  if(!$('npsB')) return;
  const ids = ['npsC', 'npsInv', 'npsGain', 'npsLS', 'npsAP', 'npsP', 'npsM1', 'npsRule'], msg = $('npsMsg');
  const B = b4In('npsB'), E = b4In('npsE'), G = b4In('npsG'), O = b4In('npsO'), A = b4In('npsA'), R = b4In('npsR'), X = b4In('npsX'),
        I = b4In('npsI'), rt = b4In('npsRt'), L = b4In('npsL'), an = b4In('npsAn'), mx = $('npsS').value === 'g' ? 60 : 80;
  if(!(B >= 0) || B > 1e8 || !(E >= 0) || E > 100 || !(G >= 0) || G > 100 || !(O >= 0) || !(B * (E + G) / 100 + O > 0) || !(A >= 18) || !(R > A) || R > 85 ||
     !(X >= 0) || !(I >= 0) || I > 50 || !(rt >= 0) || rt > 30 || !(L >= 0) || !(an >= 0) || an > 20) return b4Fail(ids, msg, 'x');
  if(L > mx) return b4Fail(ids, msg, mx === 60 ? 'lg' : 'ln');
  b4Ok(msg);
  const o = npsRun(B, E, G, O, A, R, X, I, rt), C = o.fv, LS = C * L / 100, AP = C - LS, r = x => dpF(Math.round(x));
  setT('npsC', r(C)); setT('npsInv', r(o.inv)); setT('npsGain', r(C - o.inv - X)); setT('npsLS', r(LS)); setT('npsAP', r(AP));
  setT('npsP', r(AP * an / 1200)); setT('npsM1', r(o.first));
  const el = $('npsRule'); setT('npsRule', (C <= 8e5 ? el.dataset.s : (C <= 12e5 ? el.dataset.m : (mx === 60 ? el.dataset.g : el.dataset.n))) || '');
}
document.addEventListener('numera:languagechange', npsCalc);
document.addEventListener('DOMContentLoaded', npsCalc);
