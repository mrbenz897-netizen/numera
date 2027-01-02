/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
document.addEventListener('input', e => {
  const t = e.target; if(!t || (t.id !== 'zkGoldPrice' && t.id !== 'zkSilverPrice') || !t.dataset.liveVal) return;
  if(t.value !== t.dataset.liveVal){
    ['zkGoldPrice', 'zkSilverPrice'].forEach(id => { const el = $(id); if(el){ delete el.dataset.liveVal; delete el.dataset.liveCur; } });
    const note = $('zkLiveNote'); if(note) note.textContent = zkMsg('liveEdited');
  }
});
const TROY_OZ_G = 31.1034768;
const ZK_LIVE_TIMEOUT_MS = 10000;
function zkErr(code){ const e = new Error(code); e.zk = code; return e; }
function zkDate(d){
  if(!d || isNaN(d.getTime())) return zkMsg('liveNoTime');
  try { return d.toLocaleString(zkLang() === 'ar' ? 'ar-u-nu-latn' : curLocale(), {dateStyle: 'medium', timeStyle: 'short'}); }
  catch(_) { return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; }
}
function zkLiveParse(au, ag, fx, cur, now){
  const auP = Number(au && au.price), agP = Number(ag && ag.price);
  if(!(auP >= 100 && auP <= 100000) || !(agP >= 1 && agP <= 5000)) throw zkErr('data');
  let rate = 1, fxTime = null;
  if(cur !== 'USD'){
    if(!fx || typeof fx !== 'object' || !fx.rates || typeof fx.rates !== 'object' || (fx.result && fx.result !== 'success')) throw zkErr('data');
    if(!(cur in fx.rates)) throw zkErr('cur');
    rate = Number(fx.rates[cur]);
    if(!(rate > 0) || !isFinite(rate)) throw zkErr('data');
    fxTime = fx.time_last_update_unix ? new Date(fx.time_last_update_unix * 1000) : null;
    if(fxTime && isNaN(fxTime.getTime())) fxTime = null;
  }
  let auTime = au.updatedAt ? new Date(au.updatedAt) : null;
  if(auTime && isNaN(auTime.getTime())) auTime = null;
  const t = now || Date.now();
  const stale = !auTime || t - auTime.getTime() > 24 * 3600e3 || (cur !== 'USD' && (!fxTime || t - fxTime.getTime() > 48 * 3600e3));
  return {auP, agP, rate, auTime, fxTime, stale, gold: (auP / TROY_OZ_G * rate).toFixed(2), silver: (agP / TROY_OZ_G * rate).toFixed(2)};
}
async function zakatLivePrice(){
  const btn = $('zkLive'), note = $('zkLiveNote'), gp = $('zkGoldPrice'), sp = $('zkSilverPrice');
  if(!btn || !note || !gp || !sp || btn.disabled || fxEmbedded()) return;
  const cur = zkCur();
  btn.disabled = true; btn.setAttribute('aria-busy', 'true'); note.textContent = zkMsg('liveLoad');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; if(ctrl) ctrl.abort(); }, ZK_LIVE_TIMEOUT_MS);
  let raceTimer = null;          /* backup for browsers without AbortController; cleared in finally */
  const timeout = new Promise((_, rej) => { raceTimer = setTimeout(() => rej(zkErr('timeout')), ZK_LIVE_TIMEOUT_MS + 50); });
  const j = u => fetch(u, {cache: 'no-store', signal: ctrl ? ctrl.signal : undefined})
    .then(r => { if(!r.ok) throw zkErr('http'); return r.json().catch(() => { throw zkErr('data'); }); });
  try {
    if(typeof navigator !== 'undefined' && navigator.onLine === false) throw zkErr('offline');
    const [au, ag, fx] = await Promise.race([Promise.all([j('https://api.gold-api.com/price/XAU'), j('https://api.gold-api.com/price/XAG'),
      cur === 'USD' ? Promise.resolve(null) : j('https://open.er-api.com/v6/latest/USD')]), timeout]);
    if(zkCur() !== cur) throw zkErr('curChanged');
    const p = zkLiveParse(au, ag, fx, cur);
    const isTyped = el => el.value.trim() !== '' && el.value !== el.dataset.liveVal && (!!el.dataset.typed || el.value !== el.dataset.usdDefault);
    const gS = money(+p.gold), sS = money(+p.silver);
    let apply = true;
    if(isTyped(gp) || isTyped(sp)) apply = window.confirm(zkMsg('liveConfirm', {g: gS, s: sS}));
    const lines = [zkMsg('liveOk', {now: zkDate(new Date()), au: num(p.auP, 2), ag: num(p.agP, 2), d: zkDate(p.auTime)})];
    if(cur !== 'USD') lines.push(zkMsg('liveFx', {r: num(p.rate, 4), c: cur, fd: zkDate(p.fxTime)}));
    lines.push(zkMsg('liveRes', {g: gS, s: sS}));
    if(p.stale) lines.push(zkMsg('liveStale'));
    if(apply){
      gp.value = p.gold; sp.value = p.silver;
      gp.dataset.liveVal = p.gold; sp.dataset.liveVal = p.silver; gp.dataset.liveCur = sp.dataset.liveCur = cur;
      delete gp.dataset.typed; delete sp.dataset.typed;
    } else lines.push(zkMsg('liveKept'));
    note.textContent = lines.join(' ');
    if(cur !== 'USD'){   /* ExchangeRate-API open access requires this attribution link wherever its rates are shown */
      const a = document.createElement('a'); a.href = 'https://www.exchangerate-api.com'; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Rates By Exchange Rate API'; note.append(' ', a);
    }
    zakatCalc();
    try { if(apply && typeof window.gtag === 'function') window.gtag('event', 'live_price', {calculator_id: 'zakat', currency: cur}); } catch(_) {}
  } catch(e) {
    const code = (e && e.zk) || (timedOut || (e && e.name === 'AbortError') ? 'timeout' : (e instanceof TypeError ? 'net' : 'data'));
    note.textContent = zkMsg('liveErr_' + (timedOut && code !== 'curChanged' ? 'timeout' : code)) + ' ' + zkMsg('liveManual');
  } finally { clearTimeout(timer); clearTimeout(raceTimer); btn.disabled = false; btn.removeAttribute('aria-busy'); }
}
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#zkLive')) zakatLivePrice(); });
function zkLiveEmbedHide(){ const b = $('zkLive'); if(b && fxEmbedded()){ const box = b.closest('.zk-live') || b; box.style.display = 'none'; } }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zkLiveEmbedHide); else zkLiveEmbedHide();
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
function zkHawlCalc(){
  const inp = $('zkHawlStart'); if(!inp) return;
  const ids = ['zkHawlH', 'zkHawlEnd', 'zkHawlLeft'], none = () => ids.forEach(i => setT(i, '—'));
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inp.value || ''); if(!m) return none();
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)), h = toHijri(d); if(!h) return none();
  const end = fromHijri(h.y + 1, h.m, Math.min(h.d, hijriMonthLength(h.y + 1, h.m))); if(!end) return none();
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12), left = Math.round((end - today) / 864e5);
  const l = pageLangCode(), hf = x => { try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : l + '-u-ca-islamic-umalqura-nu-latn', {timeZone:'UTC', year:'numeric', month:'long', day:'numeric'}).format(x); } catch(_) { return fmtHijri(x); } };
  /* Arabic number agreement: 1 يوم واحد, 2 يومان, 3-10 أيام, 11+ يومًا */
  const days = n => l !== 'ar' ? String(n) : n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? n + ' أيام' : n + ' يومًا';
  setT('zkHawlH', hf(d)); setT('zkHawlEnd', fmtGreg(end) + ' — ' + hf(end));
  setT('zkHawlLeft', left > 0 ? tr('zkHawlN').replace('{n}', days(left)) : left === 0 ? tr('zkHawlToday') : tr('zkHawlDone').replace('{n}', days(-left)));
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
document.addEventListener('input', e => { const t = e.target; if(t && t.id && USD_PRICE_FIELDS.indexOf(t.id) >= 0) t.dataset.typed = '1'; });
function fxEmbedded(){ try { return window.top !== window.self || /[?&]embed=/.test(location.search); } catch(_) { return true; } }
