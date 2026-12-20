/* Widgets for ch264-s1: Heart Failure: Pathophysiology and Diagnosis.
   Every number and rule below comes from the chapter text and Figures 264-1, 264-5 and 264-7 and Table 264-2. */
(function () {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : d; };

  function mount(id) {
    const w = document.querySelector('#' + id + ' .w-body');
    if (!w) return null;
    const box = document.createElement('div');   // keeps the instruction line above the tool
    w.appendChild(box);
    return box;
  }

  /* ------------------------------------------------ universal definition */
  function initUdef() {
    const root = mount('w-udef');
    if (!root) return;
    root.innerHTML =
      '<div class="u-grp"><b>1. Clinical syndrome</b>' +
        '<label class="w-check"><input type="checkbox" id="ud-sx"><span>Symptoms and/or signs of HF</span></label>' +
        '<label class="w-check"><input type="checkbox" id="ud-st"><span>Caused by a structural and/or functional cardiac abnormality</span></label>' +
      '</div>' +
      '<div class="u-grp"><b>2. Corroboration (at least one)</b>' +
        '<label class="w-check"><input type="checkbox" id="ud-np"><span>Elevated natriuretic peptide levels</span></label>' +
        '<label class="w-check"><input type="checkbox" id="ud-cg"><span>Objective evidence of cardiogenic pulmonary or systemic congestion</span></label>' +
      '</div>' +
      '<div class="w-out" aria-live="polite"><div id="ud-res" style="font-weight:650"></div><p class="w-note" id="ud-why" style="margin:4px 0 0"></p></div>';
    const q = (id) => root.querySelector(id);
    const sx = q('#ud-sx'), st = q('#ud-st'), np = q('#ud-np'), cg = q('#ud-cg'), res = q('#ud-res'), why = q('#ud-why');
    if (!sx || !st || !np || !cg || !res || !why) return;
    function update() {
      if (!sx.checked || !st.checked) {
        res.textContent = 'Does not yet meet the definition';
        why.textContent = 'The first box of Figure 264-1 needs symptoms and/or signs of HF caused by a structural and/or functional cardiac abnormality.';
      } else if (!np.checked && !cg.checked) {
        res.textContent = 'Not yet corroborated';
        why.textContent = 'Add at least one of: elevated natriuretic peptide levels, or objective evidence of cardiogenic pulmonary or systemic congestion.';
      } else {
        res.textContent = 'Meets the universal definition of HF';
        why.textContent = 'Symptoms and/or signs from a structural and/or functional cardiac abnormality, corroborated by ' +
          (np.checked && cg.checked ? 'both natriuretic peptide elevation and objective congestion.' : np.checked ? 'elevated natriuretic peptide levels.' : 'objective evidence of congestion.');
      }
    }
    [sx, st, np, cg].forEach((c) => c.addEventListener('change', update));
    update();
  }

  /* ---------------------------------------------------- outcomes predictor */
  function initOutcomes() {
    const root = mount('w-outcomes');
    if (!root) return;
    const items = [
      { t: 'Mortality 30 days after an HF admission', lo: 8, hi: 14, p: '8–14%' },
      { t: 'Mortality 1 year after an HF admission', lo: 26, hi: 37, p: '26–37%' },
      { t: 'Mortality 5 years after an HF admission', lo: 75, hi: 75, p: 'up to 75%' },
      { t: 'Readmission with HF at 60 days', lo: 20, hi: 25, p: '20–25%' },
      { t: 'Readmission with HF at 6 months', lo: 50, hi: 50, p: 'nearly 50%' },
      { t: 'Hospitalized at least once after an HF diagnosis (population-based study)', lo: 83, hi: 83, p: '83%' },
      { t: 'Hospitalized at least four times after an HF diagnosis', lo: 43, hi: 43, p: '43%' }
    ];
    root.innerHTML =
      '<div class="w-row"><label for="oc-sel">Measure</label><span></span>' +
        '<select id="oc-sel" class="w-select">' + items.map((it, i) => '<option value="' + i + '">' + it.t + '</option>').join('') + '</select></div>' +
      '<div class="w-row"><label for="oc-est">Your estimate</label><output id="oc-out" for="oc-est">50%</output>' +
        '<input id="oc-est" type="range" min="0" max="100" step="1" value="50"></div>' +
      '<button type="button" class="btn primary" id="oc-go">Check against the book</button>' +
      '<div class="o-bar" aria-hidden="true"><i class="o-band" id="oc-band" hidden></i><i class="o-you" id="oc-you"></i></div>' +
      '<div class="o-axis" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>' +
      '<div class="w-feedback" id="oc-fb" aria-live="polite" hidden></div>';
    const sel = root.querySelector('#oc-sel'), est = root.querySelector('#oc-est'), out = root.querySelector('#oc-out');
    const go = root.querySelector('#oc-go'), band = root.querySelector('#oc-band'), you = root.querySelector('#oc-you'), fb = root.querySelector('#oc-fb');
    if (!sel || !est || !out || !go || !band || !you || !fb) return;
    const val = () => clamp(num(est.value, 50), 0, 100);
    function paintYou() { out.textContent = val() + '%'; you.style.left = val() + '%'; }
    function reset() { band.hidden = true; fb.hidden = true; }
    est.addEventListener('input', () => { paintYou(); reset(); });
    sel.addEventListener('change', reset);
    go.addEventListener('click', () => {
      const it = items[clamp(num(sel.value, 0), 0, items.length - 1)];
      const v = val();
      const tol = it.lo === it.hi ? 5 : 0;
      const left = clamp(it.lo - (it.lo === it.hi ? 1 : 0), 0, 100);
      const width = Math.max(1, it.hi - it.lo + (it.lo === it.hi ? 2 : 0));
      band.hidden = false;
      band.style.left = left + '%';
      band.style.width = Math.max(0, Math.min(width, 100 - left)) + '%';
      fb.hidden = false;
      const ok = v >= it.lo - tol && v <= it.hi + tol;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Close. ' : v < it.lo ? 'Lower than the book. ' : 'Higher than the book. ') +
        'Printed: ' + it.p + '. You chose ' + v + '%.';
    });
    paintYou();
  }

  /* ------------------------------------------------------- EF classifier */
  function initEf() {
    const root = mount('w-ef');
    if (!root) return;
    root.innerHTML =
      '<div class="w-row"><label for="ef-in">Left ventricular EF</label><output id="ef-out" for="ef-in">35%</output>' +
        '<input id="ef-in" type="range" min="10" max="75" step="1" value="35"></div>' +
      '<div class="ef-scale" aria-hidden="true" style="--p:0">' +
        '<span style="flex:31">HFrEF ≤40</span><span style="flex:9">41–49</span><span style="flex:26">HFpEF ≥50</span>' +
        '<i class="ef-mark" id="ef-mark"></i></div>' +
      '<label class="w-check"><input type="checkbox" id="ef-prev"><span>Previously diagnosed with HFrEF and treated with guideline-directed therapy</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ef-fp"><span>Evidence of spontaneous or provokable increased left ventricular filling pressures</span></label>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" id="ef-lab"></span><p class="w-note" id="ef-why" style="margin:4px 0 0"></p></div>';
    const inp = root.querySelector('#ef-in'), out = root.querySelector('#ef-out'), mark = root.querySelector('#ef-mark');
    const prev = root.querySelector('#ef-prev'), fp = root.querySelector('#ef-fp'), lab = root.querySelector('#ef-lab'), why = root.querySelector('#ef-why');
    if (!inp || !out || !mark || !prev || !fp || !lab || !why) return;
    function update() {
      const ef = clamp(Math.round(num(inp.value, 35)), 10, 75);
      out.textContent = ef + '%';
      mark.style.left = ((ef - 10) / 65 * 100) + '%';
      let l, w;
      if (ef <= 40) {
        l = 'HFrEF';
        w = 'Reduced left ventricular EF (≤40%). Classifying by EF matters because demographics, comorbidities and response to therapies differ.';
      } else if (ef <= 49) {
        if (prev.checked) {
          l = fp.checked ? 'HFmrEF' : 'EF in the HFmrEF range';
          w = 'A patient with reduced EF who has experienced partial improvement may sit in this intermediate group. ' + (fp.checked ? 'Increased filling pressures support the classification.' : 'The AHA/ACC/HFSA guideline also requires evidence of spontaneous or provokable increased left ventricular filling pressures.');
        } else if (fp.checked) {
          l = 'HFmrEF';
          w = 'EF 41–49% with evidence of increased filling pressures: primarily mild systolic dysfunction with features of diastolic dysfunction, often treated like HFrEF.';
        } else {
          l = 'EF in the HFmrEF range';
          w = 'The AHA/ACC/HFSA guideline requires evidence of spontaneous or provokable increased left ventricular filling pressures to classify HFmrEF. Tick that box if present.';
        }
      } else if (prev.checked) {
        l = 'HFrecEF';
        w = 'HFrEF treated with guideline-directed therapy whose EF has improved to the normal range. Prognosis is generally superior to HFrEF or HFpEF, but withdrawing therapy can lead to recurrence in up to half within 6 months.';
      } else {
        l = 'HFpEF';
        w = 'Near-normal or preserved EF (≥50%). The diagnosis is often more challenging because noncardiac causes of shortness of breath and/or fluid retention must be ruled out.';
      }
      lab.textContent = l;
      why.textContent = w;
    }
    [inp, prev, fp].forEach((c) => c.addEventListener('input', update));
    [prev, fp].forEach((c) => c.addEventListener('change', update));
    update();
  }

  /* --------------------------------------------------------- generic sorter */
  function sorter(id, cfg) {
    const root = mount(id);
    if (!root) return;
    let i = 0, score = 0, locked = false;
    function render() {
      if (i >= cfg.items.length) {
        const b = Math.max(num(Site.store.get('w.' + id, 0), 0), score);
        Site.store.set('w.' + id, b);
        root.innerHTML = '<div class="sorter"><p class="s-item">Score: ' + score + ' of ' + cfg.items.length + '</p>' +
          '<p class="s-score">Best so far: ' + b + ' of ' + cfg.items.length + '</p>' +
          '<p class="w-note">' + cfg.done + '</p><button type="button" class="btn primary" id="' + id + '-again">Try again</button></div>';
        const again = root.querySelector('#' + id + '-again');
        if (again) again.addEventListener('click', () => { i = 0; score = 0; render(); });
        return;
      }
      const it = cfg.items[i];
      locked = false;
      root.innerHTML = '<div class="sorter"><p class="s-count">Item ' + (i + 1) + ' of ' + cfg.items.length + '</p>' +
        '<p class="s-item">' + it.t + '</p>' +
        '<div class="s-btns" role="group" aria-label="Choose a category">' +
        cfg.cats.map((c) => '<button type="button" class="btn" data-k="' + c.k + '" aria-pressed="false">' + c.label + '</button>').join('') + '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<button type="button" class="btn primary s-next" hidden>' + (i + 1 === cfg.items.length ? 'See score' : 'Next') + '</button>' +
        '<p class="s-score">Correct so far: ' + score + '</p></div>';
      const fb = root.querySelector('.w-feedback'), next = root.querySelector('.s-next');
      const btns = Array.from(root.querySelectorAll('.s-btns button'));
      if (!fb || !next) return;
      btns.forEach((b) => b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const ok = b.dataset.k === it.a;
        if (ok) score++;
        const sc = root.querySelector('.s-score');
        if (sc) sc.textContent = 'Correct so far: ' + score;
        btns.forEach((x) => { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.disabled = true; });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        const right = cfg.cats.filter((c) => c.k === it.a)[0];
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: it belongs under “' + (right ? right.label : '') + '”. ') + it.why;
        next.hidden = false;
        next.focus();
      }));
      next.addEventListener('click', () => { i++; render(); });
    }
    render();
  }

  function initCauses() {
    sorter('w-causes', {
      cats: [{ k: 'r', label: 'HFrEF' }, { k: 'p', label: 'HFpEF' }, { k: 'h', label: 'High-output HF' }],
      done: 'Coronary artery disease and valvular heart disease appear under both HFrEF and HFpEF in Table 264-2, and obesity appears under both HFpEF and high-output HF. High-output states by themselves are seldom responsible for HF, but can precipitate it when underlying cardiovascular disease is present. The text also notes that systemic, autoimmune, infectious and toxic causes can result in HF with either reduced or preserved EF.',
      items: [
        { t: 'Chagas disease', a: 'r', why: 'Listed under infectious causes of HFrEF, with HIV.' },
        { t: 'Amyloidosis', a: 'p', why: 'Restrictive cardiomyopathy: amyloidosis, sarcoidosis, hemochromatosis and glycogen storage disease are HFpEF causes.' },
        { t: 'Thyrotoxicosis', a: 'h', why: 'Listed under high-output HF with arteriovenous shunt, obesity, cirrhosis, anemia, beriberi, chronic lung disease and myeloproliferative disorder.' },
        { t: 'Giant cell myocarditis', a: 'r', why: 'Autoimmune disease under HFrEF, together with lupus myocarditis.' },
        { t: 'Constrictive pericarditis', a: 'p', why: 'A pericardial cause listed under HFpEF.' },
        { t: 'Arteriovenous shunt', a: 'h', why: 'Listed under high-output HF.' },
        { t: 'Cor pulmonale', a: 'r', why: 'Chronic lung/pulmonary vascular disease under HFrEF, with pulmonary arterial hypertension.' },
        { t: 'Hypertrophic cardiomyopathy', a: 'p', why: 'Listed under HFpEF.' },
        { t: 'Vitamin B deficiency (beriberi)', a: 'h', why: 'A nutritional cause under high-output HF.' },
        { t: 'Tachycardia-induced cardiomyopathy', a: 'r', why: 'Nonischemic cardiomyopathy under HFrEF, with infiltrative and familial disorders.' },
        { t: 'Radiation therapy', a: 'p', why: 'Listed under HFpEF.' },
        { t: 'Alcohol or cocaine', a: 'r', why: 'Toxic cardiomyopathy under HFrEF, with chemotherapy, immunotherapy and drugs such as hydroxychloroquine.' },
        { t: 'Cirrhosis', a: 'h', why: 'Listed under high-output HF.' },
        { t: 'Endomyocardial fibroelastosis', a: 'p', why: 'Listed under HFpEF.' },
        { t: 'Myeloproliferative disorder', a: 'h', why: 'Listed under high-output HF.' }
      ]
    });
  }

  function initRemodel() {
    sorter('w-remodel', {
      cats: [{ k: 'c', label: 'Concentric hypertrophy' }, { k: 'e', label: 'Eccentric hypertrophy' }],
      done: 'Pressure overload gives concentric hypertrophy, which effectively reduces wall stress. Volume overload gives an increase in cavity size or volume (eccentric hypertrophy). In both, myocyte hypertrophy, interstitial fibrosis and reexpression of fetal genes follow (Table 264-3).',
      items: [
        { t: 'Hypertension', a: 'c', why: 'Pressure overload.' },
        { t: 'Aortic regurgitation', a: 'e', why: 'Volume overload.' },
        { t: 'Increased mass out of proportion to chamber volume', a: 'c', why: 'This is the definition of concentric hypertrophy.' },
        { t: 'Aortic stenosis', a: 'c', why: 'Pressure overload.' },
        { t: 'Mitral regurgitation', a: 'e', why: 'Volume overload.' },
        { t: 'Increase in cavity size or volume', a: 'e', why: 'This is the definition of eccentric hypertrophy.' }
      ]
    });
  }

  function initTargets() {
    sorter('w-targets', {
      cats: [{ k: 'b', label: 'Benefit shown' }, { k: 's', label: 'Selected patients or one setting' }, { k: 'u', label: 'Unproven or under study' }],
      done: 'Benefit is shown for RAAS and SNS antagonism and SGLT-2 inhibition. Endothelin blockade, resynchronization and transcatheter mitral repair help in defined settings. Anti-inflammatory and antioxidant therapy is unproven, and transcatheter tricuspid repair or replacement is under study.',
      items: [
        { t: 'RAAS and SNS antagonism (renin-angiotensin system inhibitors, mineralocorticoid receptor antagonists, beta blockers)', a: 'b', why: 'Landmark trials show they attenuate or reverse ventricular and vascular remodeling and reduce morbidity and mortality.' },
        { t: 'Endothelin blockade', a: 's', why: 'Not shown to slow clinical HF from left ventricular failure, but beneficial in pulmonary arterial hypertension and consequent right HF.' },
        { t: 'SGLT-2 inhibitors', a: 'b', why: 'Large trials in cardiovascular disease including HF, with or without diabetes, show beneficial effects on morbidity and mortality; the mechanism is not conclusively determined.' },
        { t: 'Anti-inflammatory and antioxidant therapies', a: 'u', why: 'Their role remains unproven.' },
        { t: 'Cardiac resynchronization therapy or left bundle branch (or His bundle) pacing', a: 's', why: 'Suggested in symptomatic HFrEF with LBBB on guideline-directed medical therapy.' },
        { t: 'Transcatheter mitral valve treatment', a: 's', why: 'Some success when patients are carefully selected after optimal medical therapy and residual, significant secondary mitral regurgitation persists.' },
        { t: 'Transcatheter tricuspid valve repair or replacement in advanced HF', a: 'u', why: 'Current interventional studies are underway.' },
        { t: 'Angiotensin receptor–neprilysin inhibition', a: 'b', why: 'Neprilysin inactivates bradykinin and natriuretic peptides, which explains in part its beneficial clinical impact in HF.' }
      ]
    });
  }

  /* -------------------------------------------------- neurohormonal cascade */
  function initCascade() {
    const root = mount('w-cascade');
    if (!root) return;
    const steps = [
      ['Cardiac output falls', 'Decreased cardiac output in HF.'],
      ['Baroreceptors unload', 'High-pressure baroreceptors in the left ventricle, carotid sinus and aortic arch are unloaded, which causes reduced parasympathetic tone.'],
      ['Afferent inhibition falls', 'The decrease in afferent inhibition gives a generalized increase in efferent sympathetic tone and nonosmotic release of arginine vasopressin from the pituitary.'],
      ['Vasopressin acts', 'A powerful vasoconstrictor that also leads to reabsorption of free water by the kidney.'],
      ['Sympathetic outflow spreads', 'Afferent signals to the central nervous system activate sympathetic innervation of the heart, kidney, peripheral vasculature and skeletal muscles.'],
      ['Kidney releases renin', 'Sympathetic stimulation of the kidney releases renin, with a resultant increase in circulating angiotensin II and aldosterone.'],
      ['RAAS effects', 'Salt and water retention, peripheral vasoconstriction, myocyte hypertrophy, cell death and myocardial fibrosis.'],
      ['Net result', 'Short-term adaptation maintains blood pressure and organ perfusion, but also causes end-organ changes in the heart and circulation.']
    ];
    root.innerHTML = '<ol id="cs-list"></ol><p class="w-note" id="cs-prompt" aria-live="polite"></p>' +
      '<div class="s-btns"><button type="button" class="btn primary" id="cs-next">Reveal next link</button><button type="button" class="btn" id="cs-reset">Start over</button></div>';
    const list = root.querySelector('#cs-list'), prompt = root.querySelector('#cs-prompt'), next = root.querySelector('#cs-next'), reset = root.querySelector('#cs-reset');
    if (!list || !prompt || !next || !reset) return;
    let n = 1;
    function paint() {
      list.innerHTML = steps.slice(0, n).map((s, k) => '<li><b>Link ' + (k + 1) + ' · ' + s[0] + '</b>' + s[1] + '</li>').join('') +
        (n < steps.length ? '<li class="next"><b>Link ' + (n + 1) + '</b>Predict what comes next, then reveal it.</li>' : '');
      next.disabled = n >= steps.length;
      prompt.textContent = n >= steps.length ? 'Chain complete: ' + steps.length + ' links.' : 'Shown ' + n + ' of ' + steps.length + ' links.';
    }
    next.addEventListener('click', () => { n = Math.min(steps.length, n + 1); paint(); });
    reset.addEventListener('click', () => { n = 1; paint(); });
    paint();
  }

  /* ------------------------------------------ PAR by race and ethnicity */
  function initPar() {
    const root = mount('w-par');
    if (!root) return;
    const factors = ['CHD', 'Diabetes', 'Hypertension', 'Obesity'];   // values printed on Figure 264-5
    const data = {
      HFpEF: { 'Overall': ['10.1', '14.8', '40.9', '25.8'], 'Caucasian': ['9.6', '12.1', '39.0', '22.3'], 'African American': ['12.3', '25.0', '53.6', '40.4'], 'Hispanic': ['8.2', '13.1', '38.4', '34.0'] },
      HFrEF: { 'Overall': ['12.0', '13.6', '42.7', '7.1'], 'Caucasian': ['10.8', '9.2', '40.7', '6.6'], 'African American': ['13.5', '19.0', '45.7', '4.5'], 'Hispanic': ['16.5', '41.1', '52.2', '25.9'] }
    };
    let ph = 'HFpEF', gr = 'Overall';
    const row = (label, key, opts) => '<p class="w-note" style="margin:0 0 6px"><b>' + label + '</b></p><div class="w-choices" role="group" aria-label="' + label + '" style="margin-bottom:12px">' +
      opts.map((o) => '<button type="button" data-' + key + '="' + o + '" aria-pressed="false">' + o + '</button>').join('') + '</div>';
    root.innerHTML = row('Phenotype', 'ph', Object.keys(data)) + row('Group', 'gr', Object.keys(data.HFpEF)) +
      row('Your runner-up after hypertension', 'f', ['CHD', 'Diabetes', 'Obesity']) +
      '<div class="w-feedback" aria-live="polite" hidden></div><div class="hbars par-bars" hidden></div>';
    const fb = root.querySelector('.w-feedback'), bars = root.querySelector('.par-bars');
    if (!fb || !bars) return;
    const press = (key, v) => root.querySelectorAll('[data-' + key + ']').forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-' + key) === v ? 'true' : 'false'));
    function reset() { press('ph', ph); press('gr', gr); press('f', ''); fb.hidden = true; bars.hidden = true; }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.ph) { ph = b.dataset.ph; reset(); return; }
      if (b.dataset.gr) { gr = b.dataset.gr; reset(); return; }
      if (!b.dataset.f) return;
      press('f', b.dataset.f);
      const v = data[ph][gr];
      const second = factors.map((f, i) => ({ f: f, v: v[i] })).sort((x, y) => Number(y.v) - Number(x.v))[1];
      const ok = second.f === b.dataset.f;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + 'In ' + ph + ' (' + gr + '), ' + second.f + ' comes second with a PAR of ' + second.v + '%. ' +
        (ph === 'HFpEF' ? 'Obesity is the runner-up in every HFpEF group.' : 'In HFrEF, obesity is never the runner-up: it is diabetes in every group except Caucasian, where it is CHD.');
      bars.innerHTML = factors.map((f, i) => '<div class="hbar"><span class="lab">' + f + '</span><span class="track"><span class="fill" style="--v:' + v[i] + '%"></span><span class="val">' + v[i] + '%</span></span></div>').join('');
      fb.hidden = false; bars.hidden = false;
    });
    reset();
  }

  Site.ready(() => {
    initUdef();
    initPar();
    initOutcomes();
    initEf();
    initCauses();
    initRemodel();
    initTargets();
    initCascade();
  });
})();
