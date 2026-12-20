/* Widgets for ch264-s2 (Heart failure: evaluation). Each widget touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------------ generic "choose the answer" exerciser */
  function mcq(id, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !cfg || !cfg.items || !cfg.items.length) return;
    const items = cfg.items;
    let pos = 0;
    let score = 0;

    function el(tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    function render() {
      root.textContent = '';
      if (pos >= items.length) {
        const out = el('div', 'w-out');
        out.setAttribute('aria-live', 'polite');
        out.appendChild(el('span', 'w-big', score + ' / ' + items.length));
        out.appendChild(el('p', 'w-note', score === items.length
          ? 'All correct. Run through the table or text above once more to lock it in.'
          : 'Review the items you missed in the text above, then try again.'));
        const again = el('button', 'btn primary', 'Try again');
        again.type = 'button';
        again.addEventListener('click', () => { pos = 0; score = 0; render(); });
        out.appendChild(again);
        root.appendChild(out);
        return;
      }
      const it = items[pos];
      const opts = it.o || cfg.opts || [];
      if (cfg.intro && pos === 0) root.appendChild(el('p', 'w-note', cfg.intro));
      root.appendChild(el('p', 'mq-count', 'Item ' + (pos + 1) + ' of ' + items.length));
      const meter = el('div', 'meter');
      meter.setAttribute('aria-hidden', 'true');
      const bar = el('i');
      bar.style.width = Math.max(0, Math.min(100, (pos / items.length) * 100)) + '%';
      meter.appendChild(bar);
      root.appendChild(meter);
      root.appendChild(el('p', 'mq-q', it.t));
      const box = el('div', 'w-choices');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Choose one answer');
      const fb = el('div', 'w-feedback');
      fb.hidden = true;
      fb.setAttribute('aria-live', 'polite');
      const next = el('button', 'btn primary', pos === items.length - 1 ? 'See score' : 'Next item');
      next.type = 'button';
      next.hidden = true;
      next.addEventListener('click', () => { pos++; render(); });
      opts.forEach((label, i) => {
        const b = el('button', null, label);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (box.dataset.done) return;
          box.dataset.done = '1';
          const ok = i === it.a;
          if (ok) score++;
          Array.from(box.children).forEach((x, j) => {
            x.setAttribute('aria-pressed', j === i ? 'true' : 'false');
            x.disabled = true;
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The best answer is “' + opts[it.a] + '”. ') + it.w;
          next.hidden = false;
          next.focus();
        });
        box.appendChild(b);
      });
      root.appendChild(box);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  }

  /* ------------------------------------------------------------------- NYHA classifier */
  function initNyha() {
    mcq('w-nyha', {
      intro: 'Table 264-4 sorts patients by the effort that provokes symptoms. Pick the class for each patient.',
      opts: ['Class I', 'Class II', 'Class III', 'Class IV'],
      items: [
        { t: 'Comfortable at rest. Carrying heavy packages brings on fatigue and dyspnea.', a: 1, w: 'Class II (mild limitation): ordinary physical activity, e.g., carrying heavy packages, may result in fatigue, dyspnea, palpitations, or angina.' },
        { t: 'Comfortable at rest, but getting dressed leads to symptoms.', a: 2, w: 'Class III (moderate limitation): less than ordinary physical activity, e.g., getting dressed, leads to symptoms.' },
        { t: 'Symptoms of heart failure or angina are present at rest and worsen with any activity.', a: 3, w: 'Class IV (severe limitation): symptoms are present at rest and worsen with any activity.' },
        { t: 'Ordinary physical activity does not cause undue fatigue, dyspnea, palpitations, or angina.', a: 0, w: 'Class I: no limitation.' },
        { t: 'A patient has a markedly reduced EF on imaging but no symptoms with ordinary physical activity. Which class does the NYHA scheme assign?', a: 0, w: 'NYHA class rests on the effort needed to provoke symptoms; it does not correlate well with objective measures of cardiac structure (e.g., left ventricular size, EF) or function (e.g., peak oxygen consumption).' }
      ]
    });
  }

  /* ------------------------------------------------------------- precipitating factors */
  function initPrecip() {
    const P = 'Patient-Related', V = 'Provider-Related', H = 'Heart Failure–Related', O = 'Other Disease States';
    mcq('w-precip', {
      intro: 'Specific precipitants can be found in 50–90% of admissions. Sort each into the book’s four groups (Table 264-5).',
      opts: [P, V, H, O],
      items: [
        { t: 'Excess fluid and/or sodium intake', a: 0, w: 'A patient-related factor, with nonadherence, heavy alcohol use, and excess exertion or emotional stress.' },
        { t: 'Use of NSAIDs', a: 1, w: 'Provider-related: medications that cause salt and water retention (e.g., NSAIDs).' },
        { t: 'Atrial or ventricular arrhythmias', a: 2, w: 'Heart Failure–Related, along with uncontrolled hypertension, myocardial ischemia or infarction, and pulmonary embolism.' },
        { t: 'Hyperthyroidism', a: 3, w: 'An other-disease-state factor, with systemic infection, worsening renal or hepatic failure, untreated sleep apnea, and anemia or iron deficiency syndrome.' },
        { t: 'Nonadherence with medications', a: 0, w: 'Patient-related.' },
        { t: 'Prescribed use of a calcium channel blocker (negative inotropic properties)', a: 1, w: 'Provider-related: prescribed use of medications with negative inotropic properties (e.g., CCBs).' },
        { t: 'Uncontrolled hypertension', a: 2, w: 'Heart Failure–Related.' },
        { t: 'Systemic infection', a: 3, w: 'Listed under other disease states.' },
        { t: 'Unrecognized congestion and inadequate use of diuretics', a: 1, w: 'Provider-related.' },
        { t: 'Pulmonary embolism', a: 2, w: 'Heart Failure–Related.' },
        { t: 'Heavy alcohol use', a: 0, w: 'Patient-related.' },
        { t: 'Anemia or iron deficiency syndrome', a: 3, w: 'Listed under other disease states.' }
      ]
    });
  }

  /* ---------------------------------------------------------- cachexia criteria checklist */
  function initCachexia() {
    const root = document.querySelector('#w-cachexia .w-body');
    if (!root) return;
    const gateText = 'Underlying disease and body weight loss ≥5% in ≤12 months (or BMI <20 kg/m²)';
    const crit = [
      'Decrease in muscle strength',
      'Fatigue',
      'Anorexia',
      'Low fat-free mass index',
      'Abnormal biochemistry: inflammation, anemia, low serum albumin levels'
    ];
    root.textContent = '';
    const note = document.createElement('p');
    note.className = 'w-note';
    note.textContent = 'Tick what the patient has (Table 264-6). The criteria are met when the first item is present plus at least three of the five.';
    root.appendChild(note);

    function check(text, id) {
      const lab = document.createElement('label');
      lab.className = 'w-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = id;
      const sp = document.createElement('span');
      sp.textContent = text;
      lab.appendChild(cb);
      lab.appendChild(sp);
      root.appendChild(lab);
      return cb;
    }
    const gate = check(gateText, 'cx-gate');
    const sub = document.createElement('p');
    sub.className = 'w-note';
    sub.textContent = 'Plus at least three of the following five criteria:';
    root.appendChild(sub);
    const boxes = crit.map((c, i) => check(c, 'cx-' + i));

    const meter = document.createElement('div');
    meter.className = 'meter';
    meter.setAttribute('aria-hidden', 'true');
    meter.style.margin = '12px 0';
    const bar = document.createElement('i');
    meter.appendChild(bar);
    root.appendChild(meter);
    const out = document.createElement('div');
    out.className = 'w-feedback';
    out.setAttribute('aria-live', 'polite');
    root.appendChild(out);

    function update() {
      const n = boxes.filter((b) => b.checked).length;
      bar.style.width = Math.max(0, Math.min(100, (n / 5) * 100)) + '%';
      const met = gate.checked && n >= 3;
      out.className = 'w-feedback ' + (met ? 'ok' : 'no');
      if (met) {
        out.textContent = '✓ Criteria for cachexia met: the first item plus ' + n + ' of the five criteria.';
      } else if (!gate.checked) {
        out.textContent = '✕ Not met yet: the first item (underlying disease and weight loss ≥5% in ≤12 months, or BMI <20 kg/m²) is required. Five-criteria count so far: ' + n + ' of 5.';
      } else {
        out.textContent = '✕ Not met yet: ' + n + ' of the five criteria ticked; at least three are needed.';
      }
    }
    gate.addEventListener('change', update);
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ----------------------------------------------------------------- JVP calculator */
  function initJvp() {
    const root = document.querySelector('#w-jvp .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="jvp-h">Height of the venous column above the sternal angle (cm)</label>' +
            '<output for="jvp-h" id="jvp-h-out">3 cm</output>' +
            '<input id="jvp-h" type="range" min="0" max="20" step="1" value="3">' +
          '</div>' +
          '<p class="w-note">Patient at a 45° angle. JVP (cm H₂O) = height above the sternal angle + 5.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="jvp-val">8</span> cm H₂O' +
          '<div id="jvp-cat" style="font-weight:650;margin-top:2px"></div>' +
          '<div class="meter" aria-hidden="true" style="margin-top:8px"><i id="jvp-bar"></i></div>' +
        '</div>' +
      '</div>';
    const inp = root.querySelector('#jvp-h');
    const outH = root.querySelector('#jvp-h-out');
    const val = root.querySelector('#jvp-val');
    const cat = root.querySelector('#jvp-cat');
    const bar = root.querySelector('#jvp-bar');
    if (!inp || !outH || !val || !cat || !bar) return;
    function update() {
      let h = Number(inp.value);
      if (!isFinite(h)) h = 0;
      h = Math.max(0, Math.min(20, h));
      const jvp = h + 5;
      outH.textContent = h + ' cm';
      val.textContent = String(jvp);
      bar.style.width = Math.max(0, Math.min(100, (jvp / 25) * 100)) + '%';
      cat.textContent = jvp <= 8
        ? 'Within the normal resting range (≤8 cm H₂O). In mild right HF the JVP may still be normal at rest and rise with right upper quadrant compression.'
        : 'Above 8 cm H₂O: right atrial pressure is elevated. Levels approaching the angle of the jaw are common in chronic right HF.';
    }
    inp.addEventListener('input', update);
    update();
  }

  /* -------------------------------------------------------- edema / ascites flags */
  function initEdema() {
    mcq('w-edema', {
      intro: 'Does the finding fit heart failure, or should it send you looking for another cause?',
      opts: ['Fits HF', 'Look for another cause'],
      items: [
        { t: 'Dependent, symmetric, pitting lower extremity edema', a: 0, w: 'This is the typical edema of chronic HF.' },
        { t: 'Massive ascites', a: 1, w: 'Longstanding hepatic congestion gives mild-moderate ascites; massive ascites should lead to a search for other causes such as constrictive pericarditis or primary liver failure.' },
        { t: 'Unilateral lower extremity edema', a: 1, w: 'It may be due to deep venous thrombosis, prior trauma, or history of vein harvest for bypass surgery.' },
        { t: 'Nonpitting edema that does not respond to increasing doses of diuretics', a: 1, w: 'It may represent lymphedema, which requires alternative diagnostic workup and treatment.' },
        { t: 'No leg edema in a patient with acute HF or a younger adult with chronic HF, despite marked systemic venous hypertension', a: 0, w: 'In acute HF or younger adults with chronic HF, lower extremity edema may be absent despite marked systemic venous hypertension, so absent edema does not exclude HF.' },
        { t: 'Mild-moderate ascites with congestive splenomegaly after longstanding hepatic congestion', a: 0, w: 'Longstanding hepatic congestion may result in cardiac cirrhosis with congestive splenomegaly and mild-moderate ascites.' },
        { t: 'A pulsatile liver edge', a: 0, w: 'The liver edge may be pulsatile in patients with tricuspid regurgitation.' }
      ]
    });
  }

  /* ---------------------------------------------------------------------- ECG clues */
  function initEcg() {
    const A = ['HFpEF due to hypertension, aortic stenosis, or hypertrophic cardiomyopathy', 'Cardiac sarcoid or Chagas cardiomyopathy (right clinical setting)', 'Restrictive or infiltrative cardiomyopathy (e.g., amyloid)', 'Ischemic heart disease'];
    const B = ['An indication for anticoagulation', 'May be treated successfully with ablation', 'Whether the patient may benefit from cardiac resynchronization or left bundle branch (or His bundle) pacing', 'A marker of increased risk'];
    mcq('w-ecg', {
      intro: 'No ECG pattern is diagnostic of HF, but each finding points to a cause or to an action. Match the finding to its meaning.',
      items: [
        { t: 'Left ventricular hypertrophy and left atrial enlargement', o: A, a: 0, w: 'These suggest HFpEF due to hypertension, aortic stenosis, or hypertrophic cardiomyopathy.' },
        { t: 'Q waves with reduced QRS voltage (pseudo-infarct pattern)', o: A, a: 2, w: 'This may be seen with restrictive or infiltrative cardiomyopathies (e.g., amyloid).' },
        { t: 'Conduction system disease', o: A, a: 1, w: 'It should raise concern for cardiac sarcoid or Chagas cardiomyopathy in the right clinical setting.' },
        { t: 'Q waves or infarction', o: A, a: 3, w: 'The presence of Q waves or infarction is suggestive of ischemic heart disease.' },
        { t: 'Paroxysmal or persistent atrial fibrillation (present in up to 40% of patients with chronic HF)', o: B, a: 0, w: 'It is an indication for anticoagulation.' },
        { t: 'Frequent premature ventricular complexes', o: B, a: 1, w: 'Frequent PVCs can cause cardiomyopathy that may be treated successfully with ablation.' },
        { t: 'Premature ventricular complexes and nonsustained ventricular tachycardia', o: B, a: 3, w: 'They can reflect worsening HF and are markers of increased risk.' },
        { t: 'QRS width and presence of LBBB', o: B, a: 2, w: 'These are used to ascertain whether the patient may benefit from cardiac resynchronization or left bundle branch (or His bundle) pacing therapy.' }
      ]
    });
  }

  /* ------------------------------------------------------------ which test answers it */
  function initTests() {
    mcq('w-tests', {
      intro: 'Choose the study the book links to each question.',
      items: [
        { t: 'You need a rapid, accurate determination of ventricular size and function and valve morphology, and to look for intracavitary thrombi and pericardial effusions.', o: ['Two-dimensional echocardiography', 'Cardiopulmonary exercise testing', 'Endomyocardial biopsy', 'Chest x-ray'], a: 0, w: 'Two-dimensional echocardiography provides all of these.' },
        { t: 'You must rule out a left atrial appendage thrombus before cardioversion.', o: ['Chest x-ray', 'Transesophageal echocardiogram (or contrast cardiac CT)', 'BNP', 'Pulmonary artery catheter'], a: 1, w: 'TEE or cardiac CT with contrast is indicated for this.' },
        { t: 'A patient with an implantable device cannot undergo CMR, and you need to rule out pericardial disease or left ventricular apical thrombus.', o: ['Cardiac CT', 'PET', 'Cardiopulmonary exercise testing', 'Natriuretic peptide level'], a: 0, w: 'For patients who cannot undergo CMR, cardiac CT is particularly helpful for this.' },
        { t: 'You want to quantify left ventricular mass, volumes, and function and identify specific causes such as myocarditis, amyloidosis, or hemochromatosis.', o: ['Chest x-ray', 'Cardiac magnetic resonance imaging', 'Serum creatinine', 'Left ventriculography'], a: 1, w: 'CMR is a highly accurate, quantitative tool for these questions.' },
        { t: 'In sarcoidosis you want to determine the severity and distribution of cardiac inflammation.', o: ['Transesophageal echocardiogram', 'Cardiac positron emission tomography', 'Electrocardiogram', 'Pulse oximetry'], a: 1, w: 'PET can reliably determine the severity and distribution of cardiac inflammation in sarcoidosis.' },
        { t: 'A patient is being evaluated for mechanical circulatory support or heart transplant and you need an objective measure of peak functional capacity.', o: ['Cardiopulmonary exercise testing', 'Chest x-ray', 'Urinalysis', 'Doppler of the jugular veins'], a: 0, w: 'A symptom-limited, ramp-protocol test; peak VO₂ and the VE/VCO₂ slope are independent predictors of survival.' },
        { t: 'You must separate restrictive cardiomyopathy from constrictive pericarditis.', o: ['Simultaneous right and left heart filling pressures in the catheterization laboratory', 'A galectin-3 level', 'Chest x-ray', 'Cystatin C'], a: 0, w: 'Simultaneous measurement of right and left heart filling pressures can distinguish the two.' },
        { t: 'In the intensive care unit you must tell cardiogenic from noncardiogenic pulmonary edema and manage hemodynamic instability.', o: ['Pulmonary artery catheter (filling pressures and CO)', 'Endomyocardial biopsy', 'Cardiopulmonary exercise testing', 'Coronary CT angiography'], a: 0, w: 'Assessment of cardiac filling pressures and CO may be necessary; a pulmonary artery catheter can be placed safely at the bedside.' },
        { t: 'You need to exclude ischemic heart disease as an underlying, potentially reversible cause of left ventricular dysfunction.', o: ['Coronary angiography', 'Cardiopulmonary exercise testing', 'Right ventricular endomyocardial biopsy', 'Serum ferritin'], a: 0, w: 'Coronary angiography is indicated for this purpose.' },
        { t: 'Which is among the indications for right ventricular endomyocardial biopsy, whose role remains controversial?', o: ['Detecting myocarditis (lymphocytic, eosinophilic, sarcoid, or giant cell)', 'Routine evaluation of every new HF patient', 'Measuring peak oxygen consumption', 'Detecting obstructive sleep apnea'], a: 0, w: 'Indications include myocarditis, cardiac amyloidosis, chemotherapy- or immunotherapy-related LV failure, and screening for allograft rejection after heart transplant.' }
      ]
    });
  }

  /* ----------------------------------------------------------------- natriuretic peptides */
  function initBnp() {
    mcq('w-bnp', {
      intro: 'BNP and NT-proBNP are released from the atria and ventricles in response to increased wall stress. Which way does each factor move the level?',
      opts: ['Higher levels', 'Lower or falsely low levels'],
      items: [
        { t: 'Obesity', a: 1, w: 'Levels may be falsely low in obesity.' },
        { t: 'Older age', a: 0, w: 'Many noncardiac factors, including age, female sex, and chronic kidney disease, increase natriuretic peptide levels.' },
        { t: 'Chronic kidney disease', a: 0, w: 'It increases natriuretic peptide levels.' },
        { t: 'HFpEF compared with HFrEF', a: 1, w: 'Patients with HFrEF tend to have higher levels than patients with HFpEF.' },
        { t: 'Atrial fibrillation', a: 0, w: 'Other cardiovascular diseases, including atrial fibrillation, pulmonary embolism, and pulmonary arterial hypertension, can also increase BNP levels.' },
        { t: 'Female sex', a: 0, w: 'It increases natriuretic peptide levels.' },
        { t: 'Pulmonary embolism', a: 0, w: 'It can increase BNP levels.' }
      ]
    });
  }

  /* ------------------------------------------------------------------ comorbidities */
  function initComorb() {
    mcq('w-comorb', {
      intro: 'Which comorbidity does each statement describe?',
      opts: ['Diabetes', 'Sleep apnea', 'Obesity', 'Depression'],
      items: [
        { t: 'Obese patients diagnosed with HF have a more favorable prognosis than patients with low or even normal BMI (the “paradox”).', a: 2, w: 'This is the obesity paradox; weight loss improves quality of life and exercise capacity, but its impact on survival is unknown.' },
        { t: 'In HFrEF, continuous positive airway pressure improves quality of life, decreases blood pressure and arrhythmias, and increases LVEF.', a: 1, w: 'This applies to obstructive sleep apnea; there is no proven therapy for central sleep apnea.' },
        { t: 'SGLT-2 inhibitors improve renal function, enhance quality of life, increase LVEF, and decrease the risk of hospitalization and death.', a: 0, w: 'SGLT-2 inhibitors have been shown to be safe in patients with HF; other guideline-directed medical therapy is indicated regardless of diabetes status.' },
        { t: 'The AHA recommends screening with validated patient health questionnaires.', a: 3, w: 'Depression is an independent risk factor for adverse outcomes in HF, especially in older women.' },
        { t: 'The prevalence in ambulatory HF cohorts ranges from 10 to 40%, higher in patients hospitalized with HF.', a: 0, w: 'Diabetes increases morbidity and mortality in established disease.' },
        { t: 'It is common in HFpEF and complicates the assessment of volume status in ambulatory and inpatient settings.', a: 2, w: 'Large trials are assessing GLP-1 agonists such as semaglutide in patients with HF and obesity.' },
        { t: 'Phrenic or hypoglossal nerve pacing may provide benefit in some cases.', a: 1, w: 'This is for central sleep apnea, which affects about one-third of HF patients with sleep-disordered breathing and is associated with increased mortality independent of other risk factors.' },
        { t: 'Selective serotonin reuptake inhibitors are safe for treating it in HF but do not appear to affect the natural history of disease.', a: 3, w: 'The effects of cognitive behavioral therapy, the collaborative care model, and transcranial magnetic stimulation on HF morbidity and mortality require further study.' }
      ]
    });
  }

  /* ----------------------------------------------------------------- HF or mimic */
  function initMimic() {
    mcq('w-mimic', {
      intro: 'Many symptoms suggesting HF have other causes (Table 264-8). Which way does each clue point?',
      opts: ['Points to HF', 'Points away from HF'],
      items: [
        { t: 'Nocturnal shortness of breath that is relieved by coughing and expectoration', a: 1, w: 'In chronic lung disease this is usually due to accumulation of tracheobronchial secretions, whereas in cardiac disease the patient has to sit upright.' },
        { t: 'Nocturnal shortness of breath that is relieved only by sitting upright', a: 0, w: 'In cardiac disease the patient has to sit upright for relief.' },
        { t: 'Wheezing with prominent diaphoresis and varying degrees of cyanosis', a: 0, w: 'Patients with cardiac asthma may be more likely to exhibit diaphoresis and cyanosis than patients with bronchial asthma.' },
        { t: 'A very low BNP or NT-proBNP level in a nonobese patient with dyspnea', a: 1, w: 'It may help exclude HF as the cause of dyspnea in nonobese patients.' },
        { t: 'Congestion from abnormal salt and water retention with normal cardiac structure and function (e.g., acute or chronic kidney disease)', a: 1, w: 'HF needs to be distinguished from such conditions, and from noncardiac causes of pulmonary edema such as acute respiratory distress syndrome.' }
      ]
    });
  }

  Site.ready(() => {
    initNyha();
    initPrecip();
    initCachexia();
    initJvp();
    initEdema();
    initEcg();
    initTests();
    initBnp();
    initComorb();
    initMimic();
  });
})();
