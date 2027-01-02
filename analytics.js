/* Calcrely analytics — Google Analytics 4 (G-V1Q1YTXX9R)
 * - Loads Google's script only after the first user interaction or ~3.5 s after the
 *   page has finished loading, so it never slows down the page or hurts PageSpeed.
 * - Consent Mode v2: visitors in the EEA, UK and Switzerland are measured WITHOUT
 *   analytics/ad cookies (cookieless pings) unless consent is granted later by a CMP.
 * - Honors Global Privacy Control (navigator.globalPrivacyControl).
 * - Never sends the numbers visitors type: only the calculator id that was used.
 * - Runs only on the production domain, so local tests never pollute the stats.
 * - Never runs inside calculators embedded on other websites (?embed=...).
 */
(function () {
  'use strict';
  var GA_ID = 'G-V1Q1YTXX9R';
  if (location.hostname !== 'calcrely.com') return;

  // Calculators embedded on other websites (?embed=<id>) never load Analytics:
  // we do not measure the visitors of other sites. Our own pages are not affected.
  try { if (new URLSearchParams(location.search).has('embed')) return; } catch (e) {}

  // Do not count automated browsers (test tools, headless crawlers, speed testers) so the
  // visitor numbers reflect real people only. Real browsers are never affected.
  try {
    var UA = navigator.userAgent || '';
    if (navigator.webdriver === true ||
        /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Lighthouse|PageSpeed|GTmetrix|bot\b|crawler|spider|slurp/i.test(UA)) return;
  } catch (e) {}

  // Owner opt-out: open any page once with ?notrack=1 to stop counting this browser
  // (stored on this device only); ?notrack=0 turns counting back on.
  try {
    var nt = new URLSearchParams(location.search).get('notrack');
    if (nt === '1') localStorage.setItem('calcrely-notrack', '1');
    else if (nt === '0') localStorage.removeItem('calcrely-notrack');
    if (localStorage.getItem('calcrely-notrack') === '1') return;
  } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var GPC = navigator.globalPrivacyControl === true;
  var CONSENT_REGIONS = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE',
    'IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  var DENIED = 'denied', GRANTED = 'granted';

  // Strict default for regions that require prior consent.
  gtag('consent', 'default', {
    ad_storage: DENIED, ad_user_data: DENIED, ad_personalization: DENIED,
    analytics_storage: DENIED, region: CONSENT_REGIONS
  });
  // Default everywhere else (analytics denied if the browser sends Global Privacy Control).
  gtag('consent', 'default', {
    ad_storage: GPC ? DENIED : GRANTED, ad_user_data: GPC ? DENIED : GRANTED,
    ad_personalization: GPC ? DENIED : GRANTED, analytics_storage: GPC ? DENIED : GRANTED
  });

  function siteLang() {
    var l = (document.documentElement && document.documentElement.lang) || '';
    if (!l) { try { l = localStorage.getItem('calcrely-lang') || localStorage.getItem('numera-lang') || ''; } catch (e) {} }
    return (l || 'en').slice(0, 5);
  }

  // Page address sent to Analytics: only utm_* campaign tags and the embed flag are kept;
  // anything else in the query string and the #fragment (shared calculator values) is removed.
  function cleanLocation() {
    var keep = [];
    try {
      new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_/.test(k) || k === 'embed') keep.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
    } catch (e) {}
    return location.origin + location.pathname + (keep.length ? '?' + keep.join('&') : '');
  }

  var loaded = false;
  var TRIGGERS = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'mousemove'];
  function load() {
    if (loaded) return;
    loaded = true;
    TRIGGERS.forEach(function (ev) { window.removeEventListener(ev, load, true); });
    gtag('js', new Date());
    gtag('set', 'user_properties', { site_language: siteLang() });
    gtag('config', GA_ID, { site_language: siteLang(), page_location: cleanLocation() });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  TRIGGERS.forEach(function (ev) {
    window.addEventListener(ev, load, { capture: true, passive: true });
  });
  function later() { setTimeout(load, 3500); }
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later);

  // Which calculators are used: one event per calculator per page view (no values sent).
  var used = {};
  function onUse(e) {
    var t = e.target;
    var calc = t && t.closest ? t.closest('.calc[id]') : null;
    if (!calc || used[calc.id]) return;
    used[calc.id] = true;
    load();
    gtag('event', 'calculator_use', { calculator_id: calc.id, site_language: siteLang() });
  }
  document.addEventListener('input', onUse, true);
  document.addEventListener('change', onUse, true);

  // Language switches made by visitors.
  document.addEventListener('numera:languagechange', function () {
    if (!loaded) return;
    gtag('set', 'user_properties', { site_language: siteLang() });
    gtag('event', 'language_change', { site_language: siteLang() });
  });
})();
