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
document.addEventListener('numera:languagechange', () => { if(!$('fx')) return; ['fxFrom', 'fxTo'].forEach(id => fxFill($(id))); calcFx(); });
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
