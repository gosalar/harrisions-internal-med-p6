/* Chapter 288 · Causes of Hypertension (page 2) — page widgets.
   All numbers, cut-offs and reasoning come from the section text, Table 288-2 and Figure 288-3. */
Site.ready(() => {
  'use strict';
  const esc = (s) => Site.esc(String(s));

  /* ------------------------------------------------ 1. Secondary-cause screen */
  (function () {
    const root = document.querySelector('#w-triggers .w-body');
    if (!root) return;
    const items = [
      { id: 'new', t: 'New-onset hypertension (any patient)' },
      { id: 'res', t: 'Treatment-resistant hypertension' },
      { id: 'abr', t: 'Abrupt worsening of hypertension' },
      { id: 'tod', t: 'Target organ damage disproportionate for the level of BP' },
      { id: 'lab', t: 'Unprovoked hypokalemia, proteinuria, or left ventricular hypertrophy' }
    ];
    root.innerHTML = '<p class="w-note">Tick what the patient has. The book’s rule: consider a secondary cause in <b>all</b> new-onset hypertension and in selected prevalent hypertension with one of four indicators.</p>' +
      '<div id="trg-list"></div><div class="w-feedback" id="trg-out" aria-live="polite"></div>';
    const list = root.querySelector('#trg-list');
    const out = root.querySelector('#trg-out');
    if (!list || !out) return;
    const boxes = {};
    items.forEach((it) => {
      const lab = document.createElement('label');
      lab.className = 'w-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', update);
      boxes[it.id] = cb;
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(' ' + it.t));
      list.appendChild(lab);
    });
    function update() {
      const n = ['res', 'abr', 'tod', 'lab'].filter((k) => boxes[k].checked).length;
      if (boxes.new.checked || n > 0) {
        out.className = 'w-feedback ok';
        out.textContent = (boxes.new.checked ? 'Secondary hypertension should be considered in all patients with new-onset hypertension. ' : '') +
          (n > 0 ? n + ' of the 4 indicators for prevalent hypertension ticked: look for a secondary cause (OSA, medications and other substances, renal parenchymal disease, primary aldosteronism, renovascular disease, hypertensive disorders of pregnancy, then the rarer causes).' : '');
      } else {
        out.className = 'w-feedback no';
        out.textContent = 'No trigger ticked: nothing here marks this as a patient for a secondary work-up. Most adults have primary hypertension.';
      }
    }
    update();
  })();

  /* ------------------------------------------------ 2. Which secondary cause? */
  (function () {
    const root = document.querySelector('#w-which-cause .w-body');
    if (!root) return;
    const CAUSES = {
      osa: 'Obstructive sleep apnea', drug: 'Medication / substance', renal: 'Renal parenchymal disease',
      pa: 'Primary aldosteronism', aras: 'Atherosclerotic renovascular', fmd: 'Fibromuscular renovascular',
      preg: 'Hypertensive disorder of pregnancy', cush: 'Cushing’s syndrome', pheo: 'Pheochromocytoma', coarc: 'Coarctation of the aorta'
    };
    const cases = [
      { t: 'Resistant hypertension, snoring, breathing pauses during sleep and daytime sleepiness in a patient with obesity.', a: 'osa',
        why: 'These are the common clinical indicators of OSA. Screen with a simple questionnaire, then a sleep study (polysomnography). CPAP lowers BP only a little, so drug therapy is still needed.' },
      { t: 'Resistant hypertension with unprovoked hypokalemia and atrial fibrillation; the aldosterone/renin ratio is high.', a: 'pa',
        why: 'Unprovoked hypokalemia or hypokalemia-related arrhythmias such as atrial fibrillation suggest primary aldosteronism. Adrenal vein aldosterone sampling is the generally accepted gold standard; the aim is to find the unilateral adenoma curable by adrenalectomy.' },
      { t: 'A young white woman with abrupt-onset hypertension; imaging shows irregular, sawtooth-looking lesions in the distal renal artery.', a: 'fmd',
        why: 'Fibromuscular disease: younger, mostly white women, diffuse sawtooth lesions in distal renal artery, often bilateral. Angioplasty often cures or substantially improves the hypertension.' },
      { t: 'A 71-year-old with atherothrombotic lesions elsewhere, a bruit over the renal artery and unexplained worsening kidney function.', a: 'aras',
        why: 'Atherosclerotic renovascular disease (~90% of renovascular cases) should be suspected in older patients with other ASCVD and unexplained worsening of kidney function. Trials show no special benefit of angioplasty or surgery over medical care, including agents that block the RAAS.' },
      { t: 'Resistant hypertension with hematuria, proteinuria, an elevated creatinine and a palpable renal mass.', a: 'renal',
        why: 'Treatment resistance, fatigue, a renal mass, hematuria, proteinuria, elevated creatinine or hyperglycemia point to renal parenchymal disease. It is often hard to tell whether the high BP is cause or consequence of the kidney disease.' },
      { t: 'Hypertension at age 38 with paroxysmal attacks of high BP, sweating, headache and arrhythmias.', a: 'pheo',
        why: 'Pheochromocytoma: excess catecholamines, usually presenting at a relatively young age (often 30–50 years). Screen with blood and 24-h urinary catecholamines plus CT, MRI or PET; treat by complete or partial adrenalectomy.' },
      { t: 'High BP with delayed and diminished femoral pulses and a systolic murmur heard over the back between the scapulae (posterior interscapular area).', a: 'coarc',
        why: 'These are the classical examination findings of coarctation of the aorta, the most common congenital cause of hypertension. Echocardiography, CT and angiography confirm it.' },
      { t: 'Hypertension with moon face, a fatty lump between the shoulders, thin arms and legs, purple stretch marks and easy bruising.', a: 'cush',
        why: 'Cushing’s syndrome: more than 75% have hypertension. Screen with 24-h urinary corticosteroids, imaging and an overnight dexamethasone-suppression test.' },
      { t: 'BP rose after a patient started a regular NSAID and a decongestant; BP control had been good before.', a: 'drug',
        why: 'Prescription and over-the-counter medications, herbal and food additives and illegal substances commonly cause new-onset hypertension or diminished control. A careful history usually allows an alternative or a reduced dose.' },
      { t: 'New hypertension recognised at 28 weeks of gestation in a woman with previously normal BP.', a: 'preg',
        why: 'Gestational hypertension is new-onset hypertension recognised after 20 weeks of gestation. If proteinuria or other target organ damage appears, it is preeclampsia. Avoid ACEI and ARB; labetalol, nifedipine or methyldopa are the usual first line.' }
    ];
    let idx = 0, right = 0, answered = false;
    root.innerHTML = '<p class="w-note" id="wc-prog" aria-live="polite"></p><p id="wc-case" class="w-case"></p>' +
      '<div class="w-choices" id="wc-opts" role="group" aria-label="Choose the cause"></div>' +
      '<div class="w-feedback" id="wc-fb" hidden aria-live="polite"></div>' +
      '<div class="w-row-btns"><button type="button" class="btn primary" id="wc-next" style="display:none">Next case</button> <button type="button" class="btn" id="wc-reset">Start again</button></div>';
    const prog = root.querySelector('#wc-prog'), cs = root.querySelector('#wc-case'), opts = root.querySelector('#wc-opts');
    const fb = root.querySelector('#wc-fb'), next = root.querySelector('#wc-next'), reset = root.querySelector('#wc-reset');
    if (!prog || !cs || !opts || !fb || !next || !reset) return;
    Object.keys(CAUSES).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.k = k; b.textContent = CAUSES[k];
      b.addEventListener('click', () => choose(k, b));
      opts.appendChild(b);
    });
    function show() {
      answered = false;
      fb.hidden = true; next.style.display = 'none';
      Array.from(opts.children).forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      if (idx >= cases.length) {
        prog.textContent = 'Finished: ' + right + ' of ' + cases.length + ' correct.';
        cs.textContent = 'You have worked through all ' + cases.length + ' cases. Press Start again to retry.';
        opts.style.display = 'none';
        return;
      }
      opts.style.display = '';
      prog.textContent = 'Case ' + (idx + 1) + ' of ' + cases.length + ' · ' + right + ' correct so far';
      cs.textContent = cases[idx].t;
    }
    function choose(k, btn) {
      if (answered || idx >= cases.length) return;
      answered = true;
      const c = cases[idx];
      const ok = k === c.a;
      if (ok) right++;
      Array.from(opts.children).forEach((b) => { b.disabled = true; });
      btn.setAttribute('aria-pressed', 'true');
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct: ' : 'Not quite. This is ' + CAUSES[c.a] + '. ') + c.why;
      next.style.display = '';
      next.textContent = idx + 1 >= cases.length ? 'See score' : 'Next case';
    }
    next.addEventListener('click', () => { idx++; show(); });
    reset.addEventListener('click', () => { idx = 0; right = 0; show(); });
    show();
  })();

  /* ------------------------------------------------ 3. BP category -> management (Figure 288-3) */
  (function () {
    const root = document.querySelector('#w-bp-management .w-body');
    if (!root) return;
    const presets = [
      { l: '118/76, age 50', s: 118, d: 76, age: 50, cvd: false, calc: false, dm: false, ckd: false },
      { l: '126/84, age 40', s: 126, d: 84, age: 40, cvd: false, calc: false, dm: false, ckd: false },
      { l: '136/82, age 67', s: 136, d: 82, age: 67, cvd: false, calc: false, dm: false, ckd: false },
      { l: '132/86, diabetes', s: 132, d: 86, age: 55, cvd: false, calc: false, dm: true, ckd: false },
      { l: '134/84, prior MI', s: 134, d: 84, age: 60, cvd: true, calc: false, dm: false, ckd: false },
      { l: '152/96, age 44', s: 152, d: 96, age: 44, cvd: false, calc: false, dm: false, ckd: false }
    ];
    root.innerHTML =
      '<p class="w-note">Enter the blood pressure and risk features. The result follows Figure 288-3. Try a preset, predict the answer first, then read the pathway.</p>' +
      '<div class="w-choices" id="bp-presets" role="group" aria-label="Preset patients"></div>' +
      '<div class="w-grid">' +
        '<div><div class="w-row"><label for="bp-s">SBP (mmHg)</label><span></span><input class="w-input" type="number" inputmode="numeric" id="bp-s" min="60" max="260" step="1" value="118"></div>' +
        '<div class="w-row"><label for="bp-d">DBP (mmHg)</label><span></span><input class="w-input" type="number" inputmode="numeric" id="bp-d" min="30" max="150" step="1" value="76"></div></div>' +
        '<div id="bp-risk"><p class="w-note"><b>Risk features</b> (used for stage 1 only)</p></div>' +
      '</div>' +
      '<div class="w-out" id="bp-out" aria-live="polite"></div>';
    const S = root.querySelector('#bp-s'), D = root.querySelector('#bp-d'), out = root.querySelector('#bp-out');
    const riskBox = root.querySelector('#bp-risk'), pre = root.querySelector('#bp-presets');
    if (!S || !D || !out || !riskBox || !pre) return;
    const feats = [['cvd', 'Prior CVD'], ['calc', 'No CVD but high risk of CVD by risk calculator'], ['age', 'Age ≥65'], ['dm', 'Diabetes mellitus (DM)'], ['ckd', 'Chronic kidney disease (CKD)']];
    const cb = {};
    feats.forEach((f) => {
      const lab = document.createElement('label'); lab.className = 'w-check';
      const c = document.createElement('input'); c.type = 'checkbox'; c.addEventListener('change', calc);
      cb[f[0]] = c; lab.appendChild(c); lab.appendChild(document.createTextNode(' ' + f[1]));
      riskBox.appendChild(lab);
    });
    presets.forEach((p) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p.l;
      b.addEventListener('click', () => {
        S.value = p.s; D.value = p.d; cb.cvd.checked = p.cvd; cb.calc.checked = p.calc;
        cb.age.checked = p.age >= 65; cb.dm.checked = p.dm; cb.ckd.checked = p.ckd; calc();
      });
      pre.appendChild(b);
    });
    function calc() {
      const s = Number(S.value), d = Number(D.value);
      if (!isFinite(s) || !isFinite(d) || S.value === '' || D.value === '' || s < 60 || s > 260 || d < 30 || d > 150) {
        out.innerHTML = '<p>Enter an SBP between 60 and 260 and a DBP between 30 and 150 mmHg.</p>';
        return;
      }
      let cat, act, when, why, drug = false;
      const highRisk = cb.cvd.checked || cb.calc.checked || cb.age.checked || cb.dm.checked || cb.ckd.checked;
      Array.from(riskBox.querySelectorAll('input')).forEach((i) => { i.disabled = false; });
      if (s >= 140 || d >= 90) {
        cat = 'Stage 2 hypertension (SBP ≥140 or DBP ≥90 mmHg)'; drug = true; when = '1 month';
        why = 'Adults with stage 2 hypertension should be treated with a combination of nonpharmacologic and antihypertensive drug therapy.';
      } else if (s >= 130 || d >= 80) {
        cat = 'Stage 1 hypertension (SBP 130–139 or DBP 80–89 mmHg)';
        if (highRisk) {
          drug = true; when = '1 month';
          why = 'Assessed as at high risk for ASCVD (prior CVD, or no CVD but high risk by risk calculator or phenotype: stage 1 HTN and age ≥65, or DM, or CKD). Antihypertensive medication is added to the nondrug approaches. About 30% of U.S. adults with stage 1 are in this group.';
        } else {
          when = '3–6 months';
          why = 'Not at high risk (no prior CVD, or no CVD and not at high risk by risk calculator). Most adults with stage 1 hypertension are managed by active application of nonpharmacologic interventions.';
        }
      } else if (s >= 120) {
        cat = 'Elevated BP (SBP 120–129 and DBP <80 mmHg)'; when = '3–6 months';
        why = 'Adults with an elevated BP are actively advised nonpharmacologic therapy.';
      } else {
        cat = 'Normal BP (SBP/DBP <120/80 mmHg)'; when = '12 months';
        why = 'Encourage a healthy lifestyle in adults with a normal BP.';
      }
      const stage1 = (s < 140 && d < 90) && (s >= 130 || d >= 80);
      Array.from(riskBox.querySelectorAll('input')).forEach((i) => { i.disabled = !stage1; });
      act = drug ? 'Antihypertensive drug therapy in addition to nonpharmacologic therapy'
        : (s >= 120 || d >= 80) ? 'Active application of nonpharmacologic therapy (Table 288-2)'
        : 'Encourage healthy lifestyle habits (Table 288-2)';
      out.innerHTML = '<p><b>Category:</b> ' + esc(cat) + '</p><p><b>Action:</b> ' + esc(act) + '</p>' +
        '<p><b>Reassess after:</b> ' + esc(when) + '</p><p class="w-note">' + esc(why) + '</p>';
    }
    S.addEventListener('input', calc); D.addEventListener('input', calc);
    calc();
  })();

  /* ------------------------------------------------ 4. Lifestyle SBP estimator (Table 288-2 and text) */
  (function () {
    const root = document.querySelector('#w-lifestyle .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">Average SBP reductions from the book’s trials. Choose whether the patient has hypertension, then set each intervention. Each line is a separate trial average, not a combined prediction.</p>' +
      '<div class="w-choices" id="ls-htn" role="group" aria-label="Does the patient have hypertension?">' +
        '<button type="button" data-v="1" aria-pressed="true">With hypertension</button><button type="button" data-v="0" aria-pressed="false">Without hypertension</button></div>' +
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="ls-wt">Weight lost (kg)</label><output id="ls-wt-o">0</output><input type="range" id="ls-wt" min="0" max="20" step="0.5" value="0"></div>' +
        '<div class="w-row"><label for="ls-na">Sodium intake reduced (mg/d)</label><output id="ls-na-o">0</output><input type="range" id="ls-na" min="0" max="4600" step="100" value="0"></div>' +
        '<div class="w-row"><label for="ls-al">Alcohol reduced (standard drinks/d)</label><output id="ls-al-o">0</output><input type="range" id="ls-al" min="0" max="6" step="1" value="0"></div>' +
      '</div><div>' +
        '<label class="w-check"><input type="checkbox" id="ls-dash"> Good adherence to the DASH diet</label>' +
        '<label class="w-check"><input type="checkbox" id="ls-k"> Potassium supplementation (diet preferred)</label>' +
        '<label class="w-check"><input type="checkbox" id="ls-kx"> Hyperkalemia, advanced kidney disease, or medicines that raise potassium (K-sparing diuretic, RAAS inhibitor, MRA)</label>' +
        '<div class="w-row"><label for="ls-pa">Physical activity</label><span></span><select class="w-select" id="ls-pa"><option value="0">None</option><option value="a">Aerobic exercise</option><option value="ad">Aerobic plus dynamic resistance</option></select></div>' +
      '</div></div>' +
      '<div class="w-out" id="ls-out" aria-live="polite"></div>';
    const q = (id) => root.querySelector(id);
    const wt = q('#ls-wt'), na = q('#ls-na'), al = q('#ls-al'), dash = q('#ls-dash'), k = q('#ls-k'), kx = q('#ls-kx'), pa = q('#ls-pa');
    const out = q('#ls-out'), htnWrap = q('#ls-htn');
    if (!wt || !na || !al || !dash || !k || !kx || !pa || !out || !htnWrap) return;
    let htn = true;
    htnWrap.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      htn = b.dataset.v === '1';
      Array.from(htnWrap.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      calc();
    });
    function calc() {
      const w = Math.max(0, Number(wt.value) || 0), n = Math.max(0, Number(na.value) || 0), a = Math.max(0, Number(al.value) || 0);
      q('#ls-wt-o').textContent = w.toFixed(1) + ' kg';
      q('#ls-na-o').textContent = n + ' mg';
      q('#ls-al-o').textContent = a + (a === 1 ? ' drink' : ' drinks');
      const rows = [];
      rows.push(['Weight loss', w > 0 ? '≈ ' + (w * 1).toFixed(1) + ' mmHg (about 1 mmHg per kg lost)' : 'No weight loss set']);
      rows.push(['Sodium reduction', n > 0 ? '≈ ' + (n / 2300 * 5.5).toFixed(1) + ' mmHg (about 5.5 mmHg per 2300 mg decrement; the effect is greater with hypertension)' : 'No change set']);
      rows.push(['Alcohol reduction', a > 0 ? '≈ ' + (a * 1.5).toFixed(1) + ' mmHg (observational: SBP ~1.5 mmHg higher per standard drink; the largest meta-analysis of RCTs found ~5.5 mmHg overall)' : 'No change set']);
      rows.push(['DASH diet', dash.checked ? (htn ? '≈ 5 mmHg' : '≈ 2–3 mmHg') + ' with good adherence' : 'Not selected']);
      if (k.checked && kx.checked) rows.push(['Potassium', 'Contraindicated here: do not supplement in hyperkalemia, advanced kidney disease, or with medicines that raise the risk of hyperkalemia.']);
      else rows.push(['Potassium', k.checked ? (htn ? '≈ 5 mmHg' : '≈ 3 mmHg') + ' (Table 288-2); greater in black patients and with high sodium intake' : 'Not selected']);
      const p = pa.value;
      rows.push(['Physical activity', p === '0' ? 'Not selected'
        : htn ? (p === 'a' ? '≈ 5 mmHg with aerobic exercise (≥150 min/week)' : '≈ 7 mmHg per Table 288-2 (the text gives ~6.5 mmHg)')
        : (p === 'a' ? '3–5 mmHg in studies of adults without hypertension' : 'No combined estimate printed for adults without hypertension')]);
      out.innerHTML = '<ul>' + rows.map((r) => '<li><b>' + esc(r[0]) + ':</b> ' + esc(r[1]) + '</li>').join('') + '</ul>';
    }
    [wt, na, al, dash, k, kx, pa].forEach((el) => { el.addEventListener('input', calc); el.addEventListener('change', calc); });
    calc();
  })();
});
