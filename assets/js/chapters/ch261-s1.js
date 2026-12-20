/* Widgets for ch261-s1 (Sustained Ventricular Tachycardia). */
Site.ready(() => {
  'use strict';

  /* ------------------------------------------------ wide-complex algorithm */
  function initWct() {
    const root = document.querySelector('#w-wct .w-body');
    if (!root) return;
    const steps = [
      { id: 'av', label: 'AV (VA) dissociation',
        hint: 'A reliable marker for VT, provided the atrial rate is slower than the ventricular rate. A P wave after each QRS does not exclude VT (1:1 conduction from ventricle to atrium can occur).' },
      { id: 'avr', label: 'aVR = R or Rs (monophasic R wave or Rs complex in aVR)',
        hint: 'Relatively specific for VT.' },
      { id: 'conc', label: 'No rS or Rs in any of V1 to V6 (concordance of monophasic R or S waves)',
        hint: 'Concordance from V1 to V6 of monophasic R or S waves is relatively specific for VT.' }
    ];
    const state = { av: '', avr: '', conc: '', hd: false };
    const opts = [['yes', 'Present'], ['no', 'Absent'], ['na', 'Cannot assess']];
    let html = '<div class="w-grid"><div>';
    steps.forEach((s, i) => {
      html += '<p class="lead-label" style="margin:0 0 4px">Step ' + (i + 1) + ' · ' + Site.esc(s.label) + '</p>' +
        '<div class="w-choices" role="group" aria-label="' + Site.esc(s.label) + '" data-step="' + s.id + '">' +
        opts.map((o) => '<button type="button" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>').join('') +
        '</div><p class="w-note" style="margin:-4px 0 12px">' + Site.esc(s.hint) + '</p>';
    });
    html += '<label class="w-check"><input type="checkbox" id="wct-hd"><span>The patient has known heart disease</span></label>' +
      '</div><div class="w-out" aria-live="polite"><div class="lead-label">Reading</div>' +
      '<div id="wct-res" style="font-weight:650;font-size:1.1em">Choose an answer for each step.</div>' +
      '<p class="w-note" id="wct-why" style="margin:6px 0 0"></p>' +
      '<p class="w-note" id="wct-hd-note" style="margin:6px 0 0" hidden></p></div></div>';
    root.innerHTML = html;
    const res = root.querySelector('#wct-res');
    const why = root.querySelector('#wct-why');
    const hdNote = root.querySelector('#wct-hd-note');
    const hd = root.querySelector('#wct-hd');
    if (!res || !why || !hdNote || !hd) return;

    function update() {
      const vals = steps.map((s) => state[s.id]);
      const firstYes = steps.findIndex((s) => state[s.id] === 'yes');
      if (firstYes >= 0) {
        res.textContent = 'VT';
        why.textContent = 'A Yes at step ' + (firstYes + 1) + ' (' + steps[firstYes].label + ') leads straight to VT in the algorithm (Fig. 261-1).';
      } else if (vals.every((v) => v === 'no')) {
        res.textContent = 'Possible SVT with aberrancy; VT still possible';
        why.textContent = 'All three criteria are absent, which is the algorithm’s “No” path. Other QRS morphology criteria are not very reliable in severe heart disease, and an electrophysiologic study is sometimes required for a definitive diagnosis.';
      } else if (vals.every((v) => v === '')) {
        res.textContent = 'Choose an answer for each step.';
        why.textContent = '';
      } else {
        res.textContent = 'Not settled yet';
        why.textContent = vals.includes('') ? 'Answer every step to follow the algorithm to its end.' :
          'A criterion you cannot assess cannot be counted as absent: P waves can be difficult to define, and the VA relationship cannot be assessed during an ongoing atrial arrhythmia such as atrial fibrillation.';
      }
      hdNote.hidden = !state.hd;
      hdNote.textContent = state.hd ? 'In the presence of known heart disease, VT is the most likely diagnosis of a wide QRS tachycardia, independent of QRS morphology.' : '';
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      const grp = b.closest('[data-step]');
      if (!grp) return;
      state[grp.dataset.step] = b.dataset.v;
      grp.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
    hd.addEventListener('change', () => { state.hd = hd.checked; update(); });
    update();
  }

  /* --------------------------------------------------------- drill engine */
  function drill(mountId, items, intro) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root || !items.length) return;
    const key = 'w.' + mountId;
    let i = 0, score = 0, answered = false;
    function render() {
      if (i >= items.length) {
        const best = Math.max(score, Number(Site.store.get(key, 0)) || 0);
        Site.store.set(key, best);
        root.innerHTML = '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + items.length + '</span> correct' +
          '<p class="w-note">Best on this device: ' + best + ' / ' + items.length + '</p>' +
          '<button type="button" class="btn primary" data-act="again">Try again</button></div>';
        return;
      }
      const it = items[i];
      answered = false;
      root.innerHTML = (intro ? '<p class="w-note" style="margin-top:0">' + Site.esc(intro) + '</p>' : '') +
        '<div class="meter" aria-hidden="true" style="margin:0 0 10px"><i style="width:' + Math.round(100 * i / items.length) + '%"></i></div>' +
        '<p class="lead-label" style="margin:0 0 4px">Question ' + (i + 1) + ' of ' + items.length + '</p>' +
        '<p style="font-weight:600;margin:0 0 10px">' + Site.esc(it.q) + '</p>' +
        '<div class="w-choices" role="group" aria-label="Answer options">' +
        it.o.map((o, k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + Site.esc(o) + '</button>').join('') + '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn primary" data-act="next" hidden>' + (i + 1 === items.length ? 'See score' : 'Next') + '</button></p>';
    }
    root.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]');
      if (act) {
        if (act.dataset.act === 'again') { i = 0; score = 0; render(); }
        if (act.dataset.act === 'next') { i += 1; render(); }
        return;
      }
      const b = e.target.closest('button[data-k]');
      if (!b || answered) return;
      answered = true;
      const k = Number(b.dataset.k);
      const it = items[i];
      const ok = k === it.a;
      if (ok) score += 1;
      root.querySelectorAll('button[data-k]').forEach((x) => {
        const xk = Number(x.dataset.k);
        x.setAttribute('aria-pressed', xk === k ? 'true' : 'false');
        if (xk === it.a) x.textContent = '✓ ' + it.o[xk];
        else if (xk === k) x.textContent = '✕ ' + it.o[xk];
      });
      const fb = root.querySelector('.w-feedback');
      if (fb) {
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.w;
      }
      const nx = root.querySelector('[data-act="next"]');
      if (nx) { nx.hidden = false; }
    });
    render();
  }

  initWct();

  drill('w-substrate', [
    { q: 'Torsades des pointes VT.', o: ['Brugada syndrome', 'Long QT syndrome', 'Catecholaminergic polymorphic VT', 'Hypertrophic cardiomyopathy'], a: 1,
      w: 'Table 261-1 lists torsades des pointes VT under long QT syndrome. Brugada syndrome gives ventricular fibrillation episodes, often nocturnal.' },
    { q: 'Ventricular fibrillation episodes, often nocturnal.', o: ['Brugada syndrome', 'Long QT syndrome', 'Arrhythmogenic RV cardiomyopathy', 'Repaired tetralogy of Fallot'], a: 0,
      w: 'Brugada syndrome is the genetic arrhythmia syndrome with VF episodes that are often nocturnal.' },
    { q: 'Polymorphic VT or bidirectional VT.', o: ['Short QT syndrome', 'Idiopathic polymorphic VT', 'Catecholaminergic polymorphic VT', 'Brugada syndrome'], a: 2,
      w: 'Bidirectional VT belongs to catecholaminergic polymorphic VT. Short QT and early repolarization syndromes present with ventricular fibrillation.' },
    { q: 'A patient with ischemic cardiomyopathy presents with polymorphic VT and ventricular fibrillation. What does the table say this should prompt?', o: ['Catheter ablation of an outflow tract focus', 'Ischemia evaluation', 'Verapamil', 'Evaluation for Lamin A/C cardiomyopathy'], a: 1,
      w: 'In ischemic cardiomyopathy monomorphic VT is common with a prior large MI, whereas polymorphic VT and VF should prompt ischemia evaluation.' },
    { q: 'Monomorphic VT from fibrotic scars, “especially with sarcoidosis or other inflammatory cardiomyopathies, Chagas’ disease, and familial arrhythmogenic cardiomyopathies such as Lamin A/C”. Which category?', o: ['Ischemic cardiomyopathy', 'Nonischemic cardiomyopathy', 'Hypertrophic cardiomyopathy', 'Idiopathic VT without structural heart disease'], a: 1,
      w: 'These are the causes of scar-related monomorphic VT listed under nonischemic cardiomyopathy.' },
    { q: 'Hypertrophic cardiomyopathy: which arrhythmia is the usual one?', o: ['Monomorphic VT from apical aneurysm scars', 'Polymorphic VT or ventricular fibrillation', 'Bidirectional VT', 'Left posterior fascicular VT'], a: 1,
      w: 'Polymorphic VT or VF is listed first; monomorphic VT associated with myocardial scars, particularly apical aneurysms, is less common.' },
    { q: 'Idiopathic polymorphic VT or VF: what usually triggers it, and where does it most commonly arise?', o: ['Exercise; right ventricular outflow tract', 'Recurrent premature ventricular contractions; left posterior fascicle', 'Hypokalemia; papillary muscle', 'Sympathetic withdrawal; moderator band'], a: 1,
      w: 'The table gives recurrent premature ventricular contractions as the usual trigger, with the left posterior fascicle (RBBB/left anterior fascicular block pattern) the most common site.' },
    { q: 'Ventricular fibrillation in a patient with a short QT interval or an early repolarization pattern.', o: ['Short QT and early repolarization syndromes', 'Long QT syndrome', 'Brugada syndrome', 'Nonischemic cardiomyopathy'], a: 0,
      w: 'Short QT and early repolarization syndromes are listed with ventricular fibrillation.' }
  ], 'Table 261-1 organizes sustained ventricular arrhythmias by substrate. Pick the substrate that goes with each finding.');

  drill('w-steps', [
    { q: 'A man with a prior large MI has a regular wide-complex tachycardia, blood pressure 70/40 mmHg and is drowsy. What is the first move?',
      o: ['Trial of adenosine', 'QRS synchronous electrical cardioversion, ideally after sedation if conscious', 'Intravenous amiodarone and observe', 'Send troponin and CK-MB first'], a: 1,
      w: 'If hypotension, impaired consciousness, or pulmonary edema is present, QRS synchronous electrical cardioversion should be performed, ideally after sedation if the patient is conscious.' },
    { q: 'A stable patient has a regular wide-complex tachycardia and it is unclear whether this is VT or SVT with aberrancy. There is no transplant and the rhythm is regular. Reasonable test?',
      o: ['Trial of adenosine', 'Immediate ICD implantation', 'Oral flecainide', 'Coronary revascularization'], a: 0,
      w: 'For stable tachycardia a trial of adenosine is reasonable, as it may clarify a supraventricular tachycardia with aberrancy.' },
    { q: 'In which of these situations should adenosine not be used?',
      o: ['A stable, regular wide-complex rhythm', 'A heart transplant recipient', 'A patient with a remote MI', 'A patient awaiting an ICD'], a: 1,
      w: 'Adenosine should not be used if the patient has a heart transplant or if the wide-complex rhythm is irregular or unstable.' },
    { q: 'A stable patient with known cardiomyopathy and a wide-complex tachycardia needs drug therapy. Which drug does the book call the drug of choice?',
      o: ['Intravenous amiodarone', 'Flecainide', 'Verapamil', 'Adenosine'], a: 0,
      w: 'Intravenous amiodarone is the drug of choice if heart disease is present. Flecainide is not typically recommended in structural heart disease.' },
    { q: 'Sinus rhythm is restored. Troponin and CK-MB are mildly raised. What is the most likely explanation and the next step?',
      o: ['An acute coronary event: go straight to revascularization', 'Myocardial injury from hypotension and ischemia from fixed coronary lesions during the VT; hospitalize and define the underlying heart disease', 'A lab error: discharge', 'Proof that the VT was idiopathic'], a: 1,
      w: 'Acute MI is rarely a cause of sustained monomorphic VT. Elevated troponin or CK-MB more likely reflects injury secondary to hypotension and ischemia during the VT. Hospitalization and evaluation of the underlying heart disease are required.' },
    { q: 'A patient with a remodeled ventricle after a remote MI had a single episode of sustained monomorphic VT and is expected to survive more than a year with acceptable functional status. Best long-term step?',
      o: ['Antiarrhythmic drugs alone', 'Coronary revascularization to prevent recurrence', 'ICD for secondary prevention', 'No device, because it was a single episode'], a: 2,
      w: 'ICDs are warranted for secondary prevention of sudden death in sustained VT with structural heart disease; antiarrhythmic drugs without an ICD do not improve survival, and revascularization is unlikely to prevent scar-related VT.' },
    { q: 'A patient with ischemic cardiomyopathy and an ICD keeps having VT despite amiodarone and is receiving ICD shocks. What does the book support?',
      o: ['Increase the amiodarone dose further', 'Catheter ablation', 'Remove the ICD', 'Reassure: shocks are harmless'], a: 1,
      w: 'In VANISH, catheter ablation fared better than escalated antiarrhythmic drugs, in particular amiodarone. The consensus statement most strongly recommends ablation for ischemic cardiomyopathy failing or intolerant of antiarrhythmic drugs. ICD therapies are themselves adverse events.' }
  ], 'Choose the next step, as in the Treatment and Prognosis section and the ICM section.');

  drill('w-clues', [
    { q: 'Reentrant VT with a left bundle branch block–like configuration in V1; sinus rhythm shows T-wave inversion in V1–V3 and an epsilon wave.',
      o: ['Ischemic cardiomyopathy', 'Arrhythmogenic RV cardiomyopathy', 'Bundle branch reentry', 'Idiopathic VT'], a: 1,
      w: 'ARVC: fibrofatty replacement of the right ventricle, with a sinus ECG suggesting disease in >85% of patients.' },
    { q: 'The circuit revolves retrograde up the left bundle and anterograde down the right bundle. Ablating the right bundle abolishes it.',
      o: ['Repaired tetralogy of Fallot', 'Nonischemic cardiomyopathy', 'Bundle branch reentry VT', 'LV fascicular VT'], a: 2,
      w: 'Reentry through the Purkinje system occurs in ~5% of monomorphic VT with structural heart disease; it gives a left bundle branch block configuration.' },
    { q: 'VT morphology resembles the native QRS in sinus rhythm in a patient with severe underlying heart disease.',
      o: ['Idiopathic outflow tract VT', 'Bundle branch reentry VT', 'Ischemic scar VT only', 'Papillary muscle VT'], a: 1,
      w: 'Reentry involving the bundle branches can give a VT morphology that resembles the native QRS. Bundle branch reentry is usually associated with severe underlying heart disease.' },
    { q: 'Intramural or subepicardial late gadolinium enhancement; sarcoidosis, Chagas’ disease or Lamin A/C mutation in the background.',
      o: ['Ischemic cardiomyopathy', 'Nonischemic cardiomyopathy', 'Idiopathic VT', 'Bundle branch reentry'], a: 1,
      w: 'In nonischemic cardiomyopathy, scars are more often intramural or subepicardial than in prior MI.' },
    { q: 'Up to 70% recur within 2 years; revascularization is unlikely to prevent recurrence.',
      o: ['Ischemic cardiomyopathy (prior large MI)', 'Arrhythmogenic RV cardiomyopathy', 'Idiopathic VT', 'Repaired tetralogy of Fallot'], a: 0,
      w: 'Infarct scars are a durable substrate and scar-related reentry is not usually dependent on recurrent acute ischemia.' },
    { q: 'Sinus-rhythm QRS duration >180 ms and age >5 years at repair are risk factors.',
      o: ['Repaired tetralogy of Fallot', 'Nonischemic cardiomyopathy', 'Arrhythmogenic RV cardiomyopathy', 'Bundle branch reentry'], a: 0,
      w: 'These are listed among factors associated with VT risk after TOF repair, with high-grade ventricular ectopy, inducible VT and abnormal RV hemodynamics.' },
    { q: 'Normal sinus ECG, normal echo and MRI, no family history; an ICD is not recommended.',
      o: ['Idiopathic monomorphic VT', 'Nonischemic cardiomyopathy', 'Ischemic cardiomyopathy', 'Bundle branch reentry'], a: 0,
      w: 'Sudden death in isolated idiopathic VT is rare, and an ICD is not recommended.' }
  ], 'Match the clue to the substrate.');

  drill('w-morph', [
    { q: 'LBBB pattern in V1, inferior axis (tall QRS in inferior leads), late precordial transition.',
      o: ['RV outflow tract', 'LV outflow tract', 'LV fascicular (left posterior fascicle)', 'Papillary muscle'], a: 0,
      w: 'Most outflow tract idiopathic VT arises in the right ventricular outflow tract.' },
    { q: 'Inferior axis but early precordial transition, with a prominent R wave in V2–V3.',
      o: ['RV outflow tract', 'LV outflow tract', 'LV fascicular (left posterior fascicle)', 'Papillary muscle'], a: 1,
      w: 'LV origin is suspected when lead V1 or V2 has prominent R waves.' },
    { q: 'Typical RBBB pattern in V1 with sharp intrinsicoid deflection and left axis deviation.',
      o: ['RV outflow tract', 'LV outflow tract', 'LV fascicular (left posterior fascicle)', 'Papillary muscle'], a: 2,
      w: 'LV fascicular VT, in its most common form arising from the left posterior fascicle. It is also called Belhassen’s or verapamil-sensitive VT.' },
    { q: 'Atypical RBBB pattern in V1 with a monophasic R wave and left axis deviation.',
      o: ['Posteromedial papillary muscle', 'Anterolateral papillary muscle', 'RV outflow tract', 'LV fascicular'], a: 0,
      w: 'Posteromedial papillary muscle VT. The anterolateral type shows a positive deflection in lead III and a negative deflection in lead I.' },
    { q: 'Atypical RBBB pattern in V1 with a positive deflection in lead III and a negative deflection in lead I.',
      o: ['Posteromedial papillary muscle', 'Anterolateral papillary muscle', 'RV outflow tract', 'LV outflow tract'], a: 1,
      w: 'Anterolateral papillary muscle VT.' },
    { q: 'A young patient without structural heart disease: the VT onset on a 12-lead shows LBBB in V1 and an inferiorly directed axis, and the sinus beats have a normal QRS (Fig. 261-4).',
      o: ['Outflow tract origin', 'LV fascicular VT', 'Bundle branch reentry', 'Scar-related VT from prior MI'], a: 0,
      w: 'LBBB in V1 and an inferior axis are consistent with an outflow tract origin; the normal sinus QRS fits a patient without structural heart disease. ARVC must still be excluded.' }
  ], 'Table 261-1 (idiopathic VT without structural heart disease): name the site of origin.');
});
