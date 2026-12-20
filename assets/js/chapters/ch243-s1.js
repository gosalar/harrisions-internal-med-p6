/* Chapter 243 · Approach to the Patient with Possible Cardiovascular Disease: page widgets.
   One generic "choose the answer" walkthrough drives every widget; each guards its own mount. */
Site.ready(function () {
  'use strict';

  function choose(id, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    root.innerHTML =
      '<p class="w-note mx-intro"></p>' +
      '<div class="mx-stat" aria-live="polite"></div>' +
      '<div class="mx-card" role="group" aria-label="Case"></div>' +
      '<div class="w-choices mx-opts" role="group" aria-label="Choose an answer"></div>' +
      '<div class="w-feedback" aria-live="polite" hidden></div>' +
      '<div class="mx-nav"><button class="btn primary" type="button" hidden>Next</button></div>';

    const intro = root.querySelector('.mx-intro');
    const stat = root.querySelector('.mx-stat');
    const card = root.querySelector('.mx-card');
    const opts = root.querySelector('.mx-opts');
    const fb = root.querySelector('.w-feedback');
    const nav = root.querySelector('.mx-nav button');
    if (!intro || !stat || !card || !opts || !fb || !nav) return;
    intro.textContent = cfg.intro;

    function status() {
      stat.textContent = 'Case ' + Math.min(idx + 1, cfg.items.length) + ' of ' + cfg.items.length + ' · score ' + score;
    }

    function show() {
      answered = false;
      fb.hidden = true;
      fb.className = 'w-feedback';
      nav.hidden = true;
      opts.hidden = false;
      opts.textContent = '';
      const it = cfg.items[idx];
      card.innerHTML = it.t;
      const list = it.o || cfg.options;
      list.forEach(function (label, ci) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = label;
        b.addEventListener('click', function () { pick(ci, b); });
        opts.appendChild(b);
      });
      status();
    }

    function pick(ci, btn) {
      if (answered) return;
      answered = true;
      const it = cfg.items[idx];
      const list = it.o || cfg.options;
      const ok = ci === it.c;
      if (ok) score += 1;
      Array.prototype.forEach.call(opts.children, function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✕ Not quite.</b> Best answer: ' + Site.esc(list[it.c]) + '. ') + it.why;
      status();
      nav.textContent = idx + 1 < cfg.items.length ? 'Next case' : 'See result';
      nav.hidden = false;
    }

    nav.addEventListener('click', function () {
      if (idx + 1 < cfg.items.length) {
        idx += 1;
        show();
      } else {
        finish();
      }
    });

    function finish() {
      opts.hidden = true;
      nav.hidden = true;
      fb.hidden = true;
      stat.textContent = 'Finished';
      card.textContent = '';
      const p = document.createElement('p');
      const total = cfg.items.length;
      p.innerHTML = '<b>' + score + ' of ' + total + '.</b> ' +
        (score === total ? 'All correct.' : 'Run it again and explain each answer from the text above.');
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'btn primary';
      again.textContent = 'Start again';
      again.addEventListener('click', function () { idx = 0; score = 0; show(); });
      card.appendChild(p);
      card.appendChild(again);
    }

    show();
  }

  /* 1 · Symptom -> mechanism */
  choose('w-symptom', {
    intro: 'Pick the mechanism that the book links to each symptom or pattern.',
    options: ['Myocardial ischemia', 'Disturbance of contraction and/or relaxation (pump failure)', 'Obstruction to blood flow', 'Abnormal cardiac rhythm or rate'],
    items: [
      { t: 'Chest discomfort from an imbalance between the heart’s oxygen supply and demand.', c: 0, why: 'Ischemia, caused by an imbalance between oxygen supply and demand, is manifest most frequently as chest discomfort.' },
      { t: 'Fatigue, with raised intravascular pressure upstream of the failing ventricle.', c: 1, why: 'Reduction of the pumping ability of the heart commonly leads to fatigue and elevated intravascular pressure upstream of the failing ventricle.' },
      { t: 'Peripheral edema, or pulmonary congestion with dyspnea.', c: 1, why: 'Raised upstream pressure results in abnormal fluid accumulation: peripheral edema or pulmonary congestion and dyspnea.' },
      { t: 'Valvular stenosis causing symptoms that resemble those of myocardial failure.', c: 2, why: 'Obstruction to blood flow, as in valvular stenosis, can cause symptoms resembling those of myocardial failure.' },
      { t: 'Palpitations, hypotension and syncope that begin abruptly and may vanish as quickly.', c: 3, why: 'Arrhythmias often develop suddenly, and their symptoms and signs generally occur abruptly and may disappear as rapidly as they develop.' }
    ]
  });

  /* 2 · NYHA class */
  choose('w-nyha', {
    intro: 'Use Table 243-1 above. Which NYHA functional class is described?',
    options: ['Class I', 'Class II', 'Class III', 'Class IV'],
    items: [
      { t: 'No limitation of physical activity, and no symptoms with ordinary exertion.', c: 0, why: 'This is the class I description in Table 243-1.' },
      { t: 'Slight limitation of physical activity: ordinary activity causes symptoms.', c: 1, why: 'Slight limitation with symptoms on ordinary activity is class II.' },
      { t: 'Marked limitation of physical activity. Less than ordinary activity causes symptoms, but the patient is asymptomatic at rest.', c: 2, why: 'Marked limitation, symptoms with less than ordinary activity, and none at rest is class III.' },
      { t: 'The patient cannot carry out any physical activity without discomfort and has symptoms at rest.', c: 3, why: 'Inability to do any activity without discomfort and symptoms at rest is class IV.' },
      { t: 'Symptoms appear with less than ordinary activity, and the patient is comfortable at rest.', c: 2, why: 'Comfortable at rest separates class III from class IV, which has symptoms at rest.' },
      { t: 'Symptoms occur at rest.', c: 3, why: 'Symptoms at rest place the patient in class IV.' }
    ]
  });

  /* 3 · Elements of the diagnosis */
  choose('w-diag', {
    intro: 'Which of the four elements of a complete cardiac diagnosis does each item belong to?',
    options: ['Underlying etiology', 'Anatomic abnormality', 'Physiologic disturbance', 'Functional disability'],
    items: [
      { t: 'The disease is inflammatory in origin.', c: 0, why: 'Etiology asks whether the disease is congenital, hypertensive, ischemic or inflammatory in origin.' },
      { t: 'The left ventricle is hypertrophied and dilated.', c: 1, why: 'Anatomic abnormalities cover which chambers are involved and whether they are hypertrophied, dilated or both.' },
      { t: 'A regurgitant, stenotic valve, such as aortic stenosis as the cause of exertional ischemia.', c: 1, why: 'Which valves are affected, and whether they are regurgitant and/or stenotic, is anatomic; the book names aortic stenosis and coronary atherosclerosis as anatomic causes of ischemia.' },
      { t: 'Severe anemia that worsens the imbalance between myocardial oxygen supply and demand.', c: 2, why: 'The book lists severe anemia, thyrotoxicosis and supraventricular tachycardia as physiologic disturbances that may contribute to ischemia.' },
      { t: 'Evidence of congestive heart failure.', c: 2, why: 'Arrhythmia, congestive heart failure and myocardial ischemia are the physiologic disturbances.' },
      { t: 'How strenuous the activity is that brings on symptoms (NYHA class).', c: 3, why: 'Functional disability is how strenuous the activity required to elicit symptoms is, described by the NYHA classification.' },
      { t: 'A previous myocardial infarction or pericardial involvement.', c: 1, why: 'Pericardial involvement and prior infarction are in the anatomic list.' }
    ]
  });

  /* 4 · Murmur next step */
  choose('w-murmur', {
    intro: 'Follow Figure 243-1. Choose the next step for each patient.',
    options: ['No further workup', 'Obtain an ECG and chest x-ray', 'Echocardiography'],
    items: [
      { t: 'A soft (grade II/VI) midsystolic murmur in an asymptomatic young adult with no associated findings. ECG and chest x-ray not yet done.', c: 1, o: ['No further workup', 'Obtain an ECG and chest x-ray', 'Echocardiography'], why: 'In the figure, grade I + II midsystolic murmurs without symptoms or associated findings go to ECG and chest x-ray first.' },
      { t: 'The same patient: the ECG and chest x-ray are normal.', c: 1, o: ['Echocardiography', 'No further workup', 'Obtain an ECG and chest x-ray'], why: 'A normal ECG and chest x-ray lead to no further workup; such murmurs are usually benign and echocardiography generally is not required.' },
      { t: 'The same murmur, but the ECG is abnormal.', c: 2, o: ['No further workup', 'Obtain an ECG and chest x-ray', 'Echocardiography'], why: 'An abnormal ECG or chest x-ray sends the patient to echocardiography, then to cardiac consult if appropriate.' },
      { t: 'A grade III/VI holosystolic murmur.', c: 2, o: ['Obtain an ECG and chest x-ray', 'No further workup', 'Echocardiography'], why: 'Loud systolic murmurs (grade ≥III/VI), especially holosystolic or late systolic, call for two-dimensional and Doppler echocardiography.' },
      { t: 'A soft midsystolic murmur in a patient who also has other signs or symptoms of cardiac disease.', c: 0, o: ['Echocardiography', 'No further workup', 'Obtain an ECG and chest x-ray'], why: 'Other signs or symptoms of cardiac disease route a soft systolic murmur to echocardiography.' },
      { t: 'A diastolic murmur.', c: 1, o: ['No further workup', 'Echocardiography', 'Obtain an ECG and chest x-ray'], why: 'Echocardiography is indicated in most patients with diastolic or continuous murmurs.' }
    ]
  });

  /* 5 · Pitfalls */
  choose('w-pitfall', {
    intro: 'Pick what the book says to consider.',
    options: [],
    items: [
      { t: 'A patient presents with <b>stroke</b>. Which cardiac conditions should the noncardiologist consider?', o: ['Pulmonary hypertension and cor pulmonale', 'Mitral stenosis, patent foramen ovale and/or transient atrial arrhythmia', 'Hyperthyroidism', 'Lyme disease'], c: 1, why: 'The book gives these as the cardiac manifestations to consider in stroke.' },
      { t: 'A patient has <b>scleroderma or Raynaud’s syndrome</b>. Which cardiovascular involvement should be considered?', o: ['Mitral stenosis', 'Pulmonary hypertension and cor pulmonale', 'Tuberculous pericarditis', 'Hyperthyroidism'], c: 1, why: 'A cardiovascular examination should identify and estimate the severity of cardiovascular involvement in such noncardiac disorders.' },
      { t: 'An <b>elderly patient with atrial fibrillation and unexplained heart failure</b>. Which systemic disorder should the cardiologist consider?', o: ['Lyme disease', 'Scleroderma', 'Neoplasm', 'Hyperthyroidism'], c: 3, why: 'The cardiologist must not miss an underlying systemic disorder; hyperthyroidism is the book’s example here.' },
      { t: 'A patient has <b>unexplained, fluctuating atrioventricular block</b>.', o: ['Hyperthyroidism', 'Lyme disease', 'Scleroderma', 'Tuberculosis'], c: 1, why: 'Lyme disease should be considered in unexplained (fluctuating) atrioventricular block.' },
      { t: 'A patient has an <b>unexplained pericardial effusion</b>. It may be an early clue to:', o: ['Tuberculosis or a neoplasm', 'Hyperthyroidism', 'Mitral stenosis', 'Lyme disease'], c: 0, why: 'A cardiovascular abnormality may provide the clue critical to recognising a systemic disorder: an unexplained pericardial effusion may signal tuberculosis or a neoplasm.' }
    ]
  });

  /* 6 · Management */
  choose('w-manage', {
    intro: 'Choose the management principle that fits each patient.',
    options: [],
    items: [
      { t: 'No evidence of heart disease and no risk factors.', o: ['Ask him to return at intervals for repeated examinations', 'Inform him clearly of this assessment and do not ask him to return for repeated examinations', 'Arrange coronary arteriography', 'Retest at intervals to check compliance'], c: 1, why: 'Continued attention when there is no evidence of disease may lead to inappropriate concern about the possibility of heart disease.' },
      { t: 'No cardiovascular disease, but one or more risk factors for ischemic heart disease.', o: ['Reassure and discharge', 'Develop a plan to reduce the risk factors and retest at intervals to assess compliance and efficacy', 'Revascularize', 'Repeat invasive tests yearly'], c: 1, why: 'A plan for risk reduction should be developed, with retesting at intervals to assess compliance and efficacy.' },
      { t: 'Asymptomatic, anatomically severe valvular heart disease.', o: ['Evaluate every 6–12 months by clinical and noninvasive examinations', 'Wait until symptoms appear', 'Discharge from follow-up', 'Perform coronary arteriography now'], c: 0, why: 'Early signs of deterioration of ventricular function may signify the need for surgery before disabling symptoms, irreversible myocardial damage and excessive surgical risk.' },
      { t: 'A patient has angina pectoris and critical coronary narrowing at angiography, with no acute coronary syndrome and no left ventricular dysfunction. Should revascularization be automatic?', o: ['Yes, critical narrowing mandates revascularization', 'No; consider practice guidelines and limit revascularization to those in whom it has been shown to improve the natural history', 'Yes, because angina is present', 'No further treatment of any kind'], c: 1, why: 'Angina and/or critical narrowing should not reflexively evoke revascularization; guidelines should inform the choice between medical, percutaneous and surgical treatment.' },
      { t: 'A patient has chest pain suspected to be ischemic. What comes before a coronary arteriogram?', o: ['Nothing; arteriography replaces the history', 'A careful history and clinical and noninvasive evaluation', 'Genetic testing', 'Cardiac surgery'], c: 1, why: 'Arteriography supplements, not supplants, a careful examination; it should not be performed in lieu of a careful history.' }
    ]
  });
});
