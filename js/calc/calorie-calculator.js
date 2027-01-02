/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function spUnitFields(selId){
  const sel = $(selId); if(!sel) return 'metric';
  document.querySelectorAll('[data-unit^="' + selId + ':"]').forEach(el => { el.hidden = el.dataset.unit.split(':')[1].split('|').indexOf(sel.value) < 0; });
  return sel.value;
}
function spBody(p){
  const u = spUnitFields(p + 'Unit');
  if(u === 'imperial') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Lb') * 0.45359237 };
  if(u === 'ftkg') return { u, cm: (get(p + 'Ft') * 12 + get(p + 'In')) * 2.54, kg: get(p + 'Kg') };
  return { u, cm: get(p + 'Cm'), kg: get(p + 'Kg') };
}
function calPageCalc(){
  if(!$('clAge')) return;
  const b = spBody('cl'), age = get('clAge'), male = $('clSex').value === 'm', act = parseFloat($('clAct').value) || 1.2;
  const ids = ['clBmr','clKeep','clMild','clLose','clGain','clMac'];
  const note = $('clNote');
  if(!(b.cm > 50 && b.cm < 260 && b.kg > 20 && b.kg < 400 && age >= 15 && age <= 100)){ ids.forEach(id => setT(id, '—')); if(note) note.hidden = true; return; }
  const bmr = 10 * b.kg + 6.25 * b.cm - 5 * age + (male ? 5 : -161);
  const keep = bmr * act, floor = male ? 1500 : 1200;
  const k = v => Math.round(v).toLocaleString(curLocale()) + ' kcal';
  setT('clBmr', k(bmr)); setT('clKeep', k(keep)); setT('clMild', k(keep - 250)); setT('clLose', k(keep - 500)); setT('clGain', k(keep + 300));
  /* protein / fat / carbs for maintenance, 25/30/45 % of kcal (inside the adult AMDR), Atwater 4/9/4 kcal per g */
  if($('clMac')){ const r = v => Math.round(v).toLocaleString(curLocale()); setT('clMac', r(keep * 0.25 / 4) + ' / ' + r(keep * 0.30 / 9) + ' / ' + r(keep * 0.45 / 4) + ' ' + tr('unitG')); }
  if(note) note.hidden = keep - 500 >= floor;
}
function dsxCalc(){
  if(!$('dsx')) return; const ids = ['dsxF', 'dsxE', 'dsxS'], P = uxV('dsxP'), ds = ['dsxA', 'dsxB', 'dsxC'].map(i => $(i).value === '' ? 0 : uxV(i));
  if(!(P > 0 && P < 1e12 && ds.every(d => d >= 0 && d <= 100))) return uxDash(ids);
  const f = ds.reduce((a, d) => a * (1 - d / 100), P);
  setT('dsxF', u2F(f, 2)); setT('dsxE', u2P((1 - f / P) * 100, 2)); setT('dsxS', u2F(P - f, 2));
}
function gsxCalc(){
  if(!$('gsx')) return; const ids = ['gsxM', 'gsxC', 'gsxI'], G = uxV('gsxG'), S = $('gsxS').value === '' ? 0 : uxV('gsxS'), R = uxV('gsxR'), Y = uxV('gsxY');
  if(!(G > 0 && G < 1e13 && S >= 0 && R >= 0 && R < 100 && Y > 0 && Y <= 100)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, g = Math.pow(1 + r, n), fv = S * g;
  if(fv >= G){ setT('gsxM', u2F(0, 2)); setT('gsxC', u2F(S, 2)); setT('gsxI', u2F(G - S, 2)); return; }
  const pm = r ? (G - fv) * r / (g - 1) : (G - fv) / n;
  setT('gsxM', u2F(pm, 2)); setT('gsxC', u2F(pm * n + S, 2)); setT('gsxI', u2F(G - pm * n - S, 2));
}
function laxCalc(){
  if(!$('lax')) return; const ids = ['laxL', 'laxT', 'laxI'], P = uxV('laxP'), R = uxV('laxR'), Y = uxV('laxY');
  if(!(P > 0 && P < 1e10 && R >= 0 && R < 100 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, L = r ? P * (1 - Math.pow(1 + r, -n)) / r : P * n;
  setT('laxL', u2F(L, 2)); setT('laxT', u2F(P * n, 2)); setT('laxI', u2F(P * n - L, 2));
}
function mfxCalc(){
  if(!$('mfx')) return; const ids = ['mfxA', 'mfxF'], v = uxV('mfxV'), apr = $('mfxM').value === 'apr';
  if(!(v > 0 && (apr ? v < 100 : v < 0.05))) return uxDash(ids);
  const a = apr ? v : v * 2400;
  setT('mfxA', u2P(a, 2)); setT('mfxF', u2F(a / 2400, 5));
}
function mpxCalc(){
  if(!$('mpx')) return; const ids = ['mpxM', 'mpxP'], S = uxV('mpxS'), D = uxV('mpxD');
  if(!(S > 0 && D > 0 && S > D && S < 400 && D < 300)) return uxDash(ids);
  setT('mpxM', uxN(Math.round(D + (S - D) / 3), 0)); setT('mpxP', uxN(S - D, 0));
}
function hwxCalc(){
  if(!$('hwx')) return; const ids = ['hwxR', 'hwxM', 'hwxW'], S = uxV('hwxS'), H = uxV('hwxH'), W = uxV('hwxWk');
  if(!(S > 0 && S < 1e12 && H > 0 && H <= 168 && W > 0 && W <= 53)) return uxDash(ids);
  setT('hwxR', u2F(S / (H * W), 2)); setT('hwxM', u2F(S / 12, 2)); setT('hwxW', u2F(S / W, 2));
}
function gmxCalc(){
  if(!$('gmx')) return; const ids = ['gmxG', 'gmxI'], v = uxV('gmxV'), mg = $('gmxU').value === 'mmol' ? v * 18.016 : v;
  if(!(mg >= 40 && mg <= 600)) return uxDash(ids);
  const g = 3.31 + 0.02392 * mg;
  setT('gmxG', u2F(g, 1) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%')); setT('gmxI', uxN(Math.round((g - 2.15) * 10.929), 0));
}
function kbxCalc(){
  if(!$('kbx')) return; const ids = ['kbxK', 'kbxH', 'kbxF'], met = +$('kbxA').value, w = uxV('kbxW'), kg = $('kbxU').value === 'lb' ? w * 0.45359237 : w, m = uxV('kbxM');
  if(!(met > 0 && kg >= 20 && kg <= 400 && m > 0 && m <= 1440)) return uxDash(ids);
  const k = met * 3.5 * kg / 200 * m;
  setT('kbxK', uxN(Math.round(k), 0)); setT('kbxH', uxN(Math.round(k / m * 60), 0)); setT('kbxF', uxN(Math.round(k / 7.7), 0));
}
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function snxCalc(){
  if(!$('snx')) return; const ids = ['snxS', 'snxE', 'snxC'], t = ($('snxN').value || '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return uxDash(ids);
  const x = parseFloat(t); if(!isFinite(x)) return uxDash(ids);
  if(x === 0){ ['snxS', 'snxE', 'snxC'].forEach(i => setT(i, '0')); return; }
  const [ms, es] = x.toExponential().split('e'), e = +es, m = parseFloat(ms), e3 = Math.floor(e / 3) * 3, me = parseFloat((x / Math.pow(10, e3)).toPrecision(15));
  const L = '\u2066', R = '\u2069';
  setT('snxS', L + uxN(m, 15) + ' × 10' + u12Sup(e) + R); setT('snxE', L + uxN(me, 15) + ' × 10' + u12Sup(e3) + R); setT('snxC', L + ms.replace('-', '−') + 'E' + e + R);
}
function zsxCalc(){
  if(!$('zsx')) return; const ids = ['zsxZ', 'zsxB', 'zsxA'], x = uxV('zsxX'), mu = uxV('zsxM'), sd = uxV('zsxS');
  if(!(isFinite(x) && isFinite(mu) && sd > 0)) return uxDash(ids);
  const z = (x - mu) / sd, p = b6Phi(z);
  setT('zsxZ', u2F(z, 2)); setT('zsxB', u2P(p * 100, 2)); setT('zsxA', u2P((1 - p) * 100, 2));
}
const U12_CALCS = {dsx: dsxCalc, gsx: gsxCalc, lax: laxCalc, mfx: mfxCalc, mpx: mpxCalc, hwx: hwxCalc, gmx: gmxCalc, kbx: kbxCalc, snx: snxCalc, zsx: zsxCalc};
function u12All(){ Object.values(U12_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(dsx|gsx|lax|mfx|mpx|hwx|gmx|kbx|snx|zsx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U12_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u12All);
document.addEventListener('DOMContentLoaded', u12All);
