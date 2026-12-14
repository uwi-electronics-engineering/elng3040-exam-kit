/* P&ID sketches for the Section 2 model answers. Drawn with PIDD.svg item lists. */
window.PIDS = (() => {
  const plc = (x, y) => [['bub', x, y, 'PLC', '', 'plc']];
  return {
  /* Dec 2023 / Dec 2025 juice blending */
  juice: { w: 1000, h: 525, label: 'Juice blending P&ID', items: [
    ['text', 20, 92, 'Water', 'plab', 'start'], ['line', [[20, 70], [160, 70], [160, 120]], 'main', true], ['valve', 80, 70, 'V01', { t: 'ctrl', ly: 94 }],
    ['bub', 125, 30, 'FT', '01', 'field'], ['line', [[125, 49], [125, 70]], 'minor'],
    ['tank', 90, 120, 140, 180, 'RT1', { sub: 'Recirculation tank', level: 0.55 }],
    ['bub', 262, 282, 'LS', '02', 'field'], ['line', [[230, 282], [243, 282]], 'minor'],
    ['line', [[130, 300], [130, 355], [245, 355]], 'main'], ['pump', 260, 355, 'P2', 'r'], ['line', [[283, 340], [330, 340], [330, 90], [470, 90], [470, 120]], 'main', true],
    ['tank', 430, 120, 140, 180, 'MT1', { sub: 'Mixing tank', level: 0.45 }], ['text', 535, 108, 'ingredients (manual)', 'psub'],
    ['bub', 602, 282, 'LS', '01', 'field'], ['line', [[570, 282], [583, 282]], 'minor'],
    ['line', [[500, 300], [500, 425], [415, 425]], 'main'], ['pump', 400, 425, 'P1', 'l'], ['line', [[377, 410], [60, 410], [60, 100], [110, 100], [110, 120]], 'main', true],
    ['line', [[200, 300], [200, 470], [640, 470]], 'main'], ['pump', 655, 470, 'P3', 'r'], ['line', [[678, 455], [700, 455], [700, 265], [738, 265]], 'main', true],
    ['hx', 760, 250, 'HX1'],
    ['line', [[782, 235], [830, 235]], 'main', true], ['bub', 812, 195, 'TT', '01', 'field'], ['line', [[812, 214], [812, 235]], 'minor'],
    ['valve', 850, 235, 'V04', { t: '3way', ly: 213, lx: 878 }], ['line', [[860, 235], [925, 235], [925, 340]], 'main', true],
    ['tank', 870, 340, 110, 140, 'Silo 1', { sub: 'storage', level: 0.3 }],
    ['line', [[850, 255], [850, 320], [600, 320], [600, 395], [360, 395], [360, 410]], 'main'], ['dot', 360, 410], ['text', 735, 314, 'divert back to RT1', 'psub'],
    ['line', [[820, 285], [782, 285], [782, 265]], 'minor', true], ['valve', 830, 285, '', { t: 'ctrl' }], ['text', 812, 304, 'V03 ice water in', 'psub', 'start'],
    ['line', [[738, 235], [700, 235], [700, 200]], 'minor', true], ['text', 690, 192, 'ice water out', 'psub', 'end'],
    ['bub', 960, 60, 'HMI', '', 'hmi'], ['bub', 880, 60, 'PLC', '', 'plc'], ['line', [[902, 60], [938, 60]], 'data'],
    ['text', 860, 112, 'HMI: PB1 Start, PB2 Mix done, PB3 Reset, LED', 'psub'], ['text', 860, 126, 'all instruments wired to the PLC', 'psub']
  ] },

  /* Dec 2021 Peanut Punch */
  punch: { w: 1000, h: 525, label: 'Peanut Punch P&ID', items: [
    ['text', 20, 96, '10,000 L', 'psub', 'start'], ['text', 20, 58, 'Water', 'plab', 'start'], ['line', [[20, 70], [160, 70], [160, 120]], 'main', true], ['valve', 85, 70, 'V04', { t: 'ctrl', ly: 94 }], ['bub', 130, 30, 'FT', '01', 'field'], ['line', [[130, 49], [130, 70]], 'minor'],
    ['tank', 90, 120, 140, 170, 'BT01', { sub: 'Blending tank', agit: 'M01', level: 0.5 }], ['text', 215, 112, 'sugar', 'psub'],
    ['bub', 262, 272, 'LS', '01', 'field'], ['line', [[230, 272], [243, 272]], 'minor'],
    ['line', [[160, 290], [160, 370], [245, 370]], 'main'], ['pump', 260, 370, 'P01', 'r'], ['line', [[283, 355], [450, 355], [450, 290]], 'main', true],
    ['tank', 400, 120, 140, 170, 'RT01', { sub: 'Recirculation tank', level: 0.5 }],
    ['bub', 572, 272, 'LS', '02', 'field'], ['line', [[540, 272], [553, 272]], 'minor'],
    ['line', [[420, 290], [420, 430], [345, 430]], 'main'], ['pump', 330, 430, 'P02', 'l'], ['line', [[307, 415], [60, 415], [60, 100], [110, 100], [110, 120]], 'main', true],
    ['text', 598, 58, 'Water', 'plab', 'start'], ['text', 598, 96, '3,000 L', 'psub', 'start'], ['line', [[600, 70], [720, 70], [720, 120]], 'main', true], ['valve', 655, 70, 'V05', { t: 'ctrl', ly: 94 }], ['bub', 690, 30, 'FT', '02', 'field'], ['line', [[690, 49], [690, 70]], 'minor'],
    ['tank', 660, 120, 120, 150, 'Pot', { sub: 'Peanut pot (cook)', jacket: true, level: 0.45 }], ['text', 770, 112, 'peanut butter', 'psub'],
    ['line', [[820, 170], [787, 170]], 'minor', true], ['valve', 835, 170, 'V01', { t: 'ctrl', ly: 150 }], ['text', 880, 174, 'steam', 'psub', 'start'],
    ['bub', 812, 252, 'LS', '03', 'field'], ['line', [[780, 252], [793, 252]], 'minor'],
    ['line', [[720, 270], [720, 330], [665, 330]], 'main'], ['pump', 650, 330, 'P03', 'l'], ['line', [[627, 315], [520, 315], [520, 290]], 'main', true],
    ['line', [[500, 290], [500, 470], [640, 470]], 'main'], ['pump', 655, 470, 'P04', 'r'], ['line', [[678, 455], [740, 455], [740, 425], [768, 425]], 'main', true],
    ['hx', 790, 410, 'HX'], ['line', [[812, 395], [880, 395], [880, 330]], 'main', true], ['tank', 860, 270, 110, 60, 'Storage', {}],
    ['bub', 845, 360, 'TT', '01', 'field'], ['line', [[845, 379], [845, 395]], 'minor'],
    ['line', [[860, 440], [812, 440], [812, 425]], 'minor', true], ['valve', 875, 440, 'V02', { t: 'ctrl', ly: 470 }], ['text', 900, 444, 'ice water', 'psub', 'start'],
    ['bub', 950, 200, 'WL', '01', 'hmi'], ['text', 950, 240, 'warning light', 'psub']
  ] },
  };
})();
