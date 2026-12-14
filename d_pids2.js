Object.assign(window.PIDS, {
  /* May 2024 chocolate milk */
  choc: { w: 1000, h: 640, label: 'Chocolate milk P&ID', items: [
    ['text', 20, 58, 'Water', 'plab', 'start'], ['line', [[20, 70], [190, 70], [190, 120]], 'main', true], ['valve', 75, 70, 'V01', { t: 'ctrl', ly: 94 }], ['bub', 118, 30, 'FT', '01', 'field'], ['line', [[118, 49], [118, 70]], 'minor'],
    ['tank', 80, 120, 140, 140, 'Dissolving', { sub: 'tank (sugar)', agit: 'M01', level: 0.5 }], ['text', 260, 112, 'sugar (manual)', 'psub'],
    ['bub', 252, 245, 'LSL', '01', 'field'], ['line', [[220, 245], [233, 245]], 'minor'],
    ['line', [[150, 260], [150, 300], [265, 300]], 'main'], ['pump', 280, 300, 'P1', 'r'], ['line', [[303, 285], [425, 285], [425, 330]], 'main', true],
    ['text', 20, 378, 'Water', 'plab', 'start'], ['line', [[20, 390], [150, 390], [150, 440]], 'main', true], ['valve', 75, 390, 'V02', { t: 'ctrl', ly: 414 }], ['bub', 118, 350, 'FT', '02', 'field'], ['line', [[118, 369], [118, 390]], 'minor'],
    ['tank', 80, 440, 140, 95, 'Cooking', { sub: 'tank (chocolate)', jacket: true, level: 0.5 }],
    ['line', [[270, 475], [227, 475]], 'minor', true], ['valve', 285, 475, 'V03', { t: 'ctrl', ly: 501 }], ['text', 300, 479, 'steam', 'psub', 'start'],
    ['bub', 252, 520, 'LSL', '02', 'field'], ['line', [[220, 520], [233, 520]], 'minor'],
    ['line', [[150, 535], [150, 560], [345, 560]], 'main'], ['pump', 360, 560, 'P2', 'r'], ['line', [[383, 545], [420, 545], [420, 460]], 'main', true],
    ['tank', 400, 330, 140, 130, 'Mixing', { sub: 'tank', agit: 'M02', level: 0.5 }],
    ['bub', 572, 445, 'LSL', '03', 'field'], ['line', [[540, 445], [553, 445]], 'minor'],
    ['line', [[500, 460], [500, 500], [625, 500]], 'main'], ['pump', 640, 500, 'P3', 'r'], ['line', [[663, 485], [690, 485], [690, 415], [718, 415]], 'main', true],
    ['hx', 740, 400, 'HX'], ['line', [[762, 385], [850, 385], [850, 320]], 'main', true], ['tank', 800, 180, 130, 140, 'Storage', { sub: 'tank', level: 0.4 }],
    ['bub', 805, 345, 'TT', '01', 'field'], ['line', [[805, 364], [805, 385]], 'minor'],
    ['line', [[820, 440], [762, 440], [762, 415]], 'minor', true], ['valve', 835, 440, 'V04', { t: 'ctrl', ly: 470 }], ['text', 860, 444, 'ice water', 'psub', 'start'],
    ['bub', 900, 80, 'WL', '01', 'hmi'], ['text', 900, 118, 'warning light', 'psub'], ['bub', 820, 80, 'PLC', '', 'plc'],
    ['text', 620, 140, 'HMI: PB_Start, PB01 (sugar added), PB02 (powder added)', 'psub'], ['text', 20, 625, 'Note: all valves pneumatic, fail closed. Each is opened by a PLC output through a solenoid pilot (XY) or I/P: dashed line to the pilot, // air to the valve (typical, not all drawn).', 'psub', 'start']
  ] },
  /* Dec 2019 UHT milk */
  milk: { w: 1000, h: 505, label: 'Milk sterilisation P&ID', items: [
    ['box', 20, 160, 90, 60, 'Tanker'], ['line', [[110, 205], [155, 205]], 'main'], ['pump', 170, 205, 'P1', 'r'], ['line', [[193, 190], [330, 190]], 'main', true],
    ['valve', 255, 190, 'CV1', { t: 'ctrl', ly: 214 }], ['bub', 170, 110, 'LIC', '01', 'hmi'], ['bub', 255, 110, 'LY', '01', 'field'], ['line', [[192, 110], [236, 110]], 'elec'], ['line', [[255, 129], [255, 152]], 'pneu'],
    ['text', 380, 74, 'water (sterilise)', 'psub', 'start'], ['line', [[300, 80], [370, 80], [370, 120]], 'main', true], ['valve', 330, 80, 'XV01', { t: 'sol', ly: 104 }],
    ['tank', 330, 120, 120, 170, 'Holding', { sub: 'tank 50 %', level: 0.5 }], ['bub', 480, 200, 'LT', '01', 'field'], ['line', [[450, 200], [461, 200]], 'minor'], ['line', [[480, 181], [480, 160], [300, 160], [300, 140], [170, 140], [170, 132]], 'elec'],
    ['line', [[390, 290], [390, 340], [455, 340]], 'main'], ['pump', 470, 340, 'P2', 'r'], ['text', 470, 395, 'on VFD, 6600 L/h', 'psub'], ['line', [[493, 325], [560, 325], [560, 295], [598, 295]], 'main', true],
    ['hx', 620, 280, 'H1'], ['line', [[690, 330], [642, 330], [642, 295]], 'minor', true], ['valve', 705, 330, 'CV2', { t: 'ctrl', ly: 360 }], ['text', 705, 390, 'steam in', 'psub'],
    ['line', [[642, 265], [730, 265]], 'main'], ['bub', 690, 225, 'TT', '01', 'field'], ['line', [[690, 244], [690, 265]], 'minor'], ['bub', 610, 190, 'TIC', '01', 'hmi'], ['line', [[671, 220], [632, 200]], 'elec'], ['line', [[588, 190], [575, 190], [575, 365], [631, 365]], 'elec'], ['bub', 650, 365, 'TY', '01', 'field'], ['line', [[669, 365], [681, 365], [681, 302], [693, 302]], 'pneu'],
    ['valve', 750, 265, 'XV03', { t: '3way', ly: 243, lx: 778 }], ['line', [[760, 265], [860, 265], [860, 220]], 'main', true],
    ['line', [[750, 285], [750, 440], [410, 440], [410, 290]], 'main', true], ['text', 580, 432, 'diversion line (< 140 °C)', 'psub'],
    ['tank', 800, 100, 130, 120, 'Aseptic', { sub: 'tank 3 bar', round: true, level: 0.3 }], ['bub', 965, 150, 'HLS', '01', 'field'], ['line', [[930, 150], [946, 150]], 'minor'],
    ['text', 700, 54, 'sterile air', 'psub', 'start'], ['line', [[700, 64], [835, 64], [835, 100]], 'main', true], ['bub', 870, 40, 'PT', '04', 'field'], ['line', [[870, 59], [870, 100]], 'minor'],
    ['line', [[905, 100], [905, 80], [990, 80], [990, 60]], 'main', true], ['valve', 950, 80, 'PV04', { t: 'ctrl', ly: 104 }],
    ['bub', 160, 420, 'PLC', '', 'plc'], ['text', 160, 470, 'HMI: Sterilise, Production, Stop', 'psub'], ['text', 20, 492, 'LY/TY = I/P converters (4–20 mA → 3–15 psi) for the pneumatic control valves CV1, CV2; XV01 is a solenoid valve (S) switched directly by a PLC output.', 'psub', 'start']
  ] },
  /* Mid-semester grape juice */
  grape: { w: 900, h: 470, label: 'Grape juice blending P&ID', items: [
    ['tank', 40, 90, 130, 170, 'Tank 1', { sub: 'grape syrup', level: 0.7 }],
    ['line', [[105, 260], [105, 300], [205, 300]], 'main'], ['line', [[175, 300], [175, 380], [205, 380]], 'main'], ['dot', 175, 300],
    ['pump', 220, 300, 'P1', 'r'], ['pump', 220, 380, 'P2', 'r'], ['line', [[243, 285], [300, 285], [300, 365], [243, 365]], 'main'], ['dot', 300, 285],
    ['line', [[300, 285], [300, 60], [432, 60], [432, 120]], 'main', true],
    ['bub', 360, 240, 'YS', '01', 'field'], ['line', [[341, 240], [243, 290]], 'elec'], ['text', 360, 274, 'P1_FB (running)', 'psub'], ['bub', 360, 405, 'YS', '02', 'field'], ['line', [[341, 405], [235, 392]], 'elec'], ['text', 405, 409, 'P2_FB (running)', 'psub', 'start'],
    ['text', 650, 40, 'Water', 'plab', 'start'], ['line', [[640, 50], [520, 50], [520, 120]], 'main', true], ['valve', 590, 50, 'V1', { t: 'ctrl', ly: 74 }],
    ['tank', 420, 120, 160, 190, 'Tank 2', { sub: 'blend tank', agit: 'Mixer', level: 0.7 }],
    ['bub', 615, 175, 'HLS', '01', 'field'], ['line', [[580, 175], [596, 175]], 'minor'], ['text', 643, 179, '70 %', 'psub', 'start'],
    ['bub', 615, 290, 'LSL', '01', 'field'], ['line', [[580, 290], [596, 290]], 'minor'],
    ['line', [[500, 310], [500, 370], [605, 370]], 'main'], ['pump', 620, 370, 'P3', 'r'], ['line', [[643, 355], [720, 355]], 'main', true], ['text', 730, 359, 'product out', 'pt', 'start'],
    ['bub', 790, 120, 'PLC', '', 'plc'], ['bub', 790, 210, 'HMI', '', 'hmi'], ['text', 790, 260, 'Start · Transfer Out · green light', 'psub'], ['text', 20, 458, 'Note: V1 pneumatic, fail closed, opened by a PLC output through a solenoid pilot (XY01) and instrument air; YS = run-status switch.', 'psub', 'start']
  ] },
  /* Mock 1: bottling line */
  bottle: { w: 900, h: 330, label: 'Bottling line P&ID', items: [
    ['tank', 40, 60, 120, 140, 'T-100', { sub: 'supply tank', level: 0.6 }], ['bub', 195, 140, 'LSL', '100', 'field'], ['line', [[160, 140], [176, 140]], 'minor'],
    ['line', [[100, 200], [100, 240], [330, 240], [330, 200]], 'main', true], ['bub', 230, 205, 'FT', '1', 'field'], ['line', [[230, 224], [230, 240]], 'minor'], ['valve', 285, 240, 'SV_Fill', { t: 'sol', ly: 264 }],
    ['box', 270, 160, 120, 40, 'Filler head'], ['line', [[60, 290], [840, 290]], 'minor'], ['text', 450, 312, 'conveyor CONV (motor)', 'psub'],
    ['bub', 430, 250, 'PE', '1', 'field'], ['text', 458, 254, 'bottle photo-eye', 'psub', 'start'],
    ['box', 640, 230, 110, 50, 'Case pusher'], ['text', 695, 220, 'CYL_Push (solenoid)', 'psub'],
    ['bub', 560, 90, 'PLC', '', 'plc'], ['bub', 650, 90, 'HMI', '', 'hmi'], ['text', 605, 140, 'Start, Stop, Ack · E-stop hard-wired NC', 'psub'], ['bub', 760, 90, 'XA', '1', 'field'], ['text', 760, 130, 'horn', 'psub']
  ] },
  /* Mock 2: water pumping and chlorination */
  water: { w: 900, h: 360, label: 'Water pumping and chlorination P&ID', items: [
    ['tank', 40, 120, 110, 160, 'Sump', { sub: 'well', level: 0.6 }], ['bub', 182, 265, 'LSL', '01', 'field'], ['line', [[150, 265], [163, 265]], 'minor'],
    ['line', [[95, 280], [95, 320], [245, 320]], 'main'], ['line', [[215, 320], [215, 240], [245, 240]], 'main'], ['dot', 215, 320],
    ['pump', 260, 240, 'Pump A', 'r'], ['pump', 260, 320, 'Pump B', 'r'], ['line', [[283, 225], [330, 225], [330, 305], [283, 305]], 'main'], ['dot', 330, 225],
    ['line', [[330, 225], [330, 90], [600, 90], [600, 130]], 'main', true],
    ['bub', 370, 50, 'AIT', 'Cl', 'field'], ['line', [[370, 69], [370, 90]], 'minor'], ['box', 430, 140, 90, 40, 'Dose_P'], ['line', [[475, 140], [475, 90]], 'minor', true], ['text', 475, 200, 'chlorine dosing pump', 'psub'],
    ['tank', 540, 130, 130, 160, 'Reservoir', { sub: 'storage', level: 0.5 }], ['bub', 702, 210, 'LT', '01', 'field'], ['line', [[670, 210], [683, 210]], 'minor'],
    ['bub', 800, 110, 'PLC', '', 'plc'], ['text', 760, 160, 'SS_Auto · PB_Reset', 'psub'], ['text', 760, 176, 'run feedback PA_FB / PB_FB', 'psub']
  ] },
  /* Mock 3: rum fermentation */
  rum: { w: 900, h: 405, label: 'Rum fermenter P&ID', items: [
    ['text', 20, 58, 'Molasses wash', 'plab', 'start'], ['line', [[20, 70], [195, 70], [195, 110]], 'main', true], ['valve', 155, 70, 'V01', { t: 'ctrl', ly: 94 }], ['bub', 110, 30, 'FT', '01', 'field'], ['line', [[110, 49], [110, 70]], 'minor'],
    ['tank', 160, 110, 150, 190, 'FV-01', { sub: 'fermenter', agit: 'M01', jacket: true, level: 0.6 }],
    ['bub', 360, 160, 'TT', '01', 'field'], ['line', [[317, 160], [341, 160]], 'minor'],
    ['line', [[420, 240], [317, 240]], 'minor', true], ['valve', 440, 240, 'CWV', { t: 'ctrl', ly: 270 }], ['text', 465, 244, 'cooling water', 'psub', 'start'],
    ['bub', 345, 285, 'LSL', '01', 'field'], ['line', [[310, 285], [326, 285]], 'minor'],
    ['line', [[235, 300], [235, 340], [445, 340]], 'main'], ['pump', 460, 340, 'P01', 'r'], ['line', [[483, 325], [600, 325], [600, 300]], 'main', true],
    ['tank', 560, 170, 130, 130, 'Still feed', { sub: 'tank', level: 0.3 }], ['bub', 725, 190, 'LSH', '02', 'field'], ['line', [[690, 190], [706, 190]], 'minor'],
    ['bub', 790, 80, 'PLC', '', 'plc'], ['text', 790, 130, 'PB_Start · PB_Yeast · Alarm_HT', 'psub'], ['text', 20, 396, 'Note: V01 and CWV pneumatic, fail closed (CWV could be fail-open for cooling safety); each opened by a PLC output through a solenoid pilot (XY).', 'psub', 'start']
  ] },
  /* Mock 4: alumina slurry tank */
  slurry: { w: 900, h: 380, label: 'Slurry and caustic tank P&ID', items: [
    ['text', 20, 58, 'Bauxite slurry', 'plab', 'start'], ['line', [[20, 70], [80, 70], [80, 110], [105, 110]], 'main'], ['pump', 120, 110, 'P01', 'r'], ['line', [[143, 95], [270, 95], [270, 120]], 'main', true],
    ['text', 450, 40, 'Caustic', 'plab', 'start'], ['line', [[440, 50], [330, 50], [330, 120]], 'main', true], ['valve', 390, 50, 'XV_Caustic', { t: 'sol', ly: 74 }],
    ['tank', 220, 120, 180, 190, 'TK-01', { sub: 'slurry tank', agit: 'AG01', level: 0.6 }],
    ['bub', 445, 170, 'LT', '01', 'field'], ['line', [[400, 170], [426, 170]], 'minor'], ['bub', 445, 235, 'AIT', '02', 'field'], ['line', [[400, 235], [426, 235]], 'minor'], ['text', 472, 239, 'caustic conc. g/L', 'psub', 'start'],
    ['bub', 445, 115, 'LSHH', '01', 'field'], ['line', [[400, 128], [426, 120]], 'minor'],
    ['line', [[310, 310], [310, 345], [505, 345]], 'main'], ['pump', 520, 345, 'P02', 'r'], ['line', [[543, 330], [640, 330]], 'main', true], ['text', 650, 334, 'to digestion', 'pt', 'start'],
    ['bub', 760, 100, 'PLC', '', 'plc'], ['text', 760, 150, 'Start · Stop · Reset · Horn · AG01_FB', 'psub']
  ] }
});
