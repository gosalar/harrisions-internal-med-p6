/* Widgets for ch269-s1: Dilated Cardiomyopathies (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  const esc = (t) => (window.Site && window.Site.esc ? window.Site.esc(String(t)) : String(t));
  const $ = (sel, r) => (r || document).querySelector(sel);

  function saveBest(id, n) {
    try {
      if (!window.Site || !window.Site.store) return;
      const old = window.Site.store.get('best.' + id, 0);
      if (n > old) window.Site.store.set('best.' + id, n);
    } catch (e) { /* storage unavailable */ }
  }
  function readBest(id) {
    try {
      if (window.Site && window.Site.store) return Number(window.Site.store.get('best.' + id, 0)) || 0;
    } catch (e) { /* ignore */ }
    return 0;
  }

  /* --------------------------------------------------------------
     Matcher: one item at a time, pick the category, get the book's reason.
     -------------------------------------------------------------- */
  function matcher(id, cfg) {
    const root = $('#' + id + ' .w-body');
    if (!root) return;
    const n = cfg.items.length;
    const useSelect = cfg.options.length > 7;
    let i = 0;
    let score = 0;
    let answered = false;

    function optLabel(k) {
      const o = cfg.options.find((x) => x.k === k);
      return o ? o.label : '';
    }

    function renderDone() {
      saveBest(id, score);
      root.innerHTML =
        '<div class="w-out" aria-live="polite">' +
        '<span class="w-big">' + score + ' / ' + n + '</span>' +
        '<p class="w-note" style="margin:6px 0 0">Best on this device: ' + readBest(id) + ' / ' + n + '. ' + esc(cfg.doneNote || '') + '</p>' +
        '</div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn primary" data-act="again">Try again</button></p>';
      root.querySelector('[data-act="again"]').addEventListener('click', () => { i = 0; score = 0; render(); });
    }

    function render() {
      if (i >= n) { renderDone(); return; }
      answered = false;
      const it = cfg.items[i];
      let picker;
      if (useSelect) {
        picker =
          '<div class="w-row" style="grid-template-columns:minmax(0,1fr) auto">' +
          '<select class="w-select" aria-label="Your answer" data-pick>' +
          '<option value="">Choose…</option>' +
          cfg.options.map((o) => '<option value="' + esc(o.k) + '">' + esc(o.label) + '</option>').join('') +
          '</select>' +
          '<button type="button" class="btn primary" data-act="check">Check</button></div>';
      } else {
        picker = '<div class="w-choices" role="group" aria-label="Choose a category">' +
          cfg.options.map((o) => '<button type="button" data-k="' + esc(o.k) + '" aria-pressed="false">' + esc(o.label) + '</button>').join('') +
          '</div>';
      }
      root.innerHTML =
        '<p class="w-note">' + esc(cfg.intro) + '</p>' +
        '<div class="meter" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, (i / n) * 100)) + '%"></i></div>' +
        '<p class="w-note">Item ' + (i + 1) + ' of ' + n + ' · correct so far: ' + score + '</p>' +
        '<p class="w-q">' + esc(it.q) + '</p>' +
        picker +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p style="margin:12px 0 0" data-nextwrap hidden><button type="button" class="btn primary" data-act="next">' + (i + 1 < n ? 'Next item' : 'See result') + '</button></p>';

      const fb = root.querySelector('.w-feedback');
      const nextWrap = root.querySelector('[data-nextwrap]');

      function answer(k) {
        if (answered || !k) return;
        answered = true;
        const ok = k === it.a;
        if (ok) score += 1;
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The answer is ' + optLabel(it.a) + '. ') + it.why;
        nextWrap.hidden = false;
        root.querySelectorAll('button[data-k], select[data-pick], [data-act="check"]').forEach((b) => { b.disabled = true; });
        const cur = root.querySelector('button[data-k="' + k + '"]');
        if (cur) cur.setAttribute('aria-pressed', 'true');
      }

      if (useSelect) {
        const sel = root.querySelector('[data-pick]');
        root.querySelector('[data-act="check"]').addEventListener('click', () => answer(sel.value));
      } else {
        root.querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => answer(b.getAttribute('data-k'))));
      }
      root.querySelector('[data-act="next"]').addEventListener('click', () => { i += 1; render(); });
    }
    render();
  }

  /* --------------------------------------------------------------
     Case walkthrough: choose the next step, get the book's reasoning.
     -------------------------------------------------------------- */
  function walk(id, cases) {
    const root = $('#' + id + ' .w-body');
    if (!root) return;
    let ci = 0;
    let si = 0;
    let score = 0;
    let done = false;

    function render() {
      const c = cases[ci];
      const tabs = cases.length > 1
        ? '<div class="w-choices" role="group" aria-label="Choose a case">' +
          cases.map((x, k) => '<button type="button" data-case="' + k + '" aria-pressed="' + (k === ci ? 'true' : 'false') + '">' + esc(x.name) + '</button>').join('') +
          '</div>'
        : '';
      let body;
      if (done) {
        body = '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + c.steps.length + '</span>' +
          '<p class="w-note" style="margin:6px 0 0">' + esc(c.wrap) + '</p></div>' +
          '<p style="margin:12px 0 0"><button type="button" class="btn primary" data-act="restart">Restart this case</button></p>';
      } else {
        const st = c.steps[si];
        body =
          '<p class="w-note">Step ' + (si + 1) + ' of ' + c.steps.length + '</p>' +
          '<div class="meter" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, (si / c.steps.length) * 100)) + '%"></i></div>' +
          '<p class="w-q">' + esc(st.q) + '</p>' +
          '<div class="w-opts" role="group" aria-label="Options">' +
          st.opts.map((o, k) => '<button type="button" class="btn w-opt" data-o="' + k + '" aria-pressed="false">' + esc(o.t) + '</button>').join('') +
          '</div>' +
          '<div class="w-feedback" aria-live="polite" hidden></div>' +
          '<p style="margin:12px 0 0" data-nextwrap hidden><button type="button" class="btn primary" data-act="next">' + (si + 1 < c.steps.length ? 'Next step' : 'See summary') + '</button></p>';
      }
      root.innerHTML = tabs + '<p class="w-vignette"><b>Case.</b> ' + esc(c.vignette) + '</p>' + body;

      root.querySelectorAll('[data-case]').forEach((b) => b.addEventListener('click', () => {
        ci = Number(b.getAttribute('data-case')) || 0; si = 0; score = 0; done = false; render();
      }));
      const rs = root.querySelector('[data-act="restart"]');
      if (rs) rs.addEventListener('click', () => { si = 0; score = 0; done = false; render(); });
      if (done) return;

      const st = c.steps[si];
      const fb = root.querySelector('.w-feedback');
      const nw = root.querySelector('[data-nextwrap]');
      let locked = false;
      root.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const o = st.opts[Number(b.getAttribute('data-o'))];
        if (!o) return;
        if (o.ok) score += 1;
        b.setAttribute('aria-pressed', 'true');
        fb.hidden = false;
        fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
        const right = st.opts.find((x) => x.ok);
        fb.textContent = (o.ok ? '✓ ' : '✕ ') + o.fb + (o.ok || !right ? '' : ' Better: ' + right.t + ' ' + (right.fb || ''));
        nw.hidden = false;
        root.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; });
      }));
      root.querySelector('[data-act="next"]').addEventListener('click', () => {
        if (si + 1 < c.steps.length) { si += 1; } else { done = true; }
        render();
      });
    }
    render();
  }

  /* --------------------------------------------------------------
     PPCM recovery and threshold checklist
     -------------------------------------------------------------- */
  function ppcmRisk() {
    const root = $('#w-ppcm-risk .w-body');
    if (!root) return;
    const factors = [
      { id: 'dim', t: 'Left ventricular end-diastolic dimension ≥0.60' },
      { id: 'race', t: 'Black race' },
      { id: 'late', t: 'Presentation >6 weeks after delivery' },
      { id: 'bio', t: 'Elevated natriuretic peptides, troponin or sFLT1' },
      { id: 'ttn', t: 'Truncating TTN mutation (positive genetic testing)' },
      { id: 'dil', t: 'Marked left ventricular dilation' }
    ];
    root.innerHTML =
      '<p class="w-note">Set the findings of a patient with PPCM. The tool lists the book’s criteria, thresholds and recovery predictors; the book gives no scoring system.</p>' +
      '<div class="w-row"><label for="pp-ef">LVEF</label><output id="pp-ef-out" for="pp-ef">0.40</output>' +
      '<input id="pp-ef" type="range" min="10" max="60" step="1" value="40"></div>' +
      '<div class="pp-checks">' +
      factors.map((f) => '<label class="w-check"><input type="checkbox" id="pp-' + f.id + '"><span>' + esc(f.t) + '</span></label>').join('') +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
      '<div class="meter" aria-hidden="true"><i id="pp-meter" style="width:0%"></i></div>' +
      '<p style="margin:8px 0 4px;font-weight:650" id="pp-head"></p>' +
      '<ul id="pp-list" style="margin:0;padding-left:1.2em"></ul>' +
      '</div>';
    const ef = $('#pp-ef', root);
    const efOut = $('#pp-ef-out', root);
    const head = $('#pp-head', root);
    const list = $('#pp-list', root);
    const meter = $('#pp-meter', root);
    if (!ef || !efOut || !head || !list || !meter) return;

    function update() {
      const v = Math.max(0.1, Math.min(0.6, Number(ef.value) / 100 || 0.4));
      efOut.textContent = v.toFixed(2);
      const on = (k) => { const c = $('#pp-' + k, root); return !!(c && c.checked); };
      let count = 0;
      const rows = [];
      if (v < 0.30) { count += 1; rows.push('LVEF <0.30: recovery is less likely.'); }
      ['dim', 'race', 'late', 'bio'].forEach((k) => {
        if (on(k)) { count += 1; rows.push(factors.find((f) => f.id === k).t + ': recovery is less likely.'); }
      });
      if (on('ttn')) { count += 1; rows.push('Truncating TTN mutations (~15% of PPCM) are associated with lower rates of recovered systolic function; positive genetic testing predicts less recovery.'); }
      const total = 6;
      meter.style.width = Math.max(0, Math.min(100, (count / total) * 100)) + '%';
      head.textContent = count + ' of ' + total + ' listed predictors of less recovery present. Overall, LVEF improves to ≥0.50 in 50–80% of PPCM, often within 6 months.';
      if (v <= 0.45) rows.push('LVEF ≤0.45 meets the usual LVEF criterion for PPCM, if it presents toward the end of pregnancy with no other cardiac diagnosis.');
      else rows.push('LVEF >0.45 does not meet the usual LVEF criterion (≤0.45).');
      if (v < 0.35 || on('dil')) rows.push('LVEF <0.35 or marked dilation: increased incidence of left ventricular thrombus and embolic risk, so anticoagulation is usually prescribed for the first 6 weeks once obstetric bleeding has resolved.');
      if (v < 0.35) rows.push('LVEF <0.35: higher risk of life-threatening arrhythmias at presentation and early after discharge; consideration of a wearable defibrillator is reasonable (burdensome to a new mother).');
      list.innerHTML = rows.map((r) => '<li>' + esc(r) + '</li>').join('');
    }
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    update();
  }

  Site.ready(() => {
    matcher('w-sorter', {
      intro: 'Pick the branch of Table 269-1 where each cause is listed.',
      doneNote: 'Review the table above for any you missed.',
      options: [
        { k: 'inf', label: 'Inflammatory myocarditis' },
        { k: 'tox', label: 'Toxic' },
        { k: 'met', label: 'Metabolic' },
        { k: 'fam', label: 'Familial' },
        { k: 'mis', label: 'Miscellaneous' }
      ],
      items: [
        { q: 'Trypanosoma cruzi (Chagas’ disease)', a: 'inf', why: 'It is listed under Inflammatory Myocarditis, Infective, Parasitic.' },
        { q: 'Sarcoidosis', a: 'inf', why: 'It is listed under Inflammatory Myocarditis, Noninfective, Granulomatous inflammatory disease.' },
        { q: 'Checkpoint inhibitor chemotherapy', a: 'inf', why: 'Despite being a cancer drug, the table lists it under Noninfective Inflammatory Myocarditis (see Chap. 268).' },
        { q: 'Transplant rejection', a: 'inf', why: 'It is listed under Noninfective Inflammatory Myocarditis.' },
        { q: 'Anthracyclines and trastuzumab', a: 'tox', why: 'They are the “Chemotherapeutic agents” line of the Toxic group.' },
        { q: 'Hydroxychloroquine and chloroquine', a: 'tox', why: 'They are listed as “Other therapeutic agents” under Toxic.' },
        { q: 'Lead and mercury', a: 'tox', why: 'They are the “Heavy metals” line of the Toxic group.' },
        { q: 'Thiamine, selenium or carnitine deficiency', a: 'met', why: 'They are the “Nutritional deficiencies” line of the Metabolic group.' },
        { q: 'Pheochromocytoma', a: 'met', why: 'It is listed under Metabolic, Endocrinopathy, with thyroid disease and diabetes mellitus.' },
        { q: 'Obesity', a: 'met', why: 'Obesity is its own line in the Metabolic group.' },
        { q: 'Duchenne’s or Becker’s dystrophy', a: 'fam', why: 'They are dystrophin-related dystrophy, listed under Familial, cardiomyopathy with skeletal myopathy.' },
        { q: 'Kearns-Sayre syndrome', a: 'fam', why: 'It is the mitochondrial myopathy example under Familial, cardiomyopathy with skeletal myopathy.' },
        { q: 'Peripartum cardiomyopathy', a: 'mis', why: 'It is listed under Miscellaneous (Shared Elements of Above Etiologies).' },
        { q: 'Tachycardia-related cardiomyopathy', a: 'mis', why: 'Listed under Miscellaneous: supraventricular arrhythmias with uncontrolled rate, or very frequent nonsustained VT or a high burden of premature ventricular complexes.' },
        { q: 'Arrhythmogenic ventricular cardiomyopathy', a: 'mis', why: 'It is listed under Miscellaneous (Shared Elements of Above Etiologies).' }
      ]
    });

    matcher('w-drugs', {
      intro: 'Which drug class fits the description? Use the book’s patterns.',
      doneNote: 'Re-read the sub-sections above for any that surprised you.',
      options: [
        { k: 'anth', label: 'Anthracyclines (doxorubicin)' },
        { k: 'tras', label: 'Trastuzumab' },
        { k: 'cyc', label: 'Cyclophosphamide, ifosfamide' },
        { k: 'fu', label: '5-Fluorouracil, cisplatin, alkylating agents' },
        { k: 'cyt', label: 'Interferon-α, interleukin 2' },
        { k: 'vegf', label: 'VEGF pathway inhibitors, tyrosine kinase inhibitors' },
        { k: 'btk', label: 'Bruton tyrosine kinase inhibitors (ibrutinib)' },
        { k: 'prot', label: 'Proteasome inhibitors (carfilzomib, bortezomib)' },
        { k: 'imid', label: 'Lenalidomide, thalidomide' },
        { k: 'mek', label: 'MEK inhibitors' },
        { k: 'ici', label: 'Combined immune checkpoint inhibitors' },
        { k: 'hcq', label: 'Chloroquine, hydroxychloroquine' }
      ],
      items: [
        { q: 'Vacuolar degeneration and myofibrillar loss on histology; risk rises with left chest irradiation and higher doses.', a: 'anth', why: 'These are the characteristic histologic changes of anthracycline toxicity; left chest irradiation, higher doses or combination therapies raise the risk.' },
        { q: 'A humanized monoclonal antibody against HER2: more often reversible, but cardiomyopathy may persist in about a third.', a: 'tras', why: 'Trastuzumab cardiomyopathy is more often reversible than anthracycline cardiotoxicity, may persist in about a third and can progress to heart failure and death; toxicity is highest when given with an anthracycline.' },
        { q: 'Cardiotoxicity that generally occurs acutely and only with very high doses.', a: 'cyc', why: 'The book says this about cyclophosphamide and ifosfamide.' },
        { q: 'Recurrent coronary spasm that occasionally leads to depressed contractility.', a: 'fu', why: '5-Fluorouracil, cisplatin and some other alkylating agents can cause recurrent coronary spasm.' },
        { q: 'Acute pericarditis, hypotension and arrhythmias; heart failure during chronic use usually resolves after stopping.', a: 'cyt', why: 'Acute administration of interferon-α, interleukin 2 and other cytokine-based therapies can cause these; clinical heart failure during chronic use usually resolves after discontinuation.' },
        { q: 'Hypertension and proteinuria like preeclampsia, plus ankle edema, periorbital swelling or pleural effusions from local factors, not raised venous pressure.', a: 'vegf', why: 'This is the VEGF-pathway picture. Local fluid accumulation complicates recognition of cardiotoxicity; manage hypertension, withdraw the tyrosine kinase inhibitor when possible, and treat heart failure conventionally.' },
        { q: 'Primary therapy for lymphoid malignancies; the predominant cardiovascular risks are atrial and ventricular arrhythmias as well as heart failure.', a: 'btk', why: 'Bruton tyrosine kinase inhibitors such as ibrutinib are the newer multikinase example the book gives.' },
        { q: 'Myeloma therapy; the more potent agent, carfilzomib, appears more cardiotoxic than bortezomib.', a: 'prot', why: 'Proteasome inhibitors are associated with hypertension, ischemic events, thromboembolism and heart failure.' },
        { q: 'Myeloma drugs that may cause heart failure in addition to venous thromboembolism.', a: 'imid', why: 'Immunomodulatory drugs including lenalidomide and thalidomide.' },
        { q: 'Used for metastatic melanoma; hypertension and cardiomyopathy, especially when co-administered with RAF inhibitors.', a: 'mek', why: 'Mitogen-activated extracellular signal regulated kinase (MEK) inhibitors.' },
        { q: 'Block counterregulatory T-cell suppression and can unleash potentially fatal inflammation toward multiple organs including the heart and vessels.', a: 'ici', why: 'This is the most dramatic toxicity of contemporary cancer therapy; it is discussed in Chap. 268.' },
        { q: 'Used in systemic lupus erythematosus and rheumatoid arthritis; decreased ejection fraction (restrictive or dilated), conduction block, inclusion bodies on biopsy.', a: 'hcq', why: 'The presumed mechanism is impaired lysosomal function with accumulation of inclusion bodies.' }
      ]
    });

    matcher('w-clues', {
      intro: 'Which metabolic or toxic cause does the clue point to?',
      doneNote: 'Re-read the metabolic section for any you missed.',
      options: [
        { k: 'hyper', label: 'Hyperthyroidism' },
        { k: 'hypo', label: 'Hypothyroidism' },
        { k: 'pheo', label: 'Pheochromocytoma' },
        { k: 'renin', label: 'Very high renin state (renal artery stenosis)' },
        { k: 'thia', label: 'Thiamine deficiency (beriberi)' },
        { k: 'ca', label: 'Chronic calcium deficiency' },
        { k: 'phos', label: 'Hypophosphatemia' },
        { k: 'iron', label: 'Hemochromatosis' },
        { k: 'cobalt', label: 'Cobalt toxicity' },
        { k: 'se', label: 'Selenium deficiency' }
      ],
      items: [
        { q: 'New-onset atrial fibrillation, or atrial fibrillation with a rapid ventricular response that is hard to control, in a patient with cardiomyopathy.', a: 'hyper', why: 'Hyperthyroidism should always be considered in this setting; amiodarone, with its substantial iodine content, is the commonest current reason for thyroid abnormalities in cardiac patients.' },
        { q: 'Heart failure with very labile blood pressure and heart rate, episodic palpitations and postural hypotension.', a: 'pheo', why: 'Pheochromocytoma is rare but should be considered; therapy includes α-adrenergic receptor antagonists and definitive surgical extirpation.' },
        { q: 'Modest depression of ejection fraction with little or no ventricular dilation and markedly labile symptoms with flash pulmonary edema.', a: 'renin', why: 'Very high renin states such as renal artery stenosis act through sudden shifts in vascular tone and intravascular volume.' },
        { q: 'Poor nutrition or most calories from alcohol; initially a vasodilated state with very-high-output failure, later low output; prompt recovery with repletion.', a: 'thia', why: 'Beriberi heart disease; it has also been reported in teenagers subsisting only on highly processed foods.' },
        { q: 'Severe chronic heart failure after hypoparathyroidism (particularly postsurgical) or intestinal resection, responding over days or weeks to vigorous repletion.', a: 'ca', why: 'Calcium is essential for excitation-contraction coupling.' },
        { q: 'Starvation, or early refeeding after a prolonged fast, and occasionally hyperalimentation.', a: 'phos', why: 'Hypophosphatemia can develop in these settings; phosphate is a component of high-energy compounds.' },
        { q: 'Dilated-looking heart failure with transferrin saturation >60% in a man; MRI quantitates iron in liver and heart.', a: 'iron', why: 'Hemochromatosis: biopsy is not usually needed; early disease can often be managed by repeated phlebotomy.' },
        { q: 'Cardiomyopathy with polycythemia, hypothyroidism and goiter after an industrial exposure or cobalt alloy hip prosthesis.', a: 'cobalt', why: 'Cobalt affects red cell production and thyroxine; electron microscopy can show dense intramitochondrial particles.' },
        { q: 'Trace element deficiency that can cause cardiomyopathy (Keshan’s disease).', a: 'se', why: 'Deficiency of trace elements such as selenium.' },
        { q: 'Thyroid supplements must be escalated very slowly to avoid worsening tachyarrhythmias and heart failure.', a: 'hypo', why: 'This is the book’s advice for treating hypothyroidism in the cardiac patient.' }
      ]
    });

    walk('w-ppcm-case', [
      {
        name: 'At 36 weeks',
        vignette: 'A 34-year-old woman with twin pregnancy and hypertension, 36 weeks pregnant, has progressive edema and dyspnea. BNP and troponin are elevated and echocardiography shows LVEF 0.35 with no other cardiac diagnosis.',
        wrap: 'PPCM before delivery: congestion-clues, echocardiography, loop diuretics, pregnancy-safe drugs and joint care with maternal-fetal medicine.',
        steps: [
          { q: 'Is this just the edema and dyspnea of pregnancy?', opts: [
            { t: 'Yes: reassure and follow up after delivery', ok: false, fb: 'Edema and dyspnea may be mistakenly attributed to pregnancy, but elevated BNP or troponin, or elevated central venous pressure, are clues to cardiac dysfunction, particularly with hypertension.' },
            { t: 'No: this fits PPCM (LVEF ≤0.45 near the end of pregnancy, no other cardiac diagnosis)', ok: true, fb: 'Criteria generally include an LVEF ≤0.45 presenting toward the end of pregnancy in the absence of another cardiac diagnosis.' },
            { t: 'Unmasked old heart disease, which always shows up in the third trimester', ok: false, fb: 'Pregnancy can unmask previously unrecognized heart disease but usually does so by the second trimester, once the major circulatory changes have occurred.' }
          ] },
          { q: 'Which imaging do you use?', opts: [
            { t: 'Echocardiography; MRI only for complex cases, and without gadolinium', ok: true, fb: 'Echocardiography is usually sufficient for diagnosis; cardiac MRI can be considered in complex cases, but gadolinium should not be used.' },
            { t: 'Gadolinium-enhanced MRI first', ok: false, fb: 'Gadolinium should not be used.' },
            { t: 'No imaging; diagnose from BNP', ok: false, fb: 'Natriuretic peptide is a clue; the diagnosis rests on the LVEF, usually by echocardiography.' }
          ] },
          { q: 'Which drug should you avoid before delivery?', opts: [
            { t: 'Hydralazine/nitrate for hypertension', ok: false, fb: 'Hydralazine/nitrate combinations can be used for hypertension.' },
            { t: 'Digoxin or beta blockers for arrhythmias', ok: false, fb: 'Digoxin and beta blockers can be used if needed for arrhythmias.' },
            { t: 'A renin-angiotensin system inhibitor', ok: true, fb: 'Renin-angiotensin system inhibitors should not be given before delivery because of adverse fetal effects.' }
          ] },
          { q: 'She becomes hemodynamically unstable. What does the book advise?', opts: [
            { t: 'Ongoing hemodynamic monitoring, with a plan for emergency delivery if necessary', ok: true, fb: 'Hemodynamic instability may require ongoing hemodynamic monitoring, and plans should be in place for emergency delivery; close collaboration with the maternal-fetal medicine team is necessary.' },
            { t: 'Wait until spontaneous labor in all cases', ok: false, fb: 'Plans should be in place for emergency delivery if necessary.' }
          ] }
        ]
      },
      {
        name: '4 days after delivery',
        vignette: 'A 31-year-old woman who had preeclampsia, 4 days after delivery, has increasing edema and dyspnea. Echocardiography shows LVEF 0.30. She is hemodynamically stable and wants to breastfeed.',
        wrap: 'PPCM after delivery: diuretics, drugs compatible with breastfeeding, anticoagulation, arrhythmia risk and genetic testing.',
        steps: [
          { q: 'Initial treatment?', opts: [
            { t: 'Loop diuretics as needed to restore normal volume status', ok: true, fb: 'Most cases present within the first week, with edema and dyspnea when urine output does not keep up with fluid mobilization.' },
            { t: 'Fluid loading, because she is breastfeeding', ok: false, fb: 'Breastfeeding is encouraged only when fluid balance can be maintained through the high oral fluid intake required.' }
          ] },
          { q: 'Which drugs have been shown compatible with breastfeeding once she is stable?', opts: [
            { t: 'Metoprolol tartrate, enalapril and spironolactone', ok: true, fb: 'These have been shown to be compatible with breastfeeding.' },
            { t: 'None: breastfeeding must stop', ok: false, fb: 'Breastfeeding was once prohibited but is now generally encouraged where fluid balance can be maintained.' }
          ] },
          { q: 'LVEF is 0.30. What about antithrombotic therapy?', opts: [
            { t: 'None needed in a young woman', ok: false, fb: 'LVEF <0.35 or marked dilation carries increased incidence of left ventricular thrombus and embolic risk.' },
            { t: 'Anticoagulation for the first 6 weeks, once obstetric bleeding has resolved', ok: true, fb: 'This is what is usually prescribed.' }
          ] },
          { q: 'What is reasonable for the arrhythmia risk early after discharge?', opts: [
            { t: 'Consider a wearable defibrillator (burdensome; more data are needed to stratify risk)', ok: true, fb: 'Patients with LVEF <0.35 have a higher risk of life-threatening arrhythmias at presentation and early after discharge.' },
            { t: 'Nothing: arrhythmias are not a concern in PPCM', ok: false, fb: 'Both atrial and ventricular arrhythmias can occur.' }
          ] },
          { q: 'Genetic testing?', opts: [
            { t: 'Consider it: results may affect her recovery prediction and relatives', ok: true, fb: 'Positive genetic testing predicts less recovery in the mother, and the results may also affect other family members.' },
            { t: 'Not relevant: PPCM is purely environmental', ok: false, fb: 'Truncating TTN mutations are found in ~15% of PPCM; pregnancy is another environmental trigger for accelerated phenotypic expression of genetic cardiomyopathy.' }
          ] }
        ]
      }
    ]);

    walk('w-tako-case', [
      {
        name: 'Stress and chest pain',
        vignette: 'A 68-year-old woman develops chest pain and dyspnea hours after the sudden death of her spouse. The ECG mimics an acute infarction, blood pressure is 110/70 mmHg, she has pulmonary edema, and imaging shows apical ballooning with basal contraction.',
        wrap: 'Takotsubo: confirm coronaries are open when needed, use supportive strategies, and counsel that the long-term prognosis is generally good.',
        steps: [
          { q: 'What must be settled first?', opts: [
            { t: 'Diagnose takotsubo from the ECG alone', ok: false, fb: 'The ECG changes mimic acute infarction; coronary angiography may be required to rule out acute coronary occlusion.' },
            { t: 'Rule out acute coronary occlusion, by coronary angiography if needed', ok: true, fb: 'The left ventricular dysfunction extends beyond a specific coronary artery distribution, but angiography may be required.' }
          ] },
          { q: 'Pulmonary edema, hemodynamically stable: which strategy is reasonable?', opts: [
            { t: 'Nitrates for the pulmonary edema', ok: true, fb: 'No therapies have been proven beneficial, but nitrates for pulmonary edema are a reasonable strategy.' },
            { t: 'Selective beta blockade alone', ok: false, fb: 'If hemodynamically stable, combined alpha and beta blockers are suggested rather than selective beta blockade.' }
          ] },
          { q: 'Arrhythmias related to QT prolongation develop. What is suggested?', opts: [
            { t: 'Magnesium', ok: true, fb: 'Magnesium for arrhythmias related to QT prolongation is a reasonable strategy.' },
            { t: 'Intra-aortic balloon pump', ok: false, fb: 'The balloon pump is for critically low cardiac output, and only if there is no left ventricular outflow tract obstruction.' }
          ] },
          { q: 'Cardiac output is critically low. When may an intra-aortic balloon pump be used?', opts: [
            { t: 'Only if there is no left ventricular outflow tract obstruction', ok: true, fb: 'It is occasionally employed to improve critically low cardiac output, but only in the absence of LVOT obstruction.' },
            { t: 'Always, regardless of the outflow tract', ok: false, fb: 'Only if there is no LVOT obstruction.' }
          ] },
          { q: 'She asks about the long term. What can you tell her?', opts: [
            { t: 'Prognosis is generally good, lowest mortality with emotional triggers; recurrence in 10%, about 2%/year', ok: true, fb: 'In-hospital complications and mortality are similar to those with acute myocardial infarction.' },
            { t: 'It never recurs and has no complications', ok: false, fb: 'Recurrence occurs in 10% of patients at an estimated rate of 2%/year, and in-hospital complications are similar to those of MI.' }
          ] }
        ]
      }
    ]);

    ppcmRisk();
  });
})();
