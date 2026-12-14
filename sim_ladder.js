/* Ladder Logic Lab: drag-and-drop rung editor with a live PLC scan, a process view and automatic answer checking. */
window.LADLAB = (() => {
  const COLS = 6, ROWS = 3, OROWS = 3;
  const INS = ['XIC', 'XIO', 'ONS', 'GRT', 'LES', 'GEQ', 'LEQ', 'EQU', 'WIRE'];
  const OUTI = ['OTE', 'OTL', 'OTU', 'TON', 'TOF', 'RTO', 'CTU', 'RES'];
  const NEEDS_VAL = { GRT: 'Compare with', LES: 'Compare with', GEQ: 'Compare with', LEQ: 'Compare with', EQU: 'Compare with', TON: 'Preset (s)', TOF: 'Preset (s)', RTO: 'Preset (s)', CTU: 'Preset (counts)' };
  const E = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const blank = () => ({ cells: Array.from({ length: ROWS }, () => Array(COLS).fill(null)), outs: Array(OROWS).fill(null) });

  /* ---------- symbol drawing for a grid cell ---------- */
  function sym(op, a, live) {
    const c = live ? 'var(--lon)' : 'var(--lsym)';
    const t = (x, y, s, cl, an) => '<text x="' + x + '" y="' + y + '" class="' + cl + '" text-anchor="' + (an || 'middle') + '">' + E(s) + '</text>';
    let g = '';
    if (op === 'WIRE') g += '<text x="45" y="58" class="ldesc" text-anchor="middle">wire</text>';
    else if (op === 'XIC' || op === 'XIO') { g += '<path d="M38,21V49M52,21V49" stroke="' + c + '" stroke-width="3"/>'; if (op === 'XIO') g += '<path d="M39,47L51,23" stroke="' + c + '" stroke-width="2.4"/>'; }
    else if (op === 'ONS') g += '<rect x="27" y="24" width="36" height="22" rx="3" class="lbox' + (live ? ' hot' : '') + '"/>' + t(45, 39, 'ONS', 'lop');
    else if (/^(GRT|LES|GEQ|LEQ|EQU|NEQ)$/.test(op)) g += '<rect x="12" y="20" width="66" height="30" rx="3" class="lbox' + (live ? ' hot' : '') + '"/>' + t(45, 33, op, 'lop') + t(45, 45, ({ GRT: '>', LES: '<', GEQ: '≥', LEQ: '≤', EQU: '=' }[op]) + ' ' + (a[1] != null ? a[1] : '?'), 'lv');
    else if (/^(TON|TOF|RTO|CTU|CTD)$/.test(op)) g += '<rect x="12" y="18" width="66" height="34" rx="3" class="lbox' + (live ? ' hot' : '') + '"/>' + t(45, 32, op, 'lop') + t(45, 46, 'PRE ' + (a[1] != null ? a[1] : '?'), 'lv');
    else { g += '<path d="M37,21Q28,35 37,49M53,21Q62,35 53,49" stroke="' + c + '" stroke-width="3" fill="none"/>'; const L = { OTL: 'L', OTU: 'U', RES: 'R' }[op]; if (L) g += t(45, 40, L, 'lop'); }
    return g;
  }
  const isBox = op => /^(GRT|LES|GEQ|LEQ|EQU|NEQ|TON|TOF|RTO|CTU|CTD|ONS)$/.test(op);
  const symEdges = op => op === 'WIRE' ? [45, 45] : isBox(op) ? (/^(TON|TOF|RTO|CTU|CTD)$/.test(op) ? [12, 78] : op === 'ONS' ? [27, 63] : [12, 78]) : (/^(XIC|XIO)$/.test(op) ? [38, 52] : [35, 55]);

  /* ---------- grid → tree ---------- */
  function analyse(R, ri) {
    const runs = [];
    for (let r = 1; r < ROWS; r++) { let c = 0; while (c < COLS) { if (R.cells[r][c]) { const a = c; while (c < COLS && R.cells[r][c]) c++; runs.push({ r, a, b: c - 1 }); } else c++; } }
    const groups = [];
    for (const run of runs) { let g = groups.find(x => x.a === run.a && x.b === run.b); if (!g) { g = { a: run.a, b: run.b, rows: [] }; groups.push(g); } g.rows.push(run.r); }
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) { const A = groups[i], B = groups[j]; if (!(A.b < B.a || B.b < A.a)) return { err: 'Rung ' + ri + ': two branches overlap without lining up. Make branches below the same cells start and end in the same columns.' }; }
    const id = (r, c) => 'k' + ri + '_' + r + '_' + c;
    const trim = a => { const o = a.map(v => v == null ? '' : String(v)); while (o.length > 1 && o[o.length - 1] === '') o.pop(); return o; };
    const node = (r, c) => { const x = R.cells[r][c]; return { k: 'ins', op: x.op, args: trim(x.a), id: id(r, c) }; };
    const items = []; let col = 0;
    while (col < COLS) {
      const g = groups.find(x => x.a === col);
      if (g) {
        const paths = [0].concat(g.rows).map(r => { const its = []; for (let c = g.a; c <= g.b; c++) if (R.cells[r][c] && R.cells[r][c].op !== 'WIRE') its.push(node(r, c)); return { k: 'ser', items: its, id: 'p' + ri + '_' + r + '_' + g.a }; });
        items.push({ k: 'par', paths, id: 'g' + ri + '_' + g.a });
        col = g.b + 1;
      } else { if (R.cells[0][col] && R.cells[0][col].op !== 'WIRE') items.push(node(0, col)); col++; }
    }
    const outs = []; R.outs.forEach((o, r) => { if (o) outs.push({ k: 'ins', op: o.op, args: trim(o.a), id: 'o' + ri + '_' + r }); });
    if (!outs.length && !items.length) return { err: 'Rung ' + ri + ': empty. Drag a contact into the left grid and an output into the right column.', empty: true };
    if (!outs.length) return { err: 'Rung ' + ri + ' has no output instruction. Every rung must end in a coil, timer, counter or reset.' };
    if (outs.length === 1) items.push(outs[0]); else items.push({ k: 'par', paths: outs.map((o, i) => ({ k: 'ser', items: [o], id: 'op' + ri + '_' + i })), id: 'og' + ri });
    for (const it of [].concat(...items.map(x => x.k === 'par' ? x.paths.flatMap(p => p.items) : [x]))) {
      if (!it.args[0]) return { err: 'Rung ' + ri + ': the ' + it.op + ' instruction has no tag yet. Drag a tag onto it, or tap it to choose one.' };
      if (NEEDS_VAL[it.op] && (it.args[1] === '' || it.args[1] == null)) return { err: 'Rung ' + ri + ': ' + it.op + ' ' + it.args[0] + ' needs a value (' + NEEDS_VAL[it.op].toLowerCase() + '). Tap it to set one.' };
    }
    const tree = { k: 'ser', items, id: 's' + ri };
    return { tree, groups, text: toText(tree) };
  }
  function toText(n) {
    if (n.k === 'ser') return n.items.map(toText).join('');
    if (n.k === 'par') return '[' + n.paths.map(toText).join(',') + ']';
    return n.op + '(' + n.args.join(',') + ')';
  }
  /* text → grid (model answers); supports one level of branching */
  function fromText(t) {
    const tree = LAD.parse(t); const R = blank(); let col = 0;
    const items = tree.items.slice(); let k = items.length; while (k > 0 && LAD.isOut(items[k - 1])) k--;
    for (const it of items.slice(0, k)) {
      if (it.k === 'ins') { R.cells[0][col++] = { op: it.op, a: it.args.slice() }; }
      else { const w = Math.max(...it.paths.map(p => p.items.length)); it.paths.forEach((p, r) => { if (r >= ROWS) return; for (let i = 0; i < w; i++) { const x = p.items[i]; if (x) R.cells[r][col + i] = { op: x.op, a: x.args.slice() }; else if (r > 0) R.cells[r][col + i] = { op: 'WIRE', a: [] }; } }); col += w; }
    }
    let r = 0; for (const it of items.slice(k)) { if (it.k === 'ins') R.outs[r++] = { op: it.op, a: it.args.slice() }; else it.paths.forEach(p => { R.outs[r++] = { op: p.items[0].op, a: p.items[0].args.slice() }; }); }
    return R;
  }

  /* ---------- build ---------- */
  function build(root) {
    const QS = window.LADQ || [];
    let qi = 0; try { qi = Math.max(0, QS.findIndex(q => q.id === localStorage.getItem('elng3040-ladq'))); } catch (e) {}
    let rungs = [blank()], st = null, prog = null, running = false, timer = 0, speed = 1, armed = null, sel = null, lastPw = {}, plant = {};
    const keyFor = () => 'elng3040-lad-' + QS[qi].id;
    function load() { try { const v = JSON.parse(localStorage.getItem(keyFor()) || 'null'); rungs = v && v.length ? v : [blank()]; } catch (e) { rungs = [blank()]; } }
    function save() { try { localStorage.setItem(keyFor(), JSON.stringify(rungs)); } catch (e) {} }
    load();
    root.innerHTML = '<div class="ll"><div class="llq" id="llQ"></div>' +
      '<div class="llbar"><div class="pal" id="llPal"></div><div class="lltags" id="llTags"></div></div>' +
      '<div class="llmain"><div class="llgrid" id="llGrid"></div><div class="llside"><div class="panel"><h4>Run the PLC</h4><div class="row"><button class="btn pri" id="llRun">Run</button><button class="btn sm" id="llReset">Reset values</button><label class="row" style="gap:6px;font-size:14px">Speed <select id="llSpeed"><option value="1">×1</option><option value="10">×10</option><option value="60">×60</option></select></label></div><div id="llMsg" class="llmsg"></div><div id="llIO"></div><div id="llPlant"></div></div></div></div>' +
      '<div class="row" style="margin-top:14px"><button class="btn sm" id="llAdd">+ Add rung</button><button class="btn sm" id="llClear">Clear all rungs</button><button class="btn sm cy" id="llCheck">Check my answer</button><button class="btn sm" id="llHint">Hint</button><button class="btn sm" id="llModel">Load model answer</button><button class="btn sm" id="llText">Show as Studio 5000 text</button><span class="trash" id="llTrash" data-drop="trash">🗑 Drop here to delete</span></div>' +
      '<div id="llOut"></div><div class="pop" id="llPop" hidden></div></div>';
    const $ = s => root.querySelector(s);
    let hintN = 0;

    function drawQ() {
      const q = QS[qi];
      $('#llQ').innerHTML = '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><label class="row" style="gap:8px">Exercise <select id="llSel">' + QS.map((x, i) => '<option value="' + i + '"' + (i === qi ? ' selected' : '') + '>' + (i + 1) + '. ' + E(x.title) + ' · ' + E(x.level) + '</option>').join('') + '</select></label></div></div><div class="llbrief"><h4>' + E(q.title) + '</h4>' + q.brief.map(p => '<p>' + mdl(p) + '</p>').join('') + '<div class="iolist"><b>I/O list</b><table><thead><tr><th>Tag</th><th>Type</th><th>Description</th></tr></thead><tbody>' + q.tags.map(t => '<tr><td><code>' + E(t.n) + '</code></td><td>' + ({ pb: 'Input · push button', sw: 'Input · switch', sensor: 'Input · sensor', analog: 'Input · analogue', out: 'Output', bit: 'Internal bit' }[t.k] || t.k) + '</td><td>' + E(t.d) + '</td></tr>').join('') + '</tbody></table></div></div>';
      $('#llSel').onchange = e => { stop(); qi = +e.target.value; try { localStorage.setItem('elng3040-ladq', QS[qi].id); } catch (er) {} load(); hintN = 0; $('#llOut').innerHTML = ''; drawQ(); drawTags(); drawGrid(); resetState(); };
    }
    const mdl = s => E(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, '<code>$1</code>');
    function drawPal() {
      const chip = op => '<div class="pchip" data-drag="ins" data-op="' + op + '" title="' + E(LAD.NAMES[op] || op) + '"><svg viewBox="0 0 90 70" width="50" height="39">' + '<line x1="0" y1="35" x2="' + symEdges(op)[0] + '" y2="35" class="lw"/><line x1="' + symEdges(op)[1] + '" y1="35" x2="90" y2="35" class="lw"/>' + sym(op, [null, null], false) + '</svg><span>' + op + '</span></div>';
      $('#llPal').innerHTML = '<div class="pgrp"><b>Inputs (conditions)</b><div class="pchips">' + INS.map(chip).join('') + '</div></div><div class="pgrp"><b>Outputs (actions)</b><div class="pchips">' + OUTI.map(chip).join('') + '</div></div>';
    }
    function allTags() {
      const q = QS[qi]; const list = q.tags.map(t => t.n);
      const extra = new Set();
      rungs.forEach(R => { R.outs.forEach(o => { if (o && /^(TON|TOF|RTO)$/.test(o.op) && o.a[0]) ['DN', 'TT', 'EN'].forEach(b => extra.add(o.a[0] + '.' + b)); if (o && o.op === 'CTU' && o.a[0]) ['DN'].forEach(b => extra.add(o.a[0] + '.' + b)); if (o && /^(OTE|OTL|OTU)$/.test(o.op) && o.a[0] && !list.includes(o.a[0])) extra.add(o.a[0]); }); });
      return { list, extra: [...extra] };
    }
    function drawTags() {
      const q = QS[qi]; const { extra } = allTags();
      $('#llTags').innerHTML = '<b>Tags</b> <span class="muted">drag onto an instruction</span><div class="tchips">' + q.tags.map(t => '<span class="tchip k-' + t.k + '" data-drag="tag" data-tag="' + E(t.n) + '" title="' + E(t.d) + '">' + E(t.n) + '</span>').join('') + extra.map(t => '<span class="tchip k-bit" data-drag="tag" data-tag="' + E(t) + '">' + E(t) + '</span>').join('') + '<span class="tchip k-new" id="llNewTag" title="Make your own internal bit or timer/counter name">+ new tag</span></div>';
      $('#llNewTag').onclick = () => { const n = prompt('Name for a new tag (letters, numbers, underscore). For a timer or counter use names like T_Mix or C_Batch.'); if (n && /^[A-Za-z_]\w{0,20}$/.test(n)) { (q.custom = q.custom || []).push(n); q.tags.push({ n, k: 'bit', d: 'Your internal tag' }); drawTags(); } };
    }
    function cellPower(R, ri) {
      const P = {}; const pw = lastPw; if (!running && !st) return P;
      const an = analyse(R, ri); if (an.err) return P;
      let p = true; const mark = (r, c, a, b) => { P[r + '_' + c] = [a, b]; };
      let col = 0;
      while (col < COLS) {
        const g = an.groups.find(x => x.a === col);
        if (g) {
          const pin = p; let out = false;
          [0].concat(g.rows).forEach(r => { let q = pin; for (let c = g.a; c <= g.b; c++) { const cell = R.cells[r][c]; if (cell) { const v = pw['k' + ri + '_' + r + '_' + c]; const o = v ? v[1] : false; mark(r, c, q, o); q = o; } else mark(r, c, q, q); } out = out || q; });
          P['g' + g.a] = [pin, out]; p = out; col = g.b + 1;
        } else { const cell = R.cells[0][col]; if (cell) { const v = pw['k' + ri + '_0_' + col]; const o = v ? v[1] : false; mark(0, col, p, o); p = o; } else mark(0, col, p, p); col++; }
      }
      P.out = p; return P;
    }
    function drawGrid() {
      const html = rungs.map((R, ri) => {
        const an = analyse(R, ri); const groups = an.groups || [];
        const P = cellPower(R, ri);
        const vflags = {};
        for (const g of groups) { const m = Math.max(...g.rows); for (let r = 0; r <= m; r++) { vflags[r + '_' + g.a] = Object.assign(vflags[r + '_' + g.a] || {}, { L: r === 0 ? 'b' : r === m ? 't' : 'f', Lp: P['g' + g.a] ? P['g' + g.a][0] : false }); vflags[r + '_' + g.b] = Object.assign(vflags[r + '_' + g.b] || {}, { R: r === 0 ? 'b' : r === m ? 't' : 'f', Rp: P['g' + g.a] ? P['g' + g.a][1] : false }); } }
        let cells = '';
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const x = R.cells[r][c]; const p = P[r + '_' + c]; const vf = vflags[r + '_' + c] || {};
          const inGroup = r > 0 && groups.some(g => g.rows.includes(r) && c >= g.a && c <= g.b);
          const wire = r === 0 || inGroup;
          const live = !!(p && p[1]);
          let s = '';
          const wc = b => 'stroke="' + (b ? 'var(--lon)' : 'var(--lwire)') + '"';
          if (x) { const [e1, e2] = symEdges(x.op); s += '<line x1="0" y1="35" x2="' + e1 + '" y2="35" ' + wc(p && p[0]) + ' stroke-width="2.4"/><line x1="' + e2 + '" y1="35" x2="90" y2="35" ' + wc(live) + ' stroke-width="2.4"/>' + sym(x.op, x.a, live) + (x.op === 'WIRE' ? '' : '<text x="45" y="13" class="ltag" text-anchor="middle">' + E(x.a[0] || '?tag') + '</text>'); }
          else if (wire) s += '<line x1="0" y1="35" x2="90" y2="35" ' + wc(p && p[0]) + ' stroke-width="2.4"/>';
          if (vf.L) s += '<line x1="1.5" y1="' + (vf.L === 'b' ? 35 : 0) + '" x2="1.5" y2="' + (vf.L === 't' ? 35 : 70) + '" ' + wc(vf.Lp) + ' stroke-width="2.4"/>';
          if (vf.R) s += '<line x1="88.5" y1="' + (vf.R === 'b' ? 35 : 0) + '" x2="88.5" y2="' + (vf.R === 't' ? 35 : 70) + '" ' + wc(vf.Rp) + ' stroke-width="2.4"/>';
          cells += '<div class="lc' + (x ? ' has' : '') + (wire ? ' w' : '') + (sel && sel.ri === ri && sel.z === 'i' && sel.r === r && sel.c === c ? ' sel' : '') + '" data-drop="cell" data-ri="' + ri + '" data-r="' + r + '" data-c="' + c + '" ' + (x ? 'data-drag="cell"' : '') + ' style="grid-row:' + (r + 1) + ';grid-column:' + (c + 1) + '"><svg viewBox="0 0 90 70" preserveAspectRatio="none">' + s + '</svg></div>';
        }
        let outs = '';
        const pout = P.out;
        const nOut = R.outs.reduce((m, o, i) => o ? i : m, 0);
        for (let r = 0; r < OROWS; r++) {
          const o = R.outs[r]; let s = '';
          const wc = b => 'stroke="' + (b ? 'var(--lon)' : 'var(--lwire)') + '"';
          const pin = running && pout;
          if (o) { const [e1, e2] = symEdges(o.op); s += '<line x1="0" y1="35" x2="' + e1 + '" y2="35" ' + wc(pin) + ' stroke-width="2.4"/><line x1="' + e2 + '" y1="35" x2="90" y2="35" ' + wc(pin) + ' stroke-width="2.4"/>' + sym(o.op, o.a, pin) + '<text x="45" y="13" class="ltag" text-anchor="middle">' + E(o.a[0] || '?tag') + '</text>'; }
          else if (r === 0) s += '<line x1="0" y1="35" x2="90" y2="35" ' + wc(pin) + ' stroke-width="2.4"/>';
          if (nOut > 0 && r <= nOut) { s += '<line x1="1.5" y1="' + (r === 0 ? 35 : 0) + '" x2="1.5" y2="' + (r === nOut ? 35 : 70) + '" ' + wc(pin) + ' stroke-width="2.4"/><line x1="88.5" y1="' + (r === 0 ? 35 : 0) + '" x2="88.5" y2="' + (r === nOut ? 35 : 70) + '" ' + wc(pin) + ' stroke-width="2.4"/>'; }
          outs += '<div class="lc out' + (o ? ' has' : '') + (sel && sel.ri === ri && sel.z === 'o' && sel.r === r ? ' sel' : '') + '" data-drop="out" data-ri="' + ri + '" data-r="' + r + '" ' + (o ? 'data-drag="out"' : '') + ' style="grid-row:' + (r + 1) + '"><svg viewBox="0 0 90 70" preserveAspectRatio="none">' + s + '</svg></div>';
        }
        return '<div class="lrung' + (an.err && !an.empty ? ' bad' : '') + '"><div class="lrh"><span>Rung ' + String(ri).padStart(3, '0') + '</span>' + (an.err ? '<span class="lerr' + (an.empty ? ' muted' : '') + '">' + E(an.err.replace(/^Rung \d+: /, '')) + '</span>' : '<code class="ltxt">' + E(an.text) + '</code>') + '<span class="row" style="gap:4px"><button class="btn sm" data-rup="' + ri + '" title="Move rung up" aria-label="Move rung up">↑</button><button class="btn sm" data-rdel="' + ri + '" aria-label="Delete rung">Delete</button></span></div>' +
          '<div class="lrbody"><div class="llrail l' + (running ? ' on' : '') + '"></div><div class="lin">' + cells + '</div><div class="lgap' + (running && pout ? ' on' : '') + '"></div><div class="lout">' + outs + '</div><div class="llrail r"></div></div></div>';
      }).join('');
      $('#llGrid').innerHTML = html;
      for (const b of root.querySelectorAll('[data-rdel]')) b.onclick = () => { if (rungs.length === 1) rungs = [blank()]; else rungs.splice(+b.dataset.rdel, 1); save(); compile(); drawGrid(); };
      for (const b of root.querySelectorAll('[data-rup]')) b.onclick = () => { const i = +b.dataset.rup; if (i > 0) { [rungs[i - 1], rungs[i]] = [rungs[i], rungs[i - 1]]; save(); compile(); drawGrid(); } };
    }

    /* ---------- placing, moving, editing ---------- */
    function place(target, payload) {
      const ri = +target.dataset.ri, r = +target.dataset.r, zone = target.dataset.drop;
      const R = rungs[ri];
      if (payload.kind === 'ins') {
        const op = payload.op; const isO = OUTI.includes(op);
        if (op === 'WIRE' && zone === 'cell' && +target.dataset.r === 0) return msg('A wire piece is only needed on a branch row (rows 2 and 3) to stretch a branch so it lines up with the cells above it. The top row is already a wire.', 'bad');
        if (zone === 'cell' && isO) return msg('Outputs go in the right-hand column of a rung (next to the right rail). Drop ' + op + ' there.', 'bad');
        if (zone === 'out' && !isO) return msg(op + ' is a condition. Put it in the left part of the rung; only outputs go next to the right rail.', 'bad');
        const v = { op, a: [null, null] };
        if (zone === 'cell') R.cells[r][+target.dataset.c] = v; else R.outs[r] = v;
        save(); compile(); drawGrid(); drawTags();
        if (op !== 'WIRE') openPop(target.dataset.drop === 'cell' ? { ri, z: 'i', r, c: +target.dataset.c } : { ri, z: 'o', r });
      } else if (payload.kind === 'tag') {
        const x = zone === 'cell' ? R.cells[r][+target.dataset.c] : R.outs[r];
        if (!x) { const v = { op: zone === 'cell' ? 'XIC' : 'OTE', a: [payload.tag, null] }; if (zone === 'cell') R.cells[r][+target.dataset.c] = v; else R.outs[r] = v; save(); compile(); drawGrid(); drawTags(); return msg(v.op + '(' + payload.tag + ') added. Tap it to change it to XIO, a timer or another instruction.', 'ok'); }
        x.a[0] = payload.tag; save(); compile(); drawGrid(); drawTags();
        if (NEEDS_VAL[x.op] && (x.a[1] == null || x.a[1] === '')) openPop(zone === 'cell' ? { ri, z: 'i', r, c: +target.dataset.c } : { ri, z: 'o', r });
      } else if (payload.kind === 'move') {
        const src = payload.src; const from = src.z === 'i' ? rungs[src.ri].cells[src.r][src.c] : rungs[src.ri].outs[src.r];
        const isO = OUTI.includes(from.op);
        if ((zone === 'cell' && isO) || (zone === 'out' && !isO)) return msg('That instruction cannot go there: conditions on the left, outputs on the right.', 'bad');
        if (src.z === 'i') rungs[src.ri].cells[src.r][src.c] = null; else rungs[src.ri].outs[src.r] = null;
        if (zone === 'cell') R.cells[r][+target.dataset.c] = from; else R.outs[r] = from;
        save(); compile(); drawGrid();
      }
    }
    function del(src) { if (src.z === 'i') rungs[src.ri].cells[src.r][src.c] = null; else rungs[src.ri].outs[src.r] = null; save(); compile(); drawGrid(); drawTags(); }
    function openPop(s) {
      sel = s; drawGrid();
      const x = s.z === 'i' ? rungs[s.ri].cells[s.r][s.c] : rungs[s.ri].outs[s.r]; if (!x) { closePop(); return; }
      const { list, extra } = allTags(); const all = list.concat(extra.filter(e => !list.includes(e)));
      const pop = $('#llPop');
      pop.innerHTML = '<div class="row" style="justify-content:space-between"><b>' + x.op + ' · ' + E(LAD.NAMES[x.op] || '') + '</b><button class="btn sm" id="pX" aria-label="Close">×</button></div>' +
        (x.op !== 'WIRE' ? '<label>Instruction <select id="pOp">' + (s.z === 'i' ? INS.filter(o => o !== 'WIRE') : OUTI).map(o => '<option' + (o === x.op ? ' selected' : '') + '>' + o + '</option>').join('') + '</select></label>' : '') +
        '<label>Tag <select id="pTag"><option value="">choose…</option>' + all.map(t => '<option' + (t === x.a[0] ? ' selected' : '') + '>' + E(t) + '</option>').join('') + '</select></label>' +
        (NEEDS_VAL[x.op] ? '<label>' + NEEDS_VAL[x.op] + ' <input class="inp" id="pVal" type="number" step="any" value="' + E(x.a[1] == null ? '' : x.a[1]) + '"></label>' : '') +
        '<p class="muted" style="margin:4px 0 8px;font-size:13.5px">' + E(EXPLAIN[x.op] || '') + '</p><div class="row"><button class="btn sm pri" id="pOk">Done</button><button class="btn sm" id="pDel">Delete instruction</button></div>';
      pop.hidden = false;
      const cell = root.querySelector(s.z === 'i' ? '[data-drop="cell"][data-ri="' + s.ri + '"][data-r="' + s.r + '"][data-c="' + s.c + '"]' : '[data-drop="out"][data-ri="' + s.ri + '"][data-r="' + s.r + '"]');
      if (cell) { const rb = root.getBoundingClientRect(), cb = cell.getBoundingClientRect(); pop.style.left = Math.max(0, Math.min(rb.width - 300, cb.left - rb.left)) + 'px'; pop.style.top = (cb.bottom - rb.top + 6) + 'px'; }
      const po = $('#pOp'); if (po) po.onchange = () => { x.op = po.value; if (!NEEDS_VAL[x.op]) x.a[1] = null; save(); compile(); openPop(s); };
      $('#pTag').onchange = e => { x.a[0] = e.target.value || null; save(); compile(); drawGrid(); drawTags(); };
      const pv = $('#pVal'); if (pv) pv.oninput = () => { x.a[1] = pv.value === '' ? null : +pv.value; save(); compile(); drawGrid(); };
      $('#pOk').onclick = closePop; $('#pX').onclick = closePop;
      $('#pDel').onclick = () => { del(s); closePop(); };
    }
    function closePop() { sel = null; $('#llPop').hidden = true; drawGrid(); }
    const EXPLAIN = {
      WIRE: 'Wire: a plain piece of wire. Use it on a branch row to stretch the branch so it starts and ends under the same columns as the cells above it.',
      XIC: 'Examine If Closed: passes power when its tag is ON (1). Use for "when the button is pressed / when the sensor sees something".',
      XIO: 'Examine If Open: passes power when its tag is OFF (0). Use for "not", e.g. stop not pressed, tank not full.',
      ONS: 'One Shot: passes power for exactly one scan when the conditions before it go true. Stops a held button from re-triggering.',
      GRT: 'Greater Than: true when the tag value is bigger than the number. E.g. temperature > 140.', LES: 'Less Than: true when the tag value is smaller than the number.', GEQ: 'Greater than or equal (≥).', LEQ: 'Less than or equal (≤).', EQU: 'Equal: true when the tag value exactly equals the number.',
      OTE: 'Output Energize: the tag is ON while the rung is true and OFF as soon as it is false.',
      OTL: 'Output Latch: turns the tag ON and it STAYS on even after the rung goes false, until an OTU unlatches it.',
      OTU: 'Output Unlatch: turns a latched tag OFF.',
      TON: 'Timer On-Delay: while the rung is true it counts up; .DN turns on when it reaches the preset. Rung false → resets to 0.',
      TOF: 'Timer Off-Delay: .DN is on while the rung is true and stays on for the preset time after the rung goes false.',
      RTO: 'Retentive Timer: like TON but keeps its time when the rung goes false. Needs a RES to clear.',
      CTU: 'Count Up: adds 1 each time the rung goes from false to true. .DN turns on when the count reaches the preset.',
      RES: 'Reset: clears a timer or counter (accumulated value back to 0, .DN off).'
    };

    /* pointer drag-and-drop (mouse and touch) */
    let drag = null;
    root.addEventListener('pointerdown', e => {
      const el = e.target.closest('[data-drag]'); if (!el || e.button > 0) return;
      const kind = el.dataset.drag;
      let payload;
      if (kind === 'ins') payload = { kind: 'ins', op: el.dataset.op };
      else if (kind === 'tag') payload = { kind: 'tag', tag: el.dataset.tag };
      else if (kind === 'cell') payload = { kind: 'move', src: { ri: +el.dataset.ri, z: 'i', r: +el.dataset.r, c: +el.dataset.c } };
      else if (kind === 'out') payload = { kind: 'move', src: { ri: +el.dataset.ri, z: 'o', r: +el.dataset.r } };
      drag = { payload, el, x: e.clientX, y: e.clientY, moved: false, ghost: null };
      if (!el.closest('#llPop') && !$('#llPop').hidden) { $('#llPop').hidden = true; sel = null; }
    });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    function onMove(e) {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      e.preventDefault();
      if (!drag.moved) { drag.moved = true; const g = drag.el.cloneNode(true); g.className += ' ghost'; g.removeAttribute('data-drag'); document.body.appendChild(g); drag.ghost = g; root.classList.add('dragging'); }
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      for (const h of root.querySelectorAll('.hov')) h.classList.remove('hov');
      const t = document.elementFromPoint(e.clientX, e.clientY); const d = t && t.closest('[data-drop]'); if (d && root.contains(d)) d.classList.add('hov');
    }
    function onUp(e) {
      if (!drag) return; const D = drag; drag = null; root.classList.remove('dragging');
      if (D.ghost) D.ghost.remove();
      for (const h of root.querySelectorAll('.hov')) h.classList.remove('hov');
      if (!D.moved) { // a tap
        const p = D.payload;
        if (p.kind === 'ins' || p.kind === 'tag') { armed = armed && armed.el === D.el ? null : { ...p, el: D.el }; for (const x of root.querySelectorAll('.armed')) x.classList.remove('armed'); if (armed) { D.el.classList.add('armed'); msg((p.kind === 'ins' ? p.op : 'Tag ' + p.tag) + ' picked up. Now tap a ' + (p.kind === 'ins' ? 'rung cell' : 'placed instruction') + ' to drop it there.', 'ok'); } }
        else if (p.kind === 'move') { if (armed && armed.kind === 'tag') { const t = rootCell(p.src); place(t, armed); disarm(); } else openPop(p.src); }
        return;
      }
      const t = document.elementFromPoint(e.clientX, e.clientY); const d = t && t.closest('[data-drop]');
      if (!d || !root.contains(d)) return;
      if (d.dataset.drop === 'trash') { if (D.payload.kind === 'move') del(D.payload.src); return; }
      place(d, D.payload);
    }
    function rootCell(s) { return root.querySelector(s.z === 'i' ? '[data-drop="cell"][data-ri="' + s.ri + '"][data-r="' + s.r + '"][data-c="' + s.c + '"]' : '[data-drop="out"][data-ri="' + s.ri + '"][data-r="' + s.r + '"]'); }
    function disarm() { armed = null; for (const x of root.querySelectorAll('.armed')) x.classList.remove('armed'); }
    root.addEventListener('click', e => {
      if (!armed) return; const d = e.target.closest('[data-drop="cell"],[data-drop="out"]'); if (!d) return;
      const has = d.dataset.drop === 'cell' ? rungs[+d.dataset.ri].cells[+d.dataset.r][+d.dataset.c] : rungs[+d.dataset.ri].outs[+d.dataset.r];
      if (armed.kind === 'ins' && !has) { place(d, armed); disarm(); }
    });

    /* ---------- compile + run ---------- */
    function compile() {
      const out = []; let err = '';
      rungs.forEach((R, ri) => { const empty = R.cells.every(r => r.every(x => !x)) && R.outs.every(x => !x); if (empty) return; const a = analyse(R, ri); if (a.err) err = err || a.err; else out.push({ r: a.text, tree: a.tree }); });
      prog = err ? null : out; return err;
    }
    function resetState() {
      st = LAD.newState(); const q = QS[qi];
      q.tags.forEach(t => { st.t[t.n] = t.k === 'analog' ? (t.init != null ? t.init : (t.min || 0)) : (t.init || 0); });
      plant = {}; if (q.plantInit) q.plantInit(st, plant);
      if (prog) LAD.prep(st, prog);
      lastPw = {}; drawIO(); drawGrid();
    }
    function step(dt) {
      const q = QS[qi];
      if (q.plant) q.plant(st, dt, plant);
      lastPw = LAD.scan(st, prog, dt);
    }
    function start() {
      const err = compile(); if (err) { msg(err, 'bad'); return; }
      if (!prog.length) { msg('Add at least one rung first: drag instructions from the palette into a rung.', 'bad'); return; }
      if (!st) resetState(); LAD.prep(st, prog);
      running = true; $('#llRun').textContent = 'Stop'; msg('PLC running: it reads the inputs, solves every rung top to bottom, then writes the outputs, about 20 times a second. Press the input buttons below.', 'ok');
      let last = performance.now();
      const tick = now => { if (!running) return; const dt = Math.min(0.1, (now - last) / 1000) * speed; last = now; const n = Math.max(1, Math.ceil(dt / 0.05)); for (let i = 0; i < n; i++) step(dt / n); drawIO(true); drawGrid(); timer = requestAnimationFrame(tick); };
      timer = requestAnimationFrame(tick);
    }
    function stop() { running = false; cancelAnimationFrame(timer); const b = $('#llRun'); if (b) b.textContent = 'Run'; }
    function msg(t, k) { const m = $('#llMsg'); if (m) { m.className = 'llmsg ' + (k || ''); m.textContent = t; } }
    function drawIO(update) {
      const q = QS[qi]; const io = $('#llIO'); if (!io || !st) return;
      const ins = q.tags.filter(t => /^(pb|sw|sensor|analog)$/.test(t.k) && !(q.plantTags || []).includes(t.n)), outs = q.tags.filter(t => t.k === 'out');
      if (!update || !io.dataset.built || io.dataset.q !== q.id) {
        io.dataset.built = 1; io.dataset.q = q.id;
        io.innerHTML = '<h5>Inputs</h5><div class="iob">' + ins.map(t => t.k === 'pb' ? '<button class="pbtn" data-pb="' + E(t.n) + '" title="' + E(t.d) + '">' + E(t.n) + '</button>' : t.k === 'analog' ? '<label class="ana">' + E(t.n) + ' <input type="range" min="' + (t.min || 0) + '" max="' + (t.max || 100) + '" step="' + (t.step || 1) + '" data-an="' + E(t.n) + '" value="' + (st.t[t.n] || 0) + '"><output data-ao="' + E(t.n) + '">' + (st.t[t.n] || 0) + '</output> ' + E(t.unit || '') + '</label>' : '<button class="tsw" data-sw="' + E(t.n) + '" title="' + E(t.d) + '"><i></i>' + E(t.n) + '</button>').join('') + '</div>' +
          '<h5>Outputs</h5><div class="iob" id="llOuts"></div><h5>Timers, counters and bits</h5><div id="llMem" class="mem"></div>';
        for (const b of io.querySelectorAll('[data-pb]')) { const n = b.dataset.pb; const on = ev => { ev.preventDefault(); st.t[n] = 1; b.classList.add('on'); }; const off = () => { st.t[n] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }
        for (const b of io.querySelectorAll('[data-sw]')) b.onclick = () => { const n = b.dataset.sw; st.t[n] = st.t[n] ? 0 : 1; b.classList.toggle('on', !!st.t[n]); };
        for (const r of io.querySelectorAll('[data-an]')) r.oninput = () => { st.t[r.dataset.an] = +r.value; io.querySelector('[data-ao="' + r.dataset.an + '"]').textContent = r.value; };
      }
      for (const b of io.querySelectorAll('[data-sw]')) b.classList.toggle('on', !!st.t[b.dataset.sw]);
      for (const r of io.querySelectorAll('[data-an]')) if (document.activeElement !== r) { r.value = st.t[r.dataset.an]; io.querySelector('[data-ao="' + r.dataset.an + '"]').textContent = Math.round(st.t[r.dataset.an] * 10) / 10; }
      $('#llOuts').innerHTML = outs.map(t => '<span class="oind ' + (st.t[t.n] ? 'on ' : '') + 'ic-' + (t.icon || 'lamp') + '" title="' + E(t.d) + '"><i></i>' + E(t.n) + '</span>').join('');
      const mem = [];
      for (const [n, T] of Object.entries(st.tm)) mem.push('<div><code>' + E(n) + '</code> ' + T.ACC.toFixed(1) + ' / ' + T.PRE + ' s <span class="bits">' + ['EN', 'TT', 'DN'].map(b => '<i class="' + (T[b] ? 'on' : '') + '">' + b + '</i>').join('') + '</span><div class="tbar"><i style="width:' + (T.PRE ? T.ACC / T.PRE * 100 : 0) + '%"></i></div></div>');
      for (const [n, C] of Object.entries(st.ct)) mem.push('<div><code>' + E(n) + '</code> count ' + C.ACC + ' / ' + C.PRE + ' <span class="bits"><i class="' + (C.DN ? 'on' : '') + '">DN</i></span></div>');
      const known = new Set(q.tags.map(t => t.n));
      for (const [n, v] of Object.entries(st.t)) if (!known.has(n)) mem.push('<div><code>' + E(n) + '</code> = ' + (Number.isInteger(v) ? v : (+v).toFixed(1)) + '</div>');
      for (const t of q.tags.filter(t => t.k === 'bit' || (q.plantTags || []).includes(t.n))) mem.push('<div><code>' + E(t.n) + '</code> = ' + (Number.isInteger(+st.t[t.n]) ? +st.t[t.n] || 0 : (+st.t[t.n]).toFixed(1)) + ' <span class="muted">(' + E(t.d) + ')</span></div>');
      $('#llMem').innerHTML = mem.join('') || '<span class="muted">Nothing yet.</span>';
      const pl = $('#llPlant'); if (q.plantDraw) pl.innerHTML = q.plantDraw(st, plant); else pl.innerHTML = '';
    }

    /* ---------- answer checking ---------- */
    function check() {
      stop(); const err = compile(); if (err) { show([['bad', err]]); return; }
      if (!prog.length) { show([['bad', 'There are no rungs to check yet.']]); return; }
      const q = QS[qi]; const s = LAD.newState(); q.tags.forEach(t => { s.t[t.n] = t.k === 'analog' ? (t.init != null ? t.init : (t.min || 0)) : (t.init || 0); }); const pl = {}; if (q.plantInit) q.plantInit(s, pl);
      LAD.prep(s, prog);
      const res = []; let pass = 0;
      for (const [i, T] of q.tests.entries()) {
        Object.assign(s.t, T.set || {});
        const dur = T.run != null ? T.run : 0.3; for (let t = 0; t < dur - 1e-9; t += 0.05) { if (q.plant) q.plant(s, 0.05, pl); LAD.scan(s, prog, 0.05); }
        const bad = Object.entries(T.expect || {}).filter(([k, v]) => (+LAD.get(s, k) ? 1 : 0) !== v);
        if (bad.length) { res.push(['bad', 'Step ' + (i + 1) + ' · ' + T.d + ': expected ' + bad.map(([k, v]) => k + ' ' + (v ? 'ON' : 'OFF')).join(', ') + ' but ' + bad.map(([k]) => k + ' is ' + (LAD.get(s, k) ? 'ON' : 'OFF')).join(', ') + '.' + (T.why ? ' Hint: ' + T.why : '')]); break; }
        pass++; res.push(['ok', 'Step ' + (i + 1) + ' · ' + T.d + ' ✓']);
      }
      if (pass === q.tests.length) { res.unshift(['win', 'All ' + pass + ' checks passed. Your ladder logic does exactly what the specification asks. Compare it with the model answer to see another way of writing it.']); if (window.confettiBurst) window.confettiBurst(); }
      show(res);
    }
    function show(list) { $('#llOut').innerHTML = '<div class="chk">' + list.map(([k, t]) => '<div class="' + k + '">' + E(t) + '</div>').join('') + '</div>'; }

    /* ---------- buttons ---------- */
    $('#llRun').onclick = () => running ? stop() : start();
    $('#llReset').onclick = () => { stop(); compile(); resetState(); msg('Values reset: every input, output, timer and counter is back to 0.', 'ok'); };
    $('#llSpeed').onchange = e => { speed = +e.target.value; };
    $('#llAdd').onclick = () => { if (rungs.length >= 14) return; rungs.push(blank()); save(); drawGrid(); };
    $('#llClear').onclick = () => { if (!confirm('Clear every rung for this exercise?')) return; stop(); rungs = [blank()]; save(); compile(); resetState(); $('#llOut').innerHTML = ''; };
    $('#llCheck').onclick = check;
    $('#llHint').onclick = () => { const q = QS[qi]; const h = q.hints[Math.min(hintN, q.hints.length - 1)]; hintN++; show([['tip', 'Hint ' + Math.min(hintN, q.hints.length) + ' of ' + q.hints.length + ': ' + h]]); };
    $('#llModel').onclick = () => {
      const q = QS[qi]; if (!confirm('Replace your rungs with the model answer? (Try "Check my answer" first.)')) return;
      stop(); rungs = q.model.map(fromText); save(); compile(); resetState(); drawTags();
      $('#llOut').innerHTML = '<div class="chk"><div class="tip"><b>Model answer loaded.</b> ' + E(q.explain || '') + '</div></div>' + LAD.html(q.model.map((r, i) => ({ r, c: (q.notes || [])[i] })), { tags: Object.fromEntries(q.tags.map(t => [t.n, t.d])) });
    };
    $('#llText').onclick = () => { const err = compile(); if (err) { show([['bad', err]]); return; } $('#llOut').innerHTML = '<pre class="cb">' + E(prog.map(p => p.r + ';').join('\n')) + '</pre><p class="muted">This is Rockwell "neutral text": the same rungs typed as text. Square brackets are branches; commas separate the parallel paths.</p>'; };
    document.addEventListener('keydown', escPop);
    function escPop(e) { if (e.key === 'Escape') { if (!$('#llPop').hidden) closePop(); disarm(); } }

    drawQ(); drawPal(); drawTags(); compile(); resetState();
    return { stop() { stop(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); document.removeEventListener('keydown', escPop); } };
  }
  return { build, fromText, analyse, sym, symEdges };
})();
