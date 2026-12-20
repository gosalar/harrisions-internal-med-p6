/* Chapter 289 · Renovascular Disease — page widgets.
   All facts and thresholds come from the chapter text and its two tables. */
(function () {
  'use strict';

  /* ------------------------------------------------ two-way classifier */
  function buildSorter(mountId, items, LABEL, note) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const keys = Object.keys(LABEL);

    root.innerHTML =
      '<p class="w-note">' + note + '</p>' +
      '<div class="sort-list"></div>' +
      '<p class="w-note sort-score" aria-live="polite"></p>' +
      '<button class="btn sort-reset" type="button">Start again</button>';

    const wrap = root.querySelector('.sort-list');
    const score = root.querySelector('.sort-score');
    const reset = root.querySelector('.sort-reset');
    if (!wrap || !score || !reset) return;

    function report() {
      const rows = Array.from(wrap.querySelectorAll('.sort-item'));
      const done = rows.filter((r) => r.dataset.done === '1');
      const right = done.filter((r) => r.dataset.right === '1');
      score.textContent = done.length === 0
        ? 'Nothing sorted yet.'
        : done.length + ' of ' + rows.length + ' sorted, ' + right.length + ' correct.' +
          (done.length === rows.length ? ' All done.' : '');
    }

    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'sort-item';
      row.innerHTML =
        '<p><b>' + (i + 1) + '.</b> ' + it.t + '</p>' +
        '<div class="w-choices" role="group" aria-label="Classify finding ' + (i + 1) + '">' +
          keys.map((k) => '<button type="button" data-cat="' + k + '">' + LABEL[k] + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" hidden></div>';
      const fb = row.querySelector('.w-feedback');
      const btns = Array.from(row.querySelectorAll('button[data-cat]'));
      row.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-cat]');
        if (!b || !fb || row.dataset.done === '1') return;
        const ok = b.dataset.cat === it.cat;
        row.dataset.done = '1';
        row.dataset.right = ok ? '1' : '0';
        btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite: this is ' + LABEL[it.cat] + '. ') + it.why;
        report();
      });
      wrap.appendChild(row);
    });

    reset.addEventListener('click', () => {
      Array.from(wrap.querySelectorAll('.sort-item')).forEach((r) => {
        delete r.dataset.done;
        delete r.dataset.right;
        Array.from(r.querySelectorAll('button[data-cat]')).forEach((b) => b.setAttribute('aria-pressed', 'false'));
        const fb = r.querySelector('.w-feedback');
        if (fb) { fb.hidden = true; fb.className = 'w-feedback'; fb.textContent = ''; }
      });
      report();
    });

    report();
  }

  /* ------------------------------------------------ FMD vs ARAS classifier */
  function initSorter() {
    buildSorter('w-fmd-aras', [
      { t: 'Hypertension at age 28 in a woman with otherwise normal vessels', cat: 'fmd',
        why: 'FMD may present with hypertension in younger individuals between age 15 and 50, most often women.' },
      { t: 'Reported in 3–5% of potential kidney donors without hypertension', cat: 'fmd',
        why: 'That is the reported prevalence of FMD in normal subjects presenting as potential kidney donors.' },
      { t: '6.8% of a community-based sample above age 65', cat: 'aras',
        why: 'That is the population prevalence of atherosclerotic renal artery stenosis above age 65.' },
      { t: 'Coronary artery disease in 18–23% of patients', cat: 'aras',
        why: 'ARAS prevalence rises with other vascular disease: coronary artery disease 18–23%, peripheral aortic or lower extremity disease >30%.' },
      { t: 'Can be associated with a renal artery aneurysm', cat: 'fmd',
        why: 'FMD sometimes produces total occlusion and can be associated with renal artery aneurysms.' },
      { t: 'Progresses in nearly 50% of cases over 5 years if untreated', cat: 'aras',
        why: 'Untreated ARAS progresses in nearly 50% of cases over a 5-year period, sometimes to total occlusion.' },
      { t: 'Superimposed on small-vessel disease from hypertension, aging and diabetes', cat: 'aras',
        why: 'Unlike FMD, ARAS develops in patients with other atherosclerotic risk factors and is commonly superimposed on preexisting renal small-vessel disease.' },
      { t: 'Peripheral aortic or lower extremity disease in more than 30%', cat: 'aras',
        why: 'ARAS is found in >30% of patients with peripheral aortic or lower extremity vascular disease.' }
    ], { fmd: 'FMD', aras: 'ARAS' }, 'Each finding belongs to one disease. Choose the best fit.');
  }

  /* ------------------------------------- atheroembolic vs thromboembolic */
  function initEmbolic() {
    buildSorter('w-embolic', [
      { t: 'Cholesterol crystals lodged in downstream microvessels', cat: 'athero',
        why: 'Atheroemboli arise when cholesterol crystals break free of atherosclerotic plaque and lodge in downstream microvessels.' },
      { t: 'Flank pain, fever, leukocytosis, nausea and vomiting', cat: 'thrombo',
        why: 'These are the manifestations of acute arterial thrombosis.' },
      { t: 'Livedo reticularis and localized toe gangrene', cat: 'athero',
        why: 'Cutaneous manifestations such as livedo reticularis and localized toe gangrene may be more common than fever, abdominal pain or weight loss.' },
      { t: 'LDH rises transiently to extreme levels', cat: 'thrombo',
        why: 'If kidney infarction results, enzymes such as lactate dehydrogenase rise transiently to extreme levels.' },
      { t: 'Transient eosinophilia (60–80%) and hypocomplementemia (15%)', cat: 'athero',
        why: 'These are laboratory findings of atheroembolic disease, together with rising creatinine and an elevated sedimentation rate.' },
      { t: 'Source is the left atrium in atrial fibrillation, endocarditis vegetations or fat from a large bone fracture', cat: 'thrombo',
        why: 'These are the distant embolic sources listed for thromboembolic renal disease.' },
      { t: 'Manifestations appear 1–14 days after angiography and may continue for weeks', cat: 'athero',
        why: 'Clinical manifestations commonly develop between 1 and 14 days after an inciting event, often angiography, and may continue to develop for weeks.' },
      { t: 'Both kidneys affected: precipitous decline in renal function with a drop in urine output', cat: 'thrombo',
        why: 'If both kidneys are affected by thrombotic occlusion, renal function declines precipitously with a drop in urine output.' },
      { t: 'Biopsy shows microvessel occlusion with a “cleft” left by crystals', cat: 'athero',
        why: 'Definitive diagnosis depends on kidney biopsy demonstrating microvessel occlusion with cholesterol crystals that leave a “cleft” in the vessel.' },
      { t: 'Withdrawal of anticoagulation is recommended', cat: 'athero',
        why: 'No effective therapy exists once atheroembolic disease has developed, and withdrawal of anticoagulation is recommended. For thrombotic occlusion, anticoagulation is one of the management options.' }
    ], { athero: 'Atheroembolic', thrombo: 'Thromboembolic' }, 'Each finding fits one of the two embolic kidney syndromes. Choose the best fit.');
  }

  /* ------------------------------------------- generic scenario stepper */
  function buildScenarios(mountId, scenarios, optA, optB, labels) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    let index = 0;

    function render() {
      const s = scenarios[index];
      root.innerHTML =
        '<p class="lead-label">Scenario ' + (index + 1) + ' of ' + scenarios.length + '</p>' +
        '<p>' + s.q + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose the answer">' +
          s.options.map((o, i) =>
            '<button type="button" data-opt="' + i + '">' + o + '</button>'
          ).join('') +
        '</div>' +
        '<div class="w-feedback" id="' + mountId + '-fb" aria-live="polite" hidden></div>' +
        '<p style="margin-top:10px"><button class="btn" type="button" id="' + mountId + '-next" hidden>Next scenario</button></p>';

      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('#' + mountId + '-fb');
      const next = root.querySelector('#' + mountId + '-next');
      if (!box || !fb || !next) return;

      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-opt]');
        if (!b || fb.hidden === false) return;
        const chosen = Number(b.dataset.opt);
        const ok = chosen === s.answer;
        Array.from(box.querySelectorAll('button')).forEach((x) =>
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not the best choice. ') + s.why;
        next.hidden = false;
        next.textContent = index < scenarios.length - 1 ? 'Next scenario' : 'Start again';
      });

      next.addEventListener('click', () => {
        index = index < scenarios.length - 1 ? index + 1 : 0;
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------ imaging study chooser */
  function initImaging() {
    const scenarios = [
      {
        q: 'A 32-year-old woman has new hypertension and fibromuscular dysplasia is suspected. You need the diagnosis of fibromuscular dysplasia confirmed and may proceed to intervention in the same session.',
        options: ['Duplex ultrasonography', 'Computed tomographic angiography', 'Magnetic resonance angiography', 'Intraarterial angiography'],
        answer: 3,
        why: 'Intraarterial angiography is the gold standard for large-vessel disease and is usually performed simultaneously with the planned intervention; duplex is less useful than invasive angiography for FMD.'
      },
      {
        q: 'A 68-year-old has a renal artery stent and needs surveillance for restenosis.',
        options: ['Duplex ultrasonography', 'Magnetic resonance angiography', 'Captopril renography', 'Intraarterial angiography'],
        answer: 0,
        why: 'Duplex is inexpensive, widely available and suitable for follow-up studies. MRA cannot visualize stented vessels, and intraarterial angiography is expensive with hazards of atheroemboli, contrast toxicity and procedure-related complications.'
      },
      {
        q: 'A patient has an estimated GFR of 25 mL/min per 1.73 m². Which vascular study is excluded by renal function?',
        options: ['Duplex ultrasonography', 'Computed tomographic angiography', 'Magnetic resonance angiography', 'Intraarterial angiography'],
        answer: 2,
        why: 'Gadolinium is excluded in GFR <30 mL/min/1.73 m² because of nephrogenic systemic fibrosis. CTA carries only a small risk of contrast toxicity; duplex and intraarterial angiography are not excluded on this basis.'
      },
      {
        q: 'You want a study whose entirely normal result excludes renovascular hypertension.',
        options: ['Captopril renography with 99mTc MAG3', 'Duplex ultrasonography', 'Computed tomographic angiography', 'Magnetic resonance angiography'],
        answer: 0,
        why: 'Captopril-enhanced renography has a strong negative predictive value when entirely normal. It is limited in advanced atherosclerosis or creatinine >2.0 mg/dL (177 μmol/L).'
      },
      {
        q: 'A patient is suspected of having an accessory renal artery and distal disease. Which noninvasive study evaluates these most reliably?',
        options: ['Duplex ultrasonography', 'Computed tomographic angiography', 'Magnetic resonance angiography', 'Captopril renography'],
        answer: 1,
        why: 'Contrast-enhanced CT with vascular reconstruction provides a more reliable evaluation of accessory vessels and the distal vasculature than duplex or MRI; stents do not cause artifacts.'
      }
    ];
    buildScenarios('w-imaging', scenarios);
  }

  /* ------------------------------------------- revascularization decision */
  function initDecision() {
    const scenarios = [
      {
        q: 'A 58-year-old man has ARAS. Blood pressure is at goal on three drugs, creatinine has been stable at 1.6 mg/dL for two years, and serial duplex shows no progression.',
        options: ['Revascularization in addition to medical therapy', 'Medical therapy and surveillance'],
        answer: 1,
        why: 'Controlled blood pressure with stable renal function, and a stenosis stable on surveillance, are factors favoring medical therapy and surveillance. Trials in moderate stenosis showed no compelling short-term benefit of intervention.'
      },
      {
        q: 'A 66-year-old woman’s creatinine has risen from 1.3 to 2.0 mg/dL over six months since an ACE inhibitor was started, and her blood pressure remains above goal on four drugs.',
        options: ['Revascularization in addition to medical therapy', 'Medical therapy and surveillance'],
        answer: 0,
        why: 'Progressive GFR decline during treatment of hypertension, a decline during ACE inhibitor therapy, and failure to achieve control with optimal medical therapy (medical failure) all favor revascularization.'
      },
      {
        q: 'An 80-year-old with extensive comorbidity and a previous atheroembolic episode has controlled blood pressure and stable renal function.',
        options: ['Revascularization in addition to medical therapy', 'Medical therapy and surveillance'],
        answer: 1,
        why: 'Advanced age with limited life expectancy, extensive comorbidity that makes revascularization too risky, and previous atheroembolic disease are all factors favoring medical therapy and surveillance.'
      },
      {
        q: 'A 60-year-old has recurrent congestive heart failure that left ventricular dysfunction does not fully explain, together with a high-grade renal artery stenosis.',
        options: ['Revascularization in addition to medical therapy', 'Medical therapy and surveillance'],
        answer: 0,
        why: 'Recurrent congestive heart failure in a patient in whom left ventricular dysfunction does not fully explain the cause is a factor favoring revascularization in addition to medical therapy.'
      }
    ];
    buildScenarios('w-decision', scenarios);
  }

  /* ------------------------------------------------ atheroembolic case */
  function initAtheroCase() {
    const box = document.querySelector('#case-athero-choices');
    const fb = document.querySelector('#case-athero-feedback');
    if (!box || !fb) return;
    const replies = {
      a: { ok: false, text: 'No. There is no effective therapy once atheroembolic disease has developed, and thrombolytic therapy is itself one of its precipitating events.' },
      b: { ok: true, text: 'Right. Withdraw anticoagulation, give supportive care (including dialysis if needed), and consider a statin, which may improve outcome. No effective therapy exists for the embolic disease itself.' },
      c: { ok: false, text: 'No. Stenting cannot remove cholesterol crystals already lodged in the microvessels, and further arterial manipulation risks releasing more plaque.' },
      d: { ok: false, text: 'No. Anticoagulation with heparin is a recognized precipitating event and should be withdrawn; a statin may improve outcome but does not justify continuing heparin.' }
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach((x) =>
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.text;
    });
  }

  Site.ready(() => {
    initSorter();
    initEmbolic();
    initImaging();
    initDecision();
    initAtheroCase();
  });
})();
