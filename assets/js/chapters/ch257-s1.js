/* Widgets for ch257-s1 (see AUTHORING.md, "Page widgets"). */
Site.ready(() => {
  'use strict';
  const h = Site.h;

  /* ---------------------------------------------- 1. AV conduction calculator */
  (function () {
    const root = document.querySelector('#w-conduction .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="cd-rate">Atrial (flutter) rate</label>' +
            '<output id="cd-rate-out" for="cd-rate">300 beats/min</output>' +
            '<input id="cd-rate" type="range" min="200" max="320" step="5" value="300">' +
          '</div>' +
          '<p class="w-note" style="margin-bottom:6px">AV conduction ratio (atrial beats per QRS)</p>' +
          '<div class="w-choices" role="group" aria-label="AV conduction ratio">' +
            '<button type="button" data-r="2" aria-pressed="true">2:1</button>' +
            '<button type="button" data-r="3" aria-pressed="false">3:1</button>' +
            '<button type="button" data-r="4" aria-pressed="false">4:1</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="cd-vr">150</span> beats/min ventricular' +
          '<div id="cd-msg" style="font-weight:650;margin-top:4px"></div>' +
          '<p class="w-note" id="cd-note" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<figure class="rhythm-strip">' +
        '<span class="rm-label">Lead II · schematic</span>' +
        '<svg viewBox="0 0 900 150" role="img" aria-label="Schematic sawtooth flutter waves with one QRS complex for every N flutter waves">' +
          '<g class="rm-grid" id="cd-grid"></g>' +
          '<path class="trace" id="cd-trace" d="M0 80 H900"></path>' +
          '<path class="rm-mark" id="cd-mark" d="M0 140 H300"></path>' +
        '</svg>' +
        '<figcaption id="cd-cap"></figcaption>' +
      '</figure>';

    const rate = root.querySelector('#cd-rate');
    const rateOut = root.querySelector('#cd-rate-out');
    const vr = root.querySelector('#cd-vr');
    const msg = root.querySelector('#cd-msg');
    const note = root.querySelector('#cd-note');
    const trace = root.querySelector('#cd-trace');
    const mark = root.querySelector('#cd-mark');
    const cap = root.querySelector('#cd-cap');
    const grid = root.querySelector('#cd-grid');
    const btns = Array.from(root.querySelectorAll('.w-choices button'));
    if (!rate || !vr || !trace || !mark || !grid || !btns.length) return;

    let g = '';
    for (let x = 0; x <= 900; x += 30) g += '<path d="M' + x + ' 0 V150"></path>';
    for (let y = 0; y <= 150; y += 30) g += '<path d="M0 ' + y + ' H900"></path>';
    grid.innerHTML = g;

    let ratio = 2;

    function draw() {
      const cycles = 3 * ratio;
      const w = 900 / cycles;
      let d = 'M0 70';
      for (let i = 0; i < cycles; i++) {
        const x = i * w;
        if (i % ratio === 0) {
          const q = x + w * 0.1;
          d += ' L' + (x + w * 0.04).toFixed(1) + ' 70 L' + q.toFixed(1) + ' 70 L' + (q + 9).toFixed(1) + ' 14 L' + (q + 20).toFixed(1) + ' 124 L' + (q + 29).toFixed(1) + ' 70';
          d += ' L' + (x + w * 0.9).toFixed(1) + ' 106 L' + (x + w).toFixed(1) + ' 70';
        } else {
          d += ' L' + (x + w * 0.9).toFixed(1) + ' 106 L' + (x + w).toFixed(1) + ' 70';
        }
      }
      trace.setAttribute('d', d);
      mark.setAttribute('d', 'M0 140 H' + Math.max(0, w * ratio).toFixed(1));
    }

    function update() {
      const a = Math.max(200, Math.min(320, Number(rate.value) || 300));
      rateOut.textContent = a + ' beats/min';
      const v = Math.round(a / ratio);
      vr.textContent = String(v);
      btns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === ratio)));
      let m;
      if (ratio === 2) m = '2:1 block: a regular tachycardia; flutter waves may be difficult to discern from the T wave.';
      else if (ratio === 3) m = '3:1 conduction: a higher conduction ratio makes the flutter waves more obvious.';
      else m = '4:1 conduction, as in Figure 257-1: flutter waves are obvious.';
      msg.textContent = m;
      let n = 'Arithmetic only: ventricular rate = atrial rate ÷ ratio. The book gives 140–150 beats/min for 2:1 block.';
      if (a < 240) n = 'This atrial rate is below the typical 240–300 beats/min: the book notes it may be slower with atrial disease or antiarrhythmic drugs. ' + n;
      note.textContent = n;
      cap.textContent = 'One QRS for every ' + ratio + ' flutter waves. Atrial rate ' + a + ' ÷ ' + ratio + ' = ' + v + ' beats/min.';
      draw();
    }

    rate.addEventListener('input', update);
    btns.forEach((b) => b.addEventListener('click', () => { ratio = Number(b.dataset.r) || 2; update(); }));
    update();
  })();

  /* ------------------------------------------------------------ 2. Sorter */
  (function () {
    const root = document.querySelector('#w-sort .w-body');
    if (!root) return;
    const cats = [
      { id: 't', label: 'Typical (CTI-dependent) flutter' },
      { id: 'a', label: 'Atypical (non-CTI) flutter' },
      { id: 'm', label: 'Multifocal AT' },
    ];
    const items = [
      { t: 'Negative sawtooth flutter waves in leads II, III and aVF with positive P waves in V1', c: 't', why: 'Counterclockwise typical flutter produces this pattern.' },
      { t: 'Arises after cardiac surgery with an atriotomy in the right atrium', c: 'a', why: 'Right atrial atypical flutter often occurs after an atriotomy; atypical flutters are almost universally associated with atrial scar.' },
      { t: 'At least three distinct P-wave morphologies with clear isoelectric intervals, rate 100 to 150 beats/min', c: 'm', why: 'This is the definition of MAT; unlike atrial fibrillation it has isoelectric intervals.' },
      { t: 'Wavefront passes between the inferior vena cava and the tricuspid valve annulus', c: 't', why: 'This is the sub-Eustachian or cavotricuspid isthmus, where typical flutter can be interrupted by ablation.' },
      { t: 'Seen after extensive left atrial ablation for atrial fibrillation or mitral valve surgery (perimitral)', c: 'a', why: 'Left atrial and perimitral flutter are atypical, non-isthmus-dependent macroreentrant tachycardias.' },
      { t: 'Commonly seen in chronic pulmonary disease and acute illness; electrical cardioversion is ineffective', c: 'm', why: 'MAT arises from triggered automaticity in multiple atrial foci; treat the underlying disease.' },
      { t: 'Mechanism can often only be confirmed by an electrophysiology study; hard to tell from focal AT', c: 'a', why: 'Atypical flutters show different P-wave morphologies and can be difficult to distinguish from focal AT.' },
      { t: 'Clockwise rotation giving the opposite P-wave vector (reverse typical)', c: 't', why: 'Reverse typical flutter is the clockwise version of the same isthmus-dependent circuit.' },
    ];
    let i = 0, score = 0, answered = false;

    function render() {
      root.innerHTML = '';
      if (i >= items.length) {
        root.appendChild(h('div', { class: 'w-out', 'aria-live': 'polite' },
          h('span', { class: 'w-big' }, score + ' / ' + items.length),
          h('div', { style: 'font-weight:650' }, score === items.length ? 'All sorted correctly.' : 'Review the ones you missed and try again.'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => { i = 0; score = 0; render(); } }, 'Restart')));
        return;
      }
      const it = items[i];
      answered = false;
      const fb = h('div', { class: 'w-feedback', hidden: '', 'aria-live': 'polite' });
      const next = h('button', { type: 'button', class: 'btn primary', hidden: '', onclick: () => { i++; render(); } }, i === items.length - 1 ? 'See score' : 'Next finding');
      const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose a category' },
        cats.map((c) => h('button', { type: 'button', onclick: (e) => {
          if (answered) return;
          answered = true;
          const ok = c.id === it.c;
          if (ok) score++;
          const right = cats.find((x) => x.id === it.c).label;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this is ' + right + '. ') + it.why;
          fb.hidden = false; next.hidden = false;
          Array.from(choices.children).forEach((b) => { b.disabled = true; });
          e.currentTarget.setAttribute('aria-pressed', 'true');
        } }, c.label)));
      root.appendChild(h('div', { class: 'ws-count' }, 'Finding ' + (i + 1) + ' of ' + items.length));
      root.appendChild(h('p', { class: 'ws-item' }, it.t));
      root.appendChild(choices);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  })();

  /* --------------------------------------------- 3. Choose the next step */
  (function () {
    const root = document.querySelector('#w-next .w-body');
    if (!root) return;
    const cases = [
      { s: 'Stable patient, newly diagnosed typical atrial flutter, not yet on treatment. Sinus rhythm is being considered. What comes first?',
        o: ['Anticoagulation decided by CHA₂DS₂-VASc and bleeding risk', 'Immediate catheter ablation without any anticoagulation consideration', 'Start amiodarone to convert the rhythm', 'Discharge without treatment'],
        a: 0, why: 'Anticoagulation plays a pivotal role in preventing thromboembolic events and is crucial before considering conversion to sinus rhythm.' },
      { s: 'Atrial flutter with hypotension and severe symptoms. What do you do?',
        o: ['Wait until the patient has been anticoagulated', 'Electrical cardioversion', 'Add a calcium channel blocker only', 'Plan an ablation in clinic'],
        a: 1, why: 'Anticoagulation is crucial before conversion unless electrical cardioversion is warranted for hemodynamic instability or severe symptoms.' },
      { s: 'Atrial flutter with a fast ventricular rate in a stable patient. What is the expectation for rate control?',
        o: ['AV nodal–blocking agents will work easily, as in AF', 'AV nodal–blocking agents can be used, but optimal rate control may be more challenging than in AF', 'Rate control is never needed', 'Only digoxin is ever effective'],
        a: 1, why: 'Rate control can be achieved with AV nodal–blocking agents, but optimal control in flutter may be more challenging than in atrial fibrillation.' },
      { s: 'Rate-controlled, stable typical flutter. The patient wants sinus rhythm kept long term. Which is first-line?',
        o: ['Sotalol or dofetilide', 'Disopyramide', 'Catheter ablation', 'Ibutilide'],
        a: 2, why: 'Antiarrhythmic drugs (sotalol, dofetilide, disopyramide, ibutilide, amiodarone) may be considered, but >70% of patients experience recurrences. Catheter ablation is first-line: >95% success, low complications, low recurrence.' },
      { s: 'A patient after cavotricuspid isthmus ablation asks whether anticoagulation can be stopped. What does the book say?',
        o: ['It must always be stopped', 'It must always be continued', 'It is controversial and depends on the likelihood of developing atrial fibrillation', 'It does not depend on AF risk'],
        a: 2, why: 'Postablation anticoagulation remains a subject of controversy, contingent upon the likelihood of developing atrial fibrillation. Up to half of patients go on to develop atrial arrhythmias, AF the most common.' },
      { s: 'Irregular tachycardia, three P-wave morphologies, severe pulmonary disease and acute illness. First step?',
        o: ['Electrical cardioversion', 'Treat the underlying disease and correct metabolic abnormalities', 'Long-term amiodarone', 'Cavotricuspid isthmus ablation'],
        a: 1, why: 'MAT therapy is directed at the underlying disease and any metabolic abnormalities. Electrical cardioversion is ineffective; long-term amiodarone is usually avoided because of toxicities such as pulmonary fibrosis.' },
      { s: 'The MAT rate must be slowed in a patient with severe pulmonary disease. Which class is reasonable?',
        o: ['Beta-blocker', 'Calcium channel blocker such as verapamil or diltiazem', 'Electrical cardioversion', 'Pulmonary vein isolation'],
        a: 1, why: 'Calcium channel blockers such as verapamil or diltiazem may be used to slow the atrial and ventricular rate; severe pulmonary disease often does not tolerate beta-blockers well.' },
    ];
    let i = 0, score = 0, locked = false;

    function render() {
      root.innerHTML = '';
      if (i >= cases.length) {
        root.appendChild(h('div', { class: 'w-out', 'aria-live': 'polite' },
          h('span', { class: 'w-big' }, score + ' / ' + cases.length),
          h('div', { style: 'font-weight:650' }, 'decisions matched the book.'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => { i = 0; score = 0; render(); } }, 'Restart')));
        return;
      }
      const c = cases[i];
      locked = false;
      const fb = h('div', { class: 'w-feedback', hidden: '', 'aria-live': 'polite' });
      const next = h('button', { type: 'button', class: 'btn primary', hidden: '', onclick: () => { i++; render(); } }, i === cases.length - 1 ? 'See score' : 'Next scenario');
      const opts = h('div', { class: 'wn-opts', role: 'group', 'aria-label': 'Options' });
      c.o.forEach((txt, k) => {
        opts.appendChild(h('button', { type: 'button', class: 'btn', onclick: (e) => {
          if (locked) return;
          locked = true;
          const ok = k === c.a;
          if (ok) score++;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Better answer: ' + c.o[c.a] + '. ') + c.why;
          fb.hidden = false; next.hidden = false;
          Array.from(opts.children).forEach((b) => { b.disabled = true; });
          e.currentTarget.setAttribute('aria-pressed', 'true');
        } }, txt));
      });
      root.appendChild(h('div', { class: 'wn-count' }, 'Scenario ' + (i + 1) + ' of ' + cases.length));
      root.appendChild(h('p', { style: 'font-weight:600;margin:0 0 6px' }, c.s));
      root.appendChild(opts);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  })();
});
