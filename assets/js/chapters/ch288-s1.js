/* Chapter 288 · Hypertension (page 1) — page widgets.
   All numbers, cut-offs and reasoning come from the section text and Table 288-1. */
Site.ready(() => {
  'use strict';

  /* Shared helper: a "choose one option per case" quiz that gives the book's reasoning as feedback. */
  function caseQuiz(rootSel, key, options, cases, labelText) {
    const root = document.querySelector(rootSel + ' .w-body');
    if (!root) return;
    let idx = 0, right = 0, answered = false;
    root.innerHTML = '<p class="w-note" data-r="prog" aria-live="polite"></p><p class="w-case" data-r="case"></p>' +
      '<div class="w-choices" data-r="opts" role="group" aria-label="' + Site.esc(labelText) + '"></div>' +
      '<div class="w-feedback" data-r="fb" hidden aria-live="polite"></div>' +
      '<div class="w-row-btns"><button type="button" class="btn primary" data-r="next" hidden>Next</button> <button type="button" class="btn" data-r="reset">Start again</button></div>';
    const q = (n) => root.querySelector('[data-r="' + n + '"]');
    const prog = q('prog'), cs = q('case'), opts = q('opts'), fb = q('fb'), next = q('next'), reset = q('reset');
    if (!prog || !cs || !opts || !fb || !next || !reset) return;
    Object.keys(options).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = options[k];
      b.addEventListener('click', () => choose(k, b));
      opts.appendChild(b);
    });
    const keys = Object.keys(options);
    function show() {
      answered = false;
      fb.hidden = true; next.hidden = true;
      Array.from(opts.children).forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      if (idx >= cases.length) {
        prog.textContent = 'Finished: ' + right + ' of ' + cases.length + ' correct.';
        cs.textContent = 'You have worked through all ' + cases.length + ' items. Press Start again to retry.';
        opts.hidden = true;
        return;
      }
      opts.hidden = false;
      prog.textContent = 'Item ' + (idx + 1) + ' of ' + cases.length + ' · ' + right + ' correct so far';
      cs.textContent = cases[idx].t;
    }
    function choose(k, btn) {
      if (answered || idx >= cases.length) return;
      answered = true;
      const c = cases[idx];
      const ok = k === c[key];
      if (ok) right++;
      Array.from(opts.children).forEach((b) => { b.disabled = true; });
      btn.setAttribute('aria-pressed', 'true');
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: the answer is ' + options[c[key]] + '. ') + c.why;
      next.hidden = false;
      next.textContent = idx + 1 >= cases.length ? 'See score' : 'Next';
    }
    next.addEventListener('click', () => { idx++; show(); });
    reset.addEventListener('click', () => { idx = 0; right = 0; show(); });
    if (keys.length) show();
  }

  /* ------------------------------------------------ 1. Which drug class does this? */
  caseQuiz('#w-drug-site', 'a', {
    vaso: 'Vasodilator / CCB',
    raas: 'RAAS blocker (ACEI, ARB, renin inhibitor)',
    beta: 'Beta blocker',
    thz: 'Thiazide / thiazide-like',
    loop: 'Loop diuretic',
    mra: 'MRA (aldosterone antagonist)',
    cai: 'Carbonic anhydrase inhibitor'
  }, [
    { t: 'Blocks the vasoconstricting effects of angiotensin II and the sodium-retaining effects of aldosterone; some patients develop angioedema because bradykinin inactivation is also inhibited.', a: 'raas',
      why: 'Agents that block the RAAS act on angiotensin II and aldosterone. ACEIs also inhibit inactivation of the vasodilator bradykinin, resulting in angioedema in some patients.' },
    { t: 'Works by inducing arteriolar vasodilation.', a: 'vaso',
      why: 'Direct vasodilators and calcium channel blockers (CCBs) work by inducing arteriolar vasodilation.' },
    { t: 'Impairs the action of sympathetic system neurotransmitters that stimulate vasoconstriction and heart rate.', a: 'beta',
      why: 'Beta blockers tend to affect BP by impairing the action of sympathetic system neurotransmitters that stimulate vasoconstriction and heart rate.' },
    { t: 'Enhances sodium excretion in the distal convoluted tubule; a mainstay of drug therapy for BP control. Long term, the BP effect comes from reduced peripheral arteriolar resistance.', a: 'thz',
      why: 'Thiazide and thiazide-like diuretics reduce intravascular volume, but over the long term their effect on BP is through reducing peripheral arteriolar resistance.' },
    { t: 'A potent diuretic acting in the loop of Henle; relatively short-acting and better suited to sodium excretion than BP reduction.', a: 'loop',
      why: 'Loop diuretics are more potent diuretics that produce sodium excretion in the loop of Henle.' },
    { t: 'Acts in the distal tubule, connecting tubule and cortical collecting duct to antagonise aldosterone at mineralocorticoid receptor sites.', a: 'mra',
      why: 'Mineralocorticoid receptor antagonists (MRAs), or aldosterone antagonists, are diuretics working in the distal tubule, including the distal convoluted tubule, connecting tubule and cortical collecting duct.' },
    { t: 'Diuretic effect in the proximal tubules; rarely used for BP because of side effects and diminishing efficacy over time.', a: 'cai',
      why: 'Carbonic anhydrase inhibitors have a diuretic effect in the proximal tubules, but due to side effects and diminishing efficacy over time they are rarely used for BP control.' }
  ], 'Choose the drug class');

  /* ------------------------------------------------ 2. Spot the technique error */
  caseQuiz('#w-technique', 'a', { ok: 'Meets the book’s technique', bad: 'Technique error' }, [
    { t: 'The patient finishes a coffee in the waiting room and is measured two minutes later.', a: 'bad',
      why: 'The patient should abstain from caffeine, smoking, alcohol or exercise for 30 min and avoid a full bladder before the measurements.' },
    { t: 'The patient sits for 3–5 min in a quiet room with a comfortable temperature, without a phone, before the first reading.', a: 'ok',
      why: 'The book asks for a quiet room, a 3–5 min rest and no talking or distractions such as cell phone use during the rest and the measurements.' },
    { t: 'The nurse chats with the patient during the rest period to put them at ease.', a: 'bad',
      why: 'The patient should avoid talking or distractions during the rest period and subsequent BP measurements (Fig. 288-2: no talking during rest period and between measurements).' },
    { t: 'The patient sits with an upright back support, feet flat on the ground, and the arm supported so the cuff is at heart level.', a: 'ok',
      why: 'This is the seated position the book describes: back supported, feet flat, measurement arm comfortably supported with the cuff at heart level.' },
    { t: 'The cuff is wrapped over a rolled-up sleeve.', a: 'bad',
      why: 'Fig. 288-2 shows the cuff applied to the bare upper arm, approximately 2–3 cm above the elbow crease, with the arm bare and resting.' },
    { t: 'A clinically validated, preferably automated device with a cuff sized to the arm, measuring at the mid-brachial level.', a: 'ok',
      why: 'The book asks for a clinically validated, preferably automated device, a correctly sized cuff and measurement at the mid-brachial level.' },
    { t: 'One reading at the first visit is recorded as the patient’s usual BP.', a: 'bad',
      why: 'BP varies randomly within and between visits: use an average of two or more readings at two or more visits to estimate the usual level.' },
    { t: 'At the first visit the readings are taken by a trained, preferably certified, team member using the arm with the highest pressure.', a: 'ok',
      why: 'This is the book’s recommendation. The results and their clinical implications should then be explained to the patient.' }
  ], 'Is this technique correct?');

  /* ------------------------------------------------ 3. BP classifier (Table 288-1) */
  (function () {
    const root = document.querySelector('#w-bp-class .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">Enter the average of two or more readings. The book’s rule: when SBP and DBP fall in different categories, choose the higher.</p>' +
      '<div class="w-choices" data-r="pre" role="group" aria-label="Example readings"></div>' +
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="bc-s">SBP</label><output for="bc-s" data-r="so">118 mmHg</output><input id="bc-s" type="range" min="80" max="200" step="1" value="118"></div>' +
      '<div class="w-row"><label for="bc-d">DBP</label><output for="bc-d" data-r="do">76 mmHg</output><input id="bc-d" type="range" min="40" max="120" step="1" value="76"></div>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" data-r="cat">Normal BP</span><p class="w-seg-note" data-r="why"></p></div></div>';
    const S = root.querySelector('#bc-s'), D = root.querySelector('#bc-d');
    const so = root.querySelector('[data-r="so"]'), dout = root.querySelector('[data-r="do"]');
    const cat = root.querySelector('[data-r="cat"]'), why = root.querySelector('[data-r="why"]');
    const pre = root.querySelector('[data-r="pre"]');
    if (!S || !D || !so || !dout || !cat || !why || !pre) return;
    const NAMES = ['Normal BP', 'Elevated BP', 'Stage 1 hypertension', 'Stage 2 hypertension'];
    const sCat = (s) => (s >= 140 ? 3 : s >= 130 ? 2 : s >= 120 ? 1 : 0);
    const dCat = (d) => (d >= 90 ? 3 : d >= 80 ? 2 : 0);
    function update() {
      const s = Math.max(80, Math.min(200, Number(S.value) || 118));
      const d = Math.max(40, Math.min(120, Number(D.value) || 76));
      so.textContent = s + ' mmHg';
      dout.textContent = d + ' mmHg';
      const a = sCat(s), b = dCat(d), c = Math.max(a, b);
      cat.textContent = NAMES[c];
      why.textContent = 'SBP ' + s + ' alone: ' + NAMES[a] + '. DBP ' + d + ' alone: ' + NAMES[b] + '. ' +
        (a === b ? 'Both agree.' : 'They differ, so the higher classification is used.');
    }
    [[118, 76], [124, 78], [128, 84], [134, 76], [138, 92], [150, 82]].forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = p[0] + '/' + p[1];
      btn.addEventListener('click', () => { S.value = p[0]; D.value = p[1]; update(); });
      pre.appendChild(btn);
    });
    S.addEventListener('input', update);
    D.addEventListener('input', update);
    update();
  })();

  /* ------------------------------------------------ 4. Office vs out-of-office phenotype */
  (function () {
    const root = document.querySelector('#w-phenotype .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">Choose the office result and the out-of-office result (home or ambulatory). “Hypertensive range” means the criteria for hypertension are met.</p>' +
      '<div class="w-group"><p id="ph-o-l">Office BP</p><div class="w-choices" data-r="off" role="group" aria-labelledby="ph-o-l"></div></div>' +
      '<div class="w-group"><p id="ph-x-l">Out-of-office BP</p><div class="w-choices" data-r="out" role="group" aria-labelledby="ph-x-l"></div></div>' +
      '<label class="w-check"><input type="checkbox" data-r="oda"> Office BP elevated but nonhypertensive, with end-organ damage (e.g. left ventricular hypertrophy or proteinuria)</label>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" data-r="res"></span><p data-r="txt"></p></div>';
    const off = root.querySelector('[data-r="off"]'), out = root.querySelector('[data-r="out"]');
    const oda = root.querySelector('[data-r="oda"]');
    const res = root.querySelector('[data-r="res"]'), txt = root.querySelector('[data-r="txt"]');
    if (!off || !out || !oda || !res || !txt) return;
    const st = { o: 'high', x: 'none' };
    function group(el, key, opts) {
      opts.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = o[1]; b.dataset.v = o[0];
        b.addEventListener('click', () => { st[key] = o[0]; update(); });
        el.appendChild(b);
      });
    }
    group(off, 'o', [['high', 'Hypertensive range'], ['low', 'Nonhypertensive']]);
    group(out, 'x', [['none', 'Not measured yet'], ['high', 'Hypertensive range'], ['low', 'Nonhypertensive']]);
    function update() {
      Array.from(off.children).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.o)));
      Array.from(out.children).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.x)));
      oda.disabled = st.o !== 'low';
      let r, t;
      if (st.x === 'none') {
        if (st.o === 'high') {
          r = 'Confirm out of the office';
          t = 'Guidelines commonly recommend complementing office BP readings with out-of-office measurements to confirm high office readings. Home BP is the most practical approach.';
        } else if (oda.checked) {
          r = 'Suspect masked hypertension';
          t = 'Masked hypertension should be suspected especially in adults with an elevated but nonhypertensive office BP and evidence of end-organ damage such as left ventricular hypertrophy or proteinuria. Measure out of the office.';
        } else {
          r = 'No out-of-office result yet';
          t = 'Office BP provides a limited and potentially biased depiction of the usual BP; out-of-office readings probe for higher or lower BPs outside the office.';
        }
      } else if (st.o === 'high' && st.x === 'high') {
        r = 'Sustained hypertension';
        t = 'Office and out-of-office BP both meet the criteria for hypertension. The BP for recognition of hypertension is the same for office and home BP measurements (SBP ≥130 and DBP ≥80 mmHg).';
      } else if (st.o === 'high' && st.x === 'low') {
        r = 'White coat hypertension';
        t = 'CVD risk profile is more like those without than those with sustained hypertension. May be best treated with nonpharmacologic interventions, with careful monitoring to recognise a transition to sustained hypertension.';
      } else if (st.o === 'low' && st.x === 'high') {
        r = 'Masked hypertension';
        t = 'CVD risk profile is like sustained hypertension. May be better treated with a combination of antihypertensive drugs in addition to nonpharmacologic therapy.';
      } else {
        r = 'Nonhypertensive in both settings';
        t = 'Neither the office nor the out-of-office readings meet the criteria for hypertension.';
      }
      res.textContent = r;
      txt.textContent = t;
    }
    oda.addEventListener('change', update);
    update();
  })();

  /* ------------------------------------------------ 5. Risk estimator */
  (function () {
    const root = document.querySelector('#w-risk .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">Set the patient’s features. Age ranges and the ≥10% cut-off are the book’s.</p>' +
      '<label class="w-check"><input type="checkbox" data-r="cvd"> History of a prior CVD complication</label>' +
      '<div class="w-row"><label for="rk-a">Age</label><output for="rk-a" data-r="ao">52 years</output><input id="rk-a" type="range" min="18" max="90" step="1" value="52"></div>' +
      '<div class="w-row"><label for="rk-r">10-year ASCVD risk (pooled cohort equations)</label><output for="rk-r" data-r="ro">8%</output><input id="rk-r" type="range" min="0" max="40" step="1" value="8"></div>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" data-r="head"></span><p data-r="l1"></p><p data-r="l2"></p><p data-r="l3"></p></div>';
    const q = (n) => root.querySelector('[data-r="' + n + '"]');
    const cvd = q('cvd'), A = root.querySelector('#rk-a'), R = root.querySelector('#rk-r');
    const ao = q('ao'), ro = q('ro'), head = q('head'), l1 = q('l1'), l2 = q('l2'), l3 = q('l3');
    if (!cvd || !A || !R || !ao || !ro || !head || !l1 || !l2 || !l3) return;
    function update() {
      const age = Math.max(18, Math.min(90, Number(A.value) || 52));
      const risk = Math.max(0, Math.min(40, Number(R.value) || 0));
      ao.textContent = age + ' years';
      ro.textContent = risk + '%';
      R.disabled = cvd.checked || age < 40 || age > 75;
      A.disabled = false;
      if (cvd.checked) {
        head.textContent = 'High risk of recurrent CVD events';
        l1.textContent = 'Patients with a history of a prior CVD complication are known to be at high risk for recurrent CVD events.';
        l2.textContent = 'A risk calculator is for those without a history of prior CVD.';
        l3.textContent = '';
        return;
      }
      const pce = age >= 40 && age <= 75, prev = age >= 30 && age <= 70;
      const tools = [];
      if (pce) tools.push('pooled cohort equations (recommended for U.S. adults 40–75 years of age)');
      if (prev) tools.push('PREVENT (U.S. adults aged 30–70 years; 10- and 30-year CVD risk, including heart failure)');
      l1.textContent = tools.length ? 'Tools that fit: ' + tools.join('; and ') + '.' : 'The book’s age ranges (pooled cohort equations 40–75, PREVENT 30–70) do not cover this age.';
      if (pce) {
        if (risk >= 10) {
          head.textContent = 'High risk (10-year ASCVD risk ≥10%)';
          l2.textContent = 'Those with a 10-year risk of ASCVD ≥10% should be considered at high risk. With stage 1 hypertension, this makes antihypertensive drug therapy much more appealing.';
        } else {
          head.textContent = 'Below the ≥10% high-risk cut-off';
          l2.textContent = 'With stage 1 hypertension as an isolated risk factor, the 5- or 10-year risk of a CVD event may be quite small and limit enthusiasm for introducing antihypertensive drug therapy.';
        }
        l3.textContent = prev ? 'PREVENT is the AHA’s updated model and is expected over time to replace the pooled cohort equations.' : '';
      } else {
        head.textContent = prev ? 'Use PREVENT' : 'No estimator range given';
        l2.textContent = 'The ≥10% cut-off is the book’s threshold for the pooled cohort equations, which are recommended for ages 40–75.';
        l3.textContent = '';
      }
    }
    cvd.addEventListener('change', update);
    A.addEventListener('input', update);
    R.addEventListener('input', update);
    update();
  })();
});
