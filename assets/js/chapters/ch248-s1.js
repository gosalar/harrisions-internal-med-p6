/* Widgets for ch248-s1: noninvasive cardiac imaging.
   Every widget is guarded and touches only its own mount. All text is static page content. */
(function () {
  'use strict';

  const num = (v, lo, hi, d) => {
    let n = Number(v);
    if (!isFinite(n)) n = d;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ---------------------------------------------- generic "choose the answer" runner */
  function runner(id, intro, cases, optionList) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let i = 0;
    let score = 0;
    let done = false;

    function render() {
      if (i >= cases.length) {
        root.innerHTML =
          '<p class="w-note">' + intro + '</p>' +
          '<p class="w-big" aria-live="polite">' + score + ' / ' + cases.length + '</p>' +
          '<p>' + (score === cases.length ? 'Every case right. Now try them again without the explanations.' : 'Read the explanations again for the ones you missed, then restart.') + '</p>' +
          '<button type="button" class="btn primary" data-act="again">Start again</button>';
        const again = root.querySelector('[data-act="again"]');
        if (again) again.addEventListener('click', () => { i = 0; score = 0; render(); });
        return;
      }
      const c = cases[i];
      const opts = c.opts || optionList;
      done = false;
      root.innerHTML =
        '<p class="w-note">' + intro + '</p>' +
        '<p class="w-note"><b>Case ' + (i + 1) + ' of ' + cases.length + '</b> · correct so far: ' + score + '</p>' +
        '<p><b>' + c.q + '</b></p>' +
        '<div class="w-choices" role="group" aria-label="Choose one answer"></div>' +
        '<div class="w-feedback" hidden aria-live="polite"></div>' +
        '<p><button type="button" class="btn primary" data-act="next" hidden>' + (i === cases.length - 1 ? 'See result' : 'Next case') + '</button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-act="next"]');
      if (!box || !fb || !next) return;
      opts.forEach((label, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.innerHTML = label;
        b.addEventListener('click', () => {
          if (done) return;
          done = true;
          const right = k === c.a;
          if (right) score += 1;
          b.setAttribute('aria-pressed', 'true');
          Array.from(box.children).forEach((x, j) => {
            x.disabled = true;
            if (j === c.a) x.innerHTML = x.innerHTML + ' ✓';
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (right ? 'ok' : 'no');
          fb.innerHTML = '<b>' + (right ? '✓ Correct. ' : '✕ Not quite. Best answer: ' + opts[c.a] + '. ') + '</b>' + c.why;
          next.hidden = false;
          next.focus();
        });
        box.appendChild(b);
      });
      next.addEventListener('click', () => { i += 1; render(); });
    }
    render();
  }

  /* ---------------------------------------------- Doppler / modified Bernoulli */
  function initDoppler() {
    const root = document.querySelector('#w-doppler .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="dp-v">Velocity of blood flow between two chambers</label>' +
          '<output id="dp-v-out" for="dp-v">3.0 m/s</output>' +
          '<input id="dp-v" type="range" min="5" max="60" step="1" value="30"></div>' +
          '<label class="w-check"><input type="checkbox" id="dp-angle"><span>The beam meets the flow at an angle</span></label>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div><b>p = 4v²</b> = 4 × <span id="dp-v2"></span>² = <span class="w-big" id="dp-p"></span></div>' +
          '<div class="meter" aria-hidden="true" style="margin:10px 0"><i id="dp-m" style="width:0%"></i></div>' +
          '<p class="w-note" id="dp-note" style="margin:0"></p>' +
        '</div>' +
      '</div>';
    const iv = root.querySelector('#dp-v');
    const ov = root.querySelector('#dp-v-out');
    const ang = root.querySelector('#dp-angle');
    const v2 = root.querySelector('#dp-v2');
    const p = root.querySelector('#dp-p');
    const m = root.querySelector('#dp-m');
    const note = root.querySelector('#dp-note');
    if (!iv || !ov || !ang || !v2 || !p || !m || !note) return;
    function update() {
      const v = num(iv.value, 5, 60, 30) / 10;
      const g = 4 * v * v;
      ov.textContent = v.toFixed(1) + ' m/s';
      v2.textContent = v.toFixed(1);
      p.textContent = g.toFixed(0) + ' mmHg';
      m.style.width = Math.max(0, Math.min(100, (g / 144) * 100)) + '%';
      note.textContent = ang.checked
        ? 'Velocities at an angle to the ultrasound beam are underestimated, so the velocity you read, and the gradient calculated from it, will be lower than the true value.'
        : 'The gradient rises with the square of the velocity: doubling the velocity quadruples the gradient. Both Doppler techniques accurately assess only velocities in the direction of the scan lines.';
    }
    iv.addEventListener('input', update);
    ang.addEventListener('change', update);
    update();
  }

  /* ---------------------------------------------- CAC score categories */
  function initCac() {
    const root = document.querySelector('#w-cac .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="cac-s">Agatston score</label>' +
          '<output id="cac-out" for="cac-s">0</output>' +
          '<input id="cac-s" type="range" min="0" max="1000" step="1" value="0"></div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div><b>Category:</b> <span id="cac-cat" style="font-weight:700"></span></div>' +
          '<div class="meter" aria-hidden="true" style="margin:10px 0"><i id="cac-m" style="width:0%"></i></div>' +
          '<p class="w-note" style="margin:0">Scanned without iodinated contrast; the radiation dose with appropriate technique is very low (~1–2 mSv). The score is then normalized by age and gender and reported as a percentile.</p>' +
        '</div>' +
      '</div>';
    const s = root.querySelector('#cac-s');
    const out = root.querySelector('#cac-out');
    const cat = root.querySelector('#cac-cat');
    const m = root.querySelector('#cac-m');
    if (!s || !out || !cat || !m) return;
    function update() {
      const v = Math.round(num(s.value, 0, 1000, 0));
      out.textContent = String(v);
      m.style.width = Math.max(0, Math.min(100, v / 10)) + '%';
      let t;
      if (v === 10) t = 'on the printed boundary: minimal (0–10) and mild (10–100)';
      else if (v === 100) t = 'on the printed boundary: mild (10–100) and moderate (100–400)';
      else if (v === 400) t = 'on the printed boundary: moderate (100–400) and severe (>400)';
      else if (v < 10) t = 'minimal (0–10)';
      else if (v < 100) t = 'mild (10–100)';
      else if (v < 400) t = 'moderate (100–400)';
      else t = 'severe (>400)';
      cat.textContent = t;
    }
    s.addEventListener('input', update);
    update();
  }

  /* ---------------------------------------------- LVEF / FAC / GLS calculator */
  function initCalc() {
    const root = document.querySelector('#w-calc .w-body');
    if (!root) return;
    const modes = {
      ef: {
        name: 'LV ejection fraction',
        a: { label: 'End-diastolic volume (mL)', min: 40, max: 300, val: 120 },
        b: { label: 'End-systolic volume (mL)', min: 10, max: 280, val: 50 },
        calc(a, b) {
          const bb = Math.min(b, a);
          const ef = ((a - bb) / a) * 100;
          const sv = a - bb;
          let cls;
          if (ef >= 55) cls = 'normal (55% or greater is generally considered normal)';
          else if (ef >= 50) cls = 'in the low-normal range (50–55%)';
          else cls = 'below the low-normal range of 50–55%';
          return { big: ef.toFixed(0) + '%', line: 'LVEF = (EDV − ESV) / EDV; stroke volume = EDV − ESV = ' + sv.toFixed(0) + ' mL. This LVEF is ' + cls + '. Normal ejection fraction tends to be higher in women than in men.' };
        }
      },
      fac: {
        name: 'RV fractional area change',
        a: { label: 'Diastolic area (cm²)', min: 10, max: 60, val: 25 },
        b: { label: 'Systolic area (cm²)', min: 4, max: 58, val: 14 },
        calc(a, b) {
          const bb = Math.min(b, a);
          const f = ((a - bb) / a) * 100;
          return { big: f.toFixed(0) + '%', line: 'FAC = (diastolic area − systolic area) / diastolic area. It has been shown to correlate with outcomes in heart failure and after myocardial infarction.' };
        }
      },
      gls: {
        name: 'Global longitudinal strain',
        a: { label: 'Endocardial perimeter length, end-diastole (arbitrary units)', min: 100, max: 300, val: 200 },
        b: { label: 'Endocardial perimeter length, end-systole (arbitrary units)', min: 60, max: 298, val: 165 },
        calc(a, b) {
          const bb = Math.min(b, a);
          const g = ((a - bb) / a) * 100;
          return { big: g.toFixed(1) + '%', line: 'As the book defines it: (end-diastolic length − end-systolic length) / end-diastolic length, assessed from the apical view. It is a more robust measure of contractile function than volumetric-based ejection fraction.' };
        }
      }
    };
    let mode = 'ef';
    const vals = {};
    Object.keys(modes).forEach((k) => { vals[k] = { a: modes[k].a.val, b: modes[k].b.val }; });

    function render() {
      const md = modes[mode];
      root.innerHTML =
        '<div class="w-choices" role="group" aria-label="Choose a calculation"></div>' +
        '<div class="w-grid">' +
          '<div>' +
            '<div class="w-row"><label for="cl-a">' + md.a.label + '</label><output id="cl-a-out" for="cl-a"></output>' +
            '<input id="cl-a" type="range" min="' + md.a.min + '" max="' + md.a.max + '" step="1" value="' + vals[mode].a + '"></div>' +
            '<div class="w-row"><label for="cl-b">' + md.b.label + '</label><output id="cl-b-out" for="cl-b"></output>' +
            '<input id="cl-b" type="range" min="' + md.b.min + '" max="' + md.b.max + '" step="1" value="' + vals[mode].b + '"></div>' +
          '</div>' +
          '<div class="w-out" aria-live="polite"><div><b>' + md.name + ':</b> <span class="w-big" id="cl-res"></span></div>' +
          '<p class="w-note" id="cl-line" style="margin:8px 0 0"></p></div>' +
        '</div>';
      const tabs = root.querySelector('.w-choices');
      const ia = root.querySelector('#cl-a');
      const ib = root.querySelector('#cl-b');
      const oa = root.querySelector('#cl-a-out');
      const ob = root.querySelector('#cl-b-out');
      const res = root.querySelector('#cl-res');
      const line = root.querySelector('#cl-line');
      if (!tabs || !ia || !ib || !oa || !ob || !res || !line) return;
      Object.keys(modes).forEach((k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = modes[k].name;
        b.setAttribute('aria-pressed', String(k === mode));
        b.addEventListener('click', () => { mode = k; render(); });
        tabs.appendChild(b);
      });
      function update() {
        const a = num(ia.value, md.a.min, md.a.max, md.a.val);
        const b = num(ib.value, md.b.min, md.b.max, md.b.val);
        vals[mode].a = a;
        vals[mode].b = b;
        oa.textContent = String(a);
        ob.textContent = String(b);
        const r = md.calc(a, b);
        res.textContent = r.big;
        line.textContent = r.line;
      }
      ia.addEventListener('input', update);
      ib.addEventListener('input', update);
      update();
    }
    render();
  }

  function init() {
    initDoppler();
    initCac();
    initCalc();

    runner('w-modality',
      'Pick the modality the book points to for each situation.',
      [
        { q: 'A patient with a prosthetic valve may have a small vegetation. Which test is the book’s test of choice for small lesions such as this?', a: 1,
          why: 'TEE has become the test of choice for small lesions such as valvular vegetations, especially with prosthetic valve disease. Without chest wall, muscle and ribs in the way, a higher frequency probe gives higher image quality and spatial resolution.' },
        { q: 'You need to look for thrombus in the left atrial appendage, which is difficult to visualize with standard transthoracic imaging.', a: 1,
          why: 'Intracardiac thrombi, including assessment of the left atrial appendage, are an indication where TEE is the test of choice.' },
        { q: 'An obese woman with diabetes needs perfusion imaging that gives absolute myocardial blood flow (mL/min per gram) and coronary flow reserve.', a: 3,
          why: 'PET provides absolute measures of myocardial perfusion and thereby regional and global coronary flow reserve, which helps diagnostic accuracy and risk stratification, especially in obese patients, women and higher risk individuals such as those with diabetes.' },
        { q: 'A patient has chest pain at rest of unclear cause, and you want to inject the tracer while the pain is present and image later.', a: 2,
          why: '99mTc-labeled tracers are trapped intracellularly in mitochondria with minimal change over time, so patients can be injected during pain and imaged later. A normal study after a rest injection during active chest pain effectively excludes myocardial ischemia as the cause.' },
        { q: 'Suspected transthyretin cardiac amyloidosis. Which technique does the book name?', a: 2,
          why: 'Bone scintigraphy with SPECT, using bone-seeking 99mTc radiotracers (PYP, HMDP, DPD), is used to diagnose transthyretin cardiac amyloidosis with high accuracy.' },
        { q: 'Viability in ischemic cardiomyopathy: perfusion imaging is combined with metabolic imaging using fluorodeoxyglucose. Which scanner?', a: 3,
          why: 'FDG PET is the metabolic imaging used with perfusion imaging for viability. Where PET is not available, thallium-201 SPECT is an excellent alternative. FDG-PET is also used for myocardial and vascular inflammation and suspected infective endocarditis.' },
        { q: 'Which application is the simplest use of cardiac CT, needs no iodinated contrast, and has high prognostic value in asymptomatic cohorts?', a: 4,
          why: 'CT calcium scoring does not require iodinated contrast; the Agatston score has high prognostic value in asymptomatic cohorts, at ~1–2 mSv.' },
        { q: 'Preprocedural planning before transcatheter valve replacement.', a: 4,
          why: 'A modified version of the enhanced coronary CTA protocol is used for structural heart disease, especially preprocedural planning for transcatheter valve replacement.' },
        { q: 'Which noninvasive technique is considered the most accurate for the structure and ejection fraction of the right ventricle?', a: 5,
          why: 'CMR is considered the most accurate noninvasive technique for right ventricular structure and ejection fraction. Echocardiography of the RV is generally qualitative, owing to its unusual geometry.' },
        { q: 'Late gadolinium enhancement in a coronary distribution in a dilated, poorly contracting ventricle.', a: 5,
          why: 'CMR is particularly useful in determining the etiology of cardiomegaly and ventricular dysfunction, and LGE in coronary distributions is nearly pathognomonic for infarction.' },
        { q: 'An emergency physician wants a bedside screening look at the heart on rounds.', a: 0,
          why: 'Handheld or point-of-care echo is now a diagnostic-quality package small enough to carry on rounds and an excellent screening tool in the hands of an experienced operator.' },
        { q: 'Which method is generally considered the primary imaging method for assessing cardiac structure and function, and the primary method for diastolic function?', a: 0,
          why: 'Echocardiography is generally the primary method for structure and function, and it remains the primary method for diastolic function, in part because it has the highest temporal resolution of all the imaging techniques.' }
      ],
      ['Echocardiography (TTE or handheld)', 'Transesophageal echo', 'SPECT', 'PET', 'Cardiac CT', 'Cardiac MR']);

    runner('w-stress',
      'Choose the stress for myocardial perfusion imaging.',
      [
        { q: 'A patient can exercise to maximal effort and the test is for initial diagnosis of CAD.', a: 0,
          opts: ['Exercise stress', 'A coronary vasodilator', 'Dobutamine'],
          why: 'Exercise is generally preferred because it is physiologic and gives additional information: clinical and hemodynamic responses, ST-segment changes, exercise duration and functional status.' },
        { q: 'A patient can only exercise submaximally. What is the problem and the book’s remedy?', a: 1,
          opts: ['No problem; sensitivity is unaffected', 'Sensitivity falls, so use pharmacologic stress as an adequate alternative', 'Cancel imaging altogether'],
          why: 'Submaximal effort lowers the sensitivity of the test and should be avoided, especially for initial diagnosis of CAD. Pharmacologic stress is an adequate alternative in patients who exercise submaximally.' },
        { q: 'A patient is unable to exercise and has no chronic pulmonary disease. The most commonly used agents are:', a: 0,
          opts: ['Vasodilators: adenosine, dipyridamole or regadenoson', 'Dobutamine', 'Thallium-201'],
          why: 'For patients unable to exercise, vasodilators are the most commonly used stress agents with myocardial perfusion imaging.' },
        { q: 'A patient unable to exercise has chronic pulmonary disease, in whom vasodilators may be contraindicated.', a: 2,
          opts: ['Adenosine', 'Regadenoson', 'Dobutamine'],
          why: 'Dobutamine, a potent β1-receptor agonist, is generally the alternative to vasodilator stress in chronic pulmonary disease. It raises myocardial oxygen demand by augmenting contractility, heart rate and blood pressure, like exercise.' },
        { q: 'PET perfusion imaging with rubidium-82 (half-life 76 s). Which stress is generally paired with it?', a: 1,
          opts: ['Treadmill exercise', 'Pharmacologic stress', 'No stress is used'],
          why: 'The ultra-short half-life of some PET radiopharmaceuticals, e.g., rubidium-82, is the primary reason imaging is generally combined with pharmacologic stress rather than exercise.' },
        { q: 'PET with 13N-ammonia (half-life 10 min). Is exercise possible?', a: 0,
          opts: ['Yes, it is a relatively longer-lived radiotracer', 'No, only vasodilators can be used', 'No, only dobutamine can be used'],
          why: 'Exercise is possible for relatively longer-lived radiotracers such as 13N-ammonia.' }
      ]);

    runner('w-rv',
      'Sort each finding into the mechanism the book gives for right ventricular abnormality.',
      [
        { q: 'A hypoplastic right ventricle, or arrhythmogenic right ventricular dysplasia.', a: 0,
          why: 'These are congenital abnormalities that affect the right ventricle intrinsically. Acquired intrinsic conditions include right ventricular infarction and infiltrative diseases.' },
        { q: 'Right ventricular infarction, or an infiltrative disease of the right ventricle.', a: 0,
          why: 'These are acquired conditions that affect the right ventricle intrinsically.' },
        { q: 'Long-standing pulmonary hypertension or pulmonary outflow tract obstruction.', a: 1,
          why: 'Long-standing pulmonary hypertension or pulmonary outflow tract obstruction leads to right ventricular hypertrophy and ultimately dilatation. Long-standing COPD also raises pulmonary vascular resistance and results in cor pulmonale.' },
        { q: 'Acute occlusion of a pulmonary artery or branch in a previously normal right ventricle.', a: 2,
          why: 'An acute rise in pulmonary vascular resistance makes a previously normal right ventricle dilate and fail because of the increased afterload. In acute pulmonary embolism this signals substantial hemodynamic compromise and a marked increased risk of death.' },
        { q: 'Preserved basal and apical right ventricular wall motion with dyskinesis of the mid free wall.', a: 2,
          why: 'This is the McConnell sign, highly specific for acute pulmonary embolism and likely secondary to acute increases in right ventricular load.' },
        { q: 'A dilated right ventricle without obvious pulmonary disease.', a: 3,
          why: 'Intracardiac shunts should be considered. Increased pulmonary flow from an atrial or ventricular septal defect can, over time, raise pulmonary vascular resistance, with dilatation and hypertrophy of the right ventricle.' },
        { q: 'Right ventricular dilatation and dysfunction that develop because of predominantly left-sided disease.', a: 4,
          why: 'Right ventricular dilatation and dysfunction can be seen in left-sided heart disease, and these patients have worse outcomes.' }
      ],
      ['Intrinsic right ventricular disease', 'Chronic rise in pulmonary pressure or resistance', 'Acute rise in pulmonary vascular resistance', 'Intracardiac shunt', 'Left-sided heart disease']);

    runner('w-cmr',
      'Match the clinical question to the CMR pulse sequence of Table 248-2.',
      [
        { q: 'Left ventricular volume and function', a: 1, why: 'Cine imaging is listed under Cardiac Function for left ventricular volume and function.' },
        { q: 'Left ventricular deformation (strain)', a: 2, why: 'Cine myocardial tagging gives left ventricular deformation (strain).' },
        { q: 'Cardiac and great vessel flow', a: 3, why: 'Velocity-encoded phase contrast is the blood flow imaging sequence.' },
        { q: 'Regional myocardial blood flow during stress testing', a: 4, why: 'Myocardial perfusion imaging with pharmacologic stress gives regional myocardial blood flow; cine imaging in the same stress block gives regional wall motion.' },
        { q: 'Myocardial infarction and infiltrative disease', a: 5, why: 'Late gadolinium enhancement is the tissue characterization sequence for infarction and infiltrative disease.' },
        { q: 'Myocardial edema', a: 6, why: 'T2-weighted imaging evaluates myocardial edema (T2 mapping is also used for edema).' },
        { q: 'Myocardial iron infiltration', a: 7, why: 'Iron content imaging (T2*-weighted sequences) evaluates myocardial iron infiltration.' },
        { q: 'Luminal stenosis and vessel wall remodeling of the aorta, peripheral and coronary arteries', a: 8, why: 'Magnetic resonance angiography is the sequence for these arteries.' },
        { q: 'Cardiac structures (black or bright blood)', a: 0, why: 'Still frame imaging under Cardiac Morphology shows cardiac structures.' }
      ],
      ['Still frame imaging', 'Cine imaging', 'Cine myocardial tagging', 'Velocity-encoded phase contrast', 'Myocardial perfusion imaging', 'Late gadolinium enhancement', 'T2-weighted imaging', 'Iron content imaging', 'Magnetic resonance angiography']);
  }

  if (window.Site && Site.ready) Site.ready(init);
  else document.addEventListener('DOMContentLoaded', init);
})();
