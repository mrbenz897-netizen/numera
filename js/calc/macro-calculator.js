/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function macroCalc(){
  if(!$('macroWeight')) return;
  const w=get('macroWeight');
  const p=w*1.6, f=w*0.8, c=w*3;
  setT('macroProtein', Math.round(p) + ' ' + tr('unitG'));
  setT('macroFat', Math.round(f) + ' ' + tr('unitG'));
  setT('macroCarb', Math.round(c) + ' ' + tr('unitG'));
}
function msCalc(){
  if(!$('msKcal')) return;
  const k = get('msKcal'), p = get('msP'), f = get('msF'), c = 100 - p - f;
  if(!(k > 0) || p < 0 || f < 0 || c < 0){ ['msC','msGP','msGF','msGC'].forEach(id => setT(id, '—')); setT('msCheck', tr('msBad')); return; }
  const g = ' ' + tr('unitG');
  setT('msC', num(c, 0) + '%');
  setT('msGP', num(Math.round(k * p / 100 / 4), 0) + g);
  setT('msGF', num(Math.round(k * f / 100 / 9), 0) + g);
  setT('msGC', num(Math.round(k * c / 100 / 4), 0) + g);
  const inR = c >= 45 && c <= 65 && f >= 20 && f <= 35 && p >= 10 && p <= 35;
  setT('msCheck', tr(inR ? 'msIn' : 'msOut'));
}
const IH0 = [0n, 1n], ihF = (n, d) => b7Q(BigInt(n), BigInt(d)), ihPos = q => q[0] > 0n, ihCmp = (a, b) => { const x = a[0] * b[1] - b[0] * a[1]; return x > 0n ? 1 : x < 0n ? -1 : 0; };
function ihStr(q){ return q[0] === 0n ? '0' : q[1] === 1n ? q[0].toString() : q[0].toString() + '/' + q[1].toString(); }
function ihSolve(c){
  /* c: counts {hus, wiv, son, dau, ss, sd, fa, mo, gf, gmm, gmf, fb, fs, pb, ps, mb, ms, nf, np, uf, up, cf, cp}; returns {rows, kind, notes} with exact shares of the net estate */
  const R = [], add = (k, n, share, basis) => R.push({k, n, share, basis}), notes = [];
  const maleD = c.son + c.ss > 0, femD = c.dau + c.sd > 0, desc = maleD || femD, sibs = c.fb + c.fs + c.pb + c.ps + c.mb + c.ms;
  const B = {}; /* blocked flags */
  if(c.son) B.ss = 1;
  if(c.son || (c.dau >= 2 && !c.ss)) B.sd = 1;
  if(c.fa) B.gf = 1;
  if(c.mo){ B.gmm = 1; B.gmf = 1; }
  if(c.fa) B.gmf = 1;
  const gf = c.gf && !B.gf;
  if(maleD || c.fa){ ['fb', 'fs', 'pb', 'ps'].forEach(k => B[k] = 1); }
  if(desc || c.fa || gf){ B.mb = 1; B.ms = 1; }
  const sdLive = c.sd && !B.sd, femDL = c.dau > 0 || sdLive;
  const fsAsabaG = !B.fs && c.fs && !c.fb && femDL;                  /* full sisters residuary with daughters (Art. 20) */
  if(!B.pb && (c.fb || fsAsabaG)) B.pb = 1;
  if(!B.ps && (c.fb || fsAsabaG || (c.fs >= 2 && !c.pb))) B.ps = 1;  /* Art. 29 */
  const psAsabaG = !B.ps && c.ps && !c.pb && femDL && !c.fs;
  const sisAsaba = fsAsabaG || psAsabaG;
  const hiBlock = maleD || c.fa || gf || (c.fb && !B.fb) || (c.pb && !B.pb) || sisAsaba;
  const chain = ['nf', 'np', 'uf', 'up', 'cf', 'cp'];
  let prev = hiBlock; chain.forEach(k => { if(prev) B[k] = 1; else if(c[k]) prev = true; });
  /* fixed shares */
  if(c.hus) add('hus', 1, desc ? ihF(1, 4) : ihF(1, 2), 'f');
  if(c.wiv) add('wiv', c.wiv, desc ? ihF(1, 8) : ihF(1, 4), 'f');
  const res = []; /* residuary groups: {keys:[[k,n,units]], kind} in priority order; first one wins */
  if(c.son) res.push([['son', c.son, 2], ['dau', c.dau, 1]]);
  else if(c.dau) add('dau', c.dau, c.dau === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(c.ss && !B.ss) res.push([['ss', c.ss, 2], ['sd', sdLive ? c.sd : 0, 1]]);
  else if(sdLive) add('sd', c.sd, c.dau === 1 ? ihF(1, 6) : c.sd === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  let umar = false;
  if(c.fa){ if(desc) add('fa', 1, ihF(1, 6), maleD ? 'f' : 'fa'); if(!maleD) res.push([['fa', 1, 1]]); }
  if(c.mo){
    let m = desc || sibs >= 2 ? ihF(1, 6) : ihF(1, 3);
    if(c.fa && (c.hus || c.wiv) && !desc && sibs < 2){ umar = true; m = b7Mul(ihF(1, 3), b7Sub([1n, 1n], c.hus ? ihF(1, 2) : ihF(1, 4))); notes.push('u'); }
    add('mo', 1, m, 'f');
  }
  const gms = (c.gmm && !B.gmm ? 1 : 0) + (c.gmf && !B.gmf ? 1 : 0);
  if(c.gmm && !B.gmm) add('gmm', 1, ihF(1, 6 * gms), 'f');
  if(c.gmf && !B.gmf) add('gmf', 1, ihF(1, 6 * gms), 'f');
  const mm = (B.mb ? 0 : c.mb) + (B.ms ? 0 : c.ms);
  if(mm){ const q = mm === 1 ? ihF(1, 6) : ihF(1, 3); if(c.mb && !B.mb) add('mb', c.mb, b7Mul(q, ihF(c.mb, mm)), 'f'); if(c.ms && !B.ms) add('ms', c.ms, b7Mul(q, ihF(c.ms, mm)), 'f'); }
  if(!B.fs && c.fs && !c.fb && !fsAsabaG) add('fs', c.fs, c.fs === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  if(!B.ps && c.ps && !c.pb && !psAsabaG) add('ps', c.ps, c.fs === 1 ? ihF(1, 6) : c.ps === 1 ? ihF(1, 2) : ihF(2, 3), 'f');
  /* sibling residuary groups */
  const sibRes = [];
  if(!B.fb && c.fb) sibRes.push([['fb', c.fb, 2], ['fs', c.fs, 1]]);
  else if(fsAsabaG) sibRes.push([['fs', c.fs, 1]]);
  else if(!B.pb && c.pb) sibRes.push([['pb', c.pb, 2], ['ps', B.ps ? 0 : c.ps, 1]]);
  else if(psAsabaG) sibRes.push([['ps', c.ps, 1]]);
  /* grandfather (Art. 9, 21, 22) */
  let gfMode = '';
  if(gf){
    if(maleD) add('gf', 1, ihF(1, 6), 'f');
    else if(sibRes.length) gfMode = 'muq';                                   /* shares with residuary siblings as a brother */
    else if(!B.fs && c.fs || !B.ps && c.ps) gfMode = 'rest';                 /* sisters with fixed shares: grandfather takes the rest */
    else { if(femD) add('gf', 1, ihF(1, 6), 'fa'); res.push([['gf', 1, 1]]); }
  }
  if(!gfMode) sibRes.forEach(g => res.push(g));
  chain.forEach(k => { if(c[k] && !B[k]) res.push([[k, c[k], 1]]); });
  let S = R.reduce((s, r) => b7Add(s, r.share), IH0), rem = b7Sub([1n, 1n], S);
  if(gfMode){
    notes.push('g'); const sixth = ihF(1, 6);
    if(gfMode === 'muq'){
      const g = sibRes[0], units = g.reduce((s, x) => s + x[1] * x[2], 0) + 2;
      let gs = ihPos(rem) ? b7Mul(rem, ihF(2, units)) : IH0;
      if(ihCmp(gs, sixth) < 0){ add('gf', 1, sixth, 'f'); res.push(g); }
      else { add('gf', 1, gs, 'a'); const left = b7Sub(rem, gs), u = units - 2; g.forEach(x => { if(x[1]) add(x[0], x[1], b7Mul(left, ihF(x[1] * x[2], u)), 'a'); }); }
    } else {
      if(ihCmp(rem, sixth) < 0) add('gf', 1, sixth, 'f'); else add('gf', 1, rem, 'a');
    }
    S = R.filter(r => r.basis !== 'a').reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], R.reduce((s, r) => b7Add(s, r.share), IH0));
  }
  /* mushtaraka (Art. 10): fixed shares exhaust the estate, full brother(s) would get nothing, 2+ maternal siblings share their third with them */
  if(mm >= 2 && !B.fb && c.fb && !ihPos(rem) && !gfMode){
    const heads = mm + c.fb + c.fs, third = ihF(1, 3);
    for(let i = R.length - 1; i >= 0; i--) if(R[i].k === 'mb' || R[i].k === 'ms') R.splice(i, 1);
    [['mb', B.mb ? 0 : c.mb], ['ms', B.ms ? 0 : c.ms], ['fb', c.fb], ['fs', c.fs]].forEach(([k, n]) => { if(n) add(k, n, b7Mul(third, ihF(n, heads)), 'm'); });
    for(let i = res.length - 1; i >= 0; i--) if(res[i][0][0] === 'fb') res.splice(i, 1);
    notes.push('m');
  }
  S = R.reduce((s, r) => b7Add(s, r.share), IH0); rem = b7Sub([1n, 1n], S);
  let kind = 'n';
  if(ihCmp(S, [1n, 1n]) > 0){ kind = 'awl'; R.forEach(r => r.share = b7Div(r.share, S)); rem = IH0; }
  else if(ihPos(rem)){
    const g = res.find(x => x.some(y => y[1] > 0));
    if(g){
      const units = g.reduce((s, x) => s + x[1] * x[2], 0);
      g.forEach(x => { if(!x[1]) return; const part = b7Mul(rem, ihF(x[1] * x[2], units)), have = R.find(r => r.k === x[0]);
        if(have){ have.share = b7Add(have.share, part); have.basis = 'fa'; } else add(x[0], x[1], part, 'a'); });
    } else {
      const blood = R.filter(r => r.k !== 'hus' && r.k !== 'wiv');
      if(blood.length){ const bs = blood.reduce((s, r) => b7Add(s, r.share), IH0); blood.forEach(r => { r.share = b7Add(r.share, b7Mul(rem, b7Div(r.share, bs))); r.basis = r.basis + 'r'; }); kind = 'radd'; }
      else if(R.length){ R.forEach(r => { r.share = b7Add(r.share, rem); r.basis = 'fr'; }); kind = 'sradd'; }
      else kind = 'none';
    }
  }
  /* blocked heirs that were entered */
  Object.keys(c).forEach(k => { if(c[k] && !R.some(r => r.k === k) && !['hus', 'wiv'].includes(k)) add(k, c[k], IH0, B[k] || (k === 'gf' && c.fa) ? 'b' : 'z'); });
  return {rows: R, kind, notes};
}
function inhCalc(){
  const box = $('inh'), tb = $('inhTable'); if(!box || !tb) return;
  const ids = ['inhNet', 'inhBeqOut', 'inhDist', 'inhCase'], msg = $('inhMsg');
  const v = id => { const e = $(id); if(!e) return 0; const s = String(e.value).trim(); return s === '' ? 0 : Number(s.replace(',', '.')); };
  const est = v('inhEstate'), debt = v('inhDebt'), fun = v('inhFuneral'), beq = v('inhBeq');
  const cnt = id => { const n = v(id); return Number.isInteger(n) && n >= 0 && n <= 99 ? n : NaN; };
  const sp = $('inhSpouse').value, c = {hus: sp === 'h' ? 1 : 0, wiv: sp === 'w' ? cnt('inhWives') : 0};
  b7Hide('inhWives', sp !== 'w');
  [['son', 'inhSons'], ['dau', 'inhDaus'], ['ss', 'inhSS'], ['sd', 'inhSD'], ['fa', 'inhFa'], ['mo', 'inhMo'], ['gf', 'inhGf'], ['gmm', 'inhGmm'], ['gmf', 'inhGmf'],
   ['fb', 'inhFB'], ['fs', 'inhFS'], ['pb', 'inhPB'], ['ps', 'inhPS'], ['mb', 'inhMB'], ['ms', 'inhMS'], ['nf', 'inhNF'], ['np', 'inhNP'], ['uf', 'inhUF'], ['up', 'inhUP'], ['cf', 'inhCF'], ['cp', 'inhCP']]
    .forEach(([k, id]) => c[k] = cnt(id));
  tb.textContent = '';
  if(![est, debt, fun, beq].every(x => isFinite(x) && x >= 0) || Object.values(c).some(x => !isFinite(x)) || (sp === 'w' && (c.wiv < 1 || c.wiv > 4))) return b4Fail(ids, msg, 'x');
  const net = est - fun - debt; if(net < 0) return b4Fail(ids, msg, 'd');
  const cap = $('inhBeqMode').value === 'all' ? net : net / 3, bq = Math.min(beq, cap), dist = net - bq;
  b4Ok(msg); setT('inhNet', money(net)); setT('inhBeqOut', money(bq) + (beq > cap + 1e-9 ? ' (' + (tb.dataset.cap || '≤ 1/3') + ')' : '')); setT('inhDist', money(dist));
  const out = ihSolve(c), K = tb.dataset, lab = k => {
    if(k === 'hus' || k === 'wiv') return $('inhSpouse').selectedOptions[0].textContent;
    const map = {son: 'inhSons', dau: 'inhDaus', ss: 'inhSS', sd: 'inhSD', fa: 'inhFa', mo: 'inhMo', gf: 'inhGf', gmm: 'inhGmm', gmf: 'inhGmf', fb: 'inhFB', fs: 'inhFS', pb: 'inhPB', ps: 'inhPS', mb: 'inhMB', ms: 'inhMS', nf: 'inhNF', np: 'inhNP', uf: 'inhUF', up: 'inhUP', cf: 'inhCF', cp: 'inhCP'};
    const l = document.querySelector('label[for="' + map[k] + '"]'); return l ? l.textContent : k; };
  setT('inhCase', (K['case' + out.kind] || out.kind) + out.notes.map(n => ' · ' + (K['note' + n] || n)).join(''));
  if(out.kind === 'none'){ msg.textContent = K.none || ''; return; }
  const lcm = out.rows.reduce((l, r) => { if(!ihPos(r.share)) return l; const d = b7Div(r.share, ihF(r.n, 1))[1]; let a = l, b = d; while(b){ [a, b] = [b, a % b]; } return l / a * d; }, 1n);
  const cols = (K.cols || 'Heir|No.|Share|Each|Amount|Each (amount)|Basis').split('|'), tbl = document.createElement('table'); tbl.className = 'eng-table';
  const hr = tbl.createTHead().insertRow(); cols.forEach(t => { const th = document.createElement('th'); th.textContent = t; hr.appendChild(th); });
  const body = tbl.createTBody(), bas = {f: K.bf, a: K.ba, fa: K.bfa, fr: K.bfr, far: K.bfr, ar: K.ba, m: K.bm, b: K.bb, z: K.bz};
  out.rows.forEach(r => {
    const tr = body.insertRow(), each = b7Div(r.share, ihF(r.n, 1)), pct = Number(r.share[0] * 1000000n / r.share[1]) / 10000, amt = dist * Number(r.share[0]) / Number(r.share[1]);
    [lab(r.k), String(r.n), ihStr(r.share) + (ihPos(r.share) ? ' (' + nwNum(pct, 2) + ' %)' : ''), ihPos(r.share) ? ihStr(each) + ' = ' + (each[0] * (lcm / each[1])).toString() + '/' + lcm.toString() : '0', money(amt), money(amt / r.n), bas[r.basis] || r.basis]
      .forEach((t, i) => { const td = tr.insertCell(); td.textContent = t; if(i > 0 && i < 6) td.dir = 'ltr'; });
    if(r.basis === 'b' || r.basis === 'z') tr.style.opacity = '.55';
  });
  const wrap = document.createElement('div'); wrap.style.overflowX = 'auto'; wrap.appendChild(tbl); tb.appendChild(wrap);
}
document.addEventListener('numera:languagechange', inhCalc);
window.addEventListener('DOMContentLoaded', inhCalc);
const B16US = {
  std: {2026: {s: 16100, j: 32200, m: 16100, h: 24150}, 2027: {s: 16600, j: 33200, m: 16600, h: 24925}},
  br: {2026: {s: [12400, 50400, 105700, 201775, 256225, 640600], j: [24800, 100800, 211400, 403550, 512450, 768700],
              m: [12400, 50400, 105700, 201775, 256225, 384350], h: [17700, 67450, 105700, 201750, 256200, 640600]},
       2027: {s: [12800, 52025, 109125, 208325, 264550, 661375], j: [25600, 104050, 218250, 416650, 529100, 793650],
              m: [12800, 52025, 109125, 208325, 264550, 396825], h: [18250, 69650, 109100, 208300, 264550, 661350]}},
  rates: [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37],
  roth: {2026: {s: [153000, 168000], j: [242000, 252000], m: [0, 10000]}, 2027: {s: [158000, 173000], j: [250000, 260000], m: [0, 10000]}}
};
function rthMax(yr, st, magi, comp, age){
  const base = 7500 + (age >= 50 ? 1100 : 0), l1 = Math.min(base, comp), r = B16US.roth[yr][st === 'ms' ? 's' : st];
  const l6 = r[1] - magi; if(l6 <= 0) return [0, 'none'];
  const l7 = r[1] - r[0]; if(l6 >= l7) return [l1, 'full'];
  const l9 = Math.max(200, Math.ceil(l1 * l6 / l7 / 10 - 1e-9) * 10); return [Math.min(l1, l9), 'part'];
}
function dpLoc(){ const lc = pageLangCode(); return lc === 'en' ? 'en-IN' : (lc === 'ar' ? 'ar-u-nu-latn' : nwLoc()); }
function dpF(x, d){ return new Intl.NumberFormat(dpLoc(), {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}).format(x); }
function pomCalc(){
  if(!$('pomP')) return;
  const ids = ['pomM', 'pomY', 'pomT', 'pomB'], msg = $('pomMsg');
  const P = b4In('pomP'), r = b4In('pomR'), mx = $('pomJ').value === 'j' ? 15e5 : 9e5;
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > mx) return b4Fail(ids, msg, mx === 9e5 ? 'ms' : 'mj');
  b4Ok(msg);
  const m = Math.round(P * r / 1200);
  setT('pomM', dpF(m)); setT('pomY', dpF(m * 12)); setT('pomT', dpF(m * 60)); setT('pomB', dpF(P + m * 60));
}
function nscCalc(){
  if(!$('nscP')) return;
  const ids = ['nscA', 'nscI', 'nscY1', 'nscY5'], msg = $('nscMsg');
  const P = b4In('nscP'), r = b4In('nscR');
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const A = P * Math.pow(1 + r / 100, 5), y1 = P * r / 100, y5 = P * Math.pow(1 + r / 100, 4) * r / 100;
  setT('nscA', dpF(Math.round(A))); setT('nscI', dpF(Math.round(A - P))); setT('nscY1', dpF(Math.round(y1))); setT('nscY5', dpF(Math.round(y5)));
}
function kvpCalc(){
  if(!$('kvpP')) return;
  const ids = ['kvpA', 'kvpI', 'kvpD'], msg = $('kvpMsg');
  if(!$('kvpS').value && !$('kvpS').dataset.t){ $('kvpS').dataset.t = 1; $('kvpS').value = new Date().toISOString().slice(0, 10); }
  const P = b4In('kvpP'), d = $('kvpS').value;
  if(!(P >= 1000) || P % 100 !== 0 || P > 1e10 || !/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return b4Fail(ids, msg, 'x');
  b4Ok(msg);
  const t = new Date(d + 'T00:00:00Z'); const day = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + 115);
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(day, last));
  setT('kvpA', dpF(P * 2)); setT('kvpI', dpF(P));
  setT('kvpD', new Intl.DateTimeFormat(dpLoc(), {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}).format(t));
}
function scsCalc(){
  if(!$('scsP')) return;
  const ids = ['scsQ', 'scsM', 'scsY', 'scsT', 'scsB'], msg = $('scsMsg');
  const P = b4In('scsP'), r = b4In('scsR');
  if(!(P >= 1000) || P % 1000 !== 0 || !(r > 0) || r > 20) return b4Fail(ids, msg, 'x');
  if(P > 3e6) return b4Fail(ids, msg, 'mx');
  b4Ok(msg);
  const q = Math.round(P * r / 400);
  setT('scsQ', dpF(q)); setT('scsM', dpF(Math.round(q / 3))); setT('scsY', dpF(q * 4)); setT('scsT', dpF(q * 20)); setT('scsB', dpF(P + q * 20));
}
['numera:languagechange', 'DOMContentLoaded'].forEach(ev => document.addEventListener(ev, () => { pomCalc(); nscCalc(); kvpCalc(); scsCalc(); }));
function u12Sup(n){ return String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
function u13Pct(x, d){ return u2F(x, d) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'); }
function u13Opt(id){ return $(id).value === '' ? 0 : uxV(id); }
function mcxCalc(){
  if(!$('mcx')) return; const ids = ['mcxK', 'mcxPP', 'mcxCP', 'mcxFP'], p = uxV('mcxP'), c = uxV('mcxC'), f = uxV('mcxF'), a = u13Opt('mcxA');
  if(![p, c, f, a].every(x => x >= 0 && x < 1e5)) return uxDash(ids);
  const k = 4 * p + 4 * c + 9 * f + 7 * a; if(!(k > 0)) return uxDash(ids);
  setT('mcxK', uxN(Math.round(k), 0)); setT('mcxPP', u13Pct(400 * p / k, 1)); setT('mcxCP', u13Pct(400 * c / k, 1)); setT('mcxFP', u13Pct(900 * f / k, 1));
}
function mnxCalc(){
  if(!$('mnx')) return; const ids = ['mnxM', 'mnxI', 'mnxT'], B = uxV('mnxB'), R = uxV('mnxR'), P = uxV('mnxP'), F = u13Opt('mnxF');
  if(!(B > 0 && B < 1e9 && R >= 0 && R < 100 && P > 0 && P <= 100 && F >= 0)) return uxDash(ids);
  const r = R / 1200; let b = B, m = 0, I = 0, T = 0;
  while(b > 0.005 && m < 1200){ const i = b * r, pay = Math.min(Math.max(b * P / 100, F), b + i); if(pay <= i + 1e-9 && b > 0.005) { m = 1200; break; } b = b + i - pay; I += i; T += pay; m++; }
  if(m >= 1200) return uxDash(ids);
  setT('mnxM', uxN(m, 0)); setT('mnxI', u2F(I, 2)); setT('mnxT', u2F(T, 2));
}
function wrxCalc(){
  if(!$('wrx')) return; const ids = ['wrxN', 'wrxX', 'wrxT'], A = uxV('wrxA'), F = +$('wrxF').value, S = u13Opt('wrxS');
  if(!(A > 0 && A < 1e10 && F >= 0 && S >= 0 && S < 20)) return uxDash(ids);
  const x = A * 0.10, t = A * (F + S) / 100 + x;
  setT('wrxN', u2F(A - t, 2)); setT('wrxX', u2F(x, 2)); setT('wrxT', u2F(t, 2));
}
function spxCalc(){
  if(!$('spx')) return; const ids = ['spxN', 'spxK', 'spxS'], P = uxV('spxP'), M = u13Opt('spxM'), C = u13Opt('spxC'), O = u13Opt('spxO'), T = u13Opt('spxT');
  if(!(P > 0 && P < 1e12 && M >= 0 && C >= 0 && C < 100 && O >= 0 && T >= 0 && T < 100)) return uxDash(ids);
  const k = P * C / 100, s = k + O + P * T / 100;
  setT('spxN', u2F(P - M - s, 2)); setT('spxK', u2F(k, 2)); setT('spxS', u2F(s, 2));
}
const U13_LAND = {m2: 1, ha: 10000, acre: 4046.8564224, feddan: 4200.83, dunam: 1000, sqft: 0.09290304};
function luxCalc(){
  if(!$('lux')) return; const ids = ['luxM', 'luxH', 'luxA', 'luxF', 'luxD', 'luxS'], v = uxV('luxV'), f = U13_LAND[$('luxU').value];
  if(!(v > 0 && v < 1e12 && f)) return uxDash(ids);
  const m = v * f;
  setT('luxM', uxN(m, 2)); setT('luxH', uxN(m / 1e4, 4)); setT('luxA', uxN(m / U13_LAND.acre, 4)); setT('luxF', uxN(m / U13_LAND.feddan, 4)); setT('luxD', uxN(m / 1000, 4)); setT('luxS', uxN(m / U13_LAND.sqft, 2));
}
function pgxCalc(){
  if(!$('pgx')) return; const ids = ['pgxW', 'pgxO'], g = uxV('pgxG'), per = +$('pgxF').value;
  if(!(g > 0 && g < 1000 && per > 0)) return uxDash(ids);
  const w = g / per * 100;
  setT('pgxW', uxN(Math.round(w), 0)); setT('pgxO', u2F(w / 28.349523125, 1));
}
function bwxCalc(){
  if(!$('bwx')) return; const ids = ['bwxI', 'bwxP', 'bwxT'], L = uxV('bwxL'), R = uxV('bwxR'), Y = uxV('bwxY');
  if(!(L > 0 && L < 1e10 && R > 0 && R < 50 && Y > 0 && Y <= 50)) return uxDash(ids);
  const n = Math.round(Y * 12), r = R / 1200, M = L * r / (1 - Math.pow(1 + r, -n)), P = M / 2, i = R / 2600;
  let b = L, k = 0, I = 0; while(b > 0.005 && k < 3000){ const it = b * i, pay = Math.min(P, b + it); b = b + it - pay; I += it; k++; }
  setT('bwxI', u2F(M * n - L - I, 2)); setT('bwxP', u2F(P, 2)); setT('bwxT', u2F(k / 26, 1));
}
function ppxCalc(){
  if(!$('ppx')) return; const ids = ['ppxN', 'ppxL', 'ppxW'], c = uxV('ppxC'), mm = uxV('ppxM');
  if(!(c > 0 && c < 1e7 && mm > 0 && mm < 1e7)) return uxDash(ids);
  const mmol = c / mm;
  setT('ppxN', uxN(+mmol.toPrecision(4), 10)); setT('ppxL', uxN(+(mmol / 1000).toPrecision(4), 12)); setT('ppxW', uxN(c / 1e4, 6) + (['de', 'fr', 'es', 'ru'].includes(pageLangCode()) ? '\u00a0%' : '%'));
}
function mmxCalc(){
  if(!$('mmx')) return; const ids = ['mmxM', 'mmxG', 'mmxK'], C = uxV('mmxC'), P = uxV('mmxP');
  if(!(C > 0 && P > 0 && C < 1e12 && P < 1e12)) return uxDash(ids);
  setT('mmxM', u13Pct((P - C) / P * 100, 2)); setT('mmxG', u2F(P - C, 2)); setT('mmxK', u13Pct((P - C) / C * 100, 2));
}
function fcxCalc(){
  if(!$('fcx')) return; const ids = ['fcxS', 'fcxD', 'fcxZ'], n = uxV('fcxN');
  if(!(Number.isInteger(n) && n >= 0 && n <= 1e6)) return uxDash(ids);
  let lg = 0; for(let k = 2; k <= n; k++) lg += Math.log10(k);
  let z = 0; for(let q = 5; q <= n; q *= 5) z += Math.floor(n / q);
  const e = Math.floor(lg + 1e-12), d = e + 1;
  if(n <= 20){ let f = 1n; for(let k = 2n; k <= BigInt(n); k++) f *= k; setT('fcxS', uxN(Number(f), 0)); }
  else setT('fcxS', '\u2066' + uxN(+Math.pow(10, lg - e).toFixed(5), 5) + ' × 10' + u12Sup(e) + '\u2069');
  const o = $('fcxS'); o.style.whiteSpace = 'nowrap'; o.style.fontSize = '1.25rem';
  setT('fcxD', uxN(d, 0)); setT('fcxZ', uxN(z, 0));
}
const U13_CALCS = {mcx: mcxCalc, mnx: mnxCalc, wrx: wrxCalc, spx: spxCalc, lux: luxCalc, pgx: pgxCalc, bwx: bwxCalc, ppx: ppxCalc, mmx: mmxCalc, fcx: fcxCalc};
function u13All(){ Object.values(U13_CALCS).forEach(f => f()); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(mcx|mnx|wrx|spx|lux|pgx|bwx|ppx|mmx|fcx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U13_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u13All);
document.addEventListener('DOMContentLoaded', u13All);
