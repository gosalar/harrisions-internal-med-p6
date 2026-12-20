/* Widgets for ch265-s2: HFrEF drug therapy.
   Four tools: ADHF walkthrough (Table 265-1), dose-to-target calculator (Table 265-2),
   regimen walkthrough, therapy classifier. Every number and rule comes from the page text. */
Site.ready(() => {
  'use strict';
  const esc = (t) => Site.esc(String(t));

  /* ------------------------------------------------- decision walkthrough engine */
  function walkthrough(mountId, title, steps) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root || !steps.length) return;
    let i = 0;
    let score = 0;
    let firstTry = true;

    function renderStep() {
      const st = steps[i];
      firstTry = true;
      root.innerHTML =
        '<p class="w-note">Step ' + (i + 1) + ' of ' + steps.length + ' · score ' + score + '</p>' +
        '<div class="meter" aria-hidden="true" style="margin-bottom:10px"><i style="width:' + Math.round((i / steps.length) * 100) + '%"></i></div>' +
        '<p>' + esc(st.ctx) + '</p>' +
        '<p class="dw-q">' + esc(st.q) + '</p>' +
        '<div class="w-choices" role="group" aria-label="' + esc(title) + ' options">' +
          st.opts.map((o, k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + esc(o.t) + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn primary" data-next hidden>' + (i + 1 === steps.length ? 'See result' : 'Next step') + '</button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-next]');
      if (!box || !fb || !next) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-k]');
        if (!b) return;
        const o = st.opts[Number(b.dataset.k)];
        if (!o) return;
        Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
        fb.textContent = (o.ok ? '✓ Correct. ' : '✕ Not the best choice. ') + o.fb;
        if (o.ok) {
          if (firstTry) score += 1;
          next.hidden = false;
          Array.from(box.querySelectorAll('button')).forEach((x) => { x.disabled = true; });
          const sn = root.querySelector('.w-note');
          if (sn) sn.textContent = 'Step ' + (i + 1) + ' of ' + steps.length + ' · score ' + score;
        } else {
          firstTry = false;
        }
      });
      next.addEventListener('click', () => {
        i += 1;
        if (i >= steps.length) renderEnd(); else renderStep();
      });
    }

    function renderEnd() {
      root.innerHTML =
        '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + steps.length + '</span> decisions right on the first try' +
        '<p class="w-note" style="margin:6px 0 0">' + (score === steps.length ? 'Every step matched the book.' : 'Review the steps you missed in the sections above, then try again.') + '</p></div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn" data-restart>Start again</button></p>';
      const r = root.querySelector('[data-restart]');
      if (r) r.addEventListener('click', () => { i = 0; score = 0; renderStep(); });
    }
    renderStep();
  }

  walkthrough('w-adhf', 'ADHF', [
    { ctx: 'A patient with HFrEF is admitted with volume overload and congestion; blood pressure is preserved.',
      q: 'What is the first-line therapy?',
      opts: [
        { t: 'A loop diuretic', ok: true, fb: 'Diuretics are the first line of therapy in volume overload with congestion; bolus or continuous dosing may be used.' },
        { t: 'Dobutamine', ok: false, fb: 'Inotropes are for hypotension, end-organ hypoperfusion or shock states, not for congestion with preserved pressure.' },
        { t: 'Serelaxin', ok: false, fb: 'Serelaxin is not widely commercially available and was ineffective in confirmatory trials.' } ] },
    { ctx: 'You start intravenous loop diuretic. The patient takes furosemide at home.',
      q: 'Which statement about the initial dose (1 × versus 2.5 × the home dose) is correct?',
      opts: [
        { t: 'Low dose (1 × home dose) and high dose (2.5 × home dose) are equally effective, with a higher risk of renal worsening with the higher dose', ok: true, fb: 'That is the table’s statement. In severe congestion furosemide is used intravenously, and continuous infusion may be considered (not trial supported).' },
        { t: 'The 2.5 × dose is clearly more effective and equally safe', ok: false, fb: 'The two are equally effective; the higher dose carries a higher risk of renal worsening.' },
        { t: 'Only continuous infusion is effective', ok: false, fb: 'The table says bolus or continuous dosing may be used; continuous infusion is “not trial supported”.' } ] },
    { ctx: 'Gut congestion is suspected and the patient has not responded to oral furosemide.',
      q: 'Which loop diuretic has high bioavailability and can be given orally?',
      opts: [
        { t: 'Bumetanide, 0.5–5 mg daily', ok: false, fb: 'Bumetanide has intermediate bioavailability, although it can be used orally.' },
        { t: 'Torsemide, 10–100 mg daily', ok: true, fb: 'High bioavailability; anecdotally more effective in advanced HF states if furosemide is less bioavailable (gut congestion).' },
        { t: 'Furosemide, always intravenously', ok: false, fb: 'Furosemide is used intravenously in severe congestion, but the table points to torsemide when furosemide absorption is the problem.' } ] },
    { ctx: 'Despite loop diuretics the patient is still congested; serum bicarbonate is 29 mEq/L (alkalosis).',
      q: 'Which adjuvant diuretic is useful?',
      opts: [
        { t: 'Acetazolamide', ok: true, fb: 'Acetazolamide is useful in the presence of alkalosis (bicarbonate level >27 mEq/L).' },
        { t: 'Spironolactone', ok: false, fb: 'Spironolactone is useful in severe hypokalemia with normal renal function.' },
        { t: 'Metolazone with no extra monitoring', ok: false, fb: 'Metolazone is given in 2.5- to 10-mg doses; loop plus thiazide carries a risk of severe hypokalemia, so careful laboratory monitoring is advised.' } ] },
    { ctx: 'Pulmonary congestion with dyspnea; blood pressure is preserved.',
      q: 'Which vasodilator is the most common but often underdosed?',
      opts: [
        { t: 'Nitroglycerin, 10–20 μg/min up to 200 μg/min', ok: true, fb: 'Most common vasodilator but often underdosed; effective in higher doses. Cautions: headache, flushing, tolerance.' },
        { t: 'Nitroprusside, without an arterial line', ok: false, fb: 'Nitroprusside (0.3 titrated to 5 μg/kg per min) requires an arterial line for precise blood pressure titration, and carries thiocyanate toxicity in renal insufficiency (>72 h).' },
        { t: 'Ularitide at any blood pressure', ok: false, fb: 'Ularitide needs a baseline blood pressure >116 mmHg and caused excess hypotension and increased serum creatinine.' } ] },
    { ctx: 'Now the patient is hypotensive with end-organ hypoperfusion, is taking a β blocker, and has renal insufficiency.',
      q: 'Which inotrope fits best?',
      opts: [
        { t: 'Dobutamine at the usual dose', ok: false, fb: 'Dobutamine has variable efficacy in the presence of β blockers (higher doses are needed).' },
        { t: 'Milrinone, dose reduced and no initial bolus', ok: true, fb: 'Effectiveness is retained with β blockers; decrease the dose in renal insufficiency and avoid an initial bolus. Caution: hypotension, arrhythmia.' },
        { t: 'Levosimendan', ok: false, fb: 'The table says levosimendan should not be used in the presence of low blood pressure.' } ] }
  ]);

  walkthrough('w-pathway', 'regimen', [
    { ctx: 'New symptomatic HFrEF with congestion.',
      q: 'What comes first?',
      opts: [
        { t: 'A loop diuretic to relieve congestion, as a prelude to neurohormonal therapy', ok: true, fb: 'Diuretic therapy is typically required to remedy congestive symptoms before initiating and titrating neurohormonal therapy; loop agents are preferred.' },
        { t: 'Digoxin as the first drug', ok: false, fb: 'Digoxin is now late-line therapy for patients who remain profoundly symptomatic despite optimal blockade and volume control.' },
        { t: 'Verapamil to slow the heart', ok: false, fb: 'Verapamil and diltiazem may exert negative inotropic effects and destabilize patients; their use is discouraged.' } ] },
    { ctx: 'Congestion is relieved. The patient on an ACEI has developed cough.',
      q: 'What is the suitable alternative?',
      opts: [
        { t: 'An ARB', ok: true, fb: 'ARBs have comparable efficacy in noninferiority trials and suit patients intolerant to ACEIs because of cough or angioedema.' },
        { t: 'Stop all RAAS blockers', ok: false, fb: 'RAAS blockers are recommended for all patients with HFrEF regardless of symptom burden.' },
        { t: 'Add bosentan', ok: false, fb: 'The endothelin antagonist bosentan is associated with worsening HF in HFrEF.' } ] },
    { ctx: 'On an ACEI at target dose and a β blocker, the patient is still symptomatic. Blood pressure is adequate.',
      q: 'Which change is advocated by guidelines?',
      opts: [
        { t: 'Add aliskiren to the ACEI', ok: false, fb: 'In ATMOSPHERE, aliskiren plus enalapril gave more hyperkalemia, hypotension and worsening renal function, with no incremental benefit.' },
        { t: 'Add an ARB to the ACEI', ok: false, fb: 'In VALIANT this combination increased adverse events without added benefit; there is a ceiling of benefit of angiotensin inhibition.' },
        { t: 'Switch to an ARNI (sacubitril-valsartan)', ok: true, fb: 'PARADIGM-HF: 20% reduction in CV death or HF hospitalization and 16% in all-cause mortality versus enalapril; less hyperkalemia and renal worsening, more symptomatic hypotension.' } ] },
    { ctx: 'You are changing from the ACEI to the ARNI. There is no history of angioedema.',
      q: 'What gap is required after the last ACEI dose?',
      opts: [
        { t: 'No gap', ok: false, fb: 'Overlap of ACE and neprilysin inhibition raises the risk of angioedema (excess bradykinin).' },
        { t: '36 h', ok: true, fb: 'Patients transitioned from ACEIs should receive an ARNI only after a 36-h gap. A prior history of angioedema would contraindicate the ARNI.' },
        { t: '12 h', ok: false, fb: 'The book specifies a 36-h gap.' } ] },
    { ctx: 'A different patient has HFrEF but cannot tolerate any RAAS-based therapy because of hyperkalemia and renal insufficiency.',
      q: 'Which disease-modifying alternative do you choose?',
      opts: [
        { t: 'Hydralazine plus isosorbide dinitrate', ok: true, fb: 'It improves survival, less than ACEIs, and is preferred when RAAS therapy is not tolerated; the thrice-daily schedule limits adherence (A-HeFT: improved survival and HF admissions in self-identified African Americans on ACEI and β blocker).' },
        { t: 'ACEI plus ARB plus spironolactone', ok: false, fb: 'Guidelines discourage this triple combination because of hyperkalemia and renal dysfunction.' },
        { t: 'Moxonidine', ok: false, fb: 'The centrally acting sympatholytic moxonidine worsens outcomes in left HF.' } ] },
    { ctx: 'The patient is on an ARNI, a β blocker and an MRA, with or without diabetes.',
      q: 'Which agent completes the foundational therapy?',
      opts: [
        { t: 'An SGLT-2 inhibitor (dapagliflozin or empagliflozin 10 mg)', ok: true, fb: 'DAPA-HF (26%) and EMPEROR-Reduced (25%) showed benefit regardless of diabetes; consensus guidelines consider SGLT-2 inhibitors foundational.' },
        { t: 'Amlodipine', ok: false, fb: 'Amlodipine reduces blood pressure safely but does not affect morbidity, mortality or QOL.' },
        { t: 'Infliximab', ok: false, fb: 'Anti-TNF agents were unsuccessful and associated with worsening HF.' } ] },
    { ctx: 'Still symptomatic in sinus rhythm, with a residual heart rate of 78 beats/min on guideline-based ACEI/ARB/ARNI, β blocker and MRA.',
      q: 'Which agent do guidelines encourage you to consider?',
      opts: [
        { t: 'Ivabradine', ok: true, fb: 'Heart rate >70 beats/min in sinus rhythm after guideline therapy; it reduced CV death or HF hospitalization in SHIFT in proportion to heart rate reduction.' },
        { t: 'Digoxin', ok: false, fb: 'Digoxin reduces HF hospitalizations in sinus rhythm but not mortality, and is late-line therapy.' },
        { t: 'Diltiazem', ok: false, fb: 'Negative inotropic effects; discouraged in HFrEF.' } ] },
    { ctx: 'Recent hospitalization for worsening HF despite guideline-directed medical therapy; LVEF <45%, elevated natriuretic peptides.',
      q: 'What could be added, and what does it mainly reduce?',
      opts: [
        { t: 'Vericiguat; a modest 10% reduction, driven by HF hospitalization', ok: true, fb: 'VICTORIA (5050 patients): driven principally by HF hospitalization rather than cardiovascular death; well tolerated, awaiting regulatory review per the book.' },
        { t: 'Etanercept; a large reduction in mortality', ok: false, fb: 'Etanercept and infliximab have been unsuccessful and associated with worsening HF.' },
        { t: 'Dronedarone; fewer HF events', ok: false, fb: 'ANDROMEDA found increased mortality due to worsening HF with dronedarone.' } ] }
  ]);

  /* ---------------------------------------------------------- dose calculator */
  (function dose() {
    const root = document.querySelector('#w-dose .w-body');
    if (!root) return;
    // From Table 265-2: [name, group, mean daily dose in trials (mg), initiation, step (mg), unit freq, target low, target high]
    const D = [
      ['Lisinopril', 'ACEI', '4.5–33', '2.5–5 qd', 2.5, 'qd', 20, 35],
      ['Enalapril', 'ACEI', '17', '2.5 bid', 2.5, 'bid', 10, 20],
      ['Captopril', 'ACEI', '123', '6.25 tid', 6.25, 'tid', 50, 50],
      ['Trandolapril', 'ACEI', 'N/A', '0.5–1 qd', 0.5, 'qd', 4, 4],
      ['Losartan', 'ARB', '129', '50 qd', 25, 'qd', 150, 150],
      ['Valsartan', 'ARB', '254', '40 bid', 20, 'bid', 160, 160],
      ['Candesartan', 'ARB', '24', '4–8 qd', 4, 'qd', 32, 32],
      ['Eplerenone', 'MRA', '42.6', '25 qd', 25, 'qd', 50, 50],
      ['Spironolactone', 'MRA', '26', '12.5–25 qd', 12.5, 'qd', 25, 50],
      ['Metoprolol succinate CR/XL', 'β blocker', '159', '12.5–25 qd', 12.5, 'qd', 200, 200],
      ['Carvedilol', 'β blocker', '37', '3.125 bid', 3.125, 'bid', 25, 50],
      ['Bisoprolol', 'β blocker', '8.6', '1.25 qd', 1.25, 'qd', 10, 10],
      ['Sacubitril-valsartan', 'ARNI', '375', '100 bid', 50, 'bid', 200, 200],
      ['Vericiguat', 'sGC stimulator', '9.2', '2.5 qd', 2.5, 'qd', 10, 10]
    ];
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="dd-drug">Drug (Table 265-2)</label>' +
        '<select id="dd-drug" class="w-select">' + D.map((d, k) => '<option value="' + k + '">' + esc(d[0] + ' (' + d[1] + ')') + '</option>').join('') + '</select></div>' +
        '<div class="w-row"><label for="dd-dose">Current dose per administration</label>' +
        '<output id="dd-out" for="dd-dose">0 mg</output>' +
        '<input id="dd-dose" type="range" min="0" max="100" step="1" value="0"></div>' +
        '<label class="w-check"><input type="checkbox" id="dd-hypo"><span>Fatigue or dizziness suggesting hypotension</span></label>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="dd-pct">0%</span> of target' +
        '<div class="meter dd-bar" aria-hidden="true"><i id="dd-meter" style="width:0%"></i></div>' +
        '<div id="dd-line" style="font-weight:650"></div>' +
        '<p class="w-note" id="dd-ref" style="margin:6px 0 0"></p>' +
        '<p class="w-note" id="dd-adv" style="margin:6px 0 0"></p>' +
      '</div></div>';
    const sel = root.querySelector('#dd-drug');
    const rng = root.querySelector('#dd-dose');
    const out = root.querySelector('#dd-out');
    const pct = root.querySelector('#dd-pct');
    const met = root.querySelector('#dd-meter');
    const line = root.querySelector('#dd-line');
    const ref = root.querySelector('#dd-ref');
    const adv = root.querySelector('#dd-adv');
    const hypo = root.querySelector('#dd-hypo');
    if (!sel || !rng || !out || !pct || !met || !line || !ref || !adv || !hypo) return;
    const fmt = (n) => String(Math.round(n * 1000) / 1000);

    function setDrug() {
      const d = D[Math.max(0, Math.min(D.length - 1, Number(sel.value) || 0))];
      rng.min = '0';
      rng.max = String(d[7]);
      rng.step = String(d[4]);
      rng.value = '0';
      update();
    }
    function update() {
      const d = D[Math.max(0, Math.min(D.length - 1, Number(sel.value) || 0))];
      const cur = Math.max(0, Math.min(d[7], Number(rng.value) || 0));
      const lo = d[6];
      const hi = d[7];
      const p = Math.max(0, Math.round((cur / lo) * 100));
      out.textContent = fmt(cur) + ' mg ' + d[5];
      pct.textContent = p + '%';
      met.style.width = Math.max(0, Math.min(100, (cur / hi) * 100)) + '%';
      const target = lo === hi ? fmt(lo) + ' mg ' + d[5] : fmt(lo) + '–' + fmt(hi) + ' mg ' + d[5];
      line.textContent = 'Target: ' + target + ' · initiation: ' + d[3] + ' mg';
      ref.textContent = 'Mean daily dose in clinical trials: ' + d[2] + ' mg. Percent shown against the lower end of the target.';
      if (hypo.checked) {
        adv.textContent = 'Symptoms suggesting hypotension: do not push the up-titration. Inability to tolerate titration due to hypotension, worsening HF or progressive renal insufficiency is a poor prognostic marker.';
      } else if (cur >= lo) {
        adv.textContent = 'At or above the lower target dose: the dose benefit shown in ATLAS, HEAAL and MOCHA is captured.';
      } else if (cur <= 0) {
        adv.textContent = 'Move the slider to the dose the patient takes now.';
      } else {
        adv.textContent = 'No symptoms of hypotension: pharmacotherapy may be uptitrated every 2 weeks in stable ambulatory patients as tolerated; benefit is closely related to the dose achieved.';
      }
    }
    sel.addEventListener('change', setDrug);
    rng.addEventListener('input', update);
    hypo.addEventListener('change', update);
    setDrug();
  })();

  /* --------------------------------------------------------------- classifier */
  (function sorter() {
    const root = document.querySelector('#w-sorter .w-body');
    if (!root) return;
    const CATS = [
      'Improves survival: a pillar or disease-modifying therapy',
      'Fewer HF hospitalizations, no mortality benefit',
      'Symptoms, function or QOL only',
      'No benefit, or harm: avoid or not routine'
    ];
    // [item, category index, book reasoning]
    const I = [
      ['ACE inhibitor', 0, 'Meta-analyses: 23% reduction in mortality in symptomatic HFrEF.'],
      ['Dronedarone', 3, 'ANDROMEDA found an increased mortality due to worsening HF.'],
      ['Ivabradine (SHIFT)', 1, 'Reduced CV death plus HF hospitalization in proportion to heart rate reduction; the caption of Figure 265-3 says it may reduce HF hospitalization without substantially affecting mortality.'],
      ['Carvedilol, bisoprolol, metoprolol succinate', 0, 'A further 35% reduction in mortality on top of ACEIs.'],
      ['Verapamil or diltiazem', 3, 'May exert negative inotropic effects and destabilize patients; use is discouraged.'],
      ['Digoxin (DIG)', 1, 'Reduced HF hospitalizations in sinus rhythm but no reduction in mortality or improvement in QOL.'],
      ['Sacubitril-valsartan (PARADIGM-HF)', 0, '16% reduction in all-cause mortality versus enalapril.'],
      ['Routine low-dose rosuvastatin (CORONA, GISSI-HF)', 3, 'No improvement in aggregate clinical outcomes; no clear rationale for routine use in nonischemic HF.'],
      ['Vericiguat (VICTORIA)', 1, 'A modest 10% reduction driven principally by HF hospitalization rather than cardiovascular death.'],
      ['Enhanced external counterpulsation (PEECH)', 2, 'Improved exercise tolerance, QOL and NYHA class without an increase in peak oxygen consumption; a placebo effect cannot be excluded.'],
      ['Infliximab or etanercept', 3, 'Anticytokine therapy was unsuccessful and associated with worsening HF.'],
      ['Spironolactone (RALES)', 0, 'Mineralocorticoid receptor antagonists are associated with further reductions in morbidity and mortality.'],
      ['Intravenous ferric carboxymaltose in iron deficiency', 2, 'Improved functional capacity, symptoms and QOL (FAIR-HF, CONFIRM-HF); HEART-FID showed no benefit on its hierarchical composite.'],
      ['Bosentan', 3, 'The endothelin antagonist is associated with worsening HF in HFrEF.'],
      ['Omecamtiv mecarbil (GALACTIC-HF)', 1, '14% reduction in the composite, driven by HF events with no measurable effect on cardiovascular death alone.'],
      ['Dapagliflozin or empagliflozin', 0, 'A pillar of therapy: DAPA-HF 26% and EMPEROR-Reduced 25% reduction in the primary composite, with or without diabetes.'],
      ['Adaptive servo-ventilation with a minute-ventilation trigger', 3, 'Increased all-cause and cardiovascular mortality in central sleep apnea with HFrEF.'],
      ['Supervised exercise training (HF-ACTION)', 2, 'Safe, improved well-being, exercise measures and peak oxygen consumption, with a trend toward mortality reduction; recommended as an adjunct.'],
      ['Hydralazine plus isosorbide dinitrate', 0, 'Improves survival, to a lesser extent than ACEIs; preferred when RAAS therapy is not tolerated.'],
      ['Darbepoetin alfa (RED-HF)', 3, 'Did not improve outcomes and increased thromboembolism-related adverse events.'],
      ['Warfarin in sinus rhythm without thrombus or prior event (WARCEF)', 3, 'No significant overall difference versus aspirin: fewer ischemic strokes offset by more major hemorrhage.'],
      ['Cardiac contractility modulation', 2, 'May improve symptoms, functional capacity and QOL; no effect on HF hospitalization or mortality has been established.']
    ];
    let k = 0;
    let score = 0;
    const missed = [];

    function show() {
      if (k >= I.length) {
        root.innerHTML =
          '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + I.length + '</span> sorted correctly' +
          (missed.length ? '<p class="w-note" style="margin:6px 0 0">To review: ' + esc(missed.join('; ')) + '.</p>' : '<p class="w-note" style="margin:6px 0 0">Every therapy sorted as the book describes.</p>') + '</div>' +
          '<p style="margin:12px 0 0"><button type="button" class="btn" data-again>Sort again</button></p>';
        const a = root.querySelector('[data-again]');
        if (a) a.addEventListener('click', () => { k = 0; score = 0; missed.length = 0; show(); });
        return;
      }
      const it = I[k];
      root.innerHTML =
        '<p class="w-note">Therapy ' + (k + 1) + ' of ' + I.length + ' · correct ' + score + '</p>' +
        '<div class="meter" aria-hidden="true"><i style="width:' + Math.round((k / I.length) * 100) + '%"></i></div>' +
        '<p class="so-item">' + esc(it[0]) + '<span class="so-sub">Where does it belong?</span></p>' +
        '<div class="w-choices" role="group" aria-label="Category">' +
          CATS.map((c, n) => '<button type="button" data-c="' + n + '" aria-pressed="false">' + esc(c) + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn primary" data-next hidden>' + (k + 1 === I.length ? 'See result' : 'Next therapy') + '</button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const nx = root.querySelector('[data-next]');
      if (!box || !fb || !nx) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-c]');
        if (!b || nx.hidden === false) return;
        const c = Number(b.dataset.c);
        const ok = c === it[1];
        Array.from(box.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.disabled = true;
        });
        if (ok) score += 1; else missed.push(it[0]);
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite; it belongs under “' + CATS[it[1]] + '”. ') + it[2];
        nx.hidden = false;
      });
      nx.addEventListener('click', () => { k += 1; show(); });
    }
    show();
  })();
});
