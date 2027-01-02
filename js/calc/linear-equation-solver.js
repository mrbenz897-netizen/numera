/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
const FX_PEG = {SAR: [3.75, 'sama'], AED: [3.6725, 'cbuae'], QAR: [3.64, 'qcb'], BHD: [0.376, 'cbb'], OMR: [1 / 2.6008, 'cbo'], JOD: [0.709, 'cbj']};
const FX_ECB_CODES = ['AUD','BRL','CAD','CHF','CNY','CZK','DKK','GBP','HKD','HUF','IDR','ILS','INR','ISK','JPY','KRW','MXN','MYR','NOK','NZD','PHP','PLN','RON','SEK','SGD','THB','TRY','USD','ZAR'];
const FX_DEF = {en: ['USD', 'EUR'], ar: ['USD', 'SAR'], de: ['EUR', 'USD'], fr: ['EUR', 'USD'], es: ['EUR', 'USD'], pt: ['USD', 'BRL'], zh: ['USD', 'CNY'], ru: ['USD', 'EUR']};
const FX_T = {
 en: {ecb: 'ECB reference rate of {d}', peg: 'fixed rate {r} per US dollar ({b})', er: 'ExchangeRate-API, updated {d}', cross: 'Cross rate calculated by Calcrely.', usd: 'US dollar (base)',
      load: 'Loading more currencies…', ok: '{n} more currencies added. Rates by ExchangeRate-API.', fail: 'More currencies are not available right now. The main list above still works.', grp: 'More currencies (ExchangeRate-API)',
      stale: 'Note: these rates are from {d}. Check a current source before relying on them.', wait: 'Loading rates…', off: 'Rates could not be loaded. Please reload the page.', need: 'This link uses a currency from the extended list. Press “More currencies” to load it.'},
 ar: {ecb: 'سعر البنك المركزي الأوروبي المرجعي بتاريخ {d}', peg: 'سعر ثابت {r} لكل دولار أمريكي ({b})', er: 'ExchangeRate-API، آخر تحديث {d}', cross: 'السعر المتقاطع محسوب بواسطة Calcrely.', usd: 'الدولار الأمريكي (الأساس)',
      load: 'جارٍ تحميل عملات إضافية…', ok: 'أُضيفت {n} عملة. الأسعار من ExchangeRate-API.', fail: 'العملات الإضافية غير متاحة الآن. القائمة الأساسية أعلاه تعمل كالمعتاد.', grp: 'عملات إضافية (ExchangeRate-API)',
      stale: 'تنبيه: هذه الأسعار بتاريخ {d}. تحقّق من مصدر حديث قبل الاعتماد عليها.', wait: 'جارٍ تحميل الأسعار…', off: 'تعذّر تحميل الأسعار. أعد تحميل الصفحة.', need: 'هذا الرابط يستخدم عملة من القائمة الإضافية. اضغط «عملات إضافية» لتحميلها.'},
 de: {ecb: 'EZB-Referenzkurs vom {d}', peg: 'Festkurs {r} je US-Dollar ({b})', er: 'ExchangeRate-API, aktualisiert {d}', cross: 'Kreuzkurs von Calcrely berechnet.', usd: 'US-Dollar (Basis)',
      load: 'Weitere Währungen werden geladen…', ok: '{n} weitere Währungen hinzugefügt. Kurse von ExchangeRate-API.', fail: 'Weitere Währungen sind gerade nicht verfügbar. Die Hauptliste oben funktioniert weiterhin.', grp: 'Weitere Währungen (ExchangeRate-API)',
      stale: 'Hinweis: Diese Kurse stammen vom {d}. Prüfen Sie eine aktuelle Quelle, bevor Sie sich darauf verlassen.', wait: 'Kurse werden geladen…', off: 'Kurse konnten nicht geladen werden. Bitte laden Sie die Seite neu.', need: 'Dieser Link nutzt eine Währung aus der erweiterten Liste. Drücken Sie „Weitere Währungen“, um sie zu laden.'},
 fr: {ecb: 'taux de référence de la BCE du {d}', peg: 'taux fixe de {r} par dollar américain ({b})', er: 'ExchangeRate-API, mis à jour le {d}', cross: 'Taux croisé calculé par Calcrely.', usd: 'dollar américain (base)',
      load: 'Chargement d’autres devises…', ok: '{n} devises ajoutées. Taux fournis par ExchangeRate-API.', fail: 'Les autres devises ne sont pas disponibles pour le moment. La liste principale ci-dessus fonctionne toujours.', grp: 'Autres devises (ExchangeRate-API)',
      stale: 'Remarque : ces taux datent du {d}. Vérifiez une source à jour avant de vous y fier.', wait: 'Chargement des taux…', off: 'Impossible de charger les taux. Veuillez recharger la page.', need: 'Ce lien utilise une devise de la liste étendue. Appuyez sur « Autres devises » pour la charger.'},
 es: {ecb: 'tipo de referencia del BCE del {d}', peg: 'tipo fijo de {r} por dólar estadounidense ({b})', er: 'ExchangeRate-API, actualizado el {d}', cross: 'Tipo cruzado calculado por Calcrely.', usd: 'dólar estadounidense (base)',
      load: 'Cargando más monedas…', ok: 'Se añadieron {n} monedas. Tipos de ExchangeRate-API.', fail: 'Las monedas adicionales no están disponibles ahora. La lista principal de arriba sigue funcionando.', grp: 'Más monedas (ExchangeRate-API)',
      stale: 'Aviso: estos tipos son del {d}. Consulta una fuente actual antes de usarlos.', wait: 'Cargando tipos…', off: 'No se pudieron cargar los tipos. Vuelve a cargar la página.', need: 'Este enlace usa una moneda de la lista ampliada. Pulsa «Más monedas» para cargarla.'},
 pt: {ecb: 'taxa de referência do BCE de {d}', peg: 'taxa fixa de {r} por dólar americano ({b})', er: 'ExchangeRate-API, atualizado em {d}', cross: 'Taxa cruzada calculada pela Calcrely.', usd: 'dólar americano (base)',
      load: 'Carregando mais moedas…', ok: '{n} moedas adicionadas. Taxas da ExchangeRate-API.', fail: 'As moedas extras não estão disponíveis agora. A lista principal acima continua funcionando.', grp: 'Mais moedas (ExchangeRate-API)',
      stale: 'Aviso: estas taxas são de {d}. Confira uma fonte atual antes de usá-las.', wait: 'Carregando taxas…', off: 'Não foi possível carregar as taxas. Recarregue a página.', need: 'Este link usa uma moeda da lista ampliada. Toque em “Mais moedas” para carregá-la.'},
 zh: {ecb: '欧洲央行 {d} 参考汇率', peg: '固定汇率：1 美元 = {r}（{b}）', er: 'ExchangeRate-API，更新于 {d}', cross: '交叉汇率由 Calcrely 计算。', usd: '美元（基准）',
      load: '正在载入更多货币…', ok: '已添加 {n} 种货币。汇率来自 ExchangeRate-API。', fail: '更多货币暂时无法使用。上方的主要列表仍可正常使用。', grp: '更多货币（ExchangeRate-API）',
      stale: '注意：这些汇率的日期是 {d}。使用前请核对最新来源。', wait: '正在载入汇率…', off: '无法载入汇率，请刷新页面。', need: '此链接使用了扩展列表中的货币。请点击“更多货币”载入。'},
 ru: {ecb: 'справочный курс ЕЦБ на {d}', peg: 'фиксированный курс {r} за доллар США ({b})', er: 'ExchangeRate-API, обновлено {d}', cross: 'Кросс-курс рассчитан Calcrely.', usd: 'доллар США (база)',
      load: 'Загрузка других валют…', ok: 'Добавлено валют: {n}. Курсы от ExchangeRate-API.', fail: 'Другие валюты сейчас недоступны. Основной список выше работает.', grp: 'Другие валюты (ExchangeRate-API)',
      stale: 'Внимание: курсы на {d}. Сверьтесь с актуальным источником, прежде чем на них полагаться.', wait: 'Загрузка курсов…', off: 'Не удалось загрузить курсы. Обновите страницу.', need: 'В ссылке указана валюта из расширенного списка. Нажмите «Другие валюты», чтобы её загрузить.'}
};
const FX_BANK = {
 sama: {en: 'Saudi Central Bank', ar: 'البنك المركزي السعودي'}, cbuae: {en: 'Central Bank of the UAE', ar: 'مصرف الإمارات العربية المتحدة المركزي'},
 qcb: {en: 'Qatar Central Bank', ar: 'مصرف قطر المركزي'}, cbb: {en: 'Central Bank of Bahrain', ar: 'مصرف البحرين المركزي'},
 cbo: {en: 'Central Bank of Oman', ar: 'البنك المركزي العُماني'}, cbj: {en: 'Central Bank of Jordan', ar: 'البنك المركزي الأردني'}
};
const FX = {ecb: null, er: null, erDate: null, loading: false};
function fxL(){ return FX_T[pageLangCode()] ? pageLangCode() : 'en'; }
function fxT(k, v){ let s = FX_T[fxL()][k]; for(const x in (v || {})) s = s.replace('{' + x + '}', v[x]); return s; }
function fxLoc(){ return pageLangCode() === 'ar' ? 'ar-u-nu-latn' : curLocale(); }
function fxDate(iso){ try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}); } catch(_) { return iso; } }
function fxName(c){ try { const n = new Intl.DisplayNames([pageLangCode()], {type: 'currency'}).of(c); return n && n !== c ? n : ''; } catch(_) { return ''; } }
function fxPerUsd(c){
  if(c === 'USD') return 1;
  if(FX_PEG[c]) return FX_PEG[c][0];
  if(FX.ecb){ const u = FX.ecb.rates.USD; if(c === 'EUR') return 1 / u; if(FX.ecb.rates[c]) return FX.ecb.rates[c] / u; }
  if(FX.er && FX.er[c]) return FX.er[c];
  return null;
}
function fxSrcOf(c){
  if(c === 'USD') return '';
  if(FX_PEG[c]){ const b = FX_BANK[FX_PEG[c][1]]; return c + ': ' + fxT('peg', {r: (+FX_PEG[c][0].toFixed(6)).toLocaleString(fxLoc(), {maximumFractionDigits: 6}) + ' ' + c, b: b[fxL()] || b.en}); }
  if(c === 'EUR' || (FX.ecb && FX.ecb.rates[c])) return c + ': ' + fxT('ecb', {d: FX.ecb ? fxDate(FX.ecb.date) : '—'});
  if(FX.er && FX.er[c]) return c + ': ' + fxT('er', {d: FX.erDate || '—'});
  return '';
}
function fxBaseCodes(){ return [...new Set(['EUR', ...FX_ECB_CODES, ...Object.keys(FX_PEG)])].sort(); }
function fxOpt(c){ const o = document.createElement('option'); o.value = c; const n = fxName(c); o.textContent = n ? c + ' — ' + n : c; return o; }
function fxFill(sel){
  const keep = sel.value || sel.dataset.want || '';
  sel.innerHTML = '';
  fxBaseCodes().forEach(c => sel.appendChild(fxOpt(c)));
  if(FX.er){
    const base = new Set(fxBaseCodes()), g = document.createElement('optgroup'); g.label = fxT('grp');
    Object.keys(FX.er).filter(c => !base.has(c) && /^[A-Z]{3}$/.test(c)).sort().forEach(c => g.appendChild(fxOpt(c)));
    if(g.children.length) sel.appendChild(g);
  }
  if(keep && [...sel.options].some(o => o.value === keep)) sel.value = keep;
}
function calcFx(){
  const out = $('fxOut'); if(!out) return;
  const a = get('fxAmt'), f = $('fxFrom').value, t = $('fxTo').value, rf = fxPerUsd(f), rt = fxPerUsd(t);
  const note = $('fxSrc'), warn = $('fxStale');
  if(rf == null || rt == null){ out.textContent = '—'; setT('fxRate', '—'); setT('fxInv', '—'); note.textContent = FX.ecb === false ? fxT('off') : fxT('wait'); return; }
  const r = rt / rf, loc = fxLoc();
  const m = (v, c) => { try { return v.toLocaleString(loc, {style: 'currency', currency: c, currencyDisplay: 'code', maximumFractionDigits: Math.abs(v) < 1 && v ? 6 : undefined}); } catch(_) { return num(v) + ' ' + c; } };
  const s6 = v => v.toLocaleString(loc, {maximumSignificantDigits: 6});
  out.textContent = m(a * r, t);
  setT('fxRate', '1 ' + f + ' = ' + s6(r) + ' ' + t);
  setT('fxInv', '1 ' + t + ' = ' + s6(1 / r) + ' ' + f);
  const src = [fxSrcOf(f), fxSrcOf(t)].filter(Boolean);
  if(src.length === 2 && src[0].slice(5) === src[1].slice(5)) src.splice(0, 2, f + ', ' + t + src[0].slice(3));   /* same source: "EUR, JPY: ECB reference rate of …" */
  const ecbDirect = FX.ecb && ((f === 'EUR' && FX.ecb.rates[t]) || (t === 'EUR' && FX.ecb.rates[f]));   /* ECB publishes EUR rates directly */
  note.textContent = ((src.length ? src.join(' · ') + '. ' : '') + (f !== t && f !== 'USD' && t !== 'USD' && !ecbDirect ? fxT('cross') : '')).trim();
  const age = FX.ecb ? (Date.now() - Date.parse(FX.ecb.date + 'T16:00:00Z')) / 864e5 : 0;
  const usesEcb = [f, t].some(c => c === 'EUR' || (FX.ecb && FX.ecb.rates[c] && c !== 'USD'));
  warn.hidden = !(usesEcb && age > 6); if(!warn.hidden) warn.textContent = fxT('stale', {d: fxDate(FX.ecb.date)});
}
function fxSwap(){ const f = $('fxFrom'), t = $('fxTo'), v = f.value; f.value = t.value; t.value = v; calcFx(); f.dispatchEvent(new Event('change', {bubbles: true})); }
function fxEmbedded(){ try { return window.top !== window.self || /[?&]embed=/.test(location.search); } catch(_) { return true; } }
async function fxMore(){
  const btn = $('fxMore'), st = $('fxMoreNote'); if(!btn || FX.loading || FX.er) return;
  if(fxEmbedded()){ btn.hidden = true; return; }      /* ExchangeRate-API terms: no redistribution — never inside a frame/widget */
  FX.loading = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); st.textContent = fxT('load');
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), 12000);
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', {signal: ctrl ? ctrl.signal : undefined, credentials: 'omit', referrerPolicy: 'no-referrer'});
    const d = await r.json();
    if(!r.ok || d.result !== 'success' || !d.rates || !(d.rates.EUR > 0)) throw new Error('data');
    FX.er = {}; for(const k in d.rates) if(d.rates[k] > 0 && isFinite(d.rates[k])) FX.er[k] = +d.rates[k];
    FX.erDate = new Date(d.time_last_update_unix * 1000).toLocaleDateString(fxLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
    const base = new Set(fxBaseCodes()), n = Object.keys(FX.er).filter(c => !base.has(c)).length;
    ['fxFrom', 'fxTo'].forEach(id => fxFill($(id)));
    st.textContent = fxT('ok', {n}); btn.hidden = true; $('fxCredit').hidden = false;
    calcFx();
  } catch(_) {
    FX.er = null; st.textContent = fxT('fail'); btn.disabled = false;
  } finally { clearTimeout(timer); FX.loading = false; btn.removeAttribute('aria-busy'); }
}
function fxInit(){
  const box = $('fx'); if(!box) return;
  const d = FX_DEF[pageLangCode()] || FX_DEF.en;
  ['fxFrom', 'fxTo'].forEach((id, i) => { const s = $(id); fxFill(s); s.value = d[i]; });
  $('fxSwap').addEventListener('click', fxSwap);
  if(fxEmbedded()) $('fxMore').hidden = true; else $('fxMore').addEventListener('click', fxMore);
  /* shared link that needs an extended-list currency -> tell the visitor how to load it */
  const m = /^#fx\/(.+)$/.exec(location.hash);
  if(m){ const q = new URLSearchParams(m[1]), base = new Set(fxBaseCodes());
    const want = ['fxFrom', 'fxTo'].filter(id => q.get(id) && !base.has(q.get(id)));
    want.forEach(id => { $(id).dataset.want = q.get(id); });
    if(want.length && !fxEmbedded()) $('fxMoreNote').textContent = fxT('need'); }
  calcFx();
  fetch('/fx-rates.json', {cache: 'no-cache'}).then(r => { if(!r.ok) throw 0; return r.json(); })
    .then(j => { if(!j || !j.rates || !(j.rates.USD > 0)) throw 0; FX.ecb = j; calcFx(); })
    .catch(() => { FX.ecb = false; calcFx(); });
}
document.addEventListener('DOMContentLoaded', fxInit);
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const m = /^(wtk|awc|les|dtf|mtc|sri|irc)[A-Z0-9]/.exec((e.target && e.target.id) || '');
  if(m) B7[m[1]]();
}));
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function u14S(x, d){ return (x > 0.0000001 ? '+' : '') + u2F(x, d); }
function bexCalc(){
  if(!$('bex')) return; const ids = ['bexB', 'bexT', 'bexD'], imp = $('bexU').value === 'i', h = uxV('bexH'), w = uxV('bexW'), t = uxV('bexT2');
  if(!(h > 0 && h < 400 && w > 0 && w < 2000 && t >= 10 && t <= 60)) return uxDash(ids);
  const b = imp ? 703 * w / (h * h) : w / Math.pow(h / 100, 2), tw = imp ? t * h * h / 703 : t * Math.pow(h / 100, 2);
  setT('bexB', u2F(b, 1)); setT('bexT', u2F(tw, 1)); setT('bexD', u14S(tw - w, 1));
}
function whxCalc(){
  if(!$('whx')) return; const ids = ['whxM', 'whxL', 'whxH'], h = uxV('whxHt');
  if(!(h > 0 && h < 400)) return uxDash(ids);
  setT('whxM', u2F(h * 0.5, 1)); setT('whxL', u2F(h * 0.4, 1)); setT('whxH', u2F(h * 0.6, 1));
}
function otxCalc(){
  if(!$('otx')) return; const ids = ['otxN', 'otxP', 'otxE'], r = uxV('otxR'), m = +$('otxM').value, h = uxV('otxH'), g = uxV('otxG');
  if(!(r > 0 && m > 0 && h >= 0 && h < 200 && g > 0)) return uxDash(ids);
  const extra = Math.max(0, g - r * h), n = extra / (r * m), tot = h + n;
  setT('otxN', u2F(n, 1)); setT('otxP', u2F(extra, 2)); setT('otxE', tot > 0 ? u2F(Math.max(g, r * h) / tot, 2) : '—');
}
function rtmCalc(){
  if(!$('rtm')) return; const ids = ['rtmP', 'rtmG', 'rtmN'], rent = uxV('rtmR'), ex = u13Opt('rtmE'), y = uxV('rtmY');
  if(!(rent > 0 && ex >= 0 && y > 0 && y < 100)) return uxDash(ids);
  const net = rent * 12 - ex; if(!(net > 0)) return uxDash(ids);
  const p = net / (y / 100);
  setT('rtmP', uxN(Math.round(p), 0)); setT('rtmG', u13Pct(rent * 12 / p * 100, 2)); setT('rtmN', u2F(net, 2));
}
function u14InvN(p){
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], lo = 0.02425;
  let q, r;
  if(p < lo){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if(p > 1 - lo){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function czxCalc(){
  if(!$('czx')) return; const ids = ['czxT', 'czxO', 'czxA'], c = uxV('czxC');
  if(!(c > 0 && c < 100)) return uxDash(ids);
  const a = 1 - c / 100;
  setT('czxT', u2F(u14InvN(1 - a / 2), 4)); setT('czxO', u2F(u14InvN(1 - a), 4)); setT('czxA', uxN(+a.toPrecision(6), 6));
}
function fexCalc(){
  if(!$('fex')) return; const ids = ['fexS', 'fexI', 'fexF', 'fexL'], B = uxV('fexB'), r = uxV('fexR'), f = u13Opt('fexP'), m = uxV('fexM'), P = uxV('fexPay');
  if(!(B > 0 && B < 1e9 && r >= 0 && r < 100 && f >= 0 && f < 50 && Number.isInteger(m) && m > 0 && m <= 60 && P > 0)) return uxDash(ids);
  const i = r / 1200; let b = B, I = 0;
  for(let k = 0; k < m && b > 0.005; k++){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; }
  const fee = B * f / 100;
  setT('fexS', u14S(I - fee, 2).replace(/^\+/, '')); setT('fexI', u2F(I, 2)); setT('fexF', u2F(fee, 2)); setT('fexL', u2F(Math.max(0, B + fee - P * m), 2));
}
function teyCalc(){
  if(!$('tey')) return; const ids = ['teyF', 'teyC'], y = uxV('teyY'), t = +$('teyT').value, s = u13Opt('teyS');
  if(!(y > 0 && y < 100 && t >= 0 && s >= 0 && t + s < 100)) return uxDash(ids);
  setT('teyF', u13Pct(y / (1 - t / 100), 2)); setT('teyC', u13Pct(y / (1 - (t + s) / 100), 2));
}
function upxCalc(){
  if(!$('upx')) return; const ids = ['upxH', 'upxP', 'upxQ', 'upxF']; let t = ($('upxU').value || '').trim();
  if(!t) return uxDash(ids);
  if(!/^[a-z][a-z0-9+.-]*:/i.test(t)) t = 'https://' + t;
  let u; try { u = new URL(t); } catch(_) { return uxDash(ids); }
  if(!u.hostname) return uxDash(ids);
  let n = 0; u.searchParams.forEach(() => n++);
  setT('upxH', u.hostname); setT('upxP', decodeURIComponent(u.pathname) || '/'); setT('upxQ', uxN(n, 0)); setT('upxF', u.hash ? u.hash.slice(1) : '—');
}
function lixCalc(){
  if(!$('lix')) return; const ids = ['lixP', 'lixA'], m1 = uxV('lixM1'), b1 = uxV('lixB1'), m2 = uxV('lixM2'), b2 = uxV('lixB2');
  if(![m1, b1, m2, b2].every(isFinite)) return uxDash(ids);
  if(Math.abs(m1 - m2) < 1e-12){ setT('lixP', '∥'); setT('lixA', uxN(0, 0) + '°'); return; }
  const x = (b2 - b1) / (m1 - m2), y = m1 * x + b1, den = 1 + m1 * m2;
  const ang = Math.abs(den) < 1e-12 ? 90 : Math.atan(Math.abs((m1 - m2) / den)) * 180 / Math.PI;
  const sep = ['de', 'fr', 'es', 'pt', 'ru'].includes(pageLangCode()) ? '; ' : ', ';
  setT('lixP', '\u2066(' + uxN(+x.toFixed(6), 4) + sep + uxN(+y.toFixed(6), 4) + ')\u2069'); setT('lixA', uxN(+ang.toFixed(6), 2) + '°');
}
function dhxCalc(){
  if(!$('dhx')) return; const ids = ['dhxP', 'dhxD', 'dhxC'], S = uxV('dhxS'), d = uxV('dhxDp'), c = u13Opt('dhxCp');
  if(!(S > 0 && S < 1e12 && d > 0 && d <= 100 && c >= 0 && c < 50)) return uxDash(ids);
  const p = S / ((d + c) / 100);
  setT('dhxP', uxN(Math.round(p), 0)); setT('dhxD', u2F(p * d / 100, 2)); setT('dhxC', u2F(p * c / 100, 2));
}
const U14_CALCS = {bex: bexCalc, whx: whxCalc, otx: otxCalc, rtm: rtmCalc, czx: czxCalc, fex: fexCalc, tey: teyCalc, upx: upxCalc, lix: lixCalc, dhx: dhxCalc};
function u14All(){ Object.values(U14_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(bex|whx|otx|rtm|czx|fex|tey|upx|lix|dhx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U14_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u14All);
document.addEventListener('DOMContentLoaded', u14All);
