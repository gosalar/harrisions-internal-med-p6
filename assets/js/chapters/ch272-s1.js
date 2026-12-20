/* Widgets for ch272-s1 (Aortic Stenosis). Every lookup is guarded; numbers come from the chapter. */
Site.ready(() => {
  'use strict';

  const clamp = (v, lo, hi, d) => {
    v = Number(v);
    if (!isFinite(v)) v = d;
    return Math.max(lo, Math.min(hi, v));
  };
  const setPressed = (box, btn) => {
    Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'));
  };

  /* Follow-up interval from Vmax: Table 272-2 as printed. */
  function followUp(vmax) {
    if (vmax < 2.0) return 'Below the range printed in Table 272-2 (Vmax 2.0–2.9 m/s is the lowest row).';
    if (vmax < 3.0) return 'Table 272-2: progressive (stage B), mild severity, Vmax 2.0–2.9 m/s: echocardiography every 3–5 years.';
    if (vmax < 4.0) return 'Table 272-2: progressive (stage B), moderate severity, Vmax 3.0–3.9 m/s: echocardiography every 1–2 years.';
    if (vmax < 4.05) return 'Vmax 4.0 m/s falls between the printed rows of Table 272-2 (3.0–3.9 and &gt;4 m/s).';
    return 'Table 272-2: severe asymptomatic (stage C1), Vmax &gt;4 m/s: echocardiography every 6–12 months. Once symptoms occur, or the LVEF falls below normal, valve replacement is indicated.';
  }
  function areaBand(a) {
    if (a < 1) return 'Severe';
    if (a <= 1.5) return 'Moderate';
    if (a <= 2) return 'Mild';
    return 'Above the mild band';
  }

  /* ------------------------------------------------ 1. grade the stenosis */
  (function () {
    const root = document.querySelector('#w-grade .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="gr-area">Valve area (cm²)</label><output for="gr-area" id="gr-area-out">0.8</output><input id="gr-area" type="range" min="0.3" max="2.5" step="0.1" value="0.8"></div>' +
      '<div class="w-row"><label for="gr-mpg">Mean gradient (mmHg)</label><output for="gr-mpg" id="gr-mpg-out">45</output><input id="gr-mpg" type="range" min="10" max="70" step="1" value="45"></div>' +
      '<div class="w-row"><label for="gr-svi">Stroke volume index (mL/m²)</label><output for="gr-svi" id="gr-svi-out">42</output><input id="gr-svi" type="range" min="20" max="60" step="1" value="42"></div>' +
      '<div class="w-row"><label for="gr-vmax">Jet velocity, Vmax (m/s)</label><output for="gr-vmax" id="gr-vmax-out">4.2</output><input id="gr-vmax" type="range" min="1.5" max="5.5" step="0.1" value="4.2"></div>' +
      '<div class="w-choices" id="gr-ef" role="group" aria-label="Left ventricular ejection fraction"><button type="button" data-ef="normal" aria-pressed="true">Normal EF</button><button type="button" data-ef="reduced" aria-pressed="false">Reduced EF</button></div>' +
      '<p class="w-note">Bands from the chapter: severe &lt;1 cm², moderate 1–1.5, mild 1.6–2; severe gradient &gt;40 mmHg with normal CO; low-flow SVi &lt;35 mL/m²; sclerosis jet &lt;2.5 m/s.</p>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="gr-big">Severe</span>' +
      '<div id="gr-sub" style="font-weight:650">by valve area</div><ul class="gr-lines" id="gr-lines"></ul></div></div>';
    const q = (id) => root.querySelector(id);
    const area = q('#gr-area'), mpg = q('#gr-mpg'), svi = q('#gr-svi'), vmx = q('#gr-vmax');
    const big = q('#gr-big'), sub = q('#gr-sub'), lines = q('#gr-lines'), efBox = q('#gr-ef');
    if (!area || !mpg || !svi || !vmx || !big || !sub || !lines || !efBox) return;
    let ef = 'normal';

    function update() {
      const a = Math.round(clamp(area.value, 0.3, 2.5, 0.8) * 10) / 10;
      const g = Math.round(clamp(mpg.value, 10, 70, 45));
      const s = Math.round(clamp(svi.value, 20, 60, 42));
      const v = Math.round(clamp(vmx.value, 1.5, 5.5, 4.2) * 10) / 10;
      q('#gr-area-out').textContent = a.toFixed(1);
      q('#gr-mpg-out').textContent = String(g);
      q('#gr-svi-out').textContent = String(s);
      q('#gr-vmax-out').textContent = v.toFixed(1);
      const band = areaBand(a);
      if (band === 'Above the mild band') {
        big.textContent = 'Not graded';
        sub.textContent = 'area above 2 cm²: outside the chapter’s AS bands';
      } else {
        big.textContent = band;
        sub.textContent = 'AS by valve area (' + (a < 1 ? '<1' : a <= 1.5 ? '1–1.5' : '1.6–2') + ' cm²)';
      }
      const out = [];
      if (g > 40) out.push('Mean gradient &gt;40 mmHg: meets the chapter’s severe gradient criterion (with a normal CO).');
      else if (g === 40) out.push('Mean gradient 40 mmHg: the severe criterion is &gt;40 mmHg, the low-gradient definition is &lt;40 mmHg.');
      else out.push('Mean gradient &lt;40 mmHg.');
      out.push(s < 35 ? 'Stroke volume index &lt;35 mL/m²: low-flow.' : 'Stroke volume index ≥35 mL/m²: not low-flow by the chapter’s definition.');
      if (a < 1 && g < 40) {
        if (s < 35) {
          out.push('<b>Low-flow, low-gradient AS</b> (a diagnostic and therapeutic challenge). ' + (ef === 'reduced'
            ? 'With reduced EF, dobutamine stress echocardiography can be useful; if uncertainty continues, chest CT aortic valve calcium can help.'
            : 'With normal EF, these patients are often hypertensive: optimize blood pressure control before repeating Doppler echocardiography; dobutamine stress echocardiography is not advised. If uncertainty continues, chest CT aortic valve calcium can help.'));
        } else {
          out.push('Valve area &lt;1 cm² with a mean gradient &lt;40 mmHg, but the stroke volume index does not meet the low-flow definition.');
        }
      } else if (a >= 1 && g > 40) {
        out.push('Area and gradient disagree: the chapter’s severe criteria are a mean gradient &gt;40 mmHg with normal CO or an area ~&lt;1 cm².');
      }
      if (v < 2.5) out.push('Jet velocity &lt;2.5 m/s (peak gradient &lt;25 mmHg) accompanies aortic valve sclerosis.');
      out.push(followUp(v));
      lines.innerHTML = out.map((x) => '<li>' + x + '</li>').join('');
    }
    [area, mpg, svi, vmx].forEach((el) => el.addEventListener('input', update));
    efBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-ef]');
      if (!b) return;
      ef = b.dataset.ef === 'reduced' ? 'reduced' : 'normal';
      setPressed(efBox, b);
      update();
    });
    update();
  })();

  /* ------------------------------------------------ 2. next-step walkthrough */
  (function () {
    const root = document.querySelector('#w-scenario .w-body');
    if (!root) return;
    const scenarios = [
      { t: 'Severe AS with low flow, low gradient and a reduced ejection fraction. Severity is hard to judge. Which test can be useful?',
        o: [
          ['Dobutamine stress echocardiography', true, 'Right. It can be useful in AS with severe LV systolic dysfunction (low-flow, low-gradient, severe AS with reduced EF), in whom severity is often difficult to judge.'],
          ['Routine transesophageal echocardiography', false, 'No. TEE displays the orifice well but is not routinely required for accurate characterization of AS.'],
          ['Cross the valve at once for LV pressures', false, 'No. Catheterization is performed infrequently, and attempts to cross the valve carry a concern of cerebral embolization.']] },
      { t: 'Valve area &lt;1 cm², mean gradient &lt;40 mmHg, normal EF, and the patient is hypertensive. What now?',
        o: [
          ['Dobutamine stress echocardiography', false, 'No. In low-flow, low-gradient severe AS with normal EF the use of dobutamine stress echocardiography is not advised.'],
          ['Optimize blood pressure control, then repeat Doppler echocardiography', true, 'Right. These patients are often hypertensive, and efforts to control blood pressure should be optimized before Doppler is repeated.'],
          ['Conclude the valve is not severe because the gradient is low', false, 'No. A valve area &lt;1 cm² defines severe AS even when the mean gradient is &lt;40 mmHg.']] },
      { t: 'Reduced CO, reduced or normal LVEF, and uncertainty about severity persists after echocardiography. What can help?',
        o: [
          ['Chest CT quantifying aortic valve calcium', true, 'Right. Calcium scores that define severe AS differ for men and women: men tend to have more calcification, women more fibrosis of the leaflets.'],
          ['Cardiac magnetic resonance as the deciding test', false, 'No. Using CMR to screen for increased extracellular volume and late gadolinium enhancement is an area of active investigation.'],
          ['Wait for the ECG to show LV hypertrophy', false, 'No. ECG does not correlate closely with hemodynamic severity, and the absence of LVH signs does not exclude severe obstruction.']] },
      { t: 'A patient with severe AS is to have a transcatheter aortic valve implantation. Which imaging is the method of choice for planning?',
        o: [
          ['Chest x-ray', false, 'No. The chest x-ray may show little or no enlargement for years and is not a planning tool.'],
          ['Chest CT angiography', true, 'Right. Chest CT angiography has become the imaging method of choice to plan TAVI.'],
          ['Transthoracic echocardiography alone', false, 'No. Echocardiography characterizes the valve, but CT angiography is the method of choice for TAVI planning.']] },
      { t: 'A young, asymptomatic patient has noncalcific congenital AS. What is the role of catheterization?',
        o: [
          ['None: wait for symptoms', false, 'No. Operation or percutaneous aortic balloon valvuloplasty may be indicated if severe AS is present, even without symptoms.'],
          ['Define the severity of obstruction to LV outflow', true, 'Right. This is one of three categories in which catheterization helps; the others are multivalvular disease and suspected sub- or supravalvular obstruction.'],
          ['Screen for the Gallavardin effect', false, 'No. The Gallavardin effect is the apical transmission of the AS murmur, a bedside finding.']] }
    ];
    let idx = 0;
    root.innerHTML = '<p class="sc-count" id="sc-count"></p><p class="sc-text" id="sc-text"></p>' +
      '<div class="w-choices" id="sc-choices" role="group" aria-label="Choose the next step"></div>' +
      '<div class="w-feedback" id="sc-fb" aria-live="polite" hidden></div>' +
      '<p style="margin:10px 0 0"><button class="btn" type="button" id="sc-next" hidden>Next scenario</button></p>';
    const count = root.querySelector('#sc-count'), text = root.querySelector('#sc-text'), box = root.querySelector('#sc-choices');
    const fb = root.querySelector('#sc-fb'), next = root.querySelector('#sc-next');
    if (!count || !text || !box || !fb || !next) return;

    function show() {
      const sc = scenarios[idx];
      count.textContent = 'Scenario ' + (idx + 1) + ' of ' + scenarios.length;
      text.innerHTML = sc.t;
      box.innerHTML = '';
      sc.o.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.i = String(i);
        b.setAttribute('aria-pressed', 'false');
        b.textContent = o[0];
        box.appendChild(b);
      });
      fb.hidden = true;
      next.hidden = true;
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const o = scenarios[idx].o[Number(b.dataset.i)];
      if (!o) return;
      setPressed(box, b);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (o[1] ? 'ok' : 'no');
      fb.textContent = (o[1] ? '✓ Correct. ' : '✕ Not that one. ') + o[2];
      next.hidden = false;
      next.textContent = idx + 1 < scenarios.length ? 'Next scenario' : 'Start again';
    });
    next.addEventListener('click', () => {
      idx = (idx + 1) % scenarios.length;
      show();
    });
    show();
  })();

  /* ------------------------------------------------ 3. compensated or late */
  (function () {
    const root = document.querySelector('#w-early-late .w-body');
    if (!root) return;
    const items = [
      ['Resting cardiac output within normal limits', 'early', 'The CO at rest is within normal limits in most patients with severe AS and is usually well maintained until late (it fails to rise normally with exercise).'],
      ['Concentric LV hypertrophy with preserved contractile performance', 'early', 'Hypertrophy maintains performance and reduces wall stress toward normal; a large gradient may exist for many years without a fall in CO.'],
      ['S4 at the apex', 'early', 'An S4 reflects LV hypertrophy and an elevated LV end-diastolic pressure.'],
      ['S3 gallop', 'late', 'An S3 generally occurs late, when the LV dilates and its systolic function becomes severely compromised.'],
      ['Orthopnea, paroxysmal nocturnal dyspnea or pulmonary edema', 'late', 'These symptoms of LV failure occur only in the advanced stages of the disease.'],
      ['Marked fatigability, weakness, peripheral cyanosis and cachexia', 'late', 'Low-CO manifestations are not prominent until late, because resting CO is well maintained until then.'],
      ['Severe pulmonary hypertension with RV failure, hepatomegaly, AF and tricuspid regurgitation', 'late', 'These are usually late findings in patients with isolated severe AS.'],
      ['Falling systolic pressure and narrowing pulse pressure', 'late', 'In the late stages, when stroke volume declines, the systolic pressure may fall and the pulse pressure narrow.'],
      ['Regular heart rhythm', 'early', 'The rhythm is generally regular until late in the course; AF should suggest associated mitral valve disease.'],
      ['Chest x-ray with little cardiac enlargement and a rounded apex', 'early', 'The chest x-ray may show no or little enlargement for many years; hypertrophy without dilation may round the apex.'],
      ['Chest x-ray with LV enlargement, pulmonary congestion and enlarged LA, PA and right chambers', 'late', 'These appear in later stages, as the LV dilates.'],
      ['LV impulse displaced laterally', 'late', 'The LV impulse is sometimes displaced laterally in the later stages of the disease.']
    ];
    let i = 0, score = 0, answered = false;
    root.innerHTML = '<p class="el-count" id="el-count"></p><p class="el-item" id="el-item"></p>' +
      '<div class="w-choices" id="el-choices" role="group" aria-label="Which phase?"><button type="button" data-p="early" aria-pressed="false">Compensated phase</button><button type="button" data-p="late" aria-pressed="false">Late phase</button></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="el-meter" style="width:0%"></i></div>' +
      '<div class="w-feedback" id="el-fb" aria-live="polite" hidden></div>' +
      '<p style="margin:10px 0 0"><button class="btn" type="button" id="el-next" hidden>Next finding</button></p>';
    const count = root.querySelector('#el-count'), item = root.querySelector('#el-item'), box = root.querySelector('#el-choices');
    const meter = root.querySelector('#el-meter'), fb = root.querySelector('#el-fb'), next = root.querySelector('#el-next');
    if (!count || !item || !box || !meter || !fb || !next) return;

    function show() {
      if (i >= items.length) {
        count.textContent = 'Finished';
        item.textContent = 'You placed ' + score + ' of ' + items.length + ' findings correctly.';
        box.hidden = true;
        next.hidden = false;
        next.textContent = 'Try again';
        fb.hidden = true;
        meter.style.width = '100%';
        return;
      }
      box.hidden = false;
      count.textContent = 'Finding ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      item.textContent = items[i][0];
      setPressed(box, null);
      fb.hidden = true;
      next.hidden = true;
      answered = false;
      meter.style.width = Math.round(i / items.length * 100) + '%';
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-p]');
      if (!b || answered || i >= items.length) return;
      answered = true;
      setPressed(box, b);
      const ok = b.dataset.p === items[i][1];
      if (ok) score += 1;
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + 'This finding belongs to the ' + (items[i][1] === 'early' ? 'compensated' : 'late') + ' phase. ' + items[i][2];
      next.hidden = false;
      next.textContent = i + 1 < items.length ? 'Next finding' : 'See result';
    });
    next.addEventListener('click', () => {
      if (i >= items.length) { i = 0; score = 0; } else { i += 1; }
      show();
    });
    show();
  })();

  /* ------------------------------------------------ 4. symptom to death */
  (function () {
    const root = document.querySelector('#w-survival .w-body');
    if (!root) return;
    const rows = [
      ['Angina pectoris', '3 years', 3],
      ['Syncope', '3 years', 3],
      ['Dyspnea', '2 years', 2],
      ['Heart failure', '1.5–2 years', 1.75]
    ];
    root.innerHTML = '<p class="w-note">Before surgical treatment became widely available, postmortem data gave the average time to death after each symptom began. Which is shortest? Tap a symptom to reveal it.</p>' +
      rows.map((r, k) => '<div class="sv-row"><button class="btn" type="button" data-k="' + k + '" aria-pressed="false">' + r[0] + '</button>' +
        '<div class="meter sv-bar" aria-hidden="true"><i id="sv-bar-' + k + '" style="width:0%"></i></div>' +
        '<span class="sv-val" id="sv-val-' + k + '">?</span></div>').join('') +
      '<button class="btn primary" type="button" id="sv-all">Reveal all</button>';
    const reveal = (k) => {
      const r = rows[k];
      const bar = root.querySelector('#sv-bar-' + k), val = root.querySelector('#sv-val-' + k), btn = root.querySelector('button[data-k="' + k + '"]');
      if (!r || !bar || !val || !btn) return;
      bar.style.width = Math.round(Math.max(0, r[2] / 3 * 100)) + '%';
      val.textContent = r[1];
      btn.setAttribute('aria-pressed', 'true');
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (b) { reveal(Number(b.dataset.k)); return; }
      if (e.target.closest('#sv-all')) rows.forEach((r, k) => reveal(k));
    });
  })();

  /* ------------------------------------------------ 5. yearly progression */
  (function () {
    const root = document.querySelector('#w-progress .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="pr-area">Starting valve area (cm²)</label><output for="pr-area" id="pr-area-out">1.8</output><input id="pr-area" type="range" min="0.8" max="2.0" step="0.1" value="1.8"></div>' +
      '<div class="w-row"><label for="pr-v">Starting peak jet velocity (m/s)</label><output for="pr-v" id="pr-v-out">2.6</output><input id="pr-v" type="range" min="2.0" max="3.5" step="0.1" value="2.6"></div>' +
      '<div class="w-row"><label for="pr-g">Starting mean gradient (mmHg)</label><output for="pr-g" id="pr-g-out">15</output><input id="pr-g" type="range" min="5" max="30" step="1" value="15"></div>' +
      '<div class="w-row"><label for="pr-y">Years ahead</label><output for="pr-y" id="pr-y-out">5</output><input id="pr-y" type="range" min="0" max="10" step="1" value="5"></div>' +
      '<p class="w-note">The chapter gives averages for calcific AS: valve area falls 0.1 cm² per year, peak jet velocity rises 0.3 m/s and mean gradient 7 mmHg. Rate and extent of progression vary among individual patients, so this is an illustration, not a forecast.</p>' +
      '</div><div class="w-out" aria-live="polite"><span class="w-big" id="pr-big">1.3</span> cm²' +
      '<div id="pr-band" style="font-weight:650"></div><ul class="pr-lines" id="pr-lines"></ul></div></div>';
    const q = (id) => root.querySelector(id);
    const ar = q('#pr-area'), vv = q('#pr-v'), gg = q('#pr-g'), yy = q('#pr-y');
    const big = q('#pr-big'), band = q('#pr-band'), lines = q('#pr-lines');
    if (!ar || !vv || !gg || !yy || !big || !band || !lines) return;
    function update() {
      const a0 = clamp(ar.value, 0.8, 2.0, 1.8), v0 = clamp(vv.value, 2.0, 3.5, 2.6), g0 = clamp(gg.value, 5, 30, 15), y = Math.round(clamp(yy.value, 0, 10, 5));
      q('#pr-area-out').textContent = a0.toFixed(1);
      q('#pr-v-out').textContent = v0.toFixed(1);
      q('#pr-g-out').textContent = String(Math.round(g0));
      q('#pr-y-out').textContent = String(y);
      const a = Math.max(0.2, Math.round((a0 - 0.1 * y) * 10) / 10);
      const v = v0 + 0.3 * y, g = Math.round(g0 + 7 * y);
      big.textContent = a.toFixed(1);
      const b = areaBand(a);
      band.textContent = b === 'Above the mild band' ? 'Above the chapter’s AS bands' : b + ' by valve area';
      lines.innerHTML = '<li>Projected peak jet velocity: ' + v.toFixed(1) + ' m/s</li>' +
        '<li>Projected mean gradient: ' + g + ' mmHg' + (g > 40 ? ' (&gt;40 mmHg)' : '') + '</li>' +
        '<li>' + followUp(Math.round(v * 10) / 10) + '</li>';
    }
    [ar, vv, gg, yy].forEach((el) => el.addEventListener('input', update));
    update();
  })();
});
