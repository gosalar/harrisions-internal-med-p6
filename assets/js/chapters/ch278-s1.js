/* Widgets for ch278-s1 (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Grade the pulmonic stenosis (cut-offs from the book)
  ------------------------------------------------------------------ */
  function initGrade() {
    const root = document.querySelector('#w-ps-grade .w-body');
    if (!root) return;
    const modes = {
      peak: { label: 'Peak gradient', unit: 'mmHg', min: 0, max: 120, step: 1, value: 50, dec: 0 },
      mean: { label: 'Mean gradient', unit: 'mmHg', min: 0, max: 70, step: 1, value: 30, dec: 0 },
      vel: { label: 'Doppler jet velocity', unit: 'm/s', min: 0, max: 6, step: 0.1, value: 3.5, dec: 1 }
    };
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<p class="w-note" style="margin-top:0">Choose what you measured, then drag to the value.</p>' +
          '<div class="w-choices" role="group" aria-label="Measurement" id="psg-modes">' +
            '<button type="button" class="btn" data-mode="peak" aria-pressed="true">Peak gradient</button>' +
            '<button type="button" class="btn" data-mode="mean" aria-pressed="false">Mean gradient</button>' +
            '<button type="button" class="btn" data-mode="vel" aria-pressed="false">Jet velocity</button>' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="psg-in" id="psg-lab">Peak gradient</label>' +
            '<output for="psg-in" id="psg-out">50 mmHg</output>' +
            '<input id="psg-in" type="range" min="0" max="120" step="1" value="50">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="psg-sym"><span>Symptomatic (exertional dyspnea, early-onset fatigue, angina or syncope)</span></label>' +
          '<label class="w-check"><input type="checkbox" id="psg-pr"><span>Pulmonic regurgitation is moderate or worse</span></label>' +
          '<div class="psg-bar" id="psg-bar" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="psg-grade">Moderate</span> PS' +
          '<p class="w-note" id="psg-why" style="margin:6px 0 0"></p>' +
          '<p class="w-note" id="psg-prog" style="margin:6px 0 0"></p>' +
          '<p id="psg-rx" style="margin:8px 0 0;font-weight:650"></p>' +
        '</div>' +
      '</div>';

    const inp = root.querySelector('#psg-in');
    const out = root.querySelector('#psg-out');
    const lab = root.querySelector('#psg-lab');
    const bar = root.querySelector('#psg-bar');
    const grade = root.querySelector('#psg-grade');
    const why = root.querySelector('#psg-why');
    const prog = root.querySelector('#psg-prog');
    const rx = root.querySelector('#psg-rx');
    const sym = root.querySelector('#psg-sym');
    const pr = root.querySelector('#psg-pr');
    const btns = Array.from(root.querySelectorAll('button[data-mode]'));
    if (!inp || !out || !bar || !grade || !why || !prog || !rx || !sym || !pr || !btns.length) return;
    let mode = 'peak';

    function zones() {
      const m = modes[mode];
      const span = Math.max(1, m.max - m.min);
      const pct = (v) => Math.max(0, Math.min(100, ((v - m.min) / span) * 100));
      if (mode === 'peak') return [['Mild', pct(36)], ['Moderate', pct(64) - pct(36)], ['Severe', 100 - pct(64)]];
      if (mode === 'vel') return [['Mild', pct(3)], ['Moderate', pct(4) - pct(3)], ['Severe', 100 - pct(4)]];
      return [['Below severe cut-off', pct(35)], ['Severe', 100 - pct(35)]];
    }

    function update() {
      const m = modes[mode];
      let v = Number(inp.value);
      if (!isFinite(v)) v = m.value;
      v = Math.max(m.min, Math.min(m.max, v));
      const txt = v.toFixed(m.dec);
      out.textContent = txt + ' ' + m.unit;
      lab.textContent = m.label;

      let g, detail;
      if (mode === 'peak') {
        g = v > 64 ? 'Severe' : v >= 36 ? 'Moderate' : 'Mild';
        detail = 'Peak gradient: severe >64 mmHg, moderate 36–64 mmHg, mild <36 mmHg.';
      } else if (mode === 'vel') {
        g = v > 4 ? 'Severe' : v >= 3 ? 'Moderate' : 'Mild';
        detail = 'Doppler jet velocity: severe >4 m/s, moderate 3–4 m/s, mild <3 m/s.';
      } else {
        g = v > 35 ? 'Severe' : 'Not severe';
        detail = 'Mean gradient: severe >35 mmHg. The book gives no mean-gradient cut-off for mild or moderate PS.';
      }
      grade.textContent = g;
      why.textContent = detail + ' Grades assume normal systolic function and cardiac output.';
      prog.textContent = g === 'Mild'
        ? 'PS rarely progresses in patients with mild PS.'
        : g === 'Moderate'
          ? 'May worsen with age in moderate disease because of valve thickening and calcification.'
          : g === 'Severe'
            ? 'Severe PS: expect exertional dyspnea or early-onset fatigue; angina and syncope in very severe forms.'
            : '';

      const symp = sym.checked;
      const prBad = pr.checked;
      let r;
      if (g === 'Mild') {
        r = symp
          ? 'Mild PS rarely explains symptoms on its own; look for another cause.'
          : 'No intervention. Mild PS is usually asymptomatic and found through a murmur or click.';
      } else if (g === 'Not severe') {
        r = symp
          ? 'Symptomatic moderate or severe PS is an indication for balloon valvuloplasty: grade it with the peak gradient or jet velocity.'
          : 'Below the severe cut-off and asymptomatic: grade it with the peak gradient or jet velocity.';
      } else if (symp || g === 'Severe') {
        if (!symp && mode === 'vel') {
          r = 'Severe by jet velocity. The book states the asymptomatic criterion as a peak gradient >64 mmHg (or mean gradient >35 mmHg).';
        } else if (prBad) {
          r = 'Balloon valvuloplasty is recommended provided there is less than moderate PR. With PR this large, decide with the multidisciplinary heart team.';
        } else {
          r = symp
            ? 'Symptomatic moderate or severe PS: percutaneous pulmonic balloon valvuloplasty is recommended (surgery if the valve is dysplastic).'
            : 'Asymptomatic with a severe gradient: percutaneous pulmonic balloon valvuloplasty is recommended (surgery if the valve is dysplastic).';
        }
      } else {
        r = 'Asymptomatic moderate PS: the valvuloplasty threshold for no symptoms is a peak gradient >64 mmHg (or mean >35 mmHg). Follow it, since it may worsen with age.';
      }
      rx.textContent = r;

      const zs = zones();
      const cls = zs.length === 3 ? ['mild', 'mod', 'sev'] : ['mild', 'sev'];
      let marker = ((v - m.min) / Math.max(1, m.max - m.min)) * 100;
      marker = Math.max(0, Math.min(100, marker));
      bar.innerHTML = '';
      zs.forEach((z, i) => {
        const d = document.createElement('span');
        d.className = 'z ' + cls[i];
        d.style.width = z[1] + '%';
        d.textContent = z[0];
        bar.appendChild(d);
      });
      const mk = document.createElement('i');
      mk.className = 'mk';
      mk.style.left = marker + '%';
      bar.appendChild(mk);
    }

    btns.forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.mode;
      if (!modes[k]) return;
      mode = k;
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const m = modes[k];
      inp.min = String(m.min);
      inp.max = String(m.max);
      inp.step = String(m.step);
      inp.value = String(m.value);
      update();
    }));
    inp.addEventListener('input', update);
    sym.addEventListener('change', update);
    pr.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------------------------
     2. Choose the next step in pulmonic stenosis
  ------------------------------------------------------------------ */
  function initDecide() {
    const root = document.querySelector('#w-ps-decide .w-body');
    if (!root) return;
    const opts = ['Observe; no intervention', 'Diuretics', 'Percutaneous balloon valvuloplasty', 'Surgery', 'Heart-team decision'];
    const cases = [
      { t: 'A patient has moderate PS (peak gradient 50 mmHg) with exertional dyspnea. The valve is domed and PR is trivial.', a: 2,
        r: 'Percutaneous pulmonic balloon valvuloplasty is recommended for symptomatic patients with moderate or severe PS, provided there is less than moderate PR.' },
      { t: 'An asymptomatic patient has a peak gradient of 70 mmHg across the pulmonic valve and mild PR.', a: 2,
        r: 'Balloon valvuloplasty is recommended for asymptomatic patients with a peak gradient >64 mmHg (or a mean gradient >35 mmHg), provided PR is less than moderate.' },
      { t: 'An asymptomatic patient is sent for echocardiography after a murmur and click are heard. The jet velocity is 2.8 m/s (peak gradient below 36 mmHg).', a: 0,
        r: 'Mild PS (jet velocity <3 m/s): usually asymptomatic, found because of a murmur or click, and it rarely progresses. There is no indication for intervention.' },
      { t: 'A patient with Noonan syndrome has a dysplastic pulmonic valve and a severe gradient.', a: 3,
        r: 'Surgery may be required when the valve is dysplastic, as in Noonan’s syndrome and other disorders; a multidisciplinary heart team is best positioned to decide.' },
      { t: 'A patient with PS has hepatomegaly, ascites and edema from right heart failure due to RV systolic dysfunction.', a: 1,
        r: 'Diuretics can be used to treat symptoms and signs of right heart failure. These signs are uncommon and appear very late in the disease.' },
      { t: 'A symptomatic patient has severe PS and at least moderate pulmonic regurgitation.', a: 4,
        r: 'Balloon valvuloplasty is recommended provided there is less than moderate PR, so this combination falls outside that recommendation. A multidisciplinary heart team is best positioned to make such decisions.' }
    ];
    let i = 0;
    let score = 0;
    let answered = false;
    root.innerHTML =
      '<p class="w-note" id="psd-prog" style="margin-top:0"></p>' +
      '<p id="psd-case" style="font-weight:600"></p>' +
      '<div class="w-choices" id="psd-opts" role="group" aria-label="Choose the next step"></div>' +
      '<div class="w-feedback" id="psd-fb" aria-live="polite" hidden></div>' +
      '<button type="button" class="btn primary" id="psd-next" hidden>Next case</button>';
    const prog = root.querySelector('#psd-prog');
    const cs = root.querySelector('#psd-case');
    const box = root.querySelector('#psd-opts');
    const fb = root.querySelector('#psd-fb');
    const next = root.querySelector('#psd-next');
    if (!prog || !cs || !box || !fb || !next) return;

    function show() {
      answered = false;
      if (i >= cases.length) {
        prog.textContent = 'Finished';
        cs.textContent = 'You chose the book’s next step in ' + score + ' of ' + cases.length + ' cases.';
        box.innerHTML = '';
        fb.hidden = true;
        next.textContent = 'Start again';
        next.hidden = false;
        return;
      }
      prog.textContent = 'Case ' + (i + 1) + ' of ' + cases.length;
      cs.textContent = cases[i].t;
      box.innerHTML = '';
      opts.forEach((o, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.dataset.k = String(k);
        b.setAttribute('aria-pressed', 'false');
        b.textContent = o;
        box.appendChild(b);
      });
      fb.hidden = true;
      next.hidden = true;
      next.textContent = i === cases.length - 1 ? 'See result' : 'Next case';
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered || i >= cases.length) return;
      answered = true;
      const k = Number(b.dataset.k);
      const ok = k === cases[i].a;
      if (ok) score += 1;
      Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite; the book’s answer is “' + opts[cases[i].a] + '”. ') + cases[i].r;
      next.hidden = false;
    });
    next.addEventListener('click', () => {
      if (i >= cases.length) { i = 0; score = 0; } else { i += 1; }
      show();
    });
    show();
  }

  /* ------------------------------------------------------------------
     3. PS or PR sorter
  ------------------------------------------------------------------ */
  function initSort() {
    const root = document.querySelector('#w-ps-pr-sort .w-body');
    if (!root) return;
    const items = [
      { t: 'Mid-systolic, crescendo–decrescendo murmur heard best in the left second interspace', a: 'PS', r: 'This is the murmur of mild or moderate PS.' },
      { t: 'High-pitched, decrescendo diastolic murmur (Graham Steell) along the left sternal border', a: 'PR', r: 'The physical examination hallmark of PR; it can be hard to tell from the murmur of AR.' },
      { t: 'Ejection sound (click) that decreases in intensity with inspiration', a: 'PS', r: 'The ejection sound is the only right-sided acoustic event that decreases with inspiration.' },
      { t: 'Pulmonic component of the second heart sound reduced or absent', a: 'PS', r: 'With progressively severe PS, valve closure is delayed and P2 is reduced or absent.' },
      { t: 'Loud, sometimes palpable P2 with an RV lift', a: 'PR', r: 'Expected in PR with significant PA hypertension of any cause.' },
      { t: 'Poststenotic dilation of the main PA on the frontal chest x-ray', a: 'PS', r: 'A chest x-ray finding of PS.' },
      { t: 'Freely regurgitant, valveless RV-PA conduit after childhood tetralogy of Fallot surgery', a: 'PR', r: 'PA pressures are not elevated, so the murmur can be misleadingly low pitched and short despite significant PR.' },
      { t: 'Carcinoid as the cause', a: 'Both', r: 'Carcinoid usually causes mixed pulmonic valve disease with PR and PS.' },
      { t: 'Annular enlargement from Marfan syndrome', a: 'PR', r: 'Marfan syndrome is listed under annular enlargement as a cause of PR in Table 278-1.' },
      { t: 'Dysplastic valve as part of Noonan syndrome', a: 'PS', r: 'Dysplastic pulmonic valves are seen as part of the Noonan syndrome.' },
      { t: 'Endocarditis as the cause', a: 'Both', r: 'Table 278-1 lists endocarditis under both PS and PR.' },
      { t: 'Murmur that becomes shorter as RV diastolic pressure increases', a: 'PR', r: 'The PA-to-RV diastolic gradient is lost sooner as RV diastolic pressure rises.' }
    ];
    let i = 0;
    let score = 0;
    let answered = false;
    root.innerHTML =
      '<p class="w-note" id="sr-prog" style="margin-top:0"></p>' +
      '<p id="sr-item" style="font-weight:600"></p>' +
      '<div class="w-choices" id="sr-opts" role="group" aria-label="Sort the finding">' +
        '<button type="button" class="btn" data-k="PS" aria-pressed="false">Pulmonic stenosis</button>' +
        '<button type="button" class="btn" data-k="PR" aria-pressed="false">Pulmonic regurgitation</button>' +
        '<button type="button" class="btn" data-k="Both" aria-pressed="false">Both</button>' +
      '</div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="sr-meter" style="width:0%"></i></div>' +
      '<div class="w-feedback" id="sr-fb" aria-live="polite" hidden></div>' +
      '<button type="button" class="btn primary" id="sr-next" hidden>Next finding</button>';
    const prog = root.querySelector('#sr-prog');
    const it = root.querySelector('#sr-item');
    const box = root.querySelector('#sr-opts');
    const meter = root.querySelector('#sr-meter');
    const fb = root.querySelector('#sr-fb');
    const next = root.querySelector('#sr-next');
    if (!prog || !it || !box || !meter || !fb || !next) return;
    const btns = Array.from(box.querySelectorAll('button'));
    const names = { PS: 'Pulmonic stenosis', PR: 'Pulmonic regurgitation', Both: 'Both' };

    function show() {
      answered = false;
      btns.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.hidden = false; });
      fb.hidden = true;
      next.hidden = true;
      meter.style.width = Math.max(0, (i / items.length) * 100) + '%';
      if (i >= items.length) {
        prog.textContent = 'Finished';
        it.textContent = 'You sorted ' + score + ' of ' + items.length + ' findings correctly.';
        btns.forEach((b) => { b.hidden = true; });
        next.textContent = 'Start again';
        next.hidden = false;
        return;
      }
      prog.textContent = 'Finding ' + (i + 1) + ' of ' + items.length;
      it.textContent = items[i].t;
      next.textContent = 'Next finding';
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered || i >= items.length) return;
      answered = true;
      const ok = b.dataset.k === items[i].a;
      if (ok) score += 1;
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ It belongs to “' + names[items[i].a] + '”. ') + items[i].r;
      next.hidden = false;
    });
    next.addEventListener('click', () => {
      if (i >= items.length) { i = 0; score = 0; } else { i += 1; }
      show();
    });
    show();
  }

  Site.ready(() => {
    initGrade();
    initDecide();
    initSort();
  });
})();
