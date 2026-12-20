/* Ch 284 · Stable angina pectoris (page 2): widgets.
   Feature sorter, CCS/NYHA classifier, exercise-test reader, MET lookup (Table 284-2),
   test chooser, prognosis ranker. Numbers and rules come from the chapter text and tables. */
Site.ready(() => {
  'use strict';

  const h = Site.h;
  const clamp = (v, lo, hi, dflt) => {
    const n = Number(v);
    if (!isFinite(n)) return dflt;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ----------------------------------------------------------------
     Shared multiple-choice runner. Each item has t (prompt), c (key of
     the right option), why (the book's reasoning) and optionally its own
     opts; otherwise the shared cfg.opts are used.
     ---------------------------------------------------------------- */
  function runner(mountSel, cfg) {
    const root = document.querySelector(mountSel + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    const total = items.length;
    let idx = 0, score = 0, answered = false;

    root.innerHTML = '';
    const intro = h('p', { class: 'w-note' }, cfg.intro);
    const prog = h('p', { class: 'w-note', 'aria-live': 'polite' });
    const prompt = h('p', { class: 'sorter-q', style: 'font-weight:650' });
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': cfg.group });
    const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
    const next = h('button', { type: 'button', class: 'btn primary', hidden: '' }, 'Next');
    root.append(intro, prog, prompt, choices, fb, next);

    function optsFor(it) { return it.opts || cfg.opts; }

    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      choices.innerHTML = '';
      if (idx >= total) {
        prog.textContent = 'Finished';
        prompt.textContent = 'You answered ' + score + ' of ' + total + ' correctly.';
        choices.hidden = true;
        fb.hidden = false;
        const good = score >= total - 1;
        fb.className = 'w-feedback ' + (good ? 'ok' : 'no');
        fb.textContent = good ? cfg.passMsg : cfg.failMsg;
        next.hidden = false;
        next.textContent = 'Restart';
        return;
      }
      choices.hidden = false;
      const it = items[idx];
      prog.textContent = 'Item ' + (idx + 1) + ' of ' + total + ' · score ' + score;
      prompt.textContent = it.t;
      optsFor(it).forEach((o) => {
        choices.append(h('button', { type: 'button', 'data-k': o.k, 'aria-pressed': 'false' }, o.label));
      });
      next.textContent = idx === total - 1 ? 'See result' : 'Next';
    }

    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered || idx >= total) return;
      answered = true;
      const it = items[idx];
      const ok = b.dataset.k === it.c;
      if (ok) score += 1;
      Array.from(choices.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      const right = optsFor(it).find((o) => o.k === it.c);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: the best answer is “' + (right ? right.label : '') + '”. ') + it.why;
      next.hidden = false;
      prog.textContent = 'Item ' + (idx + 1) + ' of ' + total + ' · score ' + score;
    });
    next.addEventListener('click', () => {
      if (idx >= total) { idx = 0; score = 0; } else { idx += 1; }
      show();
    });
    show();
  }

  /* --------------------------------------------- 1. feature sorter */
  runner('#w-angina-sort', {
    intro: 'Sort each feature of a chest-pain history or examination into one of three bins, using the History and Physical Examination sections above.',
    group: 'Choose a bin',
    opts: [
      { k: 'typ', label: 'Typical of angina' },
      { k: 'not', label: 'Argues against ischemia' },
      { k: 'uns', label: 'Suggests an unstable syndrome' }
    ],
    passMsg: 'Strong: you can tell ischemic discomfort from its mimics and spot the features of an unstable syndrome.',
    failMsg: 'Revisit the History tabs above, then restart.',
    items: [
      { t: 'The patient places a hand, sometimes a clenched fist, over the sternum.', c: 'typ', why: 'This is Levine’s sign: a squeezing, central, substernal discomfort.' },
      { t: 'Heaviness, pressure, squeezing, smothering or choking rather than frank pain.', c: 'typ', why: 'Angina is usually described this way and only rarely as frank pain.' },
      { t: 'Discomfort radiates to the trapezius muscles.', c: 'not', why: 'Myocardial ischemic discomfort does not radiate to the trapezius muscles; that pattern is more typical of pericarditis.' },
      { t: 'Discomfort radiating to both arms, especially the ulnar aspects of the forearm and hand.', c: 'typ', why: 'Angina can radiate to either shoulder and to both arms, especially the ulnar forearm and hand.' },
      { t: 'Sharp, fleeting pain or a prolonged dull ache localized to the left submammary area.', c: 'not', why: 'Such pain is rarely due to myocardial ischemia.' },
      { t: 'The pain is reproduced by palpation of the chest and localized with a single fingertip.', c: 'not', why: 'Chest-wall tenderness, one-fingertip localization or reproduction of the pain by palpation make myocardial ischemia unlikely.' },
      { t: 'Angina occurring with less exertion than in the past.', c: 'uns', why: 'Systematic questioning should uncover this feature of an unstable syndrome associated with increased risk.' },
      { t: 'Angina that awakens the patient from sleep.', c: 'uns', why: 'Angina at rest or awakening the patient from sleep is a feature of an unstable syndrome with increased risk.' },
      { t: 'Predictable discomfort lasting 2–5 min, relieved in 1–5 min by rest and sublingual nitroglycerin.', c: 'typ', why: 'Exertional angina typically is relieved in 1–5 min by slowing or ceasing activity, and more rapidly by rest and sublingual nitroglycerin.' },
      { t: 'Chest discomfort that does not respond to rest plus sublingual nitroglycerin.', c: 'not', why: 'The diagnosis of angina should be suspect if it does not respond to the combination of these measures.' }
    ]
  });

  /* ------------------------------------- 2. CCS / NYHA classifier */
  const classText = {
    I: {
      ccs: 'Ordinary physical activity, such as walking and climbing stairs, does not cause angina. Angina present with strenuous or rapid or prolonged exertion at work or recreation.',
      nyha: 'Patients have cardiac disease but without the resulting limitations of physical activity. Ordinary physical activity does not cause undue fatigue, palpitation, dyspnea, or anginal pain.'
    },
    II: {
      ccs: 'Slight limitation of ordinary activity. Walking or climbing stairs rapidly, walking uphill, walking or stair climbing after meals, in cold, or when under emotional stress or only during the few hours after awakening. Walking more than two blocks on the level and climbing more than one flight of stairs at a normal pace and in normal conditions.',
      nyha: 'Patients have cardiac disease resulting in slight limitation of physical activity. They are comfortable at rest. Ordinary physical activity results in fatigue, palpitation, dyspnea, or anginal pain.'
    },
    III: {
      ccs: 'Marked limitation of ordinary physical activity. Walking one to two blocks on the level and climbing one flight of stairs at normal pace.',
      nyha: 'Patients have cardiac disease resulting in marked limitation of physical activity. They are comfortable at rest. Less than ordinary physical activity causes fatigue, palpitation, dyspnea, or anginal pain.'
    },
    IV: {
      ccs: 'Inability to carry on any physical activity without discomfort—anginal syndrome may be present at rest.',
      nyha: 'Patients have cardiac disease resulting in inability to carry on any physical activity without discomfort. Symptoms of cardiac insufficiency or of the anginal syndrome may be present even at rest. If any physical activity is undertaken, discomfort is increased.'
    }
  };
  (function ccs() {
    const items = [
      { t: 'Angina only with strenuous, rapid or prolonged exertion at work or recreation; walking and climbing stairs never bring it on. (CCS wording)', c: 'I' },
      { t: 'Angina when walking uphill and when walking after meals; she can walk more than two blocks on the level and climb more than one flight of stairs at a normal pace. (CCS wording)', c: 'II' },
      { t: 'Angina after walking one to two blocks on the level or climbing one flight of stairs at a normal pace. (CCS wording)', c: 'III' },
      { t: 'He cannot carry on any physical activity without discomfort, and the anginal syndrome may be present at rest. (CCS wording)', c: 'IV' },
      { t: 'Comfortable at rest. Ordinary physical activity results in fatigue, palpitation, dyspnea or anginal pain. (NYHA wording)', c: 'II' },
      { t: 'Comfortable at rest. Less than ordinary physical activity causes fatigue, palpitation, dyspnea or anginal pain. (NYHA wording)', c: 'III' },
      { t: 'Cardiac disease without the resulting limitations of physical activity: ordinary activity does not cause undue fatigue, palpitation, dyspnea or anginal pain. (NYHA wording)', c: 'I' }
    ].map((it) => {
      const w = classText[it.c];
      it.why = 'Class ' + it.c + '. Canadian Cardiovascular Society: ' + w.ccs + ' New York Heart Association: ' + w.nyha;
      return it;
    });
    runner('#w-ccs', {
      intro: 'Grade each patient from Table 284-1. The Canadian Cardiac (Cardiovascular) Society scheme summarizes the severity of angina; the New York Heart Association scheme describes its impact on functional capacity.',
      group: 'Choose a functional class',
      opts: [
        { k: 'I', label: 'Class I' },
        { k: 'II', label: 'Class II' },
        { k: 'III', label: 'Class III' },
        { k: 'IV', label: 'Class IV' }
      ],
      passMsg: 'Strong: you can grade angina with both functional classifications.',
      failMsg: 'Re-read Table 284-1 above, then restart.',
      items: items
    });
  })();

  /* ---------------------------------------- 3. read the exercise test */
  (function stress() {
    const root = document.querySelector('#w-stress .w-body');
    if (!root) return;
    const morphs = [
      { k: 'flat', label: 'Flat' },
      { k: 'down', label: 'Downsloping' },
      { k: 'up', label: 'Upsloping' },
      { k: 'junc', label: 'Junctional' }
    ];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<p class="w-note">Set the findings of a treadmill test. Depression is measured below baseline (the PR segment).</p>' +
          '<div class="w-choices" role="group" aria-label="ST-segment shape" id="sx-morph"></div>' +
          '<div class="w-row"><label for="sx-depth">ST depression</label><output for="sx-depth" id="sx-depth-o">0.00 mV</output>' +
            '<input id="sx-depth" type="range" min="0" max="40" step="5" value="0"></div>' +
          '<div class="w-row"><label for="sx-dur">Duration of the depression</label><output for="sx-dur" id="sx-dur-o">0.00 s</output>' +
            '<input id="sx-dur" type="range" min="0" max="20" step="1" value="0"></div>' +
          '<div class="w-row"><label for="sx-hr">Peak heart rate (% of maximal predicted)</label><output for="sx-hr" id="sx-hr-o">85%</output>' +
            '<input id="sx-hr" type="range" min="50" max="100" step="1" value="85"></div>' +
          '<div class="w-row"><label for="sx-bp">Change in systolic pressure</label><output for="sx-bp" id="sx-bp-o">+30 mmHg</output>' +
            '<input id="sx-bp" type="range" min="-30" max="60" step="1" value="30"></div>' +
          '<div class="w-row"><label for="sx-rec">Depression persists after exercise</label><output for="sx-rec" id="sx-rec-o">0 min</output>' +
            '<input id="sx-rec" type="range" min="0" max="10" step="1" value="0"></div>' +
          '<label class="w-check"><input type="checkbox" id="sx-early"> Ischemic change appears before completing stage II (Bruce)</label>' +
          '<label class="w-check"><input type="checkbox" id="sx-vt"> Ventricular tachyarrhythmia develops</label>' +
          '<label class="w-check"><input type="checkbox" id="sx-six"> Unable to exercise for 6 min (stage II)</label>' +
        '</div>' +
        '<div>' +
          '<figure class="rhythm-strip">' +
            '<span class="rm-label">One beat · ST segment</span>' +
            '<svg viewBox="0 0 600 220" role="img" aria-label="One ECG beat whose ST segment follows the settings">' +
              '<g class="rm-grid" id="sx-grid"></g>' +
              '<path class="rm-mark" d="M0 110 H600"></path>' +
              '<path class="rm-mark" style="stroke-dasharray:2 7" id="sx-thr" d=""></path>' +
              '<path class="trace" id="sx-trace" d=""></path>' +
            '</svg>' +
            '<figcaption>Dashed line: baseline (PR segment). Dotted line: 0.1 mV below it, the threshold the ST depression must pass. A longer segment means a longer duration.</figcaption>' +
          '</figure>' +
        '</div>' +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="sx-verdict">—</span>' +
        '<p id="sx-why" style="margin:6px 0 0"></p>' +
        '<ul id="sx-flags" style="margin:8px 0 0;padding-left:20px"></ul>' +
      '</div>';

    const q = (s) => root.querySelector(s);
    const morphBox = q('#sx-morph');
    const depth = q('#sx-depth'), dur = q('#sx-dur'), hr = q('#sx-hr'), bp = q('#sx-bp'), rec = q('#sx-rec');
    const early = q('#sx-early'), vt = q('#sx-vt'), six = q('#sx-six');
    const o = { depth: q('#sx-depth-o'), dur: q('#sx-dur-o'), hr: q('#sx-hr-o'), bp: q('#sx-bp-o'), rec: q('#sx-rec-o') };
    const trace = q('#sx-trace'), thr = q('#sx-thr'), grid = q('#sx-grid');
    const verdict = q('#sx-verdict'), why = q('#sx-why'), flags = q('#sx-flags');
    if (!morphBox || !depth || !dur || !hr || !bp || !rec || !early || !vt || !six || !trace || !thr || !grid || !verdict || !why || !flags) return;

    let g = '';
    for (let x = 0; x <= 600; x += 20) g += 'M' + x + ' 0 V220 ';
    for (let y = 0; y <= 220; y += 20) g += 'M0 ' + y + ' H600 ';
    const gp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    gp.setAttribute('d', g);
    grid.appendChild(gp);

    let morph = 'flat';
    const btns = morphs.map((m) => {
      const b = h('button', { type: 'button', 'data-k': m.k, 'aria-pressed': m.k === morph ? 'true' : 'false' }, m.label);
      morphBox.append(b);
      return b;
    });

    const PX = 1.5; // viewBox units per 0.01 mV
    function draw(d, dr, kind) {
      const b = 110;
      const dep = d * PX;
      const len = 30 + dr * 6;
      let st;
      const x0 = 150, x1 = 150 + len;
      if (kind === 'down') {
        st = 'L' + x0 + ' ' + (b + dep * 0.6) + ' L' + x1 + ' ' + (b + dep * 1.2);
      } else if (kind === 'up') {
        st = 'L' + x0 + ' ' + (b + dep * 1.2) + ' L' + x1 + ' ' + (b + dep * 0.3);
      } else if (kind === 'junc') {
        st = 'L' + x0 + ' ' + (b + dep) + ' L' + (x0 + 28) + ' ' + b + ' L' + x1 + ' ' + b;
      } else {
        st = 'L' + x0 + ' ' + (b + dep) + ' L' + x1 + ' ' + (b + dep);
      }
      let endY = b + dep;
      if (kind === 'down') endY = b + dep * 1.2;
      else if (kind === 'up') endY = b + dep * 0.3;
      else if (kind === 'junc') endY = b;
      const tpeak = Math.max(30, endY - 55);
      const tx = x1 + 45;
      const path = 'M0 ' + b + ' H40 Q55 ' + (b - 22) + ' 70 ' + b + ' H96 L106 ' + (b + 12) + ' L120 30 L134 ' + (b + 30) + ' ' + st +
        ' Q' + tx + ' ' + tpeak + ' ' + (x1 + 90) + ' ' + b + ' H600';
      trace.setAttribute('d', path);
      thr.setAttribute('d', 'M0 ' + (b + 10 * PX) + ' H600');
    }

    function update() {
      const d = Math.round(clamp(depth.value, 0, 40, 0));      // hundredths of mV
      const dr = Math.round(clamp(dur.value, 0, 20, 0));       // hundredths of s
      const pct = Math.round(clamp(hr.value, 50, 100, 85));
      const dbp = Math.round(clamp(bp.value, -30, 60, 0));
      const rc = Math.round(clamp(rec.value, 0, 10, 0));
      o.depth.textContent = (d / 100).toFixed(2) + ' mV';
      o.dur.textContent = (dr / 100).toFixed(2) + ' s';
      o.hr.textContent = pct + '%';
      o.bp.textContent = (dbp > 0 ? '+' : '') + dbp + ' mmHg';
      o.rec.textContent = rc + ' min';
      btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === morph ? 'true' : 'false'));
      draw(d, dr, morph);

      const ischemicShape = morph === 'flat' || morph === 'down';
      const positive = ischemicShape && d > 10 && dr > 8;
      let v, w;
      if (positive) {
        v = 'Positive for ischemia';
        w = 'Flat or downsloping ST depression >0.1 mV below baseline lasting longer than 0.08 s defines the ischemic ST-segment response.';
      } else if (pct < 85) {
        v = 'Nondiagnostic';
        w = 'No ischemic ST response, and the target heart rate (85% of maximal predicted for age and sex) was not reached: such negative tests are considered nondiagnostic.';
      } else {
        v = 'Negative';
        w = 'No ischemic ST response at target heart rate. The overall sensitivity of an exercise stress ECG is only ~75%, so a negative result does not exclude CAD, although it makes three-vessel or left main CAD extremely unlikely.';
        if (!ischemicShape && d > 10) {
          w = 'Upsloping or junctional ST-segment changes are not considered characteristic of ischemia and do not constitute a positive test. ' + w;
        } else if (ischemicShape && (d <= 10 || dr <= 8) && d > 0) {
          w = 'The depression does not pass both thresholds (>0.1 mV and >0.08 s). ' + w;
        }
      }
      verdict.textContent = v;
      why.textContent = w;

      const stop = [];
      if (d > 20) stop.push('ST-segment depression >0.2 mV (2 mm)');
      if (dbp < -10) stop.push('a fall in systolic blood pressure >10 mmHg');
      if (vt.checked) stop.push('a ventricular tachyarrhythmia');
      const risk = [];
      if (six.checked) risk.push('Inability to exercise for 6 min (stage II of Bruce)');
      if (positive && early.checked && d >= 10) risk.push('ST depression ≥0.1 mV before completion of stage II');
      if (d >= 20) risk.push('ST depression ≥0.2 mV (at any stage)');
      if (positive && rc > 5) risk.push('ST depression persisting >5 min after the cessation of exercise');
      if (dbp < -10) risk.push('A decline in systolic pressure >10 mmHg during exercise');
      if (vt.checked) risk.push('Ventricular tachyarrhythmias during exercise');
      if (positive && dbp <= 0 && dbp >= -10) risk.push('Failure of the blood pressure to increase with signs of ischemia: an adverse prognostic sign');
      flags.innerHTML = '';
      if (stop.length) flags.append(h('li', {}, 'Stop the test: ' + stop.join('; ') + '.'));
      if (risk.length) {
        flags.append(h('li', {}, 'High-risk features (' + risk.length + '):'));
        const sub = h('ul', { style: 'margin:4px 0 0;padding-left:20px' });
        risk.forEach((r) => sub.append(h('li', {}, r)));
        flags.lastChild.append(sub);
      } else {
        flags.append(h('li', {}, 'No high-risk feature from the Prognosis list is set.'));
      }
    }

    morphBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      morph = b.dataset.k;
      update();
    });
    [depth, dur, hr, bp, rec].forEach((i) => i.addEventListener('input', update));
    [early, vt, six].forEach((i) => i.addEventListener('change', update));
    update();
  })();

  /* --------------------------------------- 4. METs lookup (Table 284-2) */
  (function mets() {
    const root = document.querySelector('#w-met .w-body');
    if (!root) return;
    const tread = {
      13: ['4.2 MPH, 16% GR', '4.2 MPH, 16% GR'],
      11: ['3.4 MPH, 14% GR', '3.4 MPH, 14% GR'],
      7: ['2.5 MPH, 12% GR', '2.5 MPH, 12% GR'],
      5: ['1.7 MPH, 10% GR', '1.7 MPH, 10% GR'],
      3: ['1.7 MPH, 5% GR', null],
      2: ['1.7 MPH, 0% GR', null]
    };
    const bands = [
      { n: 'HEALTHY, DEPENDENT ON AGE, ACTIVITY', lo: 7, hi: 16 },
      { n: 'SEDENTARY HEALTHY', lo: 4, hi: 10 },
      { n: 'LIMITED', lo: 2, hi: 7 },
      { n: 'SYMPTOMATIC', lo: 1, hi: 6 }
    ];
    const cls = (m) => (m >= 7 ? 'NORMAL AND I' : m >= 5 ? 'II' : m >= 2 ? 'III' : 'IV');

    root.innerHTML =
      '<div class="w-row"><label for="mt-in">Metabolic equivalents (METs)</label><output for="mt-in" id="mt-o">7 METs</output>' +
        '<input id="mt-in" type="range" min="1" max="16" step="1" value="7"></div>' +
      '<div class="w-choices" role="group" aria-label="Jump to a functional class" id="mt-jumps">' +
        '<button type="button" data-v="10" aria-pressed="false">Normal and I</button>' +
        '<button type="button" data-v="6" aria-pressed="false">II</button>' +
        '<button type="button" data-v="3" aria-pressed="false">III</button>' +
        '<button type="button" data-v="1" aria-pressed="false">IV</button>' +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="mt-cls">—</span>' +
        '<ul id="mt-list" style="margin:8px 0 0;padding-left:20px"></ul>' +
      '</div>' +
      '<p class="w-note">One MET row of Table 284-2 at a time. The standard Bruce protocol begins at 1.7 MPH and 10% gradient (GR) and progresses every 3 min to a higher speed and elevation. The top three treadmill rows (6.0 MPH 22%; 5.5/20 modified and 5.2/20 Bruce; 5.0 MPH 18%) carry no O<sub>2</sub> cost or MET value in the table.</p>';

    const inp = root.querySelector('#mt-in');
    const out = root.querySelector('#mt-o');
    const clsEl = root.querySelector('#mt-cls');
    const list = root.querySelector('#mt-list');
    const jumps = Array.from(root.querySelectorAll('#mt-jumps button'));
    if (!inp || !out || !clsEl || !list) return;

    function update() {
      const m = Math.round(clamp(inp.value, 1, 16, 7));
      out.textContent = m + (m === 1 ? ' MET' : ' METs');
      clsEl.textContent = 'Functional class: ' + cls(m);
      list.innerHTML = '';
      const add = (t) => list.append(h('li', {}, t));
      add('O₂ cost: ' + (m * 3.5).toFixed(1) + ' mL/Kg/min');
      const st = bands.filter((b) => m >= b.lo && m <= b.hi).map((b) => b.n);
      add('Clinical status: ' + st.join(' · '));
      const t = tread[m];
      if (t) {
        add('BRUCE Modified 3 min stages: ' + t[0]);
        add(t[1] ? 'BRUCE 3 min stages: ' + t[1] : 'BRUCE 3 min stages: no entry on this row');
      } else {
        add('Treadmill protocols: no entry on this row');
      }
      jumps.forEach((b) => b.setAttribute('aria-pressed', cls(m) === cls(Number(b.dataset.v)) ? 'true' : 'false'));
    }
    inp.addEventListener('input', update);
    jumps.forEach((b) => b.addEventListener('click', () => {
      inp.value = String(clamp(b.dataset.v, 1, 16, 7));
      update();
    }));
    update();
  })();

  /* ---------------------------------------- 5. choose the next test */
  runner('#w-tests', {
    intro: 'Choose the best next test for each patient, using the Stress Testing, Cardiac Imaging and Coronary Arteriography sections and Figure 284-3.',
    group: 'Choose a test',
    opts: [
      { k: 'ecg', label: 'Exercise ECG' },
      { k: 'img', label: 'Exercise stress with imaging' },
      { k: 'pharm', label: 'Pharmacologic stress with imaging' },
      { k: 'cta', label: 'Coronary CT angiography' },
      { k: 'angio', label: 'Coronary arteriography' }
    ],
    passMsg: 'Strong: you can match the test to the patient.',
    failMsg: 'Re-read the imaging tabs and the indications for arteriography, then restart.',
    items: [
      { t: 'A man with typical angina, a normal resting ECG and a good exercise capacity needs a test for diagnosis and risk.', c: 'ecg', why: 'Recording the 12-lead ECG before, during and after exercise, usually on a treadmill, is the most widely used test for both the diagnosis of IHD and the estimation of risk and prognosis.' },
      { t: 'A patient who can walk on a treadmill has left bundle branch block at rest.', c: 'img', why: 'When the resting ECG is abnormal (preexcitation syndrome, >1 mm of resting ST-segment depression, left bundle branch block, paced ventricular rhythm), information from an exercise test is enhanced by stress myocardial radionuclide perfusion imaging.' },
      { t: 'A patient needs a stress test but cannot exercise because of peripheral vascular disease.', c: 'pharm', why: 'An intravenous pharmacologic challenge (adenosine for a coronary “steal”, or dobutamine to increase MVO₂) is used in place of exercise, with an imaging option.' },
      { t: 'A 52-year-old with chest pain has an intermediate pretest likelihood of IHD.', c: 'cta', why: 'CCTA is an attractive option when the pretest likelihood of IHD is intermediate in a young patient (<65 years) with chest pain, or when less obstructive IHD is suspected.' },
      { t: 'A patient with chronic stable angina is severely symptomatic despite medical therapy and is being considered for PCI or CABG.', c: 'angio', why: 'This is the first listed indication for coronary arteriography.' },
      { t: 'A patient with known or possible angina has survived cardiac arrest.', c: 'angio', why: 'Survivors of cardiac arrest with known or possible angina pectoris are an indication for coronary arteriography.' },
      { t: 'A pilot has questionable symptoms and a positive noninvasive test.', c: 'angio', why: 'Patients whose careers involve the safety of others (pilots, firefighters, police) with questionable symptoms or suspicious or positive noninvasive tests and reasonable doubts about the coronary arteries are an example indication.' },
      { t: 'The goal is assessing the adequacy of ischemia-guided management in a patient who can exercise.', c: 'img', why: 'Stress imaging is the preferred diagnostic test when the goal is assessing the adequacy of ischemia-guided management.' }
    ]
  });

  /* ------------------------------------------ 6. which is worse */
  const hi = (a, b) => [{ k: 'a', label: a }, { k: 'b', label: b }];
  runner('#w-risk', {
    intro: 'In each pair pick the finding that carries the higher risk of coronary events, using the Prognosis section.',
    group: 'Choose the higher-risk finding',
    passMsg: 'Strong: you can rank the prognostic findings.',
    failMsg: 'Re-read the Prognosis section above, then restart.',
    items: [
      { t: 'Which lesion carries the greater risk?', opts: hi('Left main obstruction >50% of luminal diameter', 'Obstruction of the right coronary artery'), c: 'a', why: 'Obstructive lesions of the left main (>50% luminal diameter) or left anterior descending artery proximal to the origin of the first septal artery carry a greater risk than lesions of the right or left circumflex artery, because of the greater quantity of myocardium at risk.' },
      { t: 'Which lesion carries the greater risk?', opts: hi('Obstruction of the left circumflex artery', 'LAD obstruction proximal to the first septal artery'), c: 'b', why: 'The proximal LAD supplies a greater quantity of myocardium than the circumflex or right coronary artery.' },
      { t: 'Which exercise-test result carries the higher risk?', opts: hi('Completes stage III of the Bruce protocol with a normal stress perfusion scan', 'Unable to exercise for 6 min (stage II of Bruce)'), c: 'b', why: 'Inability to exercise for 6 min is a high-risk sign; patients who complete stage III with a normal scan or negative stress echocardiogram are at very low risk.' },
      { t: 'Which exercise-test result carries the higher risk?', opts: hi('A decline in systolic pressure >10 mmHg during exercise', 'Negative stress echocardiogram after completing stage III'), c: 'a', why: 'A decline in systolic pressure >10 mmHg during exercise is on the list of signs indicating high risk for coronary events.' },
      { t: 'Which patient has the worse outlook?', opts: hi('Chest discomfort, normal LV function and normal coronary arteries', 'Reduced (<0.40) ejection fraction with signs of heart failure'), c: 'b', why: 'Patients with chest discomfort but normal LV function and normal coronary arteries have an excellent prognosis; reduced ejection fraction and signs of heart failure mark increased risk.' },
      { t: 'Which stress-imaging result carries the higher risk?', opts: hi('Large or multiple perfusion defects, or increased lung uptake', 'Negative stress echocardiographic evaluation'), c: 'a', why: 'Large or multiple perfusion defects or increased lung uptake during stress radioisotope perfusion imaging indicate high risk.' },
      { t: 'Which angina pattern indicates increased risk of adverse coronary events?', opts: hi('Angina unresponsive or poorly responsive to medical therapy', 'Completing stage III with no ischemia'), c: 'a', why: 'Angina of recent onset, unstable angina, early postmyocardial infarction angina and angina unresponsive or poorly responsive to medical therapy all indicate increased risk.' }
    ]
  });
});
