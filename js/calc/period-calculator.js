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
function pdaDays(v){
  const t = new Intl.NumberFormat(nwLoc(), {maximumFractionDigits: 1, numberingSystem: 'latn'}).format(v);
  if(pageLangCode() !== 'ar') return t + ' ' + tr('pdaDays');
  if(Math.round(v) !== v) return '\u2066' + t + '\u2069 يوم';
  return v === 0 ? '0 يوم' : v === 1 ? 'يوم واحد' : v === 2 ? 'يومان' : v <= 10 ? v + ' أيام' : v + ' يومًا';
}
function pdaCalc(){
  if(!$('pda')) return;
  const ids = ['pdaN', 'pdaAvg', 'pdaRng', 'pdaVar', 'pdaNext'], msg = $('pdaMsg'), btn = $('pdaUse'), day = 86400000;
  const ts = [...new Set([1, 2, 3, 4, 5, 6].map(i => $('pdaD' + i) && $('pdaD' + i).value).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v || '')))].map(v => Date.parse(v + 'T00:00:00Z')).sort((a, b) => a - b);
  const cyc = []; for(let i = 1; i < ts.length; i++) cyc.push(Math.round((ts[i] - ts[i - 1]) / day));
  if(cyc.length < 2){ ids.forEach(i => setT(i, '—')); if(btn) btn.hidden = true; if(msg) msg.textContent = ts.length ? (msg.dataset.few || '') : ''; return; }
  const avg = cyc.reduce((a, x) => a + x, 0) / cyc.length, a1 = Math.round(avg * 10) / 10, mn = Math.min(...cyc), mx = Math.max(...cyc);
  const f = new Intl.DateTimeFormat(nwLoc(), {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'});
  setT('pdaN', String(cyc.length)); setT('pdaAvg', pdaDays(a1));
  setT('pdaRng', pdaDays(mn) + ' – ' + pdaDays(mx)); setT('pdaVar', pdaDays(mx - mn));
  setT('pdaNext', f.format(new Date(ts[ts.length - 1] + Math.round(avg) * day)));
  if(msg) msg.textContent = (avg < 21 || avg > 35) ? (msg.dataset.out || '') : '';
  if(btn){ btn.hidden = !(Math.round(avg) >= 20 && Math.round(avg) <= 45); btn.dataset.v = String(Math.round(avg)); }
}
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('#pdaUse'); if(!b || !$('pdCycle')) return;
  const last = [...[1, 2, 3, 4, 5, 6].map(i => $('pdaD' + i) && $('pdaD' + i).value).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v || ''))].sort().pop();
  $('pdCycle').value = b.dataset.v; if(last && $('pdLmp')) $('pdLmp').value = last;
  pdCalc(); $('pdCycle').dispatchEvent(new Event('input', {bubbles: true}));
  const top = $('pdLmp') && $('pdLmp').closest('.calc'); if(top && top.scrollIntoView) top.scrollIntoView({behavior: 'smooth', block: 'start'});
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(e.target && /^pdaD\d$/.test(e.target.id || '')) pdaCalc(); }));
document.addEventListener('numera:languagechange', pdaCalc);
document.addEventListener('DOMContentLoaded', pdaCalc);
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
