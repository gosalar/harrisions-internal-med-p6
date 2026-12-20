/* Widgets for ch246-s1: Physical Examination of the Cardiovascular System.
   Numbers and logic come from the book chapter; every lookup is guarded. */
Site.ready(() => {
  'use strict';
  const esc = Site.esc;
  const q = (sel, r) => (r || document).querySelector(sel);
  const qa = (sel, r) => Array.from((r || document).querySelectorAll(sel));
  const num = (v, lo, hi, dflt) => {
    let n = Number(v);
    if (!isFinite(n)) n = dflt;
    return Math.max(lo, Math.min(hi, n));
  };
  const fix = (n, d) => (isFinite(n) ? n.toFixed(d) : '0');

  /* ------------------------------------------------ generic "match the finding" sorter */
  function mountMatch(id, items, noun) {
    const root = q('#' + id + ' .w-body');
    if (!root || !items.length) return;
    const n = items.length;
    let i = 0, score = 0, answered = false;

    function options(it, k) {
      const arr = it.d.slice(0, 3);
      arr.splice((k * 3 + 1) % 4, 0, it.a);
      return arr;
    }

    function render() {
      if (i >= n) {
        const pct = Math.round(score / n * 100);
        root.innerHTML =
          '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + n + '</span>' +
          '<p class="w-note">' + pct + '% correct. Read the feedback of any item you missed, then try again.</p></div>' +
          '<div class="wm-actions"><button type="button" class="btn primary" data-act="again">Start again</button></div>';
        const b = q('[data-act="again"]', root);
        if (b) b.addEventListener('click', () => { i = 0; score = 0; render(); });
        return;
      }
      const it = items[i];
      const opts = options(it, i);
      answered = false;
      root.innerHTML =
        '<div class="wm-top"><span class="w-note">' + esc(noun) + ' ' + (i + 1) + ' of ' + n + '</span>' +
        '<span class="w-note">Score ' + score + '</span></div>' +
        '<div class="meter" aria-hidden="true" style="margin:6px 0 10px"><i style="width:' + Math.round(i / n * 100) + '%"></i></div>' +
        '<p class="wm-q">' + esc(it.p) + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose one answer">' +
        opts.map((o, k) => '<button type="button" data-k="' + k + '">' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<div class="wm-actions"><button type="button" class="btn primary" data-act="next" hidden>' + (i + 1 === n ? 'See score' : 'Next') + '</button></div>';
      const fb = q('.w-feedback', root);
      const nxt = q('[data-act="next"]', root);
      const btns = qa('.w-choices button', root);
      btns.forEach((b) => b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const k = Number(b.dataset.k);
        const ok = opts[k] === it.a;
        if (ok) score += 1;
        btns.forEach((x) => {
          x.disabled = true;
          if (opts[Number(x.dataset.k)] === it.a) x.setAttribute('aria-pressed', 'true');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: the answer is ' + it.a + '. ') + it.why;
        if (nxt) { nxt.hidden = false; nxt.focus(); }
      }));
      if (nxt) nxt.addEventListener('click', () => { i += 1; render(); });
    }
    render();
  }

  mountMatch('w-signs', [
    { p: 'Cyanosis of the toes but not the fingers.', a: 'Large PDA with pulmonary hypertension and right-to-left shunting at the great vessel level', d: ['Hemochromatosis', 'Marfan syndrome', 'Superior vena cava syndrome'], why: 'Differential cyanosis affects the lower but not the upper extremities.' },
    { p: 'Xanthomas in the palmar creases.', a: 'Type III hyperlipoproteinemia', d: ['Pseudoxanthoma elasticum', 'Hemochromatosis', 'Tangier disease'], why: 'Palmar crease xanthomas are specific for type III hyperlipoproteinemia.' },
    { p: 'Leathery, cobblestoned skin in the axilla and neck creases, with angioid streaks on funduscopic examination.', a: 'Pseudoxanthoma elasticum', d: ['Type III hyperlipoproteinemia', 'Sarcoidosis', 'Relapsing polychondritis'], why: 'It is a disease associated with premature atherosclerosis.' },
    { p: 'An unusually tan or bronze skin color in a patient with systolic heart failure.', a: 'Hemochromatosis', d: ['Sarcoidosis', 'Marfan syndrome', 'Pseudoxanthoma elasticum'], why: 'It may suggest hemochromatosis as the cause of the associated systolic heart failure.' },
    { p: 'Lupus pernio and erythema nodosum in a patient with dilated cardiomyopathy and heart block, intraventricular conduction delay, or ventricular tachycardia.', a: 'Sarcoidosis', d: ['Hemochromatosis', 'Osler’s nodes of endocarditis', 'Pseudoxanthoma elasticum'], why: 'These cutaneous manifestations may suggest sarcoidosis as the cause.' },
    { p: 'Bifid uvula.', a: 'Loeys-Dietz syndrome', d: ['Marfan syndrome', 'Tangier disease', 'Holt-Oram syndrome'], why: 'Bifid uvula has been described in patients with Loeys-Dietz syndrome.' },
    { p: 'Orange tonsils.', a: 'Tangier disease', d: ['Loeys-Dietz syndrome', 'Relapsing polychondritis', 'Type III hyperlipoproteinemia'], why: 'Orange tonsils are characteristic of Tangier disease.' },
    { p: 'Dusky, slightly cyanotic head and neck with grossly elevated venous pressure and no visible pulsations.', a: 'Superior vena cava syndrome', d: ['Severe tricuspid regurgitation', 'Large PDA with pulmonary hypertension and right-to-left shunting at the great vessel level', 'Hemochromatosis'], why: 'A diagnosis of superior vena cava syndrome should be entertained.' },
    { p: 'Severe kyphosis with compensatory lumbar, pelvic, and knee flexion.', a: 'Ankylosing spondylitis (listen for aortic regurgitation)', d: ['Marfan syndrome', 'Relapsing polychondritis', 'Sarcoidosis'], why: 'It should prompt careful auscultation for a murmur of aortic regurgitation.' },
    { p: 'Systolic pulsations over the liver.', a: 'Severe tricuspid regurgitation', d: ['Superior vena cava syndrome', 'Osler’s nodes of endocarditis', 'Ankylosing spondylitis (listen for aortic regurgitation)'], why: 'Systolic pulsations over the liver signify severe tricuspid regurgitation (TR).' },
    { p: 'Tender, raised nodules on the pads of the fingers or toes.', a: 'Osler’s nodes of endocarditis', d: ['Severe tricuspid regurgitation', 'Holt-Oram syndrome', 'Relapsing polychondritis'], why: 'Janeway lesions, by contrast, are nontender, slightly raised hemorrhagic lesions on the palms and soles.' },
    { p: 'An unopposable, “fingerized” thumb.', a: 'Holt-Oram syndrome', d: ['Marfan syndrome', 'Loeys-Dietz syndrome', 'Sarcoidosis'], why: 'Patients with Marfan syndrome instead may have arachnodactyly and positive wrist and thumb signs.' },
    { p: 'Inflamed pinna and, in later stages, a saddle-nose deformity from destruction of nasal cartilage.', a: 'Relapsing polychondritis', d: ['Tangier disease', 'Loeys-Dietz syndrome', 'Ankylosing spondylitis (listen for aortic regurgitation)'], why: 'Granulomatosis with polyangiitis can also lead to a saddle-nose deformity.' },
    { p: 'High-arched palate, arachnodactyly, and positive wrist and thumb signs.', a: 'Marfan syndrome', d: ['Holt-Oram syndrome', 'Loeys-Dietz syndrome', 'Ankylosing spondylitis (listen for aortic regurgitation)'], why: 'A high-arched palate is a feature of Marfan syndrome and other connective tissue disease syndromes.' }
  ], 'Finding');

  mountMatch('w-pulse', [
    { p: 'A weak and delayed carotid pulse.', a: 'Severe aortic stenosis (pulsus parvus et tardus)', d: ['Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', 'Hypertrophic obstructive cardiomyopathy (bifid pulse)', 'Dicrotic pulse'], why: 'A weak and delayed pulse defines severe aortic stenosis (AS).' },
    { p: 'A sharp carotid rise with rapid fall-off.', a: 'Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', d: ['Severe aortic stenosis (pulsus parvus et tardus)', 'Hypertrophic obstructive cardiomyopathy (bifid pulse)', 'Pulsus alternans'], why: 'With chronic severe AR the carotid upstroke has a sharp rise and rapid fall-off; some patients with advanced AR may have a bifid or bisferiens pulse.' },
    { p: 'Two systolic peaks: a rapid upstroke to the first (percussion wave), then a slower rise to the second (tidal wave).', a: 'Hypertrophic obstructive cardiomyopathy (bifid pulse)', d: ['Severe aortic stenosis (pulsus parvus et tardus)', 'Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', 'Dicrotic pulse'], why: 'Figure 246-2D: bisferiens pulse in HOCM.' },
    { p: 'A carotid tracing with one peak in systole and one in diastole after the dicrotic notch.', a: 'Dicrotic pulse', d: ['Hypertrophic obstructive cardiomyopathy (bifid pulse)', 'Pulsus paradoxus', 'Pulsus alternans'], why: 'This waveform may be seen in patients with sepsis or during intraaortic balloon counterpulsation with inflation just after the dicrotic notch.' },
    { p: 'A fall in systolic pressure >10 mmHg with inspiration.', a: 'Pulsus paradoxus', d: ['Pulsus alternans', 'Dicrotic pulse', 'Severe aortic stenosis (pulsus parvus et tardus)'], why: 'It is seen in pericardial tamponade, massive pulmonary embolism, hemorrhagic shock, severe obstructive lung disease and tension pneumothorax.' },
    { p: 'Beat-to-beat variability of pulse amplitude in a regular rhythm, independent of respiration; every other phase I Korotkoff sound is audible.', a: 'Pulsus alternans', d: ['Pulsus paradoxus', 'Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', 'Dicrotic pulse'], why: 'It is seen with severe LV systolic dysfunction; with T-wave alternans the risk for an arrhythmic event appears to be increased.' },
    { p: 'A bifid pulse whose second pulse is diastolic in timing.', a: 'Intraaortic balloon counterpulsation', d: ['Hypertrophic obstructive cardiomyopathy (bifid pulse)', 'Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', 'Pulsus alternans'], why: 'A bifid pulse is easily appreciated in patients on IABP.' },
    { p: 'A slow, notched or interrupted carotid upstroke with a thrill or shudder.', a: 'Anacrotic pulse (aortic stenosis)', d: ['Chronic severe aortic regurgitation (Corrigan’s or water-hammer pulse)', 'Pulsus alternans', 'Dicrotic pulse'], why: 'Some patients with AS may have this anacrotic pulse in addition to a weak and delayed pulse.' }
  ], 'Pulse');

  mountMatch('w-palp', [
    { p: 'Leftward and downward displacement of an enlarged apex beat.', a: 'Enlargement of the LV cavity', d: ['Pressure overload', 'Right ventricular pressure overload', 'Large LV aneurysm'], why: 'Enlargement of the LV cavity is manifested by this displacement.' },
    { p: 'A sustained apex beat.', a: 'Pressure overload, as in AS or chronic hypertension', d: ['Enlargement of the LV cavity', 'Right ventricular pressure or volume overload', 'Rapid early filling wave'], why: 'A sustained apex beat is a sign of pressure overload.' },
    { p: 'A palpable presystolic impulse.', a: 'S4: reduced LV compliance with forceful atrial contribution', d: ['S3: rapid early filling wave', 'Enlargement of the LV cavity', 'HOCM (very rarely)'], why: 'It corresponds to the fourth heart sound (S4).' },
    { p: 'A palpable third sound, even when the gallop is not audible.', a: 'S3: rapid early filling wave in heart failure', d: ['S4: reduced LV compliance with forceful atrial contribution', 'Pressure overload, as in AS or chronic hypertension', 'Large LV aneurysm'], why: 'A palpable S3 is indicative of a rapid early filling wave in patients with heart failure.' },
    { p: 'An ectopic impulse, discrete from the apex beat and often dyskinetic.', a: 'Large LV aneurysm', d: ['Enlargement of the LV cavity', 'HOCM (very rarely)', 'Right ventricular pressure or volume overload'], why: 'A large LV aneurysm may sometimes be palpable in this way.' },
    { p: 'A triple cadence beat at the apex (palpable S4 plus the two components of the bisferiens systolic pulse).', a: 'HOCM (very rarely)', d: ['S4: reduced LV compliance with forceful atrial contribution', 'Large LV aneurysm', 'Pressure overload, as in AS or chronic hypertension'], why: 'HOCM may very rarely cause this.' },
    { p: 'A sternal lift.', a: 'Right ventricular pressure or volume overload', d: ['Enlargement of the LV cavity', 'Pressure overload, as in AS or chronic hypertension', 'Ascending aortic aneurysm'], why: 'TR (cv waves in the jugular venous pulse) and/or pulmonary arterial hypertension (a loud single or palpable P2) would be confirmatory.' },
    { p: 'A visible right upper parasternal pulsation.', a: 'Ascending aortic aneurysm', d: ['Right ventricular pressure or volume overload', 'Large LV aneurysm', 'Enlargement of the LV cavity'], why: 'It may be suggestive of ascending aortic aneurysm disease.' },
    { p: 'A palpable systolic or diastolic thrill.', a: 'Turbulent, high-velocity blood flow', d: ['Rapid early filling wave', 'Pressure overload, as in AS or chronic hypertension', 'Large LV aneurysm'], why: 'Their locations help identify the origin of heart murmurs.' }
  ], 'Finding');

  mountMatch('w-tech', [
    { p: 'A standard cuff is too small for a patient’s large arm. What does this do to the reading?', a: 'Marked overestimation of true blood pressure', d: ['Underestimation of true blood pressure', 'No change if the arm is at heart level', 'Only the diastolic pressure is affected'], why: 'A common source of error is an inappropriately small cuff. An inappropriately large cuff results in underestimation.' },
    { p: 'The patient walks in, sits down and is measured at once. What should change?', a: 'Allow 5–10 min of relaxation first', d: ['Measure standing instead', 'Measure at the radial artery instead', 'Nothing: the seated position is enough'], why: 'Measure seated, with the arm at the level of the heart, the feet on the floor and the back supported, after 5–10 min of relaxation.' },
    { p: 'The cuff is inflated only to the expected systolic pressure. How high should it go?', a: '30 mmHg above the expected systolic pressure', d: ['10 mmHg above the expected systolic pressure', '20 mmHg above the expected diastolic pressure', 'The same fixed pressure in every patient'], why: 'The cuff should be inflated to 30 mmHg above the expected systolic pressure.' },
    { p: 'The cuff pressure is let down at 10 mmHg/s. What is the correct rate?', a: '2–3 mmHg/s', d: ['5–6 mmHg/s', '8–9 mmHg/s', 'As fast as the valve allows'], why: 'The pressure should be released at a rate of 2–3 mmHg/s.' },
    { p: 'The patient is supine with the arm lying flat on the bed. What should you do?', a: 'Raise the arm to the level of the mid-right atrium', d: ['Let the arm hang below the bed', 'Raise the arm above the head', 'Use a larger cuff'], why: 'In the supine position the arm should be raised to bring it to the level of the mid-right atrium.' },
    { p: 'In chronic, severe AR the diastolic pressure reads 0 mmHg. What do you record?', a: 'Both the phase IV and phase V Korotkoff sounds', d: ['The phase V sound only', 'The systolic pressure only', 'The phase I sound twice'], why: 'Enhanced diastolic “run-off” can give a very low (even 0 mmHg) diastolic pressure in chronic, severe AR or a large arteriovenous fistula.' }
  ], 'Reading');

  /* ------------------------------------------------------------ JVP height + converter */
  (function () {
    const root = q('#w-jvp .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="jv-d">Top of the venous pulsation above the sternal angle</label><output for="jv-d" id="jv-d-out">3.0 cm</output>' +
      '<input id="jv-d" type="range" min="0" max="12" step="0.5" value="3"></div>' +
      '<div class="w-row"><label for="jv-ang">Elevation of the patient</label>' +
      '<select id="jv-ang" class="w-select"><option value="30" selected>30°</option><option value="45">45°</option><option value="60">60°</option></select></div>' +
      '<label class="w-check"><input type="checkbox" id="jv-clav"><span>Venous pulsations are seen above the clavicle with the patient sitting</span></label>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="jv-big">3.0 cm</span>' +
      '<div id="jv-cat" style="font-weight:650;margin-top:2px"></div><p class="w-note" id="jv-why" style="margin:6px 0 0"></p></div></div>' +
      '<hr style="margin:16px 0;border:0;border-top:1px solid var(--line)">' +
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="jv-cm">Bedside CVP estimate in centimeters of water</label><output for="jv-cm" id="jv-cm-out">10.0 cmH₂O</output>' +
      '<input id="jv-cm" type="range" min="0" max="30" step="0.5" value="10"></div>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="jv-mm">7.4</span> mmHg' +
      '<p class="w-note" style="margin:6px 0 0">1.36 cmH₂O = 1.0 mmHg: convert before comparing with accepted hemodynamic norms.</p></div></div>';
    const d = q('#jv-d', root), ang = q('#jv-ang', root), clav = q('#jv-clav', root);
    const cm = q('#jv-cm', root);
    if (!d || !ang || !clav || !cm) return;
    function upd() {
      const v = num(d.value, 0, 12, 3);
      const a = num(ang.value, 30, 60, 30);
      q('#jv-d-out', root).textContent = fix(v, 1) + ' cm';
      q('#jv-big', root).textContent = fix(v, 1) + ' cm';
      let cat, why;
      if (clav.checked) {
        cat = 'Clearly abnormal';
        why = 'Venous pulsations above the clavicle in the sitting position are clearly abnormal, as the distance between the clavicle and the right atrium is at least 10 cm.';
      } else if (a !== 30) {
        cat = 'Cut-off given for 30° only';
        why = 'The book’s abnormal distance (>4.5 cm) is for 30° elevation. The actual distance between the mid-right atrium and the angle of Louis varies considerably with body size and with the angle (30°, 45° or 60°).';
      } else if (v > 4.5) {
        cat = 'Abnormal: >4.5 cm at 30°';
        why = 'The sternal angle leads to systematic underestimation of CVP, so use it to tell a normal from an elevated CVP rather than to semiquantify. If elevated pressure is suspected in the semisupine position, sit the patient with the legs dangling below the bedside.';
      } else {
        cat = 'Not above 4.5 cm at 30°';
        why = 'A distance >4.5 cm at 30° is considered abnormal. If an elevated pressure is still suspected in the semisupine position, sit the patient with the legs dangling below the bedside.';
      }
      q('#jv-cat', root).textContent = cat;
      q('#jv-why', root).textContent = why;
      const c = num(cm.value, 0, 30, 10);
      q('#jv-cm-out', root).textContent = fix(c, 1) + ' cmH₂O';
      q('#jv-mm', root).textContent = fix(c / 1.36, 1);
    }
    [d, ang, clav, cm].forEach((e) => { e.addEventListener('input', upd); e.addEventListener('change', upd); });
    upd();
  })();

  /* ------------------------------------------------------------ JVP waveform */
  (function () {
    const root = q('#w-waves .w-body');
    if (!root) return;
    const CONDS = [
      { id: 'norm', label: 'Normal', ha: 0.75, hv: 0.6, hy: 0.2, note: 'Normal: a, c and v waves with x and y descents. Normally, the venous pressure should fall by at least 3 mmHg with inspiration.' },
      { id: 'prom', label: 'Reduced RV compliance', ha: 1.05, hv: 0.6, hy: 0.2, note: 'A prominent a wave is seen in patients with reduced right ventricular compliance (Figure 246-1A, with a right-sided S4).' },
      { id: 'cann', label: 'AV dissociation', ha: 1.35, hv: 0.6, hy: 0.2, note: 'A cannon a wave occurs with AV dissociation and right atrial contraction against a closed tricuspid valve. In a wide complex tachycardia it identifies the rhythm as ventricular in origin.' },
      { id: 'af', label: 'Atrial fibrillation', ha: 0.3, hv: 0.6, hy: 0.2, note: 'The a wave is not present with atrial fibrillation.' },
      { id: 'tr', label: 'Tricuspid regurgitation', ha: 0.75, hv: 1.0, hy: 0.08, note: 'In TR the v wave is accentuated and the subsequent fall in pressure (y descent) is rapid.' },
      { id: 'svtr', label: 'Severe TR', note: 'With progressive degrees of TR the v wave merges with the c wave and the waveform becomes “ventricularized”.' },
      { id: 'ts', label: 'Tricuspid stenosis or tamponade', ha: 0.75, hv: 0.62, hy: 0.5, ty: 0.9, base: 0.5, note: 'The y descent can become prolonged or blunted with obstruction to right ventricular inflow, as may occur with tricuspid stenosis or pericardial tamponade.' },
      { id: 'cp', label: 'Constriction', ha: 0.8, hv: 0.85, hy: 0.0, ty: 0.72, base: 0.45, note: 'In pericardial constriction there is a prominent and rapid y descent, corresponding in timing to the pericardial knock (Figure 246-1C).' }
    ];
    const WAVES = {
      a: 'The a wave reflects right atrial presystolic contraction and occurs just after the electrocardiographic P wave, preceding the first heart sound (S1).',
      x: 'The x descent is the fall in right atrial pressure after inscription of the a wave. The c wave interrupts it and is followed by a further descent. (The book ties the x descent to tricuspid valve opening: see the correction in the x descent tab above.)',
      c: 'The c wave occurs as the closed tricuspid valve is pushed into the right atrium during early ventricular systole; it interrupts the x descent and is followed by a further descent.',
      v: 'The v wave represents atrial filling (atrial diastole) and occurs during ventricular systole. Its height is determined by right atrial compliance and by the volume of blood returning to the right atrium, antegrade from the cavae or retrograde through an incompetent tricuspid valve.',
      y: 'The y descent follows the peak of the v wave: the fall in right atrial pressure after tricuspid valve opening.'
    };
    let cond = CONDS[0], wave = 'a';

    root.innerHTML =
      '<p class="wv-group">Condition</p><div class="w-choices" id="wv-conds" role="group" aria-label="Choose a condition">' +
      CONDS.map((c) => '<button type="button" data-c="' + c.id + '" aria-pressed="' + (c.id === 'norm') + '">' + esc(c.label) + '</button>').join('') + '</div>' +
      '<p class="wv-group">Wave to read</p><div class="w-choices" id="wv-waves" role="group" aria-label="Choose a wave or descent">' +
      ['a', 'c', 'x', 'v', 'y'].map((w) => '<button type="button" data-w="' + w + '" aria-pressed="' + (w === 'a') + '">' + w + (w === 'x' || w === 'y' ? ' descent' : ' wave') + '</button>').join('') + '</div>' +
      '<figure class="rhythm-strip"><span class="rm-label">Jugular venous pulse · schematic, two beats</span>' +
      '<svg id="wv-svg" viewBox="0 0 600 230" role="img" aria-label="Schematic jugular venous waveform"></svg>' +
      '<figcaption id="wv-cap"></figcaption></figure>' +
      '<div class="w-out" aria-live="polite"><div id="wv-title" style="font-weight:650"></div><p class="w-note" id="wv-note" style="margin:6px 0 0"></p><p id="wv-wave" style="margin:8px 0 0"></p></div>';
    const svg = q('#wv-svg', root), cap = q('#wv-cap', root);
    if (!svg || !cap) return;

    function points(c) {
      if (c.id === 'svtr') {
        return [{ t: 0, v: 0.5 }, { n: 'a', t: 0.1, v: 0.62 }, { t: 0.16, v: 0.56 }, { t: 0.28, v: 1.05 }, { n: 'v', lab: 'cv', t: 0.48, v: 1.2 }, { n: 'y', t: 0.8, v: 0.25 }, { t: 1, v: 0.5 }];
      }
      const b = c.base == null ? 0.3 : c.base;
      return [{ t: 0, v: b }, { n: c.id === 'af' ? '' : 'a', t: 0.1, v: c.ha }, { t: 0.2, v: 0.4 }, { n: 'c', t: 0.27, v: 0.52 },
        { n: 'x', t: 0.4, v: 0.18 }, { n: 'v', t: 0.62, v: c.hv }, { n: 'y', t: c.ty || 0.84, v: c.hy }, { t: 1, v: b }];
    }
    const X = (beat, t) => beat * 300 + t * 300;
    const Y = (v) => Math.max(8, Math.min(214, 205 - v * 120));
    const clampY = (y) => Math.max(4, Math.min(222, y));
    function smooth(P) {
      let d = 'M' + fix(P[0][0], 1) + ' ' + fix(P[0][1], 1);
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = clampY(p1[1] + (p2[1] - p0[1]) / 6);
        const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = clampY(p2[1] - (p3[1] - p1[1]) / 6);
        d += ' C' + fix(c1x, 1) + ' ' + fix(c1y, 1) + ' ' + fix(c2x, 1) + ' ' + fix(c2y, 1) + ' ' + fix(p2[0], 1) + ' ' + fix(p2[1], 1);
      }
      return d;
    }
    function draw() {
      const pts = points(cond);
      const P = [];
      [0, 1].forEach((beat) => pts.forEach((p, k) => { if (beat === 1 && k === 0) return; P.push([X(beat, p.t), Y(p.v)]); }));
      let g = '<g class="rm-grid">';
      for (let x = 0; x <= 600; x += 50) g += '<path d="M' + x + ' 0 V230"/>';
      for (let y = 0; y <= 230; y += 38) g += '<path d="M0 ' + y + ' H600"/>';
      g += '</g>';
      let labels = '', mark = '', found = false;
      pts.forEach((p) => {
        if (!p.n) return;
        const x = X(0, p.t), y = Y(p.v);
        const trough = p.n === 'x' || p.n === 'y';
        labels += '<text class="wv-lab" x="' + fix(x, 1) + '" y="' + fix(trough ? Math.min(226, y + 34) : Math.max(30, y - 14), 1) + '" font-size="30" text-anchor="middle">' + (p.lab || p.n) + '</text>';
        if (p.n === wave || (p.lab === 'cv' && wave === 'c')) { found = true; mark = '<circle class="wv-mark" cx="' + fix(x, 1) + '" cy="' + fix(y, 1) + '" r="9"/>'; }
      });
      svg.innerHTML = g + '<path class="trace" d="' + smooth(P) + '"/>' + mark + labels;
      svg.setAttribute('aria-label', 'Schematic jugular venous waveform: ' + cond.label + '. Selected: ' + wave);
      const nm = wave + (wave === 'x' || wave === 'y' ? ' descent' : ' wave');
      cap.textContent = cond.id === 'svtr' && (wave === 'c' || wave === 'v') ? 'The marked point is the merged c and v wave.' :
        cond.id === 'af' && wave === 'a' ? 'There is no a wave in this tracing.' :
        found ? 'The marked point is the ' + nm + ' in this tracing.' :
        'In this tracing the ' + nm + ' is not separately visible.';
      q('#wv-title', root).textContent = cond.label;
      q('#wv-note', root).textContent = cond.note;
      q('#wv-wave', root).textContent = WAVES[wave];
    }
    q('#wv-conds', root).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-c]');
      if (!b) return;
      const c = CONDS.find((x) => x.id === b.dataset.c);
      if (!c) return;
      cond = c;
      qa('#wv-conds button', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    q('#wv-waves', root).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-w]');
      if (!b || !WAVES[b.dataset.w]) return;
      wave = b.dataset.w;
      qa('#wv-waves button', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    draw();
  })();

  /* ------------------------------------------------------------ abdominojugular reflux */
  (function () {
    const root = q('#w-ajr .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="aj-rise">Rise in the JVP during firm abdominal pressure</label><output for="aj-rise" id="aj-rise-out">4.0 cm</output>' +
      '<input id="aj-rise" type="range" min="0" max="8" step="0.5" value="4"></div>' +
      '<div class="w-row"><label for="aj-sec">Seconds of continuous pressure when you read the response</label><output for="aj-sec" id="aj-sec-out">12 s</output>' +
      '<input id="aj-sec" type="range" min="0" max="20" step="1" value="12"></div>' +
      '<label class="w-check"><input type="checkbox" id="aj-sus" checked><span>The rise is sustained during the pressure</span></label>' +
      '<label class="w-check"><input type="checkbox" id="aj-val"><span>The patient is holding the breath or straining (Valsalva-like)</span></label>' +
      '</div><div class="w-out" aria-live="polite"><div id="aj-res" style="font-weight:650;font-size:1.1rem"></div><p class="w-note" id="aj-why" style="margin:6px 0 0"></p></div></div>';
    const rise = q('#aj-rise', root), sec = q('#aj-sec', root), sus = q('#aj-sus', root), val = q('#aj-val', root);
    if (!rise || !sec || !sus || !val) return;
    function upd() {
      const r = num(rise.value, 0, 8, 4), s = num(sec.value, 0, 20, 12);
      q('#aj-rise-out', root).textContent = fix(r, 1) + ' cm';
      q('#aj-sec-out', root).textContent = Math.round(s) + ' s';
      let res, why;
      if (val.checked) {
        res = 'Not interpretable';
        why = 'Patients must be coached to refrain from breath holding or a Valsalva-like maneuver during the procedure. Coach the patient and repeat.';
      } else if (s < 10) {
        res = 'Too early to read';
        why = 'The response should be assessed after 10 s of continuous pressure to allow for respiratory artifacts and tensing of the abdominal muscles to subside. Pressure is applied for >15 s.';
      } else if (r > 3 && sus.checked) {
        res = 'Positive';
        why = 'A positive response is a sustained rise of >3 cm in the JVP. A volume-overloaded state with limited compliance of an overly distended or constricted venous system is present; in heart failure the maneuver is useful in predicting a pulmonary artery wedge pressure >15 mmHg.' + (s <= 15 ? ' Keep the pressure on for >15 s to complete the maneuver.' : '');
      } else {
        res = 'Negative';
        why = 'A positive response requires a sustained rise of >3 cm in the JVP during the application of firm abdominal pressure.';
      }
      q('#aj-res', root).textContent = res;
      q('#aj-why', root).textContent = why;
    }
    [rise, sec, sus, val].forEach((e) => { e.addEventListener('input', upd); e.addEventListener('change', upd); });
    upd();
  })();

  const row = (id, label, min, max, step, val, unit) =>
    '<div class="w-row"><label for="' + id + '">' + label + '</label><output for="' + id + '" id="' + id + '-out">' + val + ' ' + unit + '</output>' +
    '<input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" data-unit="' + unit + '"></div>';
  const paintOutputs = (root) => qa('input[type="range"]', root).forEach((i) => {
    const o = q('#' + i.id + '-out', root);
    if (o) o.textContent = i.value + ' ' + (i.dataset.unit || '');
  });

  /* ------------------------------------------------------------ blood pressure toolkit */
  (function () {
    const root = q('#w-bp .w-body');
    if (!root) return;
    const TABS = [['cuff', 'Cuff size'], ['arms', 'Arm vs arm'], ['abi', 'Ankle-brachial index']];
    root.innerHTML =
      '<div class="w-choices wv-tabs" id="bp-tabs" role="group" aria-label="Choose a tool">' +
      TABS.map((t, k) => '<button type="button" data-p="' + t[0] + '" aria-pressed="' + (k === 0) + '">' + t[1] + '</button>').join('') + '</div>' +
      '<div class="wv-panel" data-panel="cuff"><div class="w-grid"><div>' + row('bp-circ', 'Arm circumference', 15, 55, 1, 30, 'cm') +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="bp-len">24.0</span> cm long<br><span class="w-big" id="bp-wid">12.0</span> cm wide' +
      '<p class="w-note" style="margin:6px 0 0">Bladder length and width should be 80 and 40% of the arm’s circumference. A cuff that is too small overestimates the true pressure; one that is too large underestimates it.</p></div></div></div>' +
      '<div class="wv-panel" data-panel="arms" hidden><div class="w-grid"><div>' + row('bp-ra', 'Right arm systolic', 80, 220, 1, 128, 'mmHg') + row('bp-la', 'Left arm systolic', 80, 220, 1, 122, 'mmHg') +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="bp-diff">6</span> mmHg difference<div id="bp-diff-cat" style="font-weight:650;margin-top:2px"></div>' +
      '<p class="w-note" id="bp-diff-why" style="margin:6px 0 0"></p></div></div></div>' +
      '<div class="wv-panel" data-panel="abi" hidden><div class="w-grid"><div>' + row('bp-abr', 'Right arm systolic', 80, 220, 1, 130, 'mmHg') + row('bp-abl', 'Left arm systolic', 80, 220, 1, 126, 'mmHg') +
      row('bp-dp', 'Dorsalis pedis systolic', 40, 240, 1, 120, 'mmHg') + row('bp-pt', 'Posterior tibial systolic', 40, 240, 1, 112, 'mmHg') +
      '</div><div class="w-out" aria-live="polite">ABI <span class="w-big" id="bp-abi">0.86</span>' +
      '<p class="w-note" id="bp-abi-why" style="margin:6px 0 0"></p></div></div></div>';
    const g = (id) => q('#' + id, root);
    const val = (id, lo, hi, d) => num((g(id) || {}).value, lo, hi, d);
    function upd() {
      paintOutputs(root);
      const c = val('bp-circ', 15, 55, 30);
      g('bp-len').textContent = fix(c * 0.8, 1);
      g('bp-wid').textContent = fix(c * 0.4, 1);
      const diff = Math.abs(val('bp-ra', 80, 220, 128) - val('bp-la', 80, 220, 122));
      g('bp-diff').textContent = String(diff);
      g('bp-diff-cat').textContent = diff < 10 ? 'Within the book’s limit (<10 mmHg)' : diff === 10 ? 'At the threshold (should be <10 mmHg)' : 'Exceeds the threshold';
      g('bp-diff-why').textContent = diff < 10 ? 'The difference between the two arms should be <10 mmHg.' :
        'A differential that exceeds this threshold may be associated with atherosclerotic or inflammatory subclavian artery disease, supravalvular aortic stenosis, aortic coarctation, or aortic dissection.';
      const arm = Math.max(val('bp-abr', 80, 220, 130), val('bp-abl', 80, 220, 126));
      const ankle = Math.min(val('bp-dp', 40, 240, 120), val('bp-pt', 40, 240, 112));
      g('bp-abi').textContent = arm > 0 ? fix(ankle / arm, 2) : '0.00';
      g('bp-abi-why').textContent = 'Lower ankle pressure (' + ankle + ' mmHg) ÷ higher arm pressure (' + arm + ' mmHg). Record left and right ABI. The ankle-brachial index is a powerful predictor of long-term cardiovascular mortality.';
    }
    root.addEventListener('input', upd);
    root.addEventListener('change', upd);
    q('#bp-tabs', root).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-p]');
      if (!b) return;
      qa('#bp-tabs button', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      qa('.wv-panel', root).forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.p; });
    });
    upd();
  })();

  /* ------------------------------------------------------------ orthostatic check */
  (function () {
    const root = q('#w-orth .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' + row('bp-s1', 'Supine systolic', 80, 200, 1, 130, 'mmHg') + row('bp-d1', 'Supine diastolic', 40, 120, 1, 80, 'mmHg') +
      row('bp-s2', 'Upright systolic', 50, 200, 1, 108, 'mmHg') + row('bp-d2', 'Upright diastolic', 30, 120, 1, 72, 'mmHg') + row('bp-min', 'Time after standing', 0, 6, 0.5, 2, 'min') +
      '<label class="w-check"><input type="checkbox" id="bp-hr"><span>There is no compensatory rise in heart rate</span></label>' +
      '</div><div class="w-out" aria-live="polite"><div id="bp-o-res" style="font-weight:650;font-size:1.1rem"></div>' +
      '<p class="w-note" id="bp-o-num" style="margin:4px 0 0"></p><p class="w-note" id="bp-o-why" style="margin:6px 0 0"></p></div></div>';
    const g = (id) => q('#' + id, root);
    const val = (id, lo, hi, d) => num((g(id) || {}).value, lo, hi, d);
    function upd() {
      paintOutputs(root);
      const s1 = val('bp-s1', 80, 200, 130), d1 = Math.min(s1, val('bp-d1', 40, 120, 80)), s2 = val('bp-s2', 50, 200, 108), d2 = Math.min(s2, val('bp-d2', 30, 120, 72)), m = val('bp-min', 0, 6, 2);
      const ds = s1 - s2, dd = d1 - d2;
      const meets = ds > 20 || dd > 10;
      const fall = (n) => (n > 0 ? 'falls by ' + n + ' mmHg' : n < 0 ? 'rises by ' + (-n) + ' mmHg' : 'does not change');
      g('bp-o-num').textContent = 'Systolic ' + fall(ds) + ' (threshold: a fall >20); diastolic ' + fall(dd) + ' (threshold: a fall >10).';
      g('bp-d1-out').textContent = d1 + ' mmHg';
      g('bp-d2-out').textContent = d2 + ' mmHg';
      let res, why;
      if (meets && m <= 3) {
        res = 'Orthostatic hypotension';
        why = 'A fall in systolic pressure >20 mmHg or in diastolic pressure >10 mmHg within 3 minutes of assuming the upright posture from a supine position.';
      } else if (meets) {
        res = 'Falls meet the thresholds, but outside the 3-minute window';
        why = 'The book’s definition applies within 3 minutes of assuming the upright posture.';
      } else {
        res = 'Does not meet the definition';
        why = 'Orthostatic hypotension requires a fall in systolic pressure >20 mmHg or in diastolic pressure >10 mmHg within 3 minutes.';
        if ((ds === 20 || dd === 10) && m <= 3) {
          res = 'Exactly at the printed threshold';
          why = 'The book prints >20 and >10 mmHg. The consensus definition is at least 20 or at least 10 mmHg, so this fall counts (see the correction above).';
        }
      }
      if (g('bp-hr').checked) why += ' A lack of compensatory tachycardia is an abnormal response that suggests autonomic insufficiency, as may be seen in patients with diabetes mellitus or Parkinson’s disease.';
      g('bp-o-res').textContent = res;
      g('bp-o-why').textContent = why;
    }
    root.addEventListener('input', upd);
    root.addEventListener('change', upd);
    upd();
  })();

  /* ------------------------------------------------------------ pulsus paradoxus */
  (function () {
    const root = q('#w-paradox .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="pp-a">Systolic pressure at which Korotkoff sounds are first heard (expiration only)</label><output for="pp-a" id="pp-a-out">128 mmHg</output>' +
      '<input id="pp-a" type="range" min="80" max="200" step="1" value="128"></div>' +
      '<div class="w-row"><label for="pp-b">Systolic pressure at which sounds are heard with every beat</label><output for="pp-b" id="pp-b-out">112 mmHg</output>' +
      '<input id="pp-b" type="range" min="60" max="200" step="1" value="112"></div>' +
      '<label class="w-check"><input type="checkbox" id="pp-hard"><span>Tachycardia, atrial fibrillation or tachypnea is present</span></label>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="pp-d">16</span> mmHg' +
      '<div id="pp-cat" style="font-weight:650;margin-top:2px"></div><p class="w-note" id="pp-why" style="margin:6px 0 0"></p></div></div>';
    const a = q('#pp-a', root), b = q('#pp-b', root), h = q('#pp-hard', root);
    if (!a || !b || !h) return;
    function upd() {
      const first = num(a.value, 80, 200, 128);
      const every = Math.min(first, num(b.value, 60, 200, 112));
      if (Number(b.value) !== every) b.value = String(every);
      q('#pp-a-out', root).textContent = first + ' mmHg';
      q('#pp-b-out', root).textContent = every + ' mmHg';
      const d = Math.max(0, first - every);
      q('#pp-d', root).textContent = String(d);
      let cat, why;
      if (d > 15) {
        cat = 'Pulsus paradoxus, possibly palpable';
        why = 'The inspiratory fall exceeds 10 mmHg, and it may be palpable at the brachial or femoral artery when the difference exceeds 15 mmHg. Seen in pericardial tamponade, and also described in massive pulmonary embolism, hemorrhagic shock, severe obstructive lung disease and tension pneumothorax. It is an exaggerated consequence of interventricular dependence.';
      } else if (d > 10) {
        cat = 'Pulsus paradoxus';
        why = 'A fall in systolic pressure >10 mmHg with inspiration. Seen in pericardial tamponade, and also with massive pulmonary embolism, hemorrhagic shock, severe obstructive lung disease and tension pneumothorax.';
      } else {
        cat = 'Not above the 10 mmHg threshold';
        why = 'Pulsus paradoxus is a fall in systolic pressure >10 mmHg with inspiration. The cuff pressure must be decreased slowly to appreciate the finding.';
      }
      if (h.checked) why += ' It can be difficult to measure pulsus paradoxus in patients with tachycardia, atrial fibrillation, or tachypnea.';
      q('#pp-cat', root).textContent = cat;
      q('#pp-why', root).textContent = why;
    }
    [a, b, h].forEach((e) => { e.addEventListener('input', upd); e.addEventListener('change', upd); });
    upd();
  })();
});
