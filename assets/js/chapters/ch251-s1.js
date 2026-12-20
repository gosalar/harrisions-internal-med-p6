/* Widgets for ch251-s1: action potential explorer, SA block sorter, heart-rate calculator,
   reversible-cause sorter, pacing-mode builder, "choose the next step" walkthrough. */
Site.ready(() => {
  'use strict';

  const esc = (v) => Site.esc(String(v));

  /* ------------------------------------------------ generic one-click sorter */
  function makeSorter(mountId, uid, items, cats, intro) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    let done = 0, right = 0;
    root.innerHTML =
      '<p class="w-note">' + esc(intro) + '</p>' +
      '<div id="' + uid + '-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="' + uid + '-meter" style="width:0%"></i></div>' +
      '<p class="w-note" id="' + uid + '-score" aria-live="polite"></p>' +
      '<button class="btn" type="button" id="' + uid + '-reset">Start again</button>';
    const list = root.querySelector('#' + uid + '-list');
    const meter = root.querySelector('#' + uid + '-meter');
    const score = root.querySelector('#' + uid + '-score');
    const reset = root.querySelector('#' + uid + '-reset');
    if (!list || !meter || !score || !reset) return;
    const catName = (k) => (cats.find((c) => c.k === k) || { n: k }).n;

    function paint() {
      meter.style.width = Math.max(0, Math.min(100, (done / items.length) * 100)) + '%';
      score.textContent = done === items.length
        ? 'Finished: ' + right + ' of ' + items.length + ' correct.'
        : done + ' of ' + items.length + ' answered.';
    }
    function build() {
      done = 0; right = 0;
      list.innerHTML = items.map((it, i) =>
        '<div class="w-item-row">' +
          '<p>' + esc(it.t) + '</p>' +
          '<div class="w-choices" role="group" aria-label="Item ' + (i + 1) + '">' +
            cats.map((c) => '<button type="button" data-i="' + i + '" data-v="' + c.k + '" aria-pressed="false">' + esc(c.n) + '</button>').join('') +
          '</div>' +
          '<div class="w-feedback" id="' + uid + '-fb-' + i + '" aria-live="polite" hidden></div>' +
        '</div>').join('');
      paint();
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const i = Number(b.dataset.i);
      const it = items[i];
      const fb = root.querySelector('#' + uid + '-fb-' + i);
      if (!it || !fb || fb.dataset.done) return;
      fb.dataset.done = '1';
      const ok = b.dataset.v === it.a;
      done += 1; if (ok) right += 1;
      Array.from(b.parentNode.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this is ' + catName(it.a) + '. ') + it.why;
      paint();
    });
    reset.addEventListener('click', build);
    build();
  }

  /* ------------------------------------------- action potential explorer */
  function initAP() {
    const root = document.querySelector('#w-ap .w-body');
    if (!root) return;
    const info = {
      p4: { n: 'Phase 4', t: 'Slow diastolic depolarization. SA nodal cells have no true resting potential: they depolarize automatically and repetitively after the end of an action potential, and the resting membrane potential is less negative than in atrial or ventricular myocytes. It results from the funny current (i_f, a slow inward depolarizing sodium current) together with inward calcium current through T-type and L-type channels. SA nodal cells show the most rapid phase 4 depolarization, so they are the dominant pacemakers.' },
      thr: { n: 'Threshold', t: 'When the membrane voltage reaches threshold, an action potential is generated. Pacemaker cells depolarize spontaneously in a continuous manner, setting the natural rate of depolarization. Removing parasympathetic tone, or increasing sympathetic innervation, increases the rate of depolarization.' },
      p0: { n: 'Phase 0', t: 'The depolarization (upstroke) phase. It is slow compared with atrial or ventricular myocytes, slower and lower in amplitude, because it is mediated by slow calcium currents rather than sodium current: fast sodium channels are absent in SA node cells.' },
      p3: { n: 'Phase 3', t: 'Repolarization, which results from the outward-directed hyperpolarizing potassium currents (i_K). The cycle then returns to phase 4.' }
    };
    root.innerHTML =
      '<svg class="ap-svg" viewBox="0 0 420 200" role="img" aria-label="Schematic sinoatrial pacemaker action potential with phases 4, 0 and 3 and a dashed threshold line">' +
        '<line class="thr" x1="10" y1="112" x2="410" y2="112"></line>' +
        '<path class="seg" data-k="p4" d="M16 156 C60 156 110 140 150 112"></path>' +
        '<path class="seg" data-k="p0" d="M150 112 L190 28"></path>' +
        '<path class="seg" data-k="p3" d="M190 28 C230 34 255 120 285 156"></path>' +
        '<path class="seg" data-k="p4" d="M285 156 C330 156 372 142 410 116"></path>' +
        '<text class="lab" data-k="p4" x="40" y="186">Phase 4</text>' +
        '<text class="lab" data-k="p0" x="196" y="72">Phase 0</text>' +
        '<text class="lab" data-k="p3" x="290" y="76">Phase 3</text>' +
        '<text class="lab" data-k="thr" x="12" y="102">Threshold</text>' +
      '</svg>' +
      '<div class="w-choices" role="group" aria-label="Choose a phase">' +
        Object.keys(info).map((k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + esc(info[k].n) + '</button>').join('') +
      '</div>' +
      '<div class="w-out ap-text" aria-live="polite"><b id="ap-name">Choose a phase</b><p id="ap-body" style="margin:6px 0 0">Tap a button to highlight that part of the trace and read what drives it.</p></div>';
    const name = root.querySelector('#ap-name');
    const body = root.querySelector('#ap-body');
    if (!name || !body) return;
    root.querySelector('.w-choices').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      const k = b.dataset.k;
      const d = info[k];
      if (!d) return;
      Array.from(root.querySelectorAll('.w-choices button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      Array.from(root.querySelectorAll('svg [data-k]')).forEach((x) => x.classList.toggle('on', x.dataset.k === k));
      name.textContent = d.n;
      body.textContent = d.t.replace(/i_f/g, 'if').replace(/i_K/g, 'iK');
    });
  }

  /* ----------------------------------------------------- heart-rate calculator */
  function initHR() {
    const root = document.querySelector('#w-hr .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="hr-age">Age (years)</label><output for="hr-age" id="hr-age-out">60</output>' +
          '<input id="hr-age" type="range" min="20" max="90" step="1" value="60"></div>' +
        '<div class="w-row"><label for="hr-peak">Peak heart rate reached on a stress test (beats/min, optional)</label>' +
          '<input id="hr-peak" class="w-input" type="number" inputmode="numeric" min="30" max="260" step="1" placeholder="e.g. 120"></div>' +
        '<label class="w-check"><input type="checkbox" id="hr-tx"><span>The patient is a heart transplant recipient</span></label>' +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
        '<table class="hr-table"><tbody>' +
          '<tr><th scope="row">Intrinsic heart rate [118.1 – (0.57 × age)]</th><td class="v" id="hr-int">—</td></tr>' +
          '<tr><th scope="row">85% of age-predicted maximum [(220 – age) × 0.85]</th><td class="v" id="hr-85">—</td></tr>' +
          '<tr><th scope="row">Maximum heart rate [208 – (0.7 × age)]</th><td class="v" id="hr-208">—</td></tr>' +
        '</tbody></table>' +
        '<p class="w-note" id="hr-verdict" style="margin:8px 0 0"></p>' +
        '<p class="w-note" id="hr-tx-note" style="margin:6px 0 0" hidden>After transplantation, denervation makes a normal resting rate generally 90–110 beats/min, so a rate that is normal in a nontransplant patient may represent CI.</p>' +
      '</div></div>' +
      '<p class="w-note">These are formulas the book gives; CI lacks a single consistent definition. A peak that looks appropriate can still hide heart rate instability or inadequate rates during activities of daily living.</p>';
    const age = root.querySelector('#hr-age');
    const ageOut = root.querySelector('#hr-age-out');
    const peak = root.querySelector('#hr-peak');
    const tx = root.querySelector('#hr-tx');
    const iEl = root.querySelector('#hr-int');
    const i85 = root.querySelector('#hr-85');
    const i208 = root.querySelector('#hr-208');
    const verdict = root.querySelector('#hr-verdict');
    const txNote = root.querySelector('#hr-tx-note');
    if (!age || !peak || !tx || !iEl || !i85 || !i208 || !verdict || !txNote) return;
    function update() {
      let a = Number(age.value);
      if (!isFinite(a)) a = 60;
      a = Math.max(20, Math.min(90, a));
      ageOut.textContent = a + ' y';
      const intr = 118.1 - 0.57 * a;
      const t85 = (220 - a) * 0.85;
      const m208 = 208 - 0.7 * a;
      iEl.textContent = intr.toFixed(0);
      i85.textContent = t85.toFixed(0);
      i208.textContent = m208.toFixed(0);
      txNote.hidden = !tx.checked;
      const p = Number(peak.value);
      if (peak.value === '' || !isFinite(p) || p <= 0) {
        verdict.textContent = 'Enter a peak heart rate to compare it with the targets above.';
      } else if (p < t85) {
        verdict.textContent = 'A peak of ' + Math.round(p) + ' is below the 85% target (' + t85.toFixed(0) + '): this meets the book’s percentage definition of CI.';
      } else {
        verdict.textContent = 'A peak of ' + Math.round(p) + ' reaches the 85% target (' + t85.toFixed(0) + '): this definition of CI is not met, but it does not exclude CI during submaximal activity or daily living.';
      }
    }
    age.addEventListener('input', update);
    peak.addEventListener('input', update);
    tx.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------ pacing-mode builder */
  function initMode() {
    const root = document.querySelector('#w-mode .w-body');
    if (!root) return;
    const chambers = [['O', 'O: none'], ['A', 'A: atrium'], ['V', 'V: ventricular'], ['D', 'D: dual'], ['S', 'S: single']];
    const resp = [['O', 'O: none'], ['I', 'I: inhibited'], ['T', 'T: triggered'], ['D', 'D: inhibition and triggered']];
    const rate = [['-', 'Rate response not turned on'], ['R', 'R: rate response turned on']];
    const sel = (id, label, opts, val) =>
      '<div><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" class="w-select">' +
      opts.map((o) => '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') +
      '</select></div>';
    root.innerHTML =
      '<div class="w-select-row">' +
        sel('md-1', '1st letter: chamber(s) paced', chambers, 'D') +
        sel('md-2', '2nd letter: chamber(s) sensed', chambers, 'D') +
        sel('md-3', '3rd letter: response to a sensed event', resp, 'D') +
        sel('md-4', '4th letter: rate response', rate, 'R') +
      '</div>' +
      '<div class="w-out" aria-live="polite" style="margin-top:12px"><div class="code" id="md-code">DDDR</div><ul id="md-list" style="margin:8px 0 0;padding-left:20px"></ul><p class="w-note" id="md-note" style="margin:8px 0 0"></p></div>';
    const els = ['md-1', 'md-2', 'md-3', 'md-4'].map((i) => root.querySelector('#' + i));
    const code = root.querySelector('#md-code');
    const list = root.querySelector('#md-list');
    const note = root.querySelector('#md-note');
    if (els.some((e) => !e) || !code || !list || !note) return;
    const name = { O: 'none', A: 'atrium', V: 'ventricle', D: 'dual (atrium and ventricle)', S: 'single chamber' };
    const rname = { O: 'none', I: 'inhibited by a sensed beat', T: 'triggered by a sensed beat', D: 'inhibited and triggered' };
    function update() {
      const v = els.map((e) => e.value);
      code.textContent = v[0] + v[1] + v[2] + (v[3] === 'R' ? 'R' : '');
      list.innerHTML =
        '<li>Paces: ' + esc(name[v[0]] || '') + '</li>' +
        '<li>Senses: ' + esc(name[v[1]] || '') + '</li>' +
        '<li>Response to a sensed event: ' + esc(rname[v[2]] || '') + '</li>' +
        '<li>Rate response: ' + (v[3] === 'R' ? 'on' : 'not turned on') + '</li>';
      if (v.join('') === 'DDDR') {
        note.textContent = 'DDDR provides atrial and ventricular pacing, A and V sensing, can be inhibited or triggered by a sensed beat, and gives rate responsiveness to activity through a built-in accelerometer, minute ventilation sensor, or both.';
      } else if (v[3] === 'R') {
        note.textContent = 'Rate response is essential for the treatment of CI, as it attempts to mimic the natural physiologic increase in heart rate in response to exertion.';
      } else {
        note.textContent = 'Try the book’s example: set the letters to D, D, D and rate response on.';
      }
    }
    els.forEach((e) => e.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------- choose the next step */
  function initCases() {
    const root = document.querySelector('#w-cases .w-body');
    if (!root) return;
    const cases = [
      { t: 'A well-conditioned athlete has an asymptomatic resting sinus rate below 40 beats/min.', o: ['Permanent pacemaker because the rate is below 40', 'Observation', 'Oral theophylline', 'Electrophysiology study'], a: 1, why: 'There is no established heart rate below which pacing is indicated; well-conditioned athletes can have resting rates below 40, and asymptomatic sinus bradycardia has not been associated with adverse outcomes.' },
      { t: 'Telemetry during sleep shows marked sinus bradycardia and prolonged pauses, worst during apneic events. There are no daytime symptoms.', o: ['Dual-chamber pacemaker', 'Suspect and treat sleep apnea; pacing is typically not indicated', 'Electrophysiology study for SNRT and SACT', 'Implantable loop recorder only'], a: 1, why: 'Sleep apnea is a common reversible cause (high vagal tone during apneic events). Asymptomatic sinus bradycardia and pauses during sleep are typically not an indication for pacing.' },
      { t: 'A wearable monitor confirms pauses, but the patient’s symptoms have been documented to occur at times when there is no bradycardia.', o: ['Permanent pacemaker', 'Pacemaker is generally not indicated', 'Single-chamber atrial pacemaker', 'Increase the rate-slowing drug'], a: 1, why: 'Asymptomatic SND, or SND where symptoms have been documented to occur in the absence of bradycardia, generally does not warrant a pacemaker. Pacing when symptoms do not correlate is Class III: Harm in Figure 251-6.' },
      { t: 'A patient after MI with chronic systolic dysfunction has symptomatic sinus bradycardia while on a beta blocker.', o: ['Stop or reduce the drug first if that is an option', 'Implant a pacemaker immediately', 'Add a second rate-slowing drug', 'Start oral theophylline permanently'], a: 0, why: 'Removing possible reversible causes is the initial strategy. If stopping the medication or lowering the dose is an option, try it first; only if the medication is felt to be unavoidable may a pacemaker be indicated.' },
      { t: 'The same patient truly needs the drug, there is no alternative, and bradycardia remains symptomatic.', o: ['Observation', 'Permanent pacing', 'Atropine infusion', 'Repeat the exercise test'], a: 1, why: 'Symptomatic sinus bradycardia because of essential medication therapy for which there is no alternative is a listed indication (Table 251-2, Class I).' },
      { t: 'A patient with atrial fibrillation has symptomatic bradycardia and offset pauses when it stops; the rate-control drugs make the bradycardia worse.', o: ['Increase the rate-control drug dose', 'Treat the tachycardia (antiarrhythmic drug or catheter ablation); pace if control cannot be achieved', 'No treatment: pauses are physiologic', 'Rule out sleep apnea only'], a: 1, why: 'In tachy-brady syndrome, alleviating the tachycardia can prevent bradycardia events. If arrhythmia control cannot be achieved, permanent pacing may be necessary; the syndrome is often a reason to consider a pacemaker.' },
      { t: 'Symptoms are possibly attributable to SND, but the correlation with bradycardia is uncertain.', o: ['Oral theophylline trial (Class IIb)', 'Permanent pacing now (Class I)', 'Observation only', 'Routine EPS'], a: 0, why: 'Figure 251-6: likely/uncertain correlation leads to oral theophylline; if the response suggests symptomatic SND and the patient is willing, permanent pacing is Class I; if not, observation.' },
      { t: 'A heart transplant recipient has a resting rate of 72 beats/min and exertional fatigue.', o: ['Normal resting rate; no further thought', 'Possible chronotropic incompetence', 'Excess vagal tone', 'Sinus node fibrosis from normal aging'], a: 1, why: 'After transplant, denervation makes the normal resting rate generally 90–110 beats/min, so a rate normal in a nontransplant patient may represent CI. Sinus bradycardia may also be due to accumulated drugs such as amiodarone or ischemic injury to the SA node.' },
      { t: 'After cardiac surgery with a right atriotomy the patient shows sinus arrest with a junctional rhythm.', o: ['Temporary pacing or beta-1 adrenergic agonists while awaiting SA nodal recovery', 'Immediate permanent dual-chamber pacemaker', 'No action; it is never significant', 'Digoxin'], a: 0, why: 'If the SA nodal artery is injured during right atriotomy, temporary pacing or pharmacologic support with beta-1 adrenergic agonists may be needed while awaiting recovery.' },
      { t: 'Sinus bradycardia and pauses follow spinal cord injury, triggered by tracheal suctioning and turning the patient.', o: ['Atropine alone is always successful', 'Adenosine blockade with theophylline or aminophylline can sometimes work; pacing is a fallback', 'Permanent pacemaker is the first step', 'Beta blocker'], a: 1, why: 'The mechanism is enhanced parasympathetic tone and autonomic dysreflexia. Atropine and inotropes have shown mixed success; theophylline or aminophylline can sometimes be successful; temporary and sometimes permanent pacing may be needed in extreme circumstances.' },
      { t: 'A patient needs pacing for SND, has normal AV conduction and a reason to avoid a right ventricular lead (Figure 251-6).', o: ['Single-chamber atrial pacing (Class I)', 'Single-chamber ventricular pacing (Class IIa)', 'Dual-chamber pacing (Class I)', 'No pacing (Class III: Harm)'], a: 0, why: 'In Figure 251-6 the "normal AV conduction and reason to avoid an RV lead" diamond leads to single-chamber atrial pacing (Class I).' },
      { t: 'A patient needs pacing for SND, but pacing is expected to be infrequent or there are significant comorbidities (Figure 251-6).', o: ['Dual-chamber pacing (Class I)', 'Single-chamber atrial pacing (Class I)', 'Single-chamber ventricular pacing (Class IIa)', 'Observation'], a: 2, why: 'The "infrequent pacing? significant comorbidities?" diamond leads to single-chamber ventricular pacing (Class IIa).' },
      { t: 'A typical older patient needs pacing for SND, with none of the special circumstances above.', o: ['Dual-chamber pacing (Class I), programmed to minimize ventricular pacing (Class IIa)', 'Single-chamber ventricular pacing only', 'Oral theophylline indefinitely', 'Epicardial leads by thoracotomy'], a: 0, why: 'The path ends at dual-chamber pacing (Class I) with programming to minimize ventricular pacing (Class IIa). In older patients, fibrosis of the sinus node accompanies fibrosis of the AV node, so many receive dual-chamber devices.' }
    ];
    let idx = 0, right = 0, answered = false;
    root.innerHTML =
      '<p class="w-note" id="cs-count" aria-live="polite"></p>' +
      '<p id="cs-text" style="font-weight:600;margin:0"></p>' +
      '<div class="opts" id="cs-opts" role="group" aria-label="Choose one option"></div>' +
      '<div class="w-feedback" id="cs-fb" aria-live="polite" hidden></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="cs-meter" style="width:0%"></i></div>' +
      '<button class="btn primary" type="button" id="cs-next" hidden>Next case</button> ' +
      '<button class="btn" type="button" id="cs-reset" hidden>Start again</button>';
    const count = root.querySelector('#cs-count');
    const text = root.querySelector('#cs-text');
    const opts = root.querySelector('#cs-opts');
    const fb = root.querySelector('#cs-fb');
    const meter = root.querySelector('#cs-meter');
    const next = root.querySelector('#cs-next');
    const reset = root.querySelector('#cs-reset');
    if (!count || !text || !opts || !fb || !meter || !next || !reset) return;

    function show() {
      answered = false;
      if (idx >= cases.length) {
        count.textContent = 'Finished';
        text.textContent = 'You chose the book’s next step in ' + right + ' of ' + cases.length + ' cases.';
        opts.innerHTML = '';
        fb.hidden = true; next.hidden = true; reset.hidden = false;
        meter.style.width = '100%';
        return;
      }
      const c = cases[idx];
      count.textContent = 'Case ' + (idx + 1) + ' of ' + cases.length;
      text.textContent = c.t;
      opts.innerHTML = c.o.map((o, i) => '<button type="button" class="btn" data-i="' + i + '" aria-pressed="false">' + esc(o) + '</button>').join('');
      fb.hidden = true; next.hidden = true; reset.hidden = true;
      meter.style.width = Math.max(0, (idx / cases.length) * 100) + '%';
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || answered) return;
      const c = cases[idx];
      if (!c) return;
      answered = true;
      const pick = Number(b.dataset.i);
      const ok = pick === c.a;
      if (ok) right += 1;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        x.disabled = true;
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. Best answer: ' + c.o[c.a] + '. ') + c.why;
      next.hidden = false;
      next.textContent = idx === cases.length - 1 ? 'See result' : 'Next case';
    });
    next.addEventListener('click', () => { idx += 1; show(); });
    reset.addEventListener('click', () => { idx = 0; right = 0; show(); });
    show();
  }

  initAP();
  initHR();
  initMode();
  initCases();

  makeSorter('w-block', 'blk', [
    { t: 'A pause with no P wave lasts exactly twice the preceding P-P interval.', a: 'm2', why: 'The interval comprising the absent P wave is exactly twice the preceding P-P interval, consistent with type II SA exit block (Figure 251-4B).' },
    { t: 'The sinus rate abruptly transitions to half the previous rate.', a: 'm2', why: 'Every other sinus depolarization is blocked from exiting to the atrium: type II second-degree SA block.' },
    { t: 'The P-P interval shortens progressively up to a sinus pause.', a: 'm1', why: 'SA Wenckebach: progressive prolongation of SA conduction, to a lesser extent with each beat, as in AV nodal Wenckebach.' },
    { t: 'Grouped beating gives a regularly irregular rhythm, and the pause is less than twice the last sinus interval.', a: 'm1', why: 'This is the Mobitz I pattern of Figure 251-4A, with a constant node rate but progressively delayed exit.' },
    { t: 'The impulse fails to form within the sinus node itself.', a: 'arrest', why: '“Sinus arrest” is failure of impulse formation; exit block is failure of sinus node activity to propagate to the atrium.' },
    { t: 'The node electrogram rate is constant but exit from the node to the atria is progressively delayed.', a: 'm1', why: 'Progressive delay in exit from the node, with the electrogram rate constant, is the Mobitz I pattern (Figure 251-4A).' }
  ], [
    { k: 'arrest', n: 'Sinus arrest' },
    { k: 'm1', n: 'SA Wenckebach (Mobitz I)' },
    { k: 'm2', n: 'Mobitz II SA block' }
  ], 'For each finding, choose what it indicates.');

  makeSorter('w-cause', 'cz', [
    { t: 'Lyme disease', a: 'cond', why: 'Table 251-1 lists it under medical conditions associated with sinus bradycardia.' },
    { t: 'Increased intracranial pressure', a: 'cond', why: 'Listed under medical conditions associated with sinus bradycardia.' },
    { t: 'Hypothermia', a: 'cond', why: 'Listed under medical conditions associated with sinus bradycardia.' },
    { t: 'Clonidine', a: 'anti', why: 'Listed under antihypertensive medications.' },
    { t: 'Nondihydropyridine calcium channel blockers', a: 'anti', why: 'Listed under antihypertensive medications.' },
    { t: 'Dronedarone', a: 'arr', why: 'Listed under antiarrhythmic medications.' },
    { t: 'Ivabradine', a: 'arr', why: 'Listed under antiarrhythmic medications.' },
    { t: 'Donepezil', a: 'psy', why: 'Listed under psychiatric medications.' },
    { t: 'Lithium', a: 'psy', why: 'Listed under psychiatric medications.' },
    { t: 'Phenytoin', a: 'psy', why: 'Listed under psychiatric medications in the table.' },
    { t: 'Digoxin', a: 'oth', why: 'Listed under “Other” medications.' },
    { t: 'Cannabis', a: 'oth', why: 'Listed under “Other”.' }
  ], [
    { k: 'cond', n: 'Medical condition' },
    { k: 'anti', n: 'Antihypertensive' },
    { k: 'arr', n: 'Antiarrhythmic' },
    { k: 'psy', n: 'Psychiatric' },
    { k: 'oth', n: 'Other' }
  ], 'For each item, choose where Table 251-1 lists it.');
});
