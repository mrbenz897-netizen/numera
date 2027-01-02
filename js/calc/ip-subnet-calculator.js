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
