/* ELNG3040 drawing helpers: P&ID sketches and 3-phase motor circuits, drawn as SVG. */
window.PIDD = (() => {
  const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, s, cl, a) => '<text x="' + x + '" y="' + y + '" class="' + (cl || 'pt') + '"' + (a ? ' text-anchor="' + a + '"' : ' text-anchor="middle"') + '>' + E(s) + '</text>';
  function bubble(x, y, l, n, loc) {
    let g = '<g class="pb">';
    if (loc === 'hmi' || loc === 'plcg') g += '<rect x="' + (x - 22) + '" y="' + (y - 22) + '" width="44" height="44" class="pbg"/>';
    if (loc === 'plc') g += '<rect x="' + (x - 22) + '" y="' + (y - 22) + '" width="44" height="44" class="pbg"/><path d="M' + x + ',' + (y - 22) + 'L' + (x + 22) + ',' + y + 'L' + x + ',' + (y + 22) + 'L' + (x - 22) + ',' + y + 'Z" class="pbg"/>';
    else g += '<circle cx="' + x + '" cy="' + y + '" r="19" class="pbc"/>';
    if (loc === 'panel' || loc === 'hmi') g += '<line x1="' + (x - 19) + '" y1="' + y + '" x2="' + (x + 19) + '" y2="' + y + '" class="pbl"/>';
    if (loc === 'aux') g += '<line x1="' + (x - 19) + '" y1="' + (y - 2) + '" x2="' + (x + 19) + '" y2="' + (y - 2) + '" class="pbl"/><line x1="' + (x - 19) + '" y1="' + (y + 2) + '" x2="' + (x + 19) + '" y2="' + (y + 2) + '" class="pbl"/>';
    if (loc === 'hidden') g += '<line x1="' + (x - 19) + '" y1="' + y + '" x2="' + (x + 19) + '" y2="' + y + '" class="pbl" stroke-dasharray="4 3"/>';
    g += T(x, y - 3 - (loc === 'panel' || loc === 'hmi' ? 2 : 0), l, 'pbt') + T(x, y + 13, n || '', 'pbn') + '</g>';
    return g;
  }
  function tank(x, y, w, h, lab, o) {
    o = o || {};
    let g = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.round ? 14 : 4) + '" class="peq"/>';
    if (o.level != null) g += '<rect x="' + (x + 2) + '" y="' + (y + h - h * o.level) + '" width="' + (w - 4) + '" height="' + (h * o.level - 2) + '" class="pliq"/>';
    if (o.jacket) g += '<rect x="' + (x - 7) + '" y="' + (y + 14) + '" width="' + (w + 14) + '" height="' + (h - 28) + '" rx="3" class="pjk"/>';
    if (o.agit) { const cx = x + w / 2; g += '<line x1="' + cx + '" y1="' + (y - 26) + '" x2="' + cx + '" y2="' + (y + h * 0.4) + '" class="pln"/><path d="M' + (cx - 16) + ',' + (y + h * 0.4 - 6) + 'L' + (cx + 16) + ',' + (y + h * 0.4 + 6) + 'M' + (cx - 16) + ',' + (y + h * 0.4 + 6) + 'L' + (cx + 16) + ',' + (y + h * 0.4 - 6) + '" class="pln"/><circle cx="' + cx + '" cy="' + (y - 38) + '" r="12" class="pbc"/>' + T(cx, y - 34, 'M', 'pbt') + (o.agit !== true ? T(cx - 18, y - 34, o.agit, 'plab', 'end') : ''); }
    const ly = o.agit ? y + h * 0.66 : y + h / 2 - (o.sub ? 4 : -4);
    g += T(x + w / 2, ly, lab, 'plab');
    if (o.sub) g += T(x + w / 2, ly + 16, o.sub, 'psub');
    return g;
  }
  function pump(x, y, lab, dir) {
    const r = 15; const d = dir || 'r';
    const out = d === 'r' ? 'M' + x + ',' + (y - r) + 'H' + (x + r + 8) : d === 'l' ? 'M' + x + ',' + (y - r) + 'H' + (x - r - 8) : d === 'u' ? 'M' + (x + r) + ',' + y + 'V' + (y - r - 8) : 'M' + (x + r) + ',' + y + 'V' + (y + r + 8);
    return '<path d="' + out + '" class="pln"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="peq"/><path d="M' + (x - 9) + ',' + (y + 13) + 'L' + (x - 14) + ',' + (y + 22) + 'H' + (x + 14) + 'L' + (x + 9) + ',' + (y + 13) + '" class="pln"/>' + T(x, y + 36, lab, 'plab');
  }
  function valve(x, y, lab, o) {
    o = o || {}; const v = o.vert; const s = 10;
    let body = v ? '<path d="M' + (x - s) + ',' + (y - s) + 'L' + (x + s) + ',' + (y - s) + 'L' + (x - s) + ',' + (y + s) + 'L' + (x + s) + ',' + (y + s) + 'Z" class="peq"/>'
      : '<path d="M' + (x - s) + ',' + (y - s) + 'L' + (x + s) + ',' + (y + s) + 'L' + (x + s) + ',' + (y - s) + 'L' + (x - s) + ',' + (y + s) + 'Z" class="peq"/>';
    if (o.t === '3way') body += '<path d="M' + x + ',' + y + 'L' + (x - s) + ',' + (y + 2 * s) + 'L' + (x + s) + ',' + (y + 2 * s) + 'Z" class="peq"/>';
    let act = '';
    if (o.t !== 'manual') {
      const ax = v ? x - 26 : x, ay = v ? y : y - 26;
      act = v ? '<line x1="' + (x - s) + '" y1="' + y + '" x2="' + (ax + 8) + '" y2="' + y + '" class="pln"/>' : '<line x1="' + x + '" y1="' + (y - 2) + '" x2="' + x + '" y2="' + (ay + 8) + '" class="pln"/>';
      if (o.t === 'sol') act += '<rect x="' + (ax - 8) + '" y="' + (ay - 8) + '" width="16" height="16" class="peq"/>' + T(ax, ay + 4, 'S', 'pbn');
      else act += v ? '<path d="M' + (ax + 8) + ',' + (ay - 12) + 'A12,12 0 0 0 ' + (ax + 8) + ',' + (ay + 12) + 'Z" class="peq"/>' : '<path d="M' + (ax - 12) + ',' + (ay + 8) + 'A12,12 0 0 1 ' + (ax + 12) + ',' + (ay + 8) + 'Z" class="peq"/>';
    }
    const lx = o.lx != null ? o.lx : (v ? x + 16 : x), ly = o.ly != null ? o.ly : (v ? y + 4 : y + 26);
    return body + act + (lab ? T(lx, ly, lab, 'plab', v ? 'start' : 'middle') : '');
  }
  function hx(x, y, lab) {
    return '<rect x="' + (x - 22) + '" y="' + (y - 30) + '" width="44" height="60" class="peq"/><line x1="' + (x - 22) + '" y1="' + (y + 30) + '" x2="' + (x + 22) + '" y2="' + (y - 30) + '" class="pln"/><line x1="' + (x - 22) + '" y1="' + (y - 30) + '" x2="' + (x + 22) + '" y2="' + (y + 30) + '" class="pln" stroke-dasharray="4 3"/>' + T(x, y + 46, lab, 'plab');
  }
  function lineP(pts, ty, arrow) {
    const d = 'M' + pts.map(p => p.join(',')).join('L');
    const cls = { main: 'plm', minor: 'pln', elec: 'ple', pneu: 'plp', data: 'pld', cap: 'pln', hyd: 'pln' }[ty || 'main'];
    let g = '<path d="' + d + '" class="' + cls + '" fill="none"' + (arrow ? ' marker-end="url(#pah)"' : '') + '/>';
    if (ty === 'pneu' || ty === 'data' || ty === 'hyd' || ty === 'cap') {
      // decorate each segment's midpoint
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const L = Math.hypot(x2 - x1, y2 - y1); if (L < 30) continue;
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        for (const f of [0.35, 0.65]) {
          const mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f;
          if (ty === 'pneu') for (const o of [-3, 3]) g += '<line x1="' + (mx + o * ux - 5 * uy + 3 * ux) + '" y1="' + (my + o * uy + 5 * ux + 3 * uy) + '" x2="' + (mx + o * ux + 5 * uy - 3 * ux) + '" y2="' + (my + o * uy - 5 * ux - 3 * uy) + '" class="pln"/>';
          if (ty === 'data') g += '<circle cx="' + mx + '" cy="' + my + '" r="3" class="pbc"/>';
          if (ty === 'hyd') g += '<line x1="' + (mx - 5 * uy) + '" y1="' + (my + 5 * ux) + '" x2="' + (mx + 5 * uy) + '" y2="' + (my - 5 * ux) + '" class="pln"/>';
          if (ty === 'cap') g += '<path d="M' + (mx - 4) + ',' + (my - 4) + 'L' + (mx + 4) + ',' + (my + 4) + 'M' + (mx - 4) + ',' + (my + 4) + 'L' + (mx + 4) + ',' + (my - 4) + '" class="pln"/>';
        }
      }
    }
    return g;
  }
  function svg(spec) {
    const g = spec.items.map(it => {
      const [k, ...a] = it;
      switch (k) {
        case 'tank': return tank(...a);
        case 'pump': return pump(...a);
        case 'valve': return valve(...a);
        case 'bub': return bubble(...a);
        case 'hx': return hx(...a);
        case 'line': return lineP(...a);
        case 'text': return T(a[0], a[1], a[2], a[3] || 'psub', a[4] || 'middle');
        case 'box': return '<rect x="' + a[0] + '" y="' + a[1] + '" width="' + a[2] + '" height="' + a[3] + '" rx="4" class="peq"/>' + T(a[0] + a[2] / 2, a[1] + a[3] / 2 + 4, a[4], 'plab');
        case 'dot': return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="3" class="pdot"/>';
        default: return '';
      }
    }).join('');
    return '<figure class="pid"><svg viewBox="0 0 ' + spec.w + ' ' + spec.h + '" role="img" aria-label="' + E(spec.label || 'P&ID sketch') + '"><defs><marker id="pah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="parrow"/></marker></defs>' + g + '</svg>' + (spec.cap ? '<figcaption>' + E(spec.cap) + '</figcaption>' : '') + '</figure>';
  }

  /* ---------- 3-phase power + control diagram ---------- */
  function motors(list, cap) {
    const n = list.length, colW = 170, W = 90 + n * colW + 300, H = 470;
    let g = '';
    const ys = [40, 56, 72]; const xs0 = 70, xe = 90 + n * colW;
    ['L1', 'L2', 'L3'].forEach((l, i) => { g += '<line x1="' + xs0 + '" y1="' + ys[i] + '" x2="' + xe + '" y2="' + ys[i] + '" class="pwr"/>' + T(xs0 - 8, ys[i] + 4, l, 'plab', 'end'); });
    g += '<line x1="' + xs0 + '" y1="88" x2="' + xe + '" y2="88" class="pe" />' + T(xs0 - 8, 92, 'PE', 'plab', 'end');
    g += T(xs0 + 10, 22, cap && cap.supply || '3-phase supply 415 V / 50 Hz', 'psub', 'start');
    list.forEach((m, i) => {
      const cx = 140 + i * colW; const px = [cx - 18, cx, cx + 18];
      px.forEach((x, k) => { g += '<line x1="' + x + '" y1="' + ys[k] + '" x2="' + x + '" y2="120" class="pwr"/><circle cx="' + x + '" cy="' + ys[k] + '" r="3" class="pdot"/>'; });
      // MCB
      g += '<rect x="' + (cx - 30) + '" y="120" width="60" height="34" rx="3" class="peq"/>' + px.map(x => '<path d="M' + x + ',124 l6,10 M' + x + ',134 v16" class="pln"/>').join('') + T(cx + 44, 142, 'MCB / C.B.', 'psub', 'start');
      px.forEach(x => { g += '<line x1="' + x + '" y1="154" x2="' + x + '" y2="186" class="pwr"/>'; });
      if (m.vfd) {
        g += '<rect x="' + (cx - 34) + '" y="186" width="68" height="92" rx="4" class="pvfd"/>' + T(cx, 226, 'VFD', 'plab') + T(cx, 244, m.vfdTag || 'Drive', 'psub');
        g += T(cx + 44, 220, 'speed via', 'psub', 'start') + T(cx + 44, 234, '4-20 mA or', 'psub', 'start') + T(cx + 44, 248, 'network', 'psub', 'start');
        px.forEach(x => { g += '<line x1="' + x + '" y1="278" x2="' + x + '" y2="356" class="pwr"/>'; });
      } else {
        // contactor contacts
        px.forEach(x => { g += '<line x1="' + x + '" y1="186" x2="' + x + '" y2="196" class="pwr"/><path d="M' + x + ',196 l-7,-12" class="pln"/><line x1="' + x + '" y1="198" x2="' + x + '" y2="226" class="pwr"/><circle cx="' + x + '" cy="197" r="2.4" class="pdot"/>'; });
        g += '<line x1="' + (cx - 28) + '" y1="190" x2="' + (cx + 30) + '" y2="190" class="pln" stroke-dasharray="3 3"/>' + T(cx + 44, 200, 'K' + (i + 1) + ' contactor', 'psub', 'start');
        // overload
        g += '<rect x="' + (cx - 30) + '" y="226" width="60" height="30" rx="3" class="peq"/>' + px.map(x => '<path d="M' + x + ',230 h6 v10 h-6 v12" class="pln" fill="none"/>').join('') + T(cx + 44, 246, 'OL' + (i + 1) + ' overload', 'psub', 'start') + (m.ol ? T(cx + 44, 260, 'set ' + m.ol, 'psub', 'start') : '');
        px.forEach(x => { g += '<line x1="' + x + '" y1="256" x2="' + x + '" y2="356" class="pwr"/>'; });
      }
      g += '<circle cx="' + cx + '" cy="384" r="30" class="peq"/>' + T(cx, 382, 'M', 'plab') + T(cx, 398, '3~', 'psub');
      g += '<path d="M' + (cx + 30) + ',384 h6 V88" class="pe" fill="none"/>';
      g += T(cx, 434, m.name, 'plab') + (m.sub ? T(cx, 450, m.sub, 'psub') : '');
    });
    // control circuit
    const ox = 110 + n * colW;
    g += '<rect x="' + (ox - 10) + '" y="110" width="260" height="' + (60 + list.filter(m => !m.vfd).length * 56) + '" rx="8" class="pctl"/>' + T(ox + 120, 132, 'Control circuit (24 V DC)', 'plab');
    let yy = 164;
    list.forEach((m, i) => {
      if (m.vfd) return;
      g += T(ox + 4, yy + 4, (m.out || 'PLC O:2/' + i), 'psub', 'start') + '<line x1="' + (ox + 76) + '" y1="' + yy + '" x2="' + (ox + 104) + '" y2="' + yy + '" class="pln"/>' +
        '<path d="M' + (ox + 104) + ',' + (yy - 8) + 'v16 M' + (ox + 112) + ',' + (yy - 8) + 'v16 M' + (ox + 105) + ',' + (yy + 7) + 'L' + (ox + 111) + ',' + (yy - 7) + '" class="pln"/>' + T(ox + 108, yy + 22, 'OL' + (i + 1) + ' NC', 'psub') +
        '<line x1="' + (ox + 112) + '" y1="' + yy + '" x2="' + (ox + 162) + '" y2="' + yy + '" class="pln"/><rect x="' + (ox + 162) + '" y="' + (yy - 10) + '" width="28" height="20" class="peq"/>' + T(ox + 176, yy + 4, 'K' + (i + 1), 'pbn') + '<line x1="' + (ox + 190) + '" y1="' + yy + '" x2="' + (ox + 216) + '" y2="' + yy + '" class="pln"/>' + T(ox + 232, yy + 4, '0 V', 'psub');
      yy += 56;
    });
    return '<figure class="pid"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Three-phase motor power diagram">' + g + '</svg><figcaption>' + E(cap && cap.text || 'Each motor: circuit breaker (short-circuit protection) → contactor K (switched by the PLC output through the overload contact) → thermal overload OL (sized at 1.25 × full-load current) → 3-phase motor, frame earthed to PE.') + '</figcaption></figure>';
  }
  return { svg, motors, bubble };
})();
