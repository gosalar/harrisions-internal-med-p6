/* Widgets for ch262-s1: torsades walkthrough, syndrome classifier, ICD sorter.
   All content comes from chapter 262. Each widget touches only its own mount. */
(function () {
  'use strict';

  /* One runner for three "pick the best answer, read the book's reasoning" widgets. */
  function runner(mountSel, items, intro) {
    const root = document.querySelector(mountSel);
    if (!root || !Array.isArray(items) || !items.length) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    function el(tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    function render() {
      root.textContent = '';
      if (idx >= items.length) {
        const done = el('div', 'w-out');
        done.setAttribute('aria-live', 'polite');
        done.appendChild(el('span', 'w-big', score + ' / ' + items.length));
        done.appendChild(el('div', '', ' answered correctly on the first try.'));
        root.appendChild(done);
        const again = el('button', 'btn primary', 'Start again');
        again.type = 'button';
        again.addEventListener('click', () => { idx = 0; score = 0; answered = false; render(); });
        root.appendChild(again);
        return;
      }
      const it = items[idx];
      answered = false;
      let firstTry = true;
      if (intro && idx === 0) root.appendChild(el('p', 'w-note', intro));
      root.appendChild(el('p', 'lead-label', 'Question ' + (idx + 1) + ' of ' + items.length));
      root.appendChild(el('p', '', it.q));
      const box = el('div', 'w-choices');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Choose an answer');
      const fb = el('div', 'w-feedback');
      fb.setAttribute('aria-live', 'polite');
      fb.hidden = true;
      const next = el('button', 'btn primary', idx === items.length - 1 ? 'See result' : 'Next');
      next.type = 'button';
      next.hidden = true;
      next.addEventListener('click', () => { idx += 1; render(); });
      it.options.forEach((opt, i) => {
        const b = el('button', '', opt);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (answered) return;
          const ok = i === it.answer;
          b.setAttribute('aria-pressed', 'true');
          fb.hidden = false;
          if (ok) {
            answered = true;
            if (firstTry) score += 1;
            fb.className = 'w-feedback ok';
            fb.textContent = '✓ Correct. ' + it.explain;
            next.hidden = false;
            Array.from(box.querySelectorAll('button')).forEach((x) => { x.disabled = true; });
          } else {
            firstTry = false;
            b.disabled = true;
            fb.className = 'w-feedback no';
            fb.textContent = '✕ Not this one. ' + (it.hints && it.hints[i] ? it.hints[i] : 'Re-read the book’s statement for this setting and try another option.');
          }
        });
        box.appendChild(b);
      });
      root.appendChild(box);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  }

  Site.ready(() => {
    /* ---------- 1. Torsades walkthrough ---------- */
    runner('#w-torsades .w-body', [
      {
        q: 'A patient with a prolonged QT interval has pause-dependent torsades des pointes that is now sustained and has degenerated to VF. What is the immediate step?',
        options: ['Give magnesium sulphate and wait', 'Defibrillate', 'Start an isoproterenol infusion', 'Stop the offending drug first'],
        answer: 1,
        explain: 'Sustained episodes degenerate to VF requiring defibrillation. The other measures follow once the rhythm is restored.',
        hints: { 0: 'Magnesium usually suppresses recurrent episodes, but VF needs defibrillation first.', 2: 'Raising the heart rate is for recurrences, not for VF itself.', 3: 'Removing causes comes after the rhythm is controlled.' }
      },
      {
        q: 'Sinus rhythm is restored but PVCs and runs of torsades keep recurring. Which is the first drug measure?',
        options: ['Ibutilide', 'Isoproterenol infusion', 'Intravenous magnesium sulphate 1–2 g', 'Observe; no treatment is needed'],
        answer: 2,
        explain: 'Intravenous administration of 1–2 g of magnesium sulphate usually suppresses recurrent episodes.',
        hints: { 0: 'Ibutilide is itself an antiarrhythmic that prolongs the QT (Table 262-1).', 1: 'Isoproterenol or pacing is the step if magnesium alone is ineffective.', 3: 'Recurrent episodes need active suppression.' }
      },
      {
        q: 'Magnesium alone is ineffective. What next?',
        options: ['Slow the heart rate to shorten the PVC-induced pauses', 'Increase heart rate with isoproterenol or pacing to 100–120 depolarizations/min as required to suppress PVCs', 'Add a second QT-prolonging antiarrhythmic', 'Wait for the QT to shorten spontaneously'],
        answer: 1,
        explain: 'Increasing the rate to 100–120 depolarizations/min, as required to suppress PVCs, usually suppresses VT recurrences.',
        hints: { 0: 'Bradycardia is itself a cause of QT prolongation, and the VT starts after a pause, so slower is the wrong direction.', 2: 'Sotalol, dofetilide, ibutilide and others block repolarizing potassium currents and would add to the problem.', 3: 'These maneuvers are needed to buy time while causes are corrected.' }
      },
      {
        q: 'The rhythm is now controlled. What should the time you have bought be used for?',
        options: ['Correcting hypokalemia, hypocalcemia and bradycardia, and removing causative drugs', 'Correcting hyperkalemia and hypercalcemia', 'Nothing more; the maneuvers are definitive', 'Starting a class IA antiarrhythmic'],
        answer: 0,
        explain: 'These maneuvers allow time for correction of electrolyte disturbance (hypokalemia and hypocalcemia) and bradycardia and removal of any causative drugs. Drug interactions that raise the level of the offending agent are often a precipitating factor.',
        hints: { 1: 'The QT-prolonging disturbances are low potassium and low calcium (and low magnesium, Table 262-1).', 2: 'They are temporising: the causes must still be removed.', 3: 'Quinidine, disopyramide and procainamide are class IA drugs that prolong the QT (Table 262-1).' }
      },
      {
        q: 'The patient recovers. What is the lifelong advice?',
        options: ['Avoid only the single drug that triggered the episode', 'Resume the drug once the QTc has normalised', 'Avoid all future exposure to medications known to prolong the QT interval', 'No restriction, since the cause was reversible'],
        answer: 2,
        explain: 'A patient with QT-induced polymorphic VT is considered to have a susceptibility to the arrhythmia and should avoid all future exposure to QT-prolonging medications. crediblemeds.org lists whether a medication has been reported to prolong the QT interval.',
        hints: { 0: 'The susceptibility is to the class of drugs, not one agent.', 1: 'Susceptibility persists after the QTc normalises.', 3: 'A reversible trigger still marks an underlying susceptibility.' }
      }
    ], 'Work through a torsades case. You get the book’s reasoning after each choice.');

    /* ---------- 2. Syndrome classifier ---------- */
    runner('#w-syndrome .w-body', [
      {
        q: 'A child collapses while swimming. Which syndrome is typical for events during exertion, particularly swimming?',
        options: ['LQTS-1', 'LQTS-2', 'LQTS-3', 'Catecholaminergic polymorphic VT'],
        answer: 0,
        explain: 'In LQTS-1 (reduced IKs from a KCNQ1 mutation), episodes tend to occur during exertion, particularly swimming.',
        hints: { 1: 'LQTS-2 events follow sudden auditory stimuli or emotional upset.', 2: 'LQTS-3 sudden death tends to occur during sleep.', 3: 'CPVT is a ryanodine receptor disorder with exercise or emotion-induced events and bidirectional VT.' }
      },
      {
        q: 'A girl has syncope when an alarm clock rings suddenly. The mutation is in KCNH2 (reduced IKr). Which syndrome?',
        options: ['LQTS-1', 'LQTS-2', 'Short QT syndrome', 'Brugada syndrome'],
        answer: 1,
        explain: 'In LQTS-2, sudden auditory stimuli or emotional upset predisposes to events.',
        hints: { 0: 'LQTS-1 is linked to exertion, particularly swimming, and KCNQ1.', 2: 'Short QT has a gain of function of IKr and a QTc <360 ms.', 3: 'Brugada is a sodium channel disease with coved ST elevation in V1–V3.' }
      },
      {
        q: 'A young patient with a prolonged QTc and an SCN5A mutation (delayed inactivation of INa) dies suddenly. When does death tend to occur?',
        options: ['During swimming (LQTS-1)', 'During sleep (LQTS-3)', 'After a sudden noise (LQTS-2)', 'During sleep (early repolarization)'],
        answer: 1,
        explain: 'In LQTS-3, sudden death tends to occur during sleep. Brugada syndrome can also cause arrest during sleep, but it is defined by the ST-segment pattern, not a long QT.',
        hints: { 0: 'Swimming is the LQTS-1 trigger.', 2: 'Auditory stimuli are the LQTS-2 trigger.', 3: 'Early repolarization is defined by J-point elevation with notching, not a gene-specific trigger.' }
      },
      {
        q: 'A man is resuscitated after arrest during a febrile illness. The ECG shows >0.2 mV coved ST elevation with a negative T wave in V1–V3 and there is no structural heart disease.',
        options: ['Early repolarization syndrome', 'Brugada syndrome', 'LQTS-3', 'Short QT syndrome'],
        answer: 1,
        explain: 'That is Brugada syndrome. Cardiac arrest may occur during sleep or be provoked by febrile illness; an ICD is indicated after resuscitated cardiac arrest.',
        hints: { 0: 'Early repolarization shows J-point elevation with notching in the terminal QRS, not coved ST elevation in V1–V3.', 2: 'LQTS-3 is defined by QT prolongation.', 3: 'Short QT syndrome has a QTc <360 ms.' }
      },
      {
        q: 'A child has exercise-induced syncope. Monitoring shows alternating QRS morphology (bidirectional VT). The mutation is in the cardiac ryanodine receptor.',
        options: ['LQTS-1', 'Short QT syndrome', 'Catecholaminergic polymorphic VT', 'Early repolarization syndrome'],
        answer: 2,
        explain: 'Catecholaminergic polymorphic VT is due to ryanodine receptor (or less commonly calsequestrin 2) mutations, with arrhythmias that resemble digitalis toxicity and a characteristic bidirectional VT.',
        hints: { 0: 'LQTS-1 is a potassium channel disorder with a prolonged QT.', 1: 'Short QT has a QTc <360 ms and is associated with atrial fibrillation.', 3: 'Early repolarization has J-point notching, with no ryanodine receptor link.' }
      },
      {
        q: 'A VF survivor with no structural heart disease or other identified abnormality has J-point elevation with notching in the terminal QRS.',
        options: ['Brugada syndrome', 'Catecholaminergic polymorphic VT', 'Early repolarization syndrome', 'Short QT syndrome'],
        answer: 2,
        explain: 'This is early repolarization syndrome. An ICD is recommended after prior cardiac arrest, but J-point elevation alone is commonly a normal variant.',
        hints: { 0: 'Brugada requires coved ST elevation >0.2 mV in V1–V3.', 1: 'CPVT is a ryanodine receptor disorder with bidirectional VT, not J-point notching.', 3: 'Short QT has a QTc <360 ms.' }
      },
      {
        q: 'The QTc measures 290 ms, with atrial fibrillation and polymorphic VT in the history. Which syndrome?',
        options: ['LQTS-1', 'Short QT syndrome', 'Brugada syndrome', 'Genetic dilated cardiomyopathy'],
        answer: 1,
        explain: 'Short QT syndrome has a QTc <360 ms and usually <300 ms, and is associated with atrial fibrillation, polymorphic VT and sudden death.',
        hints: { 0: 'LQTS has a prolonged QTc.', 2: 'Brugada is defined by the ST segment in V1–V3.', 3: 'Genetic DCM involves ventricular dilatation and Lamin A/C or SCN5A mutations.' }
      },
      {
        q: 'A 20-year-old dies suddenly of polymorphic VT/VF; earlier imaging showed a ventricular wall thickness >3 cm. Which condition fits?',
        options: ['Genetic dilated cardiomyopathy', 'Brugada syndrome', 'Hypertrophic cardiomyopathy', 'Catecholaminergic polymorphic VT'],
        answer: 2,
        explain: 'Hypertrophic cardiomyopathy occurs in 1 in 500 individuals and is a prominent cause of sudden death before the age of 35; wall thickness >3 cm is a risk factor.',
        hints: { 0: 'Genetic dilated cardiomyopathies account for 30–40% of nonischemic dilated cardiomyopathies.', 1: 'Brugada is rare and occurs without structural heart disease.', 3: 'CPVT is rare and familial.' }
      }
    ], 'Read the clue and name the syndrome or condition.');

    /* ---------- 3. ICD sorter ---------- */
    const OPT = ['ICD indicated / recommended', 'Consider (debated or conditional)', 'Not on the basis of this event alone'];
    runner('#w-icd .w-body', [
      {
        q: 'Brugada syndrome with unexplained syncope.',
        options: OPT, answer: 0,
        explain: 'An ICD is indicated for individuals who have had unexplained syncope or have been resuscitated from cardiac arrest.'
      },
      {
        q: 'Early repolarization syndrome after prior cardiac arrest.',
        options: OPT, answer: 0,
        explain: 'An ICD is recommended for those who have had prior cardiac arrest.'
      },
      {
        q: 'Genetic dilated cardiomyopathy with a sustained VT, or with LV ejection fraction <35% and heart failure, or a malignant family history of sudden death.',
        options: OPT, answer: 0,
        explain: 'ICDs are recommended for those who have had a sustained VT, are at high risk due to significantly depressed ventricular function (LV ejection fraction <35% and associated with heart failure), or have a malignant family history of sudden death.'
      },
      {
        q: 'LQTS with recurrent syncope despite beta-blocker therapy, or a high-risk profile (QTc >500 ms, female gender, prior syncope or cardiac arrest).',
        options: OPT, answer: 1,
        explain: 'Recurrent syncope despite beta-blocker therapy or a high-risk profile merits consideration of an ICD. Most patients with LQTS-1 or LQTS-2 are protected by adequate beta-blocker doses.'
      },
      {
        q: 'Hypertrophic cardiomyopathy: which risk profile warrants an ICD?',
        options: OPT, answer: 1,
        explain: 'An ICD is generally indicated for high-risk subjects, but the specific risk profile warranting an ICD continues to be debated.'
      },
      {
        q: 'Polymorphic VT or VF during the first 48 h of acute MI in a patient who survives to discharge with recovered LV function.',
        options: OPT, answer: 2,
        explain: 'It carries greater in-hospital mortality, but survivors past discharge are not at increased risk for arrhythmic sudden death. Long-term therapy is determined by residual LV function, with an ICD for persistent severe LV dysfunction (LV ejection fraction <35%).'
      },
      {
        q: 'Persistent severe LV dysfunction (LV ejection fraction <35%) after an acute MI.',
        options: OPT, answer: 0,
        explain: 'Long-term therapy for postinfarct ventricular arrhythmia is determined by residual LV function, with an ICD indicated for persistent severe LV dysfunction (LV ejection fraction <35%).'
      },
      {
        q: 'Resuscitated VF in which a transient reversible cause such as acute MI has been identified.',
        options: OPT, answer: 2,
        explain: 'An ICD is often warranted if a transient reversible cause such as acute MI is not identified; here the cause is treated first.'
      },
      {
        q: 'Resuscitated VF with no transient reversible cause identified.',
        options: OPT, answer: 0,
        explain: 'If a transient reversible cause such as acute MI is not identified, therapy to reduce the risk of sudden death with an ICD is often warranted.'
      }
    ], 'Sort each scenario using the book’s ICD statements.');
  });
})();
