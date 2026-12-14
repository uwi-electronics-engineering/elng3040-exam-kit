(() => {
/* ELNG3040 simulations: the two main labs (symbols, ladder) plus five concept visualisers. */
const E = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DEFS = []; const def = (id, name, build) => DEFS.push({ id, name, build });
const f2 = v => (Math.round(v * 100) / 100).toString();
const f3 = v => (Math.round(v * 1000) / 1000).toString();
function canvasFit(c, h) { const r = c.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; c.width = Math.max(10, r.width * dpr); c.height = h * dpr; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return { x, w: r.width, h }; }
const COL = { ink: '#f3ede8', mut: '#a69d96', line: '#2a2421', or: '#ff8a1f', br: '#d2a679', ok: '#5fd38f', bad: '#ff7b6b', blue: '#7fb2ff' };
const slider = (id, lab, min, max, step, val, unit) => '<div class="ctl"><label for="' + id + '">' + lab + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output id="' + id + 'o">' + val + (unit || '') + '</output></div>';
const seg = (id, opts, cur) => '<div class="seg" id="' + id + '">' + opts.map(([v, l]) => '<button data-v="' + v + '" class="' + (v === cur ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
function wireSeg(root, id, cb) { const s = root.querySelector('#' + id); s.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; for (const x of s.querySelectorAll('button')) x.classList.toggle('on', x === b); cb(b.dataset.v); }; }

/* ======================= 1. Symbol Lab ======================= */
def('symbols', 'Symbol Lab (drag & drop)', root => { root.innerHTML = '<div id="symHost"></div>'; return window.SYMLAB.build(root.querySelector('#symHost')); });

/* ======================= 2. Ladder Logic Lab ======================= */
def('ladder', 'Ladder Logic Lab (drag & drop)', root => { root.innerHTML = '<div id="ladHost"></div>'; return window.LADLAB.build(root.querySelector('#ladHost')); });

/* ======================= 3. 4-20 mA loop ======================= */
def('loop', '4–20 mA loop & scaling', root => {
  const P = [
    ['Lecture: valve at 9 mA', 0, 100, '% open', 'mA', 9], ['2019: PT 125–500 bar @ 350 bar', 125, 500, 'bar', 'pv', 350], ['2021: TT −120…240 °C @ 9 mA', -120, 240, '°C', 'mA', 9], ['2023: conductivity −20…100 mS/m @ 14 mA', -20, 100, 'mS/m', 'mA', 14], ['2024: TT −50…50 °C, mix at −10 °C', -50, 50, '°C', 'pv', -10], ['2025: TT −20…30 °C, Lasco mix at 5 °C', -20, 30, '°C', 'pv', 5], ['Notes: 50-ft tank half full', 0, 50, 'ft', 'pv', 25]
  ];
  let lo = 125, hi = 500, unit = 'bar', mA = 13.6, broken = false;
  root.innerHTML = '<div class="sim"><div><div class="scope"><svg id="lpSvg" viewBox="0 0 640 300" class="loopsvg"></svg></div><div class="scope" style="margin-top:12px"><canvas id="lpC"></canvas><div class="cap">Straight-line scaling: every 4–20 mA instrument is y = mx + b, with b = 4 mA (the "live zero").</div></div></div>' +
    '<div class="panel"><h4>Instrument range</h4><div class="nums"><label class="nl">Lower range value (4 mA)<input class="inp" id="lpLo" type="number" value="' + lo + '"></label><label class="nl">Upper range value (20 mA)<input class="inp" id="lpHi" type="number" value="' + hi + '"></label><label class="nl">Units<input class="inp" id="lpU" value="' + unit + '"></label></div>' +
    slider('lpPV', 'Process value', lo, hi, 0.5, 350) + slider('lpMA', 'Loop current (mA)', 4, 20, 0.05, mA) +
    '<div class="row" style="margin:8px 0"><button class="btn sm" id="lpBrk">Break the wire</button></div><div class="row" style="flex-wrap:wrap;gap:6px">' + P.map((p, i) => '<button class="btn sm" data-p="' + i + '">' + E(p[0]) + '</button>').join('') + '</div><div class="readout" id="lpR"></div></div></div>';
  const $ = s => root.querySelector(s);
  const pv = () => lo + (mA - 4) / 16 * (hi - lo);
  function syncSliders() { const s = $('#lpPV'); s.min = Math.min(lo, hi); s.max = Math.max(lo, hi); s.step = Math.abs(hi - lo) / 400; s.value = pv(); }
  function draw() {
    const I = broken ? 0 : mA; const val = pv();
    $('#lpPVo').textContent = f2(val); $('#lpMAo').textContent = f2(I);
    const on = I > 0.1;
    $('#lpSvg').innerHTML = '<defs><marker id="lpA" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="' + (on ? COL.or : COL.mut) + '"/></marker></defs>' +
      '<rect x="20" y="40" width="130" height="90" rx="10" class="lpbox"/><text x="85" y="72" text-anchor="middle" class="lpt">① Sensor +</text><text x="85" y="92" text-anchor="middle" class="lpt">② Transmitter</text><text x="85" y="116" text-anchor="middle" class="lpv">' + f2(val) + ' ' + E(unit) + '</text>' +
      '<rect x="255" y="10" width="130" height="56" rx="10" class="lpbox"/><text x="320" y="34" text-anchor="middle" class="lpt">③ 24 V DC supply</text><text x="320" y="54" text-anchor="middle" class="lpt s">≥ 10 % above total drop</text>' +
      '<rect x="470" y="40" width="150" height="110" rx="10" class="lpbox"/><text x="545" y="68" text-anchor="middle" class="lpt">⑤ Receiver (PLC AI)</text><text x="545" y="92" text-anchor="middle" class="lpt s">250 Ω → ' + f2(I * 0.25) + ' V</text><text x="545" y="120" text-anchor="middle" class="lpv">' + (on ? f2(val) + ' ' + E(unit) : 'FAULT') + '</text>' +
      '<path d="M150,60H255M385,38H545V40M545,150V230H85V130" fill="none" stroke="' + (on ? COL.or : COL.mut) + '" stroke-width="3" stroke-dasharray="' + (on ? '10 8' : '4 6') + '" class="' + (on ? 'flow' : '') + '" marker-mid="url(#lpA)"/>' +
      '<text x="320" y="252" text-anchor="middle" class="lpt">④ Loop wiring: ' + (broken ? 'BROKEN — current falls to 0 mA' : f2(I) + ' mA flows round the loop') + '</text>' +
      (broken ? '<path d="M300,222l20,16M320,222l-20,16" stroke="' + COL.bad + '" stroke-width="4"/>' : '');
    const m = 16 / (hi - lo);
    const st = broken ? '<span class="warnchip">0 mA is below the 4 mA live zero, so the PLC knows the loop is broken (a 0–20 mA system could not tell "zero reading" from "broken wire").</span>' : '';
    $('#lpR').innerHTML = '<b>Working</b><br>Slope <span class="v">m = (20 − 4) / (' + f2(hi) + ' − (' + f2(lo) + ')) = 16 / ' + f2(hi - lo) + ' = ' + f3(m) + ' mA per ' + E(unit) + '</span><br>' +
      'PV → mA: <span class="v">I = 4 + m(PV − LRV) = 4 + ' + f3(m) + ' × (' + f2(val) + ' − (' + f2(lo) + ')) = ' + f2(4 + m * (val - lo)) + ' mA</span><br>' +
      'mA → PV: <span class="v">PV = LRV + (I − 4)/16 × span = ' + f2(lo) + ' + (' + f2(mA) + ' − 4)/16 × ' + f2(hi - lo) + ' = ' + f2(val) + ' ' + E(unit) + '</span><br>' +
      'Percent of span: <span class="v">' + f2((mA - 4) / 16 * 100) + ' %</span>' + st;
    const c = canvasFit($('#lpC'), 210); const { x, w, h } = c; const L = 46, R = w - 14, T = 12, B = h - 30;
    x.clearRect(0, 0, w, h); x.strokeStyle = COL.line; x.lineWidth = 1; x.font = '12px serif'; x.fillStyle = COL.mut;
    for (let k = 0; k <= 4; k++) { const yy = B - (k / 4) * (B - T); x.beginPath(); x.moveTo(L, yy); x.lineTo(R, yy); x.stroke(); x.fillText(String(4 + 4 * k), 14, yy + 4); }
    x.fillText(f2(lo), L - 6, h - 10); x.textAlign = 'right'; x.fillText(f2(hi) + ' ' + unit, R, h - 10); x.textAlign = 'left';
    x.strokeStyle = COL.or; x.lineWidth = 3; x.beginPath(); x.moveTo(L, B); x.lineTo(R, T); x.stroke();
    const px = L + (mA - 4) / 16 * (R - L), py = B - (mA - 4) / 16 * (B - T);
    x.setLineDash([4, 4]); x.strokeStyle = COL.br; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, B); x.lineTo(px, py); x.lineTo(L, py); x.stroke(); x.setLineDash([]);
    x.fillStyle = COL.br; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
  }
  const rd = () => { lo = +$('#lpLo').value; hi = +$('#lpHi').value; unit = $('#lpU').value; if (hi === lo) hi = lo + 1; syncSliders(); draw(); };
  $('#lpLo').oninput = rd; $('#lpHi').oninput = rd; $('#lpU').oninput = rd;
  $('#lpPV').oninput = e => { mA = 4 + 16 * (+e.target.value - lo) / (hi - lo); $('#lpMA').value = mA; draw(); };
  $('#lpMA').oninput = e => { mA = +e.target.value; syncSliders(); draw(); };
  $('#lpBrk').onclick = () => { broken = !broken; $('#lpBrk').textContent = broken ? 'Repair the wire' : 'Break the wire'; draw(); };
  for (const b of root.querySelectorAll('[data-p]')) b.onclick = () => { const p = P[+b.dataset.p]; lo = p[1]; hi = p[2]; unit = p[3]; $('#lpLo').value = lo; $('#lpHi').value = hi; $('#lpU').value = unit; mA = p[4] === 'mA' ? p[5] : 4 + 16 * (p[5] - lo) / (hi - lo); $('#lpMA').value = mA; broken = false; syncSliders(); draw(); };
  syncSliders(); mA = 4 + 16 * (350 - lo) / (hi - lo); $('#lpMA').value = mA; draw();
  return { fit: draw };
});

/* ======================= 4. PID tuning ======================= */
def('pid', 'PID controller tuning', root => {
  let Kp = 2, Ki = 0.3, Kd = 0.5, dist = true;
  const PRE = { 'P only': [2, 0, 0], 'PI': [2, 0.3, 0], 'PID (good)': [2.5, 0.35, 1.5], 'Too much Ki': [2, 1.5, 0], 'Kp too high': [8, 0.3, 0], 'Over-damped': [0.8, 0.08, 0] };
  root.innerHTML = '<div class="sim"><div class="scope"><canvas id="pdC"></canvas><div class="cap">Orange = process variable (PV), dashed white = set point (SP), brown = controller output (CO). The process is a heater with two lags and a 1 s dead time; at 40 s a load disturbance hits it (like a car reaching a hill).</div></div><div class="panel"><h4>Tuning</h4>' +
    slider('pdP', 'Kp (proportional)', 0, 10, 0.1, Kp) + slider('pdI', 'Ki (integral)', 0, 2, 0.01, Ki) + slider('pdD', 'Kd (derivative)', 0, 10, 0.1, Kd) +
    '<div class="row" style="margin:8px 0"><label class="row" style="gap:6px"><input type="checkbox" id="pdDist" checked> load disturbance at 40 s</label></div><div class="row" style="flex-wrap:wrap;gap:6px">' + Object.keys(PRE).map(k => '<button class="btn sm" data-k="' + k + '">' + k + '</button>').join('') + '</div><div class="readout" id="pdR"></div></div></div>';
  const $ = s => root.querySelector(s);
  function simulate() {
    const dt = 0.05, N = 80 / dt, delay = Math.round(1 / dt); const buf = Array(delay).fill(0);
    let x1 = 0, x2 = 0, I = 0, ePrev = 1, out = [];
    for (let i = 0; i < N; i++) {
      const t = i * dt, sp = t >= 2 ? 1 : 0; const pv = x2;
      const e = sp - pv; I += e * dt; const D = i ? (e - ePrev) / dt : 0; ePrev = e;
      let u = Kp * e + Ki * I + Kd * D; u = Math.max(-2, Math.min(4, u));
      buf.push(u); const ud = buf.shift();
      const load = dist && t >= 40 ? -0.5 : 0;
      x1 += dt / 4 * (-x1 + ud + load); x2 += dt / 2 * (-x2 + x1);
      out.push([t, sp, pv, u]);
    }
    return out;
  }
  function draw() {
    $('#pdPo').textContent = Kp; $('#pdIo').textContent = Ki; $('#pdDo').textContent = Kd;
    const d = simulate(); const c = canvasFit($('#pdC'), 330); const { x, w, h } = c; const L = 40, R = w - 10, T = 12, B = h - 28;
    const ymin = -0.2, ymax = 1.8, X = t => L + t / 80 * (R - L), Y = v => B - (v - ymin) / (ymax - ymin) * (B - T);
    x.clearRect(0, 0, w, h); x.font = '12px serif'; x.fillStyle = COL.mut; x.strokeStyle = COL.line;
    for (let v = 0; v <= 1.6; v += 0.4) { x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(R, Y(v)); x.stroke(); x.fillText(v.toFixed(1), 6, Y(v) + 4); }
    for (let t = 0; t <= 80; t += 10) x.fillText(t + ' s', X(t) - 8, h - 8);
    const plotL = (k, col, dash, wd) => { x.strokeStyle = col; x.lineWidth = wd || 2.5; x.setLineDash(dash || []); x.beginPath(); d.forEach((p, i) => { const yy = Y(Math.max(ymin, Math.min(ymax, p[k]))); i ? x.lineTo(X(p[0]), yy) : x.moveTo(X(p[0]), yy); }); x.stroke(); x.setLineDash([]); };
    plotL(3, COL.br, [], 1.5); plotL(1, '#ffffff', [6, 5], 1.5); plotL(2, COL.or, [], 3);
    if (dist) { x.fillStyle = COL.bad; x.fillText('disturbance', X(40) + 4, T + 12); x.strokeStyle = COL.bad; x.beginPath(); x.moveTo(X(40), T); x.lineTo(X(40), B); x.stroke(); }
    const seg = d.filter(p => p[0] >= 2 && p[0] < 40); const peak = Math.max(...seg.map(p => p[2]));
    const os = Math.max(0, (peak - 1) * 100);
    const r10 = seg.find(p => p[2] >= 0.1), r90 = seg.find(p => p[2] >= 0.9);
    let settle = null; for (let i = seg.length - 1; i >= 0; i--) { if (Math.abs(seg[i][2] - 1) > 0.02) { settle = seg[i][0] - 2; break; } }
    const sse = 1 - seg[seg.length - 1][2]; const tailOsc = Math.max(...d.slice(-300).map(p => p[2])) - Math.min(...d.slice(-300).map(p => p[2]));
    const kind = tailOsc > 0.2 ? '<span class="warnchip">Unstable / sustained oscillation: reduce Kp or Ki.</span>' : os > 25 ? '<span class="warnchip">Under-damped: big overshoot. Lower Ki or Kp, or add Kd.</span>' : Math.abs(sse) > 0.03 ? '<span class="warnchip">Steady-state error (offset): add integral action (Ki).</span>' : os < 1 ? '<span class="okchip">Over-damped / critically damped: no overshoot, but slower.</span>' : '<span class="okchip">Well tuned: small overshoot, fast settling, no offset.</span>';
    $('#pdR').innerHTML = 'Overshoot <span class="v">' + os.toFixed(1) + ' %</span><br>Rise time (10→90 %) <span class="v">' + (r10 && r90 ? (r90[0] - r10[0]).toFixed(1) + ' s' : 'never reaches 90 %') + '</span><br>Settling time (±2 %) <span class="v">' + (settle == null ? '—' : settle > 36 ? 'not settled' : settle.toFixed(1) + ' s') + '</span><br>Error just before the disturbance <span class="v">' + (sse * 100).toFixed(1) + ' %</span><br>' + kind;
  }
  for (const [id, set] of [['pdP', v => Kp = v], ['pdI', v => Ki = v], ['pdD', v => Kd = v]]) $('#' + id).oninput = e => { set(+e.target.value); draw(); };
  $('#pdDist').onchange = e => { dist = e.target.checked; draw(); };
  for (const b of root.querySelectorAll('[data-k]')) b.onclick = () => { [Kp, Ki, Kd] = PRE[b.dataset.k]; $('#pdP').value = Kp; $('#pdI').value = Ki; $('#pdD').value = Kd; draw(); };
  draw(); return { fit: draw };
});

/* ======================= 5. Encoders ======================= */
def('encoder', 'Encoders (incremental & absolute)', root => {
  let mode = 'inc', ppr = 8, speed = 20, ang = 0, cnt = 0, code = 'gray', run = true, hist = [], raf = 0, last = 0, prevA = 0, prevB = 0, mult = 4, z = 0;
  root.innerHTML = '<div class="sim"><div><div class="scope"><canvas id="ecC"></canvas></div><div class="scope" style="margin-top:12px"><canvas id="ecT"></canvas><div class="cap" id="ecCap"></div></div></div><div class="panel"><h4>Encoder</h4>' + seg('ecM', [['inc', 'Incremental'], ['abs', 'Absolute (4-bit)']], mode) +
    '<div id="ecInc">' + slider('ecP', 'Slots per rev (PPR)', 4, 32, 1, ppr) + '<div class="ctl"><label>Decoding</label>' + seg('ecX', [['1', '1X'], ['2', '2X'], ['4', '4X']], '4') + '<span></span></div></div>' +
    '<div id="ecAbs" hidden><div class="ctl"><label>Disc code</label>' + seg('ecK', [['gray', 'Gray code'], ['bin', 'Natural binary']], code) + '<span></span></div></div>' +
    slider('ecS', 'Speed (°/s, − = reverse)', -90, 90, 1, speed) + '<div class="row" style="margin:6px 0"><button class="btn sm" id="ecRun">Pause</button><button class="btn sm" id="ecStep">Step +1 slot</button><button class="btn sm" id="ecZero">Zero the count (homing)</button></div><div class="readout" id="ecR"></div></div></div>';
  const $ = s => root.querySelector(s);
  wireSeg(root, 'ecM', v => { mode = v; $('#ecInc').hidden = v !== 'inc'; $('#ecAbs').hidden = v !== 'abs'; hist = []; draw(); });
  wireSeg(root, 'ecX', v => { mult = +v; });
  wireSeg(root, 'ecK', v => { code = v; draw(); });
  $('#ecP').oninput = e => { ppr = +e.target.value; $('#ecPo').textContent = ppr; cnt = 0; hist = []; };
  $('#ecS').oninput = e => { speed = +e.target.value; $('#ecSo').textContent = speed; };
  $('#ecRun').onclick = () => { run = !run; $('#ecRun').textContent = run ? 'Pause' : 'Play'; };
  $('#ecStep').onclick = () => { advance(mode === 'inc' ? 360 / ppr / 4 : 22.5); };
  $('#ecZero').onclick = () => { cnt = 0; };
  const AB = a => { const p = ((a % 360) + 360) % 360 / (360 / ppr); const fr = p - Math.floor(p); return [fr < 0.5 ? 1 : 0, ((fr + 0.75) % 1) < 0.5 ? 1 : 0]; };
  const gray = n => n ^ (n >> 1); const bits = n => [3, 2, 1, 0].map(b => (n >> b) & 1);
  function advance(da) {
    const steps = Math.max(1, Math.ceil(Math.abs(da) / 0.5)); const d = da / steps;
    for (let i = 0; i < steps; i++) {
      ang += d; const [A, B] = AB(ang);
      if (mode === 'inc') {
        const dirCW = d > 0;
        if (A !== prevA && (mult >= 2 || A)) cnt += dirCW ? 1 : -1;
        if (B !== prevB && mult === 4) cnt += dirCW ? 1 : -1;
        const zz = (((ang % 360) + 360) % 360) < 6 ? 1 : 0; z = zz;
        hist.push([A, B, zz]); if (hist.length > 360) hist.shift();
      }
      prevA = A; prevB = B;
    }
  }
  function draw() {
    const c = canvasFit($('#ecC'), 260); const { x, w, h } = c; const cx = w / 2, cy = 130, R = 110;
    x.clearRect(0, 0, w, h);
    if (mode === 'inc') {
      x.fillStyle = '#1b1612'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
      for (let i = 0; i < ppr; i++) { const a0 = (ang + i * 360 / ppr) * Math.PI / 180, a1 = a0 + (180 / ppr) * Math.PI / 180; x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, R - 6, a0, a1); x.arc(cx, cy, R - 30, a1, a0, true); x.fill(); }
      x.fillStyle = COL.bad; const za = ang * Math.PI / 180; x.beginPath(); x.arc(cx + Math.cos(za) * (R - 45), cy + Math.sin(za) * (R - 45), 5, 0, 7); x.fill();
      const [A, B] = AB(ang);
      const sens = (deg, on, lab) => { const a = deg * Math.PI / 180; const px = cx + Math.cos(a) * (R - 18), py = cy + Math.sin(a) * (R - 18); x.fillStyle = on ? COL.or : '#555'; x.beginPath(); x.arc(px, py, 8, 0, 7); x.fill(); x.fillStyle = COL.ink; x.font = '13px serif'; x.fillText(lab, px + 12, py + 4); };
      sens(0, A, 'A'); sens(-(360 / ppr) / 4 * 1, B, 'B (¼ slot later)');
      x.fillStyle = COL.mut; x.font = '12px serif'; x.fillText('light passes through the black slots to the photo-detectors', 10, h - 8);
      const t = canvasFit($('#ecT'), 150); const X = t.x; const tw = t.w; X.clearRect(0, 0, tw, 150);
      const row = (k, y0, col, lab) => { X.strokeStyle = col; X.lineWidth = 2; X.beginPath(); hist.forEach((p, i) => { const xx = tw - (hist.length - i) * (tw - 40) / 360; const yy = y0 - p[k] * 28; i ? X.lineTo(xx, yy) : X.moveTo(xx, yy); }); X.stroke(); X.fillStyle = COL.mut; X.font = '12px serif'; X.fillText(lab, 4, y0 - 8); };
      row(0, 44, COL.or, 'A'); row(1, 92, COL.br, 'B'); row(2, 140, COL.bad, 'Z');
      const dir = speed > 0 ? 'clockwise (A leads B)' : speed < 0 ? 'counter-clockwise (B leads A)' : 'stopped';
      $('#ecCap').textContent = 'Quadrature: A and B are a quarter cycle (90°) apart. Whichever rises first gives the direction. Z (index) pulses once per revolution for homing.';
      $('#ecR').innerHTML = 'Direction <span class="v">' + dir + '</span><br>Count (' + mult + 'X) <span class="v">' + cnt + '</span><br>Resolution <span class="v">' + ppr + ' × ' + mult + ' = ' + ppr * mult + ' counts/rev = ' + f2(360 / (ppr * mult)) + '° per count</span><br>Angle from home <span class="v">' + f2(cnt * 360 / (ppr * mult)) + '°</span><br><span class="muted">Incremental encoders lose their position at power-off, so the machine runs a homing sequence at power-up.</span>';
    } else {
      const a = ((ang % 360) + 360) % 360; const pos = Math.floor(a / 22.5); const val = code === 'gray' ? gray(pos) : pos;
      for (let tr = 0; tr < 4; tr++) {
        const r1 = R - tr * 24, r0 = r1 - 20;
        for (let s = 0; s < 16; s++) { const v = code === 'gray' ? gray(s) : s; const bit = (v >> (3 - tr)) & 1; const a0 = (s * 22.5 - a - 90) * Math.PI / 180, a1 = a0 + 22.5 * Math.PI / 180; x.fillStyle = bit ? COL.or : '#1b1612'; x.beginPath(); x.arc(cx, cy, r1, a0, a1); x.arc(cx, cy, r0, a1, a0, true); x.fill(); }
      }
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - R - 8); x.stroke(); x.fillStyle = COL.ink; x.font = '12px serif'; x.fillText('read line (4 detectors)', cx + 6, 12);
      const b = bits(val), bin = code === 'gray' ? (() => { const g = b; const o = [g[0]]; for (let i = 1; i < 4; i++) o.push(o[i - 1] ^ g[i]); return o; })() : b;
      const dec = parseInt(bin.join(''), 2);
      const t = canvasFit($('#ecT'), 150); const X = t.x; X.clearRect(0, 0, t.w, 150); X.font = '15px serif';
      const rows = []; for (let s = 0; s < 16; s++) rows.push([s, (s >>> 0).toString(2).padStart(4, '0'), gray(s).toString(2).padStart(4, '0')]);
      X.fillStyle = COL.mut; X.fillText('Dec  Binary  Gray', 8, 16);
      rows.forEach((r, i) => { const col = Math.floor(i / 8), rr = i % 8; X.fillStyle = r[0] === dec ? COL.or : COL.ink; X.fillText(String(r[0]).padStart(2, ' ') + '   ' + r[1] + '   ' + r[2], 8 + col * 200, 34 + rr * 15); });
      $('#ecCap').textContent = 'Gray code changes only ONE bit between neighbouring positions, so a reading taken mid-transition is off by at most one count. Binary can change several bits at once (7 → 8 changes all four).';
      $('#ecR').innerHTML = 'Sector <span class="v">' + pos + ' (' + f2(pos * 22.5) + '°–' + f2(pos * 22.5 + 22.5) + '°)</span><br>Disc reads <span class="v">' + b.join('') + ' (' + (code === 'gray' ? 'Gray' : 'binary') + ')</span><br>' + (code === 'gray' ? 'Gray → binary: MSB copies, then each bit = previous binary bit XOR next Gray bit: <span class="v">' + b[0] + ', ' + bin[0] + '⊕' + b[1] + '=' + bin[1] + ', ' + bin[1] + '⊕' + b[2] + '=' + bin[2] + ', ' + bin[2] + '⊕' + b[3] + '=' + bin[3] + ' → ' + bin.join('') + ' = ' + dec + '</span><br>' : '') + 'Resolution <span class="v">4 bits → 2⁴ = 16 positions → 360/16 = 22.5°</span><br><span class="muted">An absolute encoder knows its position at power-up (no homing). 8 tracks → 256 positions (1.406°); 12 bits → 4096; 13 bits → 8192.</span>';
    }
  }
  const loop = now => { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; if (run && speed) advance(speed * dt); draw(); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { fit: draw, stop() { cancelAnimationFrame(raf); } };
});

/* ======================= 6. Three-phase power & motor sizing ======================= */
def('motor', '3-phase power & overload sizing', root => {
  let hp = 10, V = 380, pf = 0.89, conn = 'star', t0 = 0, raf = 0, eff = 1;
  const P = [['2023: 5 HP, 220 V, pf 0.89', 5, 220, 0.89], ['2024: 15 HP, 400 V, pf 0.85', 15, 400, 0.85], ['2025: 10 HP, 380 V, pf 0.89', 10, 380, 0.89]];
  root.innerHTML = '<div class="sim"><div><div class="scope"><canvas id="mtC"></canvas><div class="cap">Three sine waves 120° apart. The dotted line is the total instantaneous power of a balanced load: it never drops to zero, which is why 3-phase runs motors smoothly.</div></div><div class="scope" style="margin-top:12px"><svg id="mtS" viewBox="0 0 600 220"></svg></div></div>' +
    '<div class="panel"><h4>Motor nameplate</h4>' + slider('mtH', 'Power (HP)', 1, 50, 0.5, hp) + slider('mtV', 'Line voltage (V)', 200, 480, 1, V) + slider('mtF', 'Power factor (cos θ)', 0.6, 1, 0.01, pf) +
    '<div class="ctl"><label>Connection</label>' + seg('mtX', [['star', 'Star (Y)'], ['delta', 'Delta (Δ)']], conn) + '<span></span></div><div class="row" style="flex-wrap:wrap;gap:6px">' + P.map((p, i) => '<button class="btn sm" data-p="' + i + '">' + p[0] + '</button>').join('') + '</div><div class="readout" id="mtR"></div></div></div>';
  const $ = s => root.querySelector(s);
  function calc() {
    $('#mtHo').textContent = hp; $('#mtVo').textContent = V; $('#mtFo').textContent = pf;
    const Pw = hp * 746, fla = Pw / (Math.sqrt(3) * V * pf), ol = 1.25 * fla, S = Math.sqrt(3) * V * fla;
    const Vph = conn === 'star' ? V / Math.sqrt(3) : V, Iph = conn === 'star' ? fla : fla / Math.sqrt(3);
    $('#mtR').innerHTML = '<b>Overload sizing (exam method)</b><br>1. Convert to watts: <span class="v">P = ' + hp + ' × 746 = ' + f2(Pw) + ' W</span><br>2. Full-load current: <span class="v">I = P / (√3 · V · cos θ) = ' + f2(Pw) + ' / (1.732 × ' + V + ' × ' + pf + ') = ' + f2(fla) + ' A</span><br>3. Overload setting: <span class="v">1.25 × ' + f2(fla) + ' = ' + f2(ol) + ' A</span><br>Apparent power <span class="v">S = √3·V·I = ' + f2(S / 1000) + ' kVA</span>, real power <span class="v">' + f2(Pw / 1000) + ' kW</span>, pf = kW/kVA = <span class="v">' + pf + '</span><br>' + (conn === 'star' ? 'Star: <span class="v">V_phase = V_line/√3 = ' + f2(Vph) + ' V, I_phase = I_line</span> (415 V line → 240 V phase, which is how houses get single phase).' : 'Delta: <span class="v">V_phase = V_line = ' + V + ' V, I_phase = I_line/√3 = ' + f2(Iph) + ' A</span>. No neutral; used for high-voltage systems.') + '<br><span class="muted">The 1.25 multiplier is the course method (NEC allows 115–125 % depending on the motor service factor).</span>';
    const S2 = $('#mtS'); const cx = 300;
    S2.innerHTML = conn === 'star' ? '<g class="mtw"><path d="M300,110L300,30M300,110L231,150M300,110L369,150" /><circle cx="300" cy="110" r="5" class="mtdot"/><text x="300" y="20" text-anchor="middle">L1</text><text x="220" y="168" text-anchor="middle">L2</text><text x="380" y="168" text-anchor="middle">L3</text><text x="318" y="118">N (star point)</text><text x="80" y="60">V_line = √3 × V_phase</text><text x="80" y="82">' + V + ' V = 1.732 × ' + f2(V / Math.sqrt(3)) + ' V</text><text x="420" y="60">Terminal box: W2–U2–V2</text><text x="420" y="80">bridged together</text></g>'
      : '<g class="mtw"><path d="M300,30L220,160L380,160Z" fill="none"/><text x="300" y="20" text-anchor="middle">L1</text><text x="206" y="176" text-anchor="middle">L2</text><text x="394" y="176" text-anchor="middle">L3</text><text x="60" y="60">V_phase = V_line = ' + V + ' V</text><text x="60" y="82">I_line = √3 × I_phase</text><text x="430" y="60">Terminal box: links</text><text x="430" y="80">U1–W2, V1–U2, W1–V2</text></g>';
    void cx;
  }
  function wave(now) {
    const c = canvasFit($('#mtC'), 200); const { x, w, h } = c; const L = 30, R = w - 10, mid = h / 2, A = 70; x.clearRect(0, 0, w, h);
    const ph = (now || 0) / 1000 * 1.2; x.strokeStyle = COL.line; x.beginPath(); x.moveTo(L, mid); x.lineTo(R, mid); x.stroke();
    const cols = [COL.or, COL.br, COL.blue];
    for (let k = 0; k < 3; k++) { x.strokeStyle = cols[k]; x.lineWidth = 2.4; x.beginPath(); for (let px = L; px <= R; px += 2) { const th = (px - L) / (R - L) * 4 * Math.PI + ph - k * 2 * Math.PI / 3; const y = mid - A * Math.sin(th); px === L ? x.moveTo(px, y) : x.lineTo(px, y); } x.stroke(); x.fillStyle = cols[k]; x.font = '12px serif'; x.fillText('L' + (k + 1), 4, mid - A * Math.sin(ph - k * 2 * Math.PI / 3) + 4); }
    x.setLineDash([3, 5]); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(L, mid - A * 0.75); x.lineTo(R, mid - A * 0.75); x.stroke(); x.setLineDash([]);
    raf = requestAnimationFrame(wave);
  }
  for (const [id, f] of [['mtH', v => hp = v], ['mtV', v => V = v], ['mtF', v => pf = v]]) $('#' + id).oninput = e => { f(+e.target.value); calc(); };
  wireSeg(root, 'mtX', v => { conn = v; calc(); });
  for (const b of root.querySelectorAll('[data-p]')) b.onclick = () => { const p = P[+b.dataset.p]; hp = p[1]; V = p[2]; pf = p[3]; $('#mtH').value = hp; $('#mtV').value = V; $('#mtF').value = pf; calc(); };
  calc(); raf = requestAnimationFrame(wave);
  void t0; void eff;
  return { fit: calc, stop() { cancelAnimationFrame(raf); } };
});

/* ======================= 7. Hazardous areas, T-class & IP ======================= */
def('hazard', 'Temperature class & IP rating', root => {
  const TC = [['T1', 450, 842], ['T2', 300, 572], ['T3', 200, 392], ['T4', 135, 275], ['T5', 100, 212], ['T6', 85, 185]];
  const D1 = ['No protection', 'Solids > 50 mm (back of a hand)', 'Solids > 12 mm (fingers)', 'Solids > 2.5 mm (tools, wires)', 'Solids > 1 mm (small wires)', 'Dust protected (limited ingress, no harmful deposit)', 'Dust tight (totally protected)'];
  const D2 = ['No protection', 'Vertically falling drops (condensation)', 'Sprays up to 15° from vertical', 'Sprays up to 60° from vertical', 'Splashing from all directions', 'Low-pressure water jets', 'Heavy seas / powerful jets (temporary flooding)', 'Immersion 15 cm – 1 m', 'Long-term immersion under pressure'];
  let F = 315, dust = 4, water = 5, corr = true, gas = 'D';
  const P = { '2019: chemical room, flammable corrosive liquid, 315 °F': [315, 4, 5, true, 'D'], '2024: room with hydrogen, 180 °F': [180, 5, 4, false, 'B'], '2025: dusty environment, 220 °F': [220, 6, 5, false, '-'] };
  root.innerHTML = '<div class="sim"><div class="scope" style="padding:16px"><div id="hzV"></div></div><div class="panel"><h4>Where will the cabinet go?</h4>' + slider('hzT', 'Max surface temperature (°F)', 100, 900, 1, F) +
    '<div class="ctl"><label>Dust / solids</label><select id="hzD">' + D1.map((d, i) => '<option value="' + i + '"' + (i === dust ? ' selected' : '') + '>' + i + ': ' + d + '</option>').join('') + '</select><span></span></div>' +
    '<div class="ctl"><label>Water</label><select id="hzW">' + D2.map((d, i) => '<option value="' + i + '"' + (i === water ? ' selected' : '') + '>' + i + ': ' + d + '</option>').join('') + '</select><span></span></div>' +
    '<div class="ctl"><label>Corrosive</label><input type="checkbox" id="hzC"' + (corr ? ' checked' : '') + '><span></span></div>' +
    '<div class="ctl"><label>Flammable gas</label><select id="hzG"><option value="-">none</option><option value="A">Group A: acetylene (IIC)</option><option value="B">Group B: hydrogen (IIC)</option><option value="C">Group C: alcohol / ethylene (IIB)</option><option value="D" selected>Group D: gasoline / propane (IIA)</option></select><span></span></div>' +
    '<div class="row" style="flex-wrap:wrap;gap:6px">' + Object.keys(P).map(k => '<button class="btn sm" data-p="' + E(k) + '">' + E(k) + '</button>').join('') + '</div></div></div>';
  const $ = s => root.querySelector(s);
  function draw() {
    $('#hzTo').textContent = F;
    const C = ((F - 32) * 5 / 9);
    let pick = null; for (let i = TC.length - 1; i >= 0; i--) if (TC[i][2] >= F) { pick = TC[i]; break; }
    const ip = 'IP' + dust + water;
    const nema = corr ? '4X' : water >= 7 ? '6' : water >= 5 ? '4' : dust >= 5 ? '12 / 5' : water >= 1 ? '3R' : '1';
    $('#hzV').innerHTML = '<div class="hzbig"><div><small>Temperature class</small><b>' + (pick ? pick[0] : '—') + '</b><span>' + (pick ? 'max ' + pick[1] + ' °C / ' + pick[2] + ' °F' : 'hotter than T1: not allowed') + '</span></div><div><small>Ingress protection</small><b>' + ip + '</b><span>' + E(D1[dust]) + '; ' + E(D2[water]) + '</span></div><div><small>NEMA (North America)</small><b>' + nema + (gas !== '-' ? ' + 7' : '') + '</b><span>' + (corr ? '4X adds corrosion resistance' : '') + (gas !== '-' ? (corr ? '; ' : '') + 'NEMA 7 = Class I, Groups A–D' : '') + '</span></div></div>' +
      '<table class="tct"><thead><tr><th>Class</th><th>Max surface °C</th><th>°F</th></tr></thead><tbody>' + TC.map(r => '<tr class="' + (pick && r[0] === pick[0] ? 'on' : '') + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + (r[0] === 'T4' ? ' <small>(lecture notes print 295)</small>' : '') + '</td></tr>').join('') + '</tbody></table>' +
      '<div class="readout">' + F + ' °F = (' + F + ' − 32) × 5/9 = <span class="v">' + f2(C) + ' °C</span><br><b>Rule:</b> the cabinet\'s hottest surface must stay within its T-class limit. Pick the class whose limit is the first one at or above ' + F + ' °F: <span class="v">' + (pick ? pick[0] + ' (≤ ' + pick[2] + ' °F)' : 'none') + '</span>. ' + (pick && pick[0] !== 'T6' ? 'A hotter-rated class down the table (e.g. ' + TC[TC.indexOf(pick) + 1][0] + ', ≤ ' + TC[TC.indexOf(pick) + 1][2] + ' °F) would be too low.' : '') + '<br>' + (gas !== '-' ? 'Gas group ' + gas + ': ' + ({ A: 'acetylene', B: 'hydrogen', C: 'alcohol/ethylene', D: 'gasoline' })[gas] + ' → Class I (gases and vapours). Use Class I Div 1/2 (Zone 0/1/2) certified equipment: explosion-proof Ex d, purged Ex p, or intrinsically safe Ex ia/ib with barriers.<br>' : '') + 'IP digits: first = solids (0–6), second = water (0–8).</div>';
  }
  $('#hzT').oninput = e => { F = +e.target.value; draw(); };
  $('#hzD').onchange = e => { dust = +e.target.value; draw(); }; $('#hzW').onchange = e => { water = +e.target.value; draw(); };
  $('#hzC').onchange = e => { corr = e.target.checked; draw(); }; $('#hzG').onchange = e => { gas = e.target.value; draw(); };
  for (const b of root.querySelectorAll('[data-p]')) b.onclick = () => { [F, dust, water, corr, gas] = P[b.dataset.p]; $('#hzT').value = F; $('#hzD').value = dust; $('#hzW').value = water; $('#hzC').checked = corr; $('#hzG').value = gas; draw(); };
  draw(); return { fit: draw };
});

/* ======================= controller ======================= */
const tutMd = t => String(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function tutorial(view, id) {
  const T = (window.SIMTUT || {})[id]; if (!T) return;
  let open = true; try { open = localStorage.getItem('elng3040-tut-' + id) !== 'closed'; } catch (e) {}
  const html = `<details class="tut" ${open ? 'open' : ''}><summary><span>How to use this simulator</span><small>what it shows · what each control does · experiments to try</small></summary>
  <div class="tutb"><p class="tutw">${tutMd(T.what)}</p>
  <div class="tutg"><div><h5>The controls, and why you would use them</h5><ul>${T.controls.map(([a, b]) => `<li>${tutMd(a)}: ${tutMd(b)}</li>`).join('')}</ul></div>
  <div><h5>Try this, step by step</h5><ol>${T.tries.map(x => `<li>${tutMd(x)}</li>`).join('')}</ol></div></div>
  <button type="button" class="btn sm" id="tutSay">Read this aloud</button></div></details>`;
  view.insertAdjacentHTML('afterbegin', html);
  const d = view.querySelector('details.tut'); d.addEventListener('toggle', () => { try { localStorage.setItem('elng3040-tut-' + id, d.open ? 'open' : 'closed'); } catch (e) {} });
  const b = view.querySelector('#tutSay'); if (b) b.onclick = () => { if (typeof speak === 'function') speak('How to use this simulator. ' + T.what + ' The controls. ' + T.controls.map(([a, c]) => a + ': ' + c).join(' ') + ' Try this. ' + T.tries.join(' '), 'Simulator tutorial'); };
}
let built = null, inst = null;
const onResize = () => { if (inst && inst.fit) inst.fit(); };
const SIMS = window.SIMS = {
  list: DEFS.map(d => ({ id: d.id, name: d.name })), cur: 'ladder',
  show() {
    const nav = document.getElementById('simNav'), view = document.getElementById('simView'); if (!nav || !view) return;
    if (!DEFS.some(d => d.id === SIMS.cur)) SIMS.cur = DEFS[0].id;
    nav.innerHTML = '<span class="snl">Main labs</span>' + DEFS.slice(0, 2).map(b).join('') + '<span class="snl">Concept visualisers</span>' + DEFS.slice(2).map(b).join('');
    function b(d) { return `<button type="button" data-simgo="${d.id}" class="${d.id === SIMS.cur ? 'on' : ''}${DEFS.indexOf(d) < 2 ? ' main' : ''}" aria-pressed="${d.id === SIMS.cur}">${d.name}</button>`; }
    nav.onclick = e => { const x = e.target.closest('[data-simgo]'); if (!x) return; SIMS.cur = x.dataset.simgo; SIMS.show(); };
    if (built !== SIMS.cur) { SIMS.hide(); built = SIMS.cur; view.innerHTML = ''; inst = DEFS.find(d => d.id === SIMS.cur).build(view); window.addEventListener('resize', onResize); tutorial(view, SIMS.cur); }
    requestAnimationFrame(onResize);
  },
  hide() { if (inst && inst.stop) inst.stop(); window.removeEventListener('resize', onResize); inst = null; built = null; }
};
})();
