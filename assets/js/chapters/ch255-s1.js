/* Widgets for ch255-s1: sorter, P-wave locator, treatment walkthrough. */
Site.ready(() => {
  'use strict';

  const esc = (v) => Site.esc(String(v));

  /* ------------------------------------------------------------- sorter */
  function initSort() {
    const root = document.querySelector('#w-sort .w-body');
    if (!root) return;
    const items = [
      { t: 'AV block develops, yet the tachycardia carries on and the atrial rate is unchanged.', a: 'at', why: 'AT is not dependent on AV nodal conduction, so AV block does not terminate it and the atrial rate is not affected.' },
      { t: 'The tachycardia stops when AV block appears.', a: 'node', why: 'AV nodal–dependent SVTs such as AV nodal reentry and AV reentry using an accessory pathway need the AV node; AT will not terminate with AV block.' },
      { t: 'The atrial rate increases over the first beats after initiation (warm-up phase).', a: 'at', why: 'A warm-up phase favors AT, a common observation with enhanced automaticity.' },
      { t: 'The rate slows just before the tachycardia ends (cool-down phase).', a: 'at', why: 'A cool-down phase also favors AT rather than AV nodal–dependent SVT.' },
      { t: 'The tachycardia continues with 2:1 or 3:1 AV block.', a: 'at', why: 'AT can present with AV block in a Wenckebach or fixed (e.g., 2:1 or 3:1) pattern; it does not rely on the AV node.' },
      { t: 'The circuit uses the AV node and perinodal atrial tissue (AVNRT).', a: 'node', why: 'AV nodal reentry is AV nodal–dependent. AT is confined completely to atrial tissue.' },
      { t: 'The circuit runs through atrium, accessory pathway, ventricle, AV node and His-Purkinje tissue (AVRT).', a: 'node', why: 'AV reentry using an accessory pathway includes the AV node in the circuit, so it is AV nodal–dependent.' }
    ];
    let done = 0, right = 0;
    root.innerHTML =
      '<p class="w-note">For each finding, choose the diagnosis it favors.</p>' +
      '<div id="sort-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="sort-meter" style="width:0%"></i></div>' +
      '<p class="w-note" id="sort-score" aria-live="polite"></p>' +
      '<button class="btn" type="button" id="sort-reset">Start again</button>';
    const list = root.querySelector('#sort-list');
    const meter = root.querySelector('#sort-meter');
    const score = root.querySelector('#sort-score');
    const reset = root.querySelector('#sort-reset');
    if (!list || !meter || !score || !reset) return;

    function paint() {
      meter.style.width = Math.max(0, (done / items.length) * 100) + '%';
      score.textContent = done === items.length
        ? 'Finished: ' + right + ' of ' + items.length + ' correct.'
        : done + ' of ' + items.length + ' answered.';
    }
    function build() {
      done = 0; right = 0;
      list.innerHTML = items.map((it, i) =>
        '<div class="w-item" style="border-top:1px solid var(--line);padding:10px 0">' +
          '<p style="margin:0 0 8px">' + esc(it.t) + '</p>' +
          '<div class="w-choices" role="group" aria-label="Finding ' + (i + 1) + '">' +
            '<button type="button" data-i="' + i + '" data-v="at" aria-pressed="false">Focal AT</button>' +
            '<button type="button" data-i="' + i + '" data-v="node" aria-pressed="false">AV nodal–dependent SVT</button>' +
          '</div>' +
          '<div class="w-feedback" id="sort-fb-' + i + '" aria-live="polite" hidden></div>' +
        '</div>').join('');
      paint();
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const i = Number(b.dataset.i);
      const it = items[i];
      const fb = root.querySelector('#sort-fb-' + i);
      if (!it || !fb || fb.dataset.done) return;
      fb.dataset.done = '1';
      const ok = b.dataset.v === it.a;
      done += 1; if (ok) right += 1;
      Array.from(b.parentNode.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. It favors ' + (it.a === 'at' ? 'focal AT' : 'AV nodal–dependent SVT') + '. ') + it.why;
      paint();
    });
    reset.addEventListener('click', build);
    build();
  }

  /* ---------------------------------------------------------- locator */
  function initLocate() {
    const root = document.querySelector('#w-locate .w-body');
    if (!root) return;
    const sites = {
      la: 'Left atrium',
      sup: 'Superior site (SVC or superior pulmonary vein)',
      inf: 'Inferior site (e.g., ostium of the coronary sinus)',
      sep: 'Atrial septum',
      ct: 'Superior crista terminalis, near the sinus node'
    };
    const base = [
      { p: 'A monophasic, positive P wave in V1 and negative P waves in I and aVL.', a: 'la', why: 'This indicates an activation wavefront away from the left atrial free wall.' },
      { p: 'Positive P waves in the inferior limb leads II, III and aVF.', a: 'sup', why: 'AT from superior atrial locations, such as the superior vena cava or superior pulmonary veins, is positive in II, III and aVF.' },
      { p: 'Negative P waves in II, III and aVF.', a: 'inf', why: 'AT from a more inferior location, such as the ostium of the coronary sinus, inscribes negative P waves in these leads.' },
      { p: 'A P wave that is frequently narrower than the sinus P wave.', a: 'sep', why: 'AT from the atrial septum will frequently have a narrower P-wave duration than sinus rhythm.' },
      { p: 'A P wave that resembles sinus tachycardia, but with abrupt onset and offset.', a: 'ct', why: 'When the focus is in the superior aspect of the crista terminalis, close to the sinus node, the P wave resembles that of sinus tachycardia; abrupt onset and offset then favor AT.' }
    ];
    let order = [], pos = 0, right = 0, locked = false;
    root.innerHTML =
      '<div class="w-out" aria-live="polite">' +
        '<p class="w-note" id="loc-count" style="margin:0"></p>' +
        '<p style="font-weight:650;margin:4px 0 10px" id="loc-pattern"></p>' +
      '</div>' +
      '<div class="w-choices" role="group" aria-label="Choose the likely site of the focus" id="loc-choices">' +
        Object.keys(sites).map((k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + esc(sites[k]) + '</button>').join('') +
      '</div>' +
      '<div class="w-feedback" id="loc-fb" aria-live="polite" hidden></div>' +
      '<p style="margin-top:10px"><button class="btn primary" type="button" id="loc-next" hidden>Next pattern</button></p>';
    const count = root.querySelector('#loc-count');
    const pat = root.querySelector('#loc-pattern');
    const choices = root.querySelector('#loc-choices');
    const fb = root.querySelector('#loc-fb');
    const next = root.querySelector('#loc-next');
    if (!count || !pat || !choices || !fb || !next) return;
    const btns = Array.from(choices.querySelectorAll('button'));
    /* .btn and .w-choices set their own display, so the hidden attribute alone does not hide them */
    const setHidden = (el, v) => { el.hidden = v; el.style.display = v ? 'none' : ''; };

    function shuffle() {
      order = base.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = order[i]; order[i] = order[j]; order[j] = t;
      }
    }
    function show() {
      locked = false;
      fb.hidden = true; setHidden(next, true);
      btns.forEach((b) => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
      setHidden(choices, false);
      count.textContent = 'Pattern ' + (pos + 1) + ' of ' + base.length;
      pat.textContent = base[order[pos]].p;
    }
    function finish() {
      setHidden(choices, true);
      count.textContent = 'Finished';
      pat.textContent = 'You placed ' + right + ' of ' + base.length + ' foci correctly.';
      fb.hidden = true;
      setHidden(next, false);
      next.textContent = 'Start again';
      pos = base.length;
    }
    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || locked) return;
      locked = true;
      const it = base[order[pos]];
      const ok = b.dataset.k === it.a;
      if (ok) right += 1;
      btns.forEach((x) => { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.disabled = true; });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct: ' : '✕ The best answer is ' + sites[it.a] + '. ') + it.why;
      setHidden(next, false);
      next.textContent = pos + 1 >= base.length ? 'See result' : 'Next pattern';
    });
    next.addEventListener('click', () => {
      if (pos >= base.length) { shuffle(); pos = 0; right = 0; show(); return; }
      pos += 1;
      if (pos >= base.length) finish(); else show();
    });
    shuffle(); show();
  }

  /* -------------------------------------------------------- walkthrough */
  function initAlgo() {
    const root = document.querySelector('#w-algo .w-body');
    if (!root) return;
    const N = {
      start: { h: 'Focal atrial tachycardia', q: 'Is there hemodynamic instability?', opts: [['Yes, unstable', 'cardio'], ['No, stable', 'adeno']] },
      cardio: { h: 'Cardioversion', q: 'What happens next?', opts: [['The AT is recurrent or incessant', 'ablation']], n: 'Cardioversion can be effective in some ATs but fails in others because of immediate recurrence, suggesting automaticity as the mechanism.' },
      adeno: { h: 'Adenosine', q: 'What is the result?', opts: [['Ineffective', 'ccb'], ['The tachycardia terminates', 'adenoOK']], n: 'AV nodal–blocking agents such as adenosine create AV block that exposes the P wave. Reentrant AT may only get transient AV block without termination.' },
      adenoOK: { h: 'Adenosine terminated it', end: true, n: 'Some ATs terminate with a sufficient dose of adenosine, consistent with triggered activity as the mechanism.' },
      ccb: { h: 'Non-DHP calcium channel blocker and/or beta blocker', q: 'What is the result?', opts: [['Ineffective', 'aad']], n: 'Beta blockers and calcium channel blockers may slow the ventricular rate by increasing AV block, which can improve tolerance of the arrhythmia, but large doses are sometimes required.' },
      aad: { h: 'Antiarrhythmic therapy (see Table 250-2)', q: 'What is the result?', opts: [['Ineffective', 'cardio'], ['Recurrent or incessant', 'ablation']], n: 'Flecainide, propafenone, disopyramide, sotalol and amiodarone can be effective, but potential toxicities and adverse effects often warrant avoidance of long-term use.' },
      ablation: { h: 'Catheter ablation', end: true, n: 'Catheter ablation targeting the AT focus is effective in >80% of patients and is recommended for recurrent symptomatic AT when drugs fail or are not desired, or for incessant AT causing tachycardia-induced cardiomyopathy.' }
    };
    let path = ['start'];
    root.innerHTML =
      '<p class="w-note">Walk the algorithm of Figure 255-3. Each choice moves you to the next box.</p>' +
      '<ol id="alg-path" style="margin:8px 0 12px;padding-left:1.3em"></ol>' +
      '<div class="w-out" aria-live="polite"><p style="font-weight:650;margin:0" id="alg-q"></p></div>' +
      '<div class="w-choices" id="alg-opts" role="group" aria-label="Choose what happens"></div>' +
      '<div class="w-feedback ok" id="alg-note" aria-live="polite" hidden></div>' +
      '<p style="margin-top:10px"><button class="btn" type="button" id="alg-back">Back one step</button> <button class="btn" type="button" id="alg-reset">Start again</button></p>';
    const list = root.querySelector('#alg-path');
    const q = root.querySelector('#alg-q');
    const opts = root.querySelector('#alg-opts');
    const note = root.querySelector('#alg-note');
    const back = root.querySelector('#alg-back');
    const reset = root.querySelector('#alg-reset');
    if (!list || !q || !opts || !note || !back || !reset) return;

    function render() {
      const cur = N[path[path.length - 1]];
      if (!cur) return;
      list.innerHTML = path.map((k) => '<li>' + esc(N[k].h) + '</li>').join('');
      back.disabled = path.length < 2;
      if (cur.end) {
        q.textContent = 'End of this pathway: ' + cur.h + '.';
        opts.innerHTML = '';
      } else {
        q.textContent = cur.h + ': ' + cur.q;
        opts.innerHTML = cur.opts.map((o) => '<button type="button" data-to="' + o[1] + '">' + esc(o[0]) + '</button>').join('');
      }
      if (cur.n) { note.hidden = false; note.textContent = cur.n; } else { note.hidden = true; }
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-to]');
      if (!b || !N[b.dataset.to]) return;
      path.push(b.dataset.to);
      if (path.length > 12) path = path.slice(0, 12);
      render();
    });
    back.addEventListener('click', () => { if (path.length > 1) { path.pop(); render(); } });
    reset.addEventListener('click', () => { path = ['start']; render(); });
    render();
  }

  initSort();
  initLocate();
  initAlgo();
});
