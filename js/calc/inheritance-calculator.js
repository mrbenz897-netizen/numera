/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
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
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if(/^inh[A-Z]/.test((e.target && e.target.id) || '')) inhCalc(); }));
document.addEventListener('numera:languagechange', inhCalc);
window.addEventListener('DOMContentLoaded', inhCalc);
function szxCalc(){
  if(!$('szx')) return; const ids = ['szxE', 'szxI', 'szxM'], L = uxV('szxL'), A = uxV('szxA');
  if(!(L >= 8 && L <= 40 && A >= 0 && A <= 3)) return uxDash(ids);
  const ins = L + A; setT('szxI', u2F(ins, 1)); setT('szxE', uxN(Math.round(ins * 1.5 * 2) / 2, 1)); setT('szxM', uxN(Math.round(L * 10), 0));
}
function egxCalc(){
  if(!$('egx')) return; const ids = ['egxR', 'egxN', 'egxV'], S = uxV('egxS'), R = uxV('egxP') / 100, I = uxV('egxI') / 100;
  if(!(S > 0 && S < 1e10 && R > -1 && R < 10 && I > -1 && I < 10)) return uxDash(ids);
  setT('egxN', u2F(S * (1 + R), 2)); setT('egxR', u2F(((1 + R) / (1 + I) - 1) * 100, 2) + '\u00a0%'); setT('egxV', u2F(S * (1 + R) / (1 + I), 2));
}
function efxCalc(){
  if(!$('efx')) return; const ids = ['efxP', 'efxT', 'efxL', 'efxK'], D = uxV('efxD'), C = uxV('efxC'), P = uxV('efxR'), N = uxV('efxN');
  if(!(D > 0 && D < 1e6 && C > 0 && C < 100 && P > 0 && P < 1e4 && N >= 1 && N <= 50)) return uxDash(ids);
  const l = D * C / 100, t = l * P;
  setT('efxL', u2F(l, 1)); setT('efxT', u2F(t, 2)); setT('efxP', u2F(t / Math.round(N), 2)); setT('efxK', u2F(t / D, 2));
}
function joxCalc(){
  if(!$('jox')) return; const ids = ['joxE', 'joxR', 'joxN', 'joxC'], W = uxV('joxW');
  if(!(W > 0 && W < 1e8)) return uxDash(ids);
  const b = Math.min(W, 3733), e = b * 0.075, r = b * 0.1425;
  setT('joxE', u2F(e, 2)); setT('joxR', u2F(r, 2)); setT('joxN', u2F(W - e, 2)); setT('joxC', u2F(W + r, 2));
}
function moxCalc(){
  if(!$('mox')) return; const ids = ['moxT', 'moxC', 'moxA', 'moxN', 'moxE'], G = uxV('moxG');
  if(!(G > 0 && G < 1e8)) return uxDash(ids);
  const b = Math.min(G, 6000), c = b * 0.0448, a = G * 0.0226, e = b * 0.0898 + G * (0.064 + 0.0411 + 0.016);
  setT('moxC', u2F(c, 2)); setT('moxA', u2F(a, 2)); setT('moxT', u2F(c + a, 2)); setT('moxN', u2F(G - c - a, 2)); setT('moxE', u2F(e, 2));
}
function sexCalc(){
  if(!$('sex')) return; const ids = ['sexC', 'sexK', 'sexN'], W = uxV('sexW'), H = uxV('sexH'), D = uxV('sexD'), P = uxV('sexP'), Q = uxV('sexQ');
  if(!(W > 0 && W < 1e6 && H > 0 && H <= 24 && D > 0 && D <= 366 && P >= 0 && P < 10 && Q >= 0 && Q < 10)) return uxDash(ids);
  const k = W / 1000 * H * D; setT('sexK', u2F(k, 1)); setT('sexC', u2F(k * P, 2)); setT('sexN', u2F(k * Q, 2));
}
function nsgCalc(){
  if(!$('nsg')) return; const ids = ['nsgG', 'nsgD', 'nsgY'], N = uxV('nsgN'), D = uxV('nsgP') / 100;
  if(!(N > 0 && N < 1e10 && D >= 0 && D < 0.9)) return uxDash(ids);
  const g = N / (1 - D); setT('nsgG', u2F(g, 2)); setT('nsgD', u2F(g - N, 2)); setT('nsgY', u2F(g * 12, 2));
}
function ihxCalc(){
  if(!$('ihx')) return; const ids = ['ihxS', 'ihxP', 'ihxR'], E = uxV('ihxE'), A = uxV('ihxA'), B = uxV('ihxB');
  if(!(E > 0 && E < 1e13 && A > 0 && B > 0 && A <= B && B <= 1000)) return uxDash(ids);
  const s = E * A / B; setT('ihxS', u2F(s, 2)); setT('ihxP', u2F(A / B * 100, 2) + '\u00a0%'); setT('ihxR', u2F(E - s, 2));
}
function pprCalc(){
  if(!$('ppr')) return; const ids = ['pprT', 'pprA', 'pprB'], C = uxV('pprC'), R = uxV('pprR') / 100, L = uxV('pprL') / 100, H = uxV('pprH') / 100;
  if(!(C > 0 && C < 1e13 && R >= 0 && R <= 0.5 && L >= 0 && L <= 0.5 && H >= 0 && H <= 1)) return uxDash(ids);
  const t = C * Math.min(R, L); setT('pprT', u2F(t, 2)); setT('pprA', u2F(t * H, 2)); setT('pprB', u2F(t * (1 - H), 2));
}
function sdxCalc(){
  if(!$('sdx')) return; const ids = ['sdxP', 'sdxT', 'sdxF'], I = uxV('sdxI'), M = uxV('sdxM'), R = uxV('sdxR') / 100;
  if(!(I > 0 && I < 1e9 && M >= 1 && M <= 600 && R >= 0 && R < 1)) return uxDash(ids);
  const t = I * Math.round(M), p = t / (1 + R * Math.round(M) / 12);
  setT('sdxP', u2F(p, 2)); setT('sdxT', u2F(t, 2)); setT('sdxF', u2F(t - p, 2));
}
const U21_CALCS = {szx: szxCalc, egx: egxCalc, efx: efxCalc, jox: joxCalc, mox: moxCalc, sex: sexCalc, nsg: nsgCalc, ihx: ihxCalc, ppr: pprCalc, sdx: sdxCalc};
function u21All(){ Object.values(U21_CALCS).forEach(f => { try { f(); } catch(e){} }); }
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const m = e.target && /^(szx|egx|efx|jox|mox|sex|nsg|ihx|ppr|sdx)[A-Z0-9]/.exec(e.target.id || ''); if(m) U21_CALCS[m[1]](); }));
document.addEventListener('numera:languagechange', u21All);
document.addEventListener('DOMContentLoaded', u21All);
