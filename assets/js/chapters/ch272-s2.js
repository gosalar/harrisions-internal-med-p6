/* Widgets for ch272-s2 (Aortic stenosis: treatment). Every item below comes from the page's own text,
   Figure 272-4, Figure 272-7 and Table 272-3. */
Site.ready(() => {
  'use strict';

  /* ------------------------------------------------------------ generic drill */
  /* A "choose one" drill: one statement at a time, the book's reasoning as feedback, a running score. */
  function drill(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const items = cfg.items || [];
    const opts = cfg.options || [];
    if (!items.length || !opts.length) return;
    const key = 'drill.' + mountId;
    let best = 0;
    try { const s = Site.store.get(key, { best: 0 }); best = Number(s && s.best) || 0; } catch (e) { best = 0; }
    let i = 0;
    let score = 0;
    let answered = false;

    root.textContent = '';
    const top = Site.h('p', { class: 'w-note dr-top', 'aria-live': 'polite' });
    const meter = Site.h('div', { class: 'meter', 'aria-hidden': 'true' }, Site.h('i', { style: 'width:0%' }));
    const stem = Site.h('p', { class: 'dr-stem' });
    const choices = Site.h('div', { class: 'w-choices', role: 'group', 'aria-label': cfg.groupLabel || 'Choose one' });
    const fb = Site.h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
    const next = Site.h('button', { type: 'button', class: 'btn primary', hidden: '' }, 'Next');
    root.append(top, meter, stem, choices, fb, next);
    const bar = meter.firstChild;

    function paint() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      choices.textContent = '';
      if (i >= items.length) {
        const pct = Math.round((score / items.length) * 100);
        top.textContent = 'Finished · ' + score + ' of ' + items.length + ' correct (' + pct + '%)';
        bar.style.width = '100%';
        stem.textContent = score === items.length
          ? 'All correct. You can sort every item here from the page’s own reasoning.'
          : 'Re-read the feedback for the ones you missed, then try again.';
        if (score > best) {
          best = score;
          try { Site.store.set(key, { best }); } catch (e) { /* storage unavailable */ }
        }
        const again = Site.h('button', { type: 'button', class: 'btn primary' }, 'Try again');
        again.addEventListener('click', () => { i = 0; score = 0; paint(); });
        choices.append(again);
        const bnote = Site.h('p', { class: 'w-note' }, 'Best on this device: ' + best + ' of ' + items.length);
        choices.append(bnote);
        return;
      }
      const it = items[i];
      top.textContent = 'Item ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      bar.style.width = Math.max(0, Math.min(100, (i / items.length) * 100)) + '%';
      stem.textContent = it.t;
      opts.forEach((label, k) => {
        const b = Site.h('button', { type: 'button', 'aria-pressed': 'false' }, label);
        b.addEventListener('click', () => choose(k));
        choices.append(b);
      });
    }

    function choose(k) {
      if (answered) return;
      answered = true;
      const it = items[i];
      const ok = k === it.a;
      if (ok) score += 1;
      Array.from(choices.querySelectorAll('button')).forEach((b, n) => {
        b.disabled = true;
        if (n === k) b.setAttribute('aria-pressed', 'true');
        if (n === it.a) b.textContent = '✓ ' + opts[n];
        else if (n === k) b.textContent = '✕ ' + opts[n];
      });
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite: the answer is “' + opts[it.a] + '”. ') + it.why;
      fb.hidden = false;
      next.textContent = i + 1 >= items.length ? 'See score' : 'Next';
      next.hidden = false;
      next.focus({ preventScroll: true });
    }

    next.addEventListener('click', () => { i += 1; paint(); });
    paint();
  }

  /* ------------------------------------------------------------ 1. medical treatment */
  drill('w-medical', {
    groupLabel: 'Medical management of severe aortic stenosis',
    options: ['Appropriate', 'Avoid', 'Not for this purpose'],
    items: [
      { t: 'Competitive sports in a patient with severe AS (valve area <1 cm²) who has no symptoms.', a: 1,
        why: 'Strenuous physical activity and competitive sports should be avoided in severe AS, even in the asymptomatic stage.' },
      { t: 'Letting the patient become dehydrated or hypovolemic.', a: 1,
        why: 'Care must be taken to avoid dehydration and hypovolemia to protect against a significant reduction in CO.' },
      { t: 'A beta blocker or an ACE inhibitor for hypertension in an asymptomatic patient with preserved LV systolic function.', a: 0,
        why: 'Medications for hypertension or CAD, including beta blockers and ACE inhibitors, are generally safe in this setting. Blood pressure control matters because two resistance circuits (valve, arterial circulation) lie in series.' },
      { t: 'Nitroglycerin for angina in a patient with AS and CAD.', a: 0,
        why: 'Nitroglycerin is helpful in relieving angina pectoris in patients with CAD.' },
      { t: 'A statin given in order to slow the progression of AS.', a: 2,
        why: 'Statins do not slow the rate of progression of AS. A statin should be chosen on primary and secondary prevention of ASCVD events.' },
      { t: 'A renin-angiotensin-aldosterone system inhibitor given in order to slow the progression of AS.', a: 2,
        why: 'Inhibitors of the renin-angiotensin-aldosterone system do not slow the rate of progression of AS.' },
      { t: 'Endocarditis prophylaxis for an AS patient with no previous endocarditis.', a: 2,
        why: 'The need for endocarditis prophylaxis is restricted to AS patients with a prior history of endocarditis.' }
    ]
  });

  /* ------------------------------------------------------------ 2. referral for AVR (Fig. 272-4) */
  drill('w-referral', {
    groupLabel: 'Next step for the patient',
    options: [
      'AVR (SAVR or TAVI), Class 1',
      'SAVR, Class 2a',
      'SAVR, Class 2b',
      'Clinical and echo follow-up'
    ],
    items: [
      { t: 'Symptoms due to AS, with Vmax ≥4 m/s or mean gradient ≥40 mm Hg (stage D1).', a: 0,
        why: 'Patients with symptomatic severe AS, jet velocity ≥4 m/s, are referred for AVR (SAVR or TAVI): Class 1.' },
      { t: 'Symptomatic; Vmax ≥4 m/s and AVA ≤1.0 cm², LV EF <50%, and dobutamine stress echo shows Vmax ≥4 m/s at any flow rate (stage D2).', a: 0,
        why: 'Low-flow, low-gradient severe AS with low EF (D2) is symptomatic severe AS: AVR (SAVR or TAVI), Class 1. Flow reserve on dobutamine stress echocardiography is a ≥20% rise in stroke volume.' },
      { t: 'Symptomatic; Vmax ≥4 m/s and AVA ≤1.0 cm², LV EF not <50%, AVA indexed ≤0.6 cm²/m² and SVI <35 mL/m²; AS is the most likely cause of the symptoms (stage D3).', a: 0,
        why: 'Paradoxical low-flow, low-gradient severe AS with preserved LVEF (D3), when AS is most likely the cause of symptoms, goes to AVR (SAVR or TAVI): Class 1.' },
      { t: 'No symptoms; stage C (Vmax ≥4 m/s) with an LV EF of 45%.', a: 0,
        why: 'Asymptomatic severe AS with LVEF <50% is referred for AVR (SAVR or TAVI): Class 1.' },
      { t: 'No symptoms; stage C (Vmax ≥4 m/s) and the patient needs other cardiac surgery, for example aneurysm repair.', a: 0,
        why: 'Asymptomatic severe AS needing other cardiac surgery is referred for AVR (SAVR or TAVI): Class 1.' },
      { t: 'No symptoms; stage C (Vmax ≥4 m/s); the exercise treadmill test shows a fall in blood pressure.', a: 1,
        why: 'An ETT with decreased BP or decreased exercise capacity leads to SAVR, Class 2a (reasonable). Exercise testing can be done safely in asymptomatic patients.' },
      { t: 'No symptoms; stage C with Vmax of 5.3 m/s; low surgical risk.', a: 1,
        why: 'Vmax ≥5 m/s (or BNP >3× normal, or rapid disease progression) with low surgical risk leads to SAVR, Class 2a.' },
      { t: 'No symptoms; stage C; BNP more than 3 times normal; low surgical risk.', a: 1,
        why: 'Vmax ≥5 m/s, BNP >3× normal or rapid disease progression, with low surgical risk: SAVR, Class 2a.' },
      { t: 'No symptoms; stage C; EF has fallen to <60% on 3 serial studies.', a: 2,
        why: 'A fall in EF to <60% on 3 serial studies leads to SAVR, Class 2b (may be considered).' },
      { t: 'No symptoms; stage B (Vmax 3–3.9 m/s) and the patient needs other cardiac surgery.', a: 2,
        why: 'Stage B with other cardiac surgery leads to SAVR, Class 2b (may be considered).' },
      { t: 'No symptoms; stage C with Vmax 4.2 m/s, normal EF, a normal treadmill test, normal BNP, slow progression, and no other cardiac surgery planned.', a: 3,
        why: 'None of the intervention triggers in Figure 272-4 apply. Patients who do not meet criteria for intervention are monitored with clinical and echocardiographic follow-up.' }
    ]
  });

  /* ------------------------------------------------------------ 3. aortic dimension */
  drill('w-aorta', {
    groupLabel: 'Operation or not',
    options: ['Operation indicated', 'Not at this size'],
    items: [
      { t: 'AS due to bicuspid valve disease, with an aneurysmal ascending aorta of 5.6 cm.', a: 0,
        why: 'Operation is indicated for AS due to BAV disease with an aneurysmal root or ascending aorta, maximal dimension >5.5 cm.' },
      { t: 'AS due to bicuspid valve disease, ascending aorta 4.8 cm, no family history of aortic catastrophe, no rapid growth.', a: 1,
        why: 'The general threshold is >5.5 cm. The smaller diameters (4.5–5.0 cm) apply to a family history of an aortic catastrophe or rapid aneurysm growth.' },
      { t: 'Aneurysm of 4.7 cm in a patient whose family has a history of aortic catastrophe.', a: 0,
        why: 'Operation for aneurysm disease is recommended at smaller aortic diameters (4.5–5.0 cm) for patients with a family history of an aortic catastrophe.' },
      { t: 'Aneurysm of 4.8 cm that has grown by 0.7 cm in a year.', a: 0,
        why: 'Rapid aneurysm growth (>0.5 cm/year) brings the threshold down to 4.5–5.0 cm.' },
      { t: 'Asymptomatic moderate AS in a patient who is being referred for coronary artery bypass grafting.', a: 0,
        why: 'Patients with asymptomatic moderate or severe AS who are referred for coronary artery bypass grafting surgery should also have AVR.' }
    ]
  });

  /* ------------------------------------------------------------ 4. Table 272-3 factor sorter */
  drill('w-factors', {
    groupLabel: 'Which column of Table 272-3',
    options: ['Favors SAVR', 'Favors TAVI', 'Favors palliation'],
    items: [
      { t: 'Bicuspid aortic valve.', a: 0, why: 'Valve anatomy: bicuspid valve, subaortic (LVOT) calcification, rheumatic disease and a small or large annulus favor SAVR. Calcific trileaflet AS favors TAVI.' },
      { t: 'Calcific trileaflet AS.', a: 1, why: 'Under valve anatomy, calcific trileaflet AS is the TAVI column.' },
      { t: 'Rheumatic valve disease.', a: 0, why: 'Rheumatic valve disease is listed under valve anatomy favoring SAVR.' },
      { t: 'Severe CAD requiring bypass grafting.', a: 0, why: 'Concurrent cardiac conditions favoring SAVR: aortic dilation, severe primary MR, severe CAD requiring bypass grafting, septal hypertrophy requiring myectomy, atrial fibrillation.' },
      { t: 'Severe calcification of the ascending aorta (“porcelain” aorta).', a: 1, why: 'A porcelain aorta is listed in the TAVI column under concurrent cardiac conditions.' },
      { t: 'Irreversible severe LV systolic dysfunction.', a: 2, why: 'Irreversible severe LV systolic dysfunction (and severe MR due to annular calcification) are listed under palliation.' },
      { t: 'Mobility issues (high risk for sternotomy).', a: 1, why: 'Mobility issues, and severe lung, liver, or renal disease, are listed in the TAVI column under noncardiac conditions.' },
      { t: 'Severe dementia.', a: 2, why: 'Severe dementia, symptoms likely due to noncardiac conditions, and moderate to severe involvement of 2 or more other organ systems favor palliation.' },
      { t: 'Frailty likely to improve after TAVI.', a: 1, why: 'Frailty likely to improve after TAVI favors TAVI; severe frailty unlikely to improve after TAVI favors palliation; not frail or few frailty measures favors SAVR.' },
      { t: 'Severe frailty unlikely to improve after TAVI.', a: 2, why: 'This is the palliation entry in the frailty row.' },
      { t: 'Prohibitive SAVR risk (>15%) or post-TAVI life expectancy <1 year.', a: 2, why: 'This entry sits in the palliation column of the estimated-risk row.' },
      { t: 'SAVR risk low and TAVI risk high.', a: 0, why: 'SAVR risk low and TAVI risk high favors SAVR. TAVI risk low to medium with SAVR risk high to prohibitive favors TAVI.' },
      { t: 'Previous chest irradiation.', a: 1, why: 'Previous cardiac surgery with at-risk coronary grafts and previous chest irradiation are procedure-specific reasons that favor TAVI.' },
      { t: 'Concern for patient-prosthesis mismatch (annular enlargement might be considered).', a: 0, why: 'Under prosthetic valve preference, this favors SAVR; the footnote notes that surgical root enlargement can be done at SAVR to allow a larger prosthesis.' },
      { t: 'Goal: avoid repeat intervention, with less uncertainty about valve durability and a lower risk of permanent pacer.', a: 0, why: 'These preferences are in the SAVR column of the goals-of-care row.' },
      { t: 'Goal: shorter hospital stay and less postprocedure pain, accepting uncertainty about durability and a higher risk of permanent pacer.', a: 1, why: 'These preferences are in the TAVI column of the goals-of-care row.' },
      { t: 'Goal: avoid futile or unnecessary diagnostic or therapeutic procedures; life prolongation is not an important goal.', a: 2, why: 'These goals are in the palliation column.' }
    ]
  });

  /* ------------------------------------------------------------ 5. Fig. 272-7 pathway */
  (function pathway() {
    const root = document.querySelector('#w-path .w-body');
    if (!root) return;
    root.textContent = '';
    let tf = true;
    const yes = Site.h('button', { type: 'button', 'aria-pressed': 'true' }, 'Yes');
    const no = Site.h('button', { type: 'button', 'aria-pressed': 'false' }, 'No');
    const choices = Site.h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Indication for AVR and anatomy suitable for transfemoral TAVI' }, yes, no);
    const ageIn = Site.h('input', { id: 'path-age', type: 'range', min: '40', max: '95', step: '1', value: '72' });
    const ageOut = Site.h('output', { for: 'path-age', id: 'path-age-out' }, '72 years');
    const ageRow = Site.h('div', { class: 'w-row' },
      Site.h('label', { for: 'path-age' }, 'Patient age'), ageOut, ageIn);
    const lab = Site.h('p', { class: 'w-note', id: 'path-lab' }, 'Indication for AVR and anatomy suitable for TF TAVI?');
    const boxes = ['<65', '65–80', '>80'].map((t) => Site.h('div', { class: 'path-box' }, Site.h('b', {}, 'Age ' + t), Site.h('span', { class: 'path-rec' })));
    const row = Site.h('div', { class: 'path-row', role: 'presentation' }, ...boxes);
    const out = Site.h('div', { class: 'w-out', 'aria-live': 'polite' }, Site.h('div', { class: 'path-head', style: 'font-weight:650' }), Site.h('p', { class: 'w-note path-why', style: 'margin:6px 0 0' }));
    const left = Site.h('div', {}, lab, choices, ageRow);
    const right = Site.h('div', {}, row, out);
    root.append(Site.h('div', { class: 'w-grid' }, left, right));

    const head = out.querySelector('.path-head');
    const why = out.querySelector('.path-why');
    const recs = [
      'SAVR (1)',
      'SAVR (1) and TF TAVI (1)',
      'TF TAVI (1) and SAVR (2a)'
    ];
    boxes.forEach((b, n) => { const r = b.querySelector('.path-rec'); if (r) r.textContent = recs[n]; });

    function update() {
      let age = Number(ageIn.value);
      if (!isFinite(age)) age = 72;
      age = Math.max(40, Math.min(95, age));
      ageOut.textContent = age + ' years';
      yes.setAttribute('aria-pressed', tf ? 'true' : 'false');
      no.setAttribute('aria-pressed', tf ? 'false' : 'true');
      ageIn.disabled = !tf;
      let idx = -1;
      let text;
      let reason;
      if (!tf) {
        text = 'SAVR (1)';
        reason = 'The pathway is for patients who already have an indication for valve intervention. When the answer is No (the anatomy is not suitable for TF TAVI), it ends at SAVR (Class 1). Inability to achieve transfemoral access is a relative impediment to TAVI because complication rates are higher from other vascular access sites.';
      } else if (age < 65) {
        idx = 0; text = recs[0];
        reason = 'Because there are scant RCT data on TAVI outcomes in patients <65 years, SAVR is recommended in this age group.';
      } else if (age <= 80) {
        idx = 1; text = recs[1];
        reason = 'At age 65 to 80 both SAVR and TF TAVI are Class 1; the choice rests on shared decision-making and the considerations in Table 272-3.';
      } else {
        idx = 2; text = recs[2];
        reason = 'Over 80, TF TAVI is Class 1 and SAVR is Class 2a.';
      }
      head.textContent = 'Recommendation: ' + text;
      why.textContent = reason;
      boxes.forEach((b, n) => b.classList.toggle('on', n === idx));
      row.classList.toggle('off', !tf);
    }
    yes.addEventListener('click', () => { tf = true; update(); });
    no.addEventListener('click', () => { tf = false; update(); });
    ageIn.addEventListener('input', update);
    update();
  })();
});
