/* Widgets for ch246-s2: cardiac auscultation.
   Every widget is guarded and touches only its own mount. All text is static page content. */
(function () {
  'use strict';

  const num = (v, lo, hi, d) => {
    let n = Number(v);
    if (!isFinite(n)) n = d;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------------ S2 splitting explorer */
  function initS2() {
    const root = document.querySelector('#w-s2 .w-body');
    if (!root) return;
    const pats = [
      { k: 'normal', label: 'Normal', rev: false, gap: (r) => 14 + 66 * r,
        say: 'With normal or physiologic splitting, the A2–P2 interval increases with inspiration and narrows during expiration.' },
      { k: 'wide', label: 'RBBB or severe MR', rev: false, gap: (r) => 50 + 50 * r,
        say: 'Physiologic but wide splitting: the interval widens with right bundle branch block (further delay of pulmonic closure) and in severe MR (premature aortic closure).' },
      { k: 'narrow', label: 'Pulmonary hypertension', rev: false, gap: () => 8,
        say: 'An unusually narrowly split, or even a single, S2 is a feature of pulmonary arterial hypertension (Fig. 246-4E: close, fixed splitting).' },
      { k: 'fixed', label: 'Secundum ASD', rev: false, gap: () => 66,
        say: 'Fixed splitting: the A2–P2 interval is wide and does not change during the respiratory cycle in a secundum atrial septal defect.' },
      { k: 'reversed', label: 'LBBB, severe AS, HOCM', rev: true, gap: (r) => 64 - 50 * r,
        say: 'Reversed (paradoxical) splitting: aortic closure is pathologically delayed (LBBB, right ventricular pacing, severe AS, HOCM, acute myocardial ischemia). P2 comes first, the components are audible at end expiration, and the interval narrows with inspiration.' }
    ];
    root.innerHTML =
      '<p class="w-note">Choose a pattern, then drag the breathing slider from expiration to inspiration and watch A2 and P2. The sketch is schematic; the book gives no millisecond values.</p>' +
      '<div class="w-choices" id="s2-pat" role="group" aria-label="Pattern of S2">' +
      pats.map((p, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + p.label + '</button>').join('') +
      '</div>' +
      '<div class="w-row"><label for="s2-resp">Breathing</label>' +
      '<output id="s2-resp-out" for="s2-resp">Expiration</output>' +
      '<input id="s2-resp" type="range" min="0" max="100" step="1" value="0"></div>' +
      '<svg class="w-svg s2-svg" id="s2-svg" viewBox="0 0 600 170" role="img" aria-label="Schematic phonocardiogram showing S1 then the two components of S2">' +
      '<line class="s2-base" x1="10" y1="130" x2="590" y2="130"></line>' +
      '<line class="s2-bar s2-bar-s1" x1="70" y1="60" x2="70" y2="130"></line>' +
      '<text class="s2-lab" x="70" y="36" font-size="28" text-anchor="middle">S1</text>' +
      '<line class="s2-bar" id="s2-b1" x1="330" y1="40" x2="330" y2="130"></line>' +
      '<line class="s2-bar" id="s2-b2" x1="390" y1="40" x2="390" y2="130"></line>' +
      '<text class="s2-lab" id="s2-t1" x="324" y="30" font-size="28" text-anchor="end">A2</text>' +
      '<text class="s2-lab" id="s2-t2" x="396" y="30" font-size="28" text-anchor="start">P2</text>' +
      '<text class="s2-lab" x="330" y="162" font-size="26" text-anchor="start">S2</text>' +
      '</svg>' +
      '<div class="w-out" aria-live="polite"><b id="s2-name">Normal</b>' +
      '<p id="s2-say" style="margin:6px 0 4px"></p>' +
      '<p class="w-note" id="s2-eff" style="margin:0"></p></div>';

    const btns = Array.from(root.querySelectorAll('#s2-pat button'));
    const inp = root.querySelector('#s2-resp');
    const out = root.querySelector('#s2-resp-out');
    const b1 = root.querySelector('#s2-b1');
    const b2 = root.querySelector('#s2-b2');
    const t1 = root.querySelector('#s2-t1');
    const t2 = root.querySelector('#s2-t2');
    const nm = root.querySelector('#s2-name');
    const say = root.querySelector('#s2-say');
    const eff = root.querySelector('#s2-eff');
    if (!btns.length || !inp || !out || !b1 || !b2 || !t1 || !t2 || !nm || !say || !eff) return;
    let cur = 0;

    function update() {
      const p = pats[cur] || pats[0];
      const r = num(inp.value, 0, 100, 0) / 100;
      const x1 = 300;
      const x2 = x1 + Math.max(0, p.gap(r));
      b1.setAttribute('x1', String(x1)); b1.setAttribute('x2', String(x1));
      b2.setAttribute('x1', x2.toFixed(1)); b2.setAttribute('x2', x2.toFixed(1));
      t1.setAttribute('x', String(x1 - 6));
      t2.setAttribute('x', (x2 + 6).toFixed(1));
      t1.textContent = p.rev ? 'P2' : 'A2';
      t2.textContent = p.rev ? 'A2' : 'P2';
      out.textContent = r < 0.5 ? 'Expiration' : 'Inspiration';
      nm.textContent = p.label;
      say.textContent = p.say;
      const g0 = p.gap(0);
      const g1 = p.gap(1);
      let txt;
      if (Math.abs(g1 - g0) < 1) txt = 'With breathing, the interval does not change.';
      else if (g1 > g0) txt = 'With inspiration the A2–P2 interval widens; it narrows in expiration.';
      else txt = 'With inspiration the A2–P2 interval narrows; it is widest at end expiration.';
      eff.textContent = txt;
    }
    btns.forEach((b) => b.addEventListener('click', () => {
      cur = num(b.dataset.i, 0, pats.length - 1, 0);
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    }));
    inp.addEventListener('input', update);
    update();
  }

  /* ---------------------------------------------------------------- maneuver lab */
  const DIR = { up: 'Increases', down: 'Decreases', same: 'No change', mix: 'Varies' };
  const MAN = [
    { k: 'insp', label: 'Inspiration', why: 'Except for the pulmonic ejection sound, right-sided events increase in intensity with inspiration (100% sensitivity, 88% specificity for the respiration rule).',
      rows: [
        ['Right-sided murmurs and sounds (for example TR, right-sided S3)', 'up', 'Generally increase with inspiration.'],
        ['Pulmonic ejection sound (PES)', 'down', 'The one right-sided acoustic event that decreases.'],
        ['Left-sided murmurs and sounds', 'down', 'Usually louder during expiration.'],
        ['Physiologic A2–P2 interval', 'up', 'Increases with inspiration.']
      ] },
    { k: 'exp', label: 'Expiration', why: 'Right-sided events decrease with expiration; left-sided events behave oppositely.',
      rows: [
        ['Left-sided murmurs and sounds', 'up', 'Usually louder during expiration.'],
        ['Right-sided murmurs and sounds (except PES)', 'down', 'Decrease with expiration.'],
        ['Pulmonic ejection sound (PES)', 'up', 'The exception to the right-sided rule: it is the one right-sided event that decreases with inspiration.', 'noquiz'],
        ['Physiologic A2–P2 interval', 'down', 'Narrows during expiration.']
      ] },
    { k: 'val', label: 'Valsalva strain', why: 'Most left-sided murmurs decrease in intensity and duration during the strain phase. MVP and HOCM are the two notable exceptions.',
      rows: [
        ['Most left-sided murmurs', 'down', 'Decrease in length and intensity.'],
        ['Systolic murmur of HOCM', 'up', 'Usually becomes much louder.'],
        ['Systolic murmur of MVP', 'up', 'Becomes longer and often louder.'],
        ['Right-sided murmurs after release', 'mix', 'Return to control intensity earlier than left-sided murmurs.']
      ] },
    { k: 'stand', label: 'Rapid standing', why: 'Rapid standing causes a sudden decrease in preload.', mvp: 'stand',
      rows: [
        ['Most murmurs', 'down', 'Diminish.'],
        ['Murmur of HOCM', 'up', 'Becomes louder and longer (95% sensitivity, 84% specificity).'],
        ['Murmur of MVP', 'up', 'Lengthens and often is intensified; click and murmur move closer to S1.']
      ] },
    { k: 'squat', label: 'Squatting', why: 'Squatting is associated with an abrupt increase in LV preload and afterload.', mvp: 'squat',
      rows: [
        ['Most murmurs', 'up', 'Become louder.'],
        ['Murmur of HOCM', 'down', 'Softer and shorter, and may disappear (95% sensitivity, 85% specificity).'],
        ['Murmur of MVP', 'down', 'Usually softens and may disappear; click and murmur move away from S1.']
      ] },
    { k: 'leg', label: 'Passive leg raising', why: 'Passive leg raising usually produces the same results as squatting.',
      rows: [
        ['Most murmurs', 'up', 'Become louder.'],
        ['Murmur of HOCM', 'down', 'Becomes softer.'],
        ['Murmur of MVP', 'down', 'Usually softens and may disappear.']
      ] },
    { k: 'grip', label: 'Hand grip or vasopressors', why: 'Hand grip and vasopressors increase LV afterload.',
      rows: [
        ['Murmur of MR', 'up', 'Increases with maneuvers that increase LV afterload.'],
        ['Murmur of VSD', 'up', 'Increases with hand grip.'],
        ['Murmur of AR', 'up', 'Increases with hand grip.'],
        ['Flow murmurs across normal or obstructed valves (for example PS, MS)', 'up', 'Louder with submaximal isometric (hand grip) exercise.'],
        ['Murmur of HOCM', 'down', 'Often decreases with nearly maximum hand grip exercise.']
      ] },
    { k: 'vaso', label: 'Vasodilators', why: 'The intensity of the MR, VSD and AR murmurs decreases after exposure to vasodilating agents.',
      rows: [
        ['Murmur of MR', 'down', 'Decreases.'],
        ['Murmur of VSD', 'down', 'Decreases.'],
        ['Murmur of AR', 'down', 'Decreases.'],
        ['Austin Flint murmur', 'down', 'Typically decreases in intensity.'],
        ['Murmur of MS', 'up', 'May increase because of the associated increase in cardiac output.', 'noquiz']
      ] },
    { k: 'pvb', label: 'Beat after a premature beat', why: 'Also the cycle after a long cycle length in atrial fibrillation. Enhanced LV filling and postextrasystolic potentiation accelerate forward flow.',
      rows: [
        ['Murmur of valvular AS (normal or stenotic semilunar valve)', 'up', 'Increases; suggests AS rather than MR, even when well transmitted to the apex (Gallavardin effect).'],
        ['Systolic murmur of HOCM', 'up', 'Also increases in the beat after a premature beat.'],
        ['Murmur of MR', 'same', 'Does not change: the LV to left atrial gradient is nearly constant.'],
        ['Systolic murmur of MVP', 'down', 'Shorter (AV valve regurgitation murmurs do not change or become shorter).', 'noquiz']
      ] },
    { k: 'ex', label: 'Exercise', why: 'Bedside exercise can increase cardiac output and so the intensity of systolic and diastolic murmurs.',
      rows: [
        ['Flow murmurs across normal or obstructed valves (for example PS, MS)', 'up', 'Louder with isotonic and submaximal isometric exercise.'],
        ['Murmurs of MR, VSD and AR', 'up', 'Also increase with hand grip exercise.'],
        ['Murmur of HOCM', 'down', 'Often decreases with nearly maximum hand grip exercise.'],
        ['Left-sided S4 and S3', 'up', 'Often accentuated, particularly when due to ischemic heart disease.']
      ] }
  ];

  function initManeuver() {
    const root = document.querySelector('#w-maneuver .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">Pick a maneuver to see what the book says happens to each murmur or sound, then press Test me to predict.</p>' +
      '<div class="w-choices" id="mv-pick" role="group" aria-label="Maneuver">' +
      MAN.map((m, i) => '<button type="button" data-i="' + i + '" aria-pressed="false">' + m.label + '</button>').join('') +
      '</div>' +
      '<div id="mv-out" aria-live="polite"></div>' +
      '<svg class="w-svg mv-svg" id="mv-svg" viewBox="0 0 600 130" role="img" aria-label="Schematic of S1, the click and murmur of mitral valve prolapse and S2" hidden>' +
      '<line class="mv-base" x1="10" y1="100" x2="590" y2="100"></line>' +
      '<line class="mv-s" x1="60" y1="50" x2="60" y2="100"></line>' +
      '<line class="mv-s" x1="540" y1="50" x2="540" y2="100"></line>' +
      '<line class="mv-click" id="mv-c" x1="200" y1="30" x2="200" y2="100"></line>' +
      '<line class="mv-m" id="mv-m" x1="225" y1="80" x2="525" y2="80"></line>' +
      '<text class="mv-lab" x="60" y="24" font-size="26" text-anchor="middle">S1</text>' +
      '<text class="mv-lab" x="540" y="24" font-size="26" text-anchor="middle">S2</text>' +
      '<text class="mv-lab" id="mv-ct" x="200" y="20" font-size="26" text-anchor="middle">C</text>' +
      '<text class="mv-lab" id="mv-mt" x="380" y="70" font-size="26" text-anchor="middle">M</text>' +
      '</svg>' +
      '<div style="margin-top:10px"><button type="button" class="btn primary" id="mv-test">Test me</button></div>' +
      '<div id="mv-quiz" hidden></div>';
    const pick = root.querySelector('#mv-pick');
    const outEl = root.querySelector('#mv-out');
    const svg = root.querySelector('#mv-svg');
    const c = root.querySelector('#mv-c');
    const mm = root.querySelector('#mv-m');
    const ct = root.querySelector('#mv-ct');
    const mt = root.querySelector('#mv-mt');
    const testBtn = root.querySelector('#mv-test');
    const quiz = root.querySelector('#mv-quiz');
    if (!pick || !outEl || !svg || !c || !mm || !ct || !mt || !testBtn || !quiz) return;
    const btns = Array.from(pick.querySelectorAll('button'));

    function show(i) {
      const m = MAN[i];
      if (!m) return;
      btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      outEl.innerHTML =
        '<p><b>' + m.label + '.</b> ' + m.why + '</p>' +
        '<ul class="mv-list">' +
        m.rows.map((r) => '<li><span class="mv-dir">' + (r[1] === 'up' ? '▲ ' : r[1] === 'down' ? '▼ ' : r[1] === 'same' ? '■ ' : '◆ ') + DIR[r[1]] + '</span><b>' + r[0] + '.</b> ' + r[2] + '</li>').join('') +
        '</ul>';
      if (m.mvp) {
        const cx = m.mvp === 'stand' ? 140 : 330;
        c.setAttribute('x1', String(cx)); c.setAttribute('x2', String(cx));
        ct.setAttribute('x', String(cx));
        mm.setAttribute('x1', String(cx + 25));
        mt.setAttribute('x', String(Math.round((cx + 25 + 525) / 2)));
        svg.hidden = false;
        svg.setAttribute('aria-label', 'Schematic: with ' + (m.mvp === 'stand' ? 'standing the click (C) and murmur (M) move closer to S1' : 'squatting the click (C) and murmur (M) move away from S1'));
      } else {
        svg.hidden = true;
      }
    }
    btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
    show(3);

    /* quiz-me */
    const pool = [];
    MAN.forEach((m) => m.rows.forEach((r) => { if (r[1] !== 'mix' && r[3] !== 'noquiz') pool.push({ m: m, r: r }); }));
    let last = -1;
    function ask() {
      let k = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && k === last) k = (k + 1) % pool.length;
      last = k;
      const it = pool[k];
      quiz.hidden = false;
      quiz.innerHTML =
        '<p class="w-note" style="margin:10px 0 6px">Predict: during <b>' + it.m.label.toLowerCase() + '</b>, what happens to the intensity of: <b>' + it.r[0] + '</b>?</p>' +
        '<div class="w-choices" role="group" aria-label="Your prediction">' +
        ['up', 'down', 'same'].map((d) => '<button type="button" data-d="' + d + '">' + DIR[d] + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" id="mv-fb" aria-live="polite" hidden></div>' +
        '<button type="button" class="btn" id="mv-next" hidden>Next one</button>';
      const fb = quiz.querySelector('#mv-fb');
      const next = quiz.querySelector('#mv-next');
      Array.from(quiz.querySelectorAll('button[data-d]')).forEach((b) => b.addEventListener('click', () => {
        const ok = b.dataset.d === it.r[1];
        Array.from(quiz.querySelectorAll('button[data-d]')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + 'The book: ' + DIR[it.r[1]].toLowerCase() + '. ' + it.r[2];
        if (next) next.hidden = false;
      }));
      if (next) next.addEventListener('click', ask);
    }
    testBtn.addEventListener('click', ask);
  }

  /* ------------------------------------------------------ name that finding */
  const CASES = [
    { stem: 'A midsystolic crescendo-decrescendo murmur is loudest in the second right interspace and radiates into the carotids. Carotid upstrokes are parvus et tardus and A2 is soft.',
      opts: ['Hypertrophic obstructive cardiomyopathy', 'Aortic stenosis', 'Pulmonic stenosis', 'Mitral regurgitation'], ans: 1,
      why: 'AS is the most common cause of a midsystolic murmur in an adult and is loudest in the second right interspace with radiation into the carotids. HOCM is best heard between the lower left sternal border and the apex; PS is loudest in the second left interspace.' },
    { stem: 'A systolic murmur between the lower left sternal border and the apex becomes much louder during the Valsalva strain and softer with squatting.',
      opts: ['Aortic sclerosis', 'Chronic mitral regurgitation', 'Hypertrophic obstructive cardiomyopathy', 'Ventricular septal defect'], ans: 2,
      why: 'Maneuvers that decrease LV preload (or increase contractility) intensify the HOCM murmur; squatting and passive leg raising soften it.' },
    { stem: 'A late systolic murmur at the apex is introduced by a nonejection click. On standing the click moves closer to S1.',
      opts: ['Aortic regurgitation', 'Mitral valve prolapse', 'Tricuspid regurgitation', 'Pulmonic ejection sound'], ans: 1,
      why: 'A late systolic apical murmur indicates MVP; the click-murmur complex moves closer to S1 on standing and away with squatting.' },
    { stem: 'A holosystolic murmur is loudest at the lower left sternal border, grows with inspiration, and cv waves are visible in the jugular venous pulse. The liver is pulsatile.',
      opts: ['Ventricular septal defect', 'Chronic mitral regurgitation', 'Tricuspid regurgitation', 'Aortic stenosis'], ans: 2,
      why: 'The TR murmur is loudest at the lower left sternal border, increases with inspiration (Carvallo’s sign) and is accompanied by cv waves and, on occasion, pulsatile hepatomegaly.' },
    { stem: 'A holosystolic murmur is loudest at the mid-left sternal border and a thrill is usually present. There is no significant pulmonary hypertension.',
      opts: ['Ventricular septal defect', 'Tricuspid regurgitation', 'Mitral valve prolapse', 'Pulmonic stenosis'], ans: 0,
      why: 'A VSD without significant pulmonary hypertension gives a holosystolic murmur loudest at the mid-left sternal border, usually with a thrill.' },
    { stem: 'A low-pitched rumbling mid- to late diastolic murmur is best heard at the apex in the left lateral decubitus position and follows an opening snap. It is accentuated just before S1 in sinus rhythm.',
      opts: ['Mitral stenosis', 'Pulmonic regurgitation', 'Austin Flint murmur', 'Pericardial knock'], ans: 0,
      why: 'MS is the classic cause of a mid- to late-diastolic murmur introduced by an OS in the early rheumatic stage, with presystolic accentuation in sinus rhythm.' },
    { stem: 'A patient with chronic severe AR has a low-pitched mid- to late apical diastolic murmur that softens after a vasodilator.',
      opts: ['Mitral stenosis', 'Austin Flint murmur', 'Functional tricuspid stenosis', 'Pulmonic regurgitation'], ans: 1,
      why: 'The Austin Flint murmur typically decreases after vasodilators, whereas the MS murmur may be accompanied by an OS and may increase.' },
    { stem: 'A continuous murmur is heard in the second or third interspace slightly away from the sternal border in a young patient.',
      opts: ['Cervical venous hum', 'Mammary soufflé', 'Patent ductus arteriosus', 'Ventricular septal defect'], ans: 2,
      why: 'The classic continuous murmur is that of a PDA, usually heard in the second or third interspace at a slight distance from the sternal border.' },
    { stem: 'S2 is wide and the A2–P2 interval does not change during the respiratory cycle.',
      opts: ['Right bundle branch block', 'Left bundle branch block', 'Pulmonary arterial hypertension', 'Secundum atrial septal defect'], ans: 3,
      why: 'Fixed splitting of S2 occurs in patients with a secundum ASD. RBBB widens the physiologic interval; LBBB reverses it; pulmonary hypertension narrows it.' },
    { stem: 'A leathery, scratchy three-component sound is heard in several positions in a patient with chest pain; the rub fades as an effusion grows.',
      opts: ['Pericardial knock', 'Opening snap', 'Pericardial friction rub', 'Tumor plop'], ans: 2,
      why: 'A pericardial friction rub is nearly 100% specific for acute pericarditis and typically disappears as the volume of any pericardial effusion increases. The knock is a high-pitched diastolic sound of constrictive pericarditis.' }
  ];

  function initName() {
    const root = document.querySelector('#w-name .w-body');
    if (!root) return;
    let i = 0;
    let score = 0;
    function render() {
      if (i >= CASES.length) {
        root.innerHTML =
          '<p class="w-big" aria-live="polite">' + score + ' / ' + CASES.length + '</p>' +
          '<p>' + (score === CASES.length ? 'Every finding named. Try the maneuver lab again to predict how each one changes.' : 'Reread the sections for the findings you missed, then restart.') + '</p>' +
          '<button type="button" class="btn primary" data-act="again">Start again</button>';
        const again = root.querySelector('[data-act="again"]');
        if (again) again.addEventListener('click', () => { i = 0; score = 0; render(); });
        return;
      }
      const c = CASES[i];
      root.innerHTML =
        '<p class="w-note">Case ' + (i + 1) + ' of ' + CASES.length + '</p>' +
        '<p class="nm-stem">' + c.stem + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose the diagnosis" style="flex-direction:column;align-items:stretch">' +
        c.opts.map((o, k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + o + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" id="nm-fb" aria-live="polite" hidden></div>' +
        '<button type="button" class="btn primary" id="nm-next" hidden>' + (i + 1 === CASES.length ? 'See score' : 'Next case') + '</button>';
      const btns = Array.from(root.querySelectorAll('button[data-k]'));
      const fb = root.querySelector('#nm-fb');
      const next = root.querySelector('#nm-next');
      if (!fb || !next) return;
      let done = false;
      btns.forEach((b) => b.addEventListener('click', () => {
        if (done) return;
        done = true;
        const k = Number(b.dataset.k);
        const ok = k === c.ans;
        if (ok) score += 1;
        btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite: the answer is ' + c.opts[c.ans] + '. ') + c.why;
        next.hidden = false;
      }));
      next.addEventListener('click', () => { i += 1; render(); });
    }
    render();
  }

  Site.ready(() => {
    initS2();
    initManeuver();
    initName();
  });
})();
