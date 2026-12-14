{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const store = {
  get(k, d) { try { const v = localStorage.getItem('elng3040-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('elng3040-' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- inline markup ---------- */
function md(s) {
  let h = esc(s);
  h = h.replace(/\[\[([\s\S]+?)\]\](?!\])/g, '<code>$1</code>');
  h = h.replace(/\*\*([\s\S]+?)\*\*/g, '<b>$1</b>');
  return h;
}

/* ---------- C syntax highlight ---------- */
const KW = new Set('int float double char void long short signed unsigned if else switch case default for while do break continue return struct typedef union enum const static sizeof goto auto extern register volatile main'.split(' '));
function hl(code) {
  const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#\s*\w+[^\n]*)|([A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const t = m[0];
    if (m[1]) out += '<span class="cm">' + esc(t) + '</span>';
    else if (m[2]) out += '<span class="s">' + esc(t) + '</span>';
    else if (m[3]) out += '<span class="pp">' + esc(t) + '</span>';
    else if (m[4]) out += KW.has(t) ? '<span class="k">' + t + '</span>' : esc(t);
    else out += '<span class="nm">' + t + '</span>';
    last = m.index + t.length;
  }
  return out + esc(code.slice(last));
}
const CODES = [];
function codeBlock(c) {
  return '<pre class="cb"><code style="background:none;border:0;padding:0;color:inherit">' + esc(c.replace(/^\n+|\s+$/g, '')) + '</code></pre>';
}

/* ---------- flowcharts ---------- */
function fc(sp) {
  let g = '';
  const txt = (x, y, t) => {
    const ls = t.split('|');
    return ls.map((l, i) => '<text x="' + x + '" y="' + (y + (i - (ls.length - 1) / 2) * 16 + 4.5) + '" text-anchor="middle">' + esc(l) + '</text>').join('');
  };
  for (const it of sp.n) {
    let [ty, a, b, c, d, e] = it;
    const hot = ty[0] === '!'; if (hot) ty = ty.slice(1);
    const st = hot ? 'stroke="var(--ver)" stroke-width="2.6"' : 'stroke="currentColor" stroke-width="1.6"';
    const fill = hot ? 'fill="color-mix(in srgb,var(--ver) 12%,var(--bg))"' : 'fill="var(--bg)"';
    if (ty === 'T') { const w = d || 120; g += '<rect x="' + (a - w / 2) + '" y="' + (b - 20) + '" width="' + w + '" height="40" rx="20" ' + fill + ' ' + st + '/>' + txt(a, b, c); }
    else if (ty === 'P') { const w = d || 150, h = e || 44; g += '<rect x="' + (a - w / 2) + '" y="' + (b - h / 2) + '" width="' + w + '" height="' + h + '" rx="3" ' + fill + ' ' + st + '/>' + txt(a, b, c); }
    else if (ty === 'IO') { const w = d || 160, h = 44, k = 14; g += '<polygon points="' + (a - w / 2 + k) + ',' + (b - h / 2) + ' ' + (a + w / 2 + k) + ',' + (b - h / 2) + ' ' + (a + w / 2 - k) + ',' + (b + h / 2) + ' ' + (a - w / 2 - k) + ',' + (b + h / 2) + '" ' + fill + ' ' + st + '/>' + txt(a, b, c); }
    else if (ty === 'D') { const w = d || 170, h = e || 76; g += '<polygon points="' + a + ',' + (b - h / 2) + ' ' + (a + w / 2) + ',' + b + ' ' + a + ',' + (b + h / 2) + ' ' + (a - w / 2) + ',' + b + '" ' + fill + ' ' + st + '/>' + txt(a, b, c); }
    else if (ty === 'A' || ty === 'L') {
      const pts = a.map(p => p.join(',')).join(' ');
      g += '<polyline points="' + pts + '" fill="none" ' + st + (ty === 'A' ? ' marker-end="url(#' + (hot ? 'ah2' : 'ah') + ')"' : '') + '/>';
      if (b) { const p0 = a[0], p1 = a[1], lx = c != null ? c : (p0[0] + p1[0]) / 2 + 8, ly = d != null ? d : (p0[1] + p1[1]) / 2 - 6; g += '<text x="' + lx + '" y="' + ly + '" style="font-weight:700;fill:' + (hot ? 'var(--verd)' : 'currentColor') + '">' + esc(b) + '</text>'; }
    }
  }
  return '<svg class="fc" viewBox="0 0 ' + sp.w + ' ' + sp.h + '" role="img" aria-label="' + esc(sp.label || 'Flowchart') + '"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#ff8a1f"/></marker></defs>' + g + '</svg>';
}

/* ---------- block renderer ---------- */
function B(blocks) {
  if (!blocks) return '';
  if (!Array.isArray(blocks)) blocks = [blocks];
  return blocks.map(b => {
    if (typeof b === 'string') return '<p>' + md(b) + '</p>';
    if (b.p != null) return '<p>' + md(b.p) + '</p>';
    if (b.h != null) return '<h3>' + md(b.h) + '</h3>';
    if (b.m != null) return '<div class="mathbox">$$' + esc(b.m) + '$$</div>';
    if (b.plot) return plot(b.plot);
    if (b.sim) return '<p><button class="btn sm cy" data-sim="' + b.sim + '">' + SIMI + esc(b.label || 'Open the simulation') + '</button></p>';
    if (b.c != null) return codeBlock(b.c) + (b.out != null ? '<div class="out">' + esc(b.out) + '</div>' : '');
    if (b.out != null) return '<div class="out">' + esc(b.out) + '</div>';
    if (b.l) return '<ul>' + b.l.map(x => '<li>' + md(x) + '</li>').join('') + '</ul>';
    if (b.ol) return '<ol>' + b.ol.map(x => '<li>' + md(x) + '</li>').join('') + '</ol>';
    if (b.tb && b.nohead) return '<div class="scroll"><table class="nohead"><tbody>' + b.tb.map(r => '<tr>' + r.map(x => '<td>' + md(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    if (b.tb) { const [hd, ...rs] = b.tb; return '<div class="scroll"><table class="' + (b.stack ? 'stack' : '') + '"><thead><tr>' + hd.map(x => '<th>' + md(x) + '</th>').join('') + '</tr></thead><tbody>' + rs.map(r => '<tr>' + r.map(x => '<td>' + md(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'; }
    if (b.n != null) return '<div class="note ' + (b.k || '') + '">' + (b.t ? '<b class="t">' + esc(b.t) + '</b>' : '') + B(b.n) + '</div>';
    if (b.lqs) return lqBlock(b);
    if (b.tree) return treeSvg(b.tree);
    if (b.fc) return fc(typeof b.fc === 'string' ? window.FCS[b.fc] : b.fc);
    if (b.lad) return ladBlock(b);
    if (b.pid) return window.PIDD.svg(b.pid);
    if (b.motors) return window.PIDD.motors(b.motors, b.cap);
    if (b.svg) return '<figure class="pid">' + b.svg + (b.cap ? '<figcaption>' + md(b.cap) + '</figcaption>' : '') + '</figure>';
    if (b.io) return '<div class="scroll"><table class="iot"><thead><tr><th>Tag</th><th>Type</th><th>Description</th></tr></thead><tbody>' + b.io.map(r => '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + md(r[1]) + '</td><td>' + md(r[2]) + '</td></tr>').join('') + '</tbody></table></div>';
    return '';
  }).join('');
}
const LADS = [];
function ladBlock(b) {
  const prog = b.lad.map(r => typeof r === 'string' ? { r } : r);
  const i = LADS.push(prog) - 1;
  let h = '';
  try { h = window.LAD.html(prog, { tags: b.tags }); } catch (e) { h = '<pre class="cb">' + esc(e.message) + '</pre>'; }
  return '<div class="ladblk">' + (b.title ? '<div class="ladt">' + md(b.title) + '</div>' : '') + h + '<details class="ladtxt"><summary>Show as Studio 5000 neutral text</summary><pre class="cb">' + esc(prog.map(p => p.r + ';').join('\n')) + '</pre></details></div>';
}


/* ---------- lecture-slide questions ---------- */
const LQS = [];
function lqBlock(b) {
  const chs = [...new Set(b.lqs.map(x => x.ch))].map(c => c === 9 ? 'Chapter 8 (Hypothesis testing)' : 'Chapter ' + (c === 4 ? '4a' : c === 5 ? '4b' : c === 6 ? '5' : c === 7 ? '6' : c === 8 ? '7' : c)).join(', ');
  return '<div class="lqwrap"><h3 class="lqtitle">Questions from the lecture slides</h3><p class="lqintro">Every example and worked exercise from the lecture slides (' + esc(chs) + ') for this topic. Try each one yourself first, then open the worked solution.</p>' +
    b.lqs.map(x => { const i = LQS.push(x) - 1; return '<div class="lq"><div class="lqh"><b>' + md(x.n) + '</b><button class="btn sm" data-lqsay="' + i + '" aria-label="Listen to this question and its solution">' + SPK + 'Listen</button></div>' + B(x.q) + '<details class="lqs"><summary>Show the worked solution</summary><div class="lqsb">' + B(x.s) + '</div></details></div>'; }).join('') + '</div>';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lqsay]'); if (!b) return; const x = LQS[+b.dataset.lqsay]; if (x) speak(x.n + '. ' + blocksText(x.q) + ' Worked solution. ' + blocksText(x.s), x.n); });
/* ---------- maths to words ---------- */
const GREEK = { alpha: 'alpha', beta: 'beta', gamma: 'gamma', delta: 'delta', Delta: 'capital delta', epsilon: 'epsilon', varepsilon: 'epsilon', zeta: 'zeta', eta: 'eta', theta: 'theta', lambda: 'lambda', mu: 'mu', xi: 'xi', pi: 'pi', Pi: 'capital pi', rho: 'rho', sigma: 'sigma', Sigma: 'capital sigma', tau: 'tau', phi: 'phi', varphi: 'phi', Phi: 'capital phi', psi: 'psi', omega: 'omega', Omega: 'capital omega', infty: 'infinity' };
function tex2words(t) {
  let x = ' ' + t + ' ';
  for (let k = 0; k < 6; k++) x = x.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 over $2 ');
  x = x.replace(/\\sqrt\{([^{}]*)\}/g, ' root of $1 ').replace(/\\mathcal\{L\}\^\{-1\}/g, ' inverse Laplace of ').replace(/\\mathcal\{Z\}\^\{-1\}/g, ' inverse Z of ').replace(/\\mathcal\{L\}/g, ' Laplace of ').replace(/\\mathcal\{Z\}/g, ' Z of ')
    .replace(/\\(?:mathrm|text|operatorname|mathbf|mathbb|boldsymbol)\{([^{}]*)\}/g, ' $1 ')
    .replace(/\\(?:left|right|big|Big|bigg|Bigg|displaystyle|quad|qquad|,|;|!|:)/g, ' ')
    .replace(/\\int_\{?([^{}\s^]*)\}?\^\{?([^{}\s]*)\}?/g, ' integral from $1 to $2 of ').replace(/\\int/g, ' integral of ')
    .replace(/\\sum_\{([^{}]*)\}\^\{?([^{}\s]*)\}?/g, ' sum from $1 to $2 of ').replace(/\\sum/g, ' sum of ').replace(/\\lim_\{([^{}]*)\}/g, ' limit as $1 of ')
    .replace(/\\to|\\rightarrow/g, ' tends to ').replace(/\\Rightarrow|\\implies/g, ' so ').replace(/\\iff|\\Leftrightarrow|\\leftrightarrow/g, ' corresponds to ')
    .replace(/\\leq?/g, ' less than or equal to ').replace(/\\geq?/g, ' greater than or equal to ').replace(/\\neq?/g, ' not equal to ').replace(/\\approx/g, ' approximately ')
    .replace(/\\cdot|\\times/g, ' times ').replace(/\\pm/g, ' plus or minus ').replace(/\\in/g, ' in ').replace(/\\angle/g, ' angle ')
    .replace(/\\(sin|cos|tan|ln|log|exp|arctan|atan)/g, ' $1 ').replace(/\\bar\{([^{}]*)\}|\\overline\{([^{}]*)\}/g, ' $1$2 bar ')
    .replace(/\\([A-Za-z]+)/g, (m, w) => ' ' + (GREEK[w] || '') + ' ');
  x = x.replace(/\^\{([^{}]*)\}/g, ' to the power $1 ').replace(/\^(\S)/g, ' to the power $1 ').replace(/_\{([^{}]*)\}/g, ' sub $1 ').replace(/_(\S)/g, ' sub $1 ')
    .replace(/[{}&]/g, ' ').replace(/=/g, ' equals ').replace(/</g, ' less than ').replace(/>/g, ' greater than ').replace(/\+/g, ' plus ').replace(/(\s|\()-/g, '$1 minus ').replace(/-/g, ' minus ').replace(/\//g, ' over ').replace(/\|([^|]*)\|/g, ' magnitude of $1 ')
    .replace(/\[([^\]]*)\]/g, ' of $1 ').replace(/\*/g, ' convolved with ');
  return x.replace(/\s+/g, ' ');
}
function texSay(s) { return s.replace(/\$\$([\s\S]+?)\$\$/g, (m, t) => '. ' + tex2words(t) + '. ').replace(/\$([^$]+)\$/g, (m, t) => tex2words(t)); }
const SIMI = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h3l3-7 4 14 3-7h5"/></svg>';

/* ---------- maths typesetting ---------- */
const KOPTS = { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'] };
let mqPending = new Set(), mqTimer2 = 0;
const mobs = new MutationObserver(recs => {
  for (const r of recs) for (const nd of r.addedNodes) { const el = nd.nodeType === 1 ? nd : nd.parentElement; if (el) mqPending.add(el); }
  if (!mqTimer2) mqTimer2 = setTimeout(() => { mqTimer2 = 0; flushMath(); }, 20);
});
function flushMath() {
  if (!window.renderMathInElement) { if (mqPending.size) setTimeout(flushMath, 300); return; }
  const els = [...mqPending]; mqPending.clear(); mobs.disconnect();
  for (const el of els) { if (el.isConnected && !els.some(o => o !== el && o.contains(el))) { try { renderMathInElement(el, KOPTS); } catch (e) {} } }
  mobs.observe(document.body, { childList: true, subtree: true });
}

/* ---------- small SVG plots ---------- */
function plot(p) {
  const W = p.w || 640, H = p.h || 240, L = 44, Rm = 14, Tm = 14, Bm = 30;
  const x0 = p.x[0], x1 = p.x[1], y0 = p.y[0], y1 = p.y[1];
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - Rm), Y = v => Tm + (y1 - v) / (y1 - y0) * (H - Tm - Bm);
  let g = '';
  const ticks = (a, b, n) => { const st = p.step || niceStep((b - a) / n); const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };
  for (const v of (p.xt || ticks(x0, x1, 8))) g += '<line x1="' + X(v) + '" y1="' + Tm + '" x2="' + X(v) + '" y2="' + (H - Bm) + '" stroke="#1a1a1a"/><text x="' + X(v) + '" y="' + (H - 12) + '" text-anchor="middle">' + fmt(v) + '</text>';
  for (const v of (p.yt || ticks(y0, y1, 4))) g += '<line x1="' + L + '" y1="' + Y(v) + '" x2="' + (W - Rm) + '" y2="' + Y(v) + '" stroke="#1a1a1a"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + fmt(v) + '</text>';
  if (y0 <= 0 && y1 >= 0) g += '<line x1="' + L + '" y1="' + Y(0) + '" x2="' + (W - Rm) + '" y2="' + Y(0) + '" stroke="#5a5a5a"/>';
  if (x0 <= 0 && x1 >= 0) g += '<line x1="' + X(0) + '" y1="' + Tm + '" x2="' + X(0) + '" y2="' + (H - Bm) + '" stroke="#5a5a5a"/>';
  const cols = ['#ff8a1f', '#c4a7ff', '#f3ede8', '#5fd38f'];
  (p.series || []).forEach((sr, k) => {
    const c = sr.color || cols[k % 4];
    if (sr.f) { let d = ''; const N = 400; for (let i = 0; i <= N; i++) { const t = x0 + (x1 - x0) * i / N; const v = sr.f(t); if (!isFinite(v)) { continue; } d += (d && !sr.breaks?.some(b => t > b && t - (x1 - x0) / N <= b) ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.max(y0 - 1, Math.min(y1 + 1, v))).toFixed(1); } g += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.4"' + (sr.dash ? ' stroke-dasharray="6 5"' : '') + '/>'; }
    if (sr.stem) for (const [n, v] of sr.stem) g += '<line x1="' + X(n) + '" y1="' + Y(0) + '" x2="' + X(n) + '" y2="' + Y(v) + '" stroke="' + c + '" stroke-width="2"/><circle cx="' + X(n) + '" cy="' + Y(v) + '" r="4.5" fill="' + c + '"/>';
    if (sr.dirac) for (const [tt, a, lab] of sr.dirac) { const yt = Y(Math.min(a, y1)); g += '<line x1="' + X(tt) + '" y1="' + Y(0) + '" x2="' + X(tt) + '" y2="' + (yt + 6) + '" stroke="' + c + '" stroke-width="2.4"/><path d="M' + (X(tt) - 6) + ' ' + (yt + 10) + 'L' + X(tt) + ' ' + yt + 'L' + (X(tt) + 6) + ' ' + (yt + 10) + 'z" fill="' + c + '"/>' + (lab ? '<text x="' + (X(tt) + 8) + '" y="' + (yt + 12) + '" style="fill:' + c + '">' + esc(lab) + '</text>' : ''); }
    if (sr.bars) for (const [a, b, h] of sr.bars) g += '<rect x="' + X(a).toFixed(1) + '" y="' + Y(h).toFixed(1) + '" width="' + (X(b) - X(a)).toFixed(1) + '" height="' + (Y(0) - Y(h)).toFixed(1) + '" fill="' + c + '" fill-opacity="' + (sr.op || 0.35) + '" stroke="' + c + '" stroke-width="1.5"/>';
    if (sr.area) { const [a, b] = sr.area, N = 160; let d = 'M' + X(a).toFixed(1) + ' ' + Y(0).toFixed(1); for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N; d += 'L' + X(t).toFixed(1) + ' ' + Y(Math.min(y1, sr.af(t))).toFixed(1); } d += 'L' + X(b).toFixed(1) + ' ' + Y(0).toFixed(1) + 'z'; g += '<path d="' + d + '" fill="' + c + '" fill-opacity="0.35" stroke="none"/>'; }
    if (sr.box) { const [mn, q1, md2, q3, mx] = sr.box, yc = sr.yc || (y0 + y1) / 2, hh = sr.hh || (y1 - y0) / 6; g += '<line x1="' + X(mn) + '" y1="' + Y(yc) + '" x2="' + X(q1) + '" y2="' + Y(yc) + '" stroke="' + c + '" stroke-width="2"/><line x1="' + X(q3) + '" y1="' + Y(yc) + '" x2="' + X(mx) + '" y2="' + Y(yc) + '" stroke="' + c + '" stroke-width="2"/><rect x="' + X(q1) + '" y="' + Y(yc + hh) + '" width="' + (X(q3) - X(q1)) + '" height="' + (Y(yc - hh) - Y(yc + hh)) + '" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2"/><line x1="' + X(md2) + '" y1="' + Y(yc + hh) + '" x2="' + X(md2) + '" y2="' + Y(yc - hh) + '" stroke="#fff" stroke-width="2.5"/>' + [mn, mx].map(v => '<line x1="' + X(v) + '" y1="' + Y(yc + hh / 2) + '" x2="' + X(v) + '" y2="' + Y(yc - hh / 2) + '" stroke="' + c + '" stroke-width="2"/>').join('') + (sr.out || []).map(v => '<circle cx="' + X(v) + '" cy="' + Y(yc) + '" r="4" fill="none" stroke="' + c + '" stroke-width="2"/>').join(''); }
    if (sr.pts) for (const [tt, v, open] of sr.pts) g += '<circle cx="' + X(tt) + '" cy="' + Y(v) + '" r="4.5" fill="' + (open ? '#000' : c) + '" stroke="' + c + '" stroke-width="2"/>';
  });
  if (p.labels) for (const [tt, v, txt, c] of p.labels) g += '<text x="' + X(tt) + '" y="' + Y(v) + '" style="fill:' + (c || '#f3ede8') + ';font-size:13px">' + esc(txt) + '</text>';
  return '<svg class="plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(p.title || 'Plot') + '">' + g + (p.xl ? '<text x="' + (W - Rm) + '" y="' + (Y(0) - 6 > Tm ? Y(0) - 6 : Tm + 10) + '" text-anchor="end" style="fill:#a69d96">' + esc(p.xl) + '</text>' : '') + '</svg>' + (p.title ? '<p style="text-align:center;color:var(--mut);font-size:14px;margin-top:-4px">' + md(p.title) + '</p>' : '');
}
function treeSvg(t) {
  const leaves = t.reduce((n, b) => n + b[2].length, 0), W = 620, H = Math.max(160, leaves * 34 + 20), x0 = 20, x1 = 230, x2 = 430;
  let g = '', k = 0; const ly = i => 20 + i * (H - 40) / Math.max(1, leaves - 1);
  t.forEach(([lab, p, kids]) => {
    const ys = kids.map(() => ly(k++)), ym = (ys[0] + ys[ys.length - 1]) / 2;
    g += '<line x1="' + x0 + '" y1="' + H / 2 + '" x2="' + (x1 - 18) + '" y2="' + ym + '" stroke="#ff8a1f" stroke-width="2"/><text x="' + ((x0 + x1) / 2 - 10) + '" y="' + ((H / 2 + ym) / 2 - 6) + '" style="fill:#dccbff;font-size:13px">' + esc(p) + '</text><text x="' + (x1 - 12) + '" y="' + (ym + 5) + '" style="fill:#f3ede8;font-weight:700;font-size:15px">' + esc(lab) + '</text>';
    kids.forEach(([kl, kp, prod], i) => { g += '<line x1="' + (x1 + 14) + '" y1="' + ym + '" x2="' + (x2 - 10) + '" y2="' + ys[i] + '" stroke="#c4a7ff" stroke-width="1.8"/><text x="' + ((x1 + x2) / 2 - 4) + '" y="' + ((ym + ys[i]) / 2 - 5) + '" style="fill:#dccbff;font-size:12px">' + esc(kp) + '</text><text x="' + x2 + '" y="' + (ys[i] + 5) + '" style="fill:#f3ede8;font-size:14px">' + esc(kl) + (prod ? '  → ' + esc(prod) : '') + '</text>'; });
  });
  return '<svg class="plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tree diagram">' + g + '</svg>';
}
function niceStep(r) { const p = Math.pow(10, Math.floor(Math.log10(r))); const m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
function fmt(v) { return Math.abs(v) < 1e-9 ? '0' : (Math.abs(v) >= 100 || Number.isInteger(v) ? String(+v.toFixed(2)) : String(+v.toFixed(2))); }

/* ---------- speech ---------- */
const synth = window.speechSynthesis;
let queue = [], speaking = false, paused = false, curChunk = '', curU = null, speakId = 0, speakNext = null;
function sayable(s) {
  return texSay(String(s))
    .replace(/\[\[|\]\](?!\])|\*\*/g, '')
    .replace(/&&/g, ' and ').replace(/\|\|/g, ' or ')
    .replace(/!=/g, ' not equal to ').replace(/==/g, ' is equal to ')
    .replace(/<=/g, ' less than or equal to ').replace(/>=/g, ' greater than or equal to ')
    .replace(/\+\+/g, ' plus plus ').replace(/--(?=\w)|(?<=\w)--/g, ' minus minus ')
    .replace(/\\n/g, ' backslash n ').replace(/\\0/g, ' backslash zero ').replace(/\\t/g, ' backslash t ')
    .replace(/(\w|\))\s+%\s+(\w|\()/g, '$1 mod $2')
    .replace(/%(\d*\.?\d*)(lf|d|f|c|s|i|p|e)\b/g, ' percent $1 $2 ')
    .replace(/\s\*\s/g, ' times ').replace(/\s\/\s/g, ' divided by ')
    .replace(/\s<\s/g, ' less than ').replace(/\s>\s/g, ' greater than ')
    .replace(/!(?=[\w(])/g, ' not ').replace(/[{}#;]/g, ' ').replace(/\s+/g, ' ').trim();
}
function blocksText(blocks) {
  if (!blocks) return '';
  if (!Array.isArray(blocks)) blocks = [blocks];
  return blocks.map(b => {
    if (typeof b === 'string') return b;
    if (b.p != null) return b.p;
    if (b.h != null) return b.h + '.';
    if (b.l) return b.l.join('. ');
    if (b.ol) return b.ol.map((x, i) => (i + 1) + ', ' + x).join('. ');
    if (b.n != null) return (b.t ? b.t + '. ' : '') + blocksText(b.n);
    if (b.c != null) return b.say || 'There is a code example on screen.' + (b.out ? ' Its output is shown underneath.' : '');
    if (b.tb) return b.say || 'A table is shown on screen.';
    if (b.lqs) return 'The lecture-slide questions for this topic are listed at the end, each with its own listen button.';
    if (b.tree) return 'A tree diagram is shown on screen.';
    if (b.fc) return 'A flowchart is shown on screen.';
    if (b.lad) return 'A ladder diagram with ' + b.lad.length + ' rungs is shown. ' + b.lad.map((r, i) => 'Rung ' + i + '. ' + (typeof r === 'string' ? window.LAD.sayRung(r) : (r.c || window.LAD.sayRung(r.r)))).join('. ') + '.';
    if (b.pid) return 'A P and I D sketch is shown on screen. ' + (b.pid.say || '');
    if (b.motors) return 'A three-phase power diagram is shown on screen: circuit breaker, contactor, overload, then the motor.';
    if (b.svg) return b.say || 'A diagram is shown on screen.';
    if (b.io) return 'An input and output list is shown on screen: ' + b.io.map(r => r[0] + ', ' + r[2]).join('; ') + '.';
    return '';
  }).join(' ');
}
function speak(text, label, onend) {
  if (!synth) { flash('Audio is not supported in this browser.'); return; }
  stopSpeech();
  const clean = sayable(text);
  const parts = clean.match(/[^.!?]+[.!?]*\s*/g) || [clean];
  const chunks = []; let cur = '';
  for (const p of parts) { if ((cur + p).length > 220 && cur) { chunks.push(cur); cur = p; } else cur += p; }
  if (cur.trim()) chunks.push(cur);
  queue = chunks; speaking = true; paused = false;
  $('#aText').textContent = 'Reading: ' + label; $('#audio').classList.add('on'); $('#aPause').textContent = 'Pause';
  const sid = ++speakId;
  const next = () => {
    if (!speaking || sid !== speakId) return;
    if (!queue.length) { speaking = false; $('#audio').classList.remove('on'); if (onend) onend(); return; }
    curChunk = queue.shift(); const u = curU = new SpeechSynthesisUtterance(curChunk);
    applyVoice(u);
    u.onend = u.onerror = () => { if (u === curU) next(); };
    synth.speak(u);
  };
  speakNext = next; next();
}
function stopSpeech() { speaking = false; queue = []; curU = null; if (synth) synth.cancel(); $('#audio').classList.remove('on'); }
$('#aStop').onclick = () => { stopSpeech(); slideAuto = false; renderSlideCtl(); };
$('#aPause').onclick = () => { if (!synth) return; if (paused) { synth.resume(); paused = false; $('#aPause').textContent = 'Pause'; } else { synth.pause(); paused = true; $('#aPause').textContent = 'Resume'; } };
function flash(msg) { $('#aText').textContent = msg; $('#audio').classList.add('on'); setTimeout(() => { if (!speaking) $('#audio').classList.remove('on'); }, 2500); }

/* ---------- voice settings ---------- */
const VS = Object.assign({ voice: '', pitch: 1, rate: 1 }, store.get('voice', {}));
let VOICES = [];
function voiceList() {
  if (!synth) return [];
  const all = synth.getVoices();
  const en = all.filter(v => /^en/i.test(v.lang)), rest = all.filter(v => !/^en/i.test(v.lang));
  const rank = v => (/natural|neural|online|premium|enhanced|google/i.test(v.name) ? 0 : 1);
  en.sort((a, b) => rank(a) - rank(b) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  rest.sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  return [en, rest];
}
const ACCENT = { 'en-US': 'American', 'en-GB': 'British', 'en-AU': 'Australian', 'en-IE': 'Irish', 'en-IN': 'Indian', 'en-ZA': 'South African', 'en-CA': 'Canadian', 'en-NZ': 'New Zealand', 'en-JM': 'Jamaican', 'en-SG': 'Singaporean', 'en-NG': 'Nigerian', 'en-KE': 'Kenyan', 'en-PH': 'Filipino' };
function vLabel(v) { const l = v.lang.replace('_', '-'); const acc = ACCENT[l] || ACCENT[Object.keys(ACCENT).find(k => k.toLowerCase() === l.toLowerCase())]; return v.name.replace(/^Microsoft |^Google /, '') + ' (' + (acc ? acc + ' accent' : l) + ')'; }
function findVoice() { return VOICES.find(v => v.voiceURI === VS.voice) || null; }
function applyVoice(u) {
  const v = findVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
  u.rate = VS.rate || 1; u.pitch = VS.pitch || 1;
}
function fillVoices() {
  const [en, rest] = voiceList(); VOICES = en.concat(rest);
  const sel = $('#vSel'); if (!sel) return;
  if (!VOICES.length) { sel.innerHTML = '<option value="">Browser default (no other voices found)</option>'; $('#vQuick').innerHTML = ''; return; }
  const opt = v => '<option value="' + esc(v.voiceURI) + '">' + esc(vLabel(v)) + '</option>';
  sel.innerHTML = '<option value="">Browser default</option>' + (en.length ? '<optgroup label="English voices">' + en.map(opt).join('') + '</optgroup>' : '') + (rest.length ? '<optgroup label="Other languages (will read with an accent)">' + rest.map(opt).join('') + '</optgroup>' : '');
  sel.value = findVoice() ? VS.voice : '';
  // quick picks: one voice per English accent, up to 6
  const seen = new Set(), picks = [];
  for (const v of en) { const k = v.lang.toLowerCase(); if (!seen.has(k)) { seen.add(k); picks.push(v); } if (picks.length >= 6) break; }
  $('#vQuick').innerHTML = picks.length > 1 ? picks.map(v => '<button class="btn sm' + (v.voiceURI === VS.voice ? ' on' : '') + '" data-vq="' + esc(v.voiceURI) + '">' + esc(ACCENT[v.lang.replace('_', '-')] || v.lang) + '</button>').join('') : '';
}
function saveVoice(restart) {
  store.set('voice', VS);
  $('#vPitchV').textContent = VS.pitch < 0.95 ? 'deeper' : VS.pitch > 1.05 ? 'higher' : 'normal';
  $('#vPitch').value = VS.pitch; $('#vRate').value = String(VS.rate); $('#aRate').value = String(VS.rate);
  $('#vSel').value = findVoice() ? VS.voice : '';
  for (const b of document.querySelectorAll('#vQuick [data-vq]')) b.classList.toggle('on', b.dataset.vq === VS.voice);
  if (restart && speaking && synth) { // re-read the current sentence in the new voice
    queue.unshift(curChunk); curU = null; if (paused) { synth.resume(); paused = false; $('#aPause').textContent = 'Pause'; } synth.cancel(); const nx = speakNext; setTimeout(() => nx && nx(), 80);
  }
}
function testVoice() { speak('Hello! This is how your study notes will sound. Every rung you practise gets you closer to the exam.', 'Voice test'); }
function openVoice(show) { const p = $('#vPanel'); p.hidden = show === undefined ? !p.hidden : !show; if (!p.hidden) { fillVoices(); saveVoice(false); $('#vSel').focus(); } }
if (synth) { fillVoices(); synth.onvoiceschanged = fillVoices; setTimeout(fillVoices, 600); }
$('#vFab').onclick = () => openVoice(); $('#aVoice').onclick = () => openVoice(true); $('#vClose').onclick = () => openVoice(false);
$('#vSel').onchange = e => { VS.voice = e.target.value; saveVoice(true); };
$('#vQuick').onclick = e => { const b = e.target.closest('[data-vq]'); if (b) { VS.voice = b.dataset.vq; saveVoice(true); } };
$('#vPitch').oninput = e => { VS.pitch = +e.target.value; saveVoice(false); };
$('#vPitch').onchange = () => saveVoice(true);
$('#vRate').onchange = e => { VS.rate = +e.target.value; saveVoice(true); };
$('#aRate').onchange = e => { VS.rate = +e.target.value; saveVoice(true); };
$('#vTest').onclick = testVoice;
$('#vReset').onclick = () => { VS.voice = ''; VS.pitch = 1; VS.rate = 1; saveVoice(true); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#vPanel').hidden) openVoice(false); });
document.addEventListener('click', e => { const p = $('#vPanel'); if (!p.hidden && !p.contains(e.target) && !e.target.closest('#vFab,#aVoice')) openVoice(false); });
saveVoice(false);
const SPK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/></svg>';

document.addEventListener('click', e => {
  const cp = e.target.closest('[data-copy]');
  if (cp) { const t = CODES[+cp.dataset.copy]; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1200); }, () => { cp.textContent = 'Select and copy'; }); }
  const sm = e.target.closest('[data-sim]');
  if (sm && window.SIMS) { e.preventDefault(); SIMS.cur = sm.dataset.sim; location.hash = 'sims'; SIMS.show(); window.scrollTo(0, $('nav.tabs').offsetTop); return; }
  const sg = e.target.closest('[data-guide]');
  if (sg) { e.preventDefault(); curGuide = sg.dataset.guide; store.set('guide', curGuide); location.hash = 'guides'; renderGuide(); window.scrollTo(0, $('#v-guides').offsetTop - 60); }
  const gt = e.target.closest('[data-go]');
  if (gt) { e.preventDefault(); if (gt.dataset.test) { curTest = gt.dataset.test; } location.hash = gt.dataset.go; if (gt.dataset.test) renderTests(); }
  const cf = e.target.closest('[data-cards]');
  if (cf) { e.preventDefault(); cardTopic = cf.dataset.cards; buildDeck(); location.hash = 'cards'; renderCards(); }
});

/* ---------- routing ---------- */
const VIEWS = ['exam', 'advice', 'slides', 'guides', 'sims', 'cheat', 'formulas', 'cards', 'mcq', 'tests'];
function route(initial) {
  stopSpeech(); slideAuto = false;
  const h = location.hash.slice(1); const v = VIEWS.includes(h) ? h : 'exam';
  if (v === 'exam') renderDash();
  if (v !== 'mcq') stopMqTimer();
  if (window.SIMS) { if (v === 'sims') SIMS.show(); else SIMS.hide(); }
  for (const x of VIEWS) { $('#v-' + x).classList.toggle('on', x === v); }
  for (const a of document.querySelectorAll('#tabs a')) { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (VIEWS.includes(h) && !initial) { const t = $('nav.tabs'); window.scrollTo(0, t.offsetTop); }
}
window.addEventListener('hashchange', () => route(false));

/* ---------- exam plan ---------- */
function renderExam() {
  const E = window.EXAM;
  $('#examView').innerHTML = '<h2>' + esc(E.title) + '</h2><p class="lead">' + md(E.lead) + '</p>' +
    E.parts.map(p => '<div class="qq"><div class="qh"><b>' + esc(p.q) + '</b><span>' + esc(p.m) + '</span></div>' + B(p.b) +
      '<div class="row" style="margin-top:10px">' + (p.links || []).map(l => l[0] === 'g' ? '<button class="btn sm" data-guide="' + l[1] + '">Guide: ' + esc(l[2]) + '</button>' : l[0] === 't' ? '<button class="btn sm pri" data-go="tests" data-test="' + l[1] + '">' + esc(l[2]) + '</button>' : l[0] === 'v' ? '<button class="btn sm pri" data-go="' + l[1] + '">' + esc(l[2]) + '</button>' : l[0] === 'm' ? '<button class="btn sm cy" data-sim="' + l[1] + '">' + SIMI + esc(l[2]) + '</button>' : '<button class="btn sm" data-cards="' + l[1] + '">' + esc(l[2]) + '</button>').join('') + '</div></div>').join('') +
    '<h3>Seven-day revision plan</h3>' + B(E.plan) + B(E.after);
}

/* ---------- slides ---------- */
let si = 0, slideAuto = false;
function renderSlides() {
  const S = window.SLIDES;
  $('#slideView').innerHTML = '<h2>Narrated lesson</h2><p class="lead">' + S.length + ' teaching slides covering the whole course, built around the final exam. Press <b>Play lesson</b> to hear each slide explained; it moves on by itself when the narration finishes. Arrow keys work too.</p>' +
    '<div class="deck"><div class="stage" id="stage" tabindex="0" aria-live="polite"></div><div class="row" id="slideCtl"></div><div class="dots" id="dots"></div><div class="script" id="scr"></div></div>';
  drawSlide();
}
function renderSlideCtl() {
  const c = $('#slideCtl'); if (!c) return;
  c.innerHTML = '<button class="btn" id="sPrev">Previous</button><button class="btn" id="sNext">Next</button><button class="btn pri" id="sPlay">' + SPK + (slideAuto ? 'Stop lesson' : 'Play lesson') + '</button><button class="btn" id="sOne">' + SPK + 'Read this slide</button>';
  $('#sPrev').onclick = () => go(-1); $('#sNext').onclick = () => go(1);
  $('#sPlay').onclick = () => { slideAuto = !slideAuto; if (slideAuto) narrate(); else stopSpeech(); renderSlideCtl(); };
  $('#sOne').onclick = () => { slideAuto = false; renderSlideCtl(); narrate(); };
}
function drawSlide() {
  const S = window.SLIDES, s = S[si];
  $('#stage').innerHTML = '<div class="tag">' + esc(s.tag || '') + '</div><h3>' + md(s.t) + '</h3>' + (s.l ? '<ul>' + s.l.map(x => '<li>' + md(x) + '</li>').join('') + '</ul>' : '') + (s.m ? '<div class="mathbox">$$' + esc(s.m) + '$$</div>' : '') + (s.c ? codeBlock(s.c) : '') + (s.lad ? '<div class="slad">' + window.LAD.html(s.lad.map(r => ({ r })), { width: 640 }) + '</div>' : '') + (s.pid ? window.PIDD.svg(s.pid) : '') + (s.svg ? '<div class="ssvg">' + s.svg + '</div>' : '') + (s.b ? B(s.b) : '') + '<div class="num">' + (si + 1) + ' / ' + S.length + '</div>';
  $('#dots').innerHTML = S.map((x, i) => '<button class="' + (i === si ? 'on' : '') + '" data-si="' + i + '" aria-label="Slide ' + (i + 1) + '">' + (i + 1) + '</button>').join('');
  for (const d of document.querySelectorAll('#dots button')) d.onclick = () => { si = +d.dataset.si; drawSlide(); if (slideAuto) narrate(); };
  $('#scr').innerHTML = '<b>Narration:</b> ' + md(s.say);
  renderSlideCtl();
}
function go(d) { const n = window.SLIDES.length; si = Math.max(0, Math.min(n - 1, si + d)); drawSlide(); if (slideAuto) narrate(); else stopSpeech(); }
function narrate() { const s = window.SLIDES[si]; speak(s.say, 'Slide ' + (si + 1) + ': ' + s.t.replace(/\[\[|\]\]/g, ''), () => { if (slideAuto && si < window.SLIDES.length - 1) { si++; drawSlide(); narrate(); } else { slideAuto = false; renderSlideCtl(); } }); }

/* ---------- guides ---------- */
let curGuide = store.get('guide', 'intro');
function renderRail() {
  let lastG = '';
  $('#rail').innerHTML = window.GUIDES.map(g => { let h = ''; if (g.grp && g.grp !== lastG) { h = '<div class="grp">' + esc(g.grp) + '</div>'; lastG = g.grp; } return h + '<button data-g="' + g.id + '" class="' + (g.id === curGuide ? 'on' : '') + '">' + esc(g.t) + (g.exam ? '<span class="ex">FINAL</span>' : '') + '</button>'; }).join('');
  for (const b of document.querySelectorAll('#rail button')) b.onclick = () => { curGuide = b.dataset.g; store.set('guide', curGuide); renderGuide(); const d = $('#guideDoc'); if (d.getBoundingClientRect().top < 0) window.scrollTo(0, d.offsetTop - 70); };
}
function renderGuide() {
  stopSpeech();
  const G = window.GUIDES; const i = Math.max(0, G.findIndex(g => g.id === curGuide)); const g = G[i]; curGuide = g.id;
  renderRail();
  $('#guideDoc').innerHTML = (g.exam ? '<span class="pill">On the final exam · ' + esc(g.exam) + '</span>' : '<span class="pill g">' + esc(g.where || 'Course topic') + '</span>') + '<h2>' + esc(g.t) + '</h2><p class="lead">' + md(g.s) + '</p><div class="row"><button class="btn pri" id="gSay">' + SPK + 'Listen to this guide</button>' + (g.cards ? '<button class="btn" data-cards="' + g.cards + '">Flashcards for this topic</button>' : '') + '</div>' + B(g.b) +
    '<div class="row" style="margin-top:28px;justify-content:space-between">' + (i > 0 ? '<button class="btn" data-guide="' + G[i - 1].id + '">← ' + esc(G[i - 1].t) + '</button>' : '<span></span>') + (i < G.length - 1 ? '<button class="btn" data-guide="' + G[i + 1].id + '">' + esc(G[i + 1].t) + ' →</button>' : '') + '</div>';
  $('#gSay').onclick = () => speak(g.t + '. ' + g.s + ' ' + blocksText(g.b), g.t);
}

/* ---------- sheets ---------- */
function renderSheet(el, arr) { el.innerHTML = arr.map(c => '<div class="card"><h4>' + esc(c.t) + '</h4>' + B(c.b) + '</div>').join(''); }

/* ---------- flashcards ---------- */
let deck = [], ci = 0, cardTopic = 'all', marks = store.get('marks', {}), reviewOnly = false;
function buildDeck() {
  deck = window.CARDS.map((c, i) => ({ ...c, i })).filter(c => (cardTopic === 'all' || c.t === cardTopic) && (!reviewOnly || marks[c.i] === 'r'));
  ci = 0;
}
function renderCards() {
  const topics = [...new Set(window.CARDS.map(c => c.t))];
  const known = Object.values(marks).filter(v => v === 'k').length;
  const c = deck[ci];
  $('#cardView').innerHTML = '<div class="row" style="justify-content:space-between"><label class="row">Topic <select id="cTopic"><option value="all">All topics (' + window.CARDS.length + ')</option>' + topics.map(t => '<option ' + (t === cardTopic ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label><div class="row"><button class="btn sm" id="cShuf">Shuffle</button><button class="btn sm" id="cRev">' + (reviewOnly ? 'Show all cards' : 'Only cards to review') + '</button></div></div>' +
    (c ? '<div class="flip" id="flip" tabindex="0" role="button" aria-label="Flip card"><div class="in"><div class="face front"><small>' + esc(c.t) + '</small><div class="fq">' + md(c.f) + '</div></div><div class="face back"><small>Answer</small>' + B(c.b) + '</div></div></div>' +
      '<div class="row" style="justify-content:space-between"><span>Card ' + (ci + 1) + ' of ' + deck.length + (marks[c.i] ? ' · marked ' + (marks[c.i] === 'k' ? 'known' : 'to review') : '') + '</span><div class="row"><button class="btn sm" id="cSay">' + SPK + 'Listen</button></div></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" id="cPrev">Previous</button><button class="btn" id="cBad">Review again</button><button class="btn pri" id="cGood">I know this</button><button class="btn" id="cNext">Next</button></div>'
      : '<p class="note">No cards here yet. ' + (reviewOnly ? 'You have not marked any cards for review in this topic.' : '') + '</p>') +
    '<p style="margin-top:16px">Known: ' + known + ' of ' + window.CARDS.length + '</p><div class="bar"><i style="width:' + (known / window.CARDS.length * 100) + '%"></i></div>';
  $('#cTopic').onchange = e => { cardTopic = e.target.value; buildDeck(); renderCards(); };
  $('#cShuf').onclick = () => { for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } ci = 0; renderCards(); };
  $('#cRev').onclick = () => { reviewOnly = !reviewOnly; buildDeck(); renderCards(); };
  if (!c) return;
  const f = $('#flip'); f.onclick = () => f.classList.toggle('on');
  f.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); f.classList.toggle('on'); } };
  $('#cPrev').onclick = () => { ci = (ci - 1 + deck.length) % deck.length; renderCards(); };
  $('#cNext').onclick = () => { ci = (ci + 1) % deck.length; renderCards(); };
  const mark = v => { marks[c.i] = v; store.set('marks', marks); ci = (ci + 1) % deck.length; renderCards(); };
  $('#cGood').onclick = () => mark('k'); $('#cBad').onclick = () => mark('r');
  $('#cSay').onclick = () => speak('Question. ' + c.f + '. Answer. ' + blocksText(c.b), 'Flashcard');
}

/* ---------- tests ---------- */
let curTest = store.get('test', 'f2512'), tstate = store.get('tstate', {});
function testTotals(T) {
  let tot = 0, got = 0, done = 0; const st = tstate[T.id] || {};
  T.secs.forEach(s => s.qs.forEach(q => { tot += (q.m || 0); const v = st[q.id]; if (v != null) { done += (q.m || 0); got += (q.type === 'mcq' ? (v === q.a ? q.m : 0) : v); } }));
  return { tot, got, done };
}
function renderTests() {
  const TS = window.TESTS; const T = TS.find(t => t.id === curTest) || TS[0]; curTest = T.id; store.set('test', curTest);
  const st = tstate[T.id] || (tstate[T.id] = {});
  const tt = testTotals(T);
  let n = 0;
  const GROUPS = [['mock', 'Mock finals · Section 1 theory (40) + Section 2 ladder logic (60)'], ['final', 'Past finals'], ['ic', 'Mid-semester exams']];
  $('#testView').innerHTML = GROUPS.map(([gk, gl]) => { const ts = TS.filter(t => (t.group || 'final') === gk); return ts.length ? '<div class="tgh">' + esc(gl) + '</div><div class="tl">' + ts.map(t => '<button class="tc ' + (t.id === T.id ? 'on' : '') + '" data-t="' + t.id + '"><b>' + esc(t.title) + '</b><span>' + esc(t.sub) + '</span></button>').join('') + '</div>' : ''; }).join('') +
    '<h3 style="margin-top:0">' + esc(T.title) + '</h3>' + B(T.intro) +
    '<div class="score"><span>Score <b id="sc">' + tt.got + '</b> / ' + tt.done + ' marked · paper total ' + tt.tot + '</span><span class="row">' + (T.time ? '<span class="timer" id="tTime">' + fmtT(tLeft(T)) + '</span><button class="btn sm" id="tGo">' + (tt_run(T) ? 'Pause' : (tLeft(T) < T.time * 60 ? 'Resume' : 'Start ' + T.time + '-min timer')) + '</button>' + (tLeft(T) < T.time * 60 ? '<button class="btn sm" id="tRe">Reset timer</button>' : '') : '') + '<button class="btn sm" id="tReset">Reset answers</button></span></div>' +
    T.secs.map(s => '<div class="sec"><h3>' + esc(s.t) + '</h3>' + B(s.note) + '</div>' + s.qs.map(q => {
      n++; const v = st[q.id];
      let h = '<div class="qq" id="q-' + q.id + '"><div class="qh"><b>' + esc(q.n || ('Question ' + n)) + (q.out ? '<span class="outscope">Flawed question: read the note</span>' : '') + '</b><span>' + (q.m ? '[' + q.m + (q.m === 1 ? ' mark' : ' marks') + ']' : '') + '</span></div>' + B(q.q);
      if (q.type === 'mcq') {
        h += '<div class="opts">' + q.opts.map((o, i) => { let cl = ''; if (v != null) { if (i === q.a) cl = 'right'; else if (i === v) cl = 'wrong'; } return '<button class="opt ' + cl + '" data-q="' + q.id + '" data-i="' + i + '" ' + (v != null ? 'disabled' : '') + '>' + 'ABCDEF'[i] + '. ' + md(o) + '</button>'; }).join('') + '</div>';
        if (v != null) h += '<div class="verdict ' + (v === q.a ? 'y' : 'n') + '">' + (v === q.a ? 'Correct.' : 'Not quite. The answer is ' + 'ABCDEF'[q.a] + '.') + '</div>' + solHtml(q);
      } else {
        h += '<textarea aria-label="Your answer" placeholder="Write your answer or working here before you check" data-draft="' + T.id + q.id + '">' + esc(store.get('d-' + T.id + q.id, '')) + '</textarea>';
        h += '<div class="row" style="margin-top:8px"><button class="btn sm" data-show="' + q.id + '">' + (st['s-' + q.id] ? 'Hide' : 'Show') + ' solution</button></div>';
        if (st['s-' + q.id]) {
          h += solHtml(q) + '<div class="row" style="margin-top:10px"><span>Mark yourself:</span>' + (q.m >= 2 ? [[q.m, 'Full marks'], [Math.ceil(q.m / 2), 'Partly'], [0, 'Missed it']] : [[q.m, 'Got it'], [0, 'Missed it']]).map(x => '<button class="btn sm ' + (v === x[0] ? 'pri' : '') + '" data-self="' + q.id + '" data-v="' + x[0] + '">' + x[1] + (x[0] ? ' (' + x[0] + ')' : '') + '</button>').join('') + '</div>';
        }
      }
      return h + '</div>';
    }).join('')).join('') + B(T.outro);
  for (const b of document.querySelectorAll('.tc')) b.onclick = () => { curTest = b.dataset.t; renderTests(); };
  for (const b of document.querySelectorAll('.opt')) b.onclick = () => { st[b.dataset.q] = +b.dataset.i; save(); keep(b.dataset.q); };
  for (const b of document.querySelectorAll('[data-show]')) b.onclick = () => { st['s-' + b.dataset.show] = !st['s-' + b.dataset.show]; save(); keep(b.dataset.show); };
  for (const b of document.querySelectorAll('[data-self]')) b.onclick = () => { st[b.dataset.self] = +b.dataset.v; save(); keep(b.dataset.self); };
  for (const b of document.querySelectorAll('[data-sol]')) b.onclick = () => { const q = findQ(T, b.dataset.sol); speak(blocksText(q.q) + ' Solution. ' + blocksText(q.sol), q.n || 'Solution'); };
  for (const t of document.querySelectorAll('textarea[data-draft]')) t.oninput = () => store.set('d-' + t.dataset.draft, t.value);
  $('#tReset').onclick = () => { tstate[T.id] = {}; save(); renderTests(); };
  if (T.time) {
    $('#tGo').onclick = () => { const tm = tTimer(T); if (tm.end) { tm.left = Math.max(0, (tm.end - Date.now()) / 1000); tm.end = 0; } else { tm.end = Date.now() + tm.left * 1000; } renderTests(); };
    const re = $('#tRe'); if (re) re.onclick = () => { delete TT[T.id]; renderTests(); };
  }
  function save() { store.set('tstate', tstate); }
  function keep(id) { const el = $('#q-' + id); const top = el ? el.getBoundingClientRect().top : 0; renderTests(); const el2 = $('#q-' + id); if (el2) window.scrollBy(0, el2.getBoundingClientRect().top - top); }
}
function findQ(T, id) { for (const s of T.secs) for (const q of s.qs) if (q.id === id) return q; }
function solHtml(q) { return '<div class="sol"><div class="row" style="justify-content:space-between"><h4>Worked solution</h4><button class="btn sm" data-sol="' + q.id + '">' + SPK + 'Listen to explanation</button></div>' + B(q.sol) + '</div>'; }

/* ---------- paper timers ---------- */
const TT = {};
function tTimer(T) { return TT[T.id] || (TT[T.id] = { left: T.time * 60, end: 0 }); }
function tLeft(T) { const t = TT[T.id]; if (!t) return T.time * 60; return t.end ? Math.max(0, (t.end - Date.now()) / 1000) : t.left; }
function tt_run(T) { const t = TT[T.id]; return !!(t && t.end); }
function fmtT(sec) { sec = Math.ceil(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s2 = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s2).padStart(2, '0'); }
setInterval(() => {
  const el = $('#tTime'); if (!el) return;
  const T = window.TESTS.find(t => t.id === curTest); if (!T || !T.time) return;
  const left = tLeft(T); el.textContent = left <= 0 ? "Time's up!" : fmtT(left);
  el.classList.toggle('low', left > 0 && left < 300 || left <= 0);
  if (left <= 0 && TT[T.id] && TT[T.id].end) { TT[T.id].end = 0; TT[T.id].left = 0; flash("Time's up — put your pen down."); }
}, 500);

/* ---------- progress rings ---------- */
function ring(p, size, txt, sw) {
  sw = sw || 7; const r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, p)));
  return '<svg class="' + (size > 100 ? 'big-ring' : 'ring') + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + Math.round(p * 100) + ' percent"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="' + sw + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--ver)" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')" style="transition:stroke-dashoffset .8s"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="var(--ink)" style="font:700 ' + (size > 100 ? 34 : 15) + 'px var(--serif)">' + txt + '</text></svg>';
}
function renderDash() {
  const known = Object.values(marks).filter(v => v === 'k').length, nc = window.CARDS.length;
  const mastered = Object.values(mstats).filter(v => v === 1).length, nm = window.MCQ.length, seen = Object.keys(mstats).length;
  let got = 0, done = 0; for (const T of window.TESTS) { const x = testTotals(T); got += x.got; done += x.done; }
  const items = [
    ['cards', known / nc, Math.round(known / nc * 100) + '%', known + ' of ' + nc + ' flashcards', 'marked "I know this"'],
    ['mcq', mastered / nm, Math.round(mastered / nm * 100) + '%', mastered + ' of ' + nm + ' MCQs', seen ? 'answered correctly (' + seen + ' tried)' : 'not started yet'],
    ['tests', done ? got / done : 0, done ? Math.round(got / done * 100) + '%' : '–', got + ' / ' + done + ' marks', done ? 'on practice papers so far' : 'no papers marked yet'],
    ['sims', 1, String((window.SIMS && SIMS.list.length) || 0), 'Simulations', 'drag, drop and run real ladder logic']
  ];
  $('#dash').innerHTML = items.map(x => '<button class="stat" data-go="' + x[0] + '">' + ring(x[1], 64, x[2]) + '<div><b>' + esc(x[3]) + '</b><span>' + esc(x[4]) + '</span></div></button>').join('');
}

/* ---------- test advice ---------- */
function renderAdvice() {
  const A = window.ADVICE;
  $('#adviceView').innerHTML = '<h2>' + esc(A.title) + '</h2><p class="lead">' + md(A.lead) + '</p><div class="row" style="margin-bottom:18px"><button class="btn pri" id="advSay">' + SPK + 'Listen to the advice</button></div>' +
    '<div class="adv">' + A.tips.map((t, i) => '<div class="tip"><span class="n">' + (i + 1) + '</span><h3>' + md(t.t) + '</h3>' + B(t.b) + '</div>').join('') + '</div>' +
    '<h3>A two-hour time plan</h3><div class="clock">' + A.budget.map(b => '<div><b>' + esc(b[0]) + '</b><span>' + md(b[1]) + '</span></div>').join('') + '</div>' +
    '<h3>More practice</h3><p>Extra worked problems beyond this kit.</p><ul class="links">' + A.links.map(l => '<li>' + (l[1] ? '<a href="' + l[1] + '" target="_blank" rel="noopener">' + md(l[0]) + '</a>' : md(l[0])) + '</li>').join('') + '</ul>';
  $('#advSay').onclick = () => speak(A.title + '. ' + A.lead + ' ' + A.tips.map((t, i) => 'Tip ' + (i + 1) + '. ' + t.t + '. ' + blocksText(t.b)).join(' '), 'Test advice');
}

/* ---------- MCQ practice ---------- */
let mstats = store.get('mstats', {});
const MT = [...new Set(window.MCQ.map(q => q.t))];
let mset = Object.assign({ topics: MT.slice(), len: 20, order: 'random', filter: 'all', mode: 'practice' }, store.get('mset', {}));
mset.topics = mset.topics.filter(t => MT.includes(t)); if (!mset.topics.length) mset.topics = MT.slice();
let mq = null, mqTimer = 0;
function stopMqTimer() { clearInterval(mqTimer); mqTimer = 0; }
function mPool() {
  return window.MCQ.map((q, i) => i).filter(i => mset.topics.includes(window.MCQ[i].t) && (mset.filter === 'all' || (mset.filter === 'wrong' ? mstats[i] === 0 : mstats[i] == null)));
}
function renderMcq() {
  const v = $('#mcqView');
  if (!mq) return mSetup(v);
  if (mq.done) return mResults(v);
  mQuestion(v);
}
function mSetup(v) {
  const pool = mPool();
  const seen = Object.keys(mstats).length, right = Object.values(mstats).filter(x => x === 1).length;
  const chip = (grp, val, label, on, sub) => '<button class="chip ' + (on ? 'on' : '') + '" data-g="' + grp + '" data-v="' + esc(val) + '">' + label + (sub ? ' <small>' + sub + '</small>' : '') + '</button>';
  v.innerHTML = '<div class="dash">' +
    '<div class="stat">' + ring(right / window.MCQ.length, 64, Math.round(right / window.MCQ.length * 100) + '%') + '<div><b>' + right + ' mastered</b><span>of ' + window.MCQ.length + ' questions</span></div></div>' +
    '<div class="stat">' + ring(seen ? right / seen : 0, 64, seen ? Math.round(right / seen * 100) + '%' : '–') + '<div><b>Accuracy</b><span>' + seen + ' questions tried</span></div></div>' +
    '<div class="stat">' + ring(Object.values(mstats).filter(x => x === 0).length / window.MCQ.length, 64, String(Object.values(mstats).filter(x => x === 0).length)) + '<div><b>To review</b><span>last answer was wrong</span></div></div></div>' +
    '<div class="mq-setup">' +
    '<div class="grp"><h4>Topics <button class="btn sm" id="mAll" style="margin-left:8px">All</button> <button class="btn sm" id="mNone">None</button></h4><div class="chips">' +
    MT.map(t => { const ids = window.MCQ.map((q, i) => i).filter(i => window.MCQ[i].t === t); const ok = ids.filter(i => mstats[i] === 1).length; return chip('topic', t, esc(t), mset.topics.includes(t), ok + '/' + ids.length); }).join('') + '</div></div>' +
    '<div class="grp"><h4>Which questions</h4><div class="chips">' + chip('filter', 'all', 'All', mset.filter === 'all') + chip('filter', 'wrong', 'Ones I got wrong', mset.filter === 'wrong') + chip('filter', 'unseen', 'Not tried yet', mset.filter === 'unseen') + '</div></div>' +
    '<div class="grp"><h4>How many</h4><div class="chips">' + [10, 20, 40, 0].map(n => chip('len', n, n ? n + ' questions' : 'All available', mset.len === n)).join('') + '</div></div>' +
    '<div class="grp"><h4>Order</h4><div class="chips">' + chip('order', 'random', 'Shuffled', mset.order === 'random') + chip('order', 'seq', 'In topic order', mset.order === 'seq') + '</div></div>' +
    '<div class="grp"><h4>Mode</h4><div class="chips">' + chip('mode', 'practice', 'Practice: explanation after each answer', mset.mode === 'practice') + chip('mode', 'exam', 'Exam style: timed, marked at the end (1 min per question)', mset.mode === 'exam') + '</div></div>' +
    '<div class="row"><button class="btn pri" id="mStart" ' + (pool.length ? '' : 'disabled') + '>Start ' + Math.min(mset.len || pool.length, pool.length) + ' questions</button><span style="color:var(--mut)">' + pool.length + ' available with these settings</span>' + (seen ? '<button class="btn sm" id="mClear">Clear my MCQ history</button>' : '') + '</div></div>';
  for (const c of v.querySelectorAll('.chip')) c.onclick = () => {
    const g = c.dataset.g, val = c.dataset.v;
    if (g === 'topic') { mset.topics = mset.topics.includes(val) ? mset.topics.filter(x => x !== val) : mset.topics.concat(val); }
    else if (g === 'len') mset.len = +val; else mset[g] = val;
    store.set('mset', mset); renderMcq();
  };
  $('#mAll').onclick = () => { mset.topics = MT.slice(); store.set('mset', mset); renderMcq(); };
  $('#mNone').onclick = () => { mset.topics = []; store.set('mset', mset); renderMcq(); };
  const cl = $('#mClear'); if (cl) cl.onclick = () => { mstats = {}; store.set('mstats', mstats); renderMcq(); };
  $('#mStart').onclick = () => startMq(pool);
}
function startMq(pool) {
  let ids = pool.slice();
  if (mset.order === 'random') for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  if (mset.len) ids = ids.slice(0, mset.len);
  mq = { ids, i: 0, ans: {}, mode: mset.mode, done: false, end: mset.mode === 'exam' ? Date.now() + ids.length * 60000 : 0 };
  stopMqTimer();
  if (mq.end) mqTimer = setInterval(() => { const el = $('#mqT'); const left = (mq.end - Date.now()) / 1000; if (el) { el.textContent = fmtT(Math.max(0, left)); el.classList.toggle('low', left < 60); } if (left <= 0) finishMq(); }, 500);
  renderMcq(); window.scrollTo(0, $('nav.tabs').offsetTop);
}
function mQuestion(v) {
  const id = mq.ids[mq.i], q = window.MCQ[id], a = mq.ans[id], n = mq.ids.length;
  const answered = Object.keys(mq.ans).length, correct = mq.ids.filter(k => mq.ans[k] === window.MCQ[k].a).length;
  const show = mq.mode === 'practice' && a != null;
  v.innerHTML = '<div class="mq-top"><b>Question ' + (mq.i + 1) + ' of ' + n + '</b>' + (mq.mode === 'exam' ? '<span class="timer" id="mqT">' + fmtT(Math.max(0, (mq.end - Date.now()) / 1000)) + '</span>' : '<span>Score ' + correct + ' / ' + answered + '</span>') + '<button class="btn sm" id="mQuit">' + (mq.mode === 'exam' ? 'Finish and mark' : 'End session') + '</button></div>' +
    '<div class="bar" style="margin-bottom:16px"><i style="width:' + ((mq.mode === 'exam' ? answered : mq.i + (a != null ? 1 : 0)) / n * 100) + '%"></i></div>' +
    '<div class="mq-card"><div class="tag">' + esc(q.t) + '</div><div class="qt">' + md(q.q) + '</div>' + (q.code ? codeBlock(q.code) : '') +
    q.opts.map((o, i) => { let cl = ''; if (show) { if (i === q.a) cl = 'right'; else if (i === a) cl = 'wrong'; } else if (a === i) cl = 'sel'; return '<button class="mopt ' + cl + '" data-i="' + i + '" ' + (show ? 'disabled' : '') + '><span class="L">' + 'ABCDEF'[i] + '</span><span>' + md(o) + '</span></button>'; }).join('') +
    (show ? '<div class="sol"><div class="row" style="justify-content:space-between"><h4 class="verdict ' + (a === q.a ? 'y' : 'n') + '">' + (a === q.a ? 'Correct!' : 'Not quite — the answer is ' + 'ABCDEF'[q.a] + '.') + '</h4><button class="btn sm" id="mSay">' + SPK + 'Listen</button></div>' + B(q.sol) + '</div>' : '') +
    '<div class="row" style="margin-top:16px;justify-content:space-between">' + (mq.mode === 'exam' ? '<button class="btn" id="mPrev" ' + (mq.i ? '' : 'disabled') + '>Previous</button>' : '<span></span>') +
    ((mq.mode === 'exam' || show) ? '<button class="btn pri" id="mNext">' + (mq.i === n - 1 ? 'See results' : 'Next question') + '</button>' : '<span class="kbd">press A–D</span>') + '</div></div>' +
    (mq.mode === 'exam' ? '<div class="nav-dots">' + mq.ids.map((k, i) => '<button class="' + (i === mq.i ? 'cur ' : '') + (mq.ans[k] != null ? 'ans' : '') + '" data-j="' + i + '">' + (i + 1) + '</button>').join('') + '</div>' : '');
  for (const b of v.querySelectorAll('.mopt')) b.onclick = () => pickMq(+b.dataset.i);
  const nx = $('#mNext'); if (nx) nx.onclick = nextMq;
  const pv = $('#mPrev'); if (pv) pv.onclick = () => { mq.i--; renderMcq(); };
  for (const d of v.querySelectorAll('.nav-dots button')) d.onclick = () => { mq.i = +d.dataset.j; renderMcq(); };
  $('#mQuit').onclick = finishMq;
  const sy = $('#mSay'); if (sy) sy.onclick = () => speak(q.q + ' ' + (q.code ? 'Code is shown on screen. ' : '') + 'The answer is ' + 'ABCDEF'[q.a] + ', ' + q.opts[q.a] + '. ' + blocksText(q.sol), 'Explanation');
}
function pickMq(i) {
  const id = mq.ids[mq.i], q = window.MCQ[id];
  if (mq.mode === 'practice') { if (mq.ans[id] != null) return; mq.ans[id] = i; mstats[id] = i === q.a ? 1 : 0; store.set('mstats', mstats); }
  else mq.ans[id] = i;
  renderMcq();
}
function nextMq() { if (mq.i < mq.ids.length - 1) { mq.i++; renderMcq(); } else finishMq(); }
function finishMq() {
  if (!mq || mq.done) return;
  stopMqTimer(); mq.done = true;
  if (mq.mode === 'exam') for (const k of mq.ids) if (mq.ans[k] != null) mstats[k] = mq.ans[k] === window.MCQ[k].a ? 1 : 0;
  store.set('mstats', mstats); renderMcq(); window.scrollTo(0, $('nav.tabs').offsetTop);
  const ids = mq.ids.filter(k => mq.ans[k] != null), pct = ids.length ? ids.filter(k => mq.ans[k] === window.MCQ[k].a).length / mq.ids.length : 0;
  if (pct >= 0.8) confetti();
}
function mResults(v) {
  const n = mq.ids.length, right = mq.ids.filter(k => mq.ans[k] === window.MCQ[k].a), wrong = mq.ids.filter(k => mq.ans[k] !== window.MCQ[k].a);
  const pct = right.length / n;
  const msg = pct >= 0.9 ? 'Outstanding — exam ready on these topics.' : pct >= 0.75 ? 'Strong work. Review the few you missed below.' : pct >= 0.5 ? 'Good base. Go through each explanation below, then retry the wrong ones.' : 'Keep going — read the guides for the weak topics, then retry.';
  const byT = {}; for (const k of mq.ids) { const t = window.MCQ[k].t; byT[t] = byT[t] || [0, 0]; byT[t][1]++; if (mq.ans[k] === window.MCQ[k].a) byT[t][0]++; }
  v.innerHTML = '<div class="mq-card"><div class="res">' + ring(pct, 180, Math.round(pct * 100) + '%', 12) + '<div><h3 style="margin-top:0">' + right.length + ' of ' + n + ' correct</h3><p>' + msg + '</p>' +
    '<table><thead><tr><th>Topic</th><th>Score</th></tr></thead><tbody>' + Object.entries(byT).map(([t, x]) => '<tr><td>' + esc(t) + '</td><td>' + x[0] + ' / ' + x[1] + '</td></tr>').join('') + '</tbody></table>' +
    '<div class="row">' + (wrong.length ? '<button class="btn pri" id="mRetry">Retry the ' + wrong.length + ' I missed</button>' : '') + '<button class="btn" id="mNew">New quiz</button></div></div></div></div>' +
    (wrong.length ? '<h3>Review what you missed</h3><div class="wrongs">' + wrong.map(k => { const q = window.MCQ[k], a = mq.ans[k]; return '<details><summary>Q' + (mq.ids.indexOf(k) + 1) + ' · ' + esc(q.t) + ' — ' + md(q.q) + '</summary>' + (q.code ? codeBlock(q.code) : '') + '<p>Your answer: <b style="color:var(--bad)">' + (a == null ? 'not answered' : 'ABCDEF'[a] + '. ' + md(q.opts[a])) + '</b><br>Correct: <b style="color:var(--ok)">' + 'ABCDEF'[q.a] + '. ' + md(q.opts[q.a]) + '</b></p>' + B(q.sol) + '</details>'; }).join('') + '</div>' : '');
  const rt = $('#mRetry'); if (rt) rt.onclick = () => { const keepMode = mset.mode; mq = null; mset.mode = 'practice'; startMq(wrong); mset.mode = keepMode; };
  $('#mNew').onclick = () => { mq = null; renderMcq(); };
}
window.confettiBurst = () => confetti();
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ff8a1f', '#ffa346', '#ffffff', '#ffcf99'];
  box.innerHTML = Array.from({ length: 90 }, (_, i) => '<i style="left:' + Math.random() * 100 + '%;background:' + cols[i % 4] + ';animation-delay:' + Math.random() * .8 + 's;animation-duration:' + (2 + Math.random() * 1.5) + 's"></i>').join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
}

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const v = location.hash.slice(1);
  if (v === 'slides' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { go(e.key === 'ArrowRight' ? 1 : -1); }
  if (v === 'mcq' && mq && !mq.done) {
    const k = e.key.toUpperCase(); const map = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
    if (k in map && !e.ctrlKey && !e.metaKey) { e.preventDefault(); pickMq(map[k]); }
    else if (e.key === 'Enter' && $('#mNext')) { e.preventDefault(); nextMq(); }
    else if (mq.mode === 'exam' && e.key === 'ArrowRight' && mq.i < mq.ids.length - 1) { mq.i++; renderMcq(); }
    else if (mq.mode === 'exam' && e.key === 'ArrowLeft' && mq.i > 0) { mq.i--; renderMcq(); }
  }
  if (v === 'cards' && deck.length && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { ci = (ci + (e.key === 'ArrowRight' ? 1 : -1) + deck.length) % deck.length; renderCards(); }
  if (v === 'cards' && e.key === ' ' && $('#flip') && document.activeElement !== $('#flip')) { e.preventDefault(); $('#flip').classList.toggle('on'); }
});

/* ---------- boot ---------- */
mobs.observe(document.body, { childList: true, subtree: true });
renderExam(); renderAdvice(); renderMcq(); renderSlides(); renderGuide();
renderSheet($('#cheatView'), window.CHEAT); renderSheet($('#formView'), window.FORMULAS);
buildDeck(); renderCards(); renderTests(); route(true);
if (!synth) for (const b of document.querySelectorAll('#gSay,#sPlay,#sOne')) b.title = 'Audio is not supported in this browser';
}
