/* Ladder Logic Lab exercises: I/O lists, model answers, automatic tests and plant models. */
(() => {
  const pulses = (tag, n, on = 0.15, off = 0.15) => { const s = []; for (let i = 0; i < n; i++) { s.push({ set: { [tag]: 1 }, run: on, d: tag + ' pulse ' + (i + 1) + ' (on)' }); s.push({ set: { [tag]: 0 }, run: off, d: tag + ' pulse ' + (i + 1) + ' (off)' }); } return s; };
  const tankSvg = (lvl, extra) => '<svg viewBox="0 0 220 150" class="plant"><rect x="60" y="14" width="100" height="120" rx="6" class="ptank"/><rect x="62" y="' + (132 - 116 * lvl / 100) + '" width="96" height="' + (116 * lvl / 100) + '" class="pfill"/>' + (extra || '') + '<text x="110" y="78" text-anchor="middle" class="ptxt">' + Math.round(lvl) + '%</text></svg>';
  const sw = (y, on, lab) => '<circle cx="176" cy="' + y + '" r="7" class="psw' + (on ? ' on' : '') + '"/><text x="188" y="' + (y + 4) + '" class="ptxt s">' + lab + '</text><line x1="160" y1="' + y + '" x2="169" y2="' + y + '" class="pline"/>';
  window.LADQ = [
    {
      id: 'motor', title: 'Motor start / stop with a seal-in', level: 'Basics',
      brief: ['A conveyor motor is started from the HMI with a momentary **Start** button and stopped with a momentary **Stop** button. Both are normally-open HMI buttons: they are 1 only while pressed.', 'When Start is pressed the motor must run and **keep running** after Start is released. Pressing Stop must stop it, and Stop must win if both buttons are pressed together.'],
      tags: [{ n: 'Start', k: 'pb', d: 'HMI start button (momentary)' }, { n: 'Stop', k: 'pb', d: 'HMI stop button (momentary, NO)' }, { n: 'Motor', k: 'out', d: 'Conveyor motor contactor', icon: 'motor' }],
      model: ['[XIC(Start),XIC(Motor)]XIO(Stop)OTE(Motor)'],
      notes: ['Start OR the motor\'s own contact (the seal-in), AND Stop not pressed → Motor. XIO(Stop) is in series so Stop always wins.'],
      explain: 'The branch puts XIC(Motor) in parallel with Start, so once Motor is on it holds itself on. XIO(Stop) in series breaks the rung whenever Stop is pressed.',
      hints: ['Start alone gives an output only while you hold the button. You need the output to "remember" it was started.', 'Put a contact of the output itself (XIC Motor) in parallel with Start. That is called a seal-in or holding contact. Use a branch row under Start.', 'Stop must be in series (on the top row), using XIO because the HMI Stop button is 1 only while pressed.'],
      tests: [
        { d: 'nothing pressed', expect: { Motor: 0 } },
        { d: 'press Start', set: { Start: 1 }, expect: { Motor: 1 }, why: 'XIC(Start) should energise OTE(Motor).' },
        { d: 'release Start', set: { Start: 0 }, expect: { Motor: 1 }, why: 'add a seal-in branch: XIC(Motor) in parallel with XIC(Start).' },
        { d: 'press Stop', set: { Stop: 1 }, expect: { Motor: 0 }, why: 'XIO(Stop) must be in series with everything.' },
        { d: 'release Stop', set: { Stop: 0 }, expect: { Motor: 0 }, why: 'once stopped, the seal-in must have dropped out.' },
        { d: 'press Start and Stop together', set: { Start: 1, Stop: 1 }, expect: { Motor: 0 }, why: 'Stop must not be inside the branch; it has to break the whole rung.' },
        { d: 'release both', set: { Start: 0, Stop: 0 }, expect: { Motor: 0 } }
      ]
    },
    {
      id: 'gates', title: 'Logic gates in ladder (AND, OR, NAND, NOR, XOR)', level: 'Basics',
      brief: ['Two selector switches **A** and **B** drive five lamps. Build one rung per lamp:', '**L_AND** on when A AND B. **L_OR** on when A OR B. **L_NAND** on unless both are on. **L_NOR** on only when neither is on. **L_XOR** on when exactly one is on.', 'This is the "draw a NOR gate in ladder" question from the mid-semester paper.'],
      tags: [{ n: 'A', k: 'sw', d: 'Selector switch A' }, { n: 'B', k: 'sw', d: 'Selector switch B' }, { n: 'L_AND', k: 'out', d: 'Lamp: A AND B' }, { n: 'L_OR', k: 'out', d: 'Lamp: A OR B' }, { n: 'L_NAND', k: 'out', d: 'Lamp: NOT(A AND B)' }, { n: 'L_NOR', k: 'out', d: 'Lamp: NOT(A OR B)' }, { n: 'L_XOR', k: 'out', d: 'Lamp: A XOR B' }],
      model: ['XIC(A)XIC(B)OTE(L_AND)', '[XIC(A),XIC(B)]OTE(L_OR)', '[XIO(A),XIO(B)]OTE(L_NAND)', 'XIO(A)XIO(B)OTE(L_NOR)', '[XIC(A)XIO(B),XIO(A)XIC(B)]OTE(L_XOR)'],
      notes: ['Series = AND.', 'Parallel = OR.', 'NAND = NOT A OR NOT B (De Morgan): two XIO in parallel.', 'NOR = NOT A AND NOT B: two XIO in series.', 'XOR: (A AND NOT B) OR (NOT A AND B).'],
      explain: 'Series contacts AND, parallel contacts OR, and XIO gives NOT. By De Morgan, NAND is two XIOs in parallel and NOR is two XIOs in series.',
      hints: ['Contacts in series make AND; contacts on a branch (parallel) make OR.', 'XIO is the NOT: it passes power when the switch is OFF.', 'NOR = NOT A AND NOT B → XIO(A) then XIO(B) in series. NAND = NOT A OR NOT B → XIO(A) and XIO(B) on a branch.', 'XOR needs two cells per path: XIC(A) XIO(B) on the top row and XIO(A) XIC(B) on the branch row under them.'],
      tests: [
        { d: 'A=0, B=0', set: { A: 0, B: 0 }, expect: { L_AND: 0, L_OR: 0, L_NAND: 1, L_NOR: 1, L_XOR: 0 } },
        { d: 'A=1, B=0', set: { A: 1, B: 0 }, expect: { L_AND: 0, L_OR: 1, L_NAND: 1, L_NOR: 0, L_XOR: 1 } },
        { d: 'A=0, B=1', set: { A: 0, B: 1 }, expect: { L_AND: 0, L_OR: 1, L_NAND: 1, L_NOR: 0, L_XOR: 1 } },
        { d: 'A=1, B=1', set: { A: 1, B: 1 }, expect: { L_AND: 1, L_OR: 1, L_NAND: 0, L_NOR: 0, L_XOR: 0 } }
      ]
    },
    {
      id: 'tank', title: 'Tank level control with high and low switches', level: 'Core',
      brief: ['A tank is refilled through inlet valve **V1** and emptied by pump **P1** whenever the plant switch **Demand** is on.', '**LSL** (low level switch) outputs 1 when there is liquid at the bottom switch; **LSH** (high level switch) outputs 1 when the tank is full.', 'Open V1 when the level drops below LSL and keep it open until LSH is reached (no chattering in between). P1 may only run while Demand is on AND there is liquid at LSL (dry-run protection).', 'The tank on the right is simulated: it fills at 8 %/s through V1 and empties at 5 %/s through P1, so you can watch your logic work.'],
      tags: [{ n: 'Demand', k: 'sw', d: 'Downstream demand switch' }, { n: 'LSL', k: 'sensor', d: 'Low level switch: 1 = liquid present (level ≥ 20 %)' }, { n: 'LSH', k: 'sensor', d: 'High level switch: 1 = tank full (level ≥ 80 %)' }, { n: 'V1', k: 'out', d: 'Inlet valve (normally closed)', icon: 'valve' }, { n: 'P1', k: 'out', d: 'Outlet pump', icon: 'pump' }],
      plantTags: ['LSL', 'LSH'],
      plantInit: (st, pl) => { pl.lvl = 50; st.t.LSL = 1; st.t.LSH = 0; },
      plant: (st, dt, pl) => { pl.lvl = Math.max(0, Math.min(100, pl.lvl + ((st.t.V1 ? 8 : 0) - (st.t.P1 ? 5 : 0)) * dt)); st.t.LSL = pl.lvl >= 20 ? 1 : 0; st.t.LSH = pl.lvl >= 80 ? 1 : 0; st.t.Level = Math.round(pl.lvl * 10) / 10; },
      plantDraw: (st, pl) => tankSvg(pl.lvl || 0, sw(110, st.t.LSL, 'LSL 20%') + sw(38, st.t.LSH, 'LSH 80%') + '<text x="40" y="30" class="ptxt s" text-anchor="end">V1 ' + (st.t.V1 ? 'open' : 'shut') + '</text><text x="40" y="140" class="ptxt s" text-anchor="end">P1 ' + (st.t.P1 ? 'on' : 'off') + '</text>'),
      model: ['[XIO(LSL),XIC(V1)]XIO(LSH)OTE(V1)', 'XIC(Demand)XIC(LSL)OTE(P1)'],
      notes: ['Fill: start when low (XIO LSL), hold with the valve\'s own contact, stop at high (XIO LSH).', 'Pump only with demand AND liquid at the low switch.'],
      explain: 'This is the same seal-in pattern as start/stop: the low switch going off is the "start", the high switch is the "stop", and XIC(V1) holds the valve open in between.',
      hints: ['Think of LSL going OFF as a Start button and LSH coming ON as a Stop button.', 'The valve rung needs a seal-in: XIC(V1) in parallel with XIO(LSL), then XIO(LSH) in series.', 'The pump rung is a plain AND: XIC(Demand) XIC(LSL) → OTE(P1).'],
      tests: [
        { d: 'level 50 %, no demand', run: 0.3, expect: { V1: 0, P1: 0 } },
        { d: 'demand on for 3 s', set: { Demand: 1 }, run: 3, expect: { P1: 1, V1: 0 }, why: 'P1 = Demand AND LSL.' },
        { d: 'keep pumping until the level falls below 20 %', run: 4, expect: { V1: 1 }, why: 'V1 must open when LSL goes off (XIO(LSL)).' },
        { d: 'wait while the tank refills to 80 %', run: 25, expect: { V1: 0, P1: 1 }, why: 'V1 must stay open between the switches (seal-in) and close at LSH.' },
        { d: 'demand off', set: { Demand: 0 }, run: 0.5, expect: { P1: 0 } }
      ]
    },
    {
      id: 'warn', title: 'Conveyor with a 5-second warning horn', level: 'Timers',
      brief: ['Pressing **Start** must sound the **Horn** for 5 seconds to warn people near the conveyor. After 5 s the horn stops and the **Conveyor** starts. **Stop** stops everything at any time.', 'Use an internal bit **Run** to remember that the system was started, and an on-delay timer (TON). Timer bits: [[T_Warn.DN]] turns on when the time is up; [[T_Warn.TT]] is on while it is timing.'],
      tags: [{ n: 'Start', k: 'pb', d: 'HMI start button' }, { n: 'Stop', k: 'pb', d: 'HMI stop button (NO)' }, { n: 'Run', k: 'bit', d: 'Internal: system started' }, { n: 'Horn', k: 'out', d: 'Warning horn', icon: 'horn' }, { n: 'Conveyor', k: 'out', d: 'Conveyor motor', icon: 'motor' }],
      model: ['[XIC(Start),XIC(Run)]XIO(Stop)OTE(Run)', 'XIC(Run)TON(T_Warn,5)', 'XIC(Run)XIO(T_Warn.DN)OTE(Horn)', 'XIC(T_Warn.DN)OTE(Conveyor)'],
      notes: ['Seal-in for the Run bit.', 'TON times while Run is on.', 'Horn while running but the timer is not done (equivalently XIC(T_Warn.TT)).', 'Conveyor once the timer is done.'],
      explain: 'Stop drops Run, and because a TON resets when its rung goes false, the timer clears too and the conveyor stops.',
      hints: ['First make a seal-in rung for an internal bit Run (like the motor exercise).', 'Rung 2: XIC(Run) → TON. Give it the name T_Warn and a 5 s preset.', 'Horn: XIC(Run) XIO(T_Warn.DN). Conveyor: XIC(T_Warn.DN). The .DN tag appears in the tag list once the timer exists.'],
      tests: [
        { d: 'idle', expect: { Horn: 0, Conveyor: 0 } },
        { d: 'press Start', set: { Start: 1 }, run: 0.3, expect: { Horn: 1, Conveyor: 0 }, why: 'Horn should sound as soon as Run is on.' },
        { d: 'release Start, wait 3 s', set: { Start: 0 }, run: 3, expect: { Horn: 1, Conveyor: 0 }, why: 'Run needs a seal-in so the timer keeps going.' },
        { d: 'wait 2.5 s more (5 s passed)', run: 2.5, expect: { Horn: 0, Conveyor: 1 }, why: 'Conveyor = T_Warn.DN; Horn must stop when the timer is done.' },
        { d: 'press Stop', set: { Stop: 1 }, run: 0.3, expect: { Horn: 0, Conveyor: 0 } },
        { d: 'release Stop', set: { Stop: 0 }, run: 0.3, expect: { Horn: 0, Conveyor: 0 } }
      ]
    },
    {
      id: 'count', title: 'Bottle counter: stop the conveyor after 6 bottles', level: 'Counters',
      brief: ['A photo-eye **PE** gives a pulse each time a bottle passes. After **6** bottles the case is full: the **Conveyor** must stop and the **Full** lamp turns on. Pressing **Reset** clears the count; Start then runs the conveyor again.', 'A CTU adds 1 each time its rung goes from false to true; [[C_Case.DN]] turns on when the count reaches the preset.'],
      tags: [{ n: 'Start', k: 'pb', d: 'Start button' }, { n: 'Stop', k: 'pb', d: 'Stop button (NO)' }, { n: 'PE', k: 'pb', d: 'Photo-eye pulse (press once per bottle)' }, { n: 'Reset', k: 'pb', d: 'Reset the count' }, { n: 'Conveyor', k: 'out', d: 'Conveyor motor', icon: 'motor' }, { n: 'Full', k: 'out', d: 'Case-full lamp', icon: 'lamp' }],
      model: ['[XIC(Start),XIC(Conveyor)]XIO(Stop)XIO(C_Case.DN)OTE(Conveyor)', 'XIC(PE)CTU(C_Case,6)', 'XIC(C_Case.DN)OTE(Full)', 'XIC(Reset)RES(C_Case)'],
      notes: ['Seal-in conveyor, broken by Stop or by the counter being done.', 'Count photo-eye pulses.', 'Full lamp = counter done.', 'Reset clears the count.'],
      explain: 'XIO(C_Case.DN) in series is an interlock: the conveyor cannot run while the case is full.',
      hints: ['Start with the motor seal-in, then add one more series condition: the counter is NOT done (XIO).', 'XIC(PE) → CTU named C_Case with preset 6.', 'XIC(Reset) → RES(C_Case) clears the counter.'],
      tests: [].concat(
        [{ d: 'press Start', set: { Start: 1 }, run: 0.3, expect: { Conveyor: 1 } }, { d: 'release Start', set: { Start: 0 }, run: 0.2, expect: { Conveyor: 1 }, why: 'conveyor needs a seal-in.' }],
        pulses('PE', 5), [{ d: 'after 5 bottles', run: 0.1, expect: { Conveyor: 1, Full: 0 }, why: 'the preset should be 6.' }],
        pulses('PE', 1), [{ d: 'after the 6th bottle', run: 0.1, expect: { Conveyor: 0, Full: 1 }, why: 'XIO(C_Case.DN) must break the conveyor rung and XIC(C_Case.DN) light Full.' }],
        [{ d: 'press Start while full', set: { Start: 1 }, run: 0.3, expect: { Conveyor: 0 }, why: 'the conveyor must stay locked out until reset.' }, { d: 'release, press Reset', set: { Start: 0, Reset: 1 }, run: 0.3, expect: { Full: 0 } }, { d: 'release Reset, press Start', set: { Reset: 0, Start: 1 }, run: 0.3, expect: { Conveyor: 1 } }, { d: 'release Start', set: { Start: 0 }, run: 0.2, expect: { Conveyor: 1 } }])
    },
    {
      id: 'divert', title: 'Milk sterilizer: divert if under 140 °C', level: 'Compare',
      brief: ['From the 2019 final. Pump **P2** sends milk through a steam heat exchanger. The temperature transmitter **TT01** (0–200 °C, read by an analogue input) is checked continuously.', 'While P2 runs: if TT01 ≥ 140 °C open the forward valve **V_Fwd** to the aseptic tank; if TT01 < 140 °C the milk is unsterile, so open the divert valve **V_Div** back to the holding tank instead. Start/Stop push buttons run P2.'],
      tags: [{ n: 'Start', k: 'pb', d: 'Production start' }, { n: 'Stop', k: 'pb', d: 'Stop (NO)' }, { n: 'TT01', k: 'analog', d: 'Product temperature after the heat exchanger', min: 0, max: 200, step: 0.5, unit: '°C', init: 100 }, { n: 'P2', k: 'out', d: 'Product pump (VFD)', icon: 'pump' }, { n: 'V_Fwd', k: 'out', d: 'Forward to aseptic tank', icon: 'valve' }, { n: 'V_Div', k: 'out', d: 'Divert back to holding tank', icon: 'valve' }],
      model: ['[XIC(Start),XIC(P2)]XIO(Stop)OTE(P2)', 'XIC(P2)GEQ(TT01,140)OTE(V_Fwd)', 'XIC(P2)LES(TT01,140)OTE(V_Div)'],
      notes: ['Seal-in for the pump.', 'Hot enough → forward.', 'Too cool → divert.'],
      explain: 'GEQ and LES are complementary, so exactly one valve is open whenever the pump runs. The divert line protects the aseptic tank from unsterile milk.',
      hints: ['Seal-in rung for P2 first.', 'Compare instructions are conditions: drag GEQ into a rung, set the tag TT01 and the value 140.', 'Use GEQ(TT01,140) for forward and LES(TT01,140) for divert, each in series with XIC(P2).'],
      tests: [
        { d: 'Start with TT01 = 100 °C', set: { Start: 1, TT01: 100 }, run: 0.3, expect: { P2: 1, V_Div: 1, V_Fwd: 0 } },
        { d: 'release Start', set: { Start: 0 }, run: 0.2, expect: { P2: 1 } },
        { d: 'TT01 = 145 °C', set: { TT01: 145 }, run: 0.2, expect: { V_Fwd: 1, V_Div: 0 } },
        { d: 'TT01 = 140 °C exactly', set: { TT01: 140 }, run: 0.2, expect: { V_Fwd: 1, V_Div: 0 }, why: '"minimum of 140" means 140 counts as sterile: use GEQ, not GRT.' },
        { d: 'TT01 = 139.5 °C', set: { TT01: 139.5 }, run: 0.2, expect: { V_Fwd: 0, V_Div: 1 } },
        { d: 'press Stop', set: { Stop: 1 }, run: 0.2, expect: { P2: 0, V_Fwd: 0, V_Div: 0 }, why: 'both valves should be conditioned on P2 running.' }
      ]
    },
    {
      id: 'flow', title: 'Add 1000 litres using flowmeter pulses', level: 'Counters',
      brief: ['From the 2023 and 2025 finals. The flow transmitter **FT01** gives one digital pulse for every **100 litres**. Pressing **Start** opens water valve **V01**; when 1000 L have passed (10 pulses) V01 closes and the **Done** lamp lights.', 'The plant is simulated: water flows at 200 L/s when V01 is open and FT01 pulses by itself. Each new Start should begin a fresh 1000 L.'],
      tags: [{ n: 'Start', k: 'pb', d: 'Start water addition' }, { n: 'FT01', k: 'sensor', d: 'Flow pulse: 1 pulse per 100 L' }, { n: 'V01', k: 'out', d: 'Water inlet valve', icon: 'valve' }, { n: 'Done', k: 'out', d: 'Water added lamp', icon: 'lamp' }],
      plantTags: ['FT01'],
      plantInit: (st, pl) => { pl.vol = 0; pl.tot = 0; st.t.FT01 = 0; },
      plant: (st, dt, pl) => { if (st.t.V01) { pl.vol += 200 * dt; pl.tot += 200 * dt; } st.t.FT01 = st.t.V01 && (pl.vol % 100) >= 80 ? 1 : 0; },
      plantDraw: (st, pl) => '<svg viewBox="0 0 220 90" class="plant"><text x="10" y="24" class="ptxt s">Water through FT01</text><text x="10" y="54" class="ptxt">' + Math.round(pl.tot || 0) + ' L</text><circle cx="180" cy="44" r="14" class="psw' + (st.t.FT01 ? ' on' : '') + '"/><text x="180" y="76" class="ptxt s" text-anchor="middle">FT01 pulse</text></svg>',
      model: ['XIC(Start)RES(C_Water)', '[XIC(Start),XIC(V01)]XIO(C_Water.DN)OTE(V01)', 'XIC(FT01)CTU(C_Water,10)', 'XIC(C_Water.DN)OTE(Done)'],
      notes: ['A new start clears the old count.', 'Valve seal-in until the counter is done.', '10 pulses × 100 L = 1000 L.', 'Done lamp.'],
      explain: 'Preset = required volume ÷ litres per pulse = 1000 ÷ 100 = 10. In the exam, when the operator enters the volume on the HMI, use DIV (volume ÷ 100) and MOV the result into the counter preset.',
      hints: ['How many pulses is 1000 L if each pulse is 100 L?', 'Count FT01 with a CTU (preset 10). Its .DN bit is your "volume reached" signal.', 'The valve is a seal-in broken by XIO(C_Water.DN). Reset the counter with XIC(Start) → RES so each batch starts at 0.'],
      tests: [
        { d: 'press Start', set: { Start: 1 }, run: 0.3, expect: { V01: 1, Done: 0 } },
        { d: 'release, water flowing for 2 s', set: { Start: 0 }, run: 2, expect: { V01: 1, Done: 0 }, why: 'V01 needs a seal-in.' },
        { d: 'wait until 1000 L have passed', run: 4, expect: { V01: 0, Done: 1 }, why: 'count FT01 pulses with CTU preset 10 and break the valve rung with XIO(.DN).' },
        { d: 'start a new batch', set: { Start: 1 }, run: 0.3, expect: { V01: 1, Done: 0 }, why: 'reset the counter when Start is pressed.' },
        { d: 'release Start', set: { Start: 0 }, run: 1, expect: { V01: 1 } }
      ]
    },
    {
      id: 'standby', title: 'Duty / standby pumps (P2 takes over if P1 trips)', level: 'Exam pattern',
      brief: ['From the 2024 and 2025 mid-semester papers. Pump **P1** is the duty pump and **P2** the standby. P1 gives a 24 V feedback signal **P1_FB** whenever it is really running.', 'When the system is started, run P1. If P1 is commanded on but its feedback is missing for 2 s, P1 has tripped: latch a fault, turn P1 off, run **P2** instead and sound the **Alarm**. The process must carry on without restarting. **Reset** clears the fault. **Stop** stops everything.', 'Use the **P1_Trip** switch to simulate P1 tripping (the simulator then removes its feedback).'],
      tags: [{ n: 'Start', k: 'pb', d: 'Start' }, { n: 'Stop', k: 'pb', d: 'Stop (NO)' }, { n: 'Reset', k: 'pb', d: 'Fault reset' }, { n: 'P1_Trip', k: 'sw', d: 'Simulate a P1 trip (not a PLC input)' }, { n: 'P1_FB', k: 'sensor', d: 'P1 running feedback (24 V)' }, { n: 'Run', k: 'bit', d: 'Internal: system running' }, { n: 'P1_Fault', k: 'bit', d: 'Internal: latched P1 fault' }, { n: 'P1', k: 'out', d: 'Duty pump', icon: 'pump' }, { n: 'P2', k: 'out', d: 'Standby pump', icon: 'pump' }, { n: 'Alarm', k: 'out', d: 'Fault alarm lamp', icon: 'lamp' }],
      plantTags: ['P1_FB'],
      plantInit: (st) => { st.t.P1_FB = 0; },
      plant: (st) => { st.t.P1_FB = st.t.P1 && !st.t.P1_Trip ? 1 : 0; },
      model: ['[XIC(Start),XIC(Run)]XIO(Stop)OTE(Run)', 'XIC(Run)XIO(P1_Fault)OTE(P1)', 'XIC(P1)XIO(P1_FB)TON(T_FB,2)', 'XIC(T_FB.DN)OTL(P1_Fault)', 'XIC(Reset)OTU(P1_Fault)', 'XIC(Run)XIC(P1_Fault)OTE(P2)', 'XIC(P1_Fault)OTE(Alarm)'],
      notes: ['Run seal-in.', 'Duty pump unless faulted.', 'Commanded but no feedback for 2 s…', '…latch the fault (it must survive P1 switching off).', 'Operator reset.', 'Standby takes over instantly because Run is still on.', 'Alarm.'],
      explain: 'The fault must be LATCHED (OTL): as soon as P1 is switched off its "no feedback" condition disappears, so a plain OTE would flicker. The 2 s timer stops a false trip during pump start-up.',
      hints: ['Keep a Run bit (seal-in). P1 = Run AND NOT P1_Fault; P2 = Run AND P1_Fault.', 'A trip is "P1 commanded (XIC P1) but no feedback (XIO P1_FB)". Time it with TON for 2 s to ignore start-up.', 'When the timer is done, OTL(P1_Fault). Reset uses OTU(P1_Fault).'],
      tests: [
        { d: 'press Start', set: { Start: 1 }, run: 0.3, expect: { P1: 1, P2: 0 } },
        { d: 'release Start, run 3 s', set: { Start: 0 }, run: 3, expect: { P1: 1, P2: 0, Alarm: 0 }, why: 'with feedback present there must be no fault.' },
        { d: 'P1 trips (no feedback for 2.5 s)', set: { P1_Trip: 1 }, run: 2.5, expect: { P1: 0, P2: 1, Alarm: 1 }, why: 'time "P1 on and no P1_FB" with a TON, then latch a fault.' },
        { d: 'trip cleared but no reset yet', set: { P1_Trip: 0 }, run: 1, expect: { P1: 0, P2: 1 }, why: 'the fault must be latched (OTL) until Reset.' },
        { d: 'press Reset', set: { Reset: 1 }, run: 0.3, expect: { P1: 1, P2: 0, Alarm: 0 } },
        { d: 'release Reset, press Stop', set: { Reset: 0, Stop: 1 }, run: 0.3, expect: { P1: 0, P2: 0 } }
      ]
    },
    {
      id: 'batch', title: 'Batch sequence: fill → mix 10 s → drain → done', level: 'Exam pattern',
      brief: ['A mixing tank runs one batch per **Start** press:', '1. Open **V1** to fill until the high level switch **LSH** turns on. 2. Close V1 and run the **Mixer** for 10 s. 3. Run pump **P_Out** to drain until the low level switch **LSL** turns off (tank empty). 4. Light the **Green** lamp until the next Start. **Stop** aborts any step.', 'Use one internal latched bit per step (Fill, Mix, Drain, Done). This step-latch method is how the big Section 2 questions are answered.'],
      tags: [{ n: 'Start', k: 'pb', d: 'Start batch' }, { n: 'Stop', k: 'pb', d: 'Abort (NO)' }, { n: 'LSH', k: 'sensor', d: 'High level switch (1 = full, ≥ 80 %)' }, { n: 'LSL', k: 'sensor', d: 'Low level switch (1 = liquid present, ≥ 10 %)' }, { n: 'Fill', k: 'bit', d: 'Step 1 active' }, { n: 'Mix', k: 'bit', d: 'Step 2 active' }, { n: 'Drain', k: 'bit', d: 'Step 3 active' }, { n: 'Done', k: 'bit', d: 'Batch complete' }, { n: 'V1', k: 'out', d: 'Inlet valve', icon: 'valve' }, { n: 'Mixer', k: 'out', d: 'Agitator motor', icon: 'mixer' }, { n: 'P_Out', k: 'out', d: 'Drain pump', icon: 'pump' }, { n: 'Green', k: 'out', d: 'Batch complete lamp', icon: 'lamp' }],
      plantTags: ['LSH', 'LSL'],
      plantInit: (st, pl) => { pl.lvl = 0; st.t.LSH = 0; st.t.LSL = 0; },
      plant: (st, dt, pl) => { pl.lvl = Math.max(0, Math.min(100, pl.lvl + ((st.t.V1 ? 10 : 0) - (st.t.P_Out ? 8 : 0)) * dt)); st.t.LSH = pl.lvl >= 80 ? 1 : 0; st.t.LSL = pl.lvl >= 10 ? 1 : 0; },
      plantDraw: (st, pl) => tankSvg(pl.lvl || 0, sw(124, st.t.LSL, 'LSL 10%') + sw(38, st.t.LSH, 'LSH 80%') + (st.t.Mixer ? '<path d="M110,20V100M96,96L124,104M96,104L124,96" class="pline on"/>' : '<path d="M110,20V100M96,96L124,104M96,104L124,96" class="pline"/>')),
      model: ['XIC(Start)XIO(Fill)XIO(Mix)XIO(Drain)[OTL(Fill),OTU(Done)]', 'XIC(Fill)XIC(LSH)[OTU(Fill),OTL(Mix)]', 'XIC(Mix)TON(T_Mix,10)', 'XIC(T_Mix.DN)[OTU(Mix),OTL(Drain)]', 'XIC(Drain)XIO(LSL)[OTU(Drain),OTL(Done)]', 'XIC(Stop)[OTU(Fill),OTU(Mix),OTU(Drain)]', 'XIC(Fill)OTE(V1)', 'XIC(Mix)OTE(Mixer)', 'XIC(Drain)OTE(P_Out)', 'XIC(Done)OTE(Green)'],
      notes: ['Start only when idle: latch step 1, clear the old Done.', 'Full → end step 1, start step 2.', 'Mix timer.', 'Timer done → end step 2, start step 3.', 'Empty → end step 3, batch done.', 'Abort.', 'Outputs driven from the step bits (one rung each).', '', '', ''],
      explain: 'Each step bit is latched when its start condition happens and unlatched by the event that ends it, which latches the next step. Keeping outputs on separate OTE rungs at the end makes the program easy to read and to mark.',
      hints: ['Make four step bits. Step 1 (Fill) is latched by Start when no step is active.', 'Each step ends on an event: LSH for Fill, T_Mix.DN for Mix, LSL going off (XIO) for Drain. On that event unlatch this step and latch the next one (two outputs on one rung).', 'Drive the real outputs from the step bits on their own rungs: XIC(Fill) → OTE(V1), and so on.'],
      tests: [
        { d: 'press Start', set: { Start: 1 }, run: 0.3, expect: { V1: 1 } },
        { d: 'release Start; fill to 80 %', set: { Start: 0 }, run: 8.5, expect: { V1: 0, Mixer: 1 }, why: 'end Fill on LSH and latch Mix.' },
        { d: 'mix for 10 s', run: 10.2, expect: { Mixer: 0, P_Out: 1 }, why: 'TON 10 s on Mix; its .DN ends Mix and latches Drain.' },
        { d: 'drain until LSL goes off', run: 9, expect: { P_Out: 0, Green: 1 }, why: 'end Drain on XIO(LSL) and latch Done.' },
        { d: 'press Start for the next batch', set: { Start: 1 }, run: 0.3, expect: { Green: 0, V1: 1 } },
        { d: 'release and press Stop (abort)', set: { Start: 0, Stop: 1 }, run: 0.3, expect: { V1: 0, Mixer: 0, P_Out: 0 }, why: 'Stop must unlatch every step.' },
        { d: 'release Stop', set: { Stop: 0 }, run: 0.3, expect: { V1: 0 } }
      ]
    },
    {
      id: 'alarm', title: 'High-temperature alarm: flashing beacon + acknowledge', level: 'Timers',
      brief: ['If **TT01** goes above 90 °C, latch an **Alarm**. While the alarm is active the **Beacon** flashes (1 s on, 1 s off) and the **Horn** sounds until the operator presses **Ack**. The alarm (and beacon) only clears when the temperature is back at or below 90 °C AND Ack is pressed.', 'Flashers are built from two timers that reset each other.'],
      tags: [{ n: 'TT01', k: 'analog', d: 'Temperature', min: 0, max: 150, step: 1, unit: '°C', init: 50 }, { n: 'Ack', k: 'pb', d: 'Alarm acknowledge' }, { n: 'Alarm', k: 'bit', d: 'Internal: alarm latched' }, { n: 'Acked', k: 'bit', d: 'Internal: alarm acknowledged' }, { n: 'Beacon', k: 'out', d: 'Flashing beacon', icon: 'lamp' }, { n: 'Horn', k: 'out', d: 'Alarm horn', icon: 'horn' }],
      model: ['GRT(TT01,90)OTL(Alarm)', 'XIC(Alarm)XIC(Ack)OTL(Acked)', 'XIC(Ack)LEQ(TT01,90)[OTU(Alarm),OTU(Acked)]', 'XIC(Alarm)XIO(Acked)OTE(Horn)', 'XIC(Alarm)XIO(T_Off.DN)TON(T_On,1)', 'XIC(T_On.DN)TON(T_Off,1)', 'XIC(Alarm)XIO(T_On.DN)OTE(Beacon)'],
      notes: ['Latch on high temperature.', 'Remember the acknowledgement.', 'Clear only when healthy AND acknowledged.', 'Horn until acknowledged.', 'Flasher timer 1 (on time).', 'Flasher timer 2 (off time) — its .DN resets timer 1.', 'Beacon on while timer 1 is still timing.'],
      explain: 'T_On times for 1 s (beacon on); when done, T_Off times for 1 s (beacon off); T_Off.DN breaks T_On\'s rung, resetting both, and the cycle repeats.',
      hints: ['GRT(TT01,90) → OTL(Alarm). Unlatch only with Ack AND LEQ(TT01,90).', 'Horn = Alarm AND NOT Acked, where Acked is latched by Ack.', 'Flasher: XIC(Alarm) XIO(T_Off.DN) → TON T_On 1 s; XIC(T_On.DN) → TON T_Off 1 s; Beacon = XIC(Alarm) XIO(T_On.DN).'],
      tests: [
        { d: 'normal, 50 °C', set: { TT01: 50 }, run: 0.3, expect: { Horn: 0, Beacon: 0 } },
        { d: 'temperature rises to 95 °C', set: { TT01: 95 }, run: 0.3, expect: { Horn: 1, Beacon: 1 } },
        { d: '1 s later the beacon is off', run: 1, expect: { Beacon: 0 }, why: 'beacon should be on only while T_On is timing.' },
        { d: '1 s later the beacon is on again', run: 1, expect: { Beacon: 1 }, why: 'T_Off.DN must reset T_On so the flash repeats.' },
        { d: 'press Ack while still hot', set: { Ack: 1 }, run: 0.3, expect: { Horn: 0 } },
        { d: 'release Ack; cool to 80 °C', set: { Ack: 0, TT01: 80 }, run: 0.3, expect: { Horn: 0 } },
        { d: 'still latched until Ack is pressed again', run: 2, expect: {}, why: '' },
        { d: 'press Ack when healthy', set: { Ack: 1 }, run: 0.3, expect: { Beacon: 0, Horn: 0 }, why: 'unlatch Alarm with Ack AND LEQ(TT01,90).' },
        { d: 'release Ack', set: { Ack: 0 }, run: 1.5, expect: { Beacon: 0 } }
      ]
    }
  ];
})();
