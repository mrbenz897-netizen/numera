/* Calcrely AI Math Solver — page script (only loaded on ai-math-solver.html in each language).
   Text, photo (on-device OCR, editable before solving) and voice (browser speech recognition, started only on tap).
   Nothing is uploaded by this script; answers are computed in a Web Worker and verified before they are shown. */
(function () {
  'use strict';
  var root = document.getElementById('aims');
  if (!root) return;
  var LANG = (document.documentElement.lang || 'en').slice(0, 2);
  var T = __STRINGS__;
  var TOOLS = __TOOLS__;
  var FILLM = __FILL__;   // smart fill: calculator names + field labels of every language (from the real pages)
  var S = T[LANG] || T.en;
  function t(k, v) { var s = S[k] != null ? S[k] : (T.en[k] != null ? T.en[k] : k); if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BASE = '/solver/', VER = '1';
  var q = $('aimsQ'), go = $('aimsGo'), st = $('aimsSt'), out = $('aimsOut'), cam = $('aimsCam'), file = $('aimsFile'), mic = $('aimsMic'), clr = $('aimsClr'), unitSel = $('aimsAng');

  /* ---------- worker ---------- */
  var W = null, ready = false, pend = {}, seq = 0, queue = [];
  function boot() {
    if (W) return;
    try { W = new Worker(BASE + 'worker.js?v=' + VER); } catch (e) { W = null; status(t('st_noworker'), 'bad'); return; }
    W.onmessage = function (e) {
      var d = e.data || {};
      if (d.ready) { ready = true; queue.splice(0).forEach(function (f) { f(); }); return; }
      var p = pend[d.id]; if (!p) return; delete pend[d.id]; clearTimeout(p.to); p.cb(d.r);
    };
    W.onerror = function () { status(t('st_noworker'), 'bad'); };
  }
  function run(query, cb) {
    boot(); if (!W) return;
    var go1 = function () {
      var id = ++seq;
      pend[id] = { cb: cb, to: setTimeout(function () {     // runaway problem: restart the worker
        delete pend[id]; try { W.terminate(); } catch (e) { } W = null; ready = false; cb({ ok: false, code: 'timeout' });
      }, 20000) };
      W.postMessage({ id: id, q: query, lang: LANG, opt: { deg: unitSel ? unitSel.value !== 'rad' : true } });
    };
    if (ready) go1(); else queue.push(go1);
  }

  /* ---------- status ---------- */
  function status(msg, cls) { st.textContent = msg || ''; st.className = 'aims-st' + (cls ? ' ' + cls : ''); }

  /* ---------- intent → matching calculator ---------- */
  var UNITS = [[/\bkm\b|kilomet/, /mile|\bmi\b/, 'km-to-miles-converter.html'], [/\bkg\b|kilogram/, /\blb|pound/, 'kg-to-lbs-converter.html'],
    [/\bcm\b|centimet/, /inch|\bin\b/, 'cm-to-inches-converter.html'], [/\bcm\b|centimet/, /\bft\b|feet|foot/, 'cm-to-feet-converter.html'],
    [/\bft\b|feet|foot/, /\bm\b|met(er|re)/, 'feet-to-meters-converter.html'], [/\bg\b|gram/, /\boz\b|ounce/, 'grams-to-ounces-converter.html'],
    [/°c|celsius|degc/, /°f|fahrenheit|degf/, 'celsius-to-fahrenheit-converter.html'], [/m²|m2|sqm|square met/, /ft²|ft2|sqft|square f/, 'square-meters-to-square-feet-converter.html'],
    [/\bl\b|lit(er|re)/, /gal/, 'liters-to-gallons-converter.html'], [/km\/h|kmh|kph/, /mph/, 'kmh-to-mph-converter.html']];
  function toolFor(r, raw) {
    var s = String(raw).toLowerCase(), plain = (r.input || '').replace(/<[^>]+>/g, '').toLowerCase();
    if (r.tool) return r.tool;
    if (r.kind === 'units') { for (var i = 0; i < UNITS.length; i++) { var u = UNITS[i]; if ((u[0].test(plain) && u[1].test(plain))) return u[2]; } return ''; }
    if (r.kind === 'primes') return 'prime-factorization-calculator.html';
    if (r.kind === 'system') return 'linear-equation-solver.html';
    if (r.kind === 'number') {
      if (/\blcm|\bgcd|\bgcf|\bhcf|ppcm|pgcd|kgv|ggt|mcm|mcd|mmc|нок|нод|最小公倍|最大公约/.test(s)) return 'lcm-gcf-calculator.html';
      if (/log|ln\b|لوغاريتم/.test(s)) return 'log-calculator.html';
      if (/√|sqrt|جذر|wurzel|racine|raíz|raiz|корень|根/.test(s + plain)) return 'square-root-calculator.html';
      if (/sin|cos|tan|!/.test(plain)) return 'scientific-calculator.html';
      if (/\^|²|³/.test(s) || /<sup>/.test(r.input || '')) return 'exponent-calculator.html';
      if (/class="fr"/.test(r.input || '') && /class="fr"/.test((r.answers[0] || {}).h || '')) return 'fraction-calculator.html';
      return 'scientific-calculator.html';
    }
    return '';
  }
  function toolLink(p) {
    var nm = (TOOLS[p] || {})[LANG] || (TOOLS[p] || {}).en; if (!nm) return '';
    var href = (LANG === 'en' ? '/' : '/' + LANG + '/') + p;
    return '<p class="aims-tool">' + esc(t('tool')) + ' <a href="' + href + '">' + esc(nm) + ' →</a></p>';
  }

  /* ---------- render ---------- */
  var VER_K = { subst: 'v_subst', engines: 'v_engines', points: 'v_points', sample: 'v_points', numint: 'v_numint', numdiff: 'v_numdiff', numlim: 'v_numlim', rank: 'v_rank', back: 'v_back', product: 'v_product' };
  function ansLabel(a, many) {
    var k = 'a_' + a.k, lab = t(k);
    if (a.idx && many && (a.k === 'sol' || a.k === 'numeric' || a.k === 'periodic')) lab += ' ' + a.idx;
    return lab;
  }
  function render(r, raw) {
    if (!r || !r.ok) {
      var code = r ? r.code : 'parse', msg = t('e_' + code);
      if (code === 'words' && r.words) msg = t('e_words', { w: r.words.slice(0, 6).join(', ') });
      out.innerHTML = '<div class="aims-card aims-err" role="alert"><p>' + esc(msg) + '</p><p class="aims-tip">' + esc(t('tip')) + '</p></div>';
      out.hidden = false; status(''); return;
    }
    var h = '<div class="aims-card">';
    h += '<p class="aims-lbl">' + esc(t('readAs')) + '</p><div class="aims-in">' + r.input + '</div>';
    if (r.noteK) h += '<p class="aims-note">' + esc(t('n_' + r.noteK)) + '</p>';
    if (r.prime) h += '<p class="aims-note">' + esc(t('n_prime')) + '</p>';
    if (r.answers && r.answers.length) {
      h += '<p class="aims-lbl">' + esc(t('answer')) + '</p><ul class="aims-ans">';
      r.answers.forEach(function (a, i) {
        h += '<li><span class="aims-k">' + esc(ansLabel(a, r.answers.filter(function (z) { return z.k === a.k; }).length > 1)) + '</span><span class="aims-v">' + a.h + '</span>' +
          (a.copy ? '<button type="button" class="aims-copy" data-i="' + i + '" aria-label="' + esc(t('copy')) + '">' + esc(t('copy')) + '</button>' : '') + '</li>';
      });
      h += '</ul>';
    }
    if (r.extra && r.extra.length) h += '<ul class="aims-ans aims-extra">' + r.extra.map(function (x) { return '<li><span class="aims-v">' + x + '</span></li>'; }).join('') + '</ul>';
    if (r.verified && VER_K[r.verified]) h += '<p class="aims-ok">✓ ' + esc(t(VER_K[r.verified])) + '</p>';
    if (r.steps && r.steps.length) {
      h += '<details class="aims-steps" open><summary>' + esc(t('steps')) + '</summary><ol>';
      r.steps.forEach(function (s) {
        var lab = t('s_' + s.k);
        if (s.k === 'divide' && s.a) lab = t('s_divide', { a: '\u0000' });
        lab = esc(lab).replace('\u0000', s.a || '');
        h += '<li><span class="aims-sl">' + lab + '</span>' + (s.h ? '<span class="aims-sh">' + s.h + '</span>' : '') + '</li>';
      });
      h += '</ol></details>';
    }
    if (r.trig) h += '<p class="aims-tip">' + esc(t(r.deg === false ? 'trigRad' : 'trigDeg')) + '</p>';
    var tl = toolFor(r, raw); if (tl) h += toolLink(tl);
    h += '</div>';
    safeSet(out, h); out.hidden = false; status('');
    out.querySelectorAll('.aims-copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = r.answers[+b.getAttribute('data-i')].copy;
        var done = function () { b.textContent = t('copied'); setTimeout(function () { b.textContent = t('copy'); }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { });
        else { var ta = document.createElement('textarea'); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { } ta.remove(); }
      });
    });
  }
  function renderFill(fx) {   // a calculator request («loan 200k at 6.5% for 30 years»): open the tested calculator with the numbers typed in
    var m = FILLM[fx.p][LANG] || FILLM[fx.p].en, loc = LANG === 'ar' ? 'ar-u-nu-latn' : (LANG === 'en' ? 'en-US' : LANG), nf;
    try { nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 6 }); } catch (e) { nf = { format: String }; }
    var h = '<div class="aims-card aims-fill"><p class="aims-lbl">' + esc(t('f_lbl', { name: m.name })) + '</p><ul class="aims-ans">';
    fx.show.forEach(function (x) {
      var id = x[0], v = x[1], lab = m[id] || id, shown;
      if (x[2] === 'mode') shown = m['vtMode_' + v] || v;
      else shown = nf.format(+v) + (x[2] === 'pct' ? '%' : '');
      h += '<li><span class="aims-k">' + esc(lab) + '</span><span class="aims-v"><bdi dir="' + (x[2] === 'mode' ? 'auto' : 'ltr') + '">' + esc(shown) + '</bdi></span></li>';
    });
    h += '</ul><p class="aims-tool"><a class="aims-fill-go" href="' + esc(window.AIMSFILL.href(fx, LANG)) + '">' + esc(t('f_open')) + '</a></p><p class="aims-tip">' + esc(t('f_note')) + '</p></div>';
    safeSet(out, h); out.hidden = false; status('');
    try { if (typeof window.gtag === 'function') window.gtag('event', 'smart_fill', { calculator: fx.kind, site_language: LANG }); } catch (e) { }
  }
  function solve() {
    var v = q.value.trim();
    if (!v) { render({ ok: false, code: 'empty' }); q.focus(); return; }
    var fx = window.AIMSFILL && FILLM ? window.AIMSFILL.parse(v, LANG) : null;
    if (fx && FILLM[fx.p] && (FILLM[fx.p][LANG] || FILLM[fx.p].en)) { renderFill(fx); try { var u0 = new URL(location.href); u0.searchParams.set('q', v); history.replaceState(null, '', u0.pathname + u0.search); } catch (e) { } return; }
    status(ready ? t('st_solving') : t('st_loading'), 'busy'); go.disabled = true;
    run(v, function (r) { go.disabled = false; render(r, v); if (window.innerWidth < 760) out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    try { var u = new URL(location.href); u.searchParams.set('q', v); history.replaceState(null, '', u.pathname + u.search); } catch (e) { }
  }
  go.addEventListener('click', solve);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); solve(); } });
  q.addEventListener('focus', boot, { once: true });
  clr.addEventListener('click', function () { q.value = ''; out.hidden = true; out.innerHTML = ''; status(''); q.focus(); });
  if (unitSel) unitSel.addEventListener('change', function () { if (!out.hidden && q.value.trim()) solve(); });
  root.querySelectorAll('[data-ex]').forEach(function (b) {
    b.addEventListener('click', function () { q.value = b.getAttribute('data-ex'); solve(); });
  });

  /* 2 Jan 2027: answers are built as HTML; render only an allowlist of tags/attributes (defence in depth) */
  var OK_TAG = { DIV: 1, P: 1, UL: 1, OL: 1, LI: 1, SPAN: 1, I: 1, B: 1, EM: 1, STRONG: 1, SUP: 1, SUB: 1, BR: 1, BDI: 1, DETAILS: 1, SUMMARY: 1, A: 1, BUTTON: 1, SMALL: 1, CODE: 1 };
  function clean(root) {
    Array.prototype.slice.call(root.childNodes).forEach(function (n) {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|IMG|LINK|META)$/i.test(n.tagName)) { n.parentNode.removeChild(n); return; }
      clean(n);
      if (!OK_TAG[n.tagName]) { while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.parentNode.removeChild(n); return; }
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var k = a.name.toLowerCase();
        if (!/^(class|dir|href|role|type|open|title|lang|target|rel|data-[\w-]+|aria-[\w-]+)$/.test(k) || (k === 'href' && /^\s*(javascript|data|vbscript):/i.test(a.value))) n.removeAttribute(a.name);
      });
    });
  }
  function safeSet(el, html) { var tp = document.createElement('template'); tp.innerHTML = html; clean(tp.content); el.replaceChildren(tp.content); }
  /* ---------- photo: on-device OCR (tesseract.js, self-hosted) ---------- */
  var ocrW = null;
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function otsu(hist, total) {
    var sum = 0, i; for (i = 0; i < 256; i++) sum += i * hist[i];
    var sumB = 0, wB = 0, best = 0, th = 127;
    for (i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; var wF = total - wB; if (!wF) break; sumB += i * hist[i]; var mB = sumB / wB, mF = (sum - sumB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; th = i; } }
    return th;
  }
  function prep(img) {   // grey → Otsu black/white → crop to the ink → scale so a text line is ~60–120 px high
    var maxS = 2000, sc = Math.min(1, maxS / Math.max(img.width, img.height));
    var w = Math.round(img.width * sc), hh = Math.round(img.height * sc);
    var c = document.createElement('canvas'); c.width = w; c.height = hh; var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, hh);
    var d = x.getImageData(0, 0, w, hh), p = d.data, n = w * hh, g = new Uint8Array(n), hist = new Array(256).fill(0), i;
    for (i = 0; i < n; i++) { var v = (p[i * 4] * 299 + p[i * 4 + 1] * 587 + p[i * 4 + 2] * 114) / 1000 | 0; g[i] = v; hist[v]++; }
    var th = otsu(hist, n), dark = 0; for (i = 0; i < n; i++) if (g[i] <= th) dark++;
    var inv = dark > n / 2;   // light text on a dark board
    var x0 = w, y0 = hh, x1 = 0, y1 = 0;
    for (i = 0; i < n; i++) {
      var ink = inv ? g[i] > th : g[i] <= th, b = ink ? 0 : 255;
      p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = b; p[i * 4 + 3] = 255;
      if (ink) { var xx = i % w, yy = (i / w) | 0; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    }
    x.putImageData(d, 0, 0);
    if (x1 <= x0 || y1 <= y0) return c;
    var pad = 20; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(hh - 1, y1 + pad);
    var cw = x1 - x0 + 1, ch = y1 - y0 + 1, k = ch < 100 ? 100 / ch : 1;
    var o = document.createElement('canvas'); o.width = Math.round(cw * k) + 60; o.height = Math.round(ch * k) + 60;
    var ox = o.getContext('2d'); ox.fillStyle = '#fff'; ox.fillRect(0, 0, o.width, o.height); ox.imageSmoothingEnabled = true;
    ox.drawImage(c, x0, y0, cw, ch, 30, 30, Math.round(cw * k), Math.round(ch * k));
    return o;
  }
  function tidy(s) {   // typical OCR slips in printed maths; the visitor still sees and edits the result
    s = s.replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join(', ');
    s = s.replace(/[“”"'`|]/g, '').replace(/—|–/g, '-').replace(/\s{2,}/g, ' ');
    s = s.replace(/(^|[\s(+\-=])[vV](?=\d)/g, '$1√');          // √144 read as v144
    var hasVar = /[a-wyz]/i.test(s.replace(/\b(of|sin|cos|tan|log|ln|sqrt)\b/gi, '')) || /=/.test(s);
    if (hasVar) s = s.replace(/(^|[^a-z])([a-z])(\d)(?![\d.])/gi, '$1$2^$3');   // lost superscript: x2 → x^2 (single letters only, never log10)
    s = s.replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 × ');
    return s.trim();
  }
  var MAX_BYTES = 15 * 1024 * 1024, MAX_PX = 40e6;   // 2 Jan 2027: refuse huge files before decoding them
  function ocr(fileObj) {
    if (!fileObj) return;
    if (fileObj.type && !/^image\//.test(fileObj.type)) { status(t('st_ocr_type'), 'bad'); return; }
    if (fileObj.size > MAX_BYTES) { status(t('st_ocr_big'), 'bad'); return; }
    status(t('st_ocr_load'), 'busy');
    var img = new Image(), url = URL.createObjectURL(fileObj);
    img.onload = function () {
      URL.revokeObjectURL(url);
      if ((img.naturalWidth || img.width) * (img.naturalHeight || img.height) > MAX_PX) { status(t('st_ocr_big'), 'bad'); return; }
      var canvas = prep(img);
      var p = window.Tesseract ? Promise.resolve() : loadScript(BASE + 'ocr/tesseract.min.js?v=' + VER);
      p.then(function () {
        if (ocrW) return ocrW;
        return (ocrW = window.Tesseract.createWorker('eng', 1, {
          workerPath: BASE + 'ocr/worker.min.js?v=' + VER, corePath: BASE + 'ocr/', langPath: BASE + 'ocr/', gzip: true, cacheMethod: 'write', cachePath: 'calcrely-ocr-' + VER,   // 2 Jan 2027: keep the unpacked model in IndexedDB so it is downloaded once, not revalidated every visit (listed on the privacy page)
          logger: function (m) { if (m && m.status === 'recognizing text') status(t('st_ocr', { p: Math.round((m.progress || 0) * 100) }), 'busy'); }
        }).then(function (w) { return w.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-=()[]./*%^,:<>×÷√²³π ' }).then(function () { return w; }); }));
      }).then(function (w) {
        status(t('st_ocr', { p: 0 }), 'busy');
        return w.recognize(canvas);
      }).then(function (res) {
        var txt = tidy(((res && res.data && res.data.text) || ''));
        if (!txt) { status(t('st_ocr_none'), 'bad'); return; }
        q.value = txt; q.focus(); out.hidden = true;
        status(t('st_ocr_done'), 'ok');
        boot();
      }).catch(function () { ocrW = null; status(t('st_ocr_fail'), 'bad'); });
    };
    img.onerror = function () { URL.revokeObjectURL(url); status(t('st_ocr_fail'), 'bad'); };
    img.src = url;
  }
  cam.addEventListener('click', function () { file.click(); });
  file.addEventListener('change', function () { ocr(file.files && file.files[0]); file.value = ''; });

  /* ---------- voice: browser speech recognition, only on tap ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var SRL = { en: 'en-US', ar: 'ar-SA', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-BR', ru: 'ru-RU', zh: 'zh-CN', hi: 'hi-IN' };
  if (!SR) { mic.hidden = true; }
  else {
    var rec = null, on = false;
    mic.hidden = false;
    mic.addEventListener('click', function () {
      if (on && rec) { rec.stop(); return; }
      try {
        rec = new SR(); rec.lang = SRL[LANG] || 'en-US'; rec.continuous = false; rec.interimResults = false; rec.maxAlternatives = 1;
      } catch (e) { mic.hidden = true; return; }
      var got = false;
      rec.onstart = function () { on = true; mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); status(t('st_mic'), 'busy'); boot(); };
      rec.onresult = function (e) { var r0 = e.results && e.results[0] && e.results[0][0]; if (r0 && r0.transcript) { got = true; q.value = r0.transcript.trim(); solve(); } };
      rec.onerror = function (e) {
        got = true;
        status(t(e.error === 'language-not-supported' ? 'st_mic_lang' : e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'st_mic_perm' : 'st_mic_err'), 'bad');
      };
      rec.onend = function () { on = false; mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); if (!got) status(t('st_mic_err'), 'bad'); };
      try { rec.start(); } catch (e) { status(t('st_mic_err'), 'bad'); }
    });
  }

  /* ---------- ?q= from the homepage box or a shared link ---------- */
  try {
    var sp0 = new URLSearchParams(location.search), q0 = sp0.get('q') || sp0.get('aimsQ');   // ?aimsQ= comes from the site-wide Share button
    if (q0) { q.value = q0.slice(0, 600); solve(); }
  } catch (e) { }
})();
