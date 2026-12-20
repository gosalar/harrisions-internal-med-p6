/* Widgets for ch249-s1: Diagnostic Cardiac Catheterization and Coronary Angiography.
   Every number and cut-off comes from the chapter (Tables 249-1 to 249-3 and the text). */
(function () {
  'use strict';

  const mount = (id) => document.querySelector('#' + id + ' .w-body');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : d; };
  const fmt = (v, d) => (isFinite(v) ? v.toFixed(d) : '–');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function slider(id, label, min, max, step, val, unit) {
    return '<div class="w-row"><label for="' + id + '">' + label + '</label>' +
      '<output id="' + id + '-out" for="' + id + '">' + val + (unit || '') + '</output>' +
      '<input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>';
  }
  function bindSliders(root, units, update) {
    root.querySelectorAll('input[type="range"]').forEach((inp) => {
      const out = root.querySelector('#' + inp.id + '-out');
      const u = units[inp.id] || '';
      const dec = (String(inp.step).split('.')[1] || '').length;
      const show = () => { if (out) out.textContent = Number(inp.value).toFixed(dec) + u; };
      inp.addEventListener('input', () => { show(); update(); });
      show();
    });
  }
  const rangeFlag = (v, lo, hi, d) => {
    const txt = lo + '–' + hi;
    if (!isFinite(v)) return '';
    if (v < lo) return '<span class="flag">↓ below normal (' + txt + ')</span>';
    if (v > hi) return '<span class="flag">↑ above normal (' + txt + ')</span>';
    return '<span class="flag">✓ within normal (' + txt + ')</span>';
  };

  /* -------------------------------------------- decision buttons (cases) */
  function initDecisions() {
    document.querySelectorAll('[data-decision]').forEach((box) => {
      let fb = box.nextElementSibling;
      while (fb && !fb.classList.contains('w-feedback')) fb = fb.nextElementSibling;
      if (!fb) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-ok]');
        if (!b || !box.contains(b)) return;
        box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        const ok = b.dataset.ok === '1';
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + (b.dataset.why || '');
      });
    });
  }

  /* ----------------------------------------- sorter: one item at a time
     items: [text, index of the right group, why]; explain(item) overrides the why */
  function runSorter(root, groups, items, groupLabel, explain) {
    root.innerHTML =
      '<p class="w-score"></p>' +
      '<div class="w-item"><p class="w-prompt"></p>' +
      '<div class="w-choices" role="group" aria-label="' + esc(groupLabel) + '">' +
      groups.map((g, k) => '<button type="button" data-g="' + k + '" aria-pressed="false">' + esc(g) + '</button>').join('') + '</div>' +
      '<div class="w-feedback" aria-live="polite" hidden></div></div>' +
      '<div class="w-nav"><button class="btn primary" type="button" hidden>Next</button></div>';
    const txt = root.querySelector('.w-prompt'), box = root.querySelector('.w-choices'),
      fb = root.querySelector('.w-feedback'), nx = root.querySelector('.w-nav button'), sc = root.querySelector('.w-score');
    if (!txt || !box || !fb || !nx || !sc) return;
    let i = 0, score = 0, answered = false, done = false;
    const status = () => { sc.textContent = 'Item ' + (i + 1) + ' of ' + items.length + ' · score ' + score; };
    function show() {
      answered = false; done = false;
      txt.textContent = items[i][0];
      box.hidden = false; fb.hidden = true; nx.hidden = true;
      box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      status();
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-g]');
      if (!b || answered) return;
      answered = true;
      b.setAttribute('aria-pressed', 'true');
      const it = items[i], ok = Number(b.dataset.g) === it[1];
      if (ok) score += 1;
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + (explain ? explain(it) : groups[it[1]] + '. ' + it[2]);
      nx.hidden = false;
      nx.textContent = i < items.length - 1 ? 'Next' : 'See score';
      status();
    });
    nx.addEventListener('click', () => {
      if (done) { i = 0; score = 0; show(); return; }
      if (i < items.length - 1) { i += 1; show(); return; }
      done = true;
      txt.textContent = 'Finished: you placed ' + score + ' of ' + items.length + ' correctly.';
      box.hidden = true; fb.hidden = true;
      nx.textContent = 'Start again';
      sc.textContent = 'Score ' + score + ' of ' + items.length;
    });
    show();
  }

  /* ----------------------------------------- Table 249-1 group sorter */
  function initIndications() {
    const root = mount('w-indications');
    if (!root) return;
    const groups = [
      'Asymptomatic or Symptomatic Coronary Artery Disease', 'Symptomatic Coronary Artery Disease',
      'Acute Myocardial Infarction', 'Valvular Heart Disease', 'Congestive Heart Failure',
      'Congenital Heart Disease', 'Pericardial Disease', 'Cardiac Transplantation', 'Other Conditions'
    ];
    const items = [
      ['Sustained (>30 s) monomorphic ventricular tachycardia', 0],
      ['Mechanical complications—mitral regurgitation, ventricular septal defect', 2],
      ['Infective endocarditis with need for cardiac surgery', 3],
      ['Canadian Cardiology Society Class II, III, or IV stable angina on medical therapy', 1],
      ['Suspicion for congenital coronary anomalies', 5],
      ['New-onset cardiomyopathy of uncertain cause or suspected to be due to coronary artery disease', 4],
      ['Symptomatic patients with suspected cardiac tamponade or constrictive pericarditis', 6],
      ['Cardiogenic shock or hemodynamic instability', 2],
      ['Preoperative and postsurgical evaluation', 7],
      ['Unexplained dyspnea', 8],
      ['Asymptomatic patients with aortic regurgitation and cardiac enlargement or ↓ ejection fraction', 3],
      ['Acute coronary syndrome (unstable angina and non-ST-segment elevation myocardial infarction)', 1]
    ];
    runSorter(root, groups, items, 'Table 249-1 groups', (it) => 'In Table 249-1 this is listed under “' + groups[it[1]] + '”.');
  }

  /* ----------------------------------------- radial or femoral */
  function initAccess() {
    const root = mount('w-access');
    if (!root) return;
    runSorter(root, ['Radial artery', 'Femoral artery'], [
      ['The preferred route, with a lower rate of access-site bleeding and better patient comfort', 0, 'Radial access is the preferred route for both reasons.'],
      ['Retroperitoneal hemorrhage after puncture outside the recommended zone', 1, 'The femoral zone lies above the profunda–superficial femoral bifurcation and below the inferior epigastric artery.'],
      ['Severe vasospasm that may entrap the device', 0, 'Severe radial vasospasm may result in device entrapment.'],
      ['Micropuncture needle and ultrasound guidance to place the puncture correctly', 1, 'This is how the femoral artery should be accessed.'],
      ['Useful when the iliac arteries are severely tortuous', 0, 'It is also advantageous in aortoiliac or femoral arterial disease, morbid obesity, and when early ambulation is preferred.'],
      ['Forearm hematoma and, rarely, compartment syndrome', 0, 'Both are complications of radial access.'],
      ['Pseudoaneurysm or arteriovenous fistula after a misplaced puncture', 1, 'The risk rises when the femoral puncture is outside the recommended zone.'],
      ['Closure with a staple/clip, collagen plug, or sutures', 1, 'Vascular closure devices are used after femoral access; after radial access a wristband with an air pillow is used (see Postprocedure Care).']
    ], 'Access route');
  }

  /* ----------------------------------------- ventriculography or aortography */
  function initGraphy() {
    const root = mount('w-graphy');
    if (!root) return;
    runSorter(root, ['Ventriculography', 'Aortography'], [
      ['Apical ballooning consistent with takotsubo cardiomyopathy', 0, 'The left ventricular chamber has to be opacified to show the pattern.'],
      ['An intimal flap separating true and false lumina', 1, 'Aortography shows dissection with compression of the true lumen by the flap.'],
      ['Patent saphenous vein grafts that could not be cannulated selectively', 1, 'Aortography can identify patent grafts that elude selective cannulation.'],
      ['A ventricular septal defect', 0, 'It can be identified in the left anterior oblique projection.'],
      ['A patent ductus arteriosus', 1, 'It is a shunt that involves the aorta.'],
      ['Wall motion and mitral valve function', 0, 'Usually examined in the right anterior oblique projection.'],
      ['Aortic regurgitation on a 1+ to 4+ scale', 1, 'The scale is similar to the one used for mitral regurgitation.'],
      ['Stroke volume and cardiac output from chamber volumes', 0, 'They are calculated from the ventricular volumes in systole and diastole.']
    ], 'Study');
  }

  /* ----------------------------------------- IVUS or OCT */
  function initImaging() {
    const root = mount('w-imaging');
    if (!root) return;
    runSorter(root, ['IVUS', 'OCT'], [
      ['Uses near-infrared light', 1, 'IVUS uses an ultrasound transducer at the catheter tip.'],
      ['Spatial resolution of 100–150 microns', 0, 'OCT resolves 10–15 microns.'],
      ['Smaller depth of field', 1, 'This is the price of its finer resolution.'],
      ['Quantifies the arc and length of calcium', 0, 'IVUS also measures luminal cross-sectional area and vessel size.'],
      ['Shows the media and adventitia better', 0, 'With OCT the intima is seen with high definition, but the media and adventitia are not well visualized (Figure 249-7).'],
      ['Shows the fibrous cap, plaque rupture or erosion, and thrombus with high definition', 1, 'Imaging these plaque characteristics is its advantage over IVUS.']
    ], 'Imaging technique');
  }

  /* ----------------------------------------- preprocedure planner */
  function initPrecath() {
    const root = mount('w-precath');
    if (!root) return;
    const T = {
      rel: 'Relative contraindication (elective procedure)', con: 'Contrast', kid: 'Kidney protection',
      dia: 'Diabetes', apl: 'Antiplatelet', anc: 'Anticoagulant', rhc: 'Right heart catheterization'
    };
    const order = ['rel', 'rhc', 'con', 'kid', 'dia', 'apl', 'anc'];
    const items = [
      ['con', 'Significant contrast allergy in the past', 'Premedicate before planned coronary angiography: corticosteroids (prednisone 50 mg orally 13, 7, and 1 hour before the procedure) and antihistamines (H1-blockers), and use a nonionic, low-osmolar contrast agent.'],
      ['rel', 'Anaphylactic or anaphylactoid reaction to iodinated contrast without premedication', 'This is a relative contraindication for an elective procedure.'],
      ['kid', 'Diabetes, congestive heart failure, chronic kidney disease, anemia, older age or STEMI (risk factors for contrast-induced kidney injury)', 'High-risk patients have reported rates of 20–30%. Beyond the saline every patient gets, use a low- or iso-osmolar contrast agent and limit the volume to <50 mL. Sodium bicarbonate is another strategy, with an outcome similar to saline (see the correction to its rate above).'],
      ['dia', 'Taking metformin', 'Stop it 24 h before the procedure and do not restart until 48 h after contrast administration (lactic acidosis).'],
      ['dia', 'Diabetic with a tendency to hypoglycemia', 'Hold oral hypoglycemic medications (the patient fasts for 6 h).'],
      ['apl', 'Suspected coronary artery disease', 'Pretreat with aspirin 325 mg.'],
      ['apl', 'Procedure likely to progress to percutaneous coronary intervention', 'Add a P2Y12 inhibitor: clopidogrel (600-mg loading dose and 75 mg daily), prasugrel (60-mg loading dose and 10 mg daily) or ticagrelor (180-mg loading dose and 90 mg twice daily).'],
      ['apl', 'Prior stroke or transient ischemic attack', 'Prasugrel should not be selected.'],
      ['apl', 'Age 75 years or older', 'Prasugrel is not recommended.'],
      ['apl', 'Bradycardia', 'Ticagrelor should not be chosen (and up to 10% of patients on ticagrelor may experience dyspnea).'],
      ['apl', 'Will be treated with an oral anticoagulant after the procedure', 'Clopidogrel is the antiplatelet agent of choice.'],
      ['apl', 'Unable to tolerate an oral P2Y12 inhibitor', 'Intravenous cangrelor may be used.'],
      ['anc', 'Taking warfarin', 'Hold it starting 2–3 days before so that the INR falls to <1.8, limiting access-site bleeding.'],
      ['anc', 'High risk of thrombotic complications (mechanical heart valve, ventricular assist device)', 'A heparin bridge may be necessary.'],
      ['anc', 'Taking a direct oral anticoagulant (DOAC)', 'Stop it 24–48 h before the test.'],
      ['rel', 'Allergy, anaphylaxis or bronchospasm to aspirin, with progression to percutaneous coronary intervention likely and no desensitization', 'This is a relative contraindication for an elective procedure.'],
      ['rel', 'Decompensated heart failure, acute renal failure, severe chronic renal insufficiency (no dialysis planned), bacteremia, acute stroke, active gastrointestinal bleeding, excessive anticoagulation or recent lytic, or severe uncorrected electrolyte abnormalities', 'These are relative contraindications for an elective procedure. There are no absolute contraindications when the procedure is performed in anticipation of a life-saving intervention.'],
      ['rhc', 'Right heart tumor, endocarditis, thrombus, or clot in transit', 'These are contraindications to right heart catheterization.']
    ];
    root.innerHTML =
      '<p class="w-note">Tick everything that applies to your patient; the book’s instruction for each appears below.</p>' +
      '<div class="w-checks">' + items.map((it, k) =>
        '<label class="w-check"><input type="checkbox" id="pc-' + k + '"><span>' + esc(it[1]) + '</span></label>').join('') + '</div>' +
      '<div class="w-out" aria-live="polite" id="pc-out" style="margin-top:12px"></div>' +
      '<p class="w-note" style="margin-top:10px">For every patient: intravenous 0.9% saline 1.0–1.5 mL/kg per hour for 3–12 h before and 6–24 h after (limits the risk of contrast-induced acute kidney injury by >50%); fast for 6 h; intravenous conscious sedation (awake but sedated); and no antibiotic prophylaxis, because catheterization is a sterile procedure.</p>';
    const out = root.querySelector('#pc-out');
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    if (!out || !boxes.length) return;
    function update() {
      const picked = items.filter((it, k) => boxes[k] && boxes[k].checked);
      if (!picked.length) { out.innerHTML = '<p class="w-note" style="margin:0">Nothing ticked yet.</p>'; return; }
      let html = '<p style="margin:0 0 4px"><b>' + picked.length + ' item' + (picked.length === 1 ? '' : 's') + ' to act on</b></p><ul class="w-list">';
      order.forEach((c) => {
        picked.filter((it) => it[0] === c).forEach((it) => {
          html += '<li><b>' + T[c] + '</b>' + esc(it[2]) + '</li>';
        });
      });
      out.innerHTML = html + '</ul>';
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ----------------------------------------- right heart route */
  function initRhc() {
    const root = mount('w-rhc');
    if (!root) return;
    const stops = [
      ['Right atrium', 'Normal mean pressure 1–8 mmHg (Table 249-2).', 'The atrial tracing has a characteristic “a” wave (atrial contraction) and a “v” wave (pressure changes in the atrium during ventricular systole).'],
      ['Right ventricle', 'Normal peak systolic/end diastolic pressure 15–30/1–8 mmHg.', 'The ventricular tracing has a low-pressure diastolic filling period and a sharp rise in pressure during ventricular systole.'],
      ['Pulmonary artery', 'Normal peak systolic/end diastolic pressure 15–30/4–12 mmHg; mean 9–19 mmHg.', 'The tracing is recorded as PA in Figure 249-1.'],
      ['Wedge position', 'Normal pulmonary capillary wedge mean pressure 4–12 mmHg, the same range as the left atrium (mean 4–12 mmHg).', 'The wedge is used as a surrogate for left atrial pressure and is recorded as PCWP in Figure 249-1.']
    ];
    root.innerHTML =
      '<p class="w-note">Tap each stop in the order the catheter travels. At every chamber, pressure is measured and blood is taken for oxygen saturation, to screen for shunts and to calculate cardiac output.</p>' +
      '<div class="w-path" id="rhc-path" role="group" aria-label="Catheter route"></div>' +
      '<div class="w-out" aria-live="polite" id="rhc-out"></div>';
    const path = root.querySelector('#rhc-path'), out = root.querySelector('#rhc-out');
    if (!path || !out) return;
    stops.forEach((s, k) => {
      if (k) { const a = document.createElement('span'); a.setAttribute('aria-hidden', 'true'); a.textContent = '→'; path.appendChild(a); }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'w-chip'; b.dataset.k = String(k); b.setAttribute('aria-pressed', k === 0 ? 'true' : 'false'); b.textContent = s[0];
      path.appendChild(b);
    });
    function show(k) {
      const s = stops[clamp(k, 0, stops.length - 1)];
      path.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.k) === k ? 'true' : 'false'));
      out.innerHTML = '<p style="margin:0 0 6px"><b>' + esc(s[0]) + '</b></p><p style="margin:0 0 6px">' + esc(s[1]) + '</p><p style="margin:0">' + esc(s[2]) + '</p>';
    }
    path.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b) show(Number(b.dataset.k)); });
    show(0);
  }

  /* ----------------------------------------- low / normal / high drill */
  function initNormal() {
    const root = mount('w-normal');
    if (!root) return;
    const rows = [
      ['Right atrium, mean pressure', 'mmHg', 1, 8, 0], ['Right ventricle, peak systolic pressure', 'mmHg', 15, 30, 0],
      ['Right ventricle, end-diastolic pressure', 'mmHg', 1, 8, 0], ['Pulmonary artery, peak systolic pressure', 'mmHg', 15, 30, 0],
      ['Pulmonary artery, end-diastolic pressure', 'mmHg', 4, 12, 0], ['Pulmonary artery, mean pressure', 'mmHg', 9, 19, 0],
      ['Pulmonary capillary wedge, mean pressure', 'mmHg', 4, 12, 0], ['Left atrium, mean pressure', 'mmHg', 4, 12, 0],
      ['Left ventricle, peak systolic pressure', 'mmHg', 90, 129, 0], ['Left ventricle, end-diastolic pressure', 'mmHg', 5, 12, 0],
      ['Aorta, peak systolic pressure', 'mmHg', 90, 129, 0], ['Aorta, end-diastolic pressure', 'mmHg', 60, 79, 0],
      ['Aorta, mean pressure', 'mmHg', 70, 100, 0], ['Systemic vascular resistance', 'dyn-s/cm⁵', 900, 1400, 0],
      ['Pulmonary vascular resistance', 'dyn-s/cm⁵', 40, 120, 0], ['Arteriovenous oxygen difference', 'vol %', 3.5, 4.8, 1],
      ['Cardiac index', 'L-min/m²', 2.8, 4.2, 1]
    ];
    let cur = null, last = -1, right = 0, tried = 0, answered = false;
    root.innerHTML =
      '<p class="w-score" id="nv-score"></p>' +
      '<div class="w-item"><p class="nv-name" id="nv-name"></p><p class="nv-val" id="nv-val"></p>' +
      '<div class="w-choices" id="nv-ch" role="group" aria-label="Low, normal or high">' +
      '<button type="button" data-a="low">Low</button><button type="button" data-a="normal">Normal</button><button type="button" data-a="high">High</button></div>' +
      '<div class="w-feedback" id="nv-fb" aria-live="polite" hidden></div></div>' +
      '<div class="w-nav"><button class="btn primary" type="button" id="nv-next" hidden>Next value</button></div>';
    const nm = root.querySelector('#nv-name'), vl = root.querySelector('#nv-val'), ch = root.querySelector('#nv-ch'),
      fb = root.querySelector('#nv-fb'), nx = root.querySelector('#nv-next'), sc = root.querySelector('#nv-score');
    if (!nm || !vl || !ch || !fb || !nx || !sc) return;
    function pick() {
      let k = Math.floor(Math.random() * rows.length);
      if (k === last) k = (k + 1) % rows.length;
      last = k;
      const r = rows[k], lo = r[2], hi = r[3], d = r[4], span = hi - lo, unit = Math.pow(10, -d);
      const kind = ['low', 'normal', 'high'][Math.floor(Math.random() * 3)];
      let v;
      if (kind === 'normal') v = lo + Math.random() * span;
      else {
        const delta = Math.max(unit, (0.15 + Math.random() * 0.4) * span);
        v = kind === 'low' ? Math.max(0, lo - delta) : hi + delta;
      }
      v = Number(v.toFixed(d));
      const truth = v < lo ? 'low' : v > hi ? 'high' : 'normal';
      cur = { r, v, truth };
      answered = false;
      nm.textContent = r[0];
      vl.textContent = v.toFixed(d) + ' ' + r[1];
      fb.hidden = true; nx.hidden = true;
      ch.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      sc.textContent = 'Correct ' + right + ' of ' + tried;
    }
    ch.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-a]');
      if (!b || answered || !cur) return;
      answered = true; tried += 1;
      b.setAttribute('aria-pressed', 'true');
      const ok = b.dataset.a === cur.truth;
      if (ok) right += 1;
      fb.hidden = false; fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + 'Normal ' + cur.r[0].toLowerCase() + ': ' + cur.r[2] + '–' + cur.r[3] + ' ' + cur.r[1] + '. This value is ' + cur.truth + '.';
      nx.hidden = false;
      sc.textContent = 'Correct ' + right + ' of ' + tried;
    });
    nx.addEventListener('click', pick);
    pick();
  }

  /* ----------------------------------------- pericardial disease cases */
  function initPericard() {
    const root = mount('w-pericard');
    if (!root) return;
    const dx = ['Cardiac tamponade', 'Constrictive pericarditis', 'Effusive-constrictive pericarditis', 'Restrictive cardiomyopathy'];
    const cases = [
      { f: ['Pericardial pressure normal', 'Right atrium pressure ↑ with a prominent “y” descent', 'Right ventricle systolic pressure >60 mmHg', 'Right ventricle end-diastolic pressure <1/3 of right ventricular systolic pressure and less than left ventricular end-diastolic pressure by ≥5 mmHg', 'Dip and plateau (“square root” sign)', 'RV–LV systolic pressures concordant with inspiration'], a: 3,
        why: 'Only restrictive cardiomyopathy has a normal pericardial pressure, a right ventricular systolic pressure >60 mmHg and concordant ventricular pressures with inspiration (Table 249-3). The dip and plateau does not help here: constriction has it too.' },
      { f: ['Pericardial pressure ↑', 'Right atrium pressure ↑ with a prominent “x” descent and a diminished or absent “y” descent', 'Right ventricle systolic pressure <50 mmHg', 'Right ventricle end-diastolic pressure equals left ventricular end-diastolic pressure within 5 mmHg', 'RV–LV systolic pressures discordant with inspiration'], a: 0,
        why: 'A diminished or absent “y” descent reflects impaired right atrial emptying in diastole and separates tamponade from constriction, where the “y” descent is prominent.' },
      { f: ['Pericardial pressure ↑', 'Right atrium pressure ↑ with prominent “x” and prominent “y” descents', 'Right ventricle systolic pressure <50 mmHg', 'Right ventricle end-diastolic pressure >1/3 of right ventricular systolic pressure and equal to left ventricular end-diastolic pressure within 5 mmHg', 'Dip and plateau (“square root” sign)', 'RV–LV systolic pressures discordant with inspiration'], a: 1,
        why: 'A prominent “y” descent (rapid early diastolic filling), the dip-and-plateau waveform from abrupt halt of filling, and discordant ventricular pressures with inspiration (the most specific finding) point to constriction.' },
      { f: ['Pericardial pressure ↑', 'Right atrium pressure ↑ and fails to decrease by 50% or to <10 mmHg after pericardiocentesis', 'Prominent “x” descent; “y” descent less prominent than expected', 'Right ventricle systolic pressure <50 mmHg', 'Dip and plateau (“square root” sign)', 'RV–LV systolic pressures discordant with inspiration'], a: 2,
        why: 'Right atrial pressure that fails to fall by 50% or to <10 mmHg after pericardiocentesis, with a “y” descent less prominent than expected, is the effusive-constrictive pattern in Table 249-3.' }
    ];
    let i = 0, score = 0, answered = false, done = false;
    root.innerHTML =
      '<p class="w-score" id="pc2-score"></p>' +
      '<div class="w-item"><p class="w-prompt">Findings at catheterization:</p><ul id="pc2-f"></ul>' +
      '<div class="w-choices" id="pc2-ch" role="group" aria-label="Diagnosis"></div>' +
      '<div class="w-feedback" id="pc2-fb" aria-live="polite" hidden></div></div>' +
      '<div class="w-nav"><button class="btn primary" type="button" id="pc2-next" hidden>Next case</button></div>';
    const fl = root.querySelector('#pc2-f'), ch = root.querySelector('#pc2-ch'), fb = root.querySelector('#pc2-fb'),
      nx = root.querySelector('#pc2-next'), sc = root.querySelector('#pc2-score');
    if (!fl || !ch || !fb || !nx || !sc) return;
    dx.forEach((d, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.k = String(k); b.setAttribute('aria-pressed', 'false'); b.textContent = d;
      ch.appendChild(b);
    });
    function show() {
      answered = false; done = false;
      const c = cases[i];
      fl.innerHTML = c.f.map((t) => '<li>' + esc(t) + '</li>').join('');
      fb.hidden = true; nx.hidden = true;
      ch.hidden = false;
      ch.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      sc.textContent = 'Case ' + (i + 1) + ' of ' + cases.length + ' · score ' + score;
    }
    ch.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered) return;
      answered = true;
      b.setAttribute('aria-pressed', 'true');
      const ok = Number(b.dataset.k) === cases[i].a;
      if (ok) score += 1;
      fb.hidden = false; fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct: ' : '✕ Not quite. This is ') + dx[cases[i].a] + '. ' + cases[i].why;
      nx.hidden = false;
      nx.textContent = i < cases.length - 1 ? 'Next case' : 'See score';
      sc.textContent = 'Case ' + (i + 1) + ' of ' + cases.length + ' · score ' + score;
    });
    nx.addEventListener('click', () => {
      if (done) { i = 0; score = 0; show(); return; }
      if (i < cases.length - 1) { i += 1; show(); return; }
      done = true;
      fl.innerHTML = '<li>You identified ' + score + ' of ' + cases.length + ' cases.</li>';
      ch.hidden = true; fb.hidden = true;
      nx.textContent = 'Start again';
      sc.textContent = 'Score ' + score + ' of ' + cases.length;
    });
    show();
  }

  /* ----------------------------------------- Fick, SVR, PVR */
  function initCalc() {
    const root = mount('w-calc');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      slider('cx-hb', 'Hemoglobin (g/100 mL)', 6, 20, 0.5, 14, '') +
      slider('cx-sa', 'Arterial O₂ saturation (%)', 80, 100, 1, 97, '') +
      slider('cx-sv', 'Mixed venous O₂ saturation (%)', 40, 90, 1, 75, '') +
      slider('cx-bsa', 'Body surface area (m²)', 1.2, 2.6, 0.05, 1.9, '') +
      '</div><div>' +
      slider('cx-map', 'Mean aortic pressure (mmHg)', 40, 140, 1, 85, '') +
      slider('cx-rap', 'Mean right atrial pressure (mmHg)', 0, 25, 1, 5, '') +
      slider('cx-pa', 'Mean pulmonary artery pressure (mmHg)', 5, 70, 1, 15, '') +
      slider('cx-wedge', 'Mean wedge pressure (mmHg)', 0, 35, 1, 8, '') +
      '</div></div>' +
      '<p class="w-note">Oxygen consumption is not measured here, so it is estimated as 125 mL/min × body surface area, as in the text.</p>' +
      '<div class="w-out" aria-live="polite" id="cx-out"></div>';
    const out = root.querySelector('#cx-out');
    if (!out) return;
    const g = (id, d) => num((root.querySelector('#' + id) || {}).value, d);
    function update() {
      const hb = g('cx-hb', 14), sa = g('cx-sa', 97), sv = g('cx-sv', 75), bsa = Math.max(0.5, g('cx-bsa', 1.9));
      const map = g('cx-map', 85), rap = g('cx-rap', 5), pa = g('cx-pa', 15), wd = g('cx-wedge', 8);
      const vo2 = 125 * bsa, cap = hb * 1.36 * 10, avd = cap * (sa - sv) / 100;
      if (!(avd > 0)) {
        out.innerHTML = '<p style="margin:0">Arterial saturation must be higher than mixed venous saturation for a Fick output to exist.</p>';
        return;
      }
      const co = vo2 / avd, ci = co / bsa;
      const svr = Math.max(0, map - rap) / co * 80, pvr = Math.max(0, pa - wd) / co * 80;
      out.innerHTML =
        '<dl class="kv">' +
        '<dt>Oxygen consumption (estimated)</dt><dd>' + fmt(vo2, 0) + ' mL/min</dd>' +
        '<dt>Oxygen-carrying capacity (Hb × 1.36 × 10)</dt><dd>' + fmt(cap, 1) + ' mL/L</dd>' +
        '<dt>Arterial-venous oxygen difference</dt><dd>' + fmt(avd, 1) + ' mL/L</dd><dd class="wide">= ' + fmt(avd / 10, 1) + ' vol % ' +
        rangeFlag(avd / 10, 3.5, 4.8) + '</dd>' +
        '<dt>Fick cardiac output</dt><dd>' + fmt(co, 2) + ' L/min</dd>' +
        '<dt>Cardiac index</dt><dd>' + fmt(ci, 2) + ' L-min/m²</dd><dd class="wide">' + rangeFlag(ci, 2.8, 4.2) + '</dd>' +
        '<dt>Systemic vascular resistance</dt><dd>' + fmt(svr, 0) + ' dyn-s/cm⁵</dd><dd class="wide">' + rangeFlag(svr, 900, 1400) + '</dd>' +
        '<dt>Pulmonary vascular resistance</dt><dd>' + fmt(pvr, 0) + ' dyn-s/cm⁵</dd><dd class="wide">' + rangeFlag(pvr, 40, 120) + '</dd>' +
        '</dl>';
    }
    bindSliders(root, { 'cx-bsa': ' m²' }, update);
    update();
  }

  /* ----------------------------------------- Gorlin and Hakki */
  function initGorlin() {
    const root = mount('w-gorlin');
    if (!root) return;
    const cfg = {
      aortic: { C: 1, per: ['Systolic ejection period (s per beat)', 0.2, 0.45, 0.33], grad: ['Mean systolic gradient (mmHg)', 1, 100, 62] },
      mitral: { C: 0.85, per: ['Diastolic filling period (s per beat)', 0.3, 0.7, 0.45], grad: ['Mean diastolic gradient (mmHg)', 1, 40, 14] }
    };
    let valve = 'aortic';
    root.innerHTML =
      '<div class="w-choices" id="gl-valve" role="group" aria-label="Valve">' +
      '<button type="button" data-v="aortic" aria-pressed="true">Aortic valve (C = 1)</button>' +
      '<button type="button" data-v="mitral" aria-pressed="false">Mitral valve (C = 0.85)</button></div>' +
      '<div class="w-grid"><div id="gl-sl"></div><div class="w-out" aria-live="polite" id="gl-out"></div></div>' +
      '<p class="w-note">The starting gradients (62 mmHg aortic, 14 mmHg mitral) are the ones in Figure 249-2; the other starting values are illustrative. The Gorlin area is flow-dependent: lower only the cardiac output and watch the calculated area fall.</p>';
    const sl = root.querySelector('#gl-sl'), out = root.querySelector('#gl-out'), vb = root.querySelector('#gl-valve');
    if (!sl || !out || !vb) return;
    function build() {
      const c = cfg[valve];
      sl.innerHTML = slider('gl-co', 'Cardiac output (L/min)', 1, 10, 0.1, 5, '') + slider('gl-hr', 'Heart rate (beats/min)', 40, 140, 1, 75, '') +
        slider('gl-per', c.per[0], c.per[1], c.per[2], 0.01, c.per[3], '') + slider('gl-gr', c.grad[0], c.grad[1], c.grad[2], 1, c.grad[3], '');
      bindSliders(sl, {}, update);
      update();
    }
    function update() {
      const c = cfg[valve];
      const g = (id, d) => num((sl.querySelector('#' + id) || {}).value, d);
      const co = g('gl-co', 5), hr = Math.max(1, g('gl-hr', 75)), per = Math.max(0.05, g('gl-per', c.per[3])), gr = Math.max(0.1, g('gl-gr', c.grad[3]));
      const flow = co * 1000 / (hr * per);
      const area = Math.round(flow / (44.3 * c.C * Math.sqrt(gr)) * 100) / 100;
      const hakki = co / Math.sqrt(gr);
      let verdict;
      if (valve === 'aortic') {
        if (area < 1.0 && gr > 40) verdict = 'Valve area <1.0 cm² and mean gradient >40 mmHg: severe aortic stenosis by the book’s criteria.';
        else if (area < 1.0) verdict = 'Valve area <1.0 cm² but mean gradient not >40 mmHg: the severe-stenosis pair is not met. Think about flow.';
        else if (gr > 40) verdict = 'Mean gradient >40 mmHg but valve area not <1.0 cm²: the severe-stenosis pair is not met.';
        else verdict = 'Neither criterion for severe aortic stenosis (area <1.0 cm², mean gradient >40 mmHg) is met.';
      } else if (area < 1.5 && gr > 5) {
        verdict = 'Valve area <1.5 cm² and mean gradient >5–10 mmHg: consistent with moderate-to-severe mitral stenosis.';
      } else if (area < 1.5) {
        verdict = 'Valve area <1.5 cm² but the mean gradient is not >5–10 mmHg.';
      } else {
        verdict = 'Valve area not <1.5 cm². In symptomatic patients with an area >1.5 cm², a mean gradient >15 mmHg, pulmonary artery pressure >60 mmHg, or wedge pressure >25 mmHg after exercise is also considered significant and may warrant intervention.';
      }
      out.innerHTML = '<span class="w-big">' + fmt(area, 2) + '</span> cm² (Gorlin)' +
        '<dl class="kv" style="margin-top:8px"><dt>Flow across the valve</dt><dd>' + fmt(flow, 0) + ' cm³/s</dd>' +
        '<dt>Modified Hakki (aortic only)</dt><dd>' + (valve === 'aortic' ? fmt(hakki, 2) + ' cm²' : '–') + '</dd></dl>' +
        '<p style="margin:10px 0 0;font-weight:650">' + esc(verdict) + '</p>';
    }
    vb.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b || b.dataset.v === valve) return;
      valve = b.dataset.v;
      vb.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      build();
    });
    build();
  }

  /* ----------------------------------------- shunt */
  function initShunt() {
    const root = mount('w-shunt');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      slider('sh-sa', 'Systemic arterial O₂ saturation (%)', 70, 100, 1, 97, '') +
      slider('sh-mv', 'Mixed venous O₂ saturation (%)', 40, 90, 1, 70, '') +
      slider('sh-pv', 'Pulmonary vein O₂ saturation (%)', 70, 100, 1, 98, '') +
      '</div><div>' +
      slider('sh-ra', 'Right atrium O₂ saturation (%)', 40, 95, 1, 70, '') +
      slider('sh-rv', 'Right ventricle O₂ saturation (%)', 40, 95, 1, 71, '') +
      slider('sh-pa', 'Pulmonary artery O₂ saturation (%)', 40, 100, 1, 82, '') +
      '</div></div>' +
      '<p class="w-note">Oxygen content is hemoglobin × 1.36 × 10 × saturation, so with one hemoglobin value the ratio can be taken from saturations.</p>' +
      '<div class="w-out" aria-live="polite" id="sh-out"></div>';
    const out = root.querySelector('#sh-out');
    if (!out) return;
    const g = (id, d) => num((root.querySelector('#' + id) || {}).value, d);
    function step(a, b, na, nb) {
      const d = b - a;
      if (d >= 5) return 'Step up of ' + d + ' points from ' + na + ' to ' + nb + ' (difference of 5–7% or more): a left-to-right shunt, localized between these chambers.';
      if (d <= -5) return 'Step down of ' + Math.abs(d) + ' points from ' + na + ' to ' + nb + ': suggests a right-to-left shunt.';
      return 'No step between ' + na + ' and ' + nb + ' (' + (d >= 0 ? '+' : '') + d + ' points).';
    }
    function update() {
      const sa = g('sh-sa', 97), mv = g('sh-mv', 70), pv = g('sh-pv', 98), ra = g('sh-ra', 70), rv = g('sh-rv', 71), pa = g('sh-pa', 82);
      const num1 = sa - mv, den = pv - pa;
      let html = '';
      if (num1 > 0 && den > 0) {
        const r = Math.round(num1 / den * 100) / 100;
        html += '<span class="w-big">' + fmt(r, 2) + '</span> Qp/Qs<dl class="kv" style="margin-top:8px"><dt>(Systemic arterial − mixed venous)</dt><dd>' + num1 + '</dd><dt>(Pulmonary vein − pulmonary artery)</dt><dd>' + den + '</dd></dl>';
        html += '<p style="margin:10px 0 0;font-weight:650">' + (r >= 1.5
          ? 'Ratio ≥1.5: a shunt ratio of 1.5 is considered significant for an atrial septal defect (with other clinical variables); a ventricular septal defect with ≥1.5 and left ventricular volume overload is a strong indication for surgical correction.'
          : 'Ratio below 1.5, the value the book calls significant for an atrial septal defect.') + '</p>';
      } else {
        html += '<p style="margin:0">Qp/Qs is not defined: systemic arterial saturation must exceed mixed venous saturation, and pulmonary vein saturation must exceed pulmonary artery saturation.</p>';
      }
      html += '<ul style="margin:10px 0 0;padding-left:20px"><li>' + step(ra, rv, 'right atrium', 'right ventricle') + '</li><li>' + step(rv, pa, 'right ventricle', 'pulmonary artery') + '</li></ul>';
      out.innerHTML = html;
    }
    bindSliders(root, {}, update);
    update();
  }

  /* ----------------------------------------- FFR / iFR / CFR / IMR */
  function initFfr() {
    const root = mount('w-ffr');
    if (!root) return;
    const modes = {
      ffr: { name: 'Fractional flow reserve' },
      ifr: { name: 'Instantaneous wave-free ratio', lab: 'iFR value', min: 0.5, max: 1, step: 0.01, val: 0.85 },
      cfr: { name: 'Coronary flow reserve', lab: 'Coronary flow reserve', min: 1, max: 5, step: 0.1, val: 2.4 },
      imr: { name: 'Index of microcirculatory resistance', lab: 'Index of microcirculatory resistance', min: 5, max: 60, step: 1, val: 20 }
    };
    let mode = 'ffr';
    root.innerHTML =
      '<div class="w-choices" id="ff-mode" role="group" aria-label="Measurement">' +
      '<button type="button" data-m="ffr" aria-pressed="true">FFR</button><button type="button" data-m="ifr" aria-pressed="false">iFR</button>' +
      '<button type="button" data-m="cfr" aria-pressed="false">Coronary flow reserve</button><button type="button" data-m="imr" aria-pressed="false">IMR</button></div>' +
      '<div class="w-grid"><div id="ff-sl"></div><div class="w-out" aria-live="polite" id="ff-out"></div></div>' +
      '<p class="w-note">On the angiogram a stenosis >50% is significant, and intermediate stenoses (40–70%) may need IVUS, OCT or physiology. The FFR defaults are the values read from Figure 249-8 (Pa 82, Pd 64).</p>';
    const sl = root.querySelector('#ff-sl'), out = root.querySelector('#ff-out'), md = root.querySelector('#ff-mode');
    if (!sl || !out || !md) return;
    function build() {
      if (mode === 'ffr') sl.innerHTML = slider('ff-pa', 'Pressure proximal to the stenosis, Pa (mmHg)', 60, 160, 1, 82, '') + slider('ff-pd', 'Pressure distal to the stenosis, Pd (mmHg)', 30, 160, 1, 64, '');
      else { const m = modes[mode]; sl.innerHTML = slider('ff-v', m.lab, m.min, m.max, m.step, m.val, ''); }
      bindSliders(sl, {}, update);
      update();
    }
    function update() {
      const g = (id, d) => num((sl.querySelector('#' + id) || {}).value, d);
      let big, txt, ok;
      if (mode === 'ffr') {
        const pa = Math.max(1, g('ff-pa', 82)), pd = g('ff-pd', 64), v = Math.round(clamp(pd / pa, 0, 1) * 100) / 100;
        big = fmt(v, 2);
        ok = v < 0.8;
        txt = ok ? 'FFR <0.80: a hemodynamically significant stenosis that would benefit from intervention (revascularization).'
          : 'FFR not below 0.80: not in the range the book calls hemodynamically significant. Measured at maximal hyperemia after adenosine.';
      } else if (mode === 'ifr') {
        const v = g('ff-v', 0.85); big = fmt(v, 2); ok = v < 0.89;
        txt = ok ? 'iFR <0.89 is positive for ischemia. It does not need adenosine, so it may be preferred in asthma or documented adenosine allergy.'
          : 'iFR not below 0.89: not positive for ischemia.';
      } else if (mode === 'cfr') {
        const v = g('ff-v', 2.4); big = fmt(v, 1); ok = v < 2.0;
        txt = ok ? 'Coronary flow reserve <2.0 is abnormal: microvascular dysfunction, in a patient with unexplained chest pain or ischemia and no obstructive coronary artery disease.'
          : 'Coronary flow reserve of 2.0 or more is not abnormal.';
      } else {
        const v = g('ff-v', 20); big = fmt(v, 0); ok = v >= 25;
        txt = ok ? 'An index of microcirculatory resistance of 25 or more is outside the normal range (<25 is normal).'
          : 'An index of microcirculatory resistance <25 is considered normal.';
      }
      out.innerHTML = '<p class="w-note" style="margin:0">' + esc(modes[mode].name) + '</p><span class="w-big">' + big + '</span>' +
        '<p style="margin:8px 0 0;font-weight:650">' + (ok ? '▲ Abnormal result. ' : '● Within the book’s normal side. ') + esc(txt) + '</p>';
    }
    md.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-m]');
      if (!b || b.dataset.m === mode) return;
      mode = b.dataset.m;
      md.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      build();
    });
    build();
  }

  Site.ready(() => {
    [initDecisions, initIndications, initPrecath, initAccess, initGraphy, initImaging, initRhc, initNormal, initPericard, initCalc, initGorlin, initShunt, initFfr].forEach((f) => {
      try { f(); } catch (err) { /* a widget must never break the page */ }
    });
  });
})();
