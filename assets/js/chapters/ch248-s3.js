/* Widgets for ch248-s3 (valvular heart disease and cardiac imaging by condition).
   Every part is guarded and touches only its own mount. All text is static page content. */
(function () {
  'use strict';

  const num = (v, lo, hi, d) => {
    let n = Number(v);
    if (!isFinite(n)) n = d;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------ aortic stenosis reader */
  function initAS() {
    const root = document.querySelector('#w-as .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="as-v">Peak instantaneous velocity</label>' +
            '<output id="as-v-out" for="as-v">3.5 m/s</output>' +
            '<input id="as-v" type="range" min="10" max="55" step="1" value="35">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="as-a">Aortic valve area</label>' +
            '<output id="as-a-out" for="as-a">0.8 cm²</output>' +
            '<input id="as-a" type="range" min="2" max="30" step="1" value="8">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="as-lvd"><span>Severe left ventricular dysfunction</span></label>' +
          '<div class="as-scale" aria-hidden="true" style="margin-top:12px">' +
            '<div class="as-bar" style="position:relative">' +
              '<div class="as-zones"><span class="z-crit"></span><span class="z-sev"></span><span class="z-ok"></span></div>' +
              '<span class="as-pin" id="as-pin" style="left:26%"></span>' +
            '</div>' +
            '<div class="as-labels"><span>Critical &lt;0.6</span><span>Severe &lt;1.0</span><span>Valve area scale 0.2 to 3.0 cm²</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div><b>Velocity:</b> <span id="as-vt"></span></div>' +
          '<div style="margin-top:6px"><b>Valve area:</b> <span id="as-at" style="font-weight:650"></span></div>' +
          '<p class="w-note" id="as-flag" style="margin:8px 0 0"></p>' +
          '<p class="w-note" style="margin:6px 0 0">Valve areas or gradients alone should not be used to decide on aortic valve surgery; that remains a clinical decision.</p>' +
        '</div>' +
      '</div>';

    const iv = root.querySelector('#as-v');
    const ia = root.querySelector('#as-a');
    const ov = root.querySelector('#as-v-out');
    const oa = root.querySelector('#as-a-out');
    const lvd = root.querySelector('#as-lvd');
    const vt = root.querySelector('#as-vt');
    const at = root.querySelector('#as-at');
    const flag = root.querySelector('#as-flag');
    const pin = root.querySelector('#as-pin');
    if (!iv || !ia || !vt || !at || !flag || !pin) return;

    function update() {
      const v = num(iv.value, 10, 55, 35) / 10;
      const a = num(ia.value, 2, 30, 8) / 10;
      ov.textContent = v.toFixed(1) + ' m/s';
      oa.innerHTML = a.toFixed(1) + ' cm<sup>2</sup>';
      pin.style.left = Math.max(0, Math.min(100, ((a - 0.2) / 2.8) * 100)) + '%';

      let vtxt;
      if (v > 4.0) vtxt = 'above 4.0 m/s, which the book says is often seen in moderate or higher aortic stenosis (4.0 m/s corresponds to 64 mmHg).';
      else if (v >= 3.0) vtxt = '3.0 m/s or higher: the range of moderate aortic stenosis or higher (3.0 m/s corresponds to 36 mmHg).';
      else vtxt = 'below 3.0 m/s: under the velocity range the book gives for moderate stenosis or higher.';
      vt.textContent = vtxt;

      let atxt;
      if (a < 0.6) atxt = 'below 0.6 cm²: critical.';
      else if (a < 1.0) atxt = 'below 1.0 cm²: generally considered severe.';
      else atxt = '1.0 cm² or more: not in the severe range.';
      at.textContent = atxt;

      const msgs = [];
      if (a < 1.0 && v < 3.0) msgs.push('Discordant: a small valve area with a low velocity raises the question of so-called low-flow or low-gradient stenosis, which can be challenging. Dobutamine echocardiography may be needed to see whether the valve can open further or only behaves as stenotic because of the low gradient.');
      if (lvd.checked) msgs.push('With severe left ventricular dysfunction the pressure gradient can be underestimated, so valve area by the continuity principle is the most accurate technique.');
      if (!msgs.length) msgs.push('No low-flow flag from these inputs. Also inspect the valve: tricuspid, bicuspid or a variant, leaflet calcification and leaflet excursion.');
      flag.textContent = msgs.join(' ');
    }
    iv.addEventListener('input', update);
    ia.addEventListener('input', update);
    lvd.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------------- sorter (generic) */
  function initSorter(id, cats, items, intro) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    const state = items.map(() => null);
    root.innerHTML =
      '<p class="w-note">' + intro + '</p>' +
      '<div class="so-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:8px 0"><i class="so-meter" style="width:0%"></i></div>' +
      '<div class="so-foot"><span class="so-score" aria-live="polite"></span>' +
      '<button type="button" class="btn so-reset">Start again</button></div>';
    const list = root.querySelector('.so-list');
    const meter = root.querySelector('.so-meter');
    const score = root.querySelector('.so-score');
    const reset = root.querySelector('.so-reset');
    if (!list || !meter || !score || !reset) return;

    function paint() {
      const done = state.filter((s) => s !== null).length;
      const right = state.filter((s, i) => s === items[i].c).length;
      meter.style.width = (done / items.length) * 100 + '%';
      score.textContent = done === 0
        ? items.length + ' findings to sort'
        : right + ' of ' + done + ' correct, ' + done + ' of ' + items.length + ' sorted';
    }

    function build() {
      list.innerHTML = '';
      state.fill(null);
      items.forEach((it, i) => {
        const card = document.createElement('div');
        card.className = 'so-item';
        const q = document.createElement('p');
        q.className = 'so-q';
        q.innerHTML = it.t;
        const box = document.createElement('div');
        box.className = 'w-choices';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Sort this finding');
        const res = document.createElement('p');
        res.className = 'so-res';
        res.hidden = true;
        res.setAttribute('aria-live', 'polite');
        cats.forEach((c, ci) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = c;
          b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', () => {
            if (state[i] !== null) return;
            state[i] = ci;
            const ok = ci === it.c;
            Array.from(box.children).forEach((x, xi) => {
              x.setAttribute('aria-pressed', xi === ci ? 'true' : 'false');
              x.disabled = true;
            });
            card.classList.add(ok ? 'ok' : 'no');
            res.hidden = false;
            res.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✕ Your answer was ' + cats[ci] + '. It belongs with ' + cats[it.c] + '.</b> ') + it.e;
            paint();
          });
          box.appendChild(b);
        });
        card.appendChild(q);
        card.appendChild(box);
        card.appendChild(res);
        list.appendChild(card);
      });
      paint();
    }
    reset.addEventListener('click', build);
    build();
  }

  /* ------------------------------------------ scenario walkthrough (generic) */
  function initScenarios(id, items) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let idx = 0;
    let right = 0;
    let answered = false;

    function render() {
      root.innerHTML = '';
      if (idx >= items.length) {
        const pct = Math.round((right / items.length) * 100);
        root.innerHTML =
          '<div class="w-out" aria-live="polite"><span class="w-big">' + right + '/' + items.length + '</span> chosen correctly (' + pct + '%)' +
          '<p class="w-note" style="margin:6px 0 0">Return to the section behind any scenario you missed; each answer names the page logic.</p></div>' +
          '<button type="button" class="btn primary so-again" style="margin-top:10px">Try again</button>';
        const again = root.querySelector('.so-again');
        if (again) again.addEventListener('click', () => { idx = 0; right = 0; render(); });
        return;
      }
      const it = items[idx];
      answered = false;
      const card = document.createElement('div');
      card.className = 'so-item';
      card.innerHTML = '<p class="w-note" style="margin:0 0 6px">Scenario ' + (idx + 1) + ' of ' + items.length + '</p><p class="so-q">' + it.q + '</p>';
      const box = document.createElement('div');
      box.className = 'w-choices';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Choose the test');
      const res = document.createElement('p');
      res.className = 'so-res';
      res.hidden = true;
      res.setAttribute('aria-live', 'polite');
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'btn primary';
      next.textContent = idx + 1 >= items.length ? 'See my score' : 'Next scenario';
      next.hidden = true;
      next.addEventListener('click', () => { idx += 1; render(); });
      it.o.forEach((txt, oi) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = oi === it.c;
          if (ok) right += 1;
          Array.from(box.children).forEach((x, xi) => { x.setAttribute('aria-pressed', xi === oi ? 'true' : 'false'); x.disabled = true; });
          card.classList.add(ok ? 'ok' : 'no');
          res.hidden = false;
          res.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✕ Not this one. The best choice is ' + it.o[it.c] + '.</b> ') + it.e;
          next.hidden = false;
        });
        box.appendChild(b);
      });
      card.appendChild(box);
      card.appendChild(res);
      card.appendChild(next);
      root.appendChild(card);
    }
    render();
  }

  /* ----------------------------------------------- cardiotoxicity calculator */
  function initCardiotox() {
    const root = document.querySelector('#w-cardiotox .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="ct-b">Baseline LVEF</label><output id="ct-b-out" for="ct-b">60%</output>' +
            '<input id="ct-b" type="range" min="40" max="80" step="1" value="60"></div>' +
          '<div class="w-row"><label for="ct-c">Current LVEF</label><output id="ct-c-out" for="ct-c">50%</output>' +
            '<input id="ct-c" type="range" min="20" max="80" step="1" value="50"></div>' +
          '<label class="w-check"><input type="checkbox" id="ct-s"><span>Symptoms of heart failure</span></label>' +
          '<p class="w-note">The book writes the drop as “&gt;5%” and “&gt;10%”; this tool compares the absolute fall in LVEF points.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="ct-drop">10</span> point fall' +
          '<div class="ct-verdict" id="ct-verdict"></div>' +
          '<p class="w-note" id="ct-why" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>';
    const ib = root.querySelector('#ct-b');
    const ic = root.querySelector('#ct-c');
    const is = root.querySelector('#ct-s');
    const ob = root.querySelector('#ct-b-out');
    const oc = root.querySelector('#ct-c-out');
    const drop = root.querySelector('#ct-drop');
    const verdict = root.querySelector('#ct-verdict');
    const why = root.querySelector('#ct-why');
    if (!ib || !ic || !is || !drop || !verdict || !why) return;

    function update() {
      const b = num(ib.value, 40, 80, 60);
      const c = num(ic.value, 20, 80, 50);
      ob.textContent = b + '%';
      oc.textContent = c + '%';
      const d = b - c;
      drop.textContent = String(d);
      const sym = is.checked;
      const below = c < 55;
      let ok;
      let txt;
      if (sym) {
        ok = d > 5 && below;
        txt = 'Symptomatic standard: a fall of more than 5 points to an LVEF below 55%. ' +
          (ok ? 'Both parts are met.' : (!below ? 'The LVEF is still 55% or more.' : 'The fall is 5 points or less.'));
      } else {
        ok = d > 10 && below;
        txt = 'Asymptomatic standard: a fall of more than 10 points to an LVEF below 55%. ' +
          (ok ? 'Both parts are met.' : (!below ? 'The LVEF is still 55% or more.' : 'The fall is 10 points or less.'));
      }
      verdict.textContent = ok ? 'Meets the cardiotoxicity standard' : 'Does not meet the cardiotoxicity standard';
      why.textContent = txt;
    }
    ib.addEventListener('input', update);
    ic.addEventListener('input', update);
    is.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------------- case decision */
  function initCase(prefix, replies) {
    const box = document.getElementById(prefix + '-choices');
    const fb = document.getElementById(prefix + '-fb');
    if (!box || !fb) return;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = (r.ok ? '✓ ' : '✕ ') + r.text;
    });
  }

  Site.ready(() => {
    initAS();

    initSorter('w-valve-sort',
      ['Aortic stenosis', 'Aortic regurgitation', 'Mitral regurgitation', 'Mitral stenosis'],
      [
        { t: 'Valve area by the continuity principle is the most accurate technique when gradients may be underestimated.', c: 0, e: 'Pressure gradients across the aortic valve can be underestimated in severe left ventricular dysfunction.' },
        { t: 'An end-systolic diameter beyond 5.5 cm, or an LVEF below normal, marks higher risk of death or heart failure.', c: 1, e: 'These measures are often used to decide the need for valve surgery in aortic regurgitation.' },
        { t: 'The proximal isovelocity surface area (PISA) method gives the quantitative severity.', c: 2, e: 'PISA is generally used for mitral regurgitation and assumes flow accelerates in concentric hemispheres.' },
        { t: 'Tethering at the leaflet tips, pliable leaflets and a hockey stick deformity of the anterior leaflet.', c: 3, e: 'This is the characteristic appearance of rheumatic mitral stenosis, with an enlarged left atrium.' },
        { t: 'The jet diameter as a ratio of the left ventricular outflow tract diameter, the vena contracta and the pressure half-time.', c: 1, e: 'These are the Doppler indices of aortic regurgitation severity.' },
        { t: 'An ejection fraction of 55% may represent substantial reduction in systolic function because much of the stroke volume is regurgitant.', c: 2, e: 'The regurgitant volume artificially increases the ejection fraction in mitral regurgitation.' },
        { t: 'Dobutamine echocardiography is sometimes needed in the low-flow, low-gradient form.', c: 0, e: 'It shows whether the valve can open further or only behaves as stenotic because of the low gradient.' },
        { t: 'Apical displacement of the papillary muscles in a dilated ventricle tethers the leaflets and gives a relatively central jet.', c: 2, e: 'This is functional mitral regurgitation, secondary to left ventricular dilatation and remodeling.' },
        { t: 'Left atrial size and right ventricular size and function help determine severity.', c: 3, e: 'Narrowing raises left atrial pressure, transmitted backward to the pulmonary vasculature and the right side of the heart.' },
        { t: 'Dilatation of the aortic root can cause it even when the leaflets are intrinsically normal, through malcoaptation.', c: 1, e: 'Root dilatation, as in hypertension, is a cause or coexisting lesion; the root and ascending aorta should be measured and followed.' },
        { t: 'CT of the aorta and iliac arteries defines access site eligibility before a transcatheter valve.', c: 0, e: 'CT also defines the relationships among the valve, aortic root, left ventricle and coronary ostia.' },
        { t: 'CMR can quantify the regurgitant volume as the difference between left ventricular stroke volume and aortic forward flow.', c: 2, e: 'CMR can also quantify the regurgitant jet directly when echocardiographic assessment is inadequate.' }
      ],
      'Tap the valve lesion each statement belongs to.');

    initSorter('w-hf-sort',
      ['Infarction', 'Amyloidosis', 'Hypertrophic', 'Iron overload', 'Inflammatory'],
      [
        { t: 'LGE starting in the subendocardium and following a coronary territory, with myocardial thinning.', c: 0, e: 'This pattern separates infarction from infiltrative or inflammatory cardiomyopathies.' },
        { t: 'Diffuse LGE through the left ventricle, left atrium and interatrial septum, with a dark blood pool.', c: 1, e: 'The dark blood pool reflects sequestration of gadolinium out of the blood pool due to a high amyloid burden.' },
        { t: 'Reduced strain in the basal segments with preserved apical segments.', c: 1, e: 'On strain echocardiography amyloidosis typically spares the apical left ventricular segments.' },
        { t: 'Intense 99mTc tracer uptake on bone scintigraphy.', c: 1, e: 'This is typical of transthyretin (ATTR) cardiac amyloidosis, compared with light chain (AL).' },
        { t: 'Outflow obstruction and intense LGE in the regions of marked hypertrophy.', c: 2, e: 'Wall thickness varies, and tagging may show reduced strain from myofibril disarray despite normal wall thickening.' },
        { t: 'T2* of 10 ms in the heart and the liver.', c: 3, e: 'T2* below 20 ms in cardiomyopathy indicates iron toxicity and carries prognostic value.' },
        { t: 'Multiple mid-wall foci of LGE in a 22-year-old with acute chest pain and troponin elevation.', c: 4, e: 'This suggests acute myocarditis; T1 or T2 mapping can show myocardial edema.' },
        { t: 'Focal or diffuse glucose uptake on FDG-PET, used to monitor response to immunosuppression.', c: 4, e: 'In sarcoidosis, PET identifies areas of active inflammation.' },
        { t: 'A restrictive pattern with biventricular wall thickening and bilateral atrial enlargement.', c: 1, e: 'This is the typical pattern of infiltrative cardiomyopathy such as amyloidosis.' }
      ],
      'Tap the diagnosis that each imaging finding points to.');

    initSorter('w-peri-sort',
      ['Tamponade', 'Constriction'],
      [
        { t: 'Diastolic collapse of the right ventricular free wall.', c: 0, e: 'It suggests pericardial pressures that exceed right ventricular filling pressures.' },
        { t: 'Doppler respiratory flow variation, the Doppler equivalent of pulsus paradoxus.', c: 0, e: 'It is an echocardiographic feature suggestive of tamponade.' },
        { t: 'Thickened and calcified parietal pericardium after chronic inflammation.', c: 1, e: 'Chronic inflammation leads to constriction, in which diastolic filling is severely impaired.' },
        { t: 'Can occur with a small effusion if the fluid accumulates rapidly, as after cardiac rupture or perforation.', c: 0, e: 'The balance between intrapericardial and ventricular pressure matters more than the amount of fluid.' },
        { t: 'Ventricular filling comes to an abrupt halt.', c: 1, e: 'The constricting pericardium limits the volume of ventricular filling.' },
        { t: 'About one in five severe cases show no pericardial thickening by imaging or at surgery.', c: 1, e: 'A lack of thickened pericardium does not rule out constriction.' },
        { t: 'Marked respiratory changes in diastolic flow, which is also the feature that distinguishes it from restrictive cardiomyopathy, though overlap exists.', c: 1, e: 'Doppler echocardiography shows marked respiratory changes in diastolic flow in constriction.' },
        { t: 'Regional relaxation concordance and abnormal septal bounce with the Valsalva maneuver on CMR.', c: 1, e: 'These are CMR evidence of constrictive physiology, alongside LGE showing fibrosis and inflammation.' },
        { t: 'It remains a clinical diagnosis: weigh the blood pressure in the presence of pulsus paradoxus.', c: 0, e: 'Echocardiography helps, but other features must be considered when weighing therapeutic options.' },
        { t: 'Dilated inferior vena cava, more than twice the size of the aorta, with dilated atria.', c: 1, e: 'These are CMR and CT features of constriction (Figure 248-33).' }
      ],
      'Tap whether each finding belongs to tamponade or to constriction.');

    initCardiotox();

    initScenarios('w-choose-test', [
      { q: 'A patient has a new murmur on examination. What is the first imaging test?', o: ['Echocardiography', 'CMR', 'FDG-PET', 'Bone scintigraphy'], c: 0, e: 'Echocardiography is generally the first imaging test for valvular heart disease and the most cost-effective screening method.' },
      { q: 'You are planning a transcatheter aortic valve. Which test defines the eligibility of the access site and the relationships of the valve, root and coronary ostia?', o: ['Dobutamine echocardiography', 'Exercise echocardiography', 'CT (CTA of the aorta and iliac arteries)', 'Bone scintigraphy'], c: 2, e: 'CT defines access eligibility and the anatomy; CT and transesophageal echocardiography also size the device.' },
      { q: 'A patient with aortic regurgitation needs serial follow-up of small changes in cardiac size and function and an accurate regurgitant volume.', o: ['Echocardiography alone', 'CMR', 'FDG-PET', 'Chest radiograph'], c: 1, e: 'CMR is more accurate for small longitudinal changes and for quantifying the regurgitant volume, so it is often used for serial follow-up.' },
      { q: 'Two days after a reperfused uncomplicated infarction a new severe systolic murmur appears. Which test is best?', o: ['CMR T2* mapping', 'Bone scintigraphy', 'Echocardiography', 'FDG-PET'], c: 2, e: 'Echocardiography is the best method for suspected mechanical complications such as mitral regurgitation or ventricular septal defect.' },
      { q: 'Which test defines extent of infarcted myocardium best, including microvascular obstruction?', o: ['LGE by CMR', 'Color Doppler', 'Bone scintigraphy', 'Chest radiograph'], c: 0, e: 'LGE by CMR is the best technique for presence and extent of infarcted myocardium; microvascular obstruction shows as a dense hypoenhanced core.' },
      { q: 'Echocardiography shows wall thickening and a restrictive pattern. Which test separates transthyretin from light chain amyloidosis?', o: ['Bone scintigraphy', 'Coronary angiography', 'Color flow Doppler', 'T2* mapping'], c: 0, e: 'ATTR typically shows intense 99mTc tracer uptake compared with AL amyloidosis.' },
      { q: 'You suspect active cardiac sarcoidosis and want to monitor response to immunosuppression.', o: ['Cardiac CT calcium score', 'FDG-PET', 'Agitated saline', 'Color flow Doppler'], c: 1, e: 'PET metabolic imaging identifies areas of active inflammation and is frequently used to monitor therapeutic response.' },
      { q: 'You need to quantify myocardial iron content in a patient at risk of iron-overload cardiomyopathy.', o: ['Dobutamine echocardiography', 'FDG-PET', 'CMR T2* mapping', 'Transesophageal echocardiography'], c: 2, e: 'CMR can quantify myocardial iron content; a T2* below 20 ms indicates iron toxicity in cardiomyopathy.' },
      { q: 'A patient on chemotherapy needs LVEF monitoring for cardiotoxicity. Which modality now plays a major role alongside radionuclide angiography?', o: ['Echocardiography', 'Bone scintigraphy', 'Cardiac CT of the coronary calcium', 'Agitated saline'], c: 0, e: 'Radionuclide angiography was the technique of choice for some time, but echocardiography now plays a major role; novel approaches are still experimental.' },
      { q: 'A patient has a pericardial effusion and suspected tamponade. Which test is the initial one of choice?', o: ['Echocardiography', 'CMR LGE', 'FDG-PET', 'Cardiac CT'], c: 0, e: 'Echocardiography is the initial test of choice for pericardial disease, especially effusions, and can usually be done rapidly at the bedside.' },
      { q: 'Echocardiography found a cardiac mass. Which test adds tissue contrast and uses gadolinium enhancement to tell a vascular tumor from thrombus?', o: ['CMR', 'Bone scintigraphy', 'Exercise echocardiography', 'Chest radiograph'], c: 0, e: 'CMR has higher tissue contrast than CT, and gadolinium enhancement patterns detect vascularity within a mass.' },
      { q: 'A small thrombus is suspected in the left atrial appendage and transesophageal echocardiography is suboptimal or not feasible.', o: ['Cardiac CT', 'Bone scintigraphy', 'Dobutamine echocardiography', 'FDG-PET'], c: 0, e: 'Cardiac CT is ideally suited to small thrombus in the left atrial appendage in these situations.' },
      { q: 'A patient has a mechanical mitral valve and suspected endocarditis. Which test comes first?', o: ['Transthoracic echocardiography alone', 'Transesophageal echocardiography', 'Bone scintigraphy', 'Exercise echocardiography'], c: 1, e: 'TEE is the first test of choice in a mechanical mitral or aortic valve with suspected endocarditis and is best for vegetations and abscesses.' },
      { q: 'A patient has a prosthetic valve and persistent suspicion of infection, but echocardiography and blood cultures are negative.', o: ['Repeat color Doppler', 'FDG-PET', 'CMR T2* mapping', 'Bone scintigraphy'], c: 1, e: 'PET metabolic imaging is emerging to identify the source of infection in prosthetic valves, vascular grafts and implantable devices, especially when echocardiography or cultures are negative.' },
      { q: 'A patient with stroke of unknown cause: how do you look for a PFO?', o: ['Color flow Doppler alone', 'Agitated saline with a Valsalva or sniff maneuver', 'Bone scintigraphy', 'CMR T2* mapping'], c: 1, e: 'The PFO flap is closed much of the cycle, so color Doppler usually misses it; maneuvers raise right atrial pressure to show a shunt.' }
    ]);

    initCase('case-viab', {
      a: { ok: false, text: 'No. Scar appears as bright white areas on LGE, and none was seen in the anteroseptal wall, so there was no infarction.' },
      b: { ok: true, text: 'Right. The wall was hypokinetic and hypoperfused but had no LGE, so it was viable. Urgent angiography found an acute mid left anterior descending thrombus requiring stenting, and the anteroseptal wall recovered contractile function at 6 months.' },
      c: { ok: false, text: 'No. All cardiac imaging techniques can give information on viability and ischemia, and here LGE already showed that no infarction was present.' }
    });
  });
})();
