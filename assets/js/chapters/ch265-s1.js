/* Widgets for ch265-s1: Heart Failure: Management (HFmrEF/HFpEF and ADHF).
   Every number and verdict below comes from the book text of this section. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- sorter */
  // One item at a time: read the prompt, tap a category, get the book's reasoning.
  function sorter(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    const cats = cfg.cats;
    let pos = 0;
    let score = 0;
    let answered = false;

    function render() {
      if (pos >= items.length) {
        root.innerHTML =
          '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + items.length + '</span> ' + cfg.noun + ' sorted correctly first time' +
          '<p class="w-note" style="margin-top:6px">' + cfg.done + '</p></div>' +
          '<button class="btn primary" type="button" data-act="again">Sort again</button>';
        const again = root.querySelector('[data-act="again"]');
        if (again) again.addEventListener('click', () => { pos = 0; score = 0; render(); });
        return;
      }
      const it = items[pos];
      answered = false;
      root.innerHTML =
        '<p class="w-note" style="margin:0 0 6px">' + cfg.noun.charAt(0).toUpperCase() + cfg.noun.slice(1) + ' ' + (pos + 1) + ' of ' + items.length + '. ' + cfg.ask + '</p>' +
        '<div class="meter" aria-hidden="true" style="margin:0 0 12px"><i style="width:' + Math.round((pos / items.length) * 100) + '%"></i></div>' +
        '<p style="font-weight:650;margin:0 0 12px">' + it.t + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose a category">' +
          cats.map((c, i) => '<button type="button" data-i="' + i + '" aria-pressed="false">' + c + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<button class="btn primary" type="button" data-act="next" hidden>' + (pos + 1 < items.length ? 'Next' : 'See result') + '</button>';
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-act="next"]');
      const btns = Array.from(root.querySelectorAll('.w-choices button'));
      btns.forEach((b) => b.addEventListener('click', () => {
        if (answered) return;
        const i = Number(b.dataset.i);
        const ok = i === it.a;
        answered = true;
        if (ok) score++;
        btns.forEach((x) => { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.disabled = true; });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = '<b>' + (ok ? '✓ Correct. ' : '✕ Not quite. ') + '</b>' + (ok ? '' : 'It belongs under “' + cats[it.a] + '”. ') + it.fb;
        if (next) next.hidden = false;
      }));
      if (next) next.addEventListener('click', () => { pos++; render(); });
    }
    render();
  }

  /* --------------------------------------------------------- HFpEF sorter */
  function initHfpefSort() {
    sorter('w-hfpef-sort', {
      noun: 'therapy',
      ask: 'What did the trial evidence in the book show?',
      done: 'Revisit the Clinical trials in HFpEF and Other therapeutic targets tabs for any you missed.',
      cats: ['Supported (foundational)', 'Partial or possible benefit', 'No benefit, or not sustained'],
      items: [
        { t: 'SGLT-2 inhibitors (dapagliflozin, empagliflozin) in HF with LVEF &gt;40%: DELIVER and EMPEROR-PRESERVED', a: 0,
          fb: 'Both trials showed reductions in the composite of cardiovascular death or HF hospitalization; guidelines in the United States and Europe now embrace them as foundational therapy in symptomatic HF regardless of EF (cost-effectiveness may limit access).' },
        { t: 'Candesartan (an ARB): CHARM-Preserved', a: 1,
          fb: 'A statistically significant reduction in HF hospitalizations, but no difference in all-cause mortality.' },
        { t: 'Irbesartan (an ARB): I-PRESERVE', a: 2,
          fb: 'No differences in the composite of cardiovascular death or HF hospitalization compared with placebo.' },
        { t: 'Perindopril (an ACE inhibitor): PEP-CHF', a: 2,
          fb: 'Apparent early benefits on HF hospitalizations and functional capacity were attenuated over longer-duration follow-up.' },
        { t: 'Digoxin: DIG Ancillary Trial (EF &gt;45%, sinus rhythm)', a: 1,
          fb: 'No impact on all-cause mortality or on all-cause or cardiovascular hospitalization, although a modest reduction in HF hospitalizations was noted.' },
        { t: 'Nebivolol, a vasodilating beta blocker: SENIORS (elderly HFpEF subgroup)', a: 2,
          fb: 'The subgroup did not appear to experience significant reductions in all-cause or cardiovascular mortality. No dedicated beta-blocker study has been done in HFpEF.' },
        { t: 'Spironolactone: TOPCAT', a: 1,
          fb: 'No improvement in the primary composite endpoint, but a reduction in HF hospitalizations. The Americas subgroup suggests a signal obscured by study conduct issues; weak guideline recommendation for those who meet TOPCAT criteria and are at low risk of hyperkalemia and worsening renal function.' },
        { t: 'Sacubitril-valsartan versus valsartan: PARAGON-HF (4822 patients, LVEF ≥45%)', a: 1,
          fb: '13% reduction in the primary composite, narrowly missing significance (p = .06); directional benefits in secondary endpoints, greater in lower (mildly reduced) EF and in women.' },
        { t: 'Semaglutide in obese (BMI ≥30 kg/m²) HFpEF without diabetes: STEP-HFpEF', a: 1,
          fb: 'Improved functional capacity and QOL, with incremental weight loss of nearly 12% relative to placebo. The book calls this a possible benefit in selected patients; more trials are ongoing.' },
        { t: 'Sildenafil, a phosphodiesterase-5 inhibitor: RELAX', a: 2,
          fb: 'No improvement in functional capacity, QOL, or other clinical and surrogate parameters compared with placebo.' },
        { t: 'Isosorbide mononitrate: NEAT-HFpEF', a: 2,
          fb: 'It did not improve QOL or submaximal exercise capacity and decreased overall activity levels.' },
        { t: 'Rate-adaptive atrial pacing for chronotropic insufficiency: RAPID-HF', a: 2,
          fb: 'Improving chronotropic response with rate-adaptive atrial pacing did not improve functional capacity.' }
      ]
    });
  }

  /* ------------------------------------------------------ phenotype sorter */
  function initPhenotype() {
    sorter('w-phenotype', {
      noun: 'presentation',
      ask: 'Which ADHF phenotype in Figure 265-2 is this?',
      done: 'Reread Figure 265-2: each phenotype pairs a set of features with its suggested therapeutic routes.',
      cats: ['Typical', 'Pulmonary edema', 'Low output', 'Cardiogenic shock'],
      items: [
        { t: 'Blood pressure is raised, and the patient is usually not volume overloaded. Renal insufficiency and biomarkers of injury are present.', a: 0,
          fb: '“Typical” decompensation, hypertensive branch: vasodilators. High-risk features are renal insufficiency, biomarkers of injury, and acute coronary syndrome, arrhythmia, hypoxia, pulmonary embolism or infection.' },
        { t: 'Severe pulmonary congestion with hypoxia; a new-onset arrhythmia is the trigger.', a: 1,
          fb: '“Pulmonary edema”: opiates, vasodilators, diuretics, and O₂ and noninvasive ventilation. Listed causes include new-onset arrhythmia, valvular heart disease, inflammatory heart disease, myocardial ischemia, CNS injury and drug toxicity.' },
        { t: 'Low pulse pressure, cool extremities, hepatic congestion and the cardio-renal syndrome.', a: 2,
          fb: '“Low output” (hypoperfusion with end-organ dysfunction): vasodilators; inotropic therapy if low blood pressure or diuretic refractoriness; hemodynamic monitoring when the initial therapeutic response is suboptimal.' },
        { t: 'Hypotension, extreme distress, pulmonary congestion and renal failure.', a: 3,
          fb: '“Cardiogenic shock” (hypotension, low cardiac output and end-organ failure): inotropic therapy (usually catecholamines) and mechanical circulatory support (IABP, percutaneous VAD, ultrafiltration).' },
        { t: 'Normotensive and usually volume overloaded, with no features of hypoperfusion.', a: 0,
          fb: '“Typical” decompensation, normotensive branch: diuretics.' },
        { t: 'Severe pulmonary congestion with hypoxia in a patient whose decompensation followed drug toxicity.', a: 1,
          fb: '“Pulmonary edema”: drug toxicity is one of the listed causes alongside new-onset arrhythmia, valvular and inflammatory heart disease, myocardial ischemia and CNS injury.' }
      ]
    });
  }

  /* -------------------------------------------------- ADHF therapy sorter */
  function initAdhfDrugs() {
    sorter('w-adhf-drugs', {
      noun: 'agent',
      ask: 'What did the book report?',
      done: 'The pattern: little data supports specific drugs in ADHF, so management is goal-directed. The wins came from starting guideline-directed therapy before discharge and from intensive follow-up.',
      cats: ['Improved clinical outcomes', 'Relieved congestion or symptoms only', 'No benefit, or harm'],
      items: [
        { t: 'Acetazolamide added to loop diuretic: ADVOR', a: 1,
          fb: 'Greater decongestion, but no reduction in HF readmissions or mortality.' },
        { t: 'Nesiritide: ASCEND-HF (7141 patients)', a: 2,
          fb: 'No clear benefit for subsequent HF admissions, mortality or dyspnea; renal function did not worsen but hypotension was more frequent. Routine use is not recommended.' },
        { t: 'Serelaxin: RELAX-AHF and RELAX-AHF2', a: 1,
          fb: 'RELAX-AHF (1161 patients) improved dyspnea and congestion signs, but RELAX-AHF2 did not confirm an effect on cardiovascular death or worsening HF, so the agent was not approved.' },
        { t: 'Ularitide given within 6 h of presentation: TRUE-AHF (2157 patients)', a: 2,
          fb: 'Early hemodynamic benefits but no clinical benefit at 6 months, with more hypotension and worsening serum creatinine.' },
        { t: 'Routine short-term milrinone: OPTIME-CHF', a: 2,
          fb: 'More atrial arrhythmias and prolonged hypotension, with no benefit for subsequent mortality or HF hospitalization.' },
        { t: 'Rolofylline, an A1 adenosine receptor antagonist: PROTECT', a: 2,
          fb: 'No cardiovascular or renal benefit was observed.' },
        { t: 'Tolvaptan, an oral vasopressin-2 antagonist: EVEREST', a: 2,
          fb: 'No benefit regarding mortality or HF-associated morbidity.' },
        { t: 'Ultrafiltration as primary strategy in diuretic-responsive patients: CARRESS-HF', a: 2,
          fb: 'Similar weight loss (~5.5 kg) but a rise in serum creatinine with ultrafiltration, and more adverse events (kidney failure, bleeding, catheter complications).' },
        { t: 'Torsemide versus furosemide at discharge: TRANSFORM-HF', a: 2,
          fb: 'No mortality or morbidity advantage despite torsemide’s greater oral bioavailability and longer half-life.' },
        { t: 'Intravenous loop diuretics', a: 1,
          fb: 'They rapidly and effectively relieve symptoms of congestion; trials have not shown which dosing strategy is best, so regimens remain an art rather than science.' },
        { t: 'Sacubitril-valsartan started before discharge in stabilized HFrEF: PIONEER-HF', a: 0,
          fb: 'Greater reductions in natriuretic peptides and lower rates of composite death and HF readmission at 8 weeks, compared with enalapril.' },
        { t: 'Empagliflozin started before discharge across the EF spectrum: EMPULSE', a: 0,
          fb: 'Reductions in a hierarchical clinical composite outcome at 90 days.' },
        { t: 'Intensive postdischarge strategy (frequent follow-up, rapid uptitration): STRONG-HF', a: 0,
          fb: 'Lower rates of death and HF readmission at 180 days than usual care, in those with EF ≤40% and EF &gt;40% alike.' }
      ]
    });
  }

  /* -------------------------------------------------- adverse-marker flags */
  function initRisk() {
    const root = document.querySelector('#w-adhf-risk .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="rk-bun">Blood urea nitrogen (mg/dL)</label><output for="rk-bun" id="rk-bun-o">30</output>' +
          '<input id="rk-bun" type="range" min="5" max="120" step="1" value="30"></div>' +
        '<div class="w-row"><label for="rk-sbp">Systolic blood pressure (mmHg)</label><output for="rk-sbp" id="rk-sbp-o">130</output>' +
          '<input id="rk-sbp" type="range" min="60" max="200" step="1" value="130"></div>' +
        '<div class="w-row"><label for="rk-cr">Serum creatinine (mg/dL)</label><output for="rk-cr" id="rk-cr-o">1.5</output>' +
          '<input id="rk-cr" type="range" min="0.4" max="6" step="0.05" value="1.5"></div>' +
        '<label class="w-check"><input type="checkbox" id="rk-np"><span>Elevated natriuretic peptides</span></label>' +
        '<label class="w-check"><input type="checkbox" id="rk-tn"><span>Elevated cardiac troponin</span></label>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="rk-n">0</span> of 4 markers flagged' +
        '<ul id="rk-list" style="margin:8px 0 0;padding-left:1.1em"></ul>' +
        '<p class="w-note" id="rk-conv" style="margin:8px 0 0"></p>' +
      '</div></div>' +
      '<p class="w-note">Counts the parameters the book links to worse outcomes in in-hospital registries. It is a prompt to look harder, not a validated score.</p>';
    const q = (id) => root.querySelector(id);
    const bun = q('#rk-bun'), sbp = q('#rk-sbp'), cr = q('#rk-cr'), np = q('#rk-np'), tn = q('#rk-tn');
    const n = q('#rk-n'), list = q('#rk-list'), conv = q('#rk-conv');
    if (!bun || !sbp || !cr || !np || !tn || !n || !list || !conv) return;
    const num = (el, lo, hi, d) => { const v = Number(el.value); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    function update() {
      const b = num(bun, 5, 120, 30), s = num(sbp, 60, 200, 130), c = num(cr, 0.4, 6, 1.5);
      q('#rk-bun-o').textContent = String(b);
      q('#rk-sbp-o').textContent = String(s);
      q('#rk-cr-o').textContent = c.toFixed(2);
      const flags = [];
      if (b > 43) flags.push('Blood urea nitrogen &gt;43 mg/dL');
      if (s < 115) flags.push('Systolic blood pressure &lt;115 mmHg');
      if (c > 2.75) flags.push('Serum creatinine &gt;2.75 mg/dL');
      if (np.checked) flags.push('Elevated natriuretic peptide');
      if (tn.checked) flags.push('Elevated cardiac troponin');
      const count = Math.min(4, (b > 43) + (s < 115) + (c > 2.75) + (np.checked || tn.checked ? 1 : 0));
      n.textContent = String(count);
      list.innerHTML = flags.length ? flags.map((f) => '<li>' + f + '</li>').join('') : '<li>None of the book’s adverse markers flagged</li>';
      conv.textContent = 'SI units: urea nitrogen ' + (b * 0.357).toFixed(1) + ' mmol/L (× 0.357); creatinine ' + Math.round(c * 88.4) + ' μmol/L (× 88.4).';
    }
    [bun, sbp, cr, np, tn].forEach((e) => e.addEventListener('input', update));
    [np, tn].forEach((e) => e.addEventListener('change', update));
    update();
  }

  /* --------------------------------------------------- decongestion check */
  function initDecongest() {
    const root = document.querySelector('#w-decongest .w-body');
    if (!root) return;
    const signs = [
      'Symptoms have improved',
      'Jugular venous pressure has normalized',
      'Pulmonary rales have cleared',
      'Cardiac gallops are suppressed',
      'Peripheral edema has resolved',
      'Hepatomegaly has resolved',
      'Abdominal ascites has resolved'
    ];
    root.innerHTML =
      '<div>' + signs.map((s, i) => '<label class="w-check"><input type="checkbox" data-sign="1" id="dc-' + i + '"><span>' + s + '</span></label>').join('') +
      '<label class="w-check"><input type="checkbox" id="dc-wt"><span>Weight is down during the admission (a surrogate, not a sign of euvolemia)</span></label></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="dc-meter" style="width:0%"></i></div>' +
      '<button class="btn primary" type="button" id="dc-btn">Decide: stop or continue diuresis?</button>' +
      '<div class="w-feedback" id="dc-fb" aria-live="polite" hidden></div>';
    const boxes = Array.from(root.querySelectorAll('input[data-sign]'));
    const wt = root.querySelector('#dc-wt');
    const meter = root.querySelector('#dc-meter');
    const btn = root.querySelector('#dc-btn');
    const fb = root.querySelector('#dc-fb');
    if (!boxes.length || !wt || !meter || !btn || !fb) return;
    const paint = () => { const k = boxes.filter((b) => b.checked).length; meter.style.width = Math.round((k / boxes.length) * 100) + '%'; return k; };
    boxes.forEach((b) => b.addEventListener('change', paint));
    btn.addEventListener('click', () => {
      const k = paint();
      fb.hidden = false;
      if (k === boxes.length) {
        fb.className = 'w-feedback ok';
        fb.textContent = '✓ All seven bedside signs of decongestion are present. Euvolemia has been achieved. Chronic oral loop diuretic therapy is appropriate at discharge for most patients, and a predischarge natriuretic peptide level can help assess the adequacy of therapy and stratify risk.';
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = '✕ ' + k + ' of 7 signs present. It is generally advisable to continue diuresis until euvolemia has been achieved, since residual congestion or volume overload is strongly associated with risk of recurrent decompensation.' +
          (wt.checked ? ' Weight loss alone does not settle it: weight loss during hospitalization does not necessarily correlate closely with outcomes.' : '');
      }
    });
    paint();
  }

  /* ------------------------------------------------------ dopamine slider */
  function initDopamine() {
    const root = document.querySelector('#w-dopamine .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-row"><label for="dp-dose">Dopamine dose (μg/kg per min)</label><output for="dp-dose" id="dp-o">5</output>' +
        '<input id="dp-dose" type="range" min="0" max="20" step="0.5" value="5"></div>' +
      '<div aria-hidden="true" style="position:relative;display:flex;height:18px;border-radius:9px;overflow:hidden;border:1px solid var(--line-strong);margin:6px 0 4px">' +
        '<span style="flex:10;background:var(--blue-soft)"></span>' +
        '<span style="flex:40;background:var(--accent-soft)"></span>' +
        '<span style="flex:50;background:var(--surface-3)"></span>' +
        '<i id="dp-mark" style="position:absolute;top:0;bottom:0;left:25%;width:4px;margin-left:-2px;background:var(--ink)"></i>' +
      '</div>' +
      '<div class="w-note" aria-hidden="true" style="display:flex;justify-content:space-between"><span>0</span><span>&lt;2</span><span>&gt;10 (typically)</span><span>20</span></div>' +
      '<div class="w-out" aria-live="polite"><div id="dp-eff" style="font-weight:650"></div><p class="w-note" id="dp-why" style="margin:4px 0 0"></p></div>';
    const inp = root.querySelector('#dp-dose');
    const out = root.querySelector('#dp-o');
    const mark = root.querySelector('#dp-mark');
    const eff = root.querySelector('#dp-eff');
    const why = root.querySelector('#dp-why');
    if (!inp || !out || !mark || !eff || !why) return;
    function update() {
      let d = Number(inp.value);
      if (!isFinite(d)) d = 5;
      d = Math.max(0, Math.min(20, d));
      out.textContent = String(d);
      mark.style.left = (d / 20 * 100) + '%';
      if (d < 2) {
        eff.textContent = 'Vasodilatory effects predominate';
        why.textContent = 'Low dose (“renal dose”) dopamine has been explored for preserving renal function and augmenting diuresis in acute HF, but gave no incremental advantage over routine intravenous diuretics (ROSE-AHF).';
      } else if (d <= 10) {
        eff.textContent = 'β-adrenergic (inotropic) effects at moderate doses';
        why.textContent = 'Sympathomimetic amines raise intracellular cyclic AMP, which increases cytoplasmic calcium; inotropic therapy in a low-output state augments cardiac output.';
      } else {
        eff.textContent = 'α-adrenergic effects (vasoconstriction) at higher doses';
        why.textContent = 'Typically above 10 μg/kg per min.';
      }
    }
    inp.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------------- case decisions */
  function initCases() {
    const sets = {
      'case-hfpef': {
        a: [false, 'No. Sildenafil (RELAX), isosorbide mononitrate (NEAT-HFpEF) and inorganic nitrite (INDIE-HFpEF) all failed to improve functional capacity, and nitrate decreased overall activity.'],
        b: [true, 'Yes. Relieve congestion with diuretics (without over-reducing preload), control blood pressure, give an SGLT-2 inhibitor (foundational regardless of EF), and treat the obesity, where semaglutide improved function and QOL in STEP-HFpEF.'],
        c: [false, 'No. Neither ACE inhibitors, ARBs, digoxin nor beta blockers have conclusively reduced mortality in HFpEF; trials of them have generally been unsuccessful.'],
        d: [false, 'No. Excessive decrease in preload with diuretics and vasodilators can underfill the ventricle and cause azotemia, hypotension and syncope; relieve congestion but do not overshoot.']
      },
      'case-discharge': {
        a: [false, 'No. Early postdischarge follow-up is associated with lower readmission, and starting guideline-directed therapy before discharge is associated with higher adherence in longitudinal follow-up; chronic oral loop diuretic therapy alone does not do that.'],
        b: [false, 'No. Nesiritide use is not routinely recommended: ASCEND-HF found no clear clinical benefit for subsequent HF admissions, mortality or dyspnea, and hypotension was more frequent.'],
        c: [true, 'Yes. Predischarge sacubitril-valsartan (PIONEER-HF) and empagliflozin (EMPULSE) improved outcomes, patients need self-management education, and early follow-up with rapid uptitration (STRONG-HF) lowered death and HF readmission at 180 days.'],
        d: [false, 'No. Long-term inotropic therapy is associated with heightened mortality in HF, perhaps due to arrhythmia and sudden death; inotropes are for short-term bridge therapy in cardiogenic shock or selective palliation in end-stage HF.']
      }
    };
    Object.keys(sets).forEach((id) => {
      const box = document.getElementById(id);
      const fb = document.getElementById(id + '-fb');
      if (!box || !fb) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-choice]');
        if (!b) return;
        const r = sets[id][b.dataset.choice];
        if (!r) return;
        Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (r[0] ? 'ok' : 'no');
        fb.textContent = (r[0] ? '✓ Best choice. ' : '✕ Not the best choice. ') + r[1];
      });
    });
  }

  Site.ready(() => {
    initHfpefSort();
    initPhenotype();
    initAdhfDrugs();
    initRisk();
    initDecongest();
    initDopamine();
    initCases();
  });
})();
