/* ELNG3040 ladder engine: Allen-Bradley neutral text parser, SVG renderer and scan simulator.
   Rung text example:  [XIC(Start),XIC(Run)]XIO(Stop)OTE(Run)
   Timers TON(T1,30) take the preset in seconds. Counters CTU(C1,10). Compares GRT(TT01,140). */
window.LAD = (() => {
  const OUTS = new Set(['OTE', 'OTL', 'OTU', 'TON', 'TOF', 'RTO', 'CTU', 'CTD', 'RES', 'MOV', 'ADD', 'SUB', 'MUL', 'DIV', 'JSR']);
  const CMP = { GRT: (a, b) => a > b, LES: (a, b) => a < b, GEQ: (a, b) => a >= b, LEQ: (a, b) => a <= b, EQU: (a, b) => a === b, NEQ: (a, b) => a !== b };
  const BOX = new Set(['TON', 'TOF', 'RTO', 'CTU', 'CTD', 'MOV', 'ADD', 'SUB', 'MUL', 'DIV', 'GRT', 'LES', 'GEQ', 'LEQ', 'EQU', 'NEQ', 'LIM']);
  const NAMES = { XIC: 'Examine If Closed', XIO: 'Examine If Open', ONS: 'One Shot', OTE: 'Output Energize', OTL: 'Output Latch', OTU: 'Output Unlatch', TON: 'Timer On Delay', TOF: 'Timer Off Delay', RTO: 'Retentive Timer On', CTU: 'Count Up', CTD: 'Count Down', RES: 'Reset', MOV: 'Move', ADD: 'Add', SUB: 'Subtract', MUL: 'Multiply', DIV: 'Divide', GRT: 'Greater Than (A>B)', LES: 'Less Than (A<B)', GEQ: 'Greater Than or Equal (A>=B)', LEQ: 'Less Than or Equal (A<=B)', EQU: 'Equal (A=B)', NEQ: 'Not Equal (A<>B)', LIM: 'Limit Test' };
  let uid = 0;

  /* ---------- parser ---------- */
  function parse(text) {
    let i = 0; const s = String(text).replace(/\s+/g, '').replace(/;$/, '');
    function series() {
      const items = [];
      while (i < s.length && s[i] !== ',' && s[i] !== ']') {
        if (s[i] === '[') {
          i++; const paths = [series()];
          while (s[i] === ',') { i++; paths.push(series()); }
          if (s[i] !== ']') throw new Error('Missing ] in rung: ' + text);
          i++; items.push({ k: 'par', paths, id: ++uid });
        } else {
          const m = /^([A-Z]{2,4})\(([^()]*)\)/.exec(s.slice(i));
          if (!m) throw new Error('Cannot read "' + s.slice(i, i + 12) + '" in rung: ' + text);
          i += m[0].length;
          items.push({ k: 'ins', op: m[1], args: m[2] === '' ? [] : m[2].split(','), id: ++uid });
        }
      }
      return { k: 'ser', items, id: ++uid };
    }
    const r = series();
    if (i < s.length) throw new Error('Unexpected "' + s[i] + '" in rung: ' + text);
    return r;
  }

  /* ---------- state + values ---------- */
  function newState() { return { t: {}, tm: {}, ct: {}, ons: {} }; }
  function timer(st, n) { return st.tm[n] || (st.tm[n] = { PRE: 0, ACC: 0, EN: 0, TT: 0, DN: 0 }); }
  function counter(st, n) { return st.ct[n] || (st.ct[n] = { PRE: 0, ACC: 0, CU: 0, CD: 0, DN: 0 }); }
  function get(st, ref) {
    if (ref == null) return 0;
    if (/^-?\d+(\.\d+)?$/.test(ref)) return +ref;
    const d = ref.indexOf('.');
    if (d > 0) {
      const base = ref.slice(0, d), f = ref.slice(d + 1);
      if (st.tm[base]) return +st.tm[base][f] || 0;
      if (st.ct[base]) return +st.ct[base][f] || 0;
      return 0;
    }
    return +st.t[ref] || 0;
  }
  function set(st, ref, v) {
    const d = ref.indexOf('.');
    if (d > 0) { const base = ref.slice(0, d), f = ref.slice(d + 1); const o = st.tm[base] || st.ct[base]; if (o) o[f] = v; return; }
    st.t[ref] = v;
  }

  /* ---------- evaluation (one rung) ---------- */
  function ev(n, pin, st, dt, pw) {
    if (n.k === 'ser') { let p = pin; for (const it of n.items) p = ev(it, p, st, dt, pw); pw[n.id] = [pin, p]; return p; }
    if (n.k === 'par') { let o = false; for (const p of n.paths) o = ev(p, pin, st, dt, pw) || o; pw[n.id] = [pin, o]; return o; }
    const a = n.args; let out = pin;
    switch (n.op) {
      case 'XIC': out = pin && !!get(st, a[0]); break;
      case 'XIO': out = pin && !get(st, a[0]); break;
      case 'ONS': { const k = a[0] || ('ons' + n.id); out = pin && !st.ons[k]; st.ons[k] = pin; break; }
      case 'GRT': case 'LES': case 'GEQ': case 'LEQ': case 'EQU': case 'NEQ': out = pin && CMP[n.op](get(st, a[0]), get(st, a[1])); break;
      case 'LIM': { const lo = get(st, a[0]), v = get(st, a[1]), hi = get(st, a[2]); out = pin && v >= lo && v <= hi; break; }
      case 'OTE': set(st, a[0], pin ? 1 : 0); break;
      case 'OTL': if (pin) set(st, a[0], 1); break;
      case 'OTU': if (pin) set(st, a[0], 0); break;
      case 'TON': { const T = timer(st, a[0]); T.PRE = get(st, a[1]); T.EN = pin ? 1 : 0; if (pin) { if (!T.DN) { T.ACC = Math.min(T.PRE, T.ACC + dt); if (T.ACC >= T.PRE - 1e-9) { T.DN = 1; T.ACC = T.PRE; } } T.TT = T.DN ? 0 : 1; } else { T.ACC = 0; T.DN = 0; T.TT = 0; } break; }
      case 'TOF': { const T = timer(st, a[0]); T.PRE = get(st, a[1]); T.EN = pin ? 1 : 0; if (pin) { T.ACC = 0; T.DN = 1; T.TT = 0; } else if (T.DN) { T.ACC = Math.min(T.PRE, T.ACC + dt); T.TT = 1; if (T.ACC >= T.PRE - 1e-9) { T.DN = 0; T.TT = 0; } } else { T.TT = 0; } break; }
      case 'RTO': { const T = timer(st, a[0]); T.PRE = get(st, a[1]); T.EN = pin ? 1 : 0; if (pin && !T.DN) { T.ACC = Math.min(T.PRE, T.ACC + dt); if (T.ACC >= T.PRE - 1e-9) { T.DN = 1; T.ACC = T.PRE; } } T.TT = pin && !T.DN ? 1 : 0; break; }
      case 'CTU': { const C = counter(st, a[0]); C.PRE = get(st, a[1]); if (pin && !C.CU) C.ACC++; C.CU = pin ? 1 : 0; C.DN = C.ACC >= C.PRE ? 1 : 0; break; }
      case 'CTD': { const C = counter(st, a[0]); C.PRE = get(st, a[1]); if (pin && !C.CD) C.ACC--; C.CD = pin ? 1 : 0; C.DN = C.ACC >= C.PRE ? 1 : 0; break; }
      case 'RES': if (pin) { const T = st.tm[a[0]], C = st.ct[a[0]]; if (T) { T.ACC = 0; T.DN = 0; T.TT = 0; } if (C) { C.ACC = 0; C.DN = 0; } } break;
      case 'MOV': if (pin) set(st, a[1], get(st, a[0])); break;
      case 'ADD': if (pin) set(st, a[2], get(st, a[0]) + get(st, a[1])); break;
      case 'SUB': if (pin) set(st, a[2], get(st, a[0]) - get(st, a[1])); break;
      case 'MUL': if (pin) set(st, a[2], get(st, a[0]) * get(st, a[1])); break;
      case 'DIV': if (pin) set(st, a[2], get(st, a[1]) ? get(st, a[0]) / get(st, a[1]) : 0); break;
    }
    pw[n.id] = [pin, out];
    return out;
  }
  function prep(st, rungs) {
    // make timer/counter structures exist before the first scan so X.DN references work in any rung order
    const walk = n => { if (n.k === 'ser') n.items.forEach(walk); else if (n.k === 'par') n.paths.forEach(walk); else if (/^(TON|TOF|RTO)$/.test(n.op)) timer(st, n.args[0]).PRE = +n.args[1] || 0; else if (/^(CTU|CTD)$/.test(n.op)) counter(st, n.args[0]).PRE = +n.args[1] || 0; };
    rungs.forEach(r => walk(r.tree));
  }
  function scan(st, rungs, dt) { const pw = {}; for (const r of rungs) ev(r.tree, true, st, dt, pw); return pw; }

  /* ---------- program helper ---------- */
  function program(list) { return list.map(r => { const o = typeof r === 'string' ? { r } : r; return { ...o, tree: parse(o.r) }; }); }

  /* ---------- layout ---------- */
  const CW = 96, RH = 56, PAD = 14, WO = 30;
  function argLabel(op, a) {
    switch (op) {
      case 'TON': case 'TOF': case 'RTO': return [['Timer', a[0]], ['Preset', (a[1] || 0) + ' s'], ['Accum', '0']];
      case 'CTU': case 'CTD': return [['Counter', a[0]], ['Preset', a[1] || 0], ['Accum', '0']];
      case 'MOV': return [['Source', a[0]], ['Dest', a[1]]];
      case 'ADD': case 'SUB': case 'MUL': case 'DIV': return [['Source A', a[0]], ['Source B', a[1]], ['Dest', a[2]]];
      case 'LIM': return [['Low Limit', a[0]], ['Test', a[1]], ['High Limit', a[2]]];
      default: return [['Source A', a[0]], ['Source B', a[1]]];
    }
  }
  function size(n) {
    if (n.k === 'ser') { let w = 0, up = 0, dn = 0; for (const it of n.items) { const s = size(it); w += s.w; up = Math.max(up, s.wo); dn = Math.max(dn, s.h - s.wo); } if (!n.items.length) { w = 30; up = WO; dn = RH - WO; } return (n.sz = { w, h: up + dn, wo: up }); }
    if (n.k === 'par') { let w = 0, h = 0; const ss = n.paths.map(size); for (const s of ss) { w = Math.max(w, s.w); h += s.h; } return (n.sz = { w: w + 2 * PAD, h, wo: ss[0].wo }); }
    if (BOX.has(n.op)) { const rows = argLabel(n.op, n.args).length; const w = /^(TON|TOF|RTO|CTU|CTD)$/.test(n.op) ? 214 : 186, h = 38 + rows * 17 + 14; return (n.sz = { w, h: Math.max(RH, h + 10), wo: WO }); }
    return (n.sz = { w: Math.max(CW, String(n.args[0] || '').length * 7.8 + 16), h: RH, wo: WO });
  }
  const isOut = n => n.k === 'ins' ? OUTS.has(n.op) : n.k === 'par' ? n.paths.every(p => p.items.length && p.items.every(isOut)) : false;

  /* ---------- SVG drawing ---------- */
  function draw(n, x, y, g, pw, live, tags, st) {
    // y is the wire line
    const on = id => live && pw && pw[id] && pw[id][0];
    const outOn = id => live && pw && pw[id] && pw[id][1];
    const wcol = b => b ? 'var(--lon)' : 'var(--lwire)';
    if (n.k === 'ser') { let cx = x; for (const it of n.items) { draw(it, cx, y, g, pw, live, tags, st); cx += it.sz.w; } if (!n.items.length) g.push(line(x, y, x + n.sz.w, y, wcol(on(n.id)))); return; }
    if (n.k === 'par') {
      const w = n.sz.w; let cy = y - n.sz.wo; const pin = on(n.id), pout = outOn(n.id);
      const ys = [];
      n.paths.forEach((p, i) => {
        const yy = cy + p.sz.wo; ys.push(yy);
        g.push(line(x, yy, x + PAD, yy, wcol(pin)));
        draw(p, x + PAD, yy, g, pw, live, tags, st);
        const end = x + PAD + p.sz.w; const pe = outOn(p.id);
        g.push(line(end, yy, x + w, yy, wcol(pe)));
        cy += p.sz.h;
      });
      g.push(line(x, ys[0], x, ys[ys.length - 1], wcol(pin)));
      g.push(line(x + w, ys[0], x + w, ys[ys.length - 1], wcol(pout)));
      return;
    }
    const w = n.sz.w, op = n.op, a = n.args, pin = on(n.id), pout = outOn(n.id);
    const tagTxt = a[0] || '';
    const desc = tags && tags[tagTxt.split('.')[0]];
    if (BOX.has(op)) {
      const rows = argLabel(op, a); const bw = 160, bx = x + 10, by = y - 16, bh = 38 + rows.length * 17;
      g.push(line(x, y, bx, y, wcol(pin)));
      g.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="3" class="lbox' + (live && (pout || (pin && OUTS.has(op))) ? ' hot' : '') + '"/>');
      g.push(txt(bx + 8, by + 15, op, 'lop') + txt(bx + bw - 6, by + 15, NAMES[op] ? NAMES[op].replace(/ \(.*\)/, '') : '', 'lnm', 'end'));
      rows.forEach((r, i) => {
        let v = r[1];
        if (st && r[0] === 'Accum') { const o = st.tm[a[0]] || st.ct[a[0]]; if (o) v = (st.tm[a[0]] ? (+o.ACC).toFixed(1) + ' s' : o.ACC); }
        if (st && /^Source/.test(r[0]) && isNaN(+r[1])) v = r[1] + ' = ' + fmtv(get(st, r[1]));
        g.push(txt(bx + 8, by + 34 + i * 17, r[0] + ':', 'lk') + txt(bx + 78, by + 34 + i * 17, String(v), 'lv'));
      });
      if (/^(TON|TOF|RTO|CTU|CTD)$/.test(op)) {
        const o = st && (st.tm[a[0]] || st.ct[a[0]]);
        const b1 = /^(CTU)$/.test(op) ? 'CU' : op === 'CTD' ? 'CD' : 'EN';
        g.push(txt(bx + bw + 4, by + 16, '(' + b1 + ')', 'lbit' + (o && o[b1] ? ' hb' : '')) + txt(bx + bw + 4, by + 36, '(DN)', 'lbit' + (o && o.DN ? ' hb' : '')));
      }
      g.push(line(bx + bw + (/^(TON|TOF|RTO|CTU|CTD)$/.test(op) ? 30 : 0), y, x + w, y, wcol(pout)));
      return;
    }
    const cx = x + w / 2;
    if (op === 'XIC' || op === 'XIO' || op === 'ONS') {
      g.push(line(x, y, cx - 10, y, wcol(pin)) + line(cx + 10, y, x + w, y, wcol(pout)));
      if (op === 'ONS') { g.push('<rect x="' + (cx - 20) + '" y="' + (y - 11) + '" width="40" height="22" rx="3" class="lbox' + (pout ? ' hot' : '') + '"/>' + txt(cx, y + 4, 'ONS', 'lop', 'middle')); }
      else {
        const c = pout ? 'var(--lon)' : 'var(--lsym)';
        g.push('<path d="M' + (cx - 10) + ',' + (y - 13) + 'V' + (y + 13) + 'M' + (cx + 10) + ',' + (y - 13) + 'V' + (y + 13) + '" stroke="' + c + '" stroke-width="2.6" fill="none"/>');
        if (op === 'XIO') g.push('<path d="M' + (cx - 9) + ',' + (y + 12) + 'L' + (cx + 9) + ',' + (y - 12) + '" stroke="' + c + '" stroke-width="2" />');
      }
    } else {
      // coil type
      g.push(line(x, y, cx - 15, y, wcol(pin)) + line(cx + 15, y, x + w, y, wcol(pin)));
      const c = pin ? 'var(--lon)' : 'var(--lsym)';
      g.push('<path d="M' + (cx - 8) + ',' + (y - 13) + 'Q' + (cx - 17) + ',' + y + ' ' + (cx - 8) + ',' + (y + 13) + 'M' + (cx + 8) + ',' + (y - 13) + 'Q' + (cx + 17) + ',' + y + ' ' + (cx + 8) + ',' + (y + 13) + '" stroke="' + c + '" stroke-width="2.6" fill="none"/>');
      const L = op === 'OTL' ? 'L' : op === 'OTU' ? 'U' : op === 'RES' ? 'RES' : op === 'JSR' ? 'JSR' : '';
      if (L) g.push(txt(cx, y + 4, L, 'lop', 'middle', op === 'RES' ? 'font-size:9px' : ''));
    }
    g.push(txt(cx, y - 18, tagTxt, 'ltag', 'middle'));
    if (desc) g.push(txt(cx, y + 26, desc.length > 15 ? desc.slice(0, 14) + '…' : desc, 'ldesc', 'middle'));
    else if (op === 'XIO' || op === 'XIC' || OUTS.has(op)) g.push(txt(cx, y + 26, op, 'ldesc', 'middle'));
  }
  const fmtv = v => Number.isInteger(v) ? String(v) : (+v).toFixed(1);
  const line = (x1, y1, x2, y2, c) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="2.4"/>';
  const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const txt = (x, y, t, cl, anc, sty) => '<text x="' + x + '" y="' + y + '" class="' + cl + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + (sty ? ' style="' + sty + '"' : '') + '>' + E(t) + '</text>';

  function rungSvg(r, idx, opts) {
    opts = opts || {};
    const tree = r.tree; size(tree);
    // split trailing outputs so they sit against the right rail
    const items = tree.items; let k = items.length; while (k > 0 && isOut(items[k - 1])) k--;
    const ins = { k: 'ser', items: items.slice(0, k), id: 'i' + tree.id }, outs = { k: 'ser', items: items.slice(k), id: 'o' + tree.id };
    const si = size(ins), so = size(outs);
    const minW = opts.width || 760;
    const W = Math.max(minW, si.w + so.w + 90), up = Math.max(si.wo, so.wo), dn = Math.max(si.h - si.wo, so.h - so.wo);
    const H = up + dn + 8, y = up + 2;
    const g = [];
    const pw = opts.pw, live = !!opts.pw;
    const L = 34, R = W - 6;
    const pinOut = live && pw[tree.id] && pw[tree.id][1];
    const insEnd = live ? (pw[ins.items.length ? ins.items[ins.items.length - 1].id : 'x'] || [true, true])[1] : false;
    draw(ins, L, y, g, pw, live, opts.tags, opts.st);
    const gapStart = L + si.w, gapEnd = R - so.w;
    g.push(line(gapStart, y, gapEnd, y, live && (ins.items.length ? insEnd : true) ? 'var(--lon)' : 'var(--lwire)'));
    draw(outs, gapEnd, y, g, pw, live, opts.tags, opts.st);
    void pinOut;
    const head = '<line x1="' + L + '" y1="0" x2="' + L + '" y2="' + H + '" class="lrail"/><line x1="' + R + '" y1="0" x2="' + R + '" y2="' + H + '" class="lrail"/>' +
      '<text x="4" y="' + (y + 4) + '" class="lnum">' + String(idx).padStart(3, '0') + '</text>';
    return '<svg class="lad" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Rung ' + idx + ': ' + E(r.r) + '">' + head + g.join('') + '</svg>';
  }
  function html(prog, opts) {
    opts = opts || {};
    const P = Array.isArray(prog) && prog.length && prog[0].tree ? prog : program(prog);
    return '<div class="ladwrap">' + P.map((r, i) => (r.c ? '<div class="lcom">' + E(r.c) + '</div>' : '') + rungSvg(r, i, Object.assign({}, opts, { pw: opts.pw, st: opts.st }))).join('') + '<div class="lend"><span>(End)</span></div></div>';
  }
  function text(prog) { return prog.map(r => (typeof r === 'string' ? r : r.r) + ';').join('\n'); }
  function sayRung(t) {
    const tree = parse(t);
    const w = n => {
      if (n.k === 'ser') return n.items.map(w).join(', then ');
      if (n.k === 'par') return 'either ' + n.paths.map(w).join(', or ');
      const a = n.args;
      switch (n.op) {
        case 'XIC': return a[0] + ' is on'; case 'XIO': return a[0] + ' is off'; case 'ONS': return 'one shot';
        case 'OTE': return 'energise ' + a[0]; case 'OTL': return 'latch ' + a[0]; case 'OTU': return 'unlatch ' + a[0];
        case 'TON': return 'run on-delay timer ' + a[0] + ' for ' + a[1] + ' seconds'; case 'TOF': return 'off-delay timer ' + a[0] + ' for ' + a[1] + ' seconds'; case 'RTO': return 'retentive timer ' + a[0] + ' for ' + a[1] + ' seconds';
        case 'CTU': return 'count up ' + a[0] + ' to ' + a[1]; case 'CTD': return 'count down ' + a[0]; case 'RES': return 'reset ' + a[0];
        case 'MOV': return 'move ' + a[0] + ' into ' + a[1]; case 'ADD': return 'add ' + a[0] + ' and ' + a[1] + ' into ' + a[2];
        default: return a[0] + ' ' + ({ GRT: 'greater than', LES: 'less than', GEQ: 'at least', LEQ: 'at most', EQU: 'equal to', NEQ: 'not equal to' }[n.op] || n.op) + ' ' + a[1];
      }
    };
    return w(tree).replace(/\./g, ' dot ').replace(/_/g, ' ');
  }
  return { parse, program, scan, prep, newState, get, set, html, rungSvg, text, NAMES, OUTS, BOX, CMP, sayRung, isOut, size };
})();
