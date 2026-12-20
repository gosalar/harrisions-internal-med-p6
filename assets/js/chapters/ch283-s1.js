/* Ch 283 · Cardiac Trauma (page 1): widgets.
   Syndrome sorter, blunt-injury disposition tool, penetrating-injury walkthrough. */
Site.ready(() => {
  'use strict';

  const h = Site.h;

  /* Generic one-question-at-a-time engine: items = [{ t, options: [label...], ok: index, why }] */
  function runQuiz(rootSel, items, labels) {
    const root = document.querySelector(rootSel);
    if (!root || !items.length) return;
    const total = items.length;
    let idx = 0, score = 0, answered = false;

    root.innerHTML = '';
    const prog = h('p', { class: 'w-note', 'aria-live': 'polite' });
    const prompt = h('p', { class: 'sorter-q' });
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': labels.group });
    const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
    const next = h('button', { type: 'button', class: 'btn primary', hidden: '' }, 'Next');
    root.append(prog, prompt, choices, fb, next);

    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      choices.innerHTML = '';
      if (idx >= total) {
        const good = score >= total - 2;
        prog.textContent = 'Finished';
        prompt.textContent = 'You chose ' + score + ' of ' + total + ' correctly.';
        choices.hidden = true;
        fb.hidden = false;
        fb.className = 'w-feedback ' + (good ? 'ok' : 'no');
        fb.textContent = good ? labels.good : labels.bad;
        next.hidden = false;
        next.textContent = 'Restart';
        return;
      }
      const it = items[idx];
      choices.hidden = false;
      prog.textContent = labels.unit + ' ' + (idx + 1) + ' of ' + total + ' · score ' + score;
      prompt.textContent = it.t;
      it.options.forEach((label, i) => {
        choices.append(h('button', { type: 'button', 'data-i': String(i), 'aria-pressed': 'false' }, label));
      });
      next.textContent = idx === total - 1 ? 'See result' : 'Next';
    }

    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || answered || idx >= total) return;
      answered = true;
      const it = items[idx];
      const pick = Number(b.dataset.i);
      const ok = pick === it.ok;
      if (ok) score += 1;
      Array.from(choices.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: the best answer is “' + it.options[it.ok] + '”. ') + it.why;
      next.hidden = false;
      prog.textContent = labels.unit + ' ' + (idx + 1) + ' of ' + total + ' · score ' + score;
    });
    next.addEventListener('click', () => {
      if (idx >= total) { idx = 0; score = 0; } else { idx += 1; }
      show();
    });
    show();
  }

  /* ------------------------------------------------ syndrome sorter */
  (function syndromes() {
    const cats = ['Myocardial rupture', 'Commotio cordis', 'Takotsubo syndrome', 'Post–cardiac injury syndrome', 'Aortic transection'];
    const raw = [
      ['Ventricular fibrillation in an adolescent struck in the chest during a baseball game, with no structural myocardial damage', 1, 'Commotio cordis is ventricular fibrillation from an often innocent-appearing blunt chest injury, without structural myocardial damage, and occurs most often in adolescents during sporting events.'],
      ['Pericardial effusion appearing weeks or even months after blunt chest trauma', 3, 'Pericarditis and/or pericardial effusion weeks or months after blunt chest trauma is the post–cardiac injury syndrome.'],
      ['Hemopericardium and tamponade from a tear of the ventricular free wall', 0, 'Free wall rupture may result in hemopericardium and tamponade.'],
      ['Significant intracardiac shunting after nonpenetrating chest trauma', 0, 'A ventricular septal rupture can result in significant intracardiac shunting.'],
      ['Transient catecholamine-mediated cardiomyopathy after sudden emotional or physical trauma, with no direct cardiac trauma', 2, 'Takotsubo syndrome (apical ballooning syndrome) can follow sudden emotional or physical trauma even in the absence of direct cardiac trauma.'],
      ['Arterial pressure and pulse amplitude higher in the arms than in the legs, with mediastinal widening on chest x-ray', 4, 'Aortic transection may resemble aortic dissection, with increased pressure in the upper extremities, decreased in the lower, and mediastinal widening on chest x-ray.'],
      ['A false aneurysm discovered months or years after a deceleration injury', 4, 'When aortic rupture is contained by the adventitia, a false (pseudo-) aneurysm may be found months or years later.'],
      ['An inflammatory condition that resembles the postpericardiotomy syndrome', 3, 'The post–cardiac injury syndrome is an inflammatory condition that resembles the postpericardiotomy syndrome.'],
      ['Survival depends on prompt defibrillation', 1, 'In commotio cordis the rhythm is ventricular fibrillation, so survival depends on prompt defibrillation.'],
      ['Generally fatal, yet up to 40% of patients are reported to reach a specialized trauma center alive', 0, 'Although generally fatal, up to 40% of patients with cardiac rupture have been reported to survive long enough to reach a specialized trauma center.'],
      ['Also called apical ballooning syndrome', 2, 'Takotsubo syndrome is also referred to as apical ballooning syndrome.'],
      ['The impact probably falls just before the peak of the T wave', 1, 'Commotio cordis probably results from an impact during the susceptible phase of repolarization, just before the peak of the T wave.'],
      ['Usually just above the aortic valve or at the site of the tethering ligamentum arteriosum', 4, 'This is the usual site of aortic rupture or transection, the most common vascular deceleration injury.']
    ];
    const items = raw.map((r) => ({ t: r[0], options: cats, ok: r[1], why: r[2] }));
    runQuiz('#w-syndromes .w-body', items, {
      group: 'Choose the syndrome',
      unit: 'Finding',
      good: 'Strong: you can tell the blunt-injury syndromes apart.',
      bad: 'Revisit the cards above, then try again.'
    });
  })();

  /* --------------------------------------------- penetrating walkthrough */
  (function penetrating() {
    const items = [
      {
        t: 'A man arrives with a stab wound to the chest, hypotension and signs of tamponade. What is the next step?',
        options: ['Immediate resuscitation (intubation, large-bore IV access) and immediate thoracotomy', 'Request a TTE and wait for the report', 'Pericardiocentesis as definitive therapy', 'Admit for observation'],
        ok: 0,
        why: 'Penetrating cardiac injury with hemodynamic instability is a surgical emergency: immediate resuscitative measures and immediate thoracotomy for pericardial drainage and repair.'
      },
      {
        t: 'A hemodynamically stable patient with a stab wound has a small pericardial effusion on echocardiography. What now?',
        options: ['Reassure: a small effusion is unimportant', 'Repeat the echocardiogram in a few weeks', 'Urgent surgical exploration', 'Pericardiocentesis alone, then discharge'],
        ok: 2,
        why: 'Hemodynamically stable patients in whom echocardiography reveals even a small pericardial effusion require urgent surgical exploration to evaluate for occult cardiac perforation.'
      },
      {
        t: 'A gunshot wound to the chest; the patient is stable and has no symptoms to suggest cardiac injury. What is the right approach?',
        options: ['No cardiac imaging: the patient is stable', 'TTE to look for pericardial effusion or hematoma', 'Wait for a murmur to appear', 'Discharge with outpatient review'],
        ok: 1,
        why: 'As many as 20% of such patients will have occult penetrating cardiac trauma; suspicion stays high irrespective of clinical stability, and TTE is performed in all of them.'
      },
      {
        t: 'During resuscitative thoracotomy the patient remains unstable. What may be required to perfuse the heart and brain preferentially?',
        options: ['Cross-clamping of the descending aorta', 'Stopping volume resuscitation', 'Pericardiocentesis', 'Waiting for echocardiography'],
        ok: 0,
        why: 'Occasionally, cross-clamping of the descending aorta is required to perfuse the heart and brain preferentially until hemodynamic stability can be achieved.'
      },
      {
        t: 'Three weeks after surviving a stab wound to the heart, a patient has a new murmur and heart failure. What is the likely mechanism and how is it confirmed?',
        options: ['Mitral or tricuspid regurgitation or an intracardiac shunt; echocardiography or cardiac catheterization', 'Commotio cordis; ECG', 'Takotsubo syndrome; coronary angiography only', 'Deconditioning; no tests'],
        ok: 0,
        why: 'Survivors may present days or weeks later with mitral or tricuspid regurgitation or an intracardiac shunt that was undetected at the time of injury; a suspected mechanical complication is confirmed by echocardiography or cardiac catheterization.'
      },
      {
        t: 'A survivor of penetrating cardiac injury develops constriction after pericardial hemorrhage. What may be required?',
        options: ['Surgical decortication', 'Pericardiocentesis repeated weekly', 'Telemetry for 24–48 h', 'Nothing: constriction does not occur'],
        ok: 0,
        why: 'In some survivors the pericardial hemorrhage predisposes to constriction (Chap. 281), which may require surgical decortication.'
      }
    ];
    runQuiz('#w-pen .w-body', items, {
      group: 'Choose the next step',
      unit: 'Scenario',
      good: 'Strong: you can sequence the care of penetrating cardiac injury.',
      bad: 'Reread the Treatment section above, then try again.'
    });
  })();

  /* -------------------------------------------- blunt disposition tool */
  (function triage() {
    const root = document.querySelector('#w-triage .w-body');
    if (!root) return;

    const groups = [
      { key: 'hemo', label: 'Hemodynamics', opts: [['stable', 'Stable'], ['unstable', 'Unstable']] },
      { key: 'ecg', label: 'ECG', opts: [['normal', 'Normal'], ['abnormal', 'Abnormal (incl. conduction disturbance)']] },
      { key: 'trop', label: 'Serial troponin', opts: [['normal', 'Normal'], ['high', 'Elevated']] },
      { key: 'echo', label: 'Echocardiogram', opts: [['none', 'Not done yet'], ['normal', 'Normal'], ['mech', 'Acute valvular insufficiency or myocardial rupture']] }
    ];
    const state = { hemo: 'stable', ecg: 'normal', trop: 'normal', echo: 'none' };

    root.innerHTML = '';
    const note = h('p', { class: 'w-note' }, 'Set the findings for a patient after blunt chest trauma. The tool applies the Treatment rules printed above.');
    root.append(note);
    const btnMap = {};
    groups.forEach((g) => {
      const row = h('div', { class: 'w-choices', role: 'group', 'aria-label': g.label });
      row.append(h('span', { class: 'w-note' }, g.label + ': '));
      btnMap[g.key] = g.opts.map((o) => {
        const b = h('button', { type: 'button', 'data-g': g.key, 'data-v': o[0], 'aria-pressed': o[0] === state[g.key] ? 'true' : 'false' }, o[1]);
        row.append(b);
        return b;
      });
      root.append(row);
    });
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const big = h('span', { class: 'w-big' });
    const txt = h('p', { style: 'margin:6px 0 0' });
    out.append(big, txt);
    root.append(out);

    function verdict() {
      const s = state;
      if (s.echo === 'mech') {
        return ['Urgent operative correction', 'Patients with mechanical complications (acute valvular insufficiency, myocardial rupture) require urgent operative correction.'];
      }
      if (s.hemo === 'unstable') {
        return ['TTE now; treat the specific injury', 'A transthoracic echocardiogram should be performed in all patients with suspected BCI, especially in those with hemodynamic instability; transesophageal echocardiography should be considered if adequate TTE images cannot be obtained. Treatment depends on the specific injury sustained.'];
      }
      if (s.ecg === 'normal' && s.trop === 'normal') {
        return ['Low risk: usually no cardiac admission', 'Hemodynamically stable patients with a normal ECG and normal serial troponin levels are at low risk for BCI and usually do not require hospital admission for cardiac issues. A normal troponin level at 6–8 h with a normal ECG essentially excludes BCI.'];
      }
      if (s.echo === 'none') {
        return ['Do a TTE', 'An abnormal ECG and/or elevated troponin makes a transthoracic echocardiogram essential in suspected BCI; the next step depends on what it shows. Transesophageal echocardiography should be considered if adequate TTE images cannot be obtained.'];
      }
      return ['24–48 h of telemetry', 'An abnormal ECG, including conduction disturbances, and/or elevated troponin with a normal echocardiogram usually warrants 24–48 h of telemetry monitoring. Other specific cardiac treatment is not usually required unless arrhythmias develop, as conduction disturbances are often transient.'];
    }
    function update() {
      const v = verdict();
      big.textContent = v[0];
      txt.textContent = v[1];
      Object.keys(btnMap).forEach((k) => {
        btnMap[k].forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === state[k] ? 'true' : 'false'));
      });
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-g]');
      if (!b) return;
      state[b.dataset.g] = b.dataset.v;
      update();
    });
    update();
  })();
});
