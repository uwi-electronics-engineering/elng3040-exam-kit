(() => { const R = String.raw; const M = window.MCQ = [];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const q = (t, qq, o, sol) => { o = o.filter((x, i) => o.indexOf(x) === i && (i === 0 || x !== o[0])).slice(0, 4); const idx = o.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } M.push({ t, q: qq, opts: idx.map(i => o[i]), a: idx.indexOf(0), sol: [sol] }); };
const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString();
const A = 'Automation & PLCs', L = 'Ladder logic', P = 'P&ID & symbols', C = '4–20 mA', W = '3-phase & motors', N = 'Networks, HART & Profibus', E = 'Encoders', Z = 'Hazardous areas', K = 'PID & noise';

/* ---- Automation & PLCs ---- */
q(A, R`Industrial automation is best described as`, [R`using control systems and IT to run processes and machinery in place of a human`, R`using machines to help workers lift heavy loads`, R`replacing analogue meters with digital ones`, R`programming robots in C`], R`It is the step beyond mechanisation: control systems plus IT handle the process so a human is replaced, not just assisted.`);
q(A, R`Which level of the automation hierarchy executes the control program in real time?`, [R`Control level (PLC)`, R`Supervisor level (industrial PC)`, R`Field level (sensors)`, R`Enterprise level`], R`The PLC sits at the control level; the supervisor level visualises and sets parameters; the field level measures and acts.`);
q(A, R`Process visualisation and parameterisation are the main purpose of the`, [R`supervisor level`, R`control level`, R`field level`, R`I/O card`], R`The supervisor-level PC runs SCADA/HMI software for visualisation and parameter changes.`);
q(A, R`In what order does a PLC scan?`, [R`read inputs → input table → solve logic → output table → write outputs`, R`solve logic → read inputs → write outputs`, R`write outputs → read inputs → solve logic`, R`read inputs → write outputs → solve logic`], R`The inputs are frozen in the input table, the program is solved, then the outputs are written.`);
q(A, R`A PLC with 400 I/O points is classed as`, [R`medium`, R`micro`, R`small`, R`very large`], R`Medium covers 64–1024 I/O. Micro ≤ 32, small 32–128.`);
q(A, R`Which is NOT part of the PLC CPU section according to the lecture?`, [R`Output card`, R`Power supply`, R`Memory`, R`Communication interface`], R`The CPU has power supply, communication interface, memory and processor. Output cards belong to the I/O interface.`);
q(A, R`Which system is defined by long-distance communication with RTUs and a master station?`, [R`SCADA`, R`DCS`, R`HMI`, R`ASi`], R`SCADA is data-gathering oriented over long distances; DCS is process oriented with distributed controllers.`);
q(A, R`A DCS is mainly`, [R`process oriented, with controllers distributed near the equipment`, R`data-gathering oriented across a wide area`, R`a single PLC with an HMI`, R`a fieldbus standard`], R`DCS treats control of the process as its main task and performs sophisticated loop control.`);
q(A, R`A historian is`, [R`software that stores time-stamped data, events and alarms`, R`the operator who keeps the log book`, R`a backup PLC`, R`a type of encoder`], R`The historian accumulates data in a database used for trends and reports.`);
q(A, R`Which of these is an Allen-Bradley programming package?`, [R`RSLogix 5000 / Studio 5000`, R`TIA Portal`, R`Unity Pro`, R`DeltaV`], R`Allen-Bradley is Rockwell's brand; TIA Portal is Siemens, Unity Pro is Schneider, DeltaV is Emerson.`);
q(A, R`PLCs typically run on`, [R`24 V DC`, R`415 V AC`, R`5 V AC`, R`110 V DC only`], R`The lecture notes PLCs usually run on 24 V DC while heavy motors use single- or 3-phase AC.`);
q(A, R`Which is NOT one of the IEC 61131-3 languages?`, [R`C++`, R`Structured Text`, R`Sequential Function Chart`, R`Instruction List`], R`The five are LD, FBD, IL, ST and SFC.`);
q(A, R`Which IEC 61131-3 language is text-based and Pascal-like?`, [R`Structured Text`, R`Function Block Diagram`, R`Ladder Diagram`, R`Sequential Function Chart`], R`ST uses IF…THEN…END_IF style statements.`);
q(A, R`The best IEC 61131-3 language for describing a batch as steps and transitions is`, [R`Sequential Function Chart`, R`Instruction List`, R`Structured Text`, R`Ladder Diagram`], R`SFC is built from steps and transitions, like a flowchart of the sequence.`);
q(A, R`Why does a controller panel often contain a primary and a secondary controller?`, [R`So the backup takes over if the active one fails`, R`To double the I/O count`, R`One runs ladder and the other runs ST`, R`To share the scan time`], R`Redundancy prevents loss of control and costly downtime.`);

/* ---- Ladder ---- */
q(L, R`XIC(Tag) is true when`, [R`Tag = 1`, R`Tag = 0`, R`Tag changes`, R`always`], R`Examine If Closed checks for a 1.`);
q(L, R`An HMI Stop button is momentary and normally open (1 only while pressed). In the run rung it should be`, [R`XIO(Stop)`, R`XIC(Stop)`, R`OTE(Stop)`, R`ONS(Stop)`], R`The rung must be true while Stop is NOT pressed (Stop = 0), so XIO.`);
q(L, R`A hard-wired normally closed stop push button is wired to an input. It should be programmed as`, [R`XIC`, R`XIO`, R`OTL`, R`ONS`], R`An NC button gives 1 when not pressed, so the rung must be true when the bit is 1: XIC. This is also fail-safe (a broken wire stops the machine).`);
q(L, R`In the rung [XIC(Start),XIC(Motor)]XIO(Stop)OTE(Motor), the XIC(Motor) contact is the`, [R`seal-in (holding) contact`, R`interlock`, R`one-shot`, R`overload`], R`It keeps the rung true after Start is released.`);
q(L, R`Start and Stop are both pressed in the seal-in rung above. The motor`, [R`stops (Stop wins)`, R`runs (Start wins)`, R`toggles`, R`depends on the scan`], R`XIO(Stop) is in series with the whole branch, so the rung is false.`);
q(L, R`A TON with preset 600 s is enabled for 400 s and then its rung goes false. Its accumulator becomes`, [R`0`, R`400`, R`600`, R`200`], R`A TON resets when its rung goes false. Only an RTO would keep 400.`);
q(L, R`Which timer keeps its accumulated value when its rung goes false?`, [R`RTO`, R`TON`, R`TOF`, R`CTU`], R`The retentive timer holds its time until a RES.`);
q(L, R`To run a mixer DURING a 5-minute TON (T_Mix) and stop it after, use`, [R`XIC(T_Mix.TT)OTE(Mixer)`, R`XIC(T_Mix.DN)OTE(Mixer)`, R`XIO(T_Mix.EN)OTE(Mixer)`, R`XIC(T_Mix.ACC)OTE(Mixer)`], R`.TT is true only while the timer is timing.`);
q(L, R`A TOF with preset 30 s: the rung goes from true to false. The .DN bit`, [R`stays on for 30 s, then turns off`, R`turns off immediately`, R`turns on after 30 s`, R`toggles every 30 s`], R`Off-delay: DN is on while true and for the preset time after the rung goes false.`);
q(L, R`A CTU's rung is held true for 10 seconds. The count increases by`, [R`1`, R`10`, R`200 (one per scan)`, R`0`], R`CTU counts false→true transitions only.`);
q(L, R`Flow meter FT01 gives one pulse per 100 L. The preset for 10,000 L is`, [R`100`, R`10`, R`1000`, R`10,000`], R`10,000 ÷ 100 = 100 pulses.`);
q(L, R`FT02 gives one pulse per 1000 L. The preset for 3,000 L is`, [R`3`, R`30`, R`300`, R`3000`], R`3000 ÷ 1000 = 3.`);
q(L, R`What clears a counter's accumulator?`, [R`RES`, R`OTU`, R`XIO`, R`TOF`], R`RES resets the ACC and DN of a timer or counter.`);
q(L, R`"Warning light if the temperature is not less than 10 °C" is`, [R`GEQ(TT01,10)OTE(Warn)`, R`GRT(TT01,10)OTE(Warn)`, R`LES(TT01,10)OTE(Warn)`, R`LEQ(TT01,10)OTE(Warn)`], R`Not less than 10 means ≥ 10.`);
q(L, R`Two series XIO contacts A and B driving an output implement`, [R`NOR`, R`NAND`, R`OR`, R`XOR`], R`NOT A AND NOT B = NOT(A OR B) = NOR.`);
q(L, R`Two parallel XIO contacts A and B driving an output implement`, [R`NAND`, R`NOR`, R`AND`, R`XNOR`], R`NOT A OR NOT B = NOT(A AND B) = NAND.`);
q(L, R`Why should an output not be driven by OTE in two different rungs?`, [R`The later rung overwrites the earlier one every scan`, R`The PLC will fault`, R`It doubles the current`, R`It is allowed and recommended`], R`Each OTE writes the bit; the last one solved wins. Put the conditions in parallel on one rung.`);
q(L, R`What does ONS do?`, [R`Passes power for one scan on a false→true transition`, R`Latches an output`, R`Counts pulses`, R`Delays the rung by one second`], R`A one-shot makes a held signal act like a single event.`);
q(L, R`In a step sequence, the cleanest way to move from step S1 to S2 is`, [R`the event latches S2, and S2 unlatches S1`, R`OTE S2 and OTE S1 in the same rung`, R`use a TOF on S1`, R`reset the PLC`], R`This keeps exactly one step active.`);
q(L, R`10 minutes as a Studio 5000 TON preset (ms) is`, [R`600 000`, R`600`, R`10 000`, R`60 000`], R`10 × 60 × 1000 = 600 000 ms.`);
q(L, R`A low-level switch outputs 24 V when product is present. "Stop P3 when the tank is empty" uses`, [R`XIC(LLS) in series with P3 (P3 only runs while product is present)`, R`XIO(LLS) in series with P3`, R`OTL(LLS)`, R`TON(LLS)`], R`With product present LLS = 1, so XIC(LLS) lets P3 run; when empty the rung breaks.`);
q(L, R`The operator enters litres on the HMI and FT01 pulses every 100 L. Which instruction turns litres into a counter preset?`, [R`DIV(HMI_L,100,Pulses)`, R`MOV(HMI_L,Pulses)`, R`MUL(HMI_L,100,Pulses)`, R`ADD(HMI_L,100,Pulses)`], R`Pulses = litres ÷ 100.`);
q(L, R`A 3-way divert valve sends product to the silo when energised. Which is the safe design?`, [R`Energise only when TT < 10 °C; de-energised returns product to the tank`, R`Energise when TT ≥ 10 °C`, R`Always energised during transfer`, R`Use a TOF on the valve`], R`If air or power fails the valve de-energises and warm product is recirculated, never stored.`);
q(L, R`In the duty/standby question, why use an RTO for the 200 s of syrup?`, [R`So the time already done is kept when P1 trips and P2 takes over`, R`Because TON cannot exceed 100 s`, R`So it resets at changeover`, R`RTO counts pulses`], R`The paper says P2 continues the process without restarting it.`);

/* ---- P&ID ---- */
q(P, R`In an instrument tag the FIRST letter shows`, [R`the measured variable`, R`the output function`, R`the location`, R`the loop number`], R`E.g. L in LIT = level.`);
q(P, R`LIT 021 is a`, [R`level indicating transmitter in loop 021`, R`level indicator and timer`, R`light indicator transmitter`, R`low-level interlock trip`], R`L = level, I = indicating, T = transmitter.`);
q(P, R`PDIT measures`, [R`a pressure difference`, R`pressure and density`, R`pressure at a point`, R`power demand`], R`D is the "differential" modifier after P.`);
q(P, R`TIC is a`, [R`temperature indicating controller`, R`temperature interlock contact`, R`time interval counter`, R`transmitter in control room`], R`T = temperature; I = indicating; C = controller.`);
q(P, R`The instrument that turns 4–20 mA into 3–15 psi for a control valve is tagged`, [R`?Y (e.g. FY, TY): relay/converter (I/P)`, R`?T`, R`?S`, R`?E`], R`Y = relay/compute/convert.`);
q(P, R`A circle with a single horizontal line is mounted`, [R`on the main control panel`, R`in the field`, R`on an auxiliary panel`, R`behind the panel`], R`Single line = primary location, accessible to the operator.`);
q(P, R`A circle with two horizontal lines is mounted`, [R`on an auxiliary (local) panel`, R`on the main panel`, R`in the field`, R`in a PLC`], R`Double line = auxiliary location.`);
q(P, R`A circle inside a square represents`, [R`a shared display/control (HMI or DCS screen)`, R`a PLC`, R`a computer function`, R`a field instrument`], R`Square + circle = shared display. Diamond in a square = PLC; hexagon = computer.`);
q(P, R`A pneumatic signal line is drawn as`, [R`a line with double slashes //`, R`a dashed line`, R`a line with small circles`, R`a sine wave`], R`Pneumatic = //; electrical = dashed; data link = circles; electromagnetic = waves.`);
q(P, R`A software / data link is drawn as`, [R`a line with small circles`, R`a dashed line`, R`a line with crosses`, R`a thick line`], R`Crosses are capillary tubes.`);
q(P, R`The diagram that shows only the general flow and major equipment is the`, [R`PFD`, R`P&ID`, R`ladder diagram`, R`single-line diagram`], R`The PFD is superordinate to the P&ID.`);
q(P, R`In the jacketed reactor P&ID, what does the TIC manipulate?`, [R`The steam valve TV (via TY), controlling heat to the jacket`, R`The feed pressure`, R`The product outlet valve`, R`The wireless PT`], R`TT → TIC → 4–20 mA → TY (I/P) → 3–15 psi → ATO steam valve.`);
q(P, R`"ATO" on a control valve means`, [R`air to open (fails closed)`, R`automatic timer operated`, R`air to off`, R`analogue transmitter output`], R`An air-to-open valve closes when air is lost.`);

/* ---- 4–20 mA ---- */
const sc = [[0, 100, '%', 9, 'mA'], [125, 500, 'bar', 350, 'pv'], [-120, 240, '°C', 9, 'mA'], [-20, 100, 'mS/m', 14, 'mA'], [-50, 50, '°C', -10, 'pv'], [-20, 30, '°C', 5, 'pv'], [0, 50, 'ft', 25, 'pv'], [0, 200, '°C', 8, 'mA'], [-40, 160, '°C', 12, 'mA'], [0, 10, 'bar', 7.5, 'pv'], [50, 250, 'L/min', 16, 'mA'], [-10, 90, '°C', 30, 'pv']];
for (const [lo, hi, u, v, k] of sc) {
  const span = hi - lo;
  if (k === 'mA') { const x = lo + (v - 4) / 16 * span; const w = [lo + v / 20 * span, lo + (v - 4) / 20 * span, (v - 4) / 16 * hi]; q(C, R`A transmitter is ranged ${lo} to ${hi} ${u}. The PLC reads ${v} mA. The process value is`, [f(x) + ' ' + u, ...w.map(y => f(y) + ' ' + u).filter(s => s !== f(x) + ' ' + u)].concat([f(lo + (v - 4) / 16 * span / 2) + ' ' + u, f(hi - (v - 4) / 16 * span) + ' ' + u]).slice(0, 6), R`$x = LRV + \frac{I-4}{16}\,span = ${lo} + \frac{${v}-4}{16}(${span}) = ${f(x)}$ ${u}.`); }
  else { const I = 4 + 16 * (v - lo) / span; const w = [16 * v / span + 4 === I ? 4 + 16 * v / hi + 1 : 16 * v / span + 4, 20 * (v - lo) / span, 16 * (v - lo) / span]; q(C, R`A transmitter is ranged ${lo} to ${hi} ${u}. What current does it send at ${v} ${u}?`, [f(I) + ' mA', ...[...new Set(w.map(y => f(y) + ' mA'))].filter(s => s !== f(I) + ' mA')].concat(['20 mA', '4 mA']).slice(0, 4), R`$m = 16/${span}$; $I = 4 + \frac{16}{${span}}(${v} - (${lo})) = ${f(I)}$ mA.`); }
}
q(C, R`Which is NOT one of the five components of a 4–20 mA loop?`, [R`Encoder`, R`Transmitter`, R`Receiver`, R`DC power supply`], R`Sensor, transmitter, power supply, loop, receiver.`);
q(C, R`The loop power supply must be at least`, [R`10 % greater than the total voltage drop`, R`equal to 20 mA × 250 Ω`, R`twice the transmitter voltage`, R`230 V AC`], R`Lecture rule: ≥ 10 % above the drop of transmitter, receiver and wire.`);
q(C, R`The PLC reads 0 mA from a 4–20 mA transmitter. Most likely`, [R`a broken wire or failed transmitter`, R`the process is at its minimum`, R`the process is at its maximum`, R`the transmitter is in calibration mode`], R`The live zero is 4 mA; 0 mA means a fault.`);
q(C, R`A 250 Ω receiver resistor converts 4–20 mA to`, [R`1–5 V`, R`0–10 V`, R`4–20 V`, R`0.4–2 V`], R`V = IR: 0.004 × 250 = 1 V, 0.020 × 250 = 5 V.`);
q(C, R`Why is current used instead of voltage for long signal runs?`, [R`Current is unchanged by wire resistance and less affected by noise`, R`Current is cheaper to generate`, R`Voltage cannot be measured by a PLC`, R`Current carries digital data`], R`In a series loop the same current flows everywhere.`);
q(C, R`For a −20 to 30 °C transmitter written as y = mx + b, b equals`, [R`10.4 mA`, R`4 mA`, R`0.32 mA`, R`20 mA`], R`$b = 4 - m \cdot LRV = 4 - 0.32(-20) = 10.4$.`);

/* ---- 3-phase ---- */
const ol = [[5, 220, 0.89], [15, 400, 0.85], [10, 380, 0.89], [7.5, 415, 0.85], [20, 460, 0.9], [3, 230, 0.8]];
for (const [hp, V, pf] of ol) { const I = hp * 746 / (Math.sqrt(3) * V * pf); q(W, R`A 3-phase motor is ${hp} HP, ${V} V, pf ${pf}. Using 1.25 × FLA, the overload setting is about`, [f(I * 1.25, 1) + ' A', f(I, 1) + ' A', f(hp * 1000 / (Math.sqrt(3) * V * pf) * 1.25, 1) + ' A', f(hp * 746 / (V * pf) * 1.25, 1) + ' A'], R`$I_{FL} = \frac{${hp} \times 746}{\sqrt3 \times ${V} \times ${pf}} = ${f(I)}$ A; overload $= 1.25 \times ${f(I)} = ${f(I * 1.25)}$ A.`); }
q(W, R`In a 415/240 V star system, 240 V is`, [R`the line-to-neutral (phase) voltage`, R`the line-to-line voltage`, R`the delta voltage`, R`the DC bus voltage`], R`$V_L = \sqrt3 V_{ph}$: 415 = 1.732 × 240.`);
q(W, R`Which statement about 3-phase power is true?`, [R`Total power never falls to zero`, R`It needs more copper than single-phase for the same power`, R`It has only two wires`, R`Each phase is 90° apart`], R`Phases are 120° apart and power is constant.`);
q(W, R`A delta connection has`, [R`no neutral and V_line = V_phase`, R`a neutral and V_line = √3 V_phase`, R`I_line = I_phase`, R`only two phases`], R`Delta: no neutral, line voltage equals phase voltage, line current is √3 × phase current.`);
q(W, R`In the motor control circuit the overload relay's NC contact is wired`, [R`in series with the contactor coil`, R`in parallel with the motor`, R`in the PE conductor`, R`across the circuit breaker`], R`An overload opens the contact and drops out the contactor.`);
q(W, R`The device that protects a motor's cables from short circuits and allows safe isolation is the`, [R`circuit breaker / isolator`, R`contactor`, R`overload relay`, R`VFD encoder`], R`The overload protects against sustained over-current; the breaker handles short circuits.`);
q(W, R`A 4-pole motor on a VFD at 30 Hz has a synchronous speed of`, [R`900 rpm`, R`1500 rpm`, R`1800 rpm`, R`450 rpm`], R`$n_s = 120f/p = 120 × 30/4 = 900$ rpm.`);
q(W, R`Which is a VFD braking method?`, [R`Dynamic braking with a braking resistor`, R`Star-delta braking`, R`Gray-code braking`, R`Token braking`], R`Also DC injection and regenerative braking.`);
q(W, R`1 HP equals`, [R`746 W`, R`1000 W`, R`550 W`, R`736 kW`], R`Use 746 W in the overload calculation.`);

/* ---- Networks ---- */
q(N, R`HART carries digital data by`, [R`FSK superimposed on the 4–20 mA signal`, R`replacing the 4–20 mA signal`, R`a separate fibre`, R`radio only`], R`Bell 202 FSK tones ride on the analogue current.`);
q(N, R`In HART, logic 1 and logic 0 are`, [R`1200 Hz and 2200 Hz`, R`2200 Hz and 1200 Hz`, R`50 Hz and 60 Hz`, R`4 mA and 20 mA`], R`Bell 202: 1200 Hz = 1, 2200 Hz = 0.`);
q(N, R`Why does HART not disturb the 4–20 mA reading?`, [R`The FSK signal averages to zero`, R`It is sent only at night`, R`It uses a separate pair`, R`It is filtered out by the transmitter`], R`A sine wave has zero average value.`);
q(N, R`HART was developed by`, [R`Rosemount`, R`Modicon`, R`Siemens`, R`Allen-Bradley`], R`Modicon developed Modbus.`);
q(N, R`Profibus PA differs from DP because PA`, [R`supports intrinsic safety and bus-powered process instruments`, R`is faster`, R`uses Ethernet cable`, R`has no master`], R`PA is the process-automation extension of DP.`);
q(N, R`Which is an advantage of Profibus over 4–20 mA?`, [R`Many devices and diagnostics on one cable`, R`No configuration is ever needed`, R`It is analogue, so no conversion`, R`It cannot be affected by any fault`], R`Less wiring, more data, remote configuration and diagnostics.`);
q(N, R`Profibus cable is normally`, [R`purple`, R`blue`, R`yellow flat`, R`green/yellow`], R`Blue identifies intrinsically safe wiring; yellow flat is ASi.`);
q(N, R`Modbus supports up to how many slaves?`, [R`247`, R`32`, R`124`, R`1024`], R`One master and up to 247 slaves.`);
q(N, R`In Modbus, a transaction can be started by`, [R`only the master`, R`any slave`, R`the slave with the lowest address`, R`whoever detects no carrier`], R`Master/slave: only the master initiates.`);
q(N, R`Modbus holding registers start at address`, [R`40001`, R`00001`, R`10001`, R`30001`], R`Coils 0xxxx, inputs 1xxxx, input registers 3xxxx, holding registers 4xxxx.`);
q(N, R`RS-485 is preferred in noisy plants because it is`, [R`balanced (differential)`, R`single-ended`, R`full duplex`, R`optical`], R`Common-mode noise appears on both wires and cancels.`);
q(N, R`RS-232 operates in`, [R`full duplex`, R`half duplex`, R`simplex`, R`token passing`], R`RS-485 and Modbus are half duplex.`);
q(N, R`Most industrial protocols use which OSI layers?`, [R`Physical, data link, application`, R`All seven`, R`Network and transport only`, R`Session, presentation, application`], R`The reduced 3-layer model gives fast, simple messaging.`);
q(N, R`Which OSI layer routes messages between networks?`, [R`Network (3)`, R`Data link (2)`, R`Transport (4)`, R`Session (5)`], R`Network layer = optimum routing.`);
q(N, R`Ethernet's CSMA/CD is described as`, [R`probabilistic: no guaranteed delivery time`, R`deterministic`, R`token based`, R`master/slave`], R`Token passing is the deterministic alternative.`);
q(N, R`A device that connects networks using DIFFERENT protocols is a`, [R`gateway`, R`router`, R`repeater`, R`hub`], R`A router links networks with the same protocol.`);
q(N, R`ASi carries power and data on`, [R`the same two wires`, R`four wires`, R`fibre`, R`Ethernet Cat 6`], R`The flat yellow 2-wire cable carries both.`);
q(N, R`EtherNet/IP was created by`, [R`Allen-Bradley and ODVA`, R`Siemens`, R`Modicon`, R`Rosemount`], R`"IP" here means Industrial Protocol.`);
q(N, R`Maximum length of a 10Base-T node cable is`, [R`100 m`, R`1200 m`, R`15 m`, R`500 m`], R`RS-485 reaches 1200 m.`);

/* ---- Encoders ---- */
q(E, R`An incremental encoder determines direction by`, [R`which of channels A and B rises first`, R`the Gray code`, R`the index pulse width`, R`the supply voltage`], R`A and B are 90° apart (quadrature).`);
q(E, R`Why does an incremental encoder need a homing sequence at power-up?`, [R`It only counts pulses from a reference position`, R`Its disc must warm up`, R`To calibrate the light source`, R`It outputs Gray code`], R`An absolute encoder does not need homing.`);
q(E, R`A 500-slot encoder with 4X decoding gives how many counts per revolution?`, [R`2000`, R`500`, R`1000`, R`125`], R`4 × 500.`);
q(E, R`An 8-track absolute encoder resolves`, [R`256 positions, 1.406° each`, R`8 positions, 45° each`, R`64 positions`, R`512 positions`], R`$2^8 = 256$; 360/256 = 1.406°.`);
q(E, R`The main advantage of Gray code on an absolute encoder is`, [R`only one bit changes between adjacent positions`, R`it needs fewer tracks`, R`computers use it directly`, R`it gives direction`], R`So a transition error is at most one count.`);
q(E, R`Gray code 0100 converts to binary`, [R`0111 (7)`, R`0100 (4)`, R`0110 (6)`, R`1000 (8)`], R`b3 = 0, b2 = 0⊕1 = 1, b1 = 1⊕0 = 1, b0 = 1⊕0 = 1 → 0111.`);
q(E, R`Gray-to-binary conversion uses`, [R`XOR gates`, R`AND gates`, R`a counter`, R`a TON`], R`MSB copies; each next bit = previous binary bit XOR current Gray bit.`);
q(E, R`A 12-bit absolute encoder gives`, [R`4096 counts`, R`8192 counts`, R`1024 counts`, R`12 counts`], R`$2^{12} = 4096$.`);

/* ---- Hazardous ---- */
q(Z, R`Hydrogen belongs to`, [R`Class I Group B`, R`Class I Group D`, R`Class II Group E`, R`Class III`], R`A acetylene, B hydrogen, C ethylene, D gasoline.`);
q(Z, R`Grain dust belongs to`, [R`Class II Group G`, R`Class I Group C`, R`Class III`, R`Class II Group E`], R`E metal, F coal, G grain.`);
q(Z, R`A location where flammable vapour is present only after an equipment failure is`, [R`Division 2 / Zone 2`, R`Division 1 / Zone 0`, R`Zone 1`, R`non-hazardous`], R`Abnormal conditions only = Div 2 / Zone 2.`);
q(Z, R`Intrinsically safe apparatus suitable for Zone 0 is marked`, [R`Ex ia`, R`Ex ib`, R`Ex d`, R`Ex n`], R`ib is for Zone 1; d is flameproof; n non-sparking.`);
q(Z, R`Ex d protection means`, [R`a flameproof / explosion-proof enclosure`, R`pressurised with inert gas`, R`encapsulated in resin`, R`intrinsically safe`], R`It contains an internal explosion.`);
q(Z, R`Where are intrinsic safety barriers installed?`, [R`In the safe area, where wiring enters the hazardous area`, R`Inside the transmitter`, R`In Zone 0`, R`At the motor`], R`Excess energy is shunted to ground before it can reach the hazardous area.`);
q(Z, R`Equipment that reaches 315 °F maximum should be temperature class`, [R`T3`, R`T4`, R`T2`, R`T6`], R`T3 allows up to 392 °F; T4 only 275 °F.`);
q(Z, R`Equipment that reaches 220 °F maximum should be`, [R`T4`, R`T5`, R`T3`, R`T6`], R`T4 ≤ 275 °F; T5 ≤ 212 °F is too low.`);
q(Z, R`Equipment that reaches 180 °F maximum should be`, [R`T6`, R`T5`, R`T4`, R`T1`], R`T6 ≤ 185 °F.`);
q(Z, R`In IP65 the "6" means`, [R`dust tight`, R`protected from water jets`, R`immersion to 1 m`, R`protected from objects > 12 mm`], R`First digit = solids; 6 = dust tight. Second digit 5 = water jets.`);
q(Z, R`Which NEMA rating corresponds to IP65 with corrosion resistance?`, [R`4X`, R`7`, R`12`, R`3R`], R`NEMA 4X ≈ IP65; NEMA 7 is Class I hazardous.`);
q(Z, R`A Type X purge system`, [R`disconnects power if pressurisation fails (Div 1 → safe)`, R`only alarms`, R`reduces Div 2 to Div 1`, R`is for dust only`], R`Types Y and Z only alarm.`);
q(Z, R`Intrinsically safe wiring is usually identified by`, [R`blue cable`, R`purple cable`, R`red cable`, R`yellow flat cable`], R`Purple is Profibus.`);

/* ---- PID & noise ---- */
q(K, R`Which PID term removes steady-state error?`, [R`Integral`, R`Proportional`, R`Derivative`, R`None`], R`It keeps acting until the error is zero.`);
q(K, R`Which PID term mainly reduces overshoot?`, [R`Derivative`, R`Integral`, R`Proportional`, R`Feedforward`], R`It reacts to the rate of change of error.`);
q(K, R`Increasing Kp generally`, [R`shortens rise time but increases overshoot`, R`removes offset completely`, R`slows the response`, R`has no effect`], R`P alone always leaves some offset.`);
q(K, R`A response that returns as fast as possible without oscillating is`, [R`critically damped`, R`over-damped`, R`under-damped`, R`unstable`], R`Over-damped also does not oscillate, but is slower.`);
q(K, R`Cruise control going up a hill is an example of`, [R`a PID controller rejecting a disturbance`, R`an encoder`, R`an open-loop timer`, R`HART`], R`The controller raises engine power to restore the speed.`);
q(K, R`Which noise coupling requires a physical connection?`, [R`Impedance coupling`, R`Capacitive coupling`, R`Inductive coupling`, R`RF coupling`], R`Capacitive and inductive couple without contact.`);
q(K, R`Cable shields should be grounded`, [R`at one end only`, R`at both ends and every junction box`, R`never`, R`through the signal wire`], R`Grounding one end avoids ground loops (the notes' rule for signal shields).`);
q(K, R`When a signal cable must cross a power cable it should cross at`, [R`90°`, R`45°`, R`in parallel`, R`inside the same conduit`], R`Right angles minimise magnetic coupling.`);
q(K, R`Opto-isolators and noise filters are examples of`, [R`noise rejection designed into the device`, R`suppressing noise at the source`, R`wiring practices`, R`grounding`], R`The three ways: suppress at source, prevention, built-in rejection.`);
q(K, R`Which is a typical source of impedance-coupled noise?`, [R`Phase-angle-fired SCRs (VFDs)`, R`A thermocouple`, R`An encoder`, R`A fibre-optic link`], R`Also contactors, motor starters, power tools, HID lamps.`);
})();
