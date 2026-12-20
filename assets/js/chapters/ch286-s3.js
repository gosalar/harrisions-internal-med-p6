/* ch286-s3 · TREATMENT (STEMI): page widgets.
   Every part is guarded and touches only its own mount. */
(function () {
  'use strict';

  function el(tag, attrs, text) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    if (text != null) n.textContent = text;
    return n;
  }

  /* ------------------------------------------------ question-deck engine */
  function deck(mountSel, items, label) {
    const root = document.querySelector(mountSel + ' .w-body');
    if (!root || !items.length) return;
    let i = 0;
    let score = 0;
    let missed = [];
    let locked = false;

    function showSummary() {
      root.textContent = '';
      root.appendChild(el('p', { class: 'dk-meta' }, label + ' · finished'));
      const big = el('p', { class: 'dk-q' }, 'You answered ' + score + ' of ' + items.length + ' correctly on the first try.');
      root.appendChild(big);
      if (missed.length) {
        root.appendChild(el('p', { class: 'w-note' }, 'Revisit these:'));
        const ul = el('ul');
        missed.forEach((m) => ul.appendChild(el('li', null, m)));
        root.appendChild(ul);
      } else {
        root.appendChild(el('p', { class: 'w-note' }, 'Nothing missed.'));
      }
      const again = el('button', { type: 'button', class: 'btn primary' }, 'Restart');
      again.addEventListener('click', () => { i = 0; score = 0; missed = []; render(); });
      root.appendChild(again);
    }

    function render() {
      if (i >= items.length) { showSummary(); return; }
      locked = false;
      const it = items[i];
      root.textContent = '';
      root.appendChild(el('p', { class: 'dk-meta' }, label + ' ' + (i + 1) + ' of ' + items.length + ' · score ' + score));
      root.appendChild(el('p', { class: 'dk-q' }, it.q));
      const box = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose one answer' });
      const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite' });
      fb.hidden = true;
      const next = el('button', { type: 'button', class: 'btn primary dk-next' }, i + 1 >= items.length ? 'See result' : 'Next');
      next.hidden = true;
      const buttons = it.options.map((o, k) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false' }, o);
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = k === it.answer;
          if (ok) score += 1; else missed.push(it.q);
          buttons.forEach((x, j) => {
            x.setAttribute('aria-pressed', j === k ? 'true' : 'false');
            if (j === it.answer) x.textContent = '✓ ' + it.options[j];
            else if (j === k) x.textContent = '✕ ' + it.options[j];
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + it.why;
          next.hidden = false;
          next.focus();
        });
        box.appendChild(b);
        return b;
      });
      next.addEventListener('click', () => { i += 1; render(); });
      root.appendChild(box);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  }

  /* ---------------------------------------------- arrhythmia triage */
  function initArrhythmia() {
    const items = [
      { q: 'Infrequent, sporadic ventricular premature depolarizations in a monitored STEMI patient with no contraindication to beta blockade.',
        options: ['Start prophylactic intravenous lidocaine', 'No treatment of the ectopy; give a beta blocker routinely and adjust K ~4.5 and Mg ~2.0 mmol/L', 'Start an oral antiarrhythmic drug', 'Electrical cardioversion'],
        answer: 1, why: 'They occur in almost all STEMI patients and do not require therapy. Prophylactic antiarrhythmic therapy is contraindicated because it may increase mortality; beta blockers are used routinely and potassium and magnesium are corrected to reduce the risk of VF.' },
      { q: 'Sustained ventricular tachycardia that is well tolerated hemodynamically.',
        options: ['Immediate unsynchronized 200 J discharge', 'Atropine 1.0 mg intravenously', 'Intravenous amiodarone: 150 mg over 10 min, then 1.0 mg/min for 6 h, then 0.5 mg/min', 'Observation only'],
        answer: 2, why: 'Amiodarone is the preferred regimen; procainamide (15 mg/kg over 20–30 min, then 1–4 mg/min) is a less desirable alternative. If VT does not stop promptly, use electrical cardioversion.' },
      { q: 'Ventricular fibrillation on the monitor.',
        options: ['Procainamide 15 mg/kg over 20–30 min', 'An immediate unsynchronized discharge of 200 J (biphasic waveform)', 'Amiodarone 150 mg over 10 min, then wait', 'Temporary pacing'],
        answer: 1, why: 'VF (or VT with hemodynamic deterioration) is shocked immediately with an unsynchronized 200 J biphasic discharge. If it is refractory to electroshock, it may respond better after amiodarone (150-mg bolus).' },
      { q: 'Recurrent ventricular tachycardia in a patient who is hypoxic with hypokalemia and is receiving a QT-prolonging agent.',
        options: ['Increase the QT-prolonging agent', 'Search for and correct the secondary causes', 'Ignore it; it is accelerated idioventricular rhythm', 'Implant an ICD at once'],
        answer: 1, why: 'Ventricular arrhythmias, including torsades de pointes, may result from ongoing ischemia, hypoxia, hypokalemia or other electrolyte disturbances, or QT-prolonging drugs. A search for such secondary causes should always be undertaken.' },
      { q: 'A ventricular rhythm at 60–100 beats/min appears transiently during fibrinolytic reperfusion in a carefully monitored patient.',
        options: ['Aggressive antiarrhythmic therapy', 'Synchronized electroshock', 'Observation; most episodes need no treatment', 'Right atrial pacing'],
        answer: 2, why: 'This is accelerated idioventricular rhythm: for the most part benign and not a precursor of classic VT. Overly aggressive treatment can lead to complete heart block.' },
      { q: 'Sinus tachycardia with anemia and fever.',
        options: ['Beta blocker', 'Digoxin', 'Treat the primary problem first', 'Synchronized electroshock'],
        answer: 2, why: 'If sinus tachycardia is secondary to another cause (anemia, fever, HF, a metabolic derangement), the primary problem is treated first. A beta blocker is indicated if it appears to be due to sympathetic overstimulation.' },
      { q: 'Atrial fibrillation with a rapid rate, no left ventricular systolic dysfunction, and no instability.',
        options: ['Digoxin', 'A beta blocker, verapamil or diltiazem', 'Atropine', 'External pacing'],
        answer: 1, why: 'If LV systolic dysfunction is absent, beta blockers, verapamil and diltiazem control the ventricular rate and may also help to control ischemia. Digoxin may be considered if HF with reduced ejection fraction is present.' },
      { q: 'An atrial tachyarrhythmia persists with a ventricular rate above 120 beats/min and induces HF, shock or ischemia.',
        options: ['Synchronized electroshock', 'Increase digoxin gradually', 'Intravenous atropine', 'Observation'],
        answer: 0, why: 'If the abnormal rhythm persists for a prolonged period with a high ventricular rate (e.g., >120 beats/min) or if tachycardia induces HF, shock or ischemia, a synchronized electroshock should be used.' },
      { q: 'Sinus bradycardia with hemodynamic compromise.',
        options: ['Atropine 1.0 mg intravenously initially', 'Immediate permanent pacing', 'A beta blocker', 'No treatment'],
        answer: 0, why: 'Treatment is indicated if hemodynamic compromise results. Atropine is the most useful drug: 1.0 mg initially, then more if the rate stays <50–60 beats/min, up to a total of 3.0 mg.' },
      { q: 'Bradycardia of <40 beats/min persists despite atropine.',
        options: ['More atropine beyond 3.0 mg', 'Electrical pacing', 'Prophylactic lidocaine', 'Synchronized cardioversion'],
        answer: 1, why: 'Persistent bradycardia (<40 beats/min) despite atropine may be treated with electrical pacing.' },
      { q: 'Complete heart block in inferior infarction with RV infarction responds poorly to ventricular pacing.',
        options: ['Single-chamber ventricular pacing at a higher rate', 'Dual-chamber AV sequential pacing', 'No pacing: inferior block is always transient', 'Prophylactic antiarrhythmic drug'],
        answer: 1, why: 'RV infarction patients often respond poorly to ventricular pacing because of the loss of the atrial contribution to ventricular filling; dual-chamber AV sequential pacing may be required.' },
      { q: 'Which patient should have external noninvasive pacing electrodes positioned in “demand” mode?',
        options: ['Isolated sporadic ventricular premature beats', 'Mobitz II second-degree AV block', 'Accelerated idioventricular rhythm at 80 beats/min', 'Sinus tachycardia from fever'],
        answer: 1, why: 'Indications are sinus bradycardia (<50 beats/min) unresponsive to drug therapy, Mobitz II second-degree AV block, third-degree heart block, or bilateral bundle branch block (e.g., RBBB plus left anterior fascicular block).' }
    ];
    deck('#w-arrhythmia', items, 'Scenario');
  }

  /* ---------------------------------------------- complication sorter */
  function initSorter() {
    const cats = ['Right ventricular infarction', 'Recurrent ischemia or reinfarction', 'Pericarditis', 'Thromboembolism', 'LV aneurysm or pseudoaneurysm'];
    const f = (q, a, why) => ({ q: q, options: cats, answer: a, why: why });
    const items = [
      f('Steep right atrial “y” descent and an early diastolic dip and plateau in RV waveforms.', 0, 'A distinctive hemodynamic pattern resembling constrictive pericarditis, seen on right heart catheterization in RV infarction.'),
      f('Pain radiating to either trapezius muscle.', 2, 'Typical of pericarditis; it rarely occurs with ischemic discomfort.'),
      f('A double, diffuse, or displaced apical impulse.', 4, 'The physical finding of greatest value for LV aneurysm; apical aneurysms are the most common.'),
      f('Hemiparesis from an arterial embolus after a large anterior infarct.', 3, 'Arterial emboli originate from LV mural thrombi; thromboembolism is typical of large anterior infarcts and may present as hemiparesis.'),
      f('Persistent ischemia with a near tripling of mortality; refer for prompt coronary arteriography.', 1, 'Recurrent or persistent ischemia heralds extension or reinfarction and calls for arteriography and mechanical revascularization.'),
      f('ST-segment elevation in V₄R during the first 24 h.', 0, 'Right-sided precordial ST elevation, particularly V₄R, is frequently present in the first 24 h of RV infarction.'),
      f('A pericardial friction rub, treated with aspirin 650 mg four times daily.', 2, 'Pericardial rubs and/or pericardial pain are managed with aspirin; avoid anticoagulants unless a compelling indication exists.'),
      f('Local contained rupture that communicates with the LV cavity through a narrow neck.', 4, 'A pseudoaneurysm: it often ruptures spontaneously and should be surgically repaired if recognized.'),
      f('Systemic anticoagulation for 3–6 months after a clearly demonstrated LV thrombus.', 3, 'Anticoagulation markedly lowers embolic complications; the appropriate duration is unknown but 3–6 months is reasonable.'),
      f('Recurrent ischemic ST-segment elevation, where a fibrinolytic agent is an alternative to early mechanical revascularization.', 1, 'For recurrent ischemic ST-segment elevation, fibrinolysis is an alternative to early mechanical revascularization.'),
      f('Jugular venous distention, Kussmaul’s sign and hepatomegaly after an inferior infarction.', 0, 'Signs of severe RV failure, with or without hypotension, in clinically significant RV infarction.'),
      f('Heart failure, arterial embolism and ventricular arrhythmias appearing weeks to months after STEMI.', 4, 'The complications of LV aneurysm do not usually occur for weeks to months after STEMI.')
    ];
    deck('#w-complications', items, 'Finding');
  }

  /* ---------------------------------------------- ICD pathway (Fig 286-6) */
  function initIcd() {
    const root = document.querySelector('#w-icd .w-body');
    if (!root) return;
    const st = { recent: true, nyha: 'II', ef: 35, nsvt: false, ind: false, cand: false };
    root.innerHTML =
      '<p class="w-note">Entry point of Figure 286-6: primary prevention in a patient with ischemic heart disease and LVEF ≤40%.</p>' +
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="icd-ef">LVEF</label><output id="icd-ef-out" for="icd-ef">35%</output>' +
        '<input id="icd-ef" type="range" min="10" max="40" step="1" value="35"></div>' +
        '<fieldset><legend>Timing</legend><div class="w-choices" id="icd-time" role="group" aria-label="Timing">' +
          '<button type="button" data-v="recent" aria-pressed="true">MI &lt;40 d and/or revascularization &lt;90 d</button>' +
          '<button type="button" data-v="late" aria-pressed="false">Neither: beyond those windows</button></div></fieldset>' +
        '<fieldset><legend>NYHA class</legend><div class="w-choices" id="icd-nyha" role="group" aria-label="NYHA class">' +
          '<button type="button" data-v="I" aria-pressed="false">I</button>' +
          '<button type="button" data-v="II" aria-pressed="true">II</button>' +
          '<button type="button" data-v="III" aria-pressed="false">III</button>' +
          '<button type="button" data-v="IV" aria-pressed="false">IV</button></div></fieldset>' +
        '<label class="w-check"><input type="checkbox" id="icd-nsvt"><span>Nonsustained VT (NSVT)</span></label>' +
        '<label class="w-check"><input type="checkbox" id="icd-ind"><span>Inducible sustained VT on EP study</span></label>' +
        '<label class="w-check"><input type="checkbox" id="icd-cand"><span>Candidate for advanced HF therapy† (CRT, cardiac transplant, LVAD); used for NYHA class IV</span></label>' +
      '</div><div class="w-out" id="icd-out" aria-live="polite"></div></div>';

    const ef = root.querySelector('#icd-ef');
    const efOut = root.querySelector('#icd-ef-out');
    const out = root.querySelector('#icd-out');
    const nsvt = root.querySelector('#icd-nsvt');
    const ind = root.querySelector('#icd-ind');
    const cand = root.querySelector('#icd-cand');
    const time = root.querySelector('#icd-time');
    const nyha = root.querySelector('#icd-nyha');
    if (!ef || !efOut || !out || !nsvt || !ind || !cand || !time || !nyha) return;

    function row(title, met, text) {
      const d = el('div', { class: 'icd-row', 'data-met': met ? 'true' : 'false' });
      d.appendChild(el('b', null, (met ? '✓ Branch met: ' : '– Not met: ') + title));
      d.appendChild(el('span', null, text));
      return d;
    }

    function render() {
      let v = Number(ef.value);
      if (!isFinite(v)) v = 35;
      st.ef = Math.max(10, Math.min(40, v));
      efOut.textContent = st.ef + '%';
      out.textContent = '';
      if (st.recent) {
        out.appendChild(row('MI <40 d and/or revascularization <90 d', true, 'GDMT (Class I). Also WCD (Class IIb) while waiting; reassess LVEF >40 d after MI and/or >90 d after revascularization.'));
        out.appendChild(row('EP study (especially in the presence of NSVT)', st.ind, st.ind ? 'Inducible sustained VT: ICD (Class I).' : 'No inducible sustained VT: GDMT (Class I).'));
        out.appendChild(el('p', { class: 'w-note' }, '* Scenarios exist for early ICD placement in select circumstances such as patients with a pacing indication or syncope. The available evidence does not suggest a survival advantage to an ICD early after MI.'));
        return;
      }
      const r1 = st.nyha === 'I' && st.ef <= 30;
      const r2 = (st.nyha === 'II' || st.nyha === 'III') && st.ef <= 35;
      const r3 = st.ef <= 40 && st.nsvt && st.ind;
      out.appendChild(row('NYHA class I, LVEF ≤30%', r1, r1 ? 'ICD (Class I)*' : 'Not this branch.'));
      out.appendChild(row('NYHA class II or III, LVEF ≤35%', r2, r2 ? 'ICD (Class I)*' : 'Not this branch.'));
      out.appendChild(row('LVEF ≤40%, NSVT, inducible sustained VT on EP study', r3, r3 ? 'Yes: ICD (Class I).' : 'No: GDMT.'));
      if (st.nyha === 'IV') {
        out.appendChild(row('NYHA class IV, candidate for advanced HF therapy†', st.cand,
          st.cand ? 'Yes: ICD (Class IIa).' : 'No: ICD should not be implanted (Class III: No benefit).'));
      } else {
        out.appendChild(row('NYHA class IV, candidate for advanced HF therapy†', false, 'Applies only to NYHA class IV.'));
      }
      out.appendChild(el('p', { class: 'w-note' }, '* Scenarios exist for early ICD placement in select circumstances such as patients with a pacing indication or syncope. † Advanced HF therapy includes CRT, cardiac transplant, and left ventricular assist device.'));
    }

    function bind(group, key, fn) {
      group.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        Array.from(group.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fn(b.getAttribute('data-v'));
        render();
      });
    }
    bind(time, 'time', (v) => { st.recent = v === 'recent'; });
    bind(nyha, 'nyha', (v) => { st.nyha = v; });
    ef.addEventListener('input', render);
    nsvt.addEventListener('change', () => { st.nsvt = nsvt.checked; render(); });
    ind.addEventListener('change', () => { st.ind = ind.checked; render(); });
    cand.addEventListener('change', () => { st.cand = cand.checked; render(); });
    render();
  }

  /* ---------------------------------------------- risk checklist */
  function initRisk() {
    const root = document.querySelector('#w-risk .w-body');
    if (!root) return;
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const msg = root.querySelector('#risk-msg');
    if (!boxes.length || !msg) return;
    function update() {
      const major = boxes.filter((b) => b.checked && b.getAttribute('data-grp') === 'major').length;
      const other = boxes.filter((b) => b.checked && b.getAttribute('data-grp') === 'other').length;
      if (!major && !other) { msg.textContent = 'Nothing ticked yet.'; return; }
      msg.textContent = 'Ticked: ' + major + ' of the most important factors and ' + other + ' other risk features. ' +
        (major ? 'At least one of the most important factors is present.' : 'Only other features are present.');
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ---------------------------------------------- secondary prevention */
  function initSecPrev() {
    const root = document.querySelector('#w-secprev .w-body');
    if (!root) return;
    const g = (id) => root.querySelector('#' + id);
    const list = g('sp-list');
    const ids = ['sp-hf', 'sp-ef', 'sp-rwma', 'sp-bleed', 'sp-oac', 'sp-recur'];
    const inp = {};
    for (const id of ids) { inp[id] = g(id); if (!inp[id]) return; }
    if (!list) return;
    function update() {
      const items = [];
      items.push('Long-term antiplatelet agent (usually aspirin): associated with a 25% reduction in the risk of recurrent infarction, stroke, or cardiovascular mortality (36 fewer events for every 1000 patients treated).');
      if (inp['sp-bleed'].checked) {
        items.push('Dual antiplatelet therapy with aspirin and a P2Y₁₂ receptor antagonist is recommended for 12 months in the absence of high bleeding risk or bleeding complications; with high bleeding risk or bleeding the recommendation does not apply.');
      } else {
        items.push('Dual antiplatelet therapy: aspirin plus a P2Y₁₂ receptor antagonist (clopidogrel, prasugrel, or ticagrelor) for 12 months.');
      }
      if (inp['sp-hf'].checked || inp['sp-ef'].checked || inp['sp-rwma'].checked) {
        items.push('ACE inhibitor or ARB and, in appropriate patients, an aldosterone antagonist, used indefinitely to prevent late ventricular remodeling and recurrent ischemic events.');
      } else {
        items.push('No clinically evident HF, reduced LV ejection fraction or large regional wall motion abnormality ticked: the indefinite ACE inhibitor/ARB (± aldosterone antagonist) indication in this section is not triggered.');
      }
      items.push('Oral beta-adrenoceptor blocker routinely for at least 1 year (placebo-controlled trials).');
      if (inp['sp-oac'].checked) {
        items.push('Oral anticoagulant: weigh the benefit on the established indication against the other antithrombotic therapies, including long-term dual antiplatelet therapy, and the risk of bleeding.');
      } else {
        items.push('Anticoagulant for secondary prevention: evidence suggests a favorable effect on late mortality, stroke, and reinfarction, but clinicians must weigh established indications, other antithrombotic therapies and bleeding risk.');
      }
      if (inp['sp-recur'].checked) {
        items.push('Low-dose colchicine (0.5 mg once daily) may be considered, particularly because of a recurrent atherosclerotic vascular event despite guideline-directed medical therapy.');
      } else {
        items.push('Low-dose colchicine (0.5 mg once daily) may be considered as part of the regimen, particularly after a recurrent event despite guideline-directed medical therapy.');
      }
      items.push('Discuss risk factors for atherosclerosis and modify them favorably when possible.');
      list.textContent = '';
      items.forEach((t) => list.appendChild(el('li', null, t)));
    }
    ids.forEach((id) => inp[id].addEventListener('change', update));
    update();
  }

  Site.ready(() => {
    initArrhythmia();
    initSorter();
    initIcd();
    initRisk();
    initSecPrev();
  });
})();
