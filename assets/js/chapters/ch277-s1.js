/* Widgets for ch277-s1: Tricuspid Valve Disease (see AUTHORING.md, "Page widgets"). */
Site.ready(() => {
  'use strict';
  const h = Site.h;

  /* ------------------------------------------------ case decisions (HTML-driven) */
  Site.$$('.callout.case').forEach((box) => {
    const fb = box.querySelector('.w-feedback');
    const btns = Array.from(box.querySelectorAll('.case-choices button'));
    if (!fb || !btns.length) return;
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const ok = b.dataset.ok === '1';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + (b.dataset.fb || '');
    }));
  });

  /* --------------------------------------------------------- generic sorter */
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }

  function sorter(id, cats, items, intro) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items.length) return;
    let order = shuffle(items);
    let i = 0, score = 0, answered = false;
    const note = h('p', { class: 'w-note' }, intro);
    const count = h('p', { class: 'sx-count', 'aria-live': 'polite' });
    const card = h('div', { class: 'sx-card' });
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose a category' });
    const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: true });
    const nextBtn = h('button', { type: 'button', class: 'btn primary', hidden: true }, 'Next');
    const meter = h('div', { class: 'meter', 'aria-hidden': 'true', style: 'margin:12px 0' }, h('i', { style: 'width:0%' }));
    root.append(note, count, card, choices, fb, nextBtn, meter);

    const catBtns = cats.map((c) => {
      const b = h('button', { type: 'button', 'data-k': c.k, 'aria-pressed': 'false' }, c.label);
      b.addEventListener('click', () => answer(c.k, b));
      choices.append(b);
      return b;
    });

    function show() {
      answered = false;
      const it = order[i];
      count.textContent = 'Item ' + (i + 1) + ' of ' + order.length + ' · score ' + score;
      card.textContent = it.t;
      catBtns.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      fb.hidden = true;
      nextBtn.hidden = true;
      meter.firstChild.style.width = Math.max(0, Math.min(100, (i / order.length) * 100)) + '%';
    }

    function answer(k, btn) {
      if (answered) return;
      answered = true;
      const it = order[i];
      const ok = k === it.a;
      if (ok) score++;
      catBtns.forEach((b) => { b.disabled = true; });
      btn.setAttribute('aria-pressed', 'true');
      const right = cats.find((c) => c.k === it.a);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct: ' : '✕ Answer: ' + (right ? right.label : '') + '. ') + it.why;
      count.textContent = 'Item ' + (i + 1) + ' of ' + order.length + ' · score ' + score;
      nextBtn.hidden = false;
      nextBtn.textContent = i + 1 < order.length ? 'Next' : 'See result';
      meter.firstChild.style.width = Math.max(0, Math.min(100, ((i + 1) / order.length) * 100)) + '%';
    }

    nextBtn.addEventListener('click', () => {
      if (i + 1 < order.length) { i++; show(); return; }
      card.textContent = 'You sorted ' + score + ' of ' + order.length + ' correctly.';
      count.textContent = 'Finished';
      choices.hidden = true; fb.hidden = true;
      nextBtn.textContent = 'Try again';
      nextBtn.onclick = () => {
        order = shuffle(items); i = 0; score = 0; choices.hidden = false;
        nextBtn.onclick = null;
        nextBtn.hidden = true;
        show();
      };
    });
    show();
  }

  sorter('w-sort-cause', [
    { k: 'P', label: 'Primary' },
    { k: 'S', label: 'Secondary' },
    { k: 'C', label: 'CIED related' }
  ], [
    { t: 'Rheumatic fever', a: 'P', why: 'Rheumatic fever may produce primary TR, often associated with TS (Table 277-1).' },
    { t: 'Infective endocarditis', a: 'P', why: 'Endocarditis is listed among the primary (leaflet or chordal) causes.' },
    { t: 'Tricuspid valve prolapse (myxomatous)', a: 'P', why: 'Myxomatous (TVP) is a primary cause.' },
    { t: 'Carcinoid heart disease', a: 'P', why: 'Carcinoid is a primary cause.' },
    { t: 'Radiation', a: 'P', why: 'Radiation is a primary cause.' },
    { t: 'Ebstein’s malformation of the tricuspid valve', a: 'P', why: 'Congenital (Ebstein’s) is a primary cause; congenitally deformed valves can also occur with atrioventricular canal defects.' },
    { t: 'Trauma, including that due to RV endomyocardial biopsy', a: 'P', why: 'Trauma (including RV endomyocardial biopsy) is listed as a primary cause.' },
    { t: 'Endomyocardial fibrosis', a: 'P', why: 'The text lists endomyocardial fibrosis among causes of primary TR.' },
    { t: 'Long-standing pulmonary hypertension with RV dilation', a: 'S', why: 'RV and/or tricuspid annular dilation from long-standing pulmonary HTN is secondary (functional) TR.' },
    { t: 'Remodeling after an RV myocardial infarction', a: 'S', why: 'Post-RV MI remodeling is a secondary cause.' },
    { t: 'Dilated cardiomyopathy or left-sided heart disease', a: 'S', why: 'Cardiomyopathy and left-sided heart disease are secondary causes (annular dilation and leaflet tethering).' },
    { t: 'New-onset atrial fibrillation in an older patient', a: 'S', why: 'Atrial functional TR is secondary.' },
    { t: 'A pacemaker lead entrapping or perforating a leaflet', a: 'C', why: 'Leads across the valve can result in leaflet entrapment or perforation: CIED related.' },
    { t: 'Chordal entrapment by a defibrillator lead', a: 'C', why: 'Leaflet impingement, adherence, laceration, perforation, avulsion and chordal entrapment are the CIED-related mechanisms.' },
    { t: 'Pacing from the RV apex causing dyssynchronous contraction', a: 'C', why: 'Pacing from the RV apex can result in dyssynchronous ventricular contraction and functional TR: the CIED category.' }
  ], 'Tap the category that Table 277-1 and the text give for each cause.');

  sorter('w-sort-signs', [
    { k: 'TS', label: 'TS' },
    { k: 'TR', label: 'TR' },
    { k: 'B', label: 'Both' }
  ], [
    { t: 'Giant a waves in the jugular pulse (sinus rhythm)', a: 'TS', why: 'The tight valve makes the RA contract against obstruction; the a wave may approach RV systolic pressure.' },
    { t: 'Prominent c-v waves with a rapid y descent', a: 'TR', why: 'Neck veins in severe TR show prominent c-v waves and rapid y descents (in the absence of TS).' },
    { t: 'Slow y descent', a: 'TS', why: 'Tricuspid obstruction impedes RA emptying during diastole.' },
    { t: 'Blowing holosystolic murmur at the lower left sternal margin, louder on inspiration (Carvallo’s sign)', a: 'TR', why: 'This is the characteristic TR murmur.' },
    { t: 'Diastolic murmur, most prominent in presystole, heard at the left lower sternal border and xiphoid', a: 'TS', why: 'It resembles the MS murmur and is easily missed.' },
    { t: 'Hepatomegaly with systolic pulsations', a: 'TR', why: 'Systolic pulsation of the liver is a TR finding.' },
    { t: 'Prominent presystolic pulsations of the enlarged liver', a: 'TS', why: 'Seen in sinus rhythm in TS.' },
    { t: 'Opening snap about 0.06 s after pulmonic valve closure (rare)', a: 'TS', why: 'A tricuspid opening snap may rarely be heard in TS.' },
    { t: 'Hepatic vein systolic flow reversal on echocardiography', a: 'TR', why: 'Severe TR is accompanied by hepatic vein systolic flow reversal.' },
    { t: 'Thickened valve that domes in diastole on TTE', a: 'TS', why: 'This is the TTE appearance of TS.' },
    { t: 'Murmur augmented by inspiration and reduced by the Valsalva strain phase', a: 'B', why: 'Both the TS murmur and the TR murmur vary with respiration because tricuspid flow changes.' },
    { t: 'Fatigue from low cardiac output and discomfort from hepatomegaly and ascites', a: 'B', why: 'Common in advanced TS and/or TR.' },
    { t: 'Valve area ≤1 cm² or pressure half-time ≥190 ms', a: 'TS', why: 'These define severe TS.' },
    { t: 'RA pressure pulse without an x descent but with a prominent c-v wave', a: 'TR', why: 'Seen in severe TR on hemodynamic recording.' },
    { t: 'Right-sided failure and suspected MS, but no ECG evidence of RV hypertrophy', a: 'TS', why: 'This should suggest associated tricuspid valve disease.' },
    { t: 'Relatively little dyspnea for the degree of hepatomegaly, ascites and edema', a: 'TS', why: 'Characteristic of severe TS.' },
    { t: 'Distended jugular veins with hepatomegaly, ascites and edema', a: 'B', why: 'Systemic venous congestion occurs in both lesions.' }
  ], 'Tap the lesion each finding belongs to: TS, TR, or both.');

  /* -------------------------------------------- TS severity and thresholds */
  (function () {
    const root = document.querySelector('#w-ts-calc .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="tc-grad">Mean diastolic gradient</label><output for="tc-grad" id="tc-grad-o">3 mmHg</output><input id="tc-grad" type="range" min="0" max="12" step="0.5" value="3"></div>' +
      '<div class="w-row"><label for="tc-area">Tricuspid orifice area</label><output for="tc-area" id="tc-area-o">2.0 cm²</output><input id="tc-area" type="range" min="0.5" max="4" step="0.1" value="2"></div>' +
      '<div class="w-row"><label for="tc-pht">Pressure half-time</label><output for="tc-pht" id="tc-pht-o">150 ms</output><input id="tc-pht" type="range" min="60" max="300" step="10" value="150"></div>' +
      '<p class="w-note">Drag the sliders to the values from the echo or catheter study. The cut-offs are the book’s.</p>' +
      '</div><div class="w-out" aria-live="polite"><div class="w-big" id="tc-sev">–</div><ul class="tc-list" id="tc-list"></ul></div></div>';
    const g = root.querySelector('#tc-grad'), a = root.querySelector('#tc-area'), p = root.querySelector('#tc-pht');
    const go = root.querySelector('#tc-grad-o'), ao = root.querySelector('#tc-area-o'), po = root.querySelector('#tc-pht-o');
    const sev = root.querySelector('#tc-sev'), list = root.querySelector('#tc-list');
    if (!g || !a || !p || !sev || !list) return;
    const num = (el, lo, hi, d) => { const v = Number(el.value); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    function row(ok, label, text) { return '<li><b>' + (ok ? '✓' : '✕') + '</b>' + label + ' ' + text + '</li>'; }
    function update() {
      const grad = num(g, 0, 12, 3), area = num(a, 0.5, 4, 2), pht = num(p, 60, 300, 150);
      go.textContent = grad.toFixed(1) + ' mmHg';
      ao.textContent = area.toFixed(1) + ' cm²';
      po.textContent = Math.round(pht) + ' ms';
      const severeArea = area <= 1, severePht = pht >= 190;
      sev.textContent = (severeArea || severePht) ? 'Severe TS' : 'Not severe by the book’s criteria';
      const gradOk = grad > 4;
      const areaOk = area < 1.5;
      const areaBorder = area >= 1.5 && area < 2;
      const surg = gradOk && (areaOk || areaBorder);
      list.innerHTML =
        row(severeArea, 'Valve area ≤1 cm²:', severeArea ? 'met.' : 'not met.') +
        row(severePht, 'Pressure half-time ≥190 ms:', severePht ? 'met.' : 'not met.') +
        row(gradOk, 'Mean gradient exceeding ~4 mmHg:', gradOk ? 'yes.' : 'no.') +
        row(areaOk || areaBorder, 'Orifice area <1.5–2 cm²:', areaOk ? 'yes (below 1.5 cm²).' : areaBorder ? 'within the 1.5–2 cm² range where the book places its cut-off.' : 'no.') +
        '<li><b>' + (surg ? '→' : '–') + '</b>' + (surg
          ? 'Gradient and area are in the range for surgical relief of moderate or severe TS, preferably at the time of mitral commissurotomy or MVR, after salt restriction, bed rest and diuretics.'
          : 'The book’s surgical thresholds (gradient exceeding ~4 mmHg and area <1.5–2 cm²) are not both met.') + '</li>';
    }
    [g, a, p].forEach((el) => el.addEventListener('input', update));
    update();
  })();

  /* ---------------------------------------- Figure 277-2 walkthrough (tree) */
  (function () {
    const root = document.querySelector('#w-tr-walk .w-body');
    if (!root) return;
    const NONE = 'Figure 277-2 shows no TV surgery box on this path. The text emphasises diuretics (an aldosterone antagonist may be particularly helpful) and therapies to reduce elevated PA pressures and/or pulmonary vascular resistance.';
    const T = {
      start: { q: 'Tricuspid regurgitation: which stage?', o: [
        { t: 'Severe TR (Stages C and D)', n: 'severe' },
        { t: 'Progressive TR (Stage B)', n: 'prog' }] },
      severe: { q: 'Severe TR: which clinical setting?', o: [
        { t: 'At time of left-sided valve surgery', leaf: 'TV surgery (1)' },
        { t: 'Right heart failure (Stage D)', n: 'rhf' },
        { t: 'Asymptomatic (Stage C)', n: 'asym' }] },
      rhf: { q: 'Right heart failure, Stage D: which type?', o: [
        { t: 'Primary TR', leaf: 'TV surgery (2a)' },
        { t: 'Secondary TR', n: 'sec1' },
        { t: 'Prior left-sided valve surgery', n: 'prior' }] },
      sec1: { q: 'Secondary TR: poorly responsive to GDMT?', o: [
        { t: 'Yes', n: 'sec2' }, { t: 'No, responding', leaf: null }] },
      sec2: { q: 'Annular dilation without ↑PAP or left-sided disease?', o: [
        { t: 'Yes', leaf: 'TV surgery (2a)' }, { t: 'No', leaf: null }] },
      prior: { q: 'Prior left-sided valve surgery: absence of severe PH or RV systolic dysfunction?', o: [
        { t: 'Yes, absent', leaf: 'TV surgery (2b)' }, { t: 'No, present', leaf: null }] },
      asym: { q: 'Asymptomatic Stage C: primary TR with progressive RV dilation or systolic dysfunction?', o: [
        { t: 'Yes', leaf: 'TV surgery (2b)' }, { t: 'No', leaf: null }] },
      prog: { q: 'Progressive TR (Stage B): at time of left-sided valve surgery?', o: [
        { t: 'Yes', n: 'prog2' }, { t: 'No', leaf: null }] },
      prog2: { q: 'Annular dilation >4.0 cm or prior right HF?', o: [
        { t: 'Yes', leaf: 'TV surgery (2a)' }, { t: 'No', leaf: null }] }
    };
    const path = h('p', { class: 'tw-path' });
    const q = h('div', { class: 'tw-q', 'aria-live': 'polite' });
    const opts = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose the branch' });
    const res = h('div', { class: 'w-feedback ok', 'aria-live': 'polite', hidden: true });
    const back = h('button', { type: 'button', class: 'btn' }, 'Back');
    const reset = h('button', { type: 'button', class: 'btn' }, 'Start again');
    const bar = h('div', { class: 'w-choices' }, back, reset);
    root.append(h('p', { class: 'w-note' }, 'Follow the branches of Figure 277-2. Annular dilation is >40 mm on TTE (>21 mm/m²) or >70 mm on direct intraoperative measurement.'), path, q, opts, res, bar);
    let hist = [];   // [{node, label}]
    let cur = 'start';

    function render() {
      opts.textContent = '';
      res.hidden = true;
      path.textContent = hist.length ? 'Path: ' + hist.map((x) => x.label).join(' › ') : 'Path: start';
      back.disabled = !hist.length;
      const n = T[cur];
      if (!n) return;
      q.textContent = n.q;
      n.o.forEach((o) => {
        const b = h('button', { type: 'button' }, o.t);
        b.addEventListener('click', () => {
          hist.push({ node: cur, label: o.t });
          if (o.n) { cur = o.n; render(); return; }
          finish(o);
        });
        opts.append(b);
      });
    }
    function finish(o) {
      path.textContent = 'Path: ' + hist.map((x) => x.label).join(' › ');
      q.textContent = 'Result';
      opts.textContent = '';
      res.hidden = false;
      res.textContent = '';
      if (o.leaf) {
        res.className = 'w-feedback ok';
        res.append(h('div', { class: 'tw-leaf' }, o.leaf), 'Class in brackets as printed in the figure: (1), (2a) or (2b).');
      } else {
        res.className = 'w-feedback no';
        res.append(NONE);
      }
    }
    back.addEventListener('click', () => {
      const last = hist.pop();
      if (last) { cur = last.node; render(); }
    });
    reset.addEventListener('click', () => { hist = []; cur = 'start'; render(); });
    render();
  })();
});
