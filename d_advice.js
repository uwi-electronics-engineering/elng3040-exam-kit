(() => { const R = String.raw;
window.FCS = {};
window.EXAM = {
  title: R`How the final is set, and how to score on each part`,
  lead: R`The December 2025 final is 2 hours with two compulsory sections. Section 1 [40] is six short theory and calculation questions; Section 2 [60] is one process design: a P&ID [15] and an Allen-Bradley ladder program [45]. Earlier finals (2019, 2021, 2023, May 2024) use the same question types with slightly different marks, so every past paper in this kit is practice for your paper.`,
  parts: [
    { q: R`Section 1: theory and calculations`, m: R`40 marks`, b: [
      R`Expect: the 4–20 mA loop [10], a scaling calculation [8–10], temperature class and IP rating [4–5], HART [2–8], Profibus vs 4–20 mA [5–8], 3-phase overload [3–5]. Also possible: IEC 61131, single vs three-phase, noise and wiring practices, encoders, hazardous areas.`,
      { l: [R`For a "list and explain" question give each component a heading and one or two sentences.`, R`For calculations write the formula, substitute with units, and box the answer.`, R`For the cabinet question justify both the T-class and each IP digit.`] }],
      links: [['g', 'loop', '4–20 mA loop'], ['g', 'hart', 'HART and Profibus'], ['g', 'hazard', 'T-class and IP'], ['g', 'power', 'Overload sizing'], ['m', 'loop', 'Loop simulator']] },
    { q: R`Section 2A: the P&ID`, m: R`10–15 marks`, b: [
      R`Draw the process left to right with every tank, pump, valve and heat exchanger from the description, process lines with flow arrows, instrument bubbles with proper tags (FT01, LS01, TT01, TV/TIC if you add a control loop), the PLC/HMI, and signal lines of the correct type.`,
      { l: [R`Use the tag names from the paper; label anything you add.`, R`Add the 3-way divert valve and TT after a heat exchanger.`, R`Low-level switches at the bottom (outlet) of every tank whose pump must stop when empty.`] }],
      links: [['g', 'pid', 'P&ID guide'], ['m', 'symbols', 'Symbol Lab']] },
    { q: R`Section 2B: the ladder program`, m: R`30–45 marks`, b: [
      R`Marks are listed against each numbered function (e.g. 6, 4, 4, 2, 8, 4, 2), plus 10–15 marks for understanding, symbols, syntax, simplicity and functionality. Each function you get working is banked separately, so cover every one, even if some are rough.`,
      { l: [R`Steps with OTL/OTU, one output per rung, timers with .DN, counters reset at Start.`, R`Comment every rung with its function number.`, R`State assumptions (e.g. "HMI buttons momentary; TT01 is 4–20 mA scaled to °C").`] }],
      links: [['g', 'design', 'Design method'], ['g', 'ladder', 'Instructions'], ['m', 'ladder', 'Ladder Logic Lab'], ['t', 'f2512', 'December 2025 paper']] }
  ],
  plan: [{ tb: [[R`Day`, R`Do this`], [R`1`, R`Guides: automation basics, PLC/HMI/SCADA, IEC 61131. Flashcards for those topics.`], [R`2`, R`4–20 mA guide + simulator; do all five past-paper scalings by hand.`], [R`3`, R`HART/Profibus, hazardous areas, 3-phase. Learn the model answers.`], [R`4`, R`Ladder instructions + Ladder Lab exercises 1–5.`], [R`5`, R`Design method; attempt the Dec 2025 Section 2 under time, then compare with the solution.`], [R`6`, R`Two mock papers under exam conditions.`], [R`7`, R`Remaining past papers' Section 2; cheat sheet; MCQ on weak topics.`]] }],
  after: [R`Re-do every Section 2 at least once without looking. The examiner reuses the same processes (juice blending appeared in 2023 and 2025).`]
};
window.ADVICE = {
  title: R`Exam technique for ELNG3040`,
  lead: R`This paper rewards preparation more than inspiration. The theory repeats, the calculations repeat, and the ladder question always follows the same pattern. These tips are about turning that into marks.`,
  tips: [
    { t: R`Read Section 2 first, all of it`, b: [R`Spend 5 minutes underlining every device and every number (volumes, times, temperatures, litres per pulse). Then write your I/O list. Everything after that is quicker.`] },
    { t: R`Bank the easy Section 1 marks`, b: [R`The 4–20 mA loop, HART and IEC 61131 answers are memorised definitions. Write them in full sentences with the key words (live zero, 10 % above total drop, Bell 202, FSK, five languages).`] },
    { t: R`Show the method on every calculation`, b: [R`Write $I = 4 + \frac{16}{span}(x - LRV)$ before numbers. With a negative lower range the intercept is not 4: the formula form protects you.`] },
    { t: R`Draw the P&ID neatly with matching tags`, b: [R`The same tags in the P&ID and the ladder is what "properly reference it" means. Use a ruler; use correct line types; label every bubble.`] },
    { t: R`Write ladder as steps`, b: [R`One latched bit per step, one rung per output. It is simple, which is literally a marking criterion, and it makes partial credit easy to award.`] },
    { t: R`Comment and state assumptions`, b: [R`One line above each rung ("Function 5: divert if TT01 ≥ 10 °C") and a short assumptions box (max 20 words in the mid-semester papers).`] },
    { t: R`Check the classic mistakes`, b: [{ l: [R`HMI stop = XIO.`, R`No output coil used twice.`, R`Timers in the right units; counters reset.`, R`"Not less than" = GEQ.`, R`Low-level switch: XIC = product present.`] }] }
  ],
  budget: [
    [R`0–10 min`, R`Read the paper; I/O list and step list for Section 2`],
    [R`10–25 min`, R`P&ID (15 marks)`],
    [R`25–75 min`, R`Ladder program (45 marks), function by function`],
    [R`75–115 min`, R`Section 1 (40 marks): about 1 minute per mark`],
    [R`Last 5 min`, R`Check tags, units, rung comments`]
  ],
  links: [
    [R`Rockwell Automation Literature Library (Logix 5000 instruction set reference)`, 'https://literature.rockwellautomation.com/'],
    [R`PLCLogix / LogixPro style simulators for extra ladder practice`, ''],
    [R`ISA-5.1 symbols summary (search "ISA 5.1 instrumentation symbols and identification")`, '']
  ]
};
})();
