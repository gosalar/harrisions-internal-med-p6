/* Widgets for ch259-s1: Approach to Ventricular Arrhythmias.
   Every widget touches only its own #w-… mount and is guarded. */
Site.ready(() => {
  'use strict';

  const esc = (s) => Site.esc(String(s));
  const sign = (v) => (v > 0 ? '+' : '') + v;

  /* ------------------------------------------------------------------
     Generic "choose the best answer" walkthrough used by three widgets.
     items: [{ q, opts: [..], a: index, why }]
  ------------------------------------------------------------------ */
  function walkthrough(id, items, intro) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items.length) return;
    let i = 0;
    let score = 0;
    let answered = false;

    function draw() {
      if (i >= items.length) {
        root.innerHTML =
          '<div class="w-out" aria-live="polite">' +
          '<span class="w-big">' + score + ' / ' + items.length + '</span>' +
          '<div style="font-weight:650;margin-top:2px">' +
          (score === items.length ? 'All correct on the first look.' : 'Review the explanations above and try again.') +
          '</div></div>' +
          '<p><button type="button" class="btn primary" data-act="again">Start again</button></p>';
        const again = root.querySelector('[data-act="again"]');
        if (again) again.addEventListener('click', () => { i = 0; score = 0; draw(); });
        return;
      }
      const it = items[i];
      answered = false;
      let html = '';
      if (i === 0 && intro) html += '<p class="w-note">' + esc(intro) + '</p>';
      html += '<p class="w-note" style="margin-bottom:6px">Question ' + (i + 1) + ' of ' + items.length + '</p>';
      html += '<p style="font-weight:600;margin:0 0 10px">' + esc(it.q) + '</p>';
      html += '<div class="w-choices" role="group" aria-label="Answer options" style="flex-direction:column;align-items:stretch">';
      it.opts.forEach((o, k) => {
        html += '<button type="button" data-k="' + k + '" aria-pressed="false" style="text-align:left">' + esc(o) + '</button>';
      });
      html += '</div>';
      html += '<div class="w-feedback" hidden aria-live="polite"></div>';
      html += '<p style="margin-top:12px"><button type="button" class="btn primary" data-act="next" style="display:none">' +
        (i === items.length - 1 ? 'See score' : 'Next question') + '</button></p>';
      root.innerHTML = html;

      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-act="next"]');
      const btns = Array.from(root.querySelectorAll('.w-choices button'));
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const k = Number(b.getAttribute('data-k'));
          const ok = k === it.a;
          if (ok) score += 1;
          btns.forEach((x, n) => {
            x.disabled = true;
            if (n === it.a) { x.setAttribute('aria-pressed', 'true'); }
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = '<b>' + (ok ? '✓ Correct. ' : '✕ Not quite. ') + '</b>' +
            (ok ? '' : 'Best answer: ' + esc(it.opts[it.a]) + '. ') + esc(it.why);
          if (next) { next.style.display = ''; }
        });
      });
      if (next) next.addEventListener('click', () => { i += 1; draw(); });
    }
    draw();
  }

  /* ------------------------------------------------------------------
     1. Name the rhythm from beats, rate, duration and QRS shape
  ------------------------------------------------------------------ */
  (function vtCalc() {
    const root = document.querySelector('#w-vt-calc .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="vc-n">Consecutive ventricular beats</label>' +
            '<output id="vc-n-out" for="vc-n">3</output>' +
            '<input id="vc-n" type="range" min="1" max="10" step="1" value="3"></div>' +
          '<div class="w-row"><label for="vc-r">Rate (beats/min)</label>' +
            '<output id="vc-r-out" for="vc-r">150</output>' +
            '<input id="vc-r" type="range" min="30" max="300" step="5" value="150"></div>' +
          '<div class="w-row"><label for="vc-d">Duration of the run (s)</label>' +
            '<output id="vc-d-out" for="vc-d">10 s</output>' +
            '<input id="vc-d" type="range" min="1" max="120" step="1" value="10"></div>' +
          '<label class="w-check"><input type="checkbox" id="vc-i"> <span>It stopped only after an active intervention (IV drug, external cardioversion, antitachycardia pacing or an ICD shock)</span></label>' +
          '<p style="margin:10px 0 4px;font-weight:600;font-size:14.5px" id="vc-m-lab">QRS appearance</p>' +
          '<div class="w-choices" role="group" aria-labelledby="vc-m-lab" id="vc-m">' +
            '<button type="button" data-m="mono" aria-pressed="true">Same QRS every beat</button>' +
            '<button type="button" data-m="poly" aria-pressed="false">Changing QRS</button>' +
            '<button type="button" data-m="sin" aria-pressed="false">Sinusoidal</button>' +
            '<button type="button" data-m="none" aria-pressed="false">No discrete QRS</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="vc-name">VT</span>' +
          '<p class="w-note" id="vc-why" style="margin:6px 0 0;color:var(--ink-soft)"></p>' +
        '</div>' +
      '</div>';

    const n = root.querySelector('#vc-n');
    const r = root.querySelector('#vc-r');
    const d = root.querySelector('#vc-d');
    const iv = root.querySelector('#vc-i');
    const nOut = root.querySelector('#vc-n-out');
    const rOut = root.querySelector('#vc-r-out');
    const dOut = root.querySelector('#vc-d-out');
    const name = root.querySelector('#vc-name');
    const why = root.querySelector('#vc-why');
    const mBtns = Array.from(root.querySelectorAll('#vc-m button'));
    if (!n || !r || !d || !iv || !name || !why) return;
    let morph = 'mono';

    function update() {
      const beats = Math.max(1, Math.min(10, Number(n.value) || 1));
      const rate = Math.max(30, Math.min(300, Number(r.value) || 30));
      const secs = Math.max(1, Math.min(120, Number(d.value) || 1));
      nOut.textContent = beats === 10 ? '10+' : String(beats);
      rOut.textContent = String(rate);
      dOut.textContent = secs + ' s';
      const run = beats >= 3;
      d.disabled = !run;
      iv.disabled = !run;
      let t; let w;
      if (beats === 1) {
        t = 'Premature ventricular contraction (PVC)';
        w = 'A single ventricular beat that occurs earlier than the next anticipated supraventricular beat. Same QRS shape from one focus is unifocal; different shapes from different sites is multifocal.';
      } else if (beats === 2) {
        t = 'Ventricular couplet';
        w = 'Two consecutive ventricular beats.';
      } else if (morph === 'none') {
        t = 'Ventricular fibrillation (VF)';
        w = 'Continuous irregular activation with no discrete QRS complexes. Cardiac ischemia is the most common cause. Monomorphic or polymorphic VT may transition to VF in susceptible patients.';
      } else if (rate === 100) {
        t = 'On the book’s boundary rate';
        w = 'The book defines VT as three or more consecutive beats at a rate faster than 100 beats/min, and three or more consecutive beats at slower rates as an idioventricular rhythm. A rate of exactly 100 beats/min is neither: move the rate slider up or down.';
      } else if (rate < 100) {
        t = 'Idioventricular rhythm';
        w = 'Three or more consecutive ventricular beats at a rate slower than 100 beats/min.';
      } else {
        const sus = secs > 30 || iv.checked;
        const kind = sus ? 'Sustained' : 'Nonsustained';
        const shape = morph === 'poly' ? 'polymorphic' : morph === 'sin' ? 'sinusoidal' : 'monomorphic';
        t = kind + ' ' + shape + ' VT';
        w = 'Three or more consecutive beats at a rate faster than 100 beats/min is VT. ' +
          (sus ? 'It persists for >30 s or was terminated by an active intervention, so it is sustained. ' :
            'It terminates spontaneously within 30 s, so it is nonsustained. ') +
          (morph === 'mono' ? 'The same QRS from beat to beat means the same activation sequence and likely the same source. ' : '') +
          (morph === 'poly' ? 'A continually changing QRS means a changing ventricular activation sequence; with congenital or acquired QT prolongation and waxing and waning amplitude it is torsades de pointes. ' : '') +
          (morph === 'sin' ? 'Very rapid monomorphic VT looks sinusoidal (ventricular flutter) because the QRS cannot be told from the T wave; slower sinusoidal VT has a wide QRS from slowed conduction (hyperkalemia, sodium channel blocker toxicity, severe global ischemia). ' : '');
      }
      name.textContent = t;
      why.textContent = w;
    }
    [n, r, d, iv].forEach((el) => el.addEventListener('input', update));
    iv.addEventListener('change', update);
    mBtns.forEach((b) => b.addEventListener('click', () => {
      morph = b.getAttribute('data-m') || 'mono';
      mBtns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    }));
    update();
  })();

  /* ------------------------------------------------------------------
     2. Where did the PVC or monomorphic VT start? V1 + frontal axis
  ------------------------------------------------------------------ */
  (function origin() {
    const root = document.querySelector('#w-origin .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<p style="margin:0 0 4px;font-weight:600;font-size:14.5px" id="og-v-lab">1. What does V1 show?</p>' +
          '<div class="w-choices" role="group" aria-labelledby="og-v-lab" id="og-v">' +
            '<button type="button" data-v="lbbb" aria-pressed="true">Prominent S wave</button>' +
            '<button type="button" data-v="rbbb" aria-pressed="false">Prominent positive deflection</button>' +
          '</div>' +
          '<p style="margin:0 0 4px;font-weight:600;font-size:14.5px" id="og-a-lab">2. Frontal plane axis (II, III, aVF)</p>' +
          '<div class="w-choices" role="group" aria-labelledby="og-a-lab" id="og-a">' +
            '<button type="button" data-a="inf" aria-pressed="true">Dominant R waves</button>' +
            '<button type="button" data-a="sup" aria-pressed="false">Dominant S waves</button>' +
          '</div>' +
          '<p><button type="button" class="btn" id="og-ex">Load the Figure 259-2 pattern</button></p>' +
          '<div class="w-out" aria-live="polite">' +
            '<span class="w-big" id="og-title" style="font-size:1.5rem">RV or septum</span>' +
            '<p class="w-note" id="og-why" style="margin:6px 0 0;color:var(--ink-soft)"></p>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<svg class="w-svg" viewBox="0 0 240 250" role="img" aria-label="Schematic of the ventricles with the right ventricle on the left and the left ventricle on the right; the selected region of earliest activation is shaded.">' +
            '<rect x="20" y="20" width="90" height="100" rx="10" fill="none" stroke="var(--line-strong)" stroke-width="2"></rect>' +
            '<rect x="20" y="130" width="90" height="100" rx="10" fill="none" stroke="var(--line-strong)" stroke-width="2"></rect>' +
            '<rect x="130" y="20" width="90" height="100" rx="10" fill="none" stroke="var(--line-strong)" stroke-width="2"></rect>' +
            '<rect x="130" y="130" width="90" height="100" rx="10" fill="none" stroke="var(--line-strong)" stroke-width="2"></rect>' +
            '<rect id="og-zone" x="20" y="20" width="90" height="100" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"></rect>' +
            '<text x="65" y="74" text-anchor="middle" font-size="15" font-weight="700">RV / septum</text>' +
            '<text x="65" y="184" text-anchor="middle" font-size="15" font-weight="700">RV / septum</text>' +
            '<text x="175" y="74" text-anchor="middle" font-size="15" font-weight="700">LV free wall</text>' +
            '<text x="175" y="184" text-anchor="middle" font-size="15" font-weight="700">LV free wall</text>' +
            '<text x="65" y="92" text-anchor="middle" font-size="13">cranial</text>' +
            '<text x="175" y="92" text-anchor="middle" font-size="13">cranial</text>' +
            '<text x="65" y="202" text-anchor="middle" font-size="13">inferior wall</text>' +
            '<text x="175" y="202" text-anchor="middle" font-size="13">inferior wall</text>' +
            '<text x="120" y="244" text-anchor="middle" font-size="12">Schematic: shaded = earliest activation</text>' +
          '</svg>' +
        '</div>' +
      '</div>';

    const vBtns = Array.from(root.querySelectorAll('#og-v button'));
    const aBtns = Array.from(root.querySelectorAll('#og-a button'));
    const zone = root.querySelector('#og-zone');
    const title = root.querySelector('#og-title');
    const why = root.querySelector('#og-why');
    const ex = root.querySelector('#og-ex');
    if (!zone || !title || !why) return;
    let v = 'lbbb';
    let a = 'inf';

    function update() {
      const left = v === 'rbbb';
      const cranial = a === 'inf';
      zone.setAttribute('x', left ? '130' : '20');
      zone.setAttribute('y', cranial ? '20' : '130');
      const site = left ? 'free wall of the left ventricle' : 'right ventricle or septum';
      title.textContent = (left ? 'LV free wall, ' : 'RV or septum, ') + (cranial ? 'cranial portion' : 'inferior wall');
      why.textContent =
        (left
          ? 'A prominent positive deflection in V1 gives a right bundle branch block–like morphology: the arrhythmia originates from the ' + site + '. '
          : 'Origin in the right ventricle or septum causes late activation of much of the left ventricle, giving a prominent S wave in V1 (left bundle branch block–like): ' + site + '. ') +
        (cranial
          ? 'An inferiorly directed axis (dominant R waves in II, III and AVF) suggests initial activation of the cranial portion of the ventricle.'
          : 'A superiorly directed axis (dominant S waves in II, III and AVF) suggests initial activation at the inferior wall.');
    }
    function setV(x) { v = x; vBtns.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-v') === x ? 'true' : 'false')); update(); }
    function setA(x) { a = x; aBtns.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-a') === x ? 'true' : 'false')); update(); }
    vBtns.forEach((b) => b.addEventListener('click', () => setV(b.getAttribute('data-v') || 'lbbb')));
    aBtns.forEach((b) => b.addEventListener('click', () => setA(b.getAttribute('data-a') || 'inf')));
    if (ex) ex.addEventListener('click', () => { setV('lbbb'); setA('inf'); });
    update();
  })();

  /* ------------------------------------------------------------------
     3. Syncope red flags (book's concerning features)
  ------------------------------------------------------------------ */
  (function syncope() {
    const root = document.querySelector('#w-syncope .w-body');
    if (!root) return;
    const flags = [
      ['Occurred without a prodrome', 'Syncope without prodrome is concerning.'],
      ['Occurred during exercise', 'Exertional symptoms suggest arrhythmias provoked by sympathetic stimulation, or exertional ischemia in coronary artery disease.'],
      ['Abnormal ECG', 'Any ECG abnormality warrants further evaluation (Q waves of prior infarction, ventricular hypertrophy, long QT, Brugada or short QT patterns).'],
      ['Known or suspected structural heart disease', 'Depressed ventricular function increases concern for a risk of sudden death.'],
      ['Family history of sudden death, cardiomyopathy or arrhythmia', 'A genetic cause of an arrhythmia warrants careful consideration.'],
      ['Neuromuscular stigmata or dysmorphic features', 'These may suggest a genetic arrhythmia syndrome.']
    ];
    let html = '<p class="w-note">Tick every feature present in the patient who fainted. The point is not a score but what each feature should make you suspect.</p>';
    flags.forEach((f, k) => {
      html += '<label class="w-check"><input type="checkbox" data-k="' + k + '"> <span>' + esc(f[0]) + '</span></label>';
    });
    html += '<div class="w-out" aria-live="polite" style="margin-top:12px">' +
      '<span class="w-big" id="sy-n" style="font-size:1.6rem">0 of ' + flags.length + ' features</span>' +
      '<div class="meter" aria-hidden="true" style="margin:8px 0"><i id="sy-bar" style="width:0%"></i></div>' +
      '<p id="sy-msg" style="margin:0"></p>' +
      '<ul id="sy-list" style="margin:8px 0 0;padding-left:20px"></ul></div>';
    root.innerHTML = html;
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const nEl = root.querySelector('#sy-n');
    const bar = root.querySelector('#sy-bar');
    const msg = root.querySelector('#sy-msg');
    const list = root.querySelector('#sy-list');
    if (!nEl || !bar || !msg || !list) return;
    function update() {
      const on = boxes.filter((b) => b.checked);
      nEl.textContent = on.length + ' of ' + flags.length + ' features';
      bar.style.width = Math.max(0, Math.min(100, Math.round(on.length / flags.length * 100))) + '%';
      msg.textContent = on.length === 0
        ? 'None of the book’s warning features is ticked. Benign processes such as vasovagal (reflex-mediated neurocardiogenic) episodes and orthostatic hypotension are the most common causes of syncope, but still consider underlying heart disease or a genetic syndrome causing VT.'
        : 'Concern for VT causing severe hypotension, with a risk of cardiac arrest and sudden death if the arrhythmia recurs. When heart disease or a genetic syndrome is suspected, hospitalization for further evaluation and monitoring is often appropriate.';
      list.innerHTML = on.map((b) => '<li>' + esc(flags[Number(b.getAttribute('data-k'))][1]) + '</li>').join('');
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  })();

  /* ------------------------------------------------------------------
     4. Name that rhythm
  ------------------------------------------------------------------ */
  walkthrough('w-match', [
    { q: 'Premature ventricular beats in one patient all have the same QRS morphology.', opts: ['Multifocal PVCs', 'Unifocal PVCs', 'Polymorphic VT', 'Ventricular fibrillation'], a: 1,
      why: 'PVCs that originate from the same focus have the same QRS morphology and are unifocal. Different morphologies from different ventricular sites are multifocal.' },
    { q: 'Continuous irregular activation with no discrete QRS complexes. Cardiac ischemia is the most common cause.', opts: ['Sinusoidal VT', 'Torsades de pointes', 'Ventricular fibrillation', 'Accelerated idioventricular rhythm'], a: 2,
      why: 'VF has continuous irregular activation with no discrete QRS complexes. Cardiac ischemia is the most common cause of VF.' },
    { q: 'Polymorphic VT with waxing and waning QRS amplitude and a shifting axis, in a patient with a prolonged QT interval.', opts: ['Monomorphic VT', 'Ventricular flutter', 'Torsades de pointes', 'Ventricular couplets'], a: 2,
      why: 'Polymorphic VT in the context of congenital or acquired QT prolongation, with waxing and waning amplitude, is torsades de pointes.' },
    { q: 'A wide-complex tachycardia with the same QRS from beat to beat and P waves that march through independently.', opts: ['Monomorphic VT', 'Polymorphic VT', 'Ventricular fibrillation', 'Multifocal PVCs'], a: 0,
      why: 'Same QRS every beat means the same activation sequence and likely the same source: monomorphic VT. Dissociated P waves are shown in Figure 259-3A.' },
    { q: 'Very rapid wide rhythm in which the QRS complex cannot be told from the T wave.', opts: ['Idiopathic ventricular arrhythmia', 'Ventricular flutter (sinusoidal VT)', 'Torsades de pointes', 'Ventricular couplet'], a: 1,
      why: 'Very rapid monomorphic VT has a sinusoidal appearance, also called ventricular flutter, because QRS and T wave cannot be distinguished.' },
    { q: 'Slow sinusoidal wide-QRS rhythm in a patient with hyperkalemia or flecainide toxicity.', opts: ['Slowed ventricular conduction (sodium channel effect)', 'Torsades de pointes from long QT', 'Ventricular fibrillation', 'Unifocal PVCs'], a: 0,
      why: 'Relatively slow sinusoidal VTs have a wide QRS indicating slowed ventricular conduction; hyperkalemia, sodium channel blocker toxicity and severe global ischemia are possible causes.' },
    { q: 'Two ventricular beats in a row, then sinus rhythm resumes.', opts: ['Nonsustained VT', 'Idioventricular rhythm', 'Ventricular couplet', 'Sustained VT'], a: 2,
      why: 'Two consecutive ventricular beats are a ventricular couplet. VT needs three or more consecutive beats faster than 100 beats/min.' },
    { q: 'PVCs or VT in a patient with a normal ECG, no structural heart disease, no genetic syndrome and no sudden-death risk.', opts: ['Idiopathic ventricular arrhythmia', 'Scar-related reentrant VT', 'Torsades de pointes', 'Ventricular fibrillation'], a: 0,
      why: 'That is the book’s definition of an idiopathic ventricular arrhythmia.' }
  ], 'Read each description and name the rhythm.');

  /* ------------------------------------------------------------------
     5. Choose the antiarrhythmic drug
  ------------------------------------------------------------------ */
  walkthrough('w-drug', [
    { q: 'Exercise-induced PVCs in a patient with an otherwise structurally normal heart. Which drug is the usual first choice?', opts: ['A β-blocker', 'Amiodarone', 'Dronedarone', 'Dofetilide'], a: 0,
      why: 'The safety of β-blocking agents makes them the first choice for most VAs, and they are particularly useful for exercise-induced and idiopathic arrhythmias.' },
    { q: 'A β-blocker has not controlled an idiopathic VT. Which class can be effective for some idiopathic VTs, with low proarrhythmic risk but a risk of aggravating hypotension?', opts: ['Sodium channel blockers', 'Nondihydropyridine calcium channel blockers (diltiazem, verapamil)', 'Potassium channel blockers (sotalol)', 'Dronedarone'], a: 1,
      why: 'Diltiazem and verapamil can be effective for some idiopathic VTs. Proarrhythmia risk is low, but negative inotropic and vasodilatory effects can aggravate hypotension.' },
    { q: 'A patient with heart disease and an ICD has recurrent VT with repeated shocks. Which drug is the best choice to try?', opts: ['Verapamil', 'Dronedarone', 'Long-term flecainide', 'Amiodarone'], a: 3,
      why: 'Amiodarone is the most effective antiarrhythmic drug for suppressing VAs, is more effective than sotalol in reducing ICD shocks, and is often used for VAs in patients with heart disease.' },
    { q: 'Sotalol is proposed for a patient with QT prolongation, hypokalemia and another QT-prolonging drug on the medication list. What does the book advise?', opts: ['Start sotalol at a lower dose', 'Switch to dofetilide', 'Avoid sotalol and dofetilide', 'Give sotalol only at night'], a: 2,
      why: 'Sotalol and dofetilide must be avoided in patients with other risk factors for torsades de pointes: QT prolongation, other QT-prolonging medications, hypokalemia and significant bradycardia. Torsade de pointe proarrhythmia occurs in 3–5%.' },
    { q: 'A patient with heart failure and VAs is offered dronedarone because it has no iodine moiety. What is the problem?', opts: ['It causes more thyroid disease than amiodarone', 'Efficacy for VAs is poor and it increases mortality in heart failure', 'It must be given intravenously', 'It cannot be used with an ICD'], a: 1,
      why: 'Dronedarone resembles amiodarone but lacks the iodine moiety; its efficacy for VAs is poor and it increases mortality in patients with heart failure, so it is not typically used for VAs.' },
    { q: 'Which statement about long-term sodium channel blockers (e.g., flecainide, mexiletine) in structural heart disease fits the book?', opts: ['They are the preferred first-line drugs after infarction', 'Generally avoided, but may be used to reduce symptomatic arrhythmias in patients with ICDs', 'They are safe because none has negative inotropic effects', 'They are only used intravenously'], a: 1,
      why: 'Negative inotropic effects may have contributed to the increased mortality observed when some of these agents were given chronically to patients with prior myocardial infarction; long-term therapy is generally avoided in structural heart disease but may be used to reduce symptomatic arrhythmias in patients with ICDs.' }
  ], 'Pick the drug (or decision) that fits each patient.');

  /* ------------------------------------------------------------------
     6. ICD, ablation and surgery: choose the next step
  ------------------------------------------------------------------ */
  walkthrough('w-icd', [
    { q: 'A patient with an ICD receives a shock. What is the critical first assessment?', opts: ['Reprogram the shock energy', 'Interrogate the ICD to establish the arrhythmia diagnosis and exclude unnecessary therapy', 'Start amiodarone at once', 'Schedule device removal'], a: 1,
      why: 'ICDs store electrograms that can be retrieved by interrogation, which can be done remotely. This assessment is critical after a shock to determine the arrhythmia diagnosis and exclude unnecessary therapy.' },
    { q: 'Interrogation confirms that the shock was appropriate for VT. What should the occurrence of VT or VF prompt?', opts: ['Reassurance, because the ICD terminated it', 'Assessment for causes such as worsening heart failure, electrolyte abnormalities and ischemia', 'No further action unless there are two shocks', 'Switching off ATP'], a: 1,
      why: 'Despite prompt termination, VT or VF predicts increased mortality and risk of heart failure, so look for potential causes including worsening heart failure, electrolyte abnormalities and ischemia.' },
    { q: 'VT keeps recurring despite the ICD. What is often required to suppress recurrences?', opts: ['Antiarrhythmic drug therapy (most commonly amiodarone) or catheter ablation', 'A second generator on the right side', 'β-blocker withdrawal', 'External pacing'], a: 0,
      why: 'Antiarrhythmic drug therapy, most commonly amiodarone, or catheter ablation is often required for suppression of recurrent arrhythmias.' },
    { q: 'After amiodarone is started in a patient with an ICD, what may need to change?', opts: ['Nothing; drugs do not affect ICDs', 'The ICD’s detection and therapy programming', 'The lead position', 'The generator pocket'], a: 1,
      why: 'Antiarrhythmic drugs can alter the VT rate and the energy required for defibrillation, necessitating programming changes in the ICD’s algorithms for detection and therapy.' },
    { q: 'A patient needs protection from sudden death while the decision on a permanent system is pending, or has an ongoing infection. Which option does the book describe?', opts: ['A wearable ICD with electrodes in a vest and an external battery pack', 'Immediate surgical cryoablation', 'Radiation therapy to the scar', 'No protection until the infection clears'], a: 0,
      why: 'A wearable ICD is available for short-term use pending a decision on a permanent system, or when a permanent system cannot be implanted for other reasons such as an ongoing infection.' },
    { q: 'A patient with end-stage heart disease has a very limited life expectancy. When is an ICD still warranted?', opts: ['Never; survival of at least a year with acceptable function is always required', 'If awaiting cardiac transplantation outside the hospital, or if LBBB QRS prolongation makes resynchronization therapy likely to improve function', 'Whenever PVCs are frequent', 'Only if a subcutaneous device is used'], a: 1,
      why: 'ICDs are otherwise recommended only with an expectation of survival of at least a year with acceptable functional capacity. The exceptions are patients awaiting transplantation outside hospital and those with LBBB likely to improve with cardiac resynchronization or conduction system pacing.' },
    { q: 'Drugs and catheter ablation have failed or are not an option for recurrent VT after infarction. What can be effective?', opts: ['Surgical cryoablation, often with aneurysmectomy', 'Long-term dronedarone', 'Reassurance and caffeine avoidance', 'Stopping the ICD'], a: 0,
      why: 'Surgical cryoablation, often combined with aneurysmectomy, can be effective for recurrent VT due to prior infarction, though few centers now maintain the expertise.' }
  ], 'Decide the next step for each situation.');
});
