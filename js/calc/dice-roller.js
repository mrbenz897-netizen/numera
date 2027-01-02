/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function gwtSwap(){
  const sel = $('gwtUnit'), cur = sel.value, prev = sel.dataset.u || 'metric';
  if(cur === prev) return;
  sel.dataset.u = cur; const imp = cur === 'imperial';
  [['gwtH', 2.54], ['gwtW', 0.45359237], ['gwtNow', 0.45359237]].forEach(([id, k]) => {
    const el = $(id); if(!el || el.value === '') return; const v = parseFloat(el.value); if(!isFinite(v)) return;
    el.value = String(Math.round((imp ? v / k : v * k) * 10) / 10);
  });
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^pce/.test(id)) pceCalc(); else if(/^hlf/.test(id)) hlfCalc(); else if(/^rnd/.test(id)) rndCalc(); else if(/^xpn/.test(id)) xpnCalc();
  else if(/^dice/.test(id)) diceCalc(); else if(/^prt/.test(id)) prtCalc(); else if(/^gwt/.test(id)){ if(id === 'gwtUnit' && e.type === 'change') gwtSwap(); gwtCalc(); } else if(/^rvb/.test(id)) rvbCalc(); else if(/^shoe/.test(id)) shoeCalc();
}));
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#diceGo')) diceRoll(); });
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
