/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function fmtUnit(n, key){
  const f = String(tr(key)).split('|');
  if(f.length === 4){ if(n === 2) return f[1]; return n + ' ' + (n >= 3 && n <= 10 ? f[2] : n >= 11 ? f[3] : f[0]); }
  if(f.length === 3){ const a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]); }  /* ru: 1 / 2-4 / 5+ */
  if(f.length === 2) return n + ' ' + ((n === 1 || (n === 0 && pageLangCode() === 'fr')) ? f[0] : f[1]);
  return n + ' ' + f[0];
}
function fmtYMD(r){ return fmtUnit(r.y, 'eosY') + ' · ' + fmtUnit(r.m, 'eosM') + ' · ' + fmtUnit(r.d, 'eosD'); }
function pctFmt(n, d){ return num(n, d === undefined ? 2 : d) + '%'; }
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
function eosCalc(){
  if(!$('eosWage')) return;
  const wage = get('eosWage'), a = parseDateInput('eosStart'), b0 = parseDateInput('eosEnd');
  const unpaid = Math.max(0, Math.round(get('eosUnpaid')));
  const b = b0 ? new Date(b0.getTime() - unpaid * 864e5) : null;   /* unpaid leave beyond 20 days suspends the contract (art. 116) */
  const ids = ['eosLen','eosYears','eosFull','eosPct','eosDue'];
  if(!a || !b || isNaN(b.getTime()) || b <= a || !(wage > 0)){ ids.forEach(id => setT(id, '—')); setT('eosNote', ''); return; }
  const r = ymdDiff(a, b);
  const years = r.y + r.m / 12 + r.d / 365;
  const full = Math.min(years, 5) * wage / 2 + Math.max(years - 5, 0) * wage;
  let share = 1, note = 'eosNoteFull';
  if($('eosReason').value === 'art80'){ share = 0; note = 'eosNoteA80'; }
  else if($('eosReason').value === 'resign'){
    if(years < 2){ share = 0; note = 'eosNoteR0'; }
    else if(years <= 5){ share = 1 / 3; note = 'eosNoteR1'; }
    else if(years < 10){ share = 2 / 3; note = 'eosNoteR2'; }
    else { share = 1; note = 'eosNoteR3'; }
  }
  setT('eosLen', fmtYMD(r));
  setT('eosYears', num(years, 3));
  setT('eosFull', money(full));
  setT('eosPct', pctFmt(share * 100, share === 1 || share === 0 ? 0 : 2));
  setT('eosDue', money(full * share));
  setT('eosNote', tr(note) + (unpaid > 0 && $('eosUnpaid') ? ' ' + tr('eosNoteUnpaid').replace('{n}', unpaid) : ''));
}
