/* Ch 284 · Ischemic Heart Disease (page 1): widgets.
   Sorter, stenosis slider, occlusion-time slider, ECG reader, silent-disease decision. */
Site.ready(() => {
  'use strict';

  const clamp = (v, lo, hi, dflt) => {
    const n = Number(v);
    if (!isFinite(n)) return dflt;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------------------ sorter */
  (function sorter() {
    const root = document.querySelector('#w-sorter .w-body');
    if (!root) return;

    const cats = [
      { key: 'demand', label: 'Raises oxygen demand' },
      { key: 'flow', label: 'Limits coronary blood flow' },
      { key: 'carry', label: 'Reduces oxygen-carrying capacity' },
      { key: 'micro', label: 'Resistance vessels (microvascular)' }
    ];
    const items = [
      { t: 'A fast heart rate (tachycardia)', c: 'demand', why: 'Heart rate is one of the three determinants of myocardial oxygen demand (MVO₂), with contractility and wall tension.' },
      { t: 'Severe left ventricular hypertrophy due to aortic stenosis', c: 'demand', why: 'Myocardial oxygen demands are markedly increased, particularly when coronary blood flow is limited. The angina is largely owing to subendocardial ischemia and is indistinguishable from that of coronary atherosclerosis.' },
      { t: 'Atherosclerotic obstruction of an epicardial coronary artery', c: 'flow', why: 'The most common cause of myocardial ischemia: a regional reduction in myocardial blood flow.' },
      { t: 'Coronary spasm (vasospastic angina)', c: 'flow', why: 'Spasm can limit coronary blood flow (see vasospastic angina in Chap. 285).' },
      { t: 'An arterial thrombus', c: 'flow', why: 'Arterial thrombi limit coronary blood flow; after plaque rupture or erosion the thrombus is made of platelet aggregates and fibrin strands.' },
      { t: 'Ostial narrowing due to aortitis', c: 'flow', why: 'Ostial narrowing due to aortitis is listed among the causes that limit coronary blood flow.' },
      { t: 'Origin of the left anterior descending artery from the pulmonary artery', c: 'flow', why: 'A congenital abnormality that may cause ischemia and infarction in infancy; very rare in adults.' },
      { t: 'Coronary emboli', c: 'flow', why: 'Rarely, coronary emboli limit coronary blood flow.' },
      { t: 'Extremely severe anemia', c: 'carry', why: 'A reduced oxygen-carrying capacity rarely causes ischemia by itself but may lower the threshold for ischemia in patients with moderate coronary obstruction.' },
      { t: 'Carboxyhemoglobin', c: 'carry', why: 'A reduced oxygen-carrying capacity of the blood: rarely causes ischemia alone, but lowers the threshold with moderate coronary obstruction.' },
      { t: 'Abnormal constriction or failure of normal dilation of the coronary resistance vessels', c: 'micro', why: 'This can cause ischemia; when it causes angina it is referred to as microvascular angina.' },
      { t: 'High myocardial wall tension (stress)', c: 'demand', why: 'Wall tension is one of the major determinants of myocardial oxygen demand (MVO₂).' }
    ];
    const total = items.length;
    let idx = 0, score = 0, answered = false;

    const h = Site.h;
    root.innerHTML = '';
    const prog = h('p', { class: 'w-note', 'aria-live': 'polite' });
    const prompt = h('p', { class: 'sorter-q' });
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose the mechanism' });
    const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
    const next = h('button', { type: 'button', class: 'btn primary', hidden: '' }, 'Next');
    root.append(prog, prompt, choices, fb, next);

    const btns = cats.map((c) => {
      const b = h('button', { type: 'button', 'data-cat': c.key, 'aria-pressed': 'false' }, c.label);
      choices.append(b);
      return b;
    });

    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      btns.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      if (idx >= total) {
        prog.textContent = 'Finished';
        prompt.textContent = 'You placed ' + score + ' of ' + total + ' causes correctly.';
        choices.hidden = true;
        fb.hidden = false;
        fb.className = 'w-feedback ' + (score >= total - 2 ? 'ok' : 'no');
        fb.textContent = score >= total - 2
          ? 'Strong: you can sort the routes to ischemia.'
          : 'Revisit the tabs above, then try again.';
        next.hidden = false;
        next.textContent = 'Restart';
        return;
      }
      choices.hidden = false;
      prog.textContent = 'Item ' + (idx + 1) + ' of ' + total + ' · score ' + score;
      prompt.textContent = items[idx].t;
      next.textContent = idx === total - 1 ? 'See result' : 'Next';
    }

    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-cat]');
      if (!b || answered || idx >= total) return;
      answered = true;
      const it = items[idx];
      const ok = b.dataset.cat === it.c;
      if (ok) score += 1;
      btns.forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      const right = cats.find((c) => c.key === it.c);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this is “' + (right ? right.label : '') + '”. ') + it.why;
      next.hidden = false;
      prog.textContent = 'Item ' + (idx + 1) + ' of ' + total + ' · score ' + score;
    });
    next.addEventListener('click', () => {
      if (idx >= total) { idx = 0; score = 0; } else { idx += 1; }
      show();
    });
    show();
  })();

  /* --------------------------------------------------- stenosis slider */
  (function stenosis() {
    const root = document.querySelector('#w-stenosis .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="st-in">Diameter reduction of the epicardial artery</label>' +
            '<output for="st-in" id="st-out">30%</output>' +
            '<input id="st-in" type="range" min="0" max="95" step="1" value="30">' +
          '</div>' +
          '<div class="w-choices" role="group" aria-label="Jump to a threshold">' +
            '<button type="button" data-v="0" aria-pressed="false">0%</button>' +
            '<button type="button" data-v="50" aria-pressed="false">50%</button>' +
            '<button type="button" data-v="80" aria-pressed="false">~80%</button>' +
          '</div>' +
          '<p class="w-note">Thresholds from the book: 50% limits the ability to raise flow; ~80% can reduce flow at rest.</p>' +
        '</div>' +
        '<div>' +
          '<svg class="w-svg" viewBox="0 0 300 120" role="img" aria-label="Longitudinal view of an epicardial artery whose lumen narrows at the centre according to the slider">' +
            '<rect x="0" y="12" width="300" height="96" class="st-wall"></rect>' +
            '<path id="st-lumen" class="st-lumen" d=""></path>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="st-band">—</span>' +
        '<p id="st-text" style="margin:6px 0 0"></p>' +
      '</div>';

    const inp = root.querySelector('#st-in');
    const out = root.querySelector('#st-out');
    const lumen = root.querySelector('#st-lumen');
    const band = root.querySelector('#st-band');
    const text = root.querySelector('#st-text');
    const jumps = Array.from(root.querySelectorAll('button[data-v]'));
    if (!inp || !out || !lumen || !band || !text) return;

    function update() {
      const s = Math.round(clamp(inp.value, 0, 95, 0));
      out.textContent = s + '%';
      const full = 34;
      const half = Math.max(1.5, full * (1 - s / 100));
      const c = 60;
      const f = (n) => n.toFixed(1);
      lumen.setAttribute('d',
        'M0 ' + f(c - full) + ' L90 ' + f(c - full) +
        ' C115 ' + f(c - full) + ' 120 ' + f(c - half) + ' 150 ' + f(c - half) +
        ' C180 ' + f(c - half) + ' 185 ' + f(c - full) + ' 210 ' + f(c - full) +
        ' L300 ' + f(c - full) + ' L300 ' + f(c + full) + ' L210 ' + f(c + full) +
        ' C185 ' + f(c + full) + ' 180 ' + f(c + half) + ' 150 ' + f(c + half) +
        ' C120 ' + f(c + half) + ' 115 ' + f(c + full) + ' 90 ' + f(c + full) +
        ' L0 ' + f(c + full) + ' Z');
      if (s >= 80) {
        band.textContent = '~80% or more: resting flow at risk';
        text.textContent = 'When the diameter is reduced by ~80%, blood flow at rest may be reduced, and further minor decreases in the stenotic orifice area can reduce coronary flow dramatically to cause myocardial ischemia at rest or with minimal stress.';
      } else if (s >= 50) {
        band.textContent = '50% to <80%: flow reserve limited';
        text.textContent = 'When a stenosis reduces the diameter of an epicardial artery by 50%, there is a limitation of the ability to increase flow to meet increased myocardial demand. Once the resistance vessels are maximally dilated, flow depends on pressure beyond the obstruction, and activity, emotional stress and/or tachycardia can precipitate ischemia.';
      } else {
        band.textContent = 'Below the 50% threshold';
        text.textContent = 'The book sets no limit below 50%. As a proximal stenosis worsens, the distal resistance vessels (when they function normally) dilate to reduce vascular resistance and maintain coronary blood flow; a pressure gradient develops across the stenosis and poststenotic pressure falls.';
      }
      jumps.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === s ? 'true' : 'false'));
    }
    inp.addEventListener('input', update);
    jumps.forEach((b) => b.addEventListener('click', () => {
      inp.value = String(clamp(b.dataset.v, 0, 95, 0));
      update();
    }));
    update();
  })();

  /* ------------------------------------------------ occlusion-time slider */
  (function timeSlider() {
    const root = document.querySelector('#w-time .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-row">' +
        '<label for="tm-in">Duration of total coronary occlusion</label>' +
        '<output for="tm-in" id="tm-out">10 min</output>' +
        '<input id="tm-in" type="range" min="0" max="40" step="1" value="10">' +
      '</div>' +
      '<div class="meter" aria-hidden="true" style="margin:10px 0"><i id="tm-meter" style="width:25%"></i></div>' +
      '<p class="w-note">Applies to total occlusion in the absence of collaterals. Marker: 20 min.</p>' +
      '<div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="tm-state">Reversible</span>' +
        '<p id="tm-text" style="margin:6px 0 0"></p>' +
      '</div>';
    const inp = root.querySelector('#tm-in');
    const out = root.querySelector('#tm-out');
    const meter = root.querySelector('#tm-meter');
    const state = root.querySelector('#tm-state');
    const text = root.querySelector('#tm-text');
    if (!inp || !out || !meter || !state || !text) return;
    function update() {
      const m = Math.round(clamp(inp.value, 0, 40, 0));
      out.textContent = m + ' min';
      meter.style.width = Math.max(0, Math.min(100, (m / 40) * 100)) + '%';
      if (m <= 20) {
        state.textContent = 'Reversible (≤20 min)';
        text.textContent = 'The damage is reversible: the severity and duration of the supply–demand imbalance have not yet caused necrosis.';
      } else {
        state.textContent = 'Permanent (>20 min)';
        text.textContent = 'The damage is permanent, with subsequent myocardial necrosis.';
      }
    }
    inp.addEventListener('input', update);
    update();
  })();

  /* ----------------------------------------------------------- ECG reader */
  (function ecg() {
    const root = document.querySelector('#w-ecg .w-body');
    if (!root) return;
    const kinds = [
      { key: 'normal', label: 'No ischemia', st: 0, ta: 35, head: 'Baseline beat', text: 'Isoelectric ST segment and an upright T wave: no repolarization abnormality.' },
      { key: 'tinv', label: 'T-wave inversion', st: 0, ta: -35, head: 'Transient T-wave inversion', text: 'Probably reflects nontransmural, intramyocardial ischemia.' },
      { key: 'std', label: 'ST depression', st: 24, ta: 8, head: 'Transient ST-segment depression', text: 'Often reflects patchy subendocardial ischemia.' },
      { key: 'ste', label: 'ST elevation', st: -30, ta: 30, head: 'ST-segment elevation', text: 'Thought to be caused by more severe transmural ischemia.' }
    ];
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Choose an ECG pattern" id="ecg-choices"></div>' +
      '<figure class="rhythm-strip">' +
        '<span class="rm-label">Single lead</span>' +
        '<svg viewBox="0 0 600 200" role="img" aria-label="ECG trace of two beats showing the selected repolarization change">' +
          '<g class="rm-grid" id="ecg-grid"></g>' +
          '<path class="rm-mark" d="M0 110 H600"></path>' +
          '<path class="trace" id="ecg-trace" d=""></path>' +
        '</svg>' +
        '<figcaption>The dashed line is the isoelectric baseline; compare the ST segment and T wave against it.</figcaption>' +
      '</figure>' +
      '<div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="ecg-head">—</span>' +
        '<p id="ecg-text" style="margin:6px 0 0"></p>' +
      '</div>';
    const box = root.querySelector('#ecg-choices');
    const trace = root.querySelector('#ecg-trace');
    const grid = root.querySelector('#ecg-grid');
    const head = root.querySelector('#ecg-head');
    const text = root.querySelector('#ecg-text');
    if (!box || !trace || !grid || !head || !text) return;

    let g = '';
    for (let x = 0; x <= 600; x += 25) g += 'M' + x + ' 0 V200 ';
    for (let y = 0; y <= 200; y += 25) g += 'M0 ' + y + ' H600 ';
    const gp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    gp.setAttribute('d', g);
    grid.appendChild(gp);

    function beat(ox, st, ta) {
      const b = 110;
      return 'L' + (ox + 50) + ' ' + b +
        ' Q' + (ox + 70) + ' ' + (b - 20) + ' ' + (ox + 90) + ' ' + b +
        ' L' + (ox + 120) + ' ' + b +
        ' L' + (ox + 130) + ' ' + (b + 10) +
        ' L' + (ox + 142) + ' 30' +
        ' L' + (ox + 155) + ' ' + (b + 30) +
        ' L' + (ox + 170) + ' ' + (b + st) +
        ' L' + (ox + 225) + ' ' + (b + st) +
        ' Q' + (ox + 255) + ' ' + (b + st - 2 * ta) + ' ' + (ox + 285) + ' ' + b +
        ' L' + (ox + 300) + ' ' + b;
    }
    const btns = kinds.map((k) => {
      const b = Site.h('button', { type: 'button', 'data-k': k.key, 'aria-pressed': 'false' }, k.label);
      box.append(b);
      return b;
    });
    function select(key) {
      const k = kinds.find((x) => x.key === key) || kinds[0];
      trace.setAttribute('d', 'M0 110 ' + beat(0, k.st, k.ta) + ' ' + beat(300, k.st, k.ta));
      head.textContent = k.head;
      text.textContent = k.text;
      btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k.key ? 'true' : 'false'));
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (b) select(b.dataset.k);
    });
    select('normal');
  })();

  /* ------------------------------------------------ silent-disease decision */
  (function decision() {
    const box = document.querySelector('#case-choices');
    const fb = document.querySelector('#case-feedback');
    if (!box || !fb) return;
    const replies = {
      a: { ok: true, text: 'Right. Exercise-induced ECG changes not accompanied by angina pectoris are silent myocardial ischemia. CACs may be used as adjunctive information to support a diagnosis of IHD, but not as the primary screening modality or the isolated basis for therapeutic decisions.' },
      b: { ok: false, text: 'No. Microvascular angina is angina caused by abnormal constriction or failure of dilation of resistance vessels, and CAC scores should not be the primary screening modality.' },
      c: { ok: false, text: 'No. Ischemic cardiomyopathy is cardiomegaly and heart failure from ischemic LV damage, and CAC scores should not be the isolated basis for therapeutic decisions.' }
    };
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
  })();
});
