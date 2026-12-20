/* Chapter 286, page 1: STEMI. Widgets: ACS classifier, infarct timeline, vital-sign sorter,
   Universal Definition classifier, first-hour drug gates, and the case decisions. */
Site.ready(() => {
  'use strict';
  const esc = (t) => Site.esc(String(t));
  const clampNum = (v, lo, hi, d) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
  };

  /* ------------------------------------------------ case decisions (all callouts) */
  document.querySelectorAll('.callout.case').forEach((box) => {
    const choices = box.querySelector('.w-choices[data-case]');
    const fb = box.querySelector('.w-feedback');
    if (!choices || !fb) return;
    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-fb]');
      if (!b) return;
      choices.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const ok = b.dataset.ok === '1';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + b.dataset.fb;
    });
  });

  /* ------------------------------------------------ stepper (used by the sorter and the classifier) */
  function stepper(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    let i = 0, score = 0, answered = false;
    function draw() {
      if (i >= cfg.items.length) {
        root.innerHTML =
          '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + cfg.items.length + '</span> correct' +
          '<p class="w-note">' + esc(cfg.done) + '</p></div>' +
          '<button type="button" class="btn primary" data-act="again">Try again</button>';
        root.querySelector('[data-act="again"]').addEventListener('click', () => { i = 0; score = 0; answered = false; draw(); });
        return;
      }
      const it = cfg.items[i];
      answered = false;
      root.innerHTML =
        '<p class="w-note">' + esc(cfg.intro) + ' Item ' + (i + 1) + ' of ' + cfg.items.length + ' · score ' + score + '</p>' +
        '<p><b>' + esc(it.q) + '</b></p>' +
        '<div class="w-choices" role="group" aria-label="' + esc(cfg.label) + '">' +
        cfg.choices.map((c) => '<button type="button" data-k="' + esc(c.k) + '" aria-pressed="false">' + esc(c.t) + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p><button type="button" class="btn" data-act="next" hidden>' + (i + 1 === cfg.items.length ? 'See score' : 'Next item') + '</button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-act="next"]');
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-k]');
        if (!b || answered) return;
        answered = true;
        const ok = b.dataset.k === it.ans;
        if (ok) score += 1;
        box.querySelectorAll('button').forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.disabled = true;
        });
        const right = cfg.choices.find((c) => c.k === it.ans);
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ The answer is ' + (right ? right.t : '') + '. ') + it.why;
        next.hidden = false;
        next.focus();
      });
      next.addEventListener('click', () => { i += 1; draw(); });
    }
    draw();
  }

  stepper('w-sort', {
    intro: 'Which pattern does this early finding suggest?',
    label: 'Choose the pattern',
    done: 'Anterior infarction may show sympathetic hyperactivity; inferior infarction may show parasympathetic hyperactivity; many patients are normal in the first hour.',
    choices: [
      { k: 'ant', t: 'Anterior infarction (sympathetic)' },
      { k: 'inf', t: 'Inferior infarction (parasympathetic)' },
      { k: 'any', t: 'Either; often normal' }
    ],
    items: [
      { q: 'Tachycardia', ans: 'ant', why: 'Patients with anterior infarction may have manifestations of sympathetic nervous system hyperactivity (tachycardia and/or hypertension).' },
      { q: 'Bradycardia', ans: 'inf', why: 'Those with inferior infarction may show evidence of parasympathetic hyperactivity (bradycardia and/or hypotension).' },
      { q: 'Hypertension', ans: 'ant', why: 'Hypertension and/or tachycardia reflect sympathetic hyperactivity, seen with anterior infarction.' },
      { q: 'Hypotension', ans: 'inf', why: 'Hypotension and/or bradycardia reflect parasympathetic hyperactivity, which inferior infarction may show.' },
      { q: 'A normal pulse rate and blood pressure within the first hour', ans: 'any', why: 'Many patients have a normal pulse rate and blood pressure within the first hour of STEMI, so normal vital signs do not exclude it.' },
      { q: 'Evidence of sympathetic nervous system hyperactivity', ans: 'ant', why: 'Sympathetic hyperactivity (tachycardia and/or hypertension) is described with anterior infarction.' }
    ]
  });

  stepper('w-udmi', {
    intro: 'Use Table 286-1 to name the event.',
    label: 'Choose the diagnosis',
    done: 'Reread the rows of Table 286-1 for any you missed: injury needs only a troponin rise and/or fall; MI needs clinical evidence of ischemia as well; the type records the mechanism or setting.',
    choices: [
      { k: 'inj', t: 'Acute myocardial injury (not MI)' },
      { k: 't1', t: 'Type 1 MI' },
      { k: 't2', t: 'Type 2 MI' },
      { k: 't3', t: 'Type 3 MI' },
      { k: 't4a', t: 'Type 4a MI (PCI)' },
      { k: 't4bc', t: 'Type 4b or 4c MI' },
      { k: 't5', t: 'Type 5 MI (CABG)' },
      { k: 'prior', t: 'Prior or silent MI' }
    ],
    items: [
      { q: 'Troponin is above the 99th percentile URL and rises and falls, but there are no ischemic symptoms, no new ischemic ECG changes, no Q waves, no new imaging abnormality and no thrombus.', ans: 'inj', why: 'Elevated cTn with a rise and/or fall is acute myocardial injury. Acute MI also needs clinical evidence of acute ischemia, meaning at least one of the listed criteria.' },
      { q: 'Troponin rises and falls with ischemic symptoms; at autopsy there is acute atherothrombosis in the artery supplying the infarcted myocardium.', ans: 't1', why: 'Postmortem demonstration of acute atherothrombosis in the artery supplying the infarcted myocardium meets criteria for type 1 MI.' },
      { q: 'Rise and fall of troponin above the 99th percentile URL with ischemic symptoms, caused by an imbalance between myocardial oxygen supply and demand unrelated to acute atherothrombosis.', ans: 't2', why: 'Evidence of an imbalance between myocardial oxygen supply and demand unrelated to acute atherothrombosis meets criteria for type 2 MI.' },
      { q: 'A patient with symptoms suggestive of ischemia and presumed new ischemic ECG changes dies before troponin values became available or abnormal.', ans: 't3', why: 'Cardiac death in this setting meets criteria for type 3 MI.' },
      { q: 'With a normal baseline, troponin 24 h after PCI is 6 times the 99th percentile URL and there are new ischemic ECG changes.', ans: 't4a', why: 'PCI-related MI is type 4a. Within 48 h it needs cTn above 5 times the 99th percentile URL plus one further criterion, such as new ischemic ECG changes (a criterion for type 4a only).' },
      { q: 'With a normal baseline, troponin 24 h after CABG is 12 times the 99th percentile URL and new pathologic Q waves develop.', ans: 't5', why: 'CABG-related MI is type 5. Within 48 h it needs cTn above 10 times the 99th percentile URL plus one further criterion, such as new pathologic Q waves.' },
      { q: 'An MI caused by stent thrombosis.', ans: 't4bc', why: 'Type 4b MI is stent thrombosis and type 4c MI is restenosis; both meet type 1 MI criteria.' },
      { q: 'Abnormal Q waves, with no symptoms, in the absence of nonischemic causes.', ans: 'prior', why: 'Abnormal Q waves with or without symptoms in the absence of nonischemic causes meet the diagnosis of prior or silent/unrecognized MI.' },
      { q: 'With a normal baseline, troponin 24 h after PCI is 3 times the 99th percentile URL, rising and falling, with no new ECG, imaging or angiographic findings.', ans: 'inj', why: 'It is below the more than 5 times threshold for type 4a and no further criterion is met, so it stays acute myocardial injury (a rise and/or fall of cTn with a value above the 99th percentile URL).' }
    ]
  });

  /* ------------------------------------------------ ACS classifier (Fig. 286-1) */
  (function acs() {
    const root = document.querySelector('#w-acs .w-body');
    if (!root) return;
    const st = { cause: '', ecg: '', bio: '' };
    const groups = [
      { key: 'cause', label: '1. Cause of the ischemic discomfort', opts: [['athero', 'Plaque rupture with thrombus (atherothrombotic)'], ['demand', 'Supply-demand imbalance (nonthrombotic)']] },
      { key: 'ecg', label: '2. Presenting ECG', opts: [['st', 'ST elevation'], ['nost', 'No ST elevation']] },
      { key: 'bio', label: '3. Biomarker of myocardial injury (troponin)', opts: [['neg', 'Negative (−)'], ['pos', 'Positive (+)']] }
    ];
    root.innerHTML =
      groups.map((g) =>
        '<p class="w-note"><b>' + esc(g.label) + '</b></p><div class="w-choices" role="group" aria-label="' + esc(g.label) + '" data-g="' + g.key + '">' +
        g.opts.map((o) => '<button type="button" data-v="' + o[0] + '" aria-pressed="false">' + esc(o[1]) + '</button>').join('') + '</div>'
      ).join('') +
      '<div class="w-out" aria-live="polite" id="acs-out"><span class="w-note">Make your choices above.</span></div>';
    const out = root.querySelector('#acs-out');
    function result() {
      if (!st.cause) return 'Choose the cause first.';
      if (st.cause === 'demand') {
        if (!st.bio) return 'In the figure, a nonthrombotic supply-demand imbalance presents without ST elevation. Now choose the biomarker.';
        return st.bio === 'pos'
          ? '<b>Non-ST elevation MI (type 2)</b><br>Supply-demand imbalance alone with a positive biomarker.'
          : '<b>Unstable angina (demand related)</b><br>Supply-demand imbalance with a negative biomarker.';
      }
      if (!st.ecg) return 'Atherothrombotic discomfort: choose the ECG.';
      if (st.ecg === 'st') {
        return '<b>ST elevation MI (type 1)</b><br>Act on the ECG: a completely occlusive thrombus makes the patient a reperfusion candidate. Most ultimately develop a Q wave (Q-wave MI); a minority do not (non-Q-wave MI).';
      }
      if (!st.bio) return 'No ST elevation: the biomarker decides. Choose it.';
      return st.bio === 'pos'
        ? '<b>Non-ST elevation MI (type 1)</b><br>A subtotally occlusive thrombus with a positive biomarker. A minority may develop a Q-wave MI.'
        : '<b>Unstable angina (thrombotic mediated)</b><br>Atherothrombotic discomfort without ST elevation and with a negative biomarker.';
    }
    function paint() {
      root.querySelectorAll('.w-choices').forEach((box) => {
        const k = box.dataset.g;
        box.querySelectorAll('button').forEach((b) => {
          let dis = false;
          if (k === 'ecg' && st.cause === 'demand' && b.dataset.v === 'st') dis = true;
          if (k === 'bio' && st.cause === 'athero' && st.ecg === 'st') dis = true;
          b.disabled = dis;
          b.setAttribute('aria-pressed', st[k] === b.dataset.v && !dis ? 'true' : 'false');
        });
      });
      out.innerHTML = result();
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b || b.disabled) return;
      const k = b.parentElement.dataset.g;
      st[k] = st[k] === b.dataset.v ? '' : b.dataset.v;
      if (st.cause === 'demand' && st.ecg === 'st') st.ecg = '';
      paint();
    });
    paint();
  })();

  /* ------------------------------------------------ infarct timeline */
  (function stage() {
    const root = document.querySelector('#w-stage .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-row"><label for="st-day">Days since onset of STEMI</label><output for="st-day" id="st-day-out">1 day</output>' +
      '<input id="st-day" type="range" min="0" max="40" step="1" value="1"></div>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" id="st-name">Acute</span><div id="st-rows"></div></div>' +
      '<p class="w-note">Stages: acute (first few hours–7 days), healing (7–28 days), healed (≥29 days). Time windows are those printed in the chapter.</p>';
    const inp = root.querySelector('#st-day');
    const outEl = root.querySelector('#st-day-out');
    const name = root.querySelector('#st-name');
    const rows = root.querySelector('#st-rows');
    if (!inp || !outEl || !name || !rows) return;
    function update() {
      const d = Math.round(clampNum(inp.value, 0, 40, 1));
      outEl.textContent = d + (d === 1 ? ' day' : ' days');
      let stg = 'Acute';
      if (d >= 29) stg = 'Healed';
      else if (d > 7) stg = 'Healing';
      else if (d === 7) stg = 'Acute / healing boundary';
      name.textContent = stg;
      const r = [];
      r.push(['Leukocytosis (appears within a few hours, persists 3–7 days; often 12,000–15,000/μL)', d <= 7 ? 'Expected in this window' : 'Beyond the usual 3–7 days']);
      r.push(['Temperature up to 38°C (first week)', d <= 7 ? 'May be present' : 'Beyond the first week']);
      r.push(['Erythrocyte sedimentation rate (peaks in the first week, sometimes elevated 1 or 2 weeks)', d <= 7 ? 'Rising or peaking' : (d <= 14 ? 'May still be elevated' : 'Beyond 1 or 2 weeks')]);
      r.push(['Cardiac troponin I or T (typically elevated at least 7–10 days)', d <= 7 ? 'Typically elevated' : (d <= 10 ? 'Typically still elevated' : 'Beyond the 7–10 days printed')]);
      r.push(['Infarct-zone cells', d <= 3 ? 'Early clearance: polymorphonuclear leukocytes, then proinflammatory monocytes' : (d <= 28 ? 'Clearance giving way to repair: reparative monocytes, angiogenesis, extracellular matrix, collagen' : 'Scar formed; healed')]);
      rows.innerHTML = '<ul>' + r.map((x) => '<li><b>' + esc(x[0]) + ':</b> ' + esc(x[1]) + '</li>').join('') + '</ul>';
    }
    inp.addEventListener('input', update);
    update();
  })();

  /* ------------------------------------------------ first-hour drug gates */
  (function drugs() {
    const root = document.querySelector('#w-drugs .w-body');
    if (!root) return;
    const sliders = [
      { id: 'dg-sbp', label: 'Systolic pressure (mmHg)', min: 50, max: 220, step: 2, val: 124, unit: ' mmHg' },
      { id: 'dg-hr', label: 'Heart rate (beats/min)', min: 30, max: 140, step: 1, val: 78, unit: ' /min' },
      { id: 'dg-pr', label: 'PR interval (s)', min: 0.10, max: 0.40, step: 0.02, val: 0.16, unit: ' s' },
      { id: 'dg-o2', label: 'Arterial O₂ saturation (%)', min: 70, max: 100, step: 1, val: 97, unit: ' %' }
    ];
    const checks = [
      { id: 'dg-rv', t: 'Suspected RV infarction (inferior infarction on ECG, elevated jugular venous pressure, clear lungs, hypotension)' },
      { id: 'dg-pde', t: 'Phosphodiesterase-5 inhibitor for erectile dysfunction within the preceding 24 h' },
      { id: 'dg-hf', t: 'Signs of acute heart failure' },
      { id: 'dg-lo', t: 'Evidence of a low-output state' },
      { id: 'dg-cs', t: 'Increased risk for cardiogenic shock' },
      { id: 'dg-blk', t: 'Second- or third-degree heart block' },
      { id: 'dg-as', t: 'Active asthma or reactive airway disease' }
    ];
    root.innerHTML =
      '<div class="w-grid"><div>' +
      sliders.map((s) =>
        '<div class="w-row"><label for="' + s.id + '">' + esc(s.label) + '</label><output for="' + s.id + '" id="' + s.id + '-o">' + s.val + s.unit + '</output>' +
        '<input id="' + s.id + '" type="range" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + s.val + '"></div>'
      ).join('') +
      checks.map((c) => '<label class="w-check"><input type="checkbox" id="' + c.id + '"><span>' + esc(c.t) + '</span></label>').join('') +
      '</div><div class="w-out" aria-live="polite" id="dg-out"></div></div>' +
      '<p class="w-note">Rules are those in the chapter. For the oral beta blocker the page treats a heart rate of 60/min or less as bradycardia.</p>';
    const out = root.querySelector('#dg-out');
    const g = (id) => root.querySelector('#' + id);
    if (!out) return;
    function item(tone, head, body) {
      const mark = tone === 'ok' ? '✓ ' : (tone === 'no' ? '✕ ' : '! ');
      return '<li class="w-feedback ' + (tone === 'ok' ? 'ok' : 'no') + '"><b>' + mark + esc(head) + '</b> ' + esc(body) + '</li>';
    }
    function update() {
      sliders.forEach((s) => {
        const el = g(s.id), o = g(s.id + '-o');
        if (el && o) {
          const v = clampNum(el.value, s.min, s.max, s.val);
          o.textContent = (s.id === 'dg-pr' ? v.toFixed(2) : String(v)) + s.unit;
        }
      });
      const sbp = clampNum(g('dg-sbp') && g('dg-sbp').value, 50, 220, 124);
      const hr = clampNum(g('dg-hr') && g('dg-hr').value, 30, 140, 78);
      const pr = clampNum(g('dg-pr') && g('dg-pr').value, 0.1, 0.4, 0.16);
      const o2 = clampNum(g('dg-o2') && g('dg-o2').value, 70, 100, 97);
      const on = (id) => !!(g(id) && g(id).checked);
      const li = [];
      li.push(item('ok', 'Aspirin:', 'essential in suspected STEMI. Chewed 160–325-mg tablet, then 75–162 mg daily orally.'));
      li.push(o2 < 90
        ? item('ok', 'Oxygen:', 'hypoxemia is present (saturation <90%), so give O₂ to correct it, then reassess the need.')
        : item('no', 'Oxygen:', 'saturation is not <90%, so supplemental O₂ is not recommended.'));
      const nr = [];
      if (sbp < 90) nr.push('systolic pressure <90 mmHg');
      if (on('dg-rv')) nr.push('suspected RV infarction');
      if (on('dg-pde')) nr.push('phosphodiesterase-5 inhibitor within 24 h');
      li.push(nr.length
        ? item('no', 'Nitrates:', 'avoid (' + nr.join('; ') + ').')
        : item('ok', 'Nitroglycerin:', 'can be given sublingually: up to three 0.4-mg doses about 5 min apart for persistent symptoms; consider IV if discomfort returns.'));
      li.push(item('ok', 'Morphine:', 'reasonable for pain: 2–4 mg IV every 5 min. Watch for venous pooling with a fall in output and pressure (legs up, saline) and, especially in inferior infarction, bradycardia or heart block (atropine 0.5 mg IV).'));
      const iv = [];
      if (!(hr > 60)) iv.push('heart rate not >60/min');
      if (!(sbp > 100)) iv.push('systolic pressure not >100 mmHg');
      if (!(pr < 0.24)) iv.push('PR interval not <0.24 s');
      if (on('dg-hf')) iv.push('signs of acute heart failure');
      li.push(iv.length
        ? item('no', 'IV metoprolol 5 mg:', 'not eligible (' + iv.join('; ') + ').')
        : item('ok', 'IV metoprolol 5 mg:', 'eligible: 5 mg every 2–5 min for a total of three doses.'));
      const oral = [];
      if (on('dg-hf')) oral.push('signs of acute heart failure');
      if (on('dg-lo')) oral.push('low-output state');
      if (on('dg-cs')) oral.push('increased risk for cardiogenic shock');
      if (hr <= 60) oral.push('bradycardia');
      if (pr > 0.24) oral.push('PR interval >0.24 s');
      if (on('dg-blk')) oral.push('second- or third-degree heart block');
      if (on('dg-as')) oral.push('active asthma or reactive airway disease');
      li.push(oral.length
        ? item('no', 'Oral beta blocker in the first 24 h:', 'not now (' + oral.join('; ') + ').')
        : item('ok', 'Oral beta blocker in the first 24 h:', 'start it; in eligible patients, 15 min after the last IV dose give 50 mg every 6 h for 48 h, then 100 mg every 12 h.'));
      li.push(item('no', 'Calcium antagonists:', 'of little value acutely; short-acting dihydropyridines may be associated with increased mortality risk.'));
      out.innerHTML = '<ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px">' + li.join('') + '</ul>';
    }
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    update();
  })();
});
