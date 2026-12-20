/* Sample page widgets for Part 6 (design reference for section builders).
   Each part is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ---------------------------------------------------- QRS axis calculator */
  function initAxis() {
    const root = document.querySelector('#w-axis .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="ax-i">Lead I net QRS (mm)</label>' +
            '<output id="ax-i-out" for="ax-i">+6</output>' +
            '<input id="ax-i" type="range" min="-12" max="12" step="1" value="6">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="ax-f">Lead aVF net QRS (mm)</label>' +
            '<output id="ax-f-out" for="ax-f">+5</output>' +
            '<input id="ax-f" type="range" min="-12" max="12" step="1" value="5">' +
          '</div>' +
          '<p class="w-note">Net deflection = height of R minus depth of Q or S. Drag each slider towards the value you counted in that lead.</p>' +
          '<div class="w-out" aria-live="polite">' +
            '<span class="w-big" id="ax-deg">40°</span>' +
            '<div id="ax-class" style="font-weight:650;margin-top:2px">Normal axis</div>' +
            '<p class="w-note" id="ax-why" style="margin:4px 0 0"></p>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<svg class="axis-rose" viewBox="0 0 240 240" role="img" aria-label="Hexaxial reference circle with the QRS vector">' +
            '<path class="zone" d="M199.7 74 A92 92 0 0 1 120 212 L120 120 Z"></path>' +
            '<circle class="ring" cx="120" cy="120" r="92"></circle>' +
            '<line class="cross" x1="28" y1="120" x2="212" y2="120"></line>' +
            '<line class="cross" x1="120" y1="28" x2="120" y2="212"></line>' +
            '<text class="lead-name" x="216" y="124" text-anchor="middle">I</text>' +
            '<text class="lead-name" x="173" y="212" text-anchor="middle">II</text>' +
            '<text class="lead-name" x="120" y="234" text-anchor="middle">aVF</text>' +
            '<text class="lead-name" x="67" y="212" text-anchor="middle">III</text>' +
            '<text class="lead-name" x="28" y="68" text-anchor="middle">aVR</text>' +
            '<text class="lead-name" x="212" y="68" text-anchor="middle">aVL</text>' +
            '<line class="vec" id="ax-vec" x1="120" y1="120" x2="180" y2="105"></line>' +
            '<circle class="vec-head" id="ax-head" cx="180" cy="105" r="5"></circle>' +
            '<circle class="hub" cx="120" cy="120" r="6"></circle>' +
          '</svg>' +
        '</div>' +
      '</div>';

    const inpI = root.querySelector('#ax-i');
    const inpF = root.querySelector('#ax-f');
    const outI = root.querySelector('#ax-i-out');
    const outF = root.querySelector('#ax-f-out');
    const deg = root.querySelector('#ax-deg');
    const cls = root.querySelector('#ax-class');
    const why = root.querySelector('#ax-why');
    const vec = root.querySelector('#ax-vec');
    const head = root.querySelector('#ax-head');
    if (!inpI || !inpF || !vec || !head) return;

    const sign = (v) => (v > 0 ? '+' : '') + v;

    function update() {
      const i = Number(inpI.value);
      const f = Number(inpF.value);
      outI.textContent = sign(i) + ' mm';
      outF.textContent = sign(f) + ' mm';
      const mag = Math.hypot(i, f);

      if (!isFinite(mag) || mag < 0.5) {
        deg.textContent = '—';
        cls.textContent = 'Indeterminate axis';
        why.textContent = 'Both limb leads are isoelectric at the centre of the circle; move at least one slider.';
        vec.style.opacity = '0';
        head.style.opacity = '0';
        return;
      }

      const angle = Math.atan2(f, i) * 180 / Math.PI; // 0° = lead I, +90° = aVF
      const rad = angle * Math.PI / 180;
      const len = 84 * Math.min(1, mag / 12);
      const x = 120 + Math.cos(rad) * len;
      const y = 120 + Math.sin(rad) * len;
      vec.style.opacity = '1';
      head.style.opacity = '1';
      vec.setAttribute('x2', x.toFixed(1));
      vec.setAttribute('y2', y.toFixed(1));
      head.setAttribute('cx', x.toFixed(1));
      head.setAttribute('cy', y.toFixed(1));

      deg.textContent = Math.round(angle) + '°';
      let label, text;
      if (angle >= -30 && angle <= 90) {
        label = 'Normal axis';
        text = 'The vector points left and down (lead I and aVF both positive).';
      } else if (angle > 90) {
        label = 'Right axis deviation';
        text = 'The vector points right and down: consider right ventricular hypertrophy, lateral infarction or left posterior fascicular block.';
      } else if (angle < -90) {
        label = 'Extreme axis';
        text = 'Both lead I and aVF are negative: think ventricular tachycardia, arm-lead reversal or severe right heart disease.';
      } else {
        label = 'Left axis deviation';
        text = 'The vector points left and up: consider left anterior fascicular block, inferior infarction or left ventricular hypertrophy.';
      }
      cls.textContent = label;
      why.textContent = text;
    }

    inpI.addEventListener('input', update);
    inpF.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------------- rate calculator */
  function initRate() {
    const root = document.querySelector('#w-rate .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="rate-mm">R–R interval (small squares)</label>' +
            '<output id="rate-mm-out" for="rate-mm">20 mm</output>' +
            '<input id="rate-mm" type="range" min="6" max="60" step="1" value="20">' +
          '</div>' +
          '<p class="w-note">One small square is 1 mm = 40 ms at 25 mm/s. Count the squares between two R waves.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="rate-bpm">75</span> bpm' +
          '<div id="rate-cat" style="font-weight:650;margin-top:2px">Normal rate</div>' +
          '<div class="w-note" id="rate-ms" style="margin-top:2px">RR 800 ms</div>' +
        '</div>' +
      '</div>';

    const inp = root.querySelector('#rate-mm');
    const out = root.querySelector('#rate-mm-out');
    const bpm = root.querySelector('#rate-bpm');
    const cat = root.querySelector('#rate-cat');
    const ms = root.querySelector('#rate-ms');
    if (!inp || !bpm || !cat || !ms) return;

    function update() {
      let mm = Number(inp.value);
      if (!isFinite(mm)) mm = 20;
      mm = Math.max(6, Math.min(60, mm));
      const rate = Math.round(1500 / mm);
      out.textContent = mm + ' mm';
      bpm.textContent = String(rate);
      ms.textContent = 'RR ' + Math.round(mm * 40) + ' ms';
      cat.textContent = rate < 60 ? 'Bradycardia' : rate > 100 ? 'Tachycardia' : 'Normal rate';
    }
    inp.addEventListener('input', update);
    update();
  }

  /* ---------------------------------------------------------- QT checklist */
  function initQtCheck() {
    const root = document.querySelector('#w-qt-check .w-body');
    if (!root) return;
    const steps = [
      'Confirm the paper speed and calibration',
      'Choose a lead with a clear end to the T wave (often II or V5)',
      'Exclude a U wave that merges into the T wave',
      'Measure from the QRS onset to the end of the T wave',
      'Correct for rate with Bazett’s formula',
      'Compare with the sex-specific upper limit of normal'
    ];
    root.innerHTML =
      '<div id="qt-checks">' +
        steps.map((s, i) =>
          '<label class="w-check"><input type="checkbox" id="qt-step-' + i + '"><span>' + s + '</span></label>'
        ).join('') +
      '</div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="qt-meter" style="width:0%"></i></div>' +
      '<button class="btn primary" type="button" id="qt-btn">Check my steps</button>' +
      '<div class="w-feedback" id="qt-fb" aria-live="polite" hidden></div>';

    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const meter = root.querySelector('#qt-meter');
    const btn = root.querySelector('#qt-btn');
    const fb = root.querySelector('#qt-fb');
    if (!boxes.length || !meter || !btn || !fb) return;

    function paintMeter() {
      const n = boxes.filter((b) => b.checked).length;
      meter.style.width = (n / boxes.length) * 100 + '%';
      return n;
    }
    boxes.forEach((b) => b.addEventListener('change', paintMeter));
    btn.addEventListener('click', () => {
      const n = paintMeter();
      fb.hidden = false;
      if (n === boxes.length) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'All six steps ticked. If the QTc is still above the sex-specific limit, the interval is genuinely prolonged.';
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = 'You have ticked ' + n + ' of 6 steps. A QT measured without a clear end to the T wave, or uncorrected for rate, is easy to misjudge.';
      }
    });
    paintMeter();
  }

  /* -------------------------------------------------------- case decision */
  function initCase() {
    const box = document.querySelector('#case-choices');
    const fb = document.querySelector('#case-feedback');
    if (!box || !fb) return;
    const replies = {
      a: { ok: false, text: 'No. Nitroglycerin lowers preload; with right ventricular involvement and a pressure of 88/60 this can drop the blood pressure further.' },
      b: { ok: true, text: 'Right. Reperfuse the occluded artery and treat the bradycardia (atropine if symptomatic); support preload if right ventricular infarction is suspected.' },
      c: { ok: false, text: 'No. A beta-blocker slows the heart further and can worsen hypotension in the acute phase; it is not the first move here.' }
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const key = b.dataset.choice;
      const r = replies[key];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.text;
    });
  }

  Site.ready(() => {
    initAxis();
    initRate();
    initQtCheck();
    initCase();
  });
})();
