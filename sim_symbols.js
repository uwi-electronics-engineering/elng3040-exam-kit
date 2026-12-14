/* Symbol Lab: explore every symbol from the lecture slides, play drag-and-drop matching, and build ISA instrument tags. */
window.SYMLAB = (() => {
  const E = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const S = (vb, g) => '<svg viewBox="' + vb + '" class="symsvg">' + g + '</svg>';
  const W = 'class="sw"', TH = 'class="sth"';
  const t = (x, y, s, cl) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="' + (cl || 'stx') + '">' + E(s) + '</text>';
  // ---------- ladder symbols ----------
  const lad = (op, extra) => { const [e1, e2] = LADLAB.symEdges(op); return S('0 0 90 70', '<line x1="0" y1="35" x2="' + e1 + '" y2="35" ' + W + '/><line x1="' + e2 + '" y1="35" x2="90" y2="35" ' + W + '/>' + LADLAB.sym(op, extra || [null, '?'], false)); };
  // ---------- ISA bubbles ----------
  function isa(shape, line, tag, num) {
    let g = '';
    if (shape === 'hmi' || shape === 'plc') g += '<rect x="20" y="10" width="50" height="50" ' + TH + '/>';
    if (shape === 'plc') g += '<path d="M45,10L70,35L45,60L20,35Z" ' + TH + '/>';
    else if (shape === 'comp') g += '<path d="M32,12H58L70,35L58,58H32L20,35Z" ' + TH + '/>';
    else g += '<circle cx="45" cy="35" r="' + (shape === 'hmi' ? 24 : 24) + '" ' + TH + '/>';
    const x1 = shape === 'circle' || shape === 'hmi' ? 21 : 20, x2 = 90 - x1;
    if (line === 'single') g += '<line x1="' + x1 + '" y1="35" x2="' + x2 + '" y2="35" ' + TH + '/>';
    if (line === 'double') g += '<line x1="' + x1 + '" y1="33" x2="' + x2 + '" y2="33" ' + TH + '/><line x1="' + x1 + '" y1="37" x2="' + x2 + '" y2="37" ' + TH + '/>';
    if (line === 'dashed') g += '<line x1="' + x1 + '" y1="35" x2="' + x2 + '" y2="35" ' + TH + ' stroke-dasharray="4 3"/>';
    if (tag) g += t(45, 30 - (line !== 'none' ? 1 : 0), tag, 'stb') + t(45, 50, num || '', 'stn');
    return S('0 0 90 70', g);
  }
  // ---------- line symbols ----------
  function ln(kind) {
    let g = '';
    const base = (cls, extra) => '<line x1="6" y1="35" x2="114" y2="35" ' + (cls || W) + (extra || '') + '/>';
    switch (kind) {
      case 'major': g = '<line x1="6" y1="35" x2="114" y2="35" class="sw" style="stroke-width:5"/>'; break;
      case 'minor': g = base(); break;
      case 'pneu': g = base() + [30, 60, 90].map(x => '<path d="M' + (x - 6) + ',43L' + (x - 1) + ',27M' + (x + 1) + ',43L' + (x + 6) + ',27" ' + W + '/>').join(''); break;
      case 'hyd': g = base() + [30, 60, 90].map(x => '<path d="M' + x + ',27V43M' + (x - 5) + ',27H' + (x + 5) + '" ' + W + '/>').join(''); break;
      case 'elec': g = base(W, ' stroke-dasharray="10 7"'); break;
      case 'future': g = base(W, ' stroke-dasharray="3 4"'); break;
      case 'cap': g = base() + [30, 60, 90].map(x => '<path d="M' + (x - 5) + ',30L' + (x + 5) + ',40M' + (x - 5) + ',40L' + (x + 5) + ',30" ' + W + '/>').join(''); break;
      case 'data': g = base() + [30, 60, 90].map(x => '<circle cx="' + x + '" cy="35" r="4" class="sth"/>').join(''); break;
      case 'mech': g = base() + [30, 60, 90].map(x => '<circle cx="' + x + '" cy="35" r="3.5" class="sdot"/>').join(''); break;
      case 'wave': g = '<path d="M6,35' + [0, 1, 2, 3].map(i => 'q' + 7 + ',-12 14,0 t14,0').join('') + '" ' + W + ' fill="none"/>'; break;
      case 'jacket': g = '<line x1="6" y1="35" x2="114" y2="35" ' + W + '/><path d="M20,28H100L106,35L100,42H20L14,35Z" ' + TH + '/>'; break;
    }
    return S('0 0 120 70', g);
  }
  // ---------- equipment ----------
  const eq = {
    pump: S('0 0 90 70', '<circle cx="45" cy="38" r="18" ' + TH + '/><path d="M45,20H72" ' + W + '/><path d="M33,52L27,64H63L57,52" ' + TH + '/>'),
    cvalve: S('0 0 90 70', '<path d="M25,48L65,64V48L25,64Z" ' + TH + '/><line x1="45" y1="56" x2="45" y2="28" ' + W + '/><path d="M31,28A14,14 0 0 1 59,28Z" ' + TH + '/>'),
    mvalve: S('0 0 90 70', '<path d="M25,27L65,43V27L25,43Z" ' + TH + '/><line x1="6" y1="35" x2="25" y2="35" ' + W + '/><line x1="65" y1="35" x2="84" y2="35" ' + W + '/>'),
    svalve: S('0 0 90 70', '<path d="M25,48L65,64V48L25,64Z" ' + TH + '/><line x1="45" y1="56" x2="45" y2="34" ' + W + '/><rect x="35" y="14" width="20" height="20" ' + TH + '/>' + t(45, 29, 'S', 'stn')),
    v3: S('0 0 90 70', '<path d="M22,26L45,35L22,44Z" ' + TH + '/><path d="M68,26L45,35L68,44Z" ' + TH + '/><path d="M36,58L45,35L54,58Z" ' + TH + '/>'),
    check: S('0 0 90 70', '<path d="M25,25L65,45V25L25,45Z" ' + TH + '/><line x1="6" y1="35" x2="25" y2="35" ' + W + '/><line x1="65" y1="35" x2="84" y2="35" ' + W + '/><path d="M40,18L58,18" ' + W + ' marker-end=""/><path d="M52,13L58,18L52,23" ' + W + ' fill="none"/>'),
    tank: S('0 0 90 70', '<rect x="25" y="6" width="40" height="58" rx="4" ' + TH + '/>'),
    vessel: S('0 0 90 70', '<path d="M28,18A17,10 0 0 1 62,18V52A17,10 0 0 1 28,52Z" ' + TH + '/>'),
    hx: S('0 0 90 70', '<rect x="28" y="6" width="34" height="58" ' + TH + '/><line x1="28" y1="64" x2="62" y2="6" ' + W + '/><line x1="28" y1="6" x2="62" y2="64" ' + W + ' stroke-dasharray="4 3"/>'),
    agit: S('0 0 90 70', '<circle cx="45" cy="13" r="9" ' + TH + '/>' + t(45, 17, 'M', 'stn') + '<line x1="45" y1="22" x2="45" y2="58" ' + W + '/><path d="M33,52L57,62M33,62L57,52" ' + W + '/>'),
    orifice: S('0 0 90 70', '<line x1="6" y1="35" x2="84" y2="35" ' + W + '/><line x1="41" y1="18" x2="41" y2="52" ' + W + '/><line x1="49" y1="18" x2="49" y2="52" ' + W + '/>'),
    motor: S('0 0 90 70', '<circle cx="45" cy="35" r="22" ' + TH + '/>' + t(45, 33, 'M', 'stb') + t(45, 48, '3~', 'stn'))
  };
  // ---------- electrical ----------
  const el = {
    pbno: S('0 0 90 70', '<line x1="6" y1="45" x2="30" y2="45" ' + W + '/><line x1="60" y1="45" x2="84" y2="45" ' + W + '/><circle cx="30" cy="45" r="3" class="sdot"/><circle cx="60" cy="45" r="3" class="sdot"/><line x1="26" y1="33" x2="64" y2="33" ' + W + '/><line x1="45" y1="33" x2="45" y2="14" ' + W + '/><line x1="36" y1="14" x2="54" y2="14" ' + W + '/>'),
    pbnc: S('0 0 90 70', '<line x1="6" y1="40" x2="30" y2="40" ' + W + '/><line x1="60" y1="40" x2="84" y2="40" ' + W + '/><circle cx="30" cy="40" r="3" class="sdot"/><circle cx="60" cy="40" r="3" class="sdot"/><line x1="26" y1="46" x2="64" y2="46" ' + W + '/><line x1="45" y1="46" x2="45" y2="14" ' + W + '/><line x1="36" y1="14" x2="54" y2="14" ' + W + '/>'),
    coil: S('0 0 90 70', '<line x1="6" y1="35" x2="30" y2="35" ' + W + '/><line x1="60" y1="35" x2="84" y2="35" ' + W + '/><circle cx="45" cy="35" r="15" ' + TH + '/>' + t(45, 40, 'CR', 'stn')),
    lamp: S('0 0 90 70', '<line x1="6" y1="35" x2="30" y2="35" ' + W + '/><line x1="60" y1="35" x2="84" y2="35" ' + W + '/><circle cx="45" cy="35" r="15" ' + TH + '/><path d="M35,25L55,45M55,25L35,45" ' + W + '/>'),
    mcb: S('0 0 90 70', [30, 45, 60].map(x => '<line x1="' + x + '" y1="4" x2="' + x + '" y2="24" ' + W + '/><path d="M' + x + ',24L' + (x + 8) + ',42" ' + W + '/><line x1="' + x + '" y1="44" x2="' + x + '" y2="66" ' + W + '/>').join('') + '<line x1="28" y1="33" x2="66" y2="33" ' + W + ' stroke-dasharray="3 3"/>'),
    contactor: S('0 0 90 70', [30, 45, 60].map(x => '<line x1="' + x + '" y1="4" x2="' + x + '" y2="26" ' + W + '/><circle cx="' + x + '" cy="28" r="2.5" class="sdot"/><path d="M' + x + ',44L' + (x - 7) + ',30" ' + W + '/><line x1="' + x + '" y1="44" x2="' + x + '" y2="66" ' + W + '/>').join('') + '<rect x="70" y="26" width="16" height="16" ' + TH + '/>' + t(78, 38, 'K', 'stn')),
    ol: S('0 0 90 70', '<rect x="20" y="20" width="50" height="30" ' + TH + '/>' + [32, 45, 58].map(x => '<line x1="' + x + '" y1="4" x2="' + x + '" y2="24" ' + W + '/><path d="M' + x + ',24h5v12h-5v10" ' + W + ' fill="none"/><line x1="' + x + '" y1="46" x2="' + x + '" y2="66" ' + W + '/>').join('')),
    fuse: S('0 0 90 70', '<line x1="6" y1="35" x2="84" y2="35" ' + W + '/><rect x="28" y="27" width="34" height="16" ' + TH + '/>'),
    earth: S('0 0 90 70', '<line x1="45" y1="6" x2="45" y2="34" ' + W + '/><line x1="27" y1="34" x2="63" y2="34" ' + W + '/><line x1="33" y1="42" x2="57" y2="42" ' + W + '/><line x1="39" y1="50" x2="51" y2="50" ' + W + '/>'),
    vfd: S('0 0 90 70', '<rect x="22" y="12" width="46" height="46" rx="4" ' + TH + '/>' + t(45, 33, 'VFD', 'stb') + '<path d="M30,46q4,-8 8,0t8,0t8,0" ' + W + ' fill="none"/>'),
    no: S('0 0 90 70', '<line x1="6" y1="35" x2="35" y2="35" ' + W + '/><line x1="35" y1="20" x2="35" y2="50" ' + W + '/><line x1="55" y1="20" x2="55" y2="50" ' + W + '/><line x1="55" y1="35" x2="84" y2="35" ' + W + '/>'),
    nc: S('0 0 90 70', '<line x1="6" y1="35" x2="35" y2="35" ' + W + '/><line x1="35" y1="20" x2="35" y2="50" ' + W + '/><line x1="55" y1="20" x2="55" y2="50" ' + W + '/><line x1="55" y1="35" x2="84" y2="35" ' + W + '/><line x1="30" y1="52" x2="60" y2="18" ' + W + '/>')
  };

  // ---------- control symbology (lecture: Instrumentation and Controls Symbology) ----------
  const io = lab => S('0 0 90 70', '<line x1="4" y1="35" x2="22" y2="35" ' + W + '/><path d="M22,23H58L72,35L58,47H22Z" ' + TH + '/>' + t(45, 40, lab, 'stb'));
  const ip = S('0 0 90 70', '<circle cx="45" cy="35" r="24" ' + TH + '/><line x1="28" y1="52" x2="62" y2="18" ' + TH + '/>' + t(36, 32, 'I', 'stb') + t(55, 50, 'P', 'stb'));
  const pipe = (x1, x2) => '<line x1="4" y1="42" x2="' + x1 + '" y2="42" ' + W + '/><line x1="' + x2 + '" y1="42" x2="86" y2="42" ' + W + '/>';
  const bow = '<path d="M27,32L45,42L27,52Z" ' + TH + '/><path d="M63,32L45,42L63,52Z" ' + TH + '/>';
  const ACT = {
    none: '',
    manual: '<line x1="45" y1="42" x2="45" y2="18" ' + W + '/><line x1="34" y1="18" x2="56" y2="18" ' + W + '/>',
    pneu: '<line x1="45" y1="42" x2="45" y2="22" ' + W + '/><path d="M32,22A13,13 0 0 1 58,22Z" ' + TH + '/>',
    motor: '<line x1="45" y1="42" x2="45" y2="24" ' + W + '/><rect x="35" y="6" width="20" height="18" ' + TH + '/>' + t(45, 20, 'M', 'stn'),
    hyd: '<line x1="45" y1="42" x2="45" y2="24" ' + W + '/><rect x="35" y="6" width="20" height="18" ' + TH + '/>' + t(45, 20, 'H', 'stn'),
    sol: '<line x1="45" y1="42" x2="45" y2="24" ' + W + '/><rect x="35" y="6" width="20" height="18" ' + TH + '/>' + t(45, 20, 'S', 'stn')
  };
  const INNER = {
    gate: '', globe: '<circle cx="45" cy="42" r="4.5" class="sdot"/>', ball: '<circle cx="45" cy="42" r="5" ' + TH + ' style="fill:var(--bg,#0b0a09)"/>',
    plug: '<path d="M45,36L51,42L45,48L39,42Z" ' + TH + ' style="fill:var(--bg,#0b0a09)"/>', butterfly: '<line x1="37" y1="52" x2="53" y2="32" ' + W + '/>',
    needle: '<line x1="45" y1="30" x2="45" y2="54" ' + W + '/>', diaphragm: '<path d="M33,33Q45,24 57,33" ' + TH + ' fill="none"/>'
  };
  const valve = (inner, act, extra) => S('0 0 90 70', pipe(27, 63) + bow + (INNER[inner] || '') + ACT[act || 'none'] + (extra || ''));
  const vv = {
    check: S('0 0 90 70', '<line x1="4" y1="42" x2="34" y2="42" ' + W + '/><line x1="56" y1="42" x2="86" y2="42" ' + W + '/><line x1="34" y1="26" x2="56" y2="50" ' + W + '/><circle cx="34" cy="26" r="3" class="sdot"/><path d="M47,50L56,50L56,41" ' + W + ' fill="none"/>'),
    angle: S('0 0 90 70', '<path d="M63,32L45,42L63,52Z" ' + TH + '/><path d="M35,60L55,60L45,42Z" ' + TH + '/><line x1="63" y1="42" x2="86" y2="42" ' + W + '/><line x1="45" y1="60" x2="45" y2="69" ' + W + '/>'),
    relief: S('0 0 90 70', '<path d="M63,40L45,50L63,60Z" ' + TH + '/><path d="M35,68L55,68L45,50Z" ' + TH + '/><line x1="63" y1="50" x2="86" y2="50" ' + W + '/><line x1="45" y1="50" x2="45" y2="38" ' + W + '/><path d="M45,38L37,34L53,28L37,22L53,16L45,12" ' + W + ' fill="none"/>'),
    four: S('0 0 90 70', '<path d="M27,26L45,35L27,44Z" ' + TH + '/><path d="M63,26L45,35L63,44Z" ' + TH + '/><path d="M36,17L54,17L45,35Z" ' + TH + '/><path d="M36,53L54,53L45,35Z" ' + TH + '/><line x1="4" y1="35" x2="27" y2="35" ' + W + '/><line x1="63" y1="35" x2="86" y2="35" ' + W + '/>'),
    pinch: S('0 0 90 70', pipe(27, 63) + bow + '<path d="M30,30Q45,38 60,30M30,54Q45,46 60,54" ' + W + ' fill="none"/>'),
    gauge: S('0 0 90 70', '<line x1="4" y1="58" x2="86" y2="58" ' + W + '/><line x1="45" y1="58" x2="45" y2="34" ' + W + '/><circle cx="45" cy="22" r="12" ' + TH + '/><line x1="45" y1="22" x2="52" y2="15" ' + W + '/>'),
    rotameter: S('0 0 90 70', '<line x1="45" y1="4" x2="45" y2="20" ' + W + '/><line x1="45" y1="50" x2="45" y2="66" ' + W + '/><path d="M45,20L56,35L45,50L34,35Z" ' + TH + '/>' + t(45, 39, 'FI', 'stn')),
    fc: valve('gate', 'pneu', '<path d="M68,14V34M64,29L68,34L72,29" ' + W + ' fill="none"/>' + t(76, 64, 'FC', 'stn')),
    fo: valve('gate', 'pneu', '<path d="M68,34V14M64,19L68,14L72,19" ' + W + ' fill="none"/>' + t(76, 64, 'FO', 'stn'))
  };
  const matrix = (shape, line) => isa(shape, line, '', '');
  const CATS = [
    { id: 'lad', name: 'Ladder instructions', items: [
      ['XIC', 'Examine If Closed (normally-open contact)', lad('XIC'), 'True (passes power) when its bit is 1. Reads like "if the button is pressed / if the sensor is on".', 'Exam: use XIC for start buttons, sensors, timer .DN bits and step bits.', 'XIC(A)OTE(Y)'],
      ['XIO', 'Examine If Open (normally-closed contact)', lad('XIO'), 'True when its bit is 0. It is the NOT of ladder logic.', 'Exam: XIO(Stop) for an HMI stop button; XIO(HLS) for "tank not full"; XIO(Timer.DN) for "not finished yet".', 'XIO(A)OTE(Y)'],
      ['OTE', 'Output Energize (coil)', lad('OTE'), 'Writes 1 to its bit while the rung is true and 0 when it is false. Use each OTE address only once in a program.', 'Exam: pumps, valves, lamps, and step bits that do not need to remember.', 'XIC(A)OTE(Y)'],
      ['OTL', 'Output Latch', lad('OTL'), 'Sets its bit to 1 and leaves it there, even after the rung goes false.', 'Exam: latch a step of a sequence or a fault; always pair with an OTU somewhere.', 'XIC(A)OTL(Y)|XIC(B)OTU(Y)'],
      ['OTU', 'Output Unlatch', lad('OTU'), 'Clears a latched bit to 0 when its rung is true.', 'Exam: end a step, clear a fault on Reset, or stop everything on the Stop button.', 'XIC(A)OTL(Y)|XIC(B)OTU(Y)'],
      ['ONS', 'One Shot', lad('ONS'), 'Passes power for one scan only, on the rising edge of its rung. Needs its own storage bit.', 'Exam: make a held push button count once, or trigger a MOV/ADD only once.', 'XIC(A)ONS(S1)CTU(C1,99)'],
      ['TON', 'Timer On-Delay', lad('TON', [null, 5]), 'While the rung is true the accumulator counts up; .DN turns on at the preset. Rung false → ACC and .DN reset.', 'Exam: "mix for 10 minutes", "circulate for 5 minutes", "cook for 30 minutes". Bits: .EN enabled, .TT timing, .DN done.', 'XIC(A)TON(T1,3)|XIC(T1.DN)OTE(Y)'],
      ['TOF', 'Timer Off-Delay', lad('TOF', [null, 5]), '.DN is on while the rung is true, and stays on for the preset time after the rung goes false.', 'Use for run-on: e.g. keep a cooling fan on for 60 s after a motor stops.', 'XIC(A)TOF(T1,3)|XIC(T1.DN)OTE(Y)'],
      ['RTO', 'Retentive Timer On', lad('RTO', [null, 5]), 'Like TON, but keeps its accumulated time when the rung goes false. Only a RES clears it.', 'Use for total running time, e.g. "pasteurise for a total of 30 min even if heating pauses".', 'XIC(A)RTO(T1,5)|XIC(B)RES(T1)|XIC(T1.DN)OTE(Y)'],
      ['CTU', 'Count Up', lad('CTU', [null, 3]), 'Adds 1 on each false→true transition of its rung. .DN turns on when ACC ≥ preset.', 'Exam: count flowmeter pulses (1 pulse per 100 L), count batches completed, count bottles.', 'XIC(A)CTU(C1,3)|XIC(B)RES(C1)|XIC(C1.DN)OTE(Y)'],
      ['RES', 'Reset', lad('RES'), 'Clears a timer or counter: ACC = 0 and .DN off.', 'Exam: "batch counter only reset when PB3 is pressed" → XIC(PB3) RES(C_Batch).', 'XIC(A)CTU(C1,3)|XIC(B)RES(C1)|XIC(C1.DN)OTE(Y)'],
      ['GRT', 'Greater Than (A > B)', lad('GRT', [null, 50]), 'A condition: true when Source A is bigger than Source B. Used on analogue values.', 'Exam: GRT(PT04,3) for "vent above 3 bar"; for "not less than 10 °C" use GEQ(TT01,10). Also LES, LEQ, EQU, NEQ.', 'GRT(V,50)OTE(Y)'],
      ['LES', 'Less Than (A < B)', lad('LES', [null, 50]), 'True when Source A is smaller than Source B.', 'Exam: LES(TT01,10) → product cold enough → send to storage.', 'LES(V,50)OTE(Y)'],
      ['EQU', 'Equal (A = B)', lad('EQU', [null, 50]), 'True when the two values are exactly equal. Careful with analogue values: they are rarely exactly equal; prefer GEQ/LEQ.', '', 'EQU(V,50)OTE(Y)'],
      ['MOV', 'Move', S('0 0 90 70', '<line x1="0" y1="35" x2="12" y2="35" ' + W + '/><line x1="78" y1="35" x2="90" y2="35" ' + W + '/><rect x="12" y="18" width="66" height="34" rx="3" class="lbox"/>' + t(45, 33, 'MOV', 'lop') + t(45, 46, 'A → B', 'lv')), 'When the rung is true, copies Source into Dest.', 'Exam: move the HMI volume entry into a counter preset: MOV(HMI_Vol_Pulses, C_Water.PRE).', 'XIC(A)MOV(V,Dest)'],
      ['ADD', 'Add', S('0 0 90 70', '<line x1="0" y1="35" x2="12" y2="35" ' + W + '/><line x1="78" y1="35" x2="90" y2="35" ' + W + '/><rect x="12" y="18" width="66" height="34" rx="3" class="lbox"/>' + t(45, 33, 'ADD', 'lop') + t(45, 46, 'A+B → D', 'lv')), 'Dest = Source A + Source B while the rung is true (every scan, so use a one-shot to add once).', 'Also SUB, MUL, DIV. DIV(HMI_Volume,100,Pulses) converts litres into flowmeter pulses.', 'XIC(A)ADD(V,10,Dest)'],
      ['Branch', 'Parallel branch (OR)', S('0 0 90 70', '<line x1="0" y1="22" x2="90" y2="22" ' + W + '/><path d="M8,22V52H82V22" ' + W + ' fill="none"/><line x1="38" y1="12" x2="38" y2="32" ' + W + '/><line x1="52" y1="12" x2="52" y2="32" ' + W + '/><line x1="38" y1="42" x2="38" y2="62" ' + W + '/><line x1="52" y1="42" x2="52" y2="62" ' + W + '/>'), 'Instructions on parallel paths are ORed: power reaches the right side if ANY path is true. Series instructions are ANDed.', 'Exam: seal-in (Start OR Motor), "either low level switch or manual fill".', '[XIC(A),XIC(B)]OTE(Y)']
    ] },
    { id: 'isa', name: 'P&ID instrument bubbles', items: [
      ['Field', 'Instrument in the field (locally mounted)', isa('circle', 'none', 'PT', '101'), 'Plain circle: a physical device out in the plant, e.g. a pressure transmitter on a pipe.', 'Most common symbol on any P&ID (5 stars in the lecture table).'],
      ['Main panel', 'Instrument on the main control panel / control room', isa('circle', 'single', 'PI', '101'), 'A single horizontal line through the circle: mounted on the main panel, accessible to the operator.', ''],
      ['Sub-panel', 'Instrument on an auxiliary / local sub-panel', isa('circle', 'double', 'FI', '101'), 'A double line: on a secondary or local panel (remote location).', ''],
      ['Hidden', 'Behind the panel / inaccessible', isa('circle', 'dashed', 'TY', '101'), 'A dashed line: mounted behind a panel or otherwise inaccessible to the operator.', ''],
      ['HMI graphic', 'Graphic on a computer screen (main control room)', isa('hmi', 'single', 'LI', '101'), 'Circle inside a square = shared display / HMI graphic. The single line means it is on the main operator screen.', 'Mid-semester question: "graphics on a screen in a subpanel" = circle in a square with a DOUBLE line.'],
      ['HMI subpanel', 'Graphic on a screen at a sub-panel', isa('hmi', 'double', 'HS', '101'), 'Circle-in-square with a double line: a graphic on a local/sub-panel screen.', 'This is the exact answer to the mid-semester "Draw the control symbol for graphics on a screen that is in a subpanel".'],
      ['Computer', 'Computer function', isa('comp', 'single', 'TY', '123'), 'Hexagon: a calculation done by a computer (seldom used).', ''],
      ['PLC', 'PLC / DCS function', isa('plc', 'single', 'YIC', '123'), 'Diamond inside a square: logic done in a PLC or DCS.', '']
    ] },
    { id: 'lines', name: 'P&ID line symbols', items: [
      ['Major process', 'Major / main process line', ln('major'), 'Thick solid line: the main product pipe.', ''],
      ['Minor process', 'Minor process / instrument piping', ln('minor'), 'Thin solid line: utility and instrument piping, and connections to instruments.', ''],
      ['Pneumatic', 'Pneumatic signal (instrument air)', ln('pneu'), 'Line with double slashes //: an air signal, e.g. 3–15 psi from an I/P converter to a control valve.', ''],
      ['Electrical', 'Electrical signal (4–20 mA)', ln('elec'), 'Dashed line: an electrical signal such as a 4–20 mA loop from a transmitter to a controller.', ''],
      ['Hydraulic', 'Hydraulic signal', ln('hyd'), 'Line with "L" marks (in the lecture) / short ticks: a hydraulic (oil pressure) signal.', 'Mid-semester: "Draw the line symbol for a software line, hydraulic line and optical line."'],
      ['Data link', 'Software or data link', ln('data'), 'Line with small circles: a software/data link, e.g. a fieldbus or network connection between a PLC and an HMI.', ''],
      ['Wave', 'Electromagnetic, sonic, optical, nuclear', ln('wave'), 'A wavy (sine) line: signals carried by waves, including optical (fibre/light) and wireless radio.', 'This is the "optical line" answer.'],
      ['Capillary', 'Capillary tubing', ln('cap'), 'Line with X marks: a filled capillary tube, e.g. from a temperature bulb.', ''],
      ['Mechanical', 'Mechanical link', ln('mech'), 'Line with solid dots: a mechanical connection.', ''],
      ['Future', 'Future equipment', ln('future'), 'Short dashes: equipment planned but not installed yet.', ''],
      ['Jacketed', 'Jacketed / double containment pipe', ln('jacket'), 'A pipe drawn inside an outer jacket: double containment or a heating jacket.', '']
    ] },
    { id: 'equip', name: 'P&ID equipment', items: [
      ['Pump', 'Centrifugal pump', eq.pump, 'Circle with a tangential discharge and a base. Tag it P01, P02 and so on.', ''],
      ['Control valve', 'Control valve with diaphragm actuator', eq.cvalve, 'Bow-tie valve body with a dome (diaphragm) actuator: an air-operated valve that the PLC can position.', 'Exam papers state "all control valves are pneumatic": draw them this way.'],
      ['Manual valve', 'Hand (gate) valve', eq.mvalve, 'Bow-tie with no actuator: opened by hand.', ''],
      ['Solenoid valve', 'Solenoid (on/off) valve', eq.svalve, 'Bow-tie with an S box: electrically operated on/off valve.', ''],
      ['3-way valve', 'Three-way (diverting) valve', eq.v3, 'Three triangles meeting at a point: sends flow one of two ways, e.g. forward or divert in the 2019 milk question.', ''],
      ['Check valve', 'Check (non-return) valve', eq.check, 'Lets flow pass one way only.', ''],
      ['Tank', 'Atmospheric tank', eq.tank, 'Rectangle (open or closed top). Label it with its tag, e.g. BT01.', ''],
      ['Vessel', 'Pressure vessel / reactor', eq.vessel, 'Rounded ends: a closed vessel that can hold pressure, e.g. the aseptic tank at 3 bar.', ''],
      ['Heat exchanger', 'Plate heat exchanger', eq.hx, 'The symbol given in the 2023–2025 finals: a box with a diagonal; product and ice water flow through on opposite sides.', ''],
      ['Agitator', 'Agitator / mixer with motor', eq.agit, 'Motor on top of a shaft with an impeller inside the tank.', ''],
      ['Orifice plate', 'Orifice plate (flow element)', eq.orifice, 'Two short parallel lines across a pipe: the primary element of a differential-pressure flowmeter (FE).', ''],
      ['Motor', 'Three-phase motor', eq.motor, 'Circle with M and 3~.', '']
    ] },
    { id: 'elec', name: 'Electrical & relay', items: [
      ['NO push button', 'Normally-open push button', el.pbno, 'Open at rest; closes while pressed. Start buttons.', ''],
      ['NC push button', 'Normally-closed push button', el.pbnc, 'Closed at rest; opens while pressed. Hard-wired stop buttons are NC so that a broken wire stops the machine (fail-safe).', 'If a physical NC stop button is wired to a PLC input, the input is 1 when NOT pressed, so the ladder uses XIC(Stop). An HMI stop button is 1 only when pressed → XIO(Stop).'],
      ['Relay coil', 'Relay / control relay coil', el.coil, 'Energising the coil moves all of that relay\'s contacts.', 'Relay logic: the lecture\'s rotary switch energises R1, whose contact lights Lamp 1.'],
      ['NO contact', 'Normally-open relay contact', el.no, 'Closes when its coil is energised. In a PLC this becomes XIC.', ''],
      ['NC contact', 'Normally-closed relay contact', el.nc, 'Opens when its coil is energised. In a PLC this becomes XIO.', ''],
      ['Lamp', 'Pilot lamp / indicator', el.lamp, 'Circle with a cross.', ''],
      ['MCB', 'Three-pole circuit breaker', el.mcb, 'Protects the motor cables against short circuits and lets you isolate the circuit.', 'First item in every 3-phase motor diagram.'],
      ['Contactor', 'Three-pole contactor with coil K', el.contactor, 'A heavy-duty relay: the PLC output energises coil K, which closes the three main contacts and starts the motor.', ''],
      ['Overload', 'Thermal overload relay', el.ol, 'Trips if the motor draws too much current for too long. Set to about 1.25 × the full-load current.', 'Exam: "calculate the amperage overload" → FLA = P / (√3·V·pf), OL = 1.25 × FLA.'],
      ['Fuse', 'Fuse', el.fuse, 'One-time short-circuit protection.', ''],
      ['VFD', 'Variable frequency drive', el.vfd, 'Converts fixed 50/60 Hz supply into variable frequency and voltage to control motor speed (e.g. P2 at 6600 L/h in 2019).', ''],
      ['Earth', 'Earth / ground (PE)', el.earth, 'Protective earth. Motor frames and cable shields connect here (shields at ONE end only).', '']
    ] },
    { id: 'ctrl', name: 'Control symbology', items: [
      ['Tag anatomy', 'Reading a tag: FIC 55', isa('circle', 'single', 'FIC', '55'), 'Upper line = function letters (ISA S5.1): F = variable measured (flow), I = what it does (indicate), C = instrument type (controller). Lower line = loop number 55. The single line says it is board-mounted on the main panel.', 'Exam: "What does LIT 021 mean?" → Level Indicating Transmitter, loop 021. Name each letter in order, then the loop number.'],
      ['PDIT 1703', 'Pressure Differential Indicating Transmitter', isa('circle', 'none', 'PDIT', '1703'), 'Four letters: the 2nd letter (D) modifies the 1st (P), so it measures a pressure DIFFERENCE, e.g. across a strainer, shows it, and transmits it. Rule of thumb: with 4 letters the 2nd is a modifier; with 3 it usually is not.', 'The lecture\'s worked example; the mid-semester asked "PIDT 021".'],
      ['PI', 'Pressure Indicator (indicates only)', isa('circle', 'none', 'PI', '1234'), 'Shows the value locally, e.g. a pressure gauge. No signal is sent anywhere.', ''],
      ['PT', 'Pressure Transmitter (transmits only)', isa('circle', 'none', 'PT', '1234'), 'Sends the measurement (4–20 mA or fieldbus) to the control system but has no local display.', ''],
      ['PIT', 'Pressure Indicating Transmitter', isa('circle', 'none', 'PIT', '1234'), 'Indicates locally AND transmits. Same pattern: AIT (analyser), LIT (level), TIT (temperature).', ''],
      ['TE', 'Temperature Element (primary sensor)', isa('circle', 'none', 'TE', '1234'), 'The sensing element itself, e.g. an RTD or thermocouple. FE = flow element (orifice plate).', ''],
      ['TC', 'Temperature Controller', isa('circle', 'single', 'TC', '65'), 'Compares the temperature with a set point and drives an output. TIC = temperature indicating controller; PIC = pressure indicating controller.', ''],
      ['PRC', 'Pressure Recording Controller', isa('circle', 'single', 'PRC', '40'), 'R = record (logs the value over time); C = controller. TR, FR, LR are recorders.', ''],
      ['LA', 'Level Alarm', isa('circle', 'single', 'LA', '25'), 'A = alarm. LAH / LAL would be level alarm high / low.', ''],
      ['LG', 'Level Gauge (sight glass)', isa('circle', 'none', 'LG', '1234'), 'G = glass / gauge: a direct-reading level glass on the tank.', ''],
      ['XV', 'Actuated (on/off) valve', isa('circle', 'none', 'XV', '1234'), 'An automatically actuated valve. SV = solenoid valve.', ''],
      ['HS', 'Hand Switch', isa('circle', 'none', 'HS', '1234'), 'H = hand (manually operated), S = switch: e.g. a local start/stop station for a pump.', ''],
      ['SC', 'Speed Controller', isa('circle', 'none', 'SC', '1234'), 'S = speed: e.g. the speed loop of a VFD.', ''],
      ['ZSC / ZSO', 'Limit (position) switch closed / open', isa('circle', 'none', 'ZSC', '1234'), 'Z = position. ZSC proves a valve is fully closed, ZSO that it is fully open: the "feedback" the PLC reads.', ''],
      ['VS / PS', 'Vibration switch / pressure switch', isa('circle', 'none', 'VS', '1234'), 'S after the variable = switch: a contact that changes state at a set value (e.g. high vibration trips a pump).', ''],
      ['I/P', 'Current-to-pressure transducer', ip, 'Converts a 4–20 mA controller output into a 3–15 psi air signal for a pneumatic control valve. Tagged ?Y, e.g. FY, TY.', 'In the flow-loop and jacketed-reactor P&IDs: FC → FY (I/P) → FV.'],
      ['Screen, field', 'Graphic on a field screen', matrix('hmi', 'none'), 'Circle in a square with no line: a graphic on a screen out in the field (1 star: rarely used).', 'The full what/where table: 4 locations × (instrument, screen graphic).'],
      ['Screen, hidden', 'Hidden / password-protected graphic', matrix('hmi', 'dashed'), 'Circle in a square with a dashed line: part of the control system that is hidden or password protected (settings nobody should need to touch).', ''],
      ['DI', 'Digital input to the PLC', io('DI'), 'I/O symbols are always drawn from the PLC\'s point of view. DI: a switch or contact signal coming INTO an input card (e.g. a level switch).', ''],
      ['DO', 'Digital output from the PLC', io('DO'), 'An on/off signal going OUT to a field device: pump starter, solenoid valve, lamp.', ''],
      ['AI', 'Analogue input to the PLC', io('AI'), 'A 4–20 mA signal coming IN from a transmitter (e.g. TT01).', ''],
      ['AO', 'Analogue output from the PLC', io('AO'), 'A 4–20 mA signal going OUT, e.g. to an I/P converter or a VFD speed reference.', ''],
      ['MB', 'Modbus communications', io('MB'), 'A digital network link (Modbus) instead of hard-wired I/O.', ''],
      ['KT', 'K-type thermocouple input', io('KT'), 'A thermocouple wired to a special thermocouple input card.', '']
    ] },
    { id: 'valves', name: 'Valve & actuator symbols', items: [
      ['Gate', 'Gate valve', valve('gate'), 'Plain bow-tie: an isolating valve, fully open or fully closed.', 'Valve symbols vary most between companies: always check the lead sheet.'],
      ['Globe', 'Globe valve', valve('globe'), 'Bow-tie with a solid dot: good for throttling (regulating) flow, so most control valves are globe bodies.', ''],
      ['Ball', 'Ball valve', valve('ball'), 'Bow-tie with an open circle: quarter-turn on/off valve.', ''],
      ['Plug', 'Plug valve', valve('plug'), 'Bow-tie with a small diamond/plug inside: quarter-turn valve with a tapered plug.', ''],
      ['Butterfly', 'Butterfly valve', valve('butterfly'), 'Bow-tie with a slash (the disc): compact quarter-turn valve for large pipes.', ''],
      ['Needle', 'Needle valve', valve('needle'), 'Fine-adjustment valve for small flows, e.g. instrument lines.', ''],
      ['Diaphragm', 'Diaphragm valve', valve('diaphragm'), 'A flexible diaphragm closes on a weir: good for slurries and hygienic (food) service.', ''],
      ['Check', 'Check (non-return) valve', vv.check, 'Lets flow pass in one direction only; stops backflow (e.g. on pump discharges).', ''],
      ['Angle', 'Angle valve', vv.angle, 'Inlet and outlet at 90°.', ''],
      ['Relief', 'Relief / safety valve', vv.relief, 'Spring-loaded angle valve that opens automatically above a set pressure. Relief = liquids; safety (PSV) = gases.', 'The 2019 aseptic tank\'s pressure relief.'],
      ['Three-way', 'Three-way valve', eq.v3, 'Sends flow one of two ways: the divert valve after the heat exchanger in every juice/milk question.', ''],
      ['Four-way', 'Four-way valve', vv.four, 'Four ports, used to reverse flow (e.g. hydraulic cylinders).', ''],
      ['Pinch', 'Pinch valve', vv.pinch, 'A flexible sleeve squeezed shut: used for abrasive slurries.', ''],
      ['Manual act.', 'Manually operated (handwheel)', valve('gate', 'manual'), 'The T on the stem is a handwheel: an operator opens it by hand.', ''],
      ['Pneumatic act.', 'Pneumatic (diaphragm) actuator', valve('globe', 'pneu'), 'The dome is a diaphragm actuator driven by instrument air (3–15 psi from an I/P). Exam papers: "all control valves are pneumatic".', ''],
      ['Motor act.', 'Motor-operated valve (MOV)', valve('gate', 'motor'), 'Box with M: an electric motor actuator.', ''],
      ['Hydraulic act.', 'Hydraulic actuator', valve('gate', 'hyd'), 'Box with H: an oil-pressure actuator for large valves.', ''],
      ['Solenoid act.', 'Solenoid valve', valve('gate', 'sol'), 'Box with S: an electrically switched on/off valve, driven by a PLC digital output.', ''],
      ['FC', 'Fail Closed (air-to-open)', vv.fc, 'On loss of air or power the valve CLOSES (arrow towards the seat). Use FC wherever stopping the flow is the safe state, e.g. steam to a jacket, water inlets ("valves are normally closed").', 'Instrument abbreviations on the lead sheet: FC fail closed, FO fail open, FL fail last (stays put).'],
      ['FO', 'Fail Open (air-to-close)', vv.fo, 'On loss of air the valve OPENS: e.g. cooling water to a reactor, where losing cooling would be dangerous.', ''],
      ['Gauge', 'Pressure gauge', vv.gauge, 'A local dial gauge on an instrument connection (tag PI).', ''],
      ['Rotameter', 'Rotameter (variable-area flowmeter)', vv.rotameter, 'A float in a tapered glass tube shows flow locally (tag FI).', ''],
      ['Orifice', 'Orifice plate', eq.orifice, 'Primary flow element (FE): the pressure drop across it is measured by a PDT/FT.', '']
    ] }
  ];
  const ALL = [].concat(...CATS.map(c => c.items.map(i => ({ cat: c.id, catName: c.name, key: i[0], name: i[1], svg: i[2], txt: i[3], tip: i[4], demo: i[5] }))));
  // ISA letters (S5.1)
  const FIRST = { A: 'Analysis', B: 'Burner / combustion', C: 'Conductivity (user choice)', D: 'Density (user choice)', E: 'Voltage', F: 'Flow', H: 'Hand (manual)', I: 'Current', J: 'Power', K: 'Time', L: 'Level', M: 'Moisture', P: 'Pressure', Q: 'Quantity', S: 'Speed / frequency', T: 'Temperature', V: 'Vibration', W: 'Weight / force', Y: 'Event / state', Z: 'Position' };
  const MOD = { D: 'Differential', F: 'Ratio', Q: 'Totalise / integrate', K: 'Rate of change' };
  const SUCC = { A: 'Alarm', C: 'Controller', E: 'Element (primary sensor)', G: 'Glass / gauge', I: 'Indicate', R: 'Record', S: 'Switch', T: 'Transmitter', V: 'Valve / damper', Y: 'Relay / compute / convert (e.g. I/P)', H: 'High', L: 'Low' };
  const TARGETS = [
    { d: 'Level Indicating Transmitter, loop 021, mounted in the field', l: 'LIT', n: '021', loc: 'field' },
    { d: 'Pressure Differential Indicating Transmitter, loop 1703, in the field', l: 'PDIT', n: '1703', loc: 'field' },
    { d: 'Temperature Indicating Controller, loop 100, on the main control panel', l: 'TIC', n: '100', loc: 'main' },
    { d: 'Flow Transmitter, loop 01, in the field (flowmeter FT01 from the finals)', l: 'FT', n: '01', loc: 'field' },
    { d: 'Level Switch High (high level switch), loop 01, in the field', l: 'LSH', n: '01', loc: 'field' },
    { d: 'Temperature Transmitter, loop 01, in the field', l: 'TT', n: '01', loc: 'field' },
    { d: 'Flow Indicating Controller, loop 101, shown as a graphic on the operator screen (main control room)', l: 'FIC', n: '101', loc: 'hmi' },
    { d: 'Hand Switch (an HMI start button), loop 01, graphic on a sub-panel screen', l: 'HS', n: '01', loc: 'hmisub' },
    { d: 'Pressure Indicator, loop 134, on a local sub-panel', l: 'PI', n: '134', loc: 'sub' },
    { d: 'Temperature Converter (I/P relay), loop 100, in the field', l: 'TY', n: '100', loc: 'field' },
    { d: 'Analysis Indicating Transmitter (e.g. conductivity), loop 7, in the field', l: 'AIT', n: '7', loc: 'field' },
    { d: 'Speed Controller (VFD speed loop), loop 2, on the main panel', l: 'SC', n: '2', loc: 'main' },
    { d: 'Pressure Recording Controller, loop 40, on the main control panel', l: 'PRC', n: '40', loc: 'main' },
    { d: 'Level Alarm, loop 25, on the main control panel', l: 'LA', n: '25', loc: 'main' },
    { d: 'Temperature Element (the sensor itself), loop 3, in the field', l: 'TE', n: '3', loc: 'field' },
    { d: 'Temperature Indicating Transmitter, loop 4348, mounted behind the panel (inaccessible)', l: 'TIT', n: '4348', loc: 'hidden' },
    { d: 'Pressure Indicating Controller, loop 105, as a graphic on the main operator screen', l: 'PIC', n: '105', loc: 'hmi' }
  ];
  const LOCS = { field: ['circle', 'none', 'Field'], main: ['circle', 'single', 'Main panel'], sub: ['circle', 'double', 'Sub-panel'], hidden: ['circle', 'dashed', 'Behind panel'], hmi: ['hmi', 'single', 'Screen (main)'], hmisub: ['hmi', 'double', 'Screen (sub-panel)'] };

  function build(root) {
    let mode = 'explore', cat = 'lad', cur = null, demo = null, demoTimer = 0, round = null, tagT = null;
    try { mode = localStorage.getItem('elng3040-symmode') || 'explore'; } catch (e) {}
    root.innerHTML = '<div class="sl"><div class="row" style="justify-content:space-between"><div class="seg" id="slMode"><button data-m="explore">Explore</button><button data-m="match">Match game (drag & drop)</button><button data-m="tag">Tag builder (drag letters)</button></div><div class="seg" id="slCat"></div></div><div id="slBody"></div></div>';
    const $ = s => root.querySelector(s);
    function drawTabs() {
      for (const b of root.querySelectorAll('#slMode button')) b.classList.toggle('on', b.dataset.m === mode);
      $('#slCat').innerHTML = mode === 'tag' ? '' : CATS.map(c => '<button data-c="' + c.id + '" class="' + (c.id === cat ? 'on' : '') + '">' + E(c.name) + '</button>').join('');
      $('#slCat').hidden = mode === 'tag';
    }
    $('#slMode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; try { localStorage.setItem('elng3040-symmode', mode); } catch (er) {} stopDemo(); render(); };
    $('#slCat').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; cur = null; round = null; stopDemo(); render(); };
    function render() { drawTabs(); if (mode === 'explore') explore(); else if (mode === 'match') match(); else tagb(); }

    /* ----- explore ----- */
    function explore() {
      const C = CATS.find(c => c.id === cat);
      const items = ALL.filter(i => i.cat === cat);
      if (!cur || cur.cat !== cat) cur = items[0];
      $('#slBody').innerHTML = '<div class="slx"><div class="sgrid">' + items.map(i => '<button class="stile' + (i === cur ? ' on' : '') + '" data-k="' + E(i.key) + '">' + i.svg + '<span>' + E(i.key) + '</span></button>').join('') + '</div><div class="panel sdet" id="slDet"></div></div>';
      for (const b of root.querySelectorAll('.stile')) b.onclick = () => { cur = items.find(i => i.key === b.dataset.k); stopDemo(); explore(); };
      const d = $('#slDet');
      d.innerHTML = '<div class="sbig">' + cur.svg + '</div><h4>' + E(cur.name) + '</h4><p>' + E(cur.txt) + '</p>' + (cur.tip ? '<p class="stip"><b>Exam use:</b> ' + E(cur.tip.replace(/^Exam: */, '')) + '</p>' : '') + (cur.demo ? '<div class="sdemo"><b>Try it live</b><div id="slDemo"></div></div>' : '') + '<div class="row"><button class="btn sm" id="slSay">Listen</button><span class="muted">' + E(C.name) + '</span></div>';
      $('#slSay').onclick = () => { if (typeof speak === 'function') speak(cur.name + '. ' + cur.txt + ' ' + (cur.tip || ''), cur.key); };
      if (cur.demo) startDemo(cur.demo);
    }
    function startDemo(txt) {
      const prog = LAD.program(txt.split('|')); const st = LAD.newState(); LAD.prep(st, prog);
      const usesV = /\bV\b/.test(txt), usesB = /\(B\)/.test(txt);
      st.t.V = 40; demo = { prog, st, pw: {} };
      const box = $('#slDemo');
      box.innerHTML = '<div class="row" style="margin:6px 0"><button class="tsw" data-d="A"><i></i>A</button>' + (usesB ? '<button class="tsw" data-d="B"><i></i>B</button>' : '') + (usesV ? '<label class="ana">V <input type="range" min="0" max="100" value="40" id="slV"><output id="slVo">40</output></label>' : '') + '<span class="oind ic-lamp" id="slY"><i></i>Y</span></div><div id="slRung"></div>';
      for (const b of box.querySelectorAll('[data-d]')) b.onclick = () => { st.t[b.dataset.d] = st.t[b.dataset.d] ? 0 : 1; b.classList.toggle('on', !!st.t[b.dataset.d]); };
      const v = $('#slV'); if (v) v.oninput = () => { st.t.V = +v.value; $('#slVo').textContent = v.value; };
      const tick = () => { demo.pw = LAD.scan(st, prog, 0.1); $('#slRung').innerHTML = LAD.html(prog, { pw: demo.pw, st, width: 520 }); const y = $('#slY'); if (y) { y.classList.toggle('on', !!st.t.Y); if (!/OTE\(Y\)|OTL\(Y\)/.test(txt)) y.innerHTML = '<i></i>' + (/Dest/.test(txt) ? 'Dest = ' + (st.t.Dest || 0) : /C1/.test(txt) && !/Y/.test(txt) ? 'C1 = ' + (st.ct.C1 ? st.ct.C1.ACC : 0) : 'Y'); } };
      tick(); demoTimer = setInterval(tick, 100);
    }
    function stopDemo() { clearInterval(demoTimer); demoTimer = 0; demo = null; }

    /* ----- match game (pointer drag) ----- */
    function newRound() {
      const pool = ALL.filter(i => i.cat === cat).slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const items = pool.slice(0, Math.min(6, pool.length)); const order = items.slice().sort(() => Math.random() - 0.5);
      round = { items, order, placed: {}, checked: false, score: round ? round.score : 0, total: round ? round.total : 0 };
    }
    function match() {
      if (!round || round.cat !== cat) { newRound(); round.cat = cat; }
      const R = round;
      $('#slBody').innerHTML = '<p class="muted">Drag each symbol onto its name (or tap a symbol, then tap a name). Then press Check.</p><div class="mg"><div class="mtiles" data-drop="home">' + R.order.filter(i => !Object.values(R.placed).includes(i.key)).map(i => '<div class="mtile" data-drag="sym" data-k="' + E(i.key) + '">' + i.svg + '</div>').join('') + '</div><div class="mslots">' + R.items.map(i => { const k = Object.keys(R.placed).find(s => s === i.key); const got = R.placed[i.key]; const g = got && ALL.find(x => x.key === got && x.cat === cat); const ok = R.checked ? (got === i.key ? ' ok' : ' bad') : ''; return '<div class="mslot' + ok + '" data-drop="slot" data-k="' + E(i.key) + '"><div class="mdrop">' + (g ? '<div class="mtile" data-drag="sym" data-k="' + E(g.key) + '">' + g.svg + '</div>' : '<span>drop here</span>') + '</div><div class="mname">' + E(i.name) + (R.checked && got !== i.key ? '<small>' + (got ? 'not that one' : 'empty') + '</small>' : '') + '</div></div>'; }).join('') + '</div></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn pri" id="mgCheck">Check</button><button class="btn" id="mgNew">New round</button><span id="mgScore">' + (R.total ? 'Running score: ' + R.score + ' / ' + R.total : '') + '</span></div>';
      $('#mgCheck').onclick = () => { if (R.checked) return; R.checked = true; const s = R.items.filter(i => R.placed[i.key] === i.key).length; R.score += s; R.total += R.items.length; match(); flashMsg(s === R.items.length ? 'Perfect! All ' + s + ' correct.' : s + ' of ' + R.items.length + ' correct. Wrong ones are marked in red; open Explore to revise them.'); };
      $('#mgNew').onclick = () => { newRound(); round.cat = cat; match(); };
    }
    function flashMsg(m) { const el = $('#mgScore'); if (el) el.textContent = m + (round && round.total ? '  ·  Running score: ' + round.score + ' / ' + round.total : ''); }

    /* ----- tag builder ----- */
    function newTag() { const T = TARGETS[Math.floor(Math.random() * TARGETS.length)]; const letters = T.l.split(''); const extra = 'AFLPTICSRVYEHDZ'.split('').filter(c => !letters.includes(c)).sort(() => Math.random() - 0.5).slice(0, 7); tagT = { T, pool: letters.concat(extra).sort(() => Math.random() - 0.5), slots: ['', '', '', ''], loc: '', checked: false }; }
    function tagb() {
      if (!tagT) newTag(); const G = tagT;
      const legend = '<details class="leg"><summary>Letter meanings (ISA S5.1)</summary><div class="legg"><div><b>First letter: what is measured</b>' + Object.entries(FIRST).map(([k, v]) => '<div><code>' + k + '</code> ' + E(v) + '</div>').join('') + '</div><div><b>Second letter may be a modifier</b>' + Object.entries(MOD).map(([k, v]) => '<div><code>' + k + '</code> ' + E(v) + '</div>').join('') + '<b style="display:block;margin-top:8px">Following letters: what it does</b>' + Object.entries(SUCC).map(([k, v]) => '<div><code>' + k + '</code> ' + E(v) + '</div>').join('') + '</div></div></details>';
      const got = G.slots.join('');
      const correctLoc = LOCS[G.T.loc];
      $('#slBody').innerHTML = '<div class="tb"><p class="tbq"><b>Build the P&ID symbol for:</b> ' + E(G.T.d) + '</p><div class="tbrow"><div class="tbletters" data-drop="lhome">' + G.pool.map((c, i) => G.slots.includes(c) && G.slots.indexOf(c) === G.slots.lastIndexOf(c) && G.pool.indexOf(c) === i && false ? '' : '<div class="ltile" data-drag="let" data-c="' + c + '" data-i="' + i + '">' + c + '</div>').join('') + '</div></div>' +
        '<div class="tbrow"><b>Tag letters:</b> ' + G.slots.map((c, i) => '<div class="lslot" data-drop="lslot" data-s="' + i + '">' + (c ? '<div class="ltile" data-drag="slot" data-s="' + i + '">' + c + '</div>' : '') + '</div>').join('') + '<span class="muted">loop number ' + E(G.T.n) + ' goes underneath</span></div>' +
        '<div class="tbrow"><b>Bubble (location):</b><div class="bubs">' + Object.entries(LOCS).map(([k, v]) => '<div class="btile' + (G.loc === k ? ' on' : '') + '" data-drag="loc" data-l="' + k + '">' + isa(v[0], v[1], '', '') + '<span>' + v[2] + '</span></div>').join('') + '</div><div class="lslot big" data-drop="lslot2">' + (G.loc ? isa(LOCS[G.loc][0], LOCS[G.loc][1], got, G.T.n) : '<span class="muted">drop a bubble here</span>') + '</div></div>' +
        '<div class="row"><button class="btn pri" id="tbCheck">Check</button><button class="btn" id="tbNew">Next tag</button><button class="btn sm" id="tbClear">Clear</button></div><div id="tbRes"></div>' + legend + '</div>';
      $('#tbNew').onclick = () => { newTag(); tagb(); };
      $('#tbClear').onclick = () => { G.slots = ['', '', '', '']; G.loc = ''; G.checked = false; tagb(); };
      $('#tbCheck').onclick = () => {
        const okL = got === G.T.l, okB = G.loc === G.T.loc;
        const expl = G.T.l.split('').map((c, i) => i === 0 ? c + ' = ' + FIRST[c] : (i === 1 && MOD[c] && G.T.l.length > 2 && c === 'D') ? c + ' = ' + MOD[c] + ' (modifier)' : c + ' = ' + (SUCC[c] || '?')).join(', ');
        $('#tbRes').innerHTML = '<div class="chk"><div class="' + (okL && okB ? 'win' : 'bad') + '">' + (okL ? 'Letters correct: ' : 'Letters: you built "' + E(got || '—') + '", the answer is "' + G.T.l + '". ') + E(expl) + '.</div><div class="' + (okB ? 'ok' : 'bad') + '">' + (okB ? 'Bubble correct: ' : 'Bubble: the answer is ') + E(LOCS[G.T.loc][2]) + '.</div><div class="tip">Answer: ' + isa(correctLoc[0], correctLoc[1], G.T.l, G.T.n).replace('class="symsvg"', 'class="symsvg sm"') + '</div></div>';
      };
    }

    /* ----- shared pointer drag ----- */
    let drag = null, armed = null;
    function onDown(e) { const el = e.target.closest('[data-drag]'); if (!el || !root.contains(el) || e.button > 0) return; drag = { el, x: e.clientX, y: e.clientY, moved: false }; }
    function onMove(e) {
      if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; e.preventDefault();
      if (!drag.moved) { drag.moved = true; const g = drag.el.cloneNode(true); g.classList.add('ghost'); document.body.appendChild(g); drag.g = g; }
      drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
      for (const h of root.querySelectorAll('.hov')) h.classList.remove('hov'); const t = document.elementFromPoint(e.clientX, e.clientY); const d = t && t.closest('[data-drop]'); if (d && root.contains(d)) d.classList.add('hov');
    }
    function onUp(e) {
      if (!drag) return; const D = drag; drag = null; if (D.g) D.g.remove(); for (const h of root.querySelectorAll('.hov')) h.classList.remove('hov');
      let d;
      if (!D.moved) { if (armed && armed !== D.el && !D.el.closest('[data-drop]')) { armed.classList.remove('armed'); } if (armed && armed !== D.el) { const t = D.el.closest('[data-drop]'); if (t) { drop(armed, t); armed = null; return; } } armed && armed.classList.remove('armed'); armed = armed === D.el ? null : D.el; if (armed) armed.classList.add('armed'); return; }
      const t = document.elementFromPoint(e.clientX, e.clientY); d = t && t.closest('[data-drop]'); if (d && root.contains(d)) drop(D.el, d);
    }
    function drop(el, d) {
      const kind = el.dataset.drag, dz = d.dataset.drop;
      if (mode === 'match' && kind === 'sym') { const k = el.dataset.k; for (const s in round.placed) if (round.placed[s] === k) delete round.placed[s]; if (dz === 'slot') round.placed[d.dataset.k] = k; round.checked = false; match(); }
      else if (mode === 'tag') {
        const G = tagT;
        if (kind === 'let' && dz === 'lslot') { G.slots[+d.dataset.s] = el.dataset.c; }
        else if (kind === 'slot' && dz === 'lslot') { const a = +el.dataset.s, b = +d.dataset.s; [G.slots[a], G.slots[b]] = [G.slots[b], G.slots[a]]; }
        else if (kind === 'slot' && dz === 'lhome') { G.slots[+el.dataset.s] = ''; }
        else if (kind === 'loc' && dz === 'lslot2') { G.loc = el.dataset.l; }
        else return;
        G.slots = G.slots.filter(Boolean).concat(['', '', '', '']).slice(0, 4); tagb();
      }
    }
    root.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', onMove, { passive: false }); window.addEventListener('pointerup', onUp);
    root.addEventListener('click', e => { if (!armed) return; const d = e.target.closest('[data-drop]'); if (!d || d.contains(armed)) return; if (e.target.closest('[data-drag]')) return; drop(armed, d); armed = null; });
    render();
    return { stop() { stopDemo(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); } };
  }
  return { build, CATS, ALL, isa, ln, eq, el };
})();
