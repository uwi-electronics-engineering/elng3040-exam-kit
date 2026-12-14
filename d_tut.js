window.SIMTUT = (() => { const R = String.raw; return {
symbols: { what: R`Every symbol in the lecture slides in one place: ladder instructions (XIC, XIO, OTE, OTL, OTU, TON, CTU, compares), ISA instrument bubbles, P&ID line types, process equipment and the 3-phase electrical symbols. You explore them first, then test yourself by dragging each symbol onto its name and building instrument tags letter by letter. This is the part of Section 2 that earns easy marks when you draw the P&ID.`,
  controls: [
    [R`**Explore / Match game / Tag builder**`, R`The three modes along the top. Explore teaches, Match game tests you on recognising symbols, and Tag builder tests you on ISA tag letters (LIT, FIC, TT and so on) and on which bubble goes with which location.`],
    [R`**Category buttons**`, R`Pick ladder, ISA bubbles, line types, equipment, electrical, **control symbology** (tags, primary devices, I/P, the DI/DO/AI/AO I/O symbols) or **valves & actuators** (gate, globe, ball, butterfly, check, relief, fail-open/fail-closed...). In the Match game the round only uses symbols from that category, so you can drill one family at a time.`],
    [R`**Symbol tiles (Explore)**`, R`Tap a tile to open its card: what it means, where it shows up on the exam, and a common trap. Ladder symbols also get a small **live rung**: flip the A and B switches (or drag the value slider for compare blocks) and watch power flow turn orange through the rung.`],
    [R`**Listen**`, R`Reads the selected symbol's card aloud in the voice you chose.`],
    [R`**Dragging (Match game)**`, R`Press and hold a symbol on the left and drop it in the box next to its name (on a phone, tap a symbol, then tap the box). **Check** marks each box green or red and keeps a running score; **New round** shuffles new symbols in.`],
    [R`**Letter tiles and bubbles (Tag builder)**`, R`Drag the letters into the four slots in order (first letter = what is measured, then modifiers and functions) and drag the right bubble (field, main panel, auxiliary panel, behind the panel, HMI, PLC) into the large slot. The ISA letter legend underneath is there if you get stuck.`]
  ],
  tries: [
    R`In **Explore → Ladder**, open **XIO**. Turn input A on and off: the contact passes power only when the bit is **0**. That is the opposite of what most students expect, and it is why a normally-closed Stop button is programmed with **XIC**.`,
    R`Open **TON** and hold its input on. Watch the accumulator climb to the preset and **.DN** go true; release it and the timer resets to zero. Compare with **RTO**, which keeps its count.`,
    R`In **Explore → ISA bubbles**, compare the field bubble, main-panel bubble (single line) and auxiliary-panel bubble (double line). These three come up in every final.`,
    R`Play one **Match game** round on line types. Signal lines (pneumatic, electrical, data link, capillary) are easy to mix up and each is worth marks on the P&ID.`,
    R`In **Explore → Control symbology**, open **Tag anatomy** and **PDIT 1703**, then compare **PI, PT and PIT**: indicate only, transmit only, both. Then open **Valve & actuator symbols** and compare **FC** with **FO**.`,
    R`In **Tag builder**, build **LIT 021** and **PDIT 1703**. Say the meaning aloud as you build: level indicating transmitter, pressure-differential indicating transmitter.`
  ] },
ladder: { what: R`A working Allen-Bradley style PLC you program by drag and drop. Each exercise is a small industrial problem (a motor starter, a tank filler, a conveyor counter, duty/standby pumps, a batch mixer). You build the rungs, press **Run**, operate the push buttons and switches, and watch the program scan just like a real ControlLogix. **Check my answer** runs automatic tests on your logic and tells you exactly which behaviour fails.`,
  controls: [
    [R`**Exercise list**`, R`Choose a problem. The brief explains the plant in plain words, and the **I/O list** tells you every tag you may use: inputs (push buttons, switches, sensors), outputs (motors, valves, lamps) and internal bits. Your work on each exercise is saved in this browser.`],
    [R`**Instruction palette**`, R`The bar along the top (it follows you as you scroll). Drag a contact (**XIC**, **XIO**, **ONS**), a compare (**GRT**, **LES**, **GEQ**...), or an output (**OTE**, **OTL**, **OTU**, **TON**, **TOF**, **RTO**, **CTU**, **RES**) onto a rung. Inputs go in the left-hand grid; outputs go in the right-hand column. **WIRE** is a plain piece of wire used to stretch a branch.`],
    [R`**Branches**`, R`The two rows under each rung are branch rows. Anything placed under the main row is wired in **parallel** (OR). A seal-in contact goes directly under the Start button. Branch blocks must start and end in the same columns as the cells above them.`],
    [R`**Tag chips**`, R`Drag a tag (for example Start, Stop, Motor) onto an instruction to name it, or drag it onto an empty cell to drop in a new XIC with that tag already set. **+ new tag** adds your own internal bit.`],
    [R`**Tapping an instruction**`, R`Opens a small editor: change the tag, set the timer or counter **preset** (timers are in seconds) or the compare value, read what the instruction does, or delete it. You can also drag it onto the 🗑 bin.`],
    [R`**Run / Reset values / Speed**`, R`Run starts the scan. Press the blue push buttons (they act only while held, like real momentary buttons), flip switches, drag analogue sliders, and watch outputs light up and timers fill. ×10 and ×60 speed up time so a 5-minute timer finishes in seconds.`],
    [R`**Check my answer / Hint / Load model answer**`, R`Check runs every test case from a clean start and reports pass or fail with the reason. Hint gives one nudge at a time. Model answer shows a correct program with comments for each rung. **Show as Studio 5000 text** prints your rungs in the neutral text format.`]
  ],
  tries: [
    R`Open **Exercise 1 (motor start/stop)**. Drag an **XIC** into the first cell and give it the tag Start, then an **XIO** with tag Stop, then an **OTE** Motor in the output column. Run it: the motor runs only while you hold Start. Press **Check my answer** and read which test fails.`,
    R`Add the **seal-in**: drag an XIC onto the branch row under Start and give it the tag Motor. Run the PLC, tap Start, let go: the motor stays on. Press Stop and it drops out.`,
    R`In the **tank** exercise, run the plant view and watch the level rise. Use the high and low level switches to latch and unlatch the inlet valve with **OTL** and **OTU**.`,
    R`In the **count** exercise, wire the photo-eye into a **CTU** with preset 10. Set speed ×10, run it, and watch **C1.ACC** climb until **C1.DN** stops the conveyor. Then add a **RES** rung for the reset button.`,
    R`When you are stuck, press **Hint** once, try again, and only then press **Load model answer**. Read the comment above each rung and compare with yours.`
  ] },
loop: { what: R`A live 4–20 mA current loop: sensor and transmitter, 24 V supply, the wiring, and the PLC analogue input. It shows the straight-line scaling the exam asks for every year, with the full working written out for any range.`,
  controls: [
    [R`**Lower / upper range value**`, R`The process values that correspond to 4 mA and 20 mA. Type any range, including negative ones like −50 to 50 °C.`],
    [R`**Process value / loop current sliders**`, R`Move either one; the other follows. The graph and the working update together, so you can read a mA value from a process value or the other way round.`],
    [R`**Past-paper buttons**`, R`Load the exact numbers from the 2019, 2021, 2023, 2024 and 2025 finals so you can check your answers.`],
    [R`**Break the wire**`, R`Simulates a broken loop. The current falls to 0 mA, below the live zero, and the PLC flags a fault.`]
  ],
  tries: [
    R`Load **2024** and confirm that −10 °C on a −50 to 50 °C transmitter gives **10.4 mA**. Follow the three lines of working.`,
    R`Load **2021** and see why 9 mA reads **−7.5 °C**, not a positive number.`,
    R`Press **Break the wire** and read why 4 mA (not 0 mA) is used for the bottom of the range.`
  ] },
pid: { what: R`A heater under PID control. You change Kp, Ki and Kd and see the step response and the effect of a load disturbance, with overshoot, rise time, settling time and steady-state error measured for you.`,
  controls: [
    [R`**Kp, Ki, Kd sliders**`, R`Proportional reacts to the present error, integral to the accumulated past error (it removes offset), derivative to how fast the error is changing (it damps overshoot).`],
    [R`**Preset buttons**`, R`Jump to typical cases: P only (offset), PI, a well-tuned PID, too much integral, Kp too high, and an over-damped loop.`],
    [R`**Load disturbance**`, R`At 40 s a sudden heat loss hits the process. Watch how each controller fights back.`]
  ],
  tries: [
    R`Press **P only**: the PV never reaches the set point. That gap is the **steady-state error**. Now raise Ki and watch it disappear.`,
    R`Press **Too much Ki**: big overshoot and slow oscillation. Add Kd and see it calm down.`,
    R`Press **Kp too high**: the response rises fast but rings. Check the table in the PID guide: raising Kp shortens rise time, increases overshoot and reduces (but never removes) offset.`
  ] },
encoder: { what: R`An incremental encoder (slotted disc, A and B channels 90° apart, Z index pulse) and a 4-bit absolute encoder (Gray-code or binary disc) turning in real time, with the pulse trains, direction, count and resolution worked out.`,
  controls: [
    [R`**Incremental / Absolute**`, R`Switch between the two encoder types.`],
    [R`**Slots per rev and 1X/2X/4X**`, R`Set the pulses per revolution and the decoding. 4X counts every edge of A and B, so resolution is four times the slot count.`],
    [R`**Speed**`, R`Negative speed reverses the disc. Watch which channel leads.`],
    [R`**Gray code / Natural binary**`, R`Change the code printed on the absolute disc and compare how many bits change between neighbouring sectors.`]
  ],
  tries: [
    R`Reverse the speed and watch B start leading A. That is how the PLC knows the direction.`,
    R`Set 8 slots and 4X: confirm 32 counts per revolution, so 11.25° per count.`,
    R`On the absolute disc, switch to binary and stop at the 7 → 8 boundary: all four bits change at once. Switch back to Gray: only one bit changes.`
  ] },
motor: { what: R`Three-phase supply waves plus the motor calculator used in Section 1: horsepower to watts, full-load current from P = √3·V·I·cos θ, and the overload setting at 1.25 × FLA. Star and delta connections are drawn with their voltage and current relationships.`,
  controls: [
    [R`**HP, line voltage, power factor**`, R`The nameplate values. The working on the right updates line by line.`],
    [R`**Star / Delta**`, R`Shows how phase voltage and phase current relate to line values for each connection.`],
    [R`**Past-paper buttons**`, R`Load the 2023, 2024 and 2025 overload questions.`]
  ],
  tries: [
    R`Load **2025** (10 HP, 380 V, pf 0.89) and check FLA ≈ 12.73 A and overload ≈ 15.9 A.`,
    R`Switch to **Star** with 415 V and read the phase voltage: 240 V, the household single-phase supply.`,
    R`Lower the power factor and watch the current rise for the same horsepower. That is why poor power factor costs money.`
  ] },
hazard: { what: R`A selector for the cabinet questions on every final: pick the maximum surface temperature, the dust and water exposure, corrosion and any flammable gas, and it gives the temperature class, the IP code and the NEMA type, with the reasoning.`,
  controls: [
    [R`**Max surface temperature**`, R`In °F, as the exams state it. The matching T-class row lights up in the table and the °C conversion is shown.`],
    [R`**Dust / Water**`, R`The two IP digits. The descriptions are the ones from the lecture table.`],
    [R`**Corrosive / Flammable gas**`, R`Add NEMA 4X for corrosion and NEMA 7 (Class I) for gases, with the gas group.`],
    [R`**Past-paper buttons**`, R`Load the 2019, 2024 and 2025 scenarios.`]
  ],
  tries: [
    R`Load **2019** (315 °F): the answer is **T3**, because T3 allows up to 392 °F while T4 only allows 275 °F.`,
    R`Load **2024** (hydrogen, 180 °F): T6, Group B, NEMA 7.`,
    R`Slide the temperature from 100 °F to 900 °F and watch the class step from T6 up to T1. Note that a higher T number means a **cooler** limit.`
  ] }
}; })();
