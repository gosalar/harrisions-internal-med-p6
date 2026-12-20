/* Widgets for ch274-s1 Mitral Stenosis (see AUTHORING.md, "Page widgets").
   Numbers and logic come from the chapter text and Figure 274-2. */
(function () {
  'use strict';

  const body = (id) => document.querySelector('#' + id + ' .w-body');
  const clamp = (v, lo, hi, d) => {
    const n = Number(v);
    if (!isFinite(n)) return d;
    return Math.max(lo, Math.min(hi, n));
  };
  function mk(tag, attrs, text) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
    if (text != null) e.textContent = text;
    return e;
  }

  /* ------------------------------------------------------------------
     Scenario runner: one item at a time, choose, get the book's reasoning
  ------------------------------------------------------------------ */
  function scenario(id, intro, items) {
    const root = body(id);
    if (!root || !items.length) return;
    let pos = 0, score = 0, answered = false;
    root.textContent = '';
    const note = mk('p', { 'class': 'w-note' }, intro);
    note.style.marginTop = '0';
    const count = mk('p', { 'class': 'w-note', 'aria-live': 'polite' });
    const q = mk('p');
    q.style.fontWeight = '600';
    const choices = mk('div', { 'class': 'w-choices', role: 'group', 'aria-label': 'Choose an answer' });
    const fb = mk('div', { 'class': 'w-feedback', 'aria-live': 'polite' });
    fb.hidden = true;
    const nav = mk('div', { 'class': 'w-choices' });
    const next = mk('button', { type: 'button', 'class': 'btn primary' }, 'Next');
    next.hidden = true;
    nav.appendChild(next);
    root.append(note, count, q, choices, fb, nav);

    function show() {
      answered = false;
      const it = items[pos];
      count.textContent = 'Item ' + (pos + 1) + ' of ' + items.length + ' · score ' + score;
      q.textContent = it.q;
      choices.textContent = '';
      fb.hidden = true;
      next.hidden = true;
      it.options.forEach((label, i) => {
        const b = mk('button', { type: 'button', 'class': 'btn', 'aria-pressed': 'false' }, label);
        b.addEventListener('click', () => pick(i));
        choices.appendChild(b);
      });
    }
    function pick(i) {
      if (answered) return;
      answered = true;
      const it = items[pos];
      const ok = i === it.answer;
      if (ok) score += 1;
      Array.from(choices.children).forEach((b, j) => {
        b.disabled = true;
        if (j === it.answer) { b.className = 'btn good'; b.textContent = '✓ ' + it.options[j]; }
        else if (j === i) { b.className = 'btn bad'; b.textContent = '✕ Your answer: ' + it.options[j]; b.setAttribute('aria-pressed', 'true'); }
      });
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.explain;
      fb.hidden = false;
      count.textContent = 'Item ' + (pos + 1) + ' of ' + items.length + ' · score ' + score;
      next.textContent = pos + 1 < items.length ? 'Next' : 'See score';
      next.hidden = false;
    }
    next.addEventListener('click', () => {
      if (pos + 1 < items.length) { pos += 1; show(); return; }
      q.textContent = 'You got ' + score + ' of ' + items.length + '.';
      count.textContent = 'Finished';
      choices.textContent = '';
      fb.hidden = true;
      next.textContent = 'Try again';
      next.onclick = null;
      next.hidden = false;
      next.addEventListener('click', function again() {
        next.removeEventListener('click', again);
        pos = 0; score = 0; show();
      }, { once: true });
    });
    show();
  }

  /* ------------------------------------------------------------------
     1. Orifice area, heart rate and left atrial pressure
  ------------------------------------------------------------------ */
  function initMva() {
    const root = body('w-mva');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="mva-a">Mitral valve area</label>' +
            '<output id="mva-a-out" for="mva-a">1.2 cm²</output>' +
            '<input id="mva-a" type="range" min="0.5" max="6" step="0.1" value="1.2">' +
          '</div>' +
          '<p class="w-note">Normal adults: 4–6 cm². Figure 274-1 shows a patient with 0.7 cm².</p>' +
          '<div class="w-choices" role="group" aria-label="Heart rate">' +
            '<button type="button" class="btn" data-hr="rest" aria-pressed="true">Resting rate</button>' +
            '<button type="button" class="btn" data-hr="fast" aria-pressed="false">Tachycardia, including rapid AF</button>' +
          '</div>' +
          '<div class="cycle" aria-label="Cardiac cycle: systole and diastole">' +
            '<span data-tone="warning" id="mva-sys" style="--w:4"><b>Systole</b></span>' +
            '<span data-tone="venous" id="mva-dia" style="--w:6"><b>Diastole</b>filling time</span>' +
          '</div>' +
          '<p class="w-note">Schematic, not to scale: a faster rate shortens diastole proportionately more than systole.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="mva-cat">Severe MS</span>' +
          '<p id="mva-p1" style="margin:8px 0 0"></p>' +
          '<p id="mva-p2" style="margin:8px 0 0"></p>' +
          '<p id="mva-p3" style="margin:8px 0 0;font-weight:650"></p>' +
          '<p class="w-note" style="margin:10px 0 4px">Load on the left atrium (schematic)</p>' +
          '<div class="meter" aria-hidden="true"><i id="mva-meter" style="width:60%"></i></div>' +
        '</div>' +
      '</div>';
    const inp = root.querySelector('#mva-a');
    const out = root.querySelector('#mva-a-out');
    const cat = root.querySelector('#mva-cat');
    const p1 = root.querySelector('#mva-p1');
    const p2 = root.querySelector('#mva-p2');
    const p3 = root.querySelector('#mva-p3');
    const meter = root.querySelector('#mva-meter');
    const sys = root.querySelector('#mva-sys');
    const dia = root.querySelector('#mva-dia');
    const btns = Array.from(root.querySelectorAll('button[data-hr]'));
    if (!inp || !out || !cat || !p1 || !p2 || !p3 || !meter || !sys || !dia || btns.length < 2) return;
    let fast = false;

    function update() {
      const a = Math.round(clamp(inp.value, 0.5, 6, 1.2) * 10) / 10;
      out.textContent = a.toFixed(1) + ' cm²';
      let c, t1, t2 = '', t3 = '';
      if (a >= 4) {
        c = 'Normal range';
        t1 = 'The area of the mitral valve orifice in normal adults is 4–6 cm².';
      } else if (a > 2) {
        c = 'Reduced, not yet significant';
        t1 = 'Below the normal 4–6 cm², but above the ~2 cm² at which obstruction becomes significant.';
      } else if (a > 1.5) {
        c = 'Significant obstruction';
        t1 = 'With the area reduced to <~2 cm², blood flows from the LA to the LV only if propelled by an abnormally elevated left atrioventricular pressure gradient, the hemodynamic hallmark of MS.';
        t2 = 'Not yet “severe”: the book calls an opening of <1.5 cm² severe (Figure 274-2: ≤1.5 cm² severe, >1.5 cm² progressive).';
      } else if (a === 1.5) {
        c = 'Severe MS (at the cut-off)';
        t1 = 'The text calls an opening <1.5 cm² “severe”; Figure 274-2 uses ≤1.5 cm². An LA pressure of ~25 mmHg is required to maintain a normal cardiac output.';
        t3 = 'Severe MS (1–1.5 cm²): CO normal or almost so at rest, but rises subnormally during exertion.';
      } else if (a >= 1) {
        c = 'Severe MS';
        t1 = 'The opening is <1.5 cm²: an LA pressure of ~25 mmHg is required to maintain a normal cardiac output. The elevated pulmonary venous and wedge pressures reduce pulmonary compliance and contribute to exertional dyspnea.';
        t3 = 'CO is normal or almost so at rest, but rises subnormally during exertion.';
      } else {
        c = 'Very severe MS';
        t1 = 'The valve area is <1 cm² (and <1.5 cm²: an LA pressure of ~25 mmHg is required to maintain a normal cardiac output).';
        t3 = 'CO is subnormal at rest, particularly when pulmonary vascular resistance is markedly elevated, and may fail to rise or may even decline during activity.';
      }
      if (fast) {
        t2 = a <= 2
          ? 'Tachycardia, including rapid AF, shortens diastole proportionately more than systole, so at any given CO the transvalvular gradient is augmented and the LA pressure rises further.'
          : 'The book describes this effect in significant obstruction (<~2 cm²): tachycardia shortens diastole proportionately more than systole and augments the gradient at any given CO.';
      }
      cat.textContent = c;
      p1.textContent = t1;
      p2.textContent = t2;
      p2.hidden = !t2;
      p3.textContent = t3;
      p3.hidden = !t3;
      const load = Math.max(0, Math.min(100, ((6 - a) / 5.5) * 85 + (fast && a <= 2 ? 15 : 0)));
      meter.style.width = load.toFixed(0) + '%';
      sys.style.setProperty('--w', fast ? '3.4' : '4');
      dia.style.setProperty('--w', fast ? '3' : '6');
    }
    inp.addEventListener('input', update);
    btns.forEach((b) => b.addEventListener('click', () => {
      fast = b.getAttribute('data-hr') === 'fast';
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    }));
    update();
  }

  /* ------------------------------------------------------------------
     2. Symptom or complication to mechanism
  ------------------------------------------------------------------ */
  function initSymptoms() {
    const mech = [
      'Rupture of pulmonary-bronchial venous connections secondary to pulmonary venous hypertension',
      'Often arises from right atrial mural thrombus',
      'Left recurrent laryngeal nerve compression by a significantly enlarged left atrium',
      'A sudden change in heart rate, volume status or cardiac output that raises LA pressure'
    ];
    scenario('w-symptoms', 'Match each problem to the mechanism the book gives for it.', [
      { q: 'Hemoptysis in a patient with MS.', options: mech, answer: 0, explain: 'Hemoptysis (Chap. 41) results from rupture of pulmonary-bronchial venous connections secondary to pulmonary venous hypertension.' },
      { q: 'Recurrent pulmonary emboli, sometimes with infarction, late in the course of MS.', options: mech, answer: 1, explain: 'They are an important cause of morbidity and mortality late in MS and often arise from right atrial mural thrombus.' },
      { q: 'Hoarseness in a patient with MS and marked left atrial enlargement (cardiovocal syndrome, Ortner’s syndrome).', options: mech, answer: 2, explain: 'In patients with significant left atrial enlargement, hoarseness results from left recurrent laryngeal nerve compression.' },
      { q: 'Dyspnea and cough appear during pregnancy or with fever in a patient whose mitral orifice is large enough for normal flow at rest.', options: mech, answer: 3, explain: 'Marked elevations of LA pressure leading to dyspnea and cough may be precipitated by sudden changes in the heart rate, volume status, or CO, as with severe exertion, excitement, fever, severe anemia, paroxysmal AF and other tachycardias, sexual intercourse, pregnancy, and thyrotoxicosis.' },
      { q: 'Persistent atrial fibrillation develops in a patient with MS. What is the usual significance?', options: ['It is benign if the ventricular rate is controlled and does not change the course', 'It makes hemoptysis more likely', 'It often marks a turning point, with faster progression of symptoms', 'It lowers the risk of systemic embolization'], answer: 2, explain: 'The development of persistent AF often marks a turning point in the patient’s course and is generally associated with acceleration of the rate at which symptoms progress.' },
      { q: 'In which patients is hemoptysis most frequent, and how dangerous is it?', options: ['Markedly elevated pulmonary vascular resistance; often fatal', 'Elevated LA pressure without markedly elevated pulmonary vascular resistance; rarely fatal', 'Only after pulmonary infection; rarely fatal', 'Only in atrial fibrillation; often fatal'], answer: 1, explain: 'It occurs most frequently in patients who have elevated LA pressures without markedly elevated pulmonary vascular resistances and is rarely fatal.' }
    ]);
  }

  /* ------------------------------------------------------------------
     3. Auscultatory sequence
  ------------------------------------------------------------------ */
  function initAusc() {
    const root = body('w-ausc');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="au-d">Interval from A2 to the opening snap</label>' +
            '<output id="au-d-out" for="au-d">0.08 s</output>' +
            '<input id="au-d" type="range" min="0.05" max="0.12" step="0.01" value="0.08">' +
          '</div>' +
          '<div class="w-choices" role="group" aria-label="Cardiac output">' +
            '<button type="button" class="btn" data-co="ok" aria-pressed="true">Cardiac output preserved</button>' +
            '<button type="button" class="btn" data-co="low" aria-pressed="false">Cardiac output markedly reduced</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="au-val">0.08 s</span>' +
          '<p id="au-txt" style="margin:8px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<figure class="rhythm-strip" style="margin-top:14px">' +
        '<span class="rm-label">Schematic phonocardiogram · apex</span>' +
        '<svg viewBox="0 0 1000 210" role="img" aria-label="Schematic sound tracing of one cardiac cycle: S1, S2, the opening snap after S2, a low rumble through diastole and presystolic accentuation before the next S1">' +
          '<g class="rm-grid" id="au-grid"></g>' +
          '<path class="trace-muted" d="M0 100 H1000"></path>' +
          '<path class="trace-muted" id="au-rumble" d=""></path>' +
          '<path class="trace" id="au-sounds" d=""></path>' +
          '<path class="rm-mark" id="au-mark" d=""></path>' +
          '<g class="rm-text" font-size="30">' +
            '<text x="50" y="40">S1</text><text x="310" y="40">S2</text><text id="au-os-t" x="380" y="200">OS</text>' +
            '<text x="900" y="40">S1</text><text x="540" y="62">rumble</text>' +
          '</g>' +
        '</svg>' +
        '<figcaption>S1 is accentuated; S2 is closely split (A2, then P2); the opening snap follows A2; the rumble fills diastole and grows louder before the next S1 in sinus rhythm.</figcaption>' +
      '</figure>' +
      '<div class="beat-row">' +
        '<span class="beat" data-kind="warning">S1, S2 and OS: sharp sounds</span>' +
        '<span class="beat" data-kind="venous">Rumble: low-pitched, diastolic</span>' +
      '</div>';
    const inp = root.querySelector('#au-d');
    const out = root.querySelector('#au-d-out');
    const val = root.querySelector('#au-val');
    const txt = root.querySelector('#au-txt');
    const grid = root.querySelector('#au-grid');
    const sounds = root.querySelector('#au-sounds');
    const rumble = root.querySelector('#au-rumble');
    const mark = root.querySelector('#au-mark');
    const osT = root.querySelector('#au-os-t');
    const btns = Array.from(root.querySelectorAll('button[data-co]'));
    if (!inp || !out || !val || !txt || !grid || !sounds || !rumble || !mark || !osT || btns.length < 2) return;
    let low = false;

    let gd = '';
    for (let x = 0; x <= 1000; x += 50) gd += 'M' + x + ' 0 V210 ';
    for (let y = 0; y <= 210; y += 50) gd += 'M0 ' + y + ' H1000 ';
    grid.innerHTML = '<path d="' + gd + '"></path>';

    const BASE = 100;
    function burst(x, amp, n) {
      let d = 'M' + x + ' ' + BASE;
      for (let i = 1; i <= n; i++) {
        const a = amp * (1 - (i - 1) / (n + 1));
        d += ' L' + (x + i * 7) + ' ' + (BASE + (i % 2 ? -a : a));
      }
      return d + ' L' + (x + (n + 1) * 7) + ' ' + BASE + ' ';
    }
    function zig(x0, x1, a0, a1) {
      let d = 'M' + x0 + ' ' + BASE;
      const n = Math.max(2, Math.floor(Math.max(0, x1 - x0) / 14));
      for (let i = 1; i <= n; i++) {
        const f = i / n;
        const a = a0 + (a1 - a0) * f;
        d += ' L' + (x0 + (x1 - x0) * f).toFixed(1) + ' ' + (BASE + (i % 2 ? -a : a)).toFixed(1);
      }
      return d;
    }

    function update() {
      const d = Math.round(clamp(inp.value, 0.05, 0.12, 0.08) * 100) / 100;
      out.textContent = d.toFixed(2) + ' s';
      val.textContent = d.toFixed(2) + ' s';
      const a2 = 330;
      const os = a2 + Math.round(d * 1000);
      sounds.setAttribute('d',
        burst(70, 72, 6) + burst(a2, 50, 5) + burst(a2 + 14, 34, 4) + burst(os, 40, 4) + burst(930, 72, 6));
      const amp = low ? 1.5 : 9;
      const pre = low ? 1.5 : 26;
      rumble.setAttribute('d', zig(os + 50, 800, amp, amp) + ' ' + zig(800, 915, amp, pre));
      mark.setAttribute('d', 'M' + a2 + ' 150 V165 H' + os + ' V150');
      osT.setAttribute('x', String(Math.max(0, os - 10)));
      let t = 'The opening snap follows A2 by 0.05–0.12 s, and the A2–OS interval varies inversely with the severity of the MS: the shorter the interval, the tighter the stenosis. ';
      if (d <= 0.06) t += 'This is the short end of the range.';
      else if (d >= 0.11) t += 'This is the long end of the range.';
      else t += 'This sits in the middle of the range.';
      if (low) t += ' With the CO markedly reduced the rumble may be undetectable (silent MS); the findings may reappear as compensation is restored.';
      else t += ' With preserved CO the duration of the murmur generally correlates with the severity of the stenosis.';
      txt.textContent = t;
    }
    inp.addEventListener('input', update);
    btns.forEach((b) => b.addEventListener('click', () => {
      low = b.getAttribute('data-co') === 'low';
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    }));
    update();
  }

  /* ------------------------------------------------------------------
     4. Differential diagnosis sorter
  ------------------------------------------------------------------ */
  function initDdx() {
    const cond = ['Mitral stenosis', 'Mitral regurgitation', 'Austin Flint murmur (severe AR)', 'Tricuspid stenosis', 'Atrial septal defect', 'Left atrial myxoma'];
    scenario('w-ddx', 'Pick the condition that best fits each finding. Every clue comes from the book’s differential.', [
      { q: 'An opening snap and an increased P2 are present, and S1 is accentuated.', options: cond, answer: 0, explain: 'In MS the first heart sound is usually accentuated, P2 is often accentuated and an opening snap is present. In isolated MR an OS and increased P2 are absent and S1 is soft or absent.' },
      { q: 'A diastolic apical murmur that starts slightly later than in MS, with clear-cut LV enlargement, a soft S1 and an apical pansystolic murmur of at least grade III/VI with an S3.', options: cond, answer: 1, explain: 'Significant MR can produce a diastolic murmur from increased antegrade flow, but it commences slightly later, with LV enlargement; the pansystolic murmur and S3 suggest significant MR.' },
      { q: 'An apical mid-diastolic murmur that is not intensified in pre-systole and becomes softer with amyl nitrite.', options: cond, answer: 2, explain: 'This is the Austin Flint murmur of severe AR, differentiated from MS because it is not intensified in pre-systole and softens with amyl nitrite or other arterial vasodilators.' },
      { q: 'A diastolic murmur that increases with inspiration and a delayed y descent in the jugular venous pulse; the clinical features of the mitral lesion are partly masked.', options: cond, answer: 3, explain: 'TS rarely occurs without MS, and may mask many clinical features of MS or be clinically silent; its diastolic murmur increases with inspiration and the y descent is delayed.' },
      { q: 'RV enlargement and accentuated pulmonary vascularity on x-ray, but no LA enlargement and no Kerley B lines; fixed splitting of S2 with a grade II or III mid-systolic murmur at the mid to upper left sternal border.', options: cond, answer: 4, explain: 'These favor an atrial septal defect over MS. An incomplete right bundle branch block pattern on ECG is often present, and a large left-to-right shunt may cause functional TS.' },
      { q: 'Dyspnea and a diastolic murmur with weight loss, fever, anemia, systemic emboli and elevated IgG and IL-6; the auscultatory findings change markedly with body position.', options: cond, answer: 5, explain: 'LA myxoma may obstruct LA emptying and mimic MS, but often has features of systemic disease. TTE shows a characteristic echo-producing mass in the LA.' },
      { q: 'A low-pitched diastolic rumble at the apex, heard best in the left lateral position after a few rapid sit-ups, that reappears or gets louder during atrial systole.', options: cond, answer: 0, explain: 'This is the MS murmur: it is accentuated by mild exercise, and in sinus rhythm shows presystolic accentuation.' }
    ]);
  }

  /* ------------------------------------------------------------------
     5. Choose the next test
  ------------------------------------------------------------------ */
  function initTest() {
    const tests = ['Resting TTE with Doppler', 'TEE', 'Exercise TTE', 'Left and right heart catheterization', 'CT coronary angiography'];
    scenario('w-test', 'Choose the test the book names for each situation.', [
      { q: 'You need the mean gradient, mitral orifice area, associated MR, leaflet calcification, subvalvular distortion and anatomic suitability for PMBC.', options: tests, answer: 0, explain: 'TTE with color flow and spectral Doppler provides all of these, plus LV and RV function, chamber sizes and PA systolic pressure from the tricuspid regurgitant jet velocity.' },
      { q: 'TTE images are inadequate for guiding a management decision.', options: tests, answer: 1, explain: 'TEE provides superior images and should be used when TTE is inadequate for guiding management decisions.' },
      { q: 'A PMBC is scheduled and you must exclude LA thrombus and grade the MR.', options: tests, answer: 1, explain: 'TEE is especially indicated to exclude LA thrombus prior to PMBC and is performed routinely at the time of the scheduled procedure to assess the degree of MR.' },
      { q: 'The patient’s symptoms do not match the resting hemodynamics.', options: tests, answer: 2, explain: 'TTE with exercise to evaluate the mean mitral diastolic gradient, PA pressures and RV function can be very helpful when there is a discrepancy between the clinical findings and the resting hemodynamics.' },
      { q: 'Clinical and noninvasive findings, including TEE and exercise echocardiography, still disagree.', options: tests, answer: 3, explain: 'Left and right heart catheterization can be useful when there is a discrepancy between the clinical and noninvasive findings.' },
      { q: 'A patient has recurring or worsening symptoms late after mitral valve intervention.', options: tests, answer: 3, explain: 'Catheterization can be helpful in patients with recurring or worsening symptoms late after mitral valve intervention, and in assessing associated lesions such as AS and AR.' },
      { q: 'Screening for coronary artery disease before heart valve surgery or transcatheter treatment in an appropriate patient.', options: tests, answer: 4, explain: 'Computed tomographic coronary angiography is increasingly used to screen preoperatively for the presence of coronary artery disease.' }
    ]);
  }

  /* ------------------------------------------------------------------
     6. Anticoagulation and cardioversion
  ------------------------------------------------------------------ */
  function initAnticoag() {
    const root = body('w-anticoag');
    if (!root) return;
    const feats = [
      ['af', 'Atrial fibrillation'],
      ['tev', 'History of thromboembolism'],
      ['thr', 'Demonstrated LA thrombus'],
      ['lae', 'Sinus rhythm with LA enlargement (maximal dimension >5.5 cm), with or without spontaneous echo contrast']
    ];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<p class="w-note" style="margin-top:0">Tick what the patient with MS has.</p>' +
          feats.map((f) => '<label class="w-check"><input type="checkbox" data-f="' + f[0] + '"><span>' + f[1].replace('>', '&gt;') + '</span></label>').join('') +
          '<p class="w-note" style="margin:12px 0 6px">Cardioversion of recent-onset AF (MS not severe enough for PMBC or surgery):</p>' +
          '<div class="w-choices" role="group" aria-label="Cardioversion plan">' +
            '<button type="button" class="btn" data-cv="none" aria-pressed="true">Not planned</button>' +
            '<button type="button" class="btn" data-cv="elective" aria-pressed="false">Elective</button>' +
            '<button type="button" class="btn" data-cv="urgent" aria-pressed="false">More urgent</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="ac-head">Tick a feature</span>' +
          '<p id="ac-a" style="margin:8px 0 0"></p>' +
          '<p id="ac-b" style="margin:8px 0 0"></p>' +
          '<p id="ac-c" style="margin:8px 0 0"></p>' +
        '</div>' +
      '</div>';
    const boxes = Array.from(root.querySelectorAll('input[data-f]'));
    const btns = Array.from(root.querySelectorAll('button[data-cv]'));
    const head = root.querySelector('#ac-head');
    const pa = root.querySelector('#ac-a');
    const pb = root.querySelector('#ac-b');
    const pc = root.querySelector('#ac-c');
    if (boxes.length < 4 || btns.length < 3 || !head || !pa || !pb || !pc) return;
    let cv = 'none';
    function has(k) { const b = boxes.find((x) => x.getAttribute('data-f') === k); return !!(b && b.checked); }
    function update() {
      const strong = has('af') || has('tev') || has('thr');
      const any = strong || has('lae');
      let h = 'Tick a feature', a = '', b = '', c = '';
      if (strong) {
        h = 'Vitamin K antagonist, INR 2–3';
        a = 'A vitamin K antagonist (such as warfarin) targeted to an INR of 2–3 should be administered indefinitely to patients with MS who have AF, a history of thromboembolism, or demonstrated LA thrombus.';
        if (has('af')) b = 'In a randomized trial of patients with rheumatic MS and AF, death was significantly more frequent with rivaroxaban than with vitamin K antagonist therapy. A vitamin K antagonist is recommended to reduce the risk for stroke or systemic embolism in at-risk patients with rheumatic MS.';
      } else if (has('lae')) {
        h = 'More controversial';
        a = 'The routine use of a vitamin K antagonist in patients in sinus rhythm with LA enlargement (maximal dimension >5.5 cm), with or without spontaneous echo contrast, is more controversial.';
      } else if (!any) {
        h = 'None of the four triggers ticked';
        a = 'Systemic embolization (incidence 10–20%) may still be the presenting feature in otherwise asymptomatic patients with only mild MS.';
      }
      if (cv === 'elective') c = 'Cardioversion: usually after at least 3 consecutive weeks of anticoagulant treatment to a therapeutic INR.';
      else if (cv === 'urgent') c = 'Cardioversion needed more urgently: give intravenous heparin and perform TEE to exclude LA thrombus before the procedure.';
      if (cv !== 'none') c += ' Conversion to sinus rhythm is rarely successful or sustained in severe MS, particularly with a significantly enlarged LA or AF present for >1 year, which favor an LA myopathy.';
      head.textContent = h;
      pa.textContent = a; pa.hidden = !a;
      pb.textContent = b; pb.hidden = !b;
      pc.textContent = c; pc.hidden = !c;
    }
    boxes.forEach((x) => x.addEventListener('change', update));
    btns.forEach((x) => x.addEventListener('click', () => {
      cv = x.getAttribute('data-cv');
      btns.forEach((y) => y.setAttribute('aria-pressed', y === x ? 'true' : 'false'));
      update();
    }));
    update();
  }

  /* ------------------------------------------------------------------
     7. Walk through Figure 274-2
  ------------------------------------------------------------------ */
  function initWalk() {
    const root = body('w-walk');
    if (!root) return;
    const N = {
      start: { q: 'Rheumatic mitral stenosis. What is the mitral valve area (MVA)?', o: [['MVA ≤1.5 cm² (severe MS)', 'sev'], ['MVA >1.5 cm² (progressive MS)', 'prog']] },
      sev: { q: 'Is the patient symptomatic or not?', o: [['Symptomatic (Stage D)', 'symD'], ['Asymptomatic (Stage C)', 'asymC']] },
      symD: { q: 'Is the valve pliable, with no LA clot and less than 2+ MR?', o: [['Yes', 'r1'], ['No', 'nyha']] },
      nyha: { q: 'Are the symptoms severe (NYHA III–IV)?', o: [['Yes, NYHA III–IV', 'cand'], ['No', 'e1']] },
      cand: { q: 'Is the patient a surgical candidate?', o: [['Yes', 'rsurg'], ['No', 'r2b']] },
      asymC: { q: 'The valve is pliable, with no clot and less than 2+ MR. What else is present?', o: [['New AF', 'r2b'], ['PASP >50 mmHg', 'r2a'], ['Neither', 'e2']] },
      prog: { q: 'Does the patient have exertional symptoms?', o: [['Yes', 'stress'], ['No', 'e3']] },
      stress: { q: 'Does a stress test show hemodynamically significant MS?', o: [['Yes', 'pl3'], ['No', 'e3']] },
      pl3: { q: 'Is the valve pliable, with no clot and less than 2+ MR?', o: [['Yes', 'r2b'], ['No', 'e3']] },
      r1: { r: 'PMBC at CVC', cls: '(1) = Class I' },
      r2a: { r: 'PMBC at CVC', cls: '(2a) = Class IIa' },
      r2b: { r: 'PMBC at CVC', cls: '(2b) = Class IIb' },
      rsurg: { r: 'MV surgery', cls: '(1) = Class I' },
      e1: { e: 'Figure 274-2 does not continue from this box when the symptoms are less severe than NYHA III–IV. In the text, mitral commissurotomy is indicated in symptomatic (NYHA II–IV) patients with isolated severe MS and a valve area <~1 cm²/m² body surface area or <1.5 cm² in normal-sized adults.' },
      e2: { e: 'Figure 274-2 shows no intervention on this branch. In the text, commissurotomy is not recommended for asymptomatic patients unless recurrent systemic embolization or severe pulmonary hypertension has occurred (PA systolic pressures >50 mmHg at rest or >60 mmHg with exercise).' },
      e3: { e: 'Figure 274-2 shows no intervention on this branch. In the text, commissurotomy is not recommended for patients who are asymptomatic and/or have mild or moderate stenosis (MVA >1.5 cm²) unless recurrent systemic embolization or severe pulmonary hypertension has occurred.' }
    };
    root.textContent = '';
    const crumbs = mk('p', { 'class': 'w-note', 'aria-live': 'polite' });
    crumbs.style.marginTop = '0';
    const q = mk('p');
    q.style.fontWeight = '600';
    const choices = mk('div', { 'class': 'w-choices', role: 'group', 'aria-label': 'Choose a branch' });
    const res = mk('div', { 'class': 'w-out', 'aria-live': 'polite' });
    res.hidden = true;
    const nav = mk('div', { 'class': 'w-choices' });
    const back = mk('button', { type: 'button', 'class': 'btn' }, 'Back one step');
    const again = mk('button', { type: 'button', 'class': 'btn' }, 'Start again');
    nav.append(back, again);
    root.append(crumbs, q, choices, res, nav);
    let path = [];
    let here = 'start';
    function render() {
      const n = N[here];
      choices.textContent = '';
      res.textContent = '';
      res.hidden = true;
      crumbs.textContent = path.length ? 'Your path: ' + path.map((p) => p.label).join(' → ') : 'Start at the top of the flowchart.';
      back.disabled = !path.length;
      if (n.o) {
        q.textContent = n.q;
        n.o.forEach((o) => {
          const b = mk('button', { type: 'button', 'class': 'btn' }, o[0]);
          b.addEventListener('click', () => { path.push({ from: here, label: o[0] }); here = o[1]; render(); });
          choices.appendChild(b);
        });
      } else if (n.r) {
        q.textContent = 'End of the branch.';
        res.hidden = false;
        res.appendChild(mk('span', { 'class': 'w-big' }, n.r));
        res.appendChild(mk('p', null, 'Recommendation ' + n.cls + '. CVC = comprehensive valve center; PMBC = percutaneous mitral balloon commissurotomy.'));
      } else {
        q.textContent = 'Beyond the flowchart.';
        res.hidden = false;
        res.appendChild(mk('p', null, n.e));
      }
    }
    back.addEventListener('click', () => { const p = path.pop(); if (p) here = p.from; render(); });
    again.addEventListener('click', () => { path = []; here = 'start'; render(); });
    render();
  }

  /* ------------------------------------------------------------------
     8. Is this valve suited to PMBC?
  ------------------------------------------------------------------ */
  function initPmbc() {
    const root = body('w-pmbc');
    if (!root) return;
    const feats = [
      ['Leaflets relatively pliable, with little or no commissural calcium', 'The leaflets are not pliable or the commissures are calcified.'],
      ['Subvalvular structures not significantly scarred or thickened', 'The subvalvular apparatus is significantly scarred or thickened.'],
      ['No LA thrombus (excluded by TEE)', 'LA thrombus is present or not yet excluded.'],
      ['Associated MR of ≤2+/4+ severity', 'The associated MR is more than 2+/4+.']
    ];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<p class="w-note" style="margin-top:0">Tick every feature that this patient’s valve has.</p>' +
          feats.map((f, i) => '<label class="w-check"><input type="checkbox" data-i="' + i + '"><span>' + f[0].replace('≤', '&le;') + '</span></label>').join('') +
          '<div class="meter" aria-hidden="true" style="margin:12px 0 0"><i id="pm-meter" style="width:0%"></i></div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="pm-head">Tick the features</span>' +
          '<p id="pm-a" style="margin:8px 0 0"></p>' +
          '<p id="pm-b" style="margin:8px 0 0"></p>' +
        '</div>' +
      '</div>';
    const boxes = Array.from(root.querySelectorAll('input[data-i]'));
    const head = root.querySelector('#pm-head');
    const pa = root.querySelector('#pm-a');
    const pb = root.querySelector('#pm-b');
    const meter = root.querySelector('#pm-meter');
    if (boxes.length < 4 || !head || !pa || !pb || !meter) return;
    function update() {
      const n = boxes.filter((b) => b.checked).length;
      const missing = feats.filter((f, i) => !boxes[i].checked).map((f) => f[1]);
      meter.style.width = (n / feats.length * 100) + '%';
      if (n === 0) {
        head.textContent = 'Tick the features';
        pa.textContent = 'Ideal patients for PMBC meet all four.';
        pb.textContent = '';
      } else if (n === feats.length) {
        head.textContent = 'Ideal for PMBC';
        pa.textContent = 'Results in appropriate patients are similar to surgical commissurotomy, with less morbidity and a lower periprocedural mortality rate. In younger (<45 years) patients with pliable valves, event-free survival is as high as 80–90% over 3–7 years, so PMBC is the procedure of choice when a skilled operator in a high-volume center can perform it.';
        pb.textContent = 'A lower echo score (leaflet thickening, calcification and mobility, and subvalvular thickening) predicts a higher likelihood of success.';
      } else {
        head.textContent = 'Not ideal (' + n + ' of ' + feats.length + ')';
        pa.textContent = 'Missing: ' + missing.join(' ');
        pb.textContent = 'If PMBC is not possible or unsuccessful, an “open” surgical commissurotomy with cardiopulmonary bypass is needed. MVR is necessary with significant associated MR, a valve severely distorted by earlier manipulation, or when the surgeon cannot significantly improve valve function with commissurotomy.';
      }
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------------------------------
     9. Did the commissurotomy succeed?
  ------------------------------------------------------------------ */
  function initSuccess() {
    const root = body('w-success');
    if (!root) return;
    const row = (id, label, min, max, step, val) =>
      '<div class="w-row"><label for="' + id + '">' + label + '</label><output id="' + id + '-o" for="' + id + '"></output>' +
      '<input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>';
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          row('sc-g0', 'Mean mitral gradient before (mmHg)', 1, 40, 1, 15) +
          row('sc-g1', 'Mean mitral gradient after (mmHg)', 0, 40, 1, 3) +
          row('sc-a0', 'Mitral valve area before (cm²)', 0.3, 2.0, 0.1, 0.6) +
          row('sc-a1', 'Mitral valve area after (cm²)', 0.3, 3.0, 0.1, 1.8) +
          '<button type="button" class="btn" id="sc-fig">Load the Figure 274-4 values</button>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="sc-head">Successful</span>' +
          '<p id="sc-g" style="margin:8px 0 0"></p>' +
          '<p id="sc-a" style="margin:8px 0 0"></p>' +
          '<p class="w-note" id="sc-n" style="margin:8px 0 0"></p>' +
        '</div>' +
      '</div>';
    const g0 = root.querySelector('#sc-g0'), g1 = root.querySelector('#sc-g1');
    const a0 = root.querySelector('#sc-a0'), a1 = root.querySelector('#sc-a1');
    const head = root.querySelector('#sc-head'), pg = root.querySelector('#sc-g'), pa = root.querySelector('#sc-a'), pn = root.querySelector('#sc-n');
    const fig = root.querySelector('#sc-fig');
    if (!g0 || !g1 || !a0 || !a1 || !head || !pg || !pa || !pn || !fig) return;
    function update() {
      const G0 = Math.round(clamp(g0.value, 1, 40, 15));
      const G1 = Math.round(clamp(g1.value, 0, 40, 3));
      const A0 = Math.round(clamp(a0.value, 0.3, 2, 0.6) * 10) / 10;
      const A1 = Math.round(clamp(a1.value, 0.3, 3, 1.8) * 10) / 10;
      root.querySelector('#sc-g0-o').textContent = G0 + ' mmHg';
      root.querySelector('#sc-g1-o').textContent = G1 + ' mmHg';
      root.querySelector('#sc-a0-o').textContent = A0.toFixed(1) + ' cm²';
      root.querySelector('#sc-a1-o').textContent = A1.toFixed(1) + ' cm²';
      const fall = (G0 - G1) / G0 * 100;
      const ratio = A1 / A0;
      const okG = fall >= 50;
      const okA = ratio >= 2;
      pg.textContent = (okG ? '✓ ' : '✕ ') + 'Mean gradient: ' + G0 + ' → ' + G1 + ' mmHg, a change of ' + (-fall).toFixed(0) + '% (needs a 50% reduction).';
      pa.textContent = (okA ? '✓ ' : '✕ ') + 'Valve area: ' + A0.toFixed(1) + ' → ' + A1.toFixed(1) + ' cm², ×' + ratio.toFixed(1) + ' (needs a doubling).';
      head.textContent = okG && okA ? 'Successful' : 'Not successful';
      pn.textContent = okG && okA
        ? 'Successful commissurotomy, whether balloon or surgical, usually results in striking symptomatic and hemodynamic improvement and prolongs survival.'
        : 'Little symptomatic improvement after commissurotomy suggests that the procedure was ineffective, that it induced MR, or that associated valvular or myocardial disease was present.';
    }
    [g0, g1, a0, a1].forEach((x) => x.addEventListener('input', update));
    fig.addEventListener('click', () => { g0.value = 15; g1.value = 3; a0.value = 0.6; a1.value = 1.8; update(); });
    update();
  }

  function init() {
    [initMva, initSymptoms, initAusc, initDdx, initTest, initAnticoag, initWalk, initPmbc, initSuccess].forEach((f) => {
      try { f(); } catch (e) { /* a widget must never break the page */ }
    });
  }
  if (window.Site && Site.ready) Site.ready(init);
})();
