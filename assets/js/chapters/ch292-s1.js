/* Widgets for ch292-s1 — Arterial Diseases of the Extremities.
   Four tools: claudication localiser, ABI/TBI calculator, chronic PAD
   next-step walkthrough, and an acute-limb-ischemia viability checklist.
   All numbers and cut-offs are the book's. */
(function () {
  'use strict';

  /* ------------------------------------------- claudication site localiser */
  function initClaudication() {
    const root = document.querySelector('#w-claudication .w-body');
    if (!root) return;

    const scenarios = [
      {
        stem: 'A 66-year-old describes aching in the buttock, hip and thigh, with calf cramping, after a few minutes of walking. Everything settles with rest.',
        answer: 'aortoiliac',
        why: 'Aortoiliac disease. The site of claudication is distal to the occlusive lesion; buttock, hip, thigh and calf discomfort is the aortoiliac pattern.'
      },
      {
        stem: 'A 71-year-old has cramping confined to the calf after three blocks of walking; it stops when he stands still.',
        answer: 'fempop',
        why: 'Femoral-popliteal disease. Calf claudication develops in patients with femoral-popliteal disease — again, distal to the lesion.'
      }
    ];
    const lesions = [
      { key: 'aortoiliac', label: 'Aortoiliac disease' },
      { key: 'fempop', label: 'Femoral-popliteal disease' },
      { key: 'upper', label: 'Upper extremity disease' }
    ];

    let index = 0;
    let answered = false;

    function render() {
      const sc = scenarios[index];
      root.innerHTML =
        '<p class="w-note" id="claud-q">Scenario ' + (index + 1) + ' of ' + scenarios.length + ' — where is the occlusive lesion?</p>' +
        '<p style="font-weight:600">' + sc.stem + '</p>' +
        '<div class="w-choices" role="group" aria-label="Where is the lesion?">' +
          lesions.map((l) => '<button type="button" data-site="' + l.key + '">' + l.label + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" id="claud-fb" aria-live="polite" hidden></div>' +
        '<button class="btn primary" type="button" id="claud-next" hidden>' +
          (index === scenarios.length - 1 ? 'Start again' : 'Next patient') +
        '</button>';

      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('#claud-fb');
      const next = root.querySelector('#claud-next');
      if (!box || !fb || !next) return;
      answered = false;

      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-site]');
        if (!b || answered) return;
        answered = true;
        const pick = b.dataset.site;
        Array.from(box.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        fb.hidden = false;
        if (pick === sc.answer) {
          fb.className = 'w-feedback ok';
          fb.textContent = sc.why;
        } else if (pick === 'upper') {
          fb.className = 'w-feedback no';
          fb.textContent = 'No. Symptoms are far more common in the lower than in the upper extremities because obstructive lesions are more frequent there. Both the buttock and the calf pain point below the aortic bifurcation.';
        } else {
          fb.className = 'w-feedback no';
          fb.textContent = sc.answer === 'aortoiliac'
            ? 'Not femoral-popliteal: calf claudication alone is the femoral-popliteal pattern. Buttock, hip and thigh pain place the lesion proximally, in the aortoiliac segment.'
            : 'Not aortoiliac: aortoiliac disease also gives buttock, hip and thigh discomfort. Calf claudication alone is distal to a femoral-popliteal lesion.';
        }
        next.hidden = false;
      });

      next.addEventListener('click', () => {
        index = (index + 1) % scenarios.length;
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------- ABI / TBI calculator */
  function initAbi() {
    const root = document.querySelector('#w-abi .w-body');
    if (!root) return;

    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Choose the index">' +
        '<button type="button" id="abi-mode-abi" data-mode="abi" aria-pressed="true">Ankle-brachial index</button>' +
        '<button type="button" id="abi-mode-tbi" data-mode="tbi" aria-pressed="false">Toe-brachial index</button>' +
      '</div>' +
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="abi-br">Brachial systolic pressure</label>' +
            '<output id="abi-br-out" for="abi-br">140 mmHg</output>' +
            '<input id="abi-br" type="range" min="50" max="240" step="1" value="140">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="abi-leg" id="abi-leg-lab">Ankle systolic pressure</label>' +
            '<output id="abi-leg-out" for="abi-leg">80 mmHg</output>' +
            '<input id="abi-leg" type="range" min="0" max="260" step="1" value="80">' +
          '</div>' +
          '<p class="w-note">Measure the brachial pressure in the arm and the ankle pressure over the dorsalis pedis or posterior tibial artery with a Doppler. For a TBI, use the systolic pressure of the great toe.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="abi-val">0.57</span><span id="abi-unit"> ABI</span>' +
          '<div id="abi-cat" style="font-weight:650;margin-top:4px"></div>' +
          '<p class="w-note" id="abi-why" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>';

    const br = root.querySelector('#abi-br');
    const leg = root.querySelector('#abi-leg');
    const brOut = root.querySelector('#abi-br-out');
    const legOut = root.querySelector('#abi-leg-out');
    const legLab = root.querySelector('#abi-leg-lab');
    const val = root.querySelector('#abi-val');
    const unit = root.querySelector('#abi-unit');
    const cat = root.querySelector('#abi-cat');
    const why = root.querySelector('#abi-why');
    const modeAbi = root.querySelector('#abi-mode-abi');
    const modeTbi = root.querySelector('#abi-mode-tbi');
    if (!br || !leg || !val || !cat || !why || !unit || !modeAbi || !modeTbi) return;

    let mode = 'abi';
    const legDefaults = { abi: 80, tbi: 60 };

    function render() {
      const b = Math.max(50, Math.min(240, Number(br.value) || 140));
      const l = Math.max(0, Math.min(260, Number(leg.value) || 0));
      brOut.textContent = b + ' mmHg';
      legOut.textContent = l + ' mmHg';

      if (mode === 'abi') {
        unit.textContent = ' ABI';
        legLab.textContent = 'Ankle systolic pressure';
      } else {
        unit.textContent = ' TBI';
        legLab.textContent = 'Great toe systolic pressure';
      }

      const ratio = l / b;
      val.textContent = ratio.toFixed(2);

      if (mode === 'abi') {
        if (ratio > 1.40) {
          cat.textContent = 'Noncompressible arteries';
          why.textContent = 'An ABI >1.40 indicates noncompressible arteries secondary to vascular calcification, as may occur in diabetes mellitus or chronic kidney disease. Measure the great toe pressure and calculate a TBI.';
        } else if (ratio >= 1.00) {
          cat.textContent = 'Normal ABI (1.00–1.40)';
          why.textContent = 'Normal. Ankle pressure may even be slightly higher than arm pressure because of pulse-wave amplification.';
        } else if (ratio >= 0.91) {
          cat.textContent = 'Borderline (0.91–0.99)';
          why.textContent = 'Borderline (0.91–0.99). With equivocal symptoms and findings, treadmill testing adds support: a decline of the ABI immediately after exercise supports the diagnosis of PAD.';
        } else {
          cat.textContent = 'Abnormal (≤0.90) — diagnostic of PAD';
          why.textContent = 'An ABI ≤0.90 is abnormal and diagnostic of peripheral artery disease.';
        }
      } else {
        if (ratio <= 0.70) {
          cat.textContent = 'Abnormal TBI (≤0.70)';
          why.textContent = 'A TBI of ≤0.70 is considered abnormal. This is the index to use when vascular calcification makes the ABI unreliable.';
        } else {
          cat.textContent = 'TBI above the abnormal cut-off';
          why.textContent = 'The book’s abnormal toe-brachial cut-off is ≤0.70; a value above it is not abnormal by that criterion, but interpret it with the history and the Doppler findings.';
        }
      }
    }

    function setMode(next) {
      mode = next;
      modeAbi.setAttribute('aria-pressed', next === 'abi' ? 'true' : 'false');
      modeTbi.setAttribute('aria-pressed', next === 'tbi' ? 'true' : 'false');
      if (next === 'tbi' && Number(leg.value) === 80) leg.value = String(legDefaults.tbi);
      if (next === 'abi' && Number(leg.value) === 60) leg.value = String(legDefaults.abi);
      render();
    }

    modeAbi.addEventListener('click', () => setMode('abi'));
    modeTbi.addEventListener('click', () => setMode('tbi'));
    br.addEventListener('input', render);
    leg.addEventListener('input', render);
    render();
  }

  /* --------------------------------------- chronic PAD next-step scenarios */
  function initPadPath() {
    const root = document.querySelector('#w-pad-path .w-body');
    if (!root) return;

    const scenarios = [
      {
        stem: 'A 64-year-old with claudication can walk two blocks before calf pain stops him. He has no rest pain, no ulcer and no tissue loss. He asks what will let him walk further.',
        options: [
          { t: 'Supervised exercise training', ok: true, why: 'Right. Supervised exercise training for 30- to 45-min sessions, at least three times per week for 12 weeks, prolongs walking distance — often as much as or more than revascularization. Structured home and community-based programs are also effective.' },
          { t: 'Immediate angioplasty of the superficial femoral artery', ok: false, why: 'Not yet. Revascularization is indicated for disabling, progressive or severe claudication despite medical therapy; this patient has not had that trial.' },
          { t: 'Pentoxifylline', ok: false, why: 'Pentoxifylline modestly increased exercise duration in several placebo-controlled studies, but its efficacy has not been confirmed in other trials. Exercise is the stronger first step.' },
          { t: 'A prostaglandin infusion', ok: false, why: 'Vasodilators, including prostaglandins, are not effective — during exercise, vasodilation distal to the stenoses lowers perfusion pressure.' }
        ]
      },
      {
        stem: 'A 73-year-old with PAD now has rest pain at night, a non-healing toe ulcer and a cold foot. The ABI is 0.35.',
        options: [
          { t: 'Continue medical therapy alone and review in 3 months', ok: false, why: 'No. This is chronic limb-threatening ischemia; there is no definitive medical therapy for it, and without revascularization about 25% undergo amputation within 1 year.' },
          { t: 'Refer for revascularization — endovascular, surgical or hybrid', ok: true, why: 'Right. Revascularization is indicated in chronic limb-threatening ischemia to relieve pain and prevent limb loss. MRA, CTA or conventional angiography is performed first to assess the anatomy.' },
          { t: 'Start cilostazol to improve walking distance', ok: false, why: 'Cilostazol is a treatment for claudication; it is not the answer to rest pain and tissue loss. The limb needs restored flow.' },
          { t: 'Add an angiogenic growth factor injection', ok: false, why: 'Trials of intramuscular gene transfer of angiogenic growth factors failed to demonstrate improvement in symptoms or outcomes in claudication or critical limb ischemia.' }
        ]
      },
      {
        stem: 'A 60-year-old with claudication also has angina and hypertension. A trainee suggests avoiding β-blockers because of the leg.',
        options: [
          { t: 'Agree — β-blockers worsen claudication', ok: false, why: 'A common but outdated fear. β-Adrenergic blockers do not worsen claudication.' },
          { t: 'Use a β-blocker if indicated — it does not worsen claudication, especially useful with coexistent CAD', ok: true, why: 'Right. β-Adrenergic blockers do not worsen claudication and may be used to treat hypertension, especially in patients with coexistent CAD.' },
          { t: 'Use warfarin instead of an antihypertensive', ok: false, why: 'Warfarin is as effective as antiplatelet therapy for cardiovascular events but causes more major bleeding and is not indicated to improve outcomes in chronic PAD.' },
          { t: 'Rely on elastic support hose to improve flow', ok: false, why: 'Elastic support hose should be avoided — it reduces blood flow to the skin.' }
        ]
      }
    ];

    let index = 0;
    let answered = false;

    function render() {
      const sc = scenarios[index];
      root.innerHTML =
        '<p class="w-note" id="pad-step">Scenario ' + (index + 1) + ' of ' + scenarios.length + '</p>' +
        '<p id="pad-stem" style="font-weight:600">' + sc.stem + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose the next step" id="pad-opts">' +
          sc.options.map((o, i) => '<button type="button" data-opt="' + i + '">' + o.t + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" id="pad-fb" aria-live="polite" hidden></div>' +
        '<button class="btn primary" type="button" id="pad-next" hidden>' +
          (index === scenarios.length - 1 ? 'Start again' : 'Next scenario') +
        '</button>';

      const opts = root.querySelector('#pad-opts');
      const fb = root.querySelector('#pad-fb');
      const next = root.querySelector('#pad-next');
      if (!opts || !fb || !next) return;
      answered = false;

      opts.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-opt]');
        if (!b || answered) return;
        const o = sc.options[Number(b.dataset.opt)];
        if (!o) return;
        answered = true;
        Array.from(opts.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
        fb.textContent = o.why;
        next.hidden = false;
      });

      next.addEventListener('click', () => {
        index = (index + 1) % scenarios.length;
        render();
      });
    }

    render();
  }

  /* --------------------------------- acute limb ischemia viability check */
  function initAli() {
    const root = document.querySelector('#w-ali .w-body');
    if (!root) return;

    const criteria = [
      { id: 'ali-sens', label: 'Loss of sensation' },
      { id: 'ali-paralysis', label: 'Paralysis' },
      { id: 'ali-flow', label: 'Absence of Doppler-detected blood flow in both arteries and veins' }
    ];

    root.innerHTML =
      '<p class="w-note">Tick what you find on examination of the acutely ischemic limb.</p>' +
      criteria.map((c) =>
        '<label class="w-check"><input type="checkbox" id="' + c.id + '"><span>' + c.label + '</span></label>'
      ).join('') +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="ali-meter" style="width:0%"></i></div>' +
      '<div class="w-feedback" id="ali-fb" aria-live="polite"></div>';

    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const meter = root.querySelector('#ali-meter');
    const fb = root.querySelector('#ali-fb');
    if (!boxes.length || !meter || !fb) return;

    function update() {
      const n = boxes.filter((b) => b.checked).length;
      meter.style.width = (n / criteria.length) * 100 + '%';
      fb.className = 'w-feedback ' + (n === criteria.length ? 'no' : 'ok');
      if (n === criteria.length) {
        fb.textContent = 'Limb not viable. Amputation is performed when the limb is not viable, as characterized by loss of sensation, paralysis, and the absence of Doppler-detected blood flow in both arteries and veins.';
      } else if (n === 0) {
        fb.textContent = 'None of the non-viability criteria. Heparin is still started at once; in severe ischemia of recent onset, particularly when limb viability is jeopardized, immediate intervention to ensure reperfusion is indicated.';
      } else {
        fb.textContent = n + ' of 3 non-viability criteria. The limb is in jeopardy — anticoagulate with intravenous heparin and arrange immediate reperfusion; the decision between thrombolysis and surgery turns on the vessels involved and the time available.';
      }
    }

    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  Site.ready(() => {
    initClaudication();
    initAbi();
    initPadPath();
    initAli();
  });
})();
