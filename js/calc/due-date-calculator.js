/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const DD_FORMS = {
  en: {d: {one: 'day', other: 'days'}, w: {one: 'week', other: 'weeks'}},
  de: {d: {one: 'Tag', other: 'Tage'}, w: {one: 'Woche', other: 'Wochen'}},
  fr: {d: {one: 'jour', other: 'jours'}, w: {one: 'semaine', other: 'semaines'}},
  es: {d: {one: 'día', other: 'días'}, w: {one: 'semana', other: 'semanas'}},
  pt: {d: {one: 'dia', other: 'dias'}, w: {one: 'semana', other: 'semanas'}},
  zh: {d: {other: '天'}, w: {other: '周'}},
  ru: {d: {one: 'день', few: 'дня', many: 'дней', other: 'дня'}, w: {one: 'неделя', few: 'недели', many: 'недель', other: 'недели'}},
  ar: {d: {zero: 'يوم', one: 'يوم', two: 'يومان', few: 'أيام', many: 'يومًا', other: 'يوم'}, w: {zero: 'أسبوع', one: 'أسبوع', two: 'أسبوعان', few: 'أسابيع', many: 'أسبوعًا', other: 'أسبوع'}}
};
function ddUnit(n, dec, kind){
  const l = pageLangCode(), F = DD_FORMS[l], shown = num(n, dec);
  if(!F || !isFinite(n)) return shown + ' ' + tr(kind === 'd' ? 'days' : 'weeks');
  let c = 'other';
  try { c = new Intl.PluralRules(l, {minimumFractionDigits: dec, maximumFractionDigits: dec}).select(Math.abs(Number(Math.abs(n).toFixed(dec)))); } catch(_) {}
  /* pt (CLDR "one" = 0 and 1) and es/en/de: only exactly 1 takes the singular */
  if(c === 'one' && (l === 'pt') && Math.abs(Number(n.toFixed(dec))) !== 1) c = 'other';
  const w = F[kind][c] || F[kind].other;
  return (l === 'ar' && c === 'two') ? w : shown + ' ' + w;
}
function dueDate(){
  if(!$('hdLmp')) return;
  const d=new Date($('hdLmp').value);
  if(isNaN(d)){ setT('hdResult', '—'); setT('hdWeeks', '—'); setT('hdGa', '—'); return; }   /* field emptied -> clear the old result */
  const lmp = d.getTime();
  /* optional cycle length (standalone page): due date = LMP + 280 days + (cycle − 28), as in the NHS due date calculator */
  let adj = 0;
  if($('hdCycle')){ const c = parseInt($('hdCycle').value, 10); if(c >= 20 && c <= 45) adj = c - 28; }
  d.setUTCDate(d.getUTCDate() + 280 + adj);
  setT('hdResult', d.toISOString().slice(0,10));
  const now=new Date();
  const weeks = Math.floor((d - now) / (7 * 86400000));
  setT('hdWeeks', weeks >= 0 ? ddUnit(weeks, 0, 'w') : tr('hdPassed'));   /* plural-aware (ar 25 أسبوعًا, ru 25 недель, en 1 week) */
  /* gestational age today (weeks + days), only for a plausible current pregnancy (0 … 300 days) */
  if($('hdGa')){
    const ga = Math.floor((todayUTC().getTime() - lmp) / 864e5) - adj;
    setT('hdGa', ga >= 0 && ga <= 300 ? ddUnit(Math.floor(ga / 7), 0, 'w') + ' + ' + ddUnit(ga % 7, 0, 'd') : '—');
  }
}
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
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
