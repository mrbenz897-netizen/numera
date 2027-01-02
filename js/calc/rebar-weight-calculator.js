/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function rebarCalc(){
  if(!$('rbDia')) return;
  const d = parseFloat($('rbDia').value) || 0, len = get('rbLen'), n = get('rbCount'), price = get('rbPrice');
  const kgm = Math.PI / 4 * d * d * 7850 / 1e6, bar = kgm * len, total = bar * n;
  const ok = d > 0 && len > 0 && n > 0;
  const f = (v, dd) => isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: dd, maximumFractionDigits: dd}) : '—';
  setT('rbKgm', d > 0 ? f(kgm, 3) + ' ' + tr('rbKgPerM') : '—');
  setT('rbBar', d > 0 && len > 0 ? f(bar, 2) + ' ' + tr('rbKg') : '—');
  setT('rbTotal', ok ? f(total, 2) + ' ' + tr('rbKg') : '—');
  setT('rbTons', ok ? f(total / 1000, 3) + ' ' + tr('rbTon') : '—');
  setT('rbPerTon', d > 0 && len > 0 ? f(1000 / bar, 1) + ' ' + tr('rbBars') : '—');
  setT('rbMeters', ok ? f(len * n, 1) + ' ' + tr('rbM') : '—');
  setT('rbCost', ok && price > 0 ? money(total / 1000 * price) : '—');
  rlCalc();
}
function rlCalc(){
  const box = $('rlList'); if(!box) return;
  const allow = $('rlAllow') && $('rlAllow').value !== '' ? get('rlAllow') : 0, price = get('rbPrice');
  const f = (v, dd) => isFinite(v) ? v.toLocaleString(pageLangCode() === 'ar' ? 'en-US' : curLocale(), {minimumFractionDigits: dd, maximumFractionDigits: dd}) : '—';
  let net = 0, n = 0, bad = false;
  box.querySelectorAll('.rl-line').forEach(r => {
    const d = parseFloat(r.querySelector('.rlD').value), L = parseFloat(r.querySelector('.rlL').value), c = parseFloat(r.querySelector('.rlN').value);
    if(isNaN(L) && isNaN(c)) return;
    if(!(d > 0) || !(L >= 0) || !(c >= 0)){ bad = true; return; }
    net += Math.PI / 4 * d * d * 7850 / 1e6 * L * c; n++;
  });
  if(bad || !n || !(allow >= 0) || allow > 100){ ['rlNet','rlExtra','rlTotal','rlTons','rlCost'].forEach(id => setT(id, '—')); return; }
  const extra = net * allow / 100, total = net + extra;
  setT('rlNet', f(net, 1) + ' ' + tr('rbKg')); setT('rlExtra', f(extra, 1) + ' ' + tr('rbKg'));
  setT('rlTotal', f(total, 1) + ' ' + tr('rbKg')); setT('rlTons', f(total / 1000, 3) + ' ' + tr('rbTon'));
  setT('rlCost', price > 0 ? money(total / 1000 * price) : '—');
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-rlist]') : null;
  if(!t || !$('rlLines')) return;
  const list = $('rlLines');
  if(t.dataset.rlist === 'add'){
    const rows = list.querySelectorAll('.rl-line'); if(rows.length >= 30) return;
    const last = rows[rows.length - 1], k = (parseInt(list.dataset.n || rows.length, 10) || rows.length) + 1;
    list.dataset.n = k;
    const row = last.cloneNode(true), sel = row.querySelector('.rlD');
    sel.id = 'rlD' + k; sel.value = last.querySelector('.rlD').value;
    row.querySelectorAll('input').forEach(inp => { const c = inp.classList.contains('rlL') ? 'rlL' : 'rlN'; inp.id = c + k; inp.value = c === 'rlL' ? '12' : ''; inp.defaultValue = inp.value; });
    list.appendChild(row); row.querySelector('.rlN').focus();
  } else if(t.dataset.rlist === 'del'){
    const row = t.closest('.rl-line');
    if(list.querySelectorAll('.rl-line').length > 1) row.remove();
    else row.querySelectorAll('input').forEach(inp => { inp.value = ''; });
  }
  rlCalc();
});
