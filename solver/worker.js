/* Calcrely AI Math Solver — Web Worker. Everything runs on the visitor's device: no server, no key, nothing is sent. */
importScripts('math.js?v=1', 'nerdamer.js?v=1', 'core.js?v=1');
self.onmessage = function (e) {
  var d = e.data || {}, r;
  try { r = self.AIMS.solve(String(d.q || ''), d.lang || 'en', d.opt || {}); }
  catch (err) { r = { ok: false, code: 'parse' }; }
  self.postMessage({ id: d.id, r: r });
};
self.postMessage({ ready: true });
