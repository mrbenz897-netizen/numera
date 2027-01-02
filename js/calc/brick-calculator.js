/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function landFmt(v, d){ return isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: 0, maximumFractionDigits: d}) : '—'; }
const BK_PRESET = {eg: [25, 12, 6], blk20: [40, 20, 20], blk15: [40, 15, 20], blk10: [40, 10, 20], nf: [24, 11.5, 7.1], us: [19.4, 9.2, 5.7]};
function btWhole(v){ return isFinite(v) && v > 0 ? Math.ceil(v - 1e-9) : 0; }
document.addEventListener('change', e => {
  if(!e.target || e.target.id !== 'bkPreset') return;
  const p = BK_PRESET[e.target.value]; if(!p) return;
  ['bkL', 'bkW', 'bkH'].forEach((id, i) => { if($(id)) $(id).value = p[i]; });
});
document.addEventListener('input', e => {
  if(!e.target || !['bkL', 'bkW', 'bkH'].includes(e.target.id) || !$('bkPreset')) return;
  const p = BK_PRESET[$('bkPreset').value];
  if(p && ['bkL', 'bkW', 'bkH'].some((id, i) => get(id) !== p[i])) $('bkPreset').value = 'custom';
});
function btMortar(dry, r){ return {kg: dry / (1 + r) * 1440, sand: dry * r / (1 + r)}; }
function brickCalc(){
  if(!$('bkL')) return;
  const L = get('bkL') / 100, W = get('bkW') / 100, H = get('bkH') / 100, j = Math.max(0, get('bkJoint')) / 1000;
  const one = $('bkThick') && $('bkThick').value === 'one';
  const area = get('bkLen') * get('bkHt') - get('bkOpen');
  const ok = L > 0 && W > 0 && H > 0 && area > 0;
  const per = ok ? 1 / ((L + j) * (H + j)) * (one ? (L + j) / (W + j) : 1) : NaN;
  const n = area * per, waste = Math.max(0, get('bkWaste')) / 100, total = btWhole(n * (1 + waste));
  const wet = ok ? Math.max(0, area * (one ? L : W) - n * L * W * H) : NaN;
  const r = parseFloat($('bkMix').value) || 4, m = btMortar(wet * 1.33, r), price = get('bkPrice');
  setT('bkCount', ok ? landFmt(total, 0) + ' ' + tr('btBricks') : '—');
  setT('bkPerM2', ok ? landFmt(per, 1) + ' ' + tr('btPerM2') : '—');
  setT('bkArea', ok ? landFmt(area, 2) + ' m²' : '—');
  setT('bkMortar', ok ? landFmt(wet, 3) + ' m³' : '—');
  setT('bkCement', ok ? landFmt(m.kg, 0) + ' ' + tr('btKg') + ' · ' + btWhole(m.kg / 50) + ' ' + tr('btBags50') : '—');
  setT('bkSand', ok ? landFmt(m.sand, 2) + ' m³' : '—');
  setT('bkCost', ok && price > 0 ? money(total / 1000 * price) : '—');
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const id = (e.target && e.target.id) || '';
  if(/^sleep/.test(id)) sleepCalc(); else if(/^rom/.test(id)) romanCalc(); else if(/^nb/.test(id)) nbCalc();
  else if(/^pf/.test(id)) pfCalc(); else if(/^dur/.test(id)) durCalc(); else if(/^tw/.test(id)) twCalc(); else if(/^tm/.test(id)) tmCalc(); else if(/^wk/.test(id)) wkCalc(); else if(/^pw/.test(id) && id !== 'pwOut') pwGo();
}));
function u15Tr(box, k){ const e = document.querySelector('#' + box + ' [data-tr="' + k + '"]'); return e ? e.textContent : k; }
function u15D(id){ const e = $(id); if(!e || !e.value) return NaN; const p = e.value.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function u15Fmt(ms, wd){ const l = pageLangCode(), o = {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'}; if(wd) o.weekday = 'long';
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : l === 'en' ? 'en-GB' : l + '-u-ca-gregory-nu-latn', o).format(new Date(ms)); } catch(_) { return new Date(ms).toISOString().slice(0, 10); } }
function u15Today(){ const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
function pftCalc(){
  if(!$('pft')) return; const ids = ['pftL', 'pftK', 'pftR', 'pftE'], N = uxV('pftN'), P = uxV('pftP'), W = uxV('pftW'), T = uxV('pftT');
  if(!(N > 0 && N < 1e8 && P >= 1 && W > 0 && W < 100 && T > 0)) return uxDash(ids);
  const pal = Math.ceil(N / P - 1e-9), kg = N * W;
  setT('pftL', uxN(pal, 0)); setT('pftK', u2F(kg / 1000, 1)); setT('pftR', uxN(Math.ceil(kg / 1000 / T - 1e-9), 0)); setT('pftE', uxN(Math.round(pal * P - N), 0));
}
const U16_CEM = {I: [4, 0.85], III: [2.3, 0.92]};
function gkxCalc(){
  if(!$('gkx')) return; const ids = ['gkxS', 'gkxP', 'gkxT'], F = uxV('gkxF'), D = uxV('gkxD'), c = U16_CEM[$('gkxC').value];
  if(!(c && F > 0 && F < 1e5 && D >= 1 && D <= 365)) return uxDash(ids);
  const p = D / (c[0] + c[1] * D);
  setT('gkxS', u2F(F * p, 1)); setT('gkxP', u2F(p * 100, 1) + ' %'); setT('gkxT', u2F(c[0] * 0.7 / (1 - c[1] * 0.7), 1));
}
function kmxCalc(){
  if(!$('kmx')) return; const ids = ['kmxC', 'kmxI', 'kmxM'], s0 = uxV('kmxS'), um = $('kmxU').value === 'u', A = uxV('kmxA'), W = uxV('kmxW'), H = uxV('kmxH'), f = $('kmxX').value === 'f';
  const s = um ? s0 / 88.42 : s0;
  if(!(s > 0.05 && s < 30 && A >= 18 && A < 120 && W > 20 && W < 400)) return uxDash(ids);
  const k = (140 - A) / (72 * s) * (f ? 0.85 : 1);
  setT('kmxC', uxN(Math.round(k * W), 0)); setT('kmxM', u2F(s, 2));
  if(H > 120 && H < 250){ const ibw = (f ? 45.5 : 50) + 2.3 * (H - 152.4) / 2.54; setT('kmxI', ibw > 0 ? uxN(Math.round(k * Math.min(W, ibw)), 0) : '—'); } else setT('kmxI', '—');
}
function sbxCalc(){
  if(!$('sbx')) return; const ids = ['sbxDue', 'sbxL', 'sbxG'], t = u15D('sbxD'), e = +$('sbxE').value;
  if(isNaN(t) || !(e >= 2 && e <= 7)) return uxDash(ids);
  const due = t + (266 - e) * 864e5, lmp = due - 280 * 864e5, g = Math.round((u15Today() - lmp) / 864e5);
  setT('sbxDue', u15Fmt(due, true)); setT('sbxL', u15Fmt(lmp, false));
  setT('sbxG', g < 0 || g > 300 ? '—' : uxN(Math.floor(g / 7), 0) + ' ' + u15Tr('sbx', 'w') + ' ' + uxN(g % 7, 0) + ' ' + u15Tr('sbx', 'd'));
}
const U16_CALCS = {pft: pftCalc, gkx: gkxCalc, kmx: kmxCalc, sbx: sbxCalc};
function u16All(){ Object.values(U16_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(pft|gkx|kmx|sbx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U16_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u16All);
document.addEventListener('DOMContentLoaded', u16All);
