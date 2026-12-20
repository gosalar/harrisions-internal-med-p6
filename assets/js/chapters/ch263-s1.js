/* Widgets for ch263-s1 (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  /* Generic "one question at a time" engine: items = [{q, options[], answer, why}] */
  function runQuestions(root, items, cfg) {
    if (!root || !items.length) return;
    let cur = 0;
    let score = 0;
    let answered = false;
    const esc = (t) => Site.esc(String(t));

    function paintQuestion() {
      const it = items[cur];
      answered = false;
      root.innerHTML =
        '<p class="w-note" aria-live="polite"><b>' + esc(cfg.noun) + ' ' + (cur + 1) + ' of ' + items.length + '</b> · score ' + score + '</p>' +
        '<div class="meter" aria-hidden="true" style="margin:6px 0 12px"><i style="width:' + Math.max(0, Math.min(100, (cur / items.length) * 100)) + '%"></i></div>' +
        '<p><b>' + esc(it.q) + '</b></p>' +
        '<div class="w-choices" role="group" aria-label="' + esc(cfg.groupLabel) + '"></div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p><button type="button" class="btn primary" data-next hidden></button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-next]');
      if (!box || !fb || !next) return;
      it.options.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = o;
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = i === it.answer;
          if (ok) score++;
          Array.from(box.querySelectorAll('button')).forEach((x, k) => {
            x.setAttribute('aria-pressed', k === i ? 'true' : 'false');
            x.disabled = true;
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. Best answer: ' + it.options[it.answer] + '. ') + it.why;
          next.hidden = false;
          next.textContent = cur + 1 < items.length ? 'Next ' + cfg.noun.toLowerCase() : 'See result';
          next.focus();
        });
        box.appendChild(b);
      });
      next.addEventListener('click', () => {
        cur++;
        if (cur < items.length) paintQuestion(); else paintDone();
      });
    }

    function paintDone() {
      root.innerHTML =
        '<div class="w-feedback ' + (score >= items.length - 1 ? 'ok' : 'no') + '" aria-live="polite">' +
        '<b>' + score + ' of ' + items.length + ' correct.</b> ' + esc(cfg.doneNote) + '</div>' +
        '<p><button type="button" class="btn primary" data-again>Try again</button></p>';
      const again = root.querySelector('[data-again]');
      if (again) again.addEventListener('click', () => { cur = 0; score = 0; paintQuestion(); });
    }
    paintQuestion();
  }

  /* ---------------------------------------------------------- ICD shock triage */
  function initTriage() {
    const root = document.querySelector('#w-icd-triage .w-body');
    if (!root) return;
    const items = [
      { q: 'A man with an ICD felt one shock. He now feels well, with no other symptoms to suggest arrhythmia or ischemia. What is acceptable?',
        options: ['Wait until the next working day, or send interrogation data by remote monitoring', 'Activate the emergency medical system at once', 'No evaluation: shocks are expected'],
        answer: 0,
        why: 'After a shock, in the absence of other symptoms to suggest arrhythmia or ischemia, patients have the option of waiting until the next working day or using remote monitoring. An expected event can still be a sign of impending instability, so it is evaluated.' },
      { q: 'A woman receives several ICD shocks over a short period. What should she do?',
        options: ['Transmit data tomorrow', 'Activate the emergency medical system and not drive herself', 'Drive to the hospital herself, because it is faster'],
        answer: 1,
        why: 'Multiple ICD shocks constitute a medical emergency and warrant immediate medical attention by activating the emergency medical system. Patients should never drive to the hospital themselves after receiving a shock.' },
      { q: 'A patient reports a shock. What must interrogation of the ICD confirm?',
        options: ['That the therapy was for a ventricular arrhythmia and not for lead malfunction or an atrial arrhythmia', 'That the ICD has been implanted for primary prevention', 'That the patient has reached the VF detection zone programmed above 220 beats/min'],
        answer: 0,
        why: 'Interrogation is crucial to confirm that the therapy was indeed delivered for a ventricular arrhythmia and not for lead malfunction or an atrial arrhythmia.' },
      { q: 'Interrogation shows an appropriate shock for VT in a patient with depressed ventricular function. What next?',
        options: ['Reassure; no further evaluation', 'Reevaluate for decline in cardiac function, emergence of ischemia or intercurrent illness, and consider drug therapy or ablation', 'Switch off all ICD therapies'],
        answer: 1,
        why: 'Spontaneous arrhythmias, particularly those converted with a shock, are associated with a subsequent increased risk of death and hospitalization in patients with depressed ventricular function, so reevaluation is warranted, and consideration is given to antiarrhythmic drug therapy or catheter ablation.' },
      { q: 'A patient has had a rare episode of VT, terminated by antitachycardia pacing, with no other evidence of instability. What does the book say?',
        options: ['Emergent ECMO', 'Urgent ablation in every case', 'He may not need any additional therapy'],
        answer: 2,
        why: 'Patients who have a rare episode of VT that is appropriately terminated and who have no other evidence of instability may not need any additional therapy, particularly if the VT is terminated by antitachycardia pacing rather than a shock.' }
    ];
    runQuestions(root, items, { noun: 'Case', groupLabel: 'Choose the action', doneNote: 'Single shock, well: interrogate and evaluate (it may wait). Multiple shocks: emergency medical system.' });
  }

  /* ------------------------------------------------------------ therapy sorter */
  function initSorter() {
    const root = document.querySelector('#w-storm-sorter .w-body');
    if (!root) return;
    const cols = ['Stabilize rhythm', 'Relieve triggers', 'Reduce sympathetic drive'];
    const R = 'Rapid (top row)';
    const D = 'Delayed (lower rows)';
    const pool = [
      ['Defibrillation', 0, R], ['Amiodarone', 0, R], ['Lidocaine', 0, R],
      ['Quinidine', 0, D], ['Ranolazine', 0, D], ['Procainamide', 0, D], ['Catheter ablation', 0, D],
      ['Electrolyte management', 1, R], ['Volume removal', 1, R], ['Coronary revascularization', 1, R],
      ['Overdrive pacing', 1, D], ['Mechanical support (ECMO/IABP)', 1, D], ['Consideration of biopsy/anti-inflammatory therapies', 1, D],
      ['Beta blockers', 2, R], ['Sedation and intubation', 2, R], ['Anxiolytics', 2, R],
      ['Stellate ganglion block (SGB)', 2, D], ['Cardiac surgical sympathetic denervation', 2, D]
    ];
    const N = 10;
    let order = [];
    let cur = 0;
    let score = 0;
    let done = false;

    function shuffle() {
      order = pool.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = order[i]; order[i] = order[j]; order[j] = t;
      }
      order = order.slice(0, N);
      cur = 0; score = 0; done = false;
    }

    function paint() {
      if (cur >= order.length) {
        root.innerHTML =
          '<div class="w-feedback ' + (score >= order.length - 1 ? 'ok' : 'no') + '" aria-live="polite"><b>' + score + ' of ' + order.length + ' placed correctly.</b> ' +
          'Rapid: defibrillation, amiodarone, lidocaine, electrolytes, volume removal, revascularization, beta blockers, sedation, anxiolytics. Delayed: the rest.</div>' +
          '<p><button type="button" class="btn primary" data-again>New round</button></p>';
        const a = root.querySelector('[data-again]');
        if (a) a.addEventListener('click', () => { shuffle(); paint(); });
        return;
      }
      const it = pool[order[cur]];
      done = false;
      root.innerHTML =
        '<p class="w-note" aria-live="polite"><b>Item ' + (cur + 1) + ' of ' + order.length + '</b> · score ' + score + '</p>' +
        '<div class="meter" aria-hidden="true" style="margin:6px 0 12px"><i style="width:' + Math.max(0, Math.min(100, (cur / order.length) * 100)) + '%"></i></div>' +
        '<p>Which goal does <b>' + Site.esc(it[0]) + '</b> serve?</p>' +
        '<div class="w-choices" role="group" aria-label="Choose the goal"></div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p><button type="button" class="btn primary" data-next hidden>Next item</button></p>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-next]');
      if (!box || !fb || !next) return;
      cols.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = c;
        b.addEventListener('click', () => {
          if (done) return;
          done = true;
          const ok = i === it[1];
          if (ok) score++;
          Array.from(box.querySelectorAll('button')).forEach((x, k) => { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); x.disabled = true; });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + it[0] + ' belongs under “' + cols[it[1]] + '”, speed of deployment: ' + it[2] + '.';
          next.hidden = false;
          next.textContent = cur + 1 < order.length ? 'Next item' : 'See result';
          next.focus();
        });
        box.appendChild(b);
      });
      next.addEventListener('click', () => { cur++; paint(); });
    }
    shuffle();
    paint();
  }

  /* ------------------------------------------------------------ substrate chooser */
  function initSubstrate() {
    const root = document.querySelector('#w-substrate .w-body');
    if (!root) return;
    const branches = [
      { n: 'MMVT', t: ['Beta blockade', 'Amiodarone', 'Lidocaine', 'Sedation', 'ECMO', 'SGB', 'Catheter ablation'] },
      { n: 'Long QT', t: ['Electrolyte repletion', 'Magnesium', 'Pacing', 'Isoproterenol', 'Lidocaine', 'SGB'] },
      { n: 'Normal QT/ischemic', t: ['Beta blockade', 'Amiodarone', 'Lidocaine', 'IABP', 'Revascularization'] },
      { n: 'PVC-initiated', t: ['Beta blockade', 'Amiodarone', 'Lidocaine', 'SGB', 'Sedation', 'Catheter ablation'] },
      { n: 'Brugada', t: ['Quinidine', 'Non-DHP CCB', 'Isoproterenol', 'Catheter ablation'] },
      { n: 'Inflammatory', t: ['Steroid pulse', 'Amiodarone', 'SGB'] }
    ];
    const names = branches.map((b) => b.n);
    const cases = [
      { q: 'Electrical storm with polymorphic VT/VF during an acute coronary syndrome.', a: 2,
        why: 'Ischemia should be considered especially if polymorphic VT or VF is the primary arrhythmia; emergent revascularization and relief of anginal symptoms are attempted.' },
      { q: 'QT prolongation, and torsades des pointes is possible.', a: 1,
        why: 'Intravenous magnesium for its immediate effect on repolarization, aggressive electrolyte repletion (especially potassium), and heart-rate support by pacing or isoproterenol.' },
      { q: 'QT interval not prolonged; resting ECG shows Rsr′ with ST elevation in V1 or V2, and recurrent polymorphic VT/VF.', a: 4,
        why: 'Quinidine and/or isoproterenol may abolish the episodes; non-dihydropyridine calcium channel blockers and isoproterenol have also been used.' },
      { q: 'No myocardial infarction or ischemia; PVCs from fascicular tissue or papillary muscles trigger polymorphic VT/VF storm.', a: 3,
        why: 'This idiopathic form is treated like the post-infarction storm; catheter ablation is indicated when antiarrhythmic medication is ineffective.' },
      { q: 'No known previous cardiac disease, and frequent ventricular arrhythmias with VT/VF storm; giant cell myocarditis or sarcoidosis is possible.', a: 5,
        why: 'Consider an endomyocardial biopsy to identify new-onset inflammatory cardiomyopathy that may need urgent anti-inflammatory therapy.' },
      { q: 'Storm of recurrent monomorphic VT.', a: 0,
        why: 'Catheter ablation is an important option for patients with monomorphic VT, with beta blockade, amiodarone, lidocaine and sedation as supports.' }
    ];
    const items = cases.map((c) => ({
      q: c.q,
      options: names,
      answer: c.a,
      why: c.why + ' Fig. 263-4 lists: ' + branches[c.a].t.join(', ') + '.'
    }));

    root.innerHTML =
      '<div id="sub-q"></div>' +
      '<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">' +
      '<p class="w-note"><b>Look up a branch of Fig. 263-4</b></p>' +
      '<div class="w-choices" id="sub-look" role="group" aria-label="Look up a branch"></div>' +
      '<div class="w-out" id="sub-out" aria-live="polite" hidden></div>';
    const q = root.querySelector('#sub-q');
    const look = root.querySelector('#sub-look');
    const out = root.querySelector('#sub-out');
    if (!q || !look || !out) return;
    runQuestions(q, items, { noun: 'Case', groupLabel: 'Choose the branch', doneNote: 'Match the findings first: ischemia, QT, Rsr′ in V1–V2, PVC triggers, no prior heart disease, or monomorphic VT.' });
    branches.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = b.n;
      btn.addEventListener('click', () => {
        Array.from(look.querySelectorAll('button')).forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
        out.hidden = false;
        out.innerHTML = '<b>' + Site.esc(b.n) + '</b>: ' + b.t.map((x) => Site.esc(x)).join(', ') + '.';
      });
      look.appendChild(btn);
    });
  }

  Site.ready(() => {
    initTriage();
    initSorter();
    initSubstrate();
  });
})();
