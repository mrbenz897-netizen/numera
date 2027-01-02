/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtUnit(n, key){
  const f = String(tr(key)).split('|');
  if(f.length === 4){ if(n === 2) return f[1]; return n + ' ' + (n >= 3 && n <= 10 ? f[2] : n >= 11 ? f[3] : f[0]); }
  if(f.length === 3){ const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]); }  /* ru: 1 / 2-4 / 5+ */
  if(f.length === 2) return n + ' ' + ((n === 1 || (n === 0 && pageLangCode() === 'fr')) ? f[0] : f[1]);
  return n + ' ' + f[0];
}
function fmtYMD(r){ return fmtUnit(r.y, 'eosY') + ' · ' + fmtUnit(r.m, 'eosM') + ' · ' + fmtUnit(r.d, 'eosD'); }
function ymdDiff(a, b){
  let y = b.getUTCFullYear() - a.getUTCFullYear(), m = b.getUTCMonth() - a.getUTCMonth(), d = b.getUTCDate() - a.getUTCDate();
  if(d < 0){ m -= 1; d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate(); }
  if(m < 0){ y -= 1; m += 12; }
  return {y, m, d};
}
function parseDateInput(id){
  const v = $(id) && $(id).value; if(!v) return null;
  const p = v.split('-').map(Number); if(p.length !== 3 || p.some(isNaN)) return null;
  return new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
}
function fromHijri(y, m, d){
  if(!HJ_PARTS || !(y >= 1343 && y <= 1500) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 30)) return null;
  const DAY = 864e5, EPOCH = Date.UTC(622, 6, 19, 12);
  let t = EPOCH + Math.round((y - 1) * 354.36667 + (m - 1) * 29.5306 + (d - 1)) * DAY;
  for(let i = 0; i < 60; i++){
    const h = toHijri(new Date(t)); if(!h) return null;
    const diff = (y - h.y) * 354 + (m - h.m) * 29.5 + (d - h.d);
    if(h.y === y && h.m === m && h.d === d) return new Date(t);
    if(Math.abs(diff) < 1){
      // day d does not exist in this month (29-day month) -> invalid
      for(const k of [-1, 1]){
        const nb = toHijri(new Date(t + k * DAY));
        if(nb && nb.y === y && nb.m === m && nb.d === d) return new Date(t + k * DAY);
      }
      return null;
    }
    t += Math.round(diff) * DAY;
  }
  return null;
}
function hijriMonthLength(y, m){
  const a = fromHijri(y, m, 1); if(!a) return 30;
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  const b = fromHijri(ny, nm, 1); return b ? Math.round((b - a) / 864e5) : 30;
}
function fmtHijri(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { const h = toHijri(date); return h ? h.d + '/' + h.m + '/' + h.y : '—'; }
}
function fmtGreg(date){
  const l = pageLangCode();
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', {timeZone:'UTC', weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(date); }
  catch(_) { return date.toISOString().slice(0, 10); }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function hijriCalc(){
  if(!$('hjGDate')) return;
  if(!$('hjGDate').value){ const t = todayUTC(); $('hjGDate').value = t.toISOString().slice(0, 10); }
  if(!HJ_PARTS){ ['hjGOut','hjHOut','hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, tr('hjNoSupport'))); return; }
  const g = parseDateInput('hjGDate');
  const gh = g && toHijri(g);
  setT('hjGOut', gh ? fmtHijri(g) : '—');
  setT('hjGNum', gh ? gh.d + '/' + gh.m + '/' + gh.y : '—');
  const hd = fromHijri(Math.round(get('hjHYear')), parseInt($('hjHMonth').value, 10), Math.round(get('hjHDay')));
  setT('hjHOut', hd ? fmtGreg(hd) : tr('hjInvalid'));
  setT('hjHNum', hd ? hd.toISOString().slice(0, 10) : '—');
  // age
  const b = parseDateInput('hjBirth'), today = todayUTC();
  if(!b || b > today){ ['hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, '—')); return; }
  const bh = toHijri(b), th = toHijri(today);
  if(!bh || !th){ ['hjAgeH','hjAgeG','hjBirthH'].forEach(id => setT(id, '—')); return; }
  let y = th.y - bh.y, m = th.m - bh.m, d = th.d - bh.d;
  if(d < 0){ m -= 1; const pm = th.m === 1 ? 12 : th.m - 1, py = th.m === 1 ? th.y - 1 : th.y; d += hijriMonthLength(py, pm); }
  if(m < 0){ y -= 1; m += 12; }
  const gr = ymdDiff(b, today);
  setT('hjAgeH', fmtYMD({y, m, d}));
  setT('hjAgeG', fmtYMD(gr));
  setT('hjBirthH', fmtHijri(b));
}
function dmxCalc(){
  if(!$('dmx')) return; const ids = ['dmxT', 'dmxC', 'dmxR'], A = uxV('dmxA'), m = $('dmxU').value === 'm';
  if(!(A > 0 && A < 1e7)) return uxDash(ids);
  const t = A * (m ? 1.21393 : 0.37), c = A * (m ? 0.67378 : 0.138);
  setT('dmxT', uxN(Math.round(t), 0)); setT('dmxC', uxN(Math.round(c), 0)); setT('dmxR', uxN(Math.ceil(t / (m ? 76.2 : 250) - 1e-9), 0));
}
function ibxCalc(){
  if(!$('ibx')) return; const ids = ['ibxN', 'ibxE'], A = uxV('ibxA'), C = uxV('ibxC'), X = uxV('ibxX');
  if(!(A > 0 && A < 1e7 && C > 0 && C < 1e5 && X >= 0 && X <= 50)) return uxDash(ids);
  const e = A / C * (1 + X / 100); setT('ibxE', u2F(e, 2)); setT('ibxN', uxN(Math.ceil(e - 1e-9), 0));
}
function cfxCalc(){
  if(!$('cfx')) return; const ids = ['cfxR', 'cfxL', 'cfxA', 'cfxG'], H = uxV('cfxH'), N = uxV('cfxN');
  if(!(H > 0 && H < 1e4 && N > 0 && N <= 100)) return uxDash(ids);
  setT('cfxR', u2F(H * N, 2)); setT('cfxL', u2F(H * Math.sqrt(1 + N * N), 2)); setT('cfxA', u2F(Math.atan(1 / N) * 180 / Math.PI, 2) + '°'); setT('cfxG', u2F(100 / N, 2) + '\u00a0%');
}
function abxCalc(){
  if(!$('abx')) return; const ids = ['abxG', 'abxL', 'abxM'], W = uxV('abxW'), F = uxV('abxF'), T = uxV('abxT');
  if(!(W > 0 && W < 2000 && F > 0 && F < 80 && T > 0 && T < 80)) return uxDash(ids);
  const lean = W * (1 - F / 100), g = lean / (1 - T / 100);
  setT('abxG', u2F(g, 1)); setT('abxL', u2F(W - g, 1)); setT('abxM', u2F(lean, 1));
}
function wtqCalc(){
  if(!$('wtq')) return; const ids = ['wtqR', 'wtqM', 'wtqD'], W = uxV('wtqW'), H = uxV('wtqH');
  if(!(W > 0 && H > 0 && W < 1000 && H < 1000)) return uxDash(ids);
  setT('wtqR', u2F(W / H, 2)); setT('wtqM', u2F(H / 2, 1)); setT('wtqD', u2F(W - H / 2, 1));
}
function fxmCalc(){
  if(!$('fxm')) return; const ids = ['fxmC', 'fxmP', 'fxmF', 'fxmR'], A = uxV('fxmA'), M = uxV('fxmM'), O = uxV('fxmO');
  if(!(A > 0 && A < 1e12 && M > 0 && M < 1e7 && O > 0 && O < 1e7)) return uxDash(ids);
  setT('fxmF', u2F(A * M, 2)); setT('fxmR', u2F(A * O, 2)); setT('fxmC', u2F(A * (M - O), 2)); setT('fxmP', u2F((M - O) / M * 100, 2) + '\u00a0%');
  const mg = $('fxmMsg'); if(mg) mg.textContent = O > M ? (mg.dataset.warn || '') : '';
}
function fgxCalc(){
  if(!$('fgx')) return; const ids = ['fgxN', 'fgxK', 'fgxZ'], C = uxV('fgxC'), W = uxV('fgxW') / 100, T = uxV('fgxT');
  if(!(C >= 0 && C <= 150 && W > 0 && W <= 1 && T >= 0 && T <= 150)) return uxDash(ids);
  setT('fgxN', u2F((T - C * (1 - W)) / W, 1) + '\u00a0%'); setT('fgxK', u2F(C * (1 - W) + 100 * W, 1) + '\u00a0%'); setT('fgxZ', u2F(C * (1 - W), 1) + '\u00a0%');
}
function vcxCalc(){
  if(!$('vcx')) return; const ids = ['vcxD', 'vcxC', 'vcxG'], a = [1, 2, 3].map(k => uxV('vcxA' + k)), b = [1, 2, 3].map(k => uxV('vcxB' + k));
  if(a.concat(b).some(v => !isFinite(v) || Math.abs(v) > 1e9)) return uxDash(ids);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], na = Math.hypot(...a), nb = Math.hypot(...b);
  setT('vcxD', uxN(d, 6)); setT('vcxC', '(' + c.map(v => uxN(v, 6)).join('; ') + ')');
  setT('vcxG', na && nb ? u2F(Math.acos(Math.max(-1, Math.min(1, d / (na * nb)))) * 180 / Math.PI, 2) + '°' : '—');
}
function sfxSup(n){ return String(n).replace(/-/g, '⁻').replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); }
function sfxCalc(){
  if(!$('sfx')) return; const ids = ['sfxR', 'sfxE', 'sfxO'], X = uxV('sfxX'), S = uxV('sfxS');
  if(!(isFinite(X) && X !== 0 && Math.abs(X) < 1e100 && Math.abs(X) > 1e-100 && S >= 1 && S <= 15 && Math.round(S) === S)) return uxDash(ids);
  const r = Number(X.toPrecision(S)), e = Math.floor(Math.log10(Math.abs(r)) + 1e-12), m = r / Math.pow(10, e);
  setT('sfxR', uxN(r, 15)); setT('sfxE', u2F(m, S - 1) + ' × 10' + sfxSup(e)); setT('sfxO', uxN(e, 0));
}
function kfxCalc(){
  if(!$('kfx')) return; const ids = ['kfxT', 'kfxM', 'kfxD'], P = uxV('kfxP'), N = uxV('kfxN');
  if(!(P > 0 && P < 1e7 && N >= 1 && N <= 1000 && Math.round(N) === N)) return uxDash(ids);
  setT('kfxT', u2F(10 * P * N, 2)); setT('kfxM', uxN(10 * N, 0)); setT('kfxD', uxN(3 * N, 0));
}
function hjxCalc(){
  if(!$('hjx')) return; const ids = ['hjxH', 'hjxD', 'hjxX'], Y = uxV('hjxY');
  if(!(Y > 0 && Y <= 1000)) return uxDash(ids);
  setT('hjxH', u2F(Y * 365.2425 / 354.36707, 2)); setT('hjxD', uxN(Math.round(Y * 365.2425), 0)); setT('hjxX', uxN(Math.round(Y * (365.2425 - 354.36707)), 0));
}
function rfxHM(min){ const h = Math.floor(min / 60), m = Math.round(min - h * 60); return h + ':' + String(m).padStart(2, '0'); }
function rfxCalc(){
  if(!$('rfx')) return; const ids = ['rfxH', 'rfxT', 'rfxE'], f = $('rfxF').value, g = $('rfxM').value, N = +$('rfxN').value;
  if(!/^\d\d:\d\d/.test(f) || !/^\d\d:\d\d/.test(g)) return uxDash(ids);
  const mi = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), d = mi(g) - mi(f);
  if(!(d > 0)) return uxDash(ids);
  setT('rfxH', rfxHM(d)); setT('rfxT', u2F(d * N / 60, 1)); setT('rfxE', rfxHM(1440 - d));
}
const U20_CALCS = {dmx: dmxCalc, ibx: ibxCalc, cfx: cfxCalc, abx: abxCalc, wtq: wtqCalc, fxm: fxmCalc, fgx: fgxCalc, vcx: vcxCalc, sfx: sfxCalc, kfx: kfxCalc, hjx: hjxCalc, rfx: rfxCalc};
function u20All(){ Object.values(U20_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dmx|ibx|cfx|abx|wtq|fxm|fgx|vcx|sfx|kfx|hjx|rfx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U20_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u20All);
document.addEventListener('DOMContentLoaded', u20All);
