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
function todayUTC(){ const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12)); }
function spUnitFields(selId){
  const sel = $(selId); if(!sel) return 'metric';
  document.querySelectorAll('[data-unit^="' + selId + ':"]').forEach(el => { el.hidden = el.dataset.unit.split(':')[1].split('|').indexOf(sel.value) < 0; });
  return sel.value;
}
function cnYear(date){
  if(!CN_YEAR) return null;
  const p = CN_YEAR.formatToParts(date).find(x => x.type === 'relatedYear');
  return p ? parseInt(p.value, 10) : null;
}
function agHijriDiff(a, b){
  const ah = toHijri(a), bh = toHijri(b); if(!ah || !bh) return null;
  let y = bh.y - ah.y, m = bh.m - ah.m, d = bh.d - ah.d;
  if(d < 0){ m -= 1; const pm = bh.m === 1 ? 12 : bh.m - 1, py = bh.m === 1 ? bh.y - 1 : bh.y; d += hijriMonthLength(py, pm); }
  if(m < 0){ y -= 1; m += 12; }
  return {y, m, d};
}
function agIso(dt){ return dt.toISOString().slice(0, 10); }
function agePageCalc(){
  if(!$('agBirth')) return;
  const to = $('agTo');
  if(to && !to.value) to.value = agIso(todayUTC());
  const ids = ['agYmd','agMonths','agWeeks','agDays','agHours','agNext','agWeekday','agHijri','agHAge','agXu'];
  const cal = $('agCal') ? spUnitFields('agCal') : 'g';
  if(cal === 'h' && $('agHy')){
    const hd = fromHijri(Math.round(get('agHy')), parseInt($('agHm').value, 10), Math.round(get('agHd')));
    if(!hd){ ids.forEach(id => setT(id, '—')); setT('agYmd', tr('agHBad')); return; }
    $('agBirth').value = agIso(hd);
  } else if($('agHy') && HJ_PARTS){
    /* keep the Hijri fields on the same date, so switching calendars never loses the entry */
    const a0 = parseDateInput('agBirth'), h = a0 && toHijri(a0);
    if(h && h.y >= 1343 && h.y <= 1500){ $('agHy').value = h.y; $('agHm').value = h.m; $('agHd').value = h.d; }
  }
  const a = parseDateInput('agBirth'), b = parseDateInput('agTo');
  if(!a || !b || b < a){ ids.forEach(id => setT(id, '—')); agSecond(a); return; }
  const r = ymdDiff(a, b), days = Math.round((b - a) / 864e5);
  const loc = pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale();
  setT('agYmd', fmtYMD(r));
  setT('agMonths', (r.y * 12 + r.m).toLocaleString(curLocale()));
  setT('agWeeks', fmtUnit(Math.floor(days / 7), 'agW') + ' · ' + fmtUnit(days % 7, 'eosD'));
  setT('agDays', days.toLocaleString(curLocale()));
  setT('agHours', (days * 24).toLocaleString(curLocale()));
  let nx = new Date(Date.UTC(b.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate(), 12));
  if(nx.getUTCMonth() !== a.getUTCMonth()) nx = new Date(Date.UTC(b.getUTCFullYear(), 2, 1, 12));      /* 29 Feb -> 1 Mar */
  if(nx < b) { nx = new Date(Date.UTC(b.getUTCFullYear() + 1, a.getUTCMonth(), a.getUTCDate(), 12)); if(nx.getUTCMonth() !== a.getUTCMonth()) nx = new Date(Date.UTC(b.getUTCFullYear() + 1, 2, 1, 12)); }
  const left = Math.round((nx - b) / 864e5);
  setT('agNext', left === 0 ? tr('agToday') : fmtUnit(left, 'eosD') + ' · ' + nx.toLocaleDateString(loc, {timeZone:'UTC', day:'numeric', month:'long', year:'numeric'}));
  setT('agWeekday', a.toLocaleDateString(loc, {timeZone:'UTC', weekday:'long'}));
  if($('agHijri')){
    const hr = HJ_PARTS ? agHijriDiff(a, b) : null;
    setT('agHijri', HJ_PARTS && toHijri(a) ? fmtHijri(a) : '—');
    setT('agHAge', hr ? fmtYMD(hr) : '—');
  }
  if($('agXu')){ const ca = cnYear(a), cb = cnYear(b); setT('agXu', ca && cb ? tr('agXuN').replace('{n}', cb - ca + 1) : '—'); }
  agSecond(a);
}
function agSecond(a){
  if(!$('agBirth2') || !$('agDiff')) return;
  const c = parseDateInput('agBirth2'), row = $('agDiff').closest('.rrow');
  if(row) row.hidden = !c;
  if(!c || !a){ setT('agDiff', '—'); return; }
  const x = a <= c ? a : c, y = a <= c ? c : a, dd = Math.round((y - x) / 864e5);
  setT('agDiff', dd === 0 ? tr('agSame') : fmtYMD(ymdDiff(x, y)) + ' (' + fmtUnit(dd, 'eosD') + ') — ' + tr(a < c ? 'agOlder1' : 'agOlder2'));
}
document.addEventListener('click', e => {
  const bt = e.target && e.target.closest ? e.target.closest('[data-agto]') : null;
  if(!bt || !$('agTo')) return;
  const t = todayUTC(), y = t.getUTCFullYear(), k = bt.getAttribute('data-agto');
  let d = t;
  if(k === 'oct1'){ d = new Date(Date.UTC(y, 9, 1, 12)); if(d < t) d = new Date(Date.UTC(y + 1, 9, 1, 12)); }
  else if(k === 'dec31') d = new Date(Date.UTC(y, 11, 31, 12));
  else if(k === 'jan1') d = new Date(Date.UTC(y + 1, 0, 1, 12));
  $('agTo').value = agIso(d);
  agePageCalc();
});
function ageQuick(){
  var box = document.getElementById('ageQ'), b = document.getElementById('agQb'), y = document.getElementById('agQy'), r = document.getElementById('agQr');
  if(!box || !b || !y || !r) return null;
  var by = parseInt(b.value, 10), ty = parseInt(y.value, 10);
  if(!(by > 0) || !(ty > 0)){ r.textContent = ''; return null; }
  var a = ty - by;
  if(a < 0){ r.textContent = box.getAttribute('data-n'); return null; }
  r.textContent = box.getAttribute('data-t').split('{y}').join(String(ty)).split('{a}').join(String(a)).split('{b}').join(String(Math.max(a - 1, 0)));
  return a;
}
document.addEventListener('input', function(e){ var t = e.target; if(t && (t.id === 'agQb' || t.id === 'agQy')) ageQuick(); });
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ageQuick); else ageQuick();
