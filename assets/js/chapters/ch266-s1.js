/* Widgets for ch266-s1: phenotype classifier, LVEF ladder, evaluation sorter. */
(function () {
  'use strict';

  /* ------------------------------------------------ generic one-at-a-time chooser */
  function chooser(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    let pos = 0;
    let score = 0;
    let answered = false;
    const store = window.Site && Site.store;
    const best = store ? (store.get(mountId, { best: 0 }) || { best: 0 }) : { best: 0 };

    root.innerHTML =
      '<p class="w-note" id="' + mountId + '-intro">' + cfg.intro + '</p>' +
      '<div class="meter" aria-hidden="true" style="margin:8px 0 12px"><i id="' + mountId + '-meter" style="width:0%"></i></div>' +
      '<p class="lead-label" id="' + mountId + '-count"></p>' +
      '<p id="' + mountId + '-prompt" style="font-weight:600;margin:6px 0 12px"></p>' +
      '<div class="w-choices" id="' + mountId + '-opts" role="group" aria-label="' + cfg.groupLabel + '"></div>' +
      '<div class="w-feedback" id="' + mountId + '-fb" aria-live="polite" hidden></div>' +
      '<div style="margin-top:12px"><button class="btn primary" type="button" id="' + mountId + '-next" hidden>Next case</button></div>';

    const meter = root.querySelector('#' + mountId + '-meter');
    const count = root.querySelector('#' + mountId + '-count');
    const prompt = root.querySelector('#' + mountId + '-prompt');
    const opts = root.querySelector('#' + mountId + '-opts');
    const fb = root.querySelector('#' + mountId + '-fb');
    const next = root.querySelector('#' + mountId + '-next');
    if (!meter || !count || !prompt || !opts || !fb || !next) return;

    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      if (pos >= items.length) {
        finish();
        return;
      }
      const it = items[pos];
      meter.style.width = Math.max(0, Math.min(100, (pos / items.length) * 100)) + '%';
      count.textContent = cfg.noun + ' ' + (pos + 1) + ' of ' + items.length;
      prompt.textContent = it.text;
      opts.innerHTML = '';
      cfg.options.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.key = o.key;
        b.setAttribute('aria-pressed', 'false');
        b.textContent = o.label;
        opts.appendChild(b);
      });
    }

    function finish() {
      meter.style.width = '100%';
      count.textContent = 'Finished';
      prompt.textContent = 'You placed ' + score + ' of ' + items.length + ' correctly.';
      if (score > best.best) {
        best.best = score;
        if (store) store.set(mountId, best);
      }
      opts.innerHTML = '';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (score === items.length ? 'ok' : 'no');
      fb.textContent = (score === items.length ? 'All correct. ' : 'Reread the rows of the table for the ones you missed. ') + 'Best on this device: ' + best.best + ' of ' + items.length + '.';
      next.textContent = 'Start again';
      next.hidden = false;
      next.dataset.mode = 'reset';
    }

    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]');
      if (!b || answered) return;
      answered = true;
      const it = items[pos];
      const ok = b.dataset.key === it.ans;
      if (ok) score++;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      const label = (cfg.options.find((o) => o.key === it.ans) || {}).label || '';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct: ' : '✕ Not quite. The answer is ' + label + '. ') + it.why;
      next.textContent = pos + 1 >= items.length ? 'See result' : 'Next ' + cfg.noun.toLowerCase();
      next.dataset.mode = 'next';
      next.hidden = false;
    });

    next.addEventListener('click', () => {
      if (next.dataset.mode === 'reset') {
        pos = 0;
        score = 0;
      } else {
        pos++;
      }
      show();
    });

    show();
  }

  function initPhenotype() {
    chooser('w-phenotype', {
      noun: 'Case',
      groupLabel: 'Choose the phenotype',
      intro: 'Each case gives findings from Table 266-1. Pick the phenotype they describe.',
      options: [
        { key: 'hcm', label: 'HCM' },
        { key: 'dcm', label: 'DCM' },
        { key: 'rcm', label: 'RCM' },
        { key: 'acmlv', label: 'ACM-LV' },
        { key: 'acmrv', label: 'ACM-RV (ARVC)' }
      ],
      items: [
        { text: 'A man has septal thickness 18 mm, LVEF 0.66 and a normal LV chamber volume. Aortic stenosis has been excluded.', ans: 'hcm',
          why: 'Septal thickness ≥15 mm in men, LVEF ≥ normal (usually >0.60) and LV chamber volume ≤normal define HCM; aortic stenosis must be excluded.' },
        { text: 'A woman has LVEF 0.32 and LVEDV >112% of normal for age and sex. Coronary disease, infarction and primary valve disease have been excluded.', ans: 'dcm',
          why: 'Early DCM is LVEF ≤0.50 and/or LVEDV >112% normal. Structural heart disease such as coronary artery disease, infarction from other cause, or primary valve disease is the common challenge to exclude.' },
        { text: 'Marked atrial enlargement, moderate-severe diastolic dysfunction, a mildly reduced LVEF, and clinical right heart failure dominating the picture.', ans: 'rcm',
          why: 'RCM is a functional diagnosis from moderate-severe diastolic dysfunction and/or elevated filling pressures; atrial enlargement is usually marked and, although both ventricles are affected, clinical right heart failure often dominates.' },
        { text: 'Ventricular tachyarrhythmias dominate while LVEF is 0.45. Morphology meets DCM criteria and a primary prevention ICD is being weighed.', ans: 'acmlv',
          why: 'In ACM-LV the morphologic criteria are generally those for DCM, but ventricular tachyarrhythmias dominate without or before severely reduced LVEF; a primary prevention ICD is considered even when LVEF >0.35.' },
        { text: 'Ventricular arrhythmias with abnormal RV function or structure, assessed with the modified task force criteria from 2010 (major and minor criteria).', ans: 'acmrv',
          why: 'That is ACM-RV, also termed ARVC. Cardiac sarcoidosis can cause predominantly RV involvement with ventricular arrhythmias, RV wall motion abnormalities, aneurysms, and dilation.' },
        { text: 'A young man whose brother has known HCM has septal thickness 14 mm and LVEF 0.64.', ans: 'hcm',
          why: 'A thickness of 13–14 mm may be diagnostic in relatives of a proband with known HCM or with a positive genetic test.' },
        { text: 'Marked wall thickness with restrictive physiology and elevated filling pressures; amyloidosis, an inherited storage disease or an inborn metabolic disease is suspected.', ans: 'rcm',
          why: 'Marked wall thickness in RCM suggests amyloidosis, inherited storage diseases or inborn metabolic diseases.' }
      ]
    });
  }

  function initEval() {
    chooser('w-eval', {
      noun: 'Item',
      groupLabel: 'Choose the block of Table 266-2',
      intro: 'Table 266-2 has three blocks. Decide which block each item sits in, then check yourself against the table below.',
      options: [
        { key: 'clin', label: 'Clinical Evaluation' },
        { key: 'lab', label: 'Laboratory Evaluation' },
        { key: 'sus', label: 'When Specific Diagnoses Are Suspected' }
      ],
      items: [
        { text: 'Detailed family history of heart failure, cardiomyopathy, skeletal myopathy, conduction disorders, tachyarrhythmias, and sudden death', ans: 'clin', why: 'It is part of the Clinical Evaluation block.' },
        { text: 'Assessment of jugular venous pressure, edema, orthostatic blood pressure, adequacy of perfusion', ans: 'clin', why: 'It is part of the Clinical Evaluation block.' },
        { text: 'Electrocardiogram', ans: 'lab', why: 'It is listed first under Laboratory Evaluation, with the chest radiograph and echocardiogram.' },
        { text: 'Magnetic resonance imaging for evidence of myocardial inflammation and fibrosis', ans: 'lab', why: 'MRI is listed under Laboratory Evaluation, after the two-dimensional and Doppler echocardiogram.' },
        { text: 'Serum iron, transferrin saturation', ans: 'lab', why: 'It is in the chemistry list under Laboratory Evaluation.' },
        { text: 'Total eosinophil count if abnormal % on differential', ans: 'lab', why: 'It is in the hematology list under Laboratory Evaluation.' },
        { text: 'History of alcohol, illicit drugs, chemotherapy or radiation therapy', ans: 'clin', why: 'It is part of the Clinical Evaluation block.' },
        { text: 'Respiratory pathogen panel during acute respiratory syndromes', ans: 'sus', why: 'It heads the block Evaluation When Specific Diagnoses Are Suspected.' },
        { text: 'Genetic counseling and testing with multigene cardiomyopathy panel', ans: 'sus', why: 'It is listed under Evaluation When Specific Diagnoses Are Suspected.' },
        { text: 'Endomyocardial biopsy including sample for electron microscopy when suspecting specific diagnosis with therapeutic implications', ans: 'sus', why: 'It is listed under Evaluation When Specific Diagnoses Are Suspected.' },
        { text: 'Catheterization with coronary angiography in patients who have evidence of ischemia/infarction and are candidates for intervention', ans: 'sus', why: 'It is listed under Evaluation When Specific Diagnoses Are Suspected.' },
        { text: 'Cardiac troponin level', ans: 'lab', why: 'It is in the chemistry list under Laboratory Evaluation.' }
      ]
    });
  }

  /* ------------------------------------------------------------ LVEF ladder */
  function initLvef() {
    const root = document.querySelector('#w-lvef .w-body');
    if (!root) return;
    const MIN = 0.10, MAX = 0.70;
    const X0 = 20, W = 560;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="lv-in">LVEF</label>' +
            '<output for="lv-in" id="lv-out">0.35</output>' +
            '<input id="lv-in" type="range" min="0.10" max="0.70" step="0.01" value="0.35">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="lv-acm"><span>Ventricular tachyarrhythmias dominate</span></label>' +
          '<p class="w-note">Drag the slider to an ejection fraction and read which statements of Table 266-1 apply.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="lv-big">0.35</span>' +
          '<div id="lv-zone" style="font-weight:650;margin-top:2px"></div>' +
        '</div>' +
      '</div>' +
      '<svg class="w-svg" viewBox="0 0 600 120" role="img" aria-label="LVEF scale from 0.10 to 0.70 with zones at 0.35, 0.40 and 0.50 and a marker for the chosen value">' +
        '<rect id="lv-z1" x="0" y="20" width="0" height="46" fill="var(--coral)" opacity="0.22"></rect>' +
        '<rect id="lv-z2" x="0" y="20" width="0" height="46" fill="var(--gold)" opacity="0.22"></rect>' +
        '<rect id="lv-z3" x="0" y="20" width="0" height="46" fill="var(--blue)" opacity="0.22"></rect>' +
        '<rect id="lv-z4" x="0" y="20" width="0" height="46" fill="var(--plum)" opacity="0.18"></rect>' +
        '<line x1="20" y1="66" x2="580" y2="66" stroke="var(--line-strong)" stroke-width="2"></line>' +
        '<g id="lv-ticks" font-size="22"></g>' +
        '<line id="lv-mark" x1="0" y1="10" x2="0" y2="72" stroke="var(--accent)" stroke-width="3" vector-effect="non-scaling-stroke"></line>' +
        '<circle id="lv-dot" cx="0" cy="66" r="8" fill="var(--accent)"></circle>' +
      '</svg>' +
      '<div class="beat-row">' +
        '<span class="beat" data-kind="warning">≤0.35: ICD threshold zone</span>' +
        '<span class="beat" data-kind="calibration">0.35–0.40: traditional therapy zone</span>' +
        '<span class="beat" data-kind="venous">0.40–0.50: mid-range</span>' +
        '<span class="beat" data-kind="nodal">&gt;0.50: above the DCM criterion</span>' +
      '</div>' +
      '<ul id="lv-list" style="margin:12px 0 0;padding-left:1.2em"></ul>';

    const inp = root.querySelector('#lv-in');
    const out = root.querySelector('#lv-out');
    const big = root.querySelector('#lv-big');
    const zone = root.querySelector('#lv-zone');
    const list = root.querySelector('#lv-list');
    const acm = root.querySelector('#lv-acm');
    const mark = root.querySelector('#lv-mark');
    const dot = root.querySelector('#lv-dot');
    const ticks = root.querySelector('#lv-ticks');
    const zs = [1, 2, 3, 4].map((n) => root.querySelector('#lv-z' + n));
    if (!inp || !out || !big || !zone || !list || !acm || !mark || !dot || !ticks || zs.some((z) => !z)) return;

    const x = (v) => X0 + Math.max(0, Math.min(1, (v - MIN) / (MAX - MIN))) * W;
    const bounds = [MIN, 0.35, 0.40, 0.50, MAX];
    zs.forEach((z, i) => {
      z.setAttribute('x', x(bounds[i]).toFixed(1));
      z.setAttribute('width', Math.max(0, x(bounds[i + 1]) - x(bounds[i])).toFixed(1));
    });
    [0.10, 0.35, 0.40, 0.50, 0.60, 0.70].forEach((v) => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', x(v).toFixed(1));
      t.setAttribute('y', '100');
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('fill', 'var(--ink-soft)');
      t.textContent = v.toFixed(2);
      ticks.appendChild(t);
    });

    function update() {
      let v = Number(inp.value);
      if (!isFinite(v)) v = 0.35;
      v = Math.max(MIN, Math.min(MAX, v));
      const vs = v.toFixed(2);
      out.textContent = vs;
      big.textContent = vs;
      mark.setAttribute('x1', x(v).toFixed(1));
      mark.setAttribute('x2', x(v).toFixed(1));
      dot.setAttribute('cx', x(v).toFixed(1));

      const r = Math.round(v * 100);
      const msgs = [];
      if (r <= 35) {
        zone.textContent = 'DCM range, at or below the ICD threshold zone';
        msgs.push('Persistent LVEF ≤0.30–0.35 is the threshold for primary prevention ICD.');
      } else if (r <= 40) {
        zone.textContent = 'DCM range';
      } else if (r <= 50) {
        zone.textContent = 'Mid-range LVEF (0.40–0.50)';
      } else {
        zone.textContent = 'Above the DCM criterion';
      }
      if (r <= 40) {
        msgs.push('LVEF ≤0.40 is the threshold for traditionally recommended therapies for heart failure with low LVEF; most clinical DCM presentations are at this level.');
      }
      if (r <= 50) {
        msgs.push('LVEF ≤0.50 meets the LVEF part of the early DCM criterion (LVEF ≤0.50 and/or LVEDV >112% normal for age/sex or LVEDD >95% predicted sex/height).');
      }
      if (r > 40 && r <= 50) {
        msgs.push('Mid-range LVEF is often a transition in DCM: either deterioration from early DCM or improvement into DCM remission.');
      }
      if (r > 40 && r < 50) {
        msgs.push('Mid-range LVEF also includes the rare transition to HCM with LV systolic dysfunction (LVEF <0.50).');
      }
      if (r > 50) {
        msgs.push('This does not meet the LVEF part of the DCM criterion. In HCM the LVEF is ≥ normal.');
      }
      if (r > 60) {
        msgs.push('HCM: LVEF ≥ normal, usually >0.60.');
      }
      msgs.push('RCM is a functional diagnosis from diastolic dysfunction and/or elevated filling pressures, with LVEF usually mildly reduced and occasionally normal.');
      if (acm.checked) {
        msgs.push('Ventricular tachyarrhythmias dominating without or before severely reduced LVEF and heart failure suggest ACM-LV: a primary prevention ICD is considered even when LVEF >0.35.');
      }
      list.innerHTML = msgs.map((m) => '<li>' + Site.esc(m) + '</li>').join('');
    }

    inp.addEventListener('input', update);
    acm.addEventListener('change', update);
    update();
  }

  Site.ready(() => {
    initPhenotype();
    initLvef();
    initEval();
  });
})();
