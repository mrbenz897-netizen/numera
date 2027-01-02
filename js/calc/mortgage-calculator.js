/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function amortRows(p, annualRate, years){
  const n = Math.round(years * 12), r = annualRate / 100 / 12;
  if(!(p > 0) || !(n > 0) || n > 1200 || !(r >= 0)) return null;
  const pay = r === 0 ? p / n : p * r / (1 - Math.pow(1 + r, -n));
  const rows = []; let bal = p, yp = 0, yi = 0;
  for(let k = 1; k <= n; k++){
    const it = bal * r; let pr = pay - it; if(k === n) pr = bal;
    bal = Math.max(0, bal - pr); yp += pr; yi += it;
    if(k % 12 === 0 || k === n){ rows.push({y: Math.ceil(k / 12), p: yp, i: yi, b: bal}); yp = 0; yi = 0; }
  }
  return rows;
}
function amortSchedule(calcId, p, annualRate, years){
  const calc = $(calcId); if(!calc) return;
  let box = calc.querySelector('.am-box');
  const rows = amortRows(p, annualRate, years);
  if(!rows){ if(box) box.hidden = true; return; }
  if(!box){
    box = document.createElement('div'); box.className = 'am-box';
    box.innerHTML = '<div class="am-chart" role="img"></div><div class="am-legend"><span class="am-k am-kp"></span><span class="am-lp"></span><span class="am-k am-ki"></span><span class="am-li"></span><span class="am-k am-kb"></span><span class="am-lb"></span></div>'
      + '<details class="am-det"><summary></summary><div class="am-tw"><table class="eng-table am-table"><thead><tr><th></th><th></th><th></th><th></th></tr></thead><tbody></tbody></table></div></details>';
    const res = calc.querySelector(':scope > .result');
    const after = calc.querySelector(':scope > .am-note') || res;
    if(after && after.nextSibling) calc.insertBefore(box, after.nextSibling); else calc.appendChild(box);
  }
  box.hidden = false;
  box.querySelector('.am-lp').textContent = tr('amPrinPaid'); box.querySelector('.am-li').textContent = tr('amIntPaid'); box.querySelector('.am-lb').textContent = tr('amBalance');
  box.querySelector('summary').textContent = tr('amSchedT');
  const th = box.querySelectorAll('thead th'); [tr('amYear'), tr('amPrinPaid'), tr('amIntPaid'), tr('amBalance')].forEach((t, i) => { th[i].textContent = t; });
  box.querySelector('tbody').innerHTML = rows.map(o => '<tr><td>' + o.y + '</td><td>' + money(o.p) + '</td><td>' + money(o.i) + '</td><td>' + money(o.b) + '</td></tr>').join('');
  /* SVG chart, always left-to-right (year 1 on the left) */
  const W = 640, H = 230, L = 8, R = 8, T = 10, B = 24, cw = W - L - R, ch = H - T - B;
  const maxY = Math.max(...rows.map(o => o.p + o.i)) || 1, bw = cw / rows.length;
  let bars = '', pts = [];
  rows.forEach((o, k) => {
    const x = L + k * bw + bw * 0.12, w = Math.max(1, bw * 0.76), hp = o.p / maxY * ch, hi = o.i / maxY * ch;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hp.toFixed(1) + '" fill="#4c60df"/>'
         +  '<rect x="' + x.toFixed(1) + '" y="' + (T + ch - hp - hi).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hi.toFixed(1) + '" fill="#f2a33a"/>';
    pts.push((L + k * bw + bw / 2).toFixed(1) + ',' + (T + ch - o.b / p * ch).toFixed(1));
  });
  pts.unshift(L.toFixed(1) + ',' + T);
  const step = rows.length > 20 ? 5 : rows.length > 10 ? 2 : 1;
  let ticks = '';
  rows.forEach((o, k) => { if(o.y === 1 || o.y % step === 0) ticks += '<text x="' + (L + k * bw + bw / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + o.y + '</text>'; });
  const chart = box.querySelector('.am-chart');
  chart.setAttribute('aria-label', tr('amChartT'));
  chart.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" dir="ltr"><line x1="' + L + '" y1="' + (T + ch) + '" x2="' + (W - R) + '" y2="' + (T + ch) + '" stroke="#cfd6e6"/>' + bars
    + '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0f7a5a" stroke-width="2.5" vector-effect="non-scaling-stroke"/>'
    + '<g font-size="11" fill="#5a687e">' + ticks + '</g></svg>';
}
function hmCalc(){
  if(!$('hmPrice')) return;
  const price = get('hmPrice'), dp = get('hmDown'), rate = get('hmRate'), yrs = get('hmYears');
  const loan = price * (1 - dp / 100), n = Math.round(yrs * 12), r = rate / 1200;
  const ids = ['hmDownAmt','hmLoan','hmPI','hmTaxM','hmInsM','hmPmiM','hmTotal','hmIntTotal','hmLtv'];
  if(!(price > 0) || dp < 0 || dp >= 100 || !(n > 0) || n > 1200 || r < 0){ ids.forEach(id => setT(id, '—')); amortSchedule('hm', 0, rate, yrs); return; }
  const pi = r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n));
  const tax = price * get('hmTax') / 100 / 12, ins = get('hmIns') / 12, pmi = dp < 20 ? loan * get('hmPmi') / 100 / 12 : 0, hoa = get('hmHoa');
  setT('hmDownAmt', money(price - loan)); setT('hmLoan', money(loan)); setT('hmPI', money(pi));
  setT('hmTaxM', money(tax)); setT('hmInsM', money(ins)); setT('hmPmiM', money(pmi));
  setT('hmTotal', money(pi + tax + ins + pmi + hoa)); setT('hmIntTotal', money(pi * n - loan)); setT('hmLtv', num(100 - dp, 1) + '%');
  amortSchedule('hm', loan, rate, yrs);
}
const VAT_CUR_REGION = {SAR:'SA',EGP:'EG',AED:'AE',OMR:'OM',BHD:'BH',JOD:'JO',MAD:'MA',TND:'TN',DZD:'DZ',TRY:'TR',GBP:'GB',CHF:'CH',
  MXN:'MX',ARS:'AR',COP:'CO',CLP:'CL',PEN:'PE',CAD:'CA',KZT:'KZ',UAH:'UA',JPY:'JP',KRW:'KR',AUD:'AU',NZD:'NZ'};
const VAT_REGION_ALIAS = {ar:{SA:'السعودية', AE:'الإمارات'}};
function vatPresetByCurrency(){
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(!preset || !rateEl || preset.dataset.user) return;
  if(/[#&\/](vtPreset|vtRate)=/.test(location.hash)) { preset.dataset.user = '1'; return; }
  const cur = (typeof window.numeraCurrency === 'function') ? window.numeraCurrency() : 'USD';
  const cc = VAT_CUR_REGION[cur], lang = pageLangCode();
  let idx = 0;
  if(cc){
    const names = [];
    try { names.push(new Intl.DisplayNames([lang], {type:'region'}).of(cc)); } catch (_) {}
    if(VAT_REGION_ALIAS[lang] && VAT_REGION_ALIAS[lang][cc]) names.push(VAT_REGION_ALIAS[lang][cc]);
    const opts = [...preset.options];
    const i = opts.findIndex(o => o.value !== 'custom' && names.some(n => n && o.textContent.normalize('NFC').indexOf(n.normalize('NFC')) !== -1));
    if(i >= 0) idx = i;
  }
  if(preset.selectedIndex !== idx){
    preset.selectedIndex = idx; rateEl.value = preset.value; preset.dataset.last = preset.value;
  }
}
document.addEventListener('change', e => {
  const t = e.target;
  if(!t || !t.id) return;
  if((t.id === 'vtPreset' || t.id === 'vtRate') && $('vtPreset')) $('vtPreset').dataset.user = '1';
  if(t.id === 'curSel' && $('vtPreset') && !$('vtPreset').dataset.user){ vatPresetByCurrency(); vatCalc(); }
});
function vatCalc(){
  if(!$('vtAmount')) return;
  const preset = $('vtPreset'), rateEl = $('vtRate');
  if(preset && !preset.dataset.auto){ preset.dataset.auto = '1'; vatPresetByCurrency(); }
  if(preset && preset.value !== preset.dataset.last){
    if(preset.value !== 'custom') rateEl.value = preset.value;
    preset.dataset.last = preset.value;
  } else if(preset && preset.value !== 'custom' && parseFloat(preset.value) !== parseFloat(rateEl.value)){
    preset.value = 'custom'; preset.dataset.last = 'custom';
  }
  const amt = get('vtAmount'), rate = get('vtRate');
  vtInvCalc();
  if(!(amt >= 0) || !(rate >= 0) || rate > 100){ ['vtNet','vtTax','vtGross'].forEach(id => setT(id, '—')); return; }
  let net, tax, gross;
  if($('vtMode').value === 'remove'){ gross = amt; net = amt / (1 + rate / 100); tax = gross - net; }
  else { net = amt; tax = amt * rate / 100; gross = net + tax; }
  setT('vtNet', money(net)); setT('vtTax', money(tax)); setT('vtGross', money(gross));
}
function vtInvCalc(){
  const box = $('vtInv'); if(!box) return;
  const rate = get('vtRate'), inc = $('vtInvMode') && $('vtInvMode').value === 'in';
  let sum = 0, n = 0, bad = false;
  box.querySelectorAll('.vt-line').forEach(r => {
    const q = parseFloat(r.querySelector('.vtQ').value), p = parseFloat(r.querySelector('.vtP').value);
    if(isNaN(q) && isNaN(p)) return;
    if(!(q >= 0) || !(p >= 0)){ bad = true; return; }
    sum += q * p; n++;
  });
  if(bad || !(rate >= 0) || rate > 100){ ['vtInvNet','vtInvTax','vtInvGross'].forEach(id => setT(id, '—')); return; }
  const net = inc ? sum / (1 + rate / 100) : sum, gross = inc ? sum : sum * (1 + rate / 100);
  setT('vtInvNet', money(net)); setT('vtInvTax', money(gross - net)); setT('vtInvGross', money(gross));
}
document.addEventListener('change', e => {
  const t = e.target; if(!t || !t.id || !$('zkNisab')) return;
  if(t.id === 'zkNisab' && e.isTrusted) $('zkNisab').dataset.user = '1';
  if(t.id === 'curSel'){ zakatNisabPreset(); zakatCalc(); }
});
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
