/* Widgets for ch279-s1: Multiple and Mixed Valvular Heart Disease.
   Five "choose the answer" tools share one engine; the masking explorer is custom.
   All logic and wording come from the chapter text. */
Site.ready(() => {
  'use strict';
  const h = Site.h;

  /* ------------------------------------------------ shared question engine */
  function runQuiz(mountId, items, noun) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root || !items.length) return;
    let i = 0;
    let score = 0;
    let done = false;

    function render() {
      root.textContent = '';
      if (i >= items.length) {
        const pct = items.length ? Math.round((score / items.length) * 100) : 0;
        root.append(
          h('div', { class: 'w-out', 'aria-live': 'polite' },
            h('span', { class: 'w-big' }, score + ' / ' + items.length),
            h('p', { class: 'w-note' }, pct + '% correct. Retry any you missed; each explanation comes from the chapter.')),
          h('button', { class: 'btn primary', type: 'button', onclick: () => { i = 0; score = 0; render(); } }, 'Start again'));
        return;
      }
      const it = items[i];
      done = false;
      const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: true });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true,
        onclick: () => { i += 1; render(); } }, i + 1 >= items.length ? 'See score' : 'Next ' + noun);
      const box = h('div', { class: 'w-choices stack', role: 'group', 'aria-label': 'Answer options' });
      it.options.forEach((txt, k) => {
        const btn = h('button', { type: 'button', 'aria-pressed': 'false' }, txt);
        btn.addEventListener('click', () => {
          if (done) return;
          done = true;
          const ok = k === it.answer;
          if (ok) score += 1;
          Array.from(box.children).forEach((b, j) => {
            b.disabled = true;
            if (j === it.answer) b.textContent = '✓ ' + it.options[j];
            else if (j === k) b.textContent = '✕ ' + it.options[j];
          });
          btn.setAttribute('aria-pressed', 'true');
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.why;
          next.hidden = false;
          next.focus();
        });
        box.append(btn);
      });
      root.append(
        h('p', { class: 'w-note' }, noun.charAt(0).toUpperCase() + noun.slice(1) + ' ' + (i + 1) + ' of ' + items.length),
        h('p', { style: 'font-weight:600;margin:0 0 10px' }, it.q),
        box, fb, next);
    }
    render();
  }

  /* ----------------------------------------------- 1. cause to lesion */
  runQuiz('w-causes', [
    { q: 'Mediastinal radiation years ago. Which valves, and which pattern?',
      options: ['Aortic, mitral and even tricuspid valves, most often with mixed stenosis and regurgitation', 'Pulmonic valve only, with pure stenosis', 'Mitral prolapse only', 'Aortic regurgitation only'], answer: 0,
      why: 'Mediastinal radiation may result in aortic, mitral, and even tricuspid valve disease, most often with mixed stenosis and regurgitation.' },
    { q: 'Carcinoid heart disease. Which valves?',
      options: ['Aortic and mitral', 'Mitral only', 'Tricuspid and/or pulmonic, with mixed lesions', 'Aortic only'], answer: 2,
      why: 'Carcinoid heart disease may cause mixed lesions of either or both the tricuspid and pulmonic valves.' },
    { q: 'Ergotamines, or the previously used fenfluramine with phentermine. Which valves, and how common?',
      options: ['Tricuspid and pulmonic, commonly', 'Aortic and/or mitral, rarely', 'Pulmonic only, commonly', 'Mitral only, as pure stenosis'], answer: 1,
      why: 'These can rarely result in mixed lesions of the aortic and/or mitral valve.' },
    { q: 'Marfan syndrome. Which combination?',
      options: ['TS and TR', 'AS from calcification and MS', 'Pulmonic stenosis and regurgitation', 'AR from aortic root dilation with MR from mitral valve prolapse'], answer: 3,
      why: 'Patients with Marfan syndrome may have both AR from aortic root dilation and MR due to mitral valve prolapse.' },
    { q: 'Aortic valve endocarditis reaches the mitral apparatus. By which routes?',
      options: ['Abscess formation with contiguous spread via the intervalvular fibrosa, or “drop metastases” onto the anterior mitral leaflet', 'Only through the pulmonary veins', 'Through the tricuspid annulus', 'Only by embolism to the posterior leaflet'], answer: 0,
      why: 'Aortic valve IE may secondarily involve the mitral apparatus either by abscess formation and contiguous spread via the intervalvular fibrosa or by “drop metastases” from the aortic leaflets onto the anterior leaflet of the mitral valve.' },
    { q: 'Severe mitral annular calcification. What does it produce?',
      options: ['Pure stenosis only', 'Regurgitation (decreased annular shortening in systole) and mild or moderate stenosis (calcification extending onto the leaflets)', 'Pure severe stenosis from commissural fusion', 'Tricuspid regurgitation only'], answer: 1,
      why: 'Severe MAC can result in regurgitation due to decreased annular shortening during systole and mild or moderate stenosis caused by extension of the calcification onto the leaflets.' },
    { q: 'A bicuspid aortic valve. What else comes with mixed stenosis and regurgitation?',
      options: ['Mitral stenosis', 'Aortic aneurysm disease and a predisposition to aortic dissection', 'Tricuspid prolapse only', 'Constrictive pericarditis'], answer: 1,
      why: 'Bicuspid aortic valve disease can result in mixed stenosis and regurgitation and is also associated with aortic aneurysm disease and a predisposition to aortic dissection.' },
    { q: 'Prolapse of mitral, aortic and tricuspid valves with no identifiable connective tissue disorder. What process is named?',
      options: ['Carcinoid plaque', 'Radiation fibrosis', 'Rheumatic commissural fusion', 'Myxomatous degeneration'], answer: 3,
      why: 'Myxomatous degeneration causing prolapse of multiple valves (mitral, aortic, tricuspid) can also occur in the absence of an identifiable connective tissue disorder.' }
  ], 'question');

  /* ----------------------------------------- 3. dominant lesion or trap */
  const DOM = ['Points to regurgitation as dominant', 'Points to stenosis as dominant', 'Overestimates stenosis or is unreliable: a measurement trap'];
  runQuiz('w-dominant', [
    { q: 'Mixed aortic or mitral disease: the LV is dilated.', options: DOM, answer: 0,
      why: 'When AR or MR is the dominant lesion, the LV is dilated.' },
    { q: 'Mixed aortic or mitral disease: LV chamber size is normal or small.', options: DOM, answer: 1,
      why: 'When AS or MS predominates, LV chamber size will be normal or small.' },
    { q: 'Mixed AS and AR with preserved LV function: the Doppler gradient is higher than the planimetered orifice predicts.', options: DOM, answer: 2,
      why: 'Transvalvular systolic flow velocities are augmented with AR, so the Doppler-derived gradient is higher than expected for the true orifice size.' },
    { q: 'Mixed AS and AR: the systolic murmur is louder than the orifice size would predict.', options: DOM, answer: 2,
      why: 'The intensity of the systolic murmur is elevated to values higher than expected for the true orifice, because AR augments systolic flow.' },
    { q: 'Severe MR with a high peak mitral Doppler E wave velocity: how much does it tell you about associated MS?', options: DOM, answer: 2,
      why: 'The E wave is increased in severe MR by enhanced early diastolic flow and may not accurately reflect the contribution to LA hypertension from any associated MS.' },
    { q: 'Valve area by the Gorlin formula, uncorrected, in mixed aortic valve disease.', options: DOM, answer: 2,
      why: 'The Gorlin formula relies on forward CO and the mean gradient and is not accurate in mixed aortic valve disease unless corrected.' }
  ], 'finding');

  /* -------------------------------------------------- 4. murmur matcher */
  runQuiz('w-murmur', [
    { q: 'Mid-systolic crescendo-decrescendo murmur at the second right interspace plus a blowing decrescendo diastolic murmur along the left sternal edge.',
      options: ['Mixed MS and MR', 'Mixed AS and AR', 'TS and TR', 'PDA'], answer: 1,
      why: 'These are the characteristic murmurs of AS and AR, respectively.' },
    { q: 'Blowing holosystolic murmur and a mid-diastolic rumble (with or without an opening snap) best heard at the apex, with an irregularly irregular rhythm.',
      options: ['MS and MR, with AF likely', 'AS and AR', 'Ruptured sinus of Valsalva aneurysm', 'Pulmonic stenosis'], answer: 0,
      why: 'These are the expected findings of isolated MS and MR; an irregularly irregular rhythm would likely signify AF.' },
    { q: 'A continuous murmur heard best to the left of the upper sternum.',
      options: ['Ruptured sinus of Valsalva aneurysm', 'Mixed AS and AR', 'Patent ductus arteriosus', 'TS'], answer: 2,
      why: 'The murmur associated with a PDA is heard best to the left of the upper sternum.' },
    { q: 'A continuous murmur first appreciated after an episode of acute chest pain.',
      options: ['Patent ductus arteriosus', 'Ruptured sinus of Valsalva aneurysm', 'Mixed AS and AR', 'MS and MR'], answer: 1,
      why: 'The continuous murmur of a ruptured sinus of Valsalva aneurysm is often first appreciated after an episode of acute chest pain.' },
    { q: 'In suspected mixed aortic valve disease the systolic murmur extends through S2. How does that fit?',
      options: ['It fits mixed AS and AR', 'It does not fit: the systolic murmur should end before S2, so consider a continuous murmur', 'It proves severe AS', 'It excludes AR'], answer: 1,
      why: 'With mixed aortic valve disease the systolic murmur should end before, and not envelope or extend through, S2. A PDA or ruptured sinus of Valsalva aneurysm causes a continuous murmur.' },
    { q: 'A young adult with mixed congenital AS and AR has no early ejection click. What does that tell you?',
      options: ['Bicuspid aortic valve is excluded', 'Nothing decisive: the click is often absent in congenital mixed AS and AR', 'The AR must be acute', 'MS must be present'], answer: 1,
      why: 'An early ejection click usually defines bicuspid aortic valve disease in young adults but is often not present in patients with congenital mixed AS and AR.' },
    { q: 'Findings with TS and TR compared with left-sided MS and MR.',
      options: ['Identical, with no change on respiration', 'They mimic MS and MR, save for the expected changes in the murmurs with respiration', 'Murmurs are always continuous', 'Only a prolonged y descent is found'], answer: 1,
      why: 'Findings with TS and TR would mimic those of left-sided MS and MR, save for the expected changes in the murmurs with respiration.' }
  ], 'finding');

  /* ------------------------------------------- 5. which test answers it */
  runQuiz('w-tests', [
    { q: 'Which is the most commonly used imaging modality for diagnosing and characterizing multiple or mixed valve disease?',
      options: ['TTE', 'Cardiac CT', 'Contrast ventriculography', 'CMR'], answer: 0,
      why: 'TTE is the most commonly used imaging modality and may often demonstrate findings not clinically suspected.' },
    { q: 'You need more accurate assessment of mitral valve anatomy, or IE is thought responsible. What test?',
      options: ['Chest x-ray', 'Exercise test', 'TEE', 'ECG'], answer: 2,
      why: 'TEE may sometimes be required for more accurate assessment of valve anatomy (specifically the mitral valve) and when IE is considered responsible.' },
    { q: 'The patient’s functional limitation is not explained by the TTE at rest. What is useful?',
      options: ['Exercise testing, with or without echocardiography', 'Repeat chest x-ray', 'Contrast ventriculography', 'Stop investigating'], answer: 0,
      why: 'Exercise testing can be useful when the degree of functional limitation reported is not adequately explained by findings on resting TTE.' },
    { q: 'Echocardiography is suboptimal and you need additional anatomic and physiologic information. What test, and what is its limit?',
      options: ['Cardiac CT, which cannot show calcium', 'CMR, which is less well suited to valve morphology', 'Chest x-ray, which is best for morphology', 'ECG, which is best for anatomy'], answer: 1,
      why: 'CMR can provide additional information when echocardiography proves suboptimal but is less well suited to the evaluation of valve morphology.' },
    { q: 'Planning transcatheter valve implantation, or assessing intracardiac structures in complicated IE. What test?',
      options: ['Chest x-ray', 'Resting ECG', 'Right heart catheterization only', 'Cardiac CT'], answer: 3,
      why: 'Cardiac CT has been used to assess intracardiac structures in complicated IE and is invaluable in planning for transcatheter valve implantation.' },
    { q: 'You want a noninvasive look at coronary anatomy before surgery or transcatheter intervention.',
      options: ['Coronary CT angiography', 'Great vessel angiography', 'Contrast ventriculography', 'Chest x-ray'], answer: 0,
      why: 'Coronary CT angiography provides a noninvasive alternative for the assessment of coronary artery anatomy.' },
    { q: 'A symptomatic patient has a discrepancy between clinical and noninvasive findings.',
      options: ['Reassure', 'Repeat the ECG', 'Right and left heart catheterization (strongly recommended)', 'Chest x-ray only'], answer: 2,
      why: 'Invasive hemodynamic evaluation is strongly recommended in this situation; attention to accurate CO assessment is essential, and PA pressures and PVR can help in advanced mitral and tricuspid disease.' },
    { q: 'A frontal chest x-ray shows an enlarged azygos vein. What does it indicate?',
      options: ['LA enlargement', 'RA hypertension', 'Aortic root dilation', 'Kerley B lines'], answer: 1,
      why: 'An enlarged azygos vein in the frontal projection indicates RA hypertension. Kerley B lines reflect increasing LA and pulmonary venous hypertension.' }
  ], 'question');

  /* ---------------------------------------------- 6. choose the next step */
  runQuiz('w-plan', [
    { q: 'Severe AS with mild AR. How are intervention indications set?',
      options: ['By a special combined algorithm', 'They are straightforward and follow those for AS (Chap. 272)', 'They follow those for AR', 'Intervention is not considered'], answer: 1,
      why: 'With a clear, dominant lesion, indications for intervention are straightforward and follow those recommended for that lesion, here AS.' },
    { q: 'Rheumatic MS with moderate or severe MR is being considered for percutaneous mitral balloon commissurotomy.',
      options: ['Proceed with PMBC', 'PMBC is contraindicated', 'Add pulmonary vasodilators and proceed', 'Perform tricuspid repair first'], answer: 1,
      why: 'The presence of moderate or severe MR in patients with rheumatic MS is a contraindication to PMBC.' },
    { q: 'Left-sided valve surgery is planned, with moderate or severe secondary TR and a tricuspid annulus above 40 mm.',
      options: ['Leave the tricuspid valve and reoperate if TR progresses', 'Repair the tricuspid valve at the same operation, usually with an annuloplasty ring', 'Replace the tricuspid valve in every case', 'Give pulmonary vasodilators'], answer: 1,
      why: 'Repair is now commonplace, particularly if the annulus is >40 mm; it adds little time but may increase heart block and pacemaker need. Later reoperation for progressive TR has a relatively high perioperative mortality risk.' },
    { q: 'Surgical AVR for AS in a patient with moderate or severe secondary MR.',
      options: ['Never touch the mitral valve', 'Most surgeons repair the mitral valve at the time of AVR', 'Always give pulmonary vasodilators', 'Cancel AVR'], answer: 1,
      why: 'Most surgeons perform mitral valve repair of moderate-to-severe or severe secondary MR at the time of surgical AVR, usually with acceptable risk.' },
    { q: 'Severe AS and severe primary or secondary MR, with prohibitive or high surgical risk.',
      options: ['Double valve replacement surgery', 'Transcatheter treatment of both, with an edge-to-edge clip for the MR', 'Medical therapy only', 'PMBC'], answer: 1,
      why: 'Transcatheter management of both lesions has been undertaken with increasing frequency in appropriately selected patients; in selected patients TAVI and clip repair can be done during the same procedure.' },
    { q: 'Severe disease at one valve with moderate disease at the other, and surgery planned. What is the usual logic, and what is the cost?',
      options: ['Replace only the severe valve, because double replacement carries no extra risk', 'Double valve replacement to avoid later reoperation, accepting a significantly higher perioperative mortality than single valve replacement', 'Never operate', 'Transcatheter only'], answer: 1,
      why: 'Double valve replacement is usually performed for severe disease at both locations and for severe plus moderate disease, to avoid the hazards of reoperation for progressive disease of the unoperated valve; the operation should be carefully considered because of the higher perioperative risk.' },
    { q: 'New AF in moderate mitral disease precipitates heart failure in a patient with severe, previously asymptomatic AS. What fits the chapter?',
      options: ['The aortic lesion is irrelevant', 'Manage by the dominant lesion’s recommendations, treat congestion with diuretics, and anticoagulate for AF', 'Start pulmonary vasodilators', 'Observe only'], answer: 1,
      why: 'AF can precipitate heart failure in this setting. Medical therapies are limited and include diuretics for congestion and anticoagulation to prevent stroke and thromboembolism in AF.' },
    { q: 'Systemic hypertension in a patient with a left-sided regurgitant lesion.',
      options: ['Ignore it', 'Treat it, because it may aggravate the regurgitation, but start and titrate carefully', 'Avoid all blood pressure drugs', 'Use pulmonary vasodilators instead'], answer: 1,
      why: 'Blood pressure–lowering medications may be needed because systemic hypertension may aggravate left-sided regurgitant valve lesions, but they should be initiated and titrated carefully.' }
  ], 'scenario');

  /* ------------------------------------------------ 2. masking explorer */
  (function masking() {
    const root = document.querySelector('#w-mask .w-body');
    if (!root) return;
    const LESION = {
      none: { label: 'No more proximal lesion', status: 'Not masked in this model',
        text: 'Nothing proximal is limiting flow here, so the aortic lesion shows its own hemodynamic derangements.' },
      mitral: { label: 'Mitral valve disease', status: 'Masked (aortic lesion looks less severe)',
        text: 'The reduction in CO imposed by the mitral valve disease decreases the magnitude of the hemodynamic derangements related to the aortic valve lesion (stenotic, regurgitant, or both). With falling CO, transaortic valve flows decline, masking the potential severity of the aortic lesion.' },
      tricuspid: { label: 'Progressive tricuspid valve disease', status: 'Masked (mitral and aortic severity underestimated)',
        text: 'As CO falls with progressive tricuspid valve disease, the severity of any associated mitral or aortic disease can be underestimated. Findings of advanced right heart failure (for example ascites and edema) predominate.' }
    };
    let lesion = 'mitral';
    let af = false;
    let pvd = false;

    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'More proximal lesion' });
    Object.keys(LESION).forEach((k) => {
      const b = h('button', { type: 'button', 'aria-pressed': k === lesion ? 'true' : 'false', 'data-k': k }, LESION[k].label);
      b.addEventListener('click', () => { lesion = k; paint(); });
      choices.append(b);
    });
    const afBtn = h('button', { type: 'button', 'aria-pressed': 'false' }, 'AF develops');
    const pvdBtn = h('button', { type: 'button', 'aria-pressed': 'false' }, 'Reactive pulmonary vascular disease');
    afBtn.addEventListener('click', () => { af = !af; paint(); });
    pvdBtn.addEventListener('click', () => { pvd = !pvd; paint(); });
    const toggles = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Added complications' }, afBtn, pvdBtn);
    const status = h('div', { style: 'font-weight:650' });
    const detail = h('div', { class: 'w-note', style: 'margin:6px 0 0' });
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' }, status, detail);

    function paint() {
      Array.from(choices.children).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === lesion ? 'true' : 'false'));
      afBtn.setAttribute('aria-pressed', af ? 'true' : 'false');
      pvdBtn.setAttribute('aria-pressed', pvd ? 'true' : 'false');
      const L = LESION[lesion];
      let s = 'Distal lesion: ' + L.status;
      const parts = [L.text];
      if (af) {
        if (lesion === 'mitral') {
          s = 'Distal lesion: unmasked suddenly';
          parts.push('The development of AF during the course of MS can lead to sudden worsening in a patient whose aortic valve disease was not previously felt to be significant. The loss of atrial systole may result in a critical reduction in CO, a rise in LA and LV diastolic pressures, and a further deleterious increase in heart rate.');
        } else if (lesion === 'none') {
          parts.push('The presence of AF in patients with aortic valve disease may be a clue to the presence of previously unsuspected mitral valve disease in the appropriate context.');
        } else {
          parts.push('Palpitations may signify AF and identify mitral valve disease as an important component of the clinical presentation, even when not previously suspected.');
        }
      }
      if (pvd) {
        parts.push('The development of reactive pulmonary vascular disease, sometimes referred to as a “secondary obstructive lesion in series,” can impose an additional challenge in these settings.');
      }
      status.textContent = s;
      detail.textContent = parts.join(' ');
    }
    root.append(h('p', { class: 'w-note' }, 'Pick the more proximal lesion, then add complications and read what happens to the more distal lesion.'), choices, toggles, out);
    paint();
  })();
});
