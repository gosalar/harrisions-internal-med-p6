/* Widgets for ch248-s2 (see AUTHORING.md, "Page widgets"). All numbers come from the book's text and Table 248-3. */
Site.ready(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : d; };

  /* ---------------------------------------------------- generic choice runner */
  function mountChoice(sel, items, label) {
    const root = document.querySelector(sel + ' .w-body');
    if (!root || !items.length) return;
    let i = 0, score = 0, done = false;
    root.innerHTML =
      '<p class="lead-label" data-role="count"></p>' +
      '<p data-role="q" style="font-weight:600;margin:6px 0 10px"></p>' +
      '<div class="w-choices" data-role="opts" role="group" aria-label="' + label + '"></div>' +
      '<div class="w-feedback" data-role="fb" aria-live="polite" hidden></div>' +
      '<div style="margin-top:12px"><button type="button" class="btn primary" data-role="next" hidden>Next</button></div>';
    const count = root.querySelector('[data-role="count"]');
    const q = root.querySelector('[data-role="q"]');
    const opts = root.querySelector('[data-role="opts"]');
    const fb = root.querySelector('[data-role="fb"]');
    const next = root.querySelector('[data-role="next"]');
    if (!count || !q || !opts || !fb || !next) return;

    function show() {
      const it = items[i];
      done = false;
      count.textContent = 'Item ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      q.innerHTML = it.q;
      opts.innerHTML = '';
      it.options.forEach((t, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.k = String(k);
        b.setAttribute('aria-pressed', 'false');
        b.textContent = t;
        opts.appendChild(b);
      });
      fb.hidden = true;
      next.hidden = true;
    }
    function finish() {
      count.textContent = 'Finished · score ' + score + ' of ' + items.length;
      q.textContent = 'You got ' + score + ' of ' + items.length + ' first time. Restart to try again.';
      opts.innerHTML = '';
      fb.hidden = true;
      next.textContent = 'Restart';
      next.hidden = false;
      i = items.length;
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || done) return;
      const k = num(b.dataset.k, -1);
      const it = items[i];
      if (!it) return;
      done = true;
      const ok = k === it.answer;
      if (ok) score += 1;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✕ Not quite.</b> The best answer is “' + it.options[it.answer] + '”. ') + it.why;
      count.textContent = 'Item ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      next.textContent = i === items.length - 1 ? 'See score' : 'Next';
      next.hidden = false;
    });
    next.addEventListener('click', () => {
      if (i >= items.length) { i = 0; score = 0; show(); return; }
      if (i === items.length - 1) { finish(); return; }
      i += 1;
      show();
    });
    show();
  }

  /* ---------------------------------------------------- single-decision cases */
  function mountCase(boxId, fbId, replies) {
    const box = document.getElementById(boxId);
    const fb = document.getElementById(fbId);
    if (!box || !fb) return;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.innerHTML = (r.ok ? '<b>✓ Correct.</b> ' : '<b>✕ Not quite.</b> ') + r.text;
    });
  }

  /* ---------------------------------------------------------- radiation budget */
  function initRadiation() {
    const root = document.querySelector('#w-radiation .w-body');
    if (!root) return;
    const tests = [
      { id: 'spect', name: 'Myocardial perfusion SPECT', lo: 4, hi: 11, txt: '~4–11 mSv' },
      { id: 'pet', name: 'Myocardial perfusion PET', lo: 2, hi: 4, txt: '~2.0–4 mSv' },
      { id: 'cta', name: 'Coronary CTA', lo: 3, hi: 15, txt: '3–15 mSv' },
      { id: 'ica', name: 'Invasive coronary angiography', lo: 7, hi: 7, txt: '~7 mSv' }
    ];
    const NATURAL = 3, SCALE = 15;
    const picked = {};
    let lowCta = false;
    root.innerHTML =
      '<p class="w-note">Tap the tests a patient might have. Bars use a 0–15 mSv scale; the marker is natural background in the United States (~3 mSv a year).</p>' +
      '<div id="rd-rows"></div>' +
      '<label class="w-check"><input type="checkbox" id="rd-low"><span>Selected case: coronary CTA at its lowest dose (as low as 1 mSv)</span></label>' +
      '<div class="w-out" aria-live="polite" style="margin-top:12px">' +
        '<span class="w-big" id="rd-total">0</span> mSv in total' +
        '<div class="w-note" id="rd-years" style="margin-top:4px"></div>' +
        '<div class="meter" aria-hidden="true" style="margin-top:8px"><i id="rd-meter" style="width:0%"></i></div>' +
      '</div>';
    const rows = root.querySelector('#rd-rows');
    const total = root.querySelector('#rd-total');
    const years = root.querySelector('#rd-years');
    const meter = root.querySelector('#rd-meter');
    const low = root.querySelector('#rd-low');
    if (!rows || !total || !years || !meter || !low) return;

    function range(t) {
      return { lo: t.id === 'cta' && lowCta ? 1 : t.lo, hi: t.hi };
    }
    function draw() {
      rows.innerHTML = '';
      tests.forEach((t) => {
        const r = range(t);
        const left = clamp(r.lo / SCALE * 100, 0, 100);
        const width = clamp((r.hi - r.lo) / SCALE * 100, 1.5, 100 - left);
        const nat = clamp(NATURAL / SCALE * 100, 0, 100);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rd-row';
        b.dataset.id = t.id;
        b.setAttribute('aria-pressed', picked[t.id] ? 'true' : 'false');
        b.innerHTML = '<span class="rd-name">' + t.name + ' <b>' + (t.id === 'cta' && lowCta ? '1–15 mSv' : t.txt) + '</b></span>' +
          '<span class="rd-track" aria-hidden="true"><span class="rd-fill" style="left:' + left + '%;width:' + width + '%"></span>' +
          '<span class="rd-nat" style="left:' + nat + '%"></span></span>' +
          '<span class="rd-state">' + (picked[t.id] ? '✓ Included' : 'Tap to include') + '</span>';
        rows.appendChild(b);
      });
      update();
    }
    function update() {
      let lo = 0, hi = 0;
      tests.forEach((t) => { if (picked[t.id]) { const r = range(t); lo += r.lo; hi += r.hi; } });
      total.textContent = lo === hi ? String(lo) : lo + '–' + hi;
      if (hi === 0) years.textContent = 'Nothing selected.';
      else {
        const a = (lo / NATURAL).toFixed(1), b = (hi / NATURAL).toFixed(1);
        years.textContent = (lo === hi ? '≈ ' + a : '≈ ' + a + '–' + b) + ' years of natural background (arithmetic from ~3 mSv a year).';
      }
      meter.style.width = clamp(hi / 37 * 100, 0, 100) + '%';
    }
    rows.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-id]');
      if (!b) return;
      picked[b.dataset.id] = !picked[b.dataset.id];
      draw();
    });
    low.addEventListener('change', () => { lowCta = low.checked; draw(); });
    draw();
  }

  /* ------------------------------------------------------------ device checklist */
  function initDevice() {
    const root = document.querySelector('#w-device .w-body');
    if (!root) return;
    const sets = {
      cond: {
        title: 'FDA-approved MRI-conditional pacemaker or defibrillator',
        items: [
          { t: 'Scanner field strength is up to 3T', need: true },
          { t: 'The well-defined scanning conditions for the device will be followed', need: true },
          { t: 'The study is done in an experienced center', need: true }
        ]
      },
      legacy: {
        title: 'Non–FDA-approved (legacy) device',
        items: [
          { t: 'Scanner field strength is 1.5T', need: true },
          { t: 'The device runs under normal operational settings', need: true },
          { t: 'Experienced staff will interrogate the device before and after the MRI study', need: true },
          { t: 'There is a fractured, epicardial or abandoned lead', need: false }
        ]
      }
    };
    root.innerHTML =
      '<div class="w-row"><label for="dv-type">Device type</label><span></span>' +
      '<select id="dv-type" class="w-select"><option value="cond">MRI-conditional (FDA-approved)</option><option value="legacy">Legacy (non–FDA-approved)</option></select></div>' +
      '<div id="dv-list"></div>' +
      '<div class="w-feedback" id="dv-fb" aria-live="polite"></div>' +
      '<p class="w-note">Coverage note from the book: the Centers for Medicare and Medicaid Services have approved and expanded coverage of MRI in patients with an implanted legacy device since April 2018.</p>';
    const sel = root.querySelector('#dv-type');
    const list = root.querySelector('#dv-list');
    const fb = root.querySelector('#dv-fb');
    if (!sel || !list || !fb) return;
    function render() {
      const s = sets[sel.value] || sets.cond;
      list.innerHTML = '<p class="lead-label">' + s.title + ' — tick what is true for this patient</p>' +
        s.items.map((it, k) => '<label class="w-check"><input type="checkbox" data-k="' + k + '"><span>' + it.t + '</span></label>').join('');
      evaluate();
    }
    function evaluate() {
      const s = sets[sel.value] || sets.cond;
      const boxes = Array.from(list.querySelectorAll('input[type="checkbox"]'));
      let ok = true;
      boxes.forEach((b) => {
        const it = s.items[num(b.dataset.k, 0)];
        if (!it) return;
        if (it.need !== b.checked) ok = false;
      });
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok
        ? '✓ All conditions in the book are met: MRI can be performed safely under these conditions.'
        : '✕ Not all conditions are met yet. Tick every required condition and leave a disqualifying finding unticked before the book would support CMR.';
    }
    sel.addEventListener('change', render);
    list.addEventListener('change', evaluate);
    render();
  }

  /* -------------------------------------------------- pretest to posttest */
  function initBayes() {
    const root = document.querySelector('#w-bayes .w-body');
    if (!root) return;
    const T = [
      { n: 'Exercise echocardiography', se: 0.84, sp: 0.82 },
      { n: 'Dobutamine echocardiography', se: 0.80, sp: 0.84 },
      { n: 'SPECT MPI', se: 0.88, sp: 0.76 },
      { n: 'Myocardial perfusion PET', se: 0.93, sp: 0.81 },
      { n: 'CMR perfusion', se: 0.91, sp: 0.81 },
      { n: 'CMR wall motion', se: 0.83, sp: 0.86 },
      { n: 'Coronary CTA', se: 0.99, sp: 0.89 }
    ];
    const opt = (none) => (none ? '<option value="-1">No second test</option>' : '') + T.map((t, k) => '<option value="' + k + '">' + t.n + ' (' + Math.round(t.se * 100) + '% / ' + Math.round(t.sp * 100) + '%)</option>').join('');
    root.innerHTML =
      '<p class="w-note">Sensitivity / specificity in brackets are the Table 248-3 values. The posttest probability after test 1 becomes the pretest probability for test 2.</p>' +
      '<div class="w-row"><label for="by-pre">Pretest probability of CAD</label><output id="by-pre-out" for="by-pre">30%</output>' +
      '<input id="by-pre" type="range" min="1" max="99" step="1" value="30"></div>' +
      '<div class="w-grid">' +
        '<div><div class="w-row"><label for="by-t1">Test 1</label><span></span><select id="by-t1" class="w-select">' + opt(false) + '</select></div>' +
        '<div class="w-choices" id="by-r1" role="group" aria-label="Result of test 1"><button type="button" data-r="pos" aria-pressed="true">Positive</button><button type="button" data-r="neg" aria-pressed="false">Negative</button></div>' +
        '<div class="w-out" aria-live="polite">Posttest after test 1: <span class="w-big" id="by-p1">0</span><span class="w-big">%</span></div></div>' +
        '<div><div class="w-row"><label for="by-t2">Test 2</label><span></span><select id="by-t2" class="w-select">' + opt(true) + '</select></div>' +
        '<div class="w-choices" id="by-r2" role="group" aria-label="Result of test 2"><button type="button" data-r="pos" aria-pressed="true">Positive</button><button type="button" data-r="neg" aria-pressed="false">Negative</button></div>' +
        '<div class="w-out" aria-live="polite">Posttest after test 2: <span class="w-big" id="by-p2">–</span><span class="w-big" id="by-p2u"></span></div></div>' +
      '</div>' +
      '<p class="w-note" style="margin-top:10px">Table 248-3 values come largely from small, retrospective, single-center studies with a high CAD prevalence, so real-world accuracy is more modest and these posttest figures are optimistic.</p>';
    const g = (id) => root.querySelector(id);
    const pre = g('#by-pre'), preOut = g('#by-pre-out'), t1 = g('#by-t1'), t2 = g('#by-t2');
    const r1 = g('#by-r1'), r2 = g('#by-r2'), p1 = g('#by-p1'), p2 = g('#by-p2'), p2u = g('#by-p2u');
    if (!pre || !preOut || !t1 || !t2 || !r1 || !r2 || !p1 || !p2 || !p2u) return;
    t1.value = '6'; t2.value = '-1';
    const res = { r1: 'pos', r2: 'pos' };
    function post(p, t, positive) {
      const pr = clamp(p, 0.0001, 0.9999);
      const a = positive ? t.se * pr : (1 - t.se) * pr;
      const b = positive ? (1 - t.sp) * (1 - pr) : t.sp * (1 - pr);
      const d = a + b;
      return d > 0 ? clamp(a / d, 0, 1) : pr;
    }
    function update() {
      const p0 = clamp(num(pre.value, 30), 1, 99) / 100;
      preOut.textContent = Math.round(p0 * 100) + '%';
      const a = T[clamp(Math.round(num(t1.value, 0)), 0, T.length - 1)];
      const x1 = post(p0, a, res.r1 === 'pos');
      p1.textContent = (x1 * 100).toFixed(0);
      const k2 = Math.round(num(t2.value, -1));
      if (k2 < 0 || k2 >= T.length) { p2.textContent = '–'; p2u.textContent = ''; return; }
      const x2 = post(x1, T[k2], res.r2 === 'pos');
      p2.textContent = (x2 * 100).toFixed(0);
      p2u.textContent = '%';
    }
    function bind(box, key) {
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-r]');
        if (!b) return;
        res[key] = b.dataset.r;
        Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        update();
      });
    }
    bind(r1, 'r1'); bind(r2, 'r2');
    [pre, t1, t2].forEach((el) => el.addEventListener('input', update));
    update();
  }

  /* ------------------------------------------------------ contrast sorter */
  mountChoice('#w-contrast', [
    { q: 'Overall reaction incidence of 0.4–3% with nonionic formulations, higher with ionic ones.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 0, why: 'Reactions to iodinated media are well established; most are mild and self-limiting.' },
    { q: 'Mild skin itchiness or redness in ~1%; severe or anaphylactic reactions about one in 200,000.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 1, why: 'These are the book’s figures for GBCAs, which are chelated to render them nontoxic and to allow renal excretion.' },
    { q: 'The bubbles are too large to cross the pulmonary circulation, so bubbles in the left heart indicate a shunt.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 2, why: 'This is injected agitated saline, used routinely to assess cardiac shunts.' },
    { q: 'Renal function usually returns to baseline in 7–10 days; risk rises when GFR is &lt;60 mL/min, especially in older diabetics.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 0, why: 'This is contrast-induced nephropathy; screening and pre- and postscan hydration are necessary in those at risk.' },
    { q: 'Older group I linear agents were linked to nephrogenic systemic fibrosis.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 1, why: 'NSF is a fibrosing reaction of tissues or internal organs; group II macrocyclic agents are now standard, with near-zero NSF reported in the past decade.' },
    { q: 'Albumin- or lipid-based microspheres filled with inert gas, FDA-approved to opacify left-sided chambers and delineate the LV endocardial border.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 2, why: 'They are considered extremely safe, though rarely associated with allergic reactions and neurologic events.' },
    { q: 'For a patient with a clinical indication for MRI, checking the serum eGFR is no longer recommended before a group II agent.', options: ['Iodinated contrast (cardiac CT)', 'Gadolinium-based (CMR)', 'Echocardiographic agents'], answer: 1, why: 'Group II macrocyclic GBCAs have an excellent safety profile across all patients with chronic kidney dysfunction.' }
  ], 'Choose the contrast agent');

  /* ------------------------------------------------------- finding sorter */
  const FIND = ['Ischemia', 'Scar or prior infarction', 'Not infarction (myocarditis pattern)', 'Hemodynamically significant stenosis', 'Extensive myocardium at risk'];
  mountChoice('#w-finding', [
    { q: 'SPECT: a perfusion defect on stress images that is not present at rest (reversible defect).', options: FIND, answer: 0, why: 'A reversible myocardial perfusion defect indicates ischemia (Fig. 248-9, left panel).' },
    { q: 'SPECT: a defect in the inferior and inferolateral walls present on both stress and rest images (fixed defect).', options: FIND, answer: 1, why: 'A fixed perfusion defect generally reflects prior myocardial infarction (Fig. 248-9, right panel).' },
    { q: 'Stress echo: new regional wall motion abnormality with reduced systolic wall thickening in a previously normally contracting segment.', options: FIND, answer: 0, why: 'This is the hallmark of myocardial ischemia during stress echocardiography.' },
    { q: 'Stress CMR: a region of low signal intensity (black) in the myocardium on first-pass perfusion imaging.', options: FIND, answer: 0, why: 'Relative perfusion deficits are recognized as black regions; they indicate hypoperfusion, and LGE then shows whether scar is present.' },
    { q: 'CMR LGE: bright white areas several minutes after gadolinium injection in the territory of the perfusion defect.', options: FIND, answer: 1, why: 'LGE detects bright areas of myocardial scar (white); no bright area (Fig. 248-14) means the perfusion defect is ischemia.' },
    { q: 'CMR LGE: epicardial enhancement sparing the endocardium, with multiple lateral wall foci.', options: FIND, answer: 2, why: 'Infarction affects the endocardium; this pattern distinguishes acute (viral) myocarditis from myocardial infarction.' },
    { q: 'Stress perfusion CT: a black rim in the anterior and anterolateral walls, with lack of contrast opacification during stress.', options: FIND, answer: 0, why: 'The black rim is consistent with myocardial ischemia (Fig. 248-13, top panel).' },
    { q: 'FFR estimated from coronary CTA, or measured invasively, of 0.64 (or 0.57).', options: FIND, answer: 3, why: 'An FFR &lt;0.80 is consistent with a hemodynamically significant stenosis; normal arteries have no gradient and an FFR of 1.' },
    { q: 'PET with only a reversible lateral defect, but coronary flow reserve 1.2 (normal &gt;2.0) and left main plus circumflex stenoses.', options: FIND, answer: 4, why: 'Quantified flow reserve revealed extensive myocardium at risk that semiquantitative relative perfusion underestimated (balanced ischemia or diffuse CAD).' }
  ], 'Choose what the finding means');

  /* ---------------------------------------------------- strategy walkthrough */
  const S = ['Exercise treadmill test (ETT)', 'Stress imaging', 'Coronary CTA', 'Direct invasive angiography', 'Safe triage without specialized imaging'];
  mountChoice('#w-strategy', [
    { q: 'A symptomatic patient with no known CAD has a normal resting ECG and can exercise. What is a reasonable first test?', options: S, answer: 0, why: 'ETT as the initial strategy is still valuable for patients with a normal or nearly normal resting ECG who can exercise.' },
    { q: 'A symptomatic, low-risk woman can exercise. Which strategy did the WOMEN study support?', options: S, answer: 0, why: 'Two-year outcomes were similar with both strategies, and the ETT-first approach resulted in 48% lower costs than exercise radionuclide imaging.' },
    { q: 'A patient with suspected CAD has left bundle branch block on the resting ECG.', options: S, answer: 1, why: 'An imaging strategy is the recommended first step for patients unable to exercise adequately and/or with abnormal resting ECGs (e.g., LVH with strain, LBBB).' },
    { q: 'A diabetic patient with renal impairment and an intermediate-high likelihood of CAD.', options: S, answer: 1, why: 'An imaging strategy may be an appropriate first step because of increased overall sensitivity for CAD and improved risk stratification. CTA is less effective at excluding CAD when pretest risk is intermediate or higher.' },
    { q: 'Atypical chest pain with a low pretest risk of CAD. Which test best excludes obstructive CAD and ends the work-up if normal?', options: S, answer: 2, why: 'A normal coronary CTA effectively excludes obstructive CAD and the need for further testing, defines a low clinical risk and makes decisions about angiography straightforward.' },
    { q: 'A patient with symptomatic known CAD (prior MI, prior bypass grafting) needs ischemia localised and quantified.', options: S, answer: 1, why: 'Imaging tests are preferred in known CAD: exercise ECG has limitations, and stress imaging can localize and quantify ischemia to plan targeted revascularization.' },
    { q: 'The same patient has had stents and an anatomic strategy is indicated.', options: S, answer: 3, why: 'Stent blooming artifacts and calcified native vessels limit coronary CTA after PCI or CABG; if an anatomic strategy is indicated, direct referral to invasive angiography is preferred.' },
    { q: 'An ED patient with chest pain has very low clinical risk and a negative high-sensitivity troponin.', options: S, answer: 4, why: 'Not all patients presenting with acute chest pain need specialized imaging; those with very low clinical risk and negative biomarkers can be safely triaged.' },
    { q: 'An ED patient with low-intermediate risk and negative biomarkers; you want a rapid, accurate test to exclude CAD.', options: S, answer: 2, why: 'Coronary CTA is rapid and accurate for exclusion, and four randomized trials showed feasibility and safety, with shorter stay. The trade-off is more catheterization (6.3 vs 8.4%) and revascularization (2.6 vs 4.6%).' },
    { q: 'An abnormal coronary CTA in an intermediate-risk patient shows a calcified, hard-to-grade stenosis. What is usually required next?', options: S.concat(['Repeat the CTA at once']), answer: 1, why: 'Abnormal CTA results are hard to interpret for the need for revascularization; a follow-up stress test is usually required to determine it.' }
  ], 'Choose the first test');

  /* ------------------------------------------------------------ cases */
  mountCase('case-a-choices', 'case-a-feedback', {
    a: { ok: false, text: 'A visual read of relative perfusion is exactly what underestimated the risk here. It uncovers only territories supplied by the most severe stenoses, especially in multivessel disease.' },
    b: { ok: true, text: 'Quantified myocardial blood flow showed a significant global reduction in coronary flow reserve (1.2, normal &gt;2.0), reflecting extensive myocardium at risk that semiquantitative estimates underestimated.' },
    c: { ok: false, text: 'Resting function does not measure flow reserve. The book’s answer is quantification of myocardial blood flow and coronary flow reserve with PET.' }
  });
  mountCase('case-b-choices', 'case-b-feedback', {
    a: { ok: false, text: 'CAC scores are not specific markers of obstructive CAD, and scores below the threshold may be less effective in excluding CAD in symptomatic patients with primarily noncalcified atherosclerosis. Here angiography confirmed an LAD stenosis.' },
    b: { ok: true, text: 'The perfusion images reflected significant obstructive LAD disease despite an Agatston score of 0, confirmed on angiography (Fig. 248-12).' },
    c: { ok: false, text: 'They are not truly discordant: a calcium score of 0 does not rule out noncalcified obstructive disease, and the PET defect was confirmed on angiography.' }
  });

  initRadiation();
  initDevice();
  initBayes();
});
