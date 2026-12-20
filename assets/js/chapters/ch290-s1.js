/* Widgets for ch290-s1: DVT and pulmonary thromboembolism.
   Every part is guarded and touches only its own mount. */
(function () {
  'use strict';

  const clamp = (v, lo, hi, d) => {
    v = Number(v);
    if (!isFinite(v)) return d;
    return Math.max(lo, Math.min(hi, v));
  };
  const mount = (id) => document.querySelector('#' + id + ' .w-body');
  const setPressed = (group, btn) => {
    Array.from(group.querySelectorAll('button')).forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
  };

  /* ------------------------------------------------------ Wells score */
  const DVT_ITEMS = [
    ['Active cancer', 1],
    ['Paralysis, paresis, or recent cast', 1],
    ['Bedridden for >3 days; major surgery <12 weeks', 1],
    ['Tenderness along distribution of deep veins', 1],
    ['Entire leg swelling', 1],
    ['Unilateral calf swelling >3 cm', 1],
    ['Pitting edema', 1],
    ['Collateral superficial nonvaricose veins', 1],
    ['Alternative diagnosis at least as likely as DVT', -2]
  ];
  const PE_ITEMS = [
    ['Signs and symptoms of DVT', 3],
    ['Alternative diagnosis less likely than PE', 3],
    ['Heart rate >100/min', 1.5],
    ['Immobilization >3 days; surgery within 4 weeks', 1.5],
    ['Prior PE or DVT', 1.5],
    ['Hemoptysis', 1],
    ['Cancer', 1]
  ];

  function initWells() {
    const root = mount('w-wells');
    if (!root) return;
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Which score" id="wl-mode">' +
        '<button type="button" data-m="dvt" aria-pressed="true">DVT score</button>' +
        '<button type="button" data-m="pe" aria-pressed="false">PE score</button>' +
      '</div>' +
      '<div class="w-grid">' +
        '<div id="wl-list" role="group" aria-label="Clinical variables"></div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="wl-score">0</span> points' +
          '<div id="wl-tier" style="font-weight:650;margin-top:2px"></div>' +
          '<p class="w-note" id="wl-next" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<p class="w-note">The Wells criteria were validated in ambulatory patients but not in hospitalized patients. Tick every variable that applies.</p>';
    const list = root.querySelector('#wl-list');
    const modeBox = root.querySelector('#wl-mode');
    const scoreEl = root.querySelector('#wl-score');
    const tierEl = root.querySelector('#wl-tier');
    const nextEl = root.querySelector('#wl-next');
    if (!list || !modeBox || !scoreEl || !tierEl || !nextEl) return;
    let mode = 'dvt';
    const fmt = (n) => (Math.round(n * 10) / 10).toFixed(mode === 'pe' ? 1 : 0).replace('-', '−');

    function build() {
      const items = mode === 'dvt' ? DVT_ITEMS : PE_ITEMS;
      list.innerHTML = '';
      items.forEach((it, i) => {
        const lab = document.createElement('label');
        lab.className = 'w-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = String(it[1]);
        cb.id = 'wl-' + mode + '-' + i;
        const sp = document.createElement('span');
        sp.textContent = it[0] + ' (' + (it[1] < 0 ? '−' : '+') + Math.abs(it[1]) + ')';
        lab.appendChild(cb);
        lab.appendChild(sp);
        cb.addEventListener('change', update);
        list.appendChild(lab);
      });
      update();
    }
    function update() {
      let total = 0;
      Array.from(list.querySelectorAll('input')).forEach((cb) => { if (cb.checked) total += Number(cb.value) || 0; });
      scoreEl.textContent = fmt(total);
      if (mode === 'dvt') {
        if (total <= 0) {
          tierEl.textContent = 'Low clinical likelihood of DVT';
          nextEl.textContent = 'Next step: D-dimer alone. A normal D-dimer means no DVT and no imaging is needed; a high D-dimer means an imaging test is needed (Fig. 290-10).';
        } else if (total <= 2) {
          tierEl.textContent = 'Moderate clinical likelihood of DVT';
          nextEl.textContent = 'Not low: the DVT arm of Fig. 290-10 goes straight to an imaging test (venous ultrasound first).';
        } else {
          tierEl.textContent = 'High clinical likelihood of DVT';
          nextEl.textContent = 'Skip D-dimer: patients with a high clinical likelihood of VTE go to imaging as the next step (venous ultrasound first).';
        }
      } else if (total > 4) {
        tierEl.textContent = 'High clinical likelihood of PE (score exceeds 4)';
        nextEl.textContent = 'Skip D-dimer and go straight to imaging; CT pulmonary angiography is the principal imaging test.';
      } else {
        tierEl.textContent = 'Not high: low-to-moderate likelihood of PE (score 4 or less)';
        nextEl.textContent = 'Next step: D-dimer alone. A normal D-dimer means no PE and no imaging; a high D-dimer means an imaging test is needed (Fig. 290-10).';
      }
    }
    modeBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-m]');
      if (!b) return;
      mode = b.dataset.m === 'pe' ? 'pe' : 'dvt';
      setPressed(modeBox, b);
      build();
    });
    build();
  }

  /* ---------------------------------------------- age-adjusted D-dimer */
  function initDdimer() {
    const root = mount('w-ddimer');
    if (!root) return;
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Suspected diagnosis" id="dd-dx">' +
        '<button type="button" data-d="pe" aria-pressed="true">Suspected PE</button>' +
        '<button type="button" data-d="dvt" aria-pressed="false">Suspected acute DVT</button>' +
      '</div>' +
      '<div class="w-choices" role="group" aria-label="Clinical probability" id="dd-pr">' +
        '<button type="button" data-p="low" aria-pressed="true">Low probability</button>' +
        '<button type="button" data-p="int" aria-pressed="false">Intermediate</button>' +
        '<button type="button" data-p="high" aria-pressed="false">High</button>' +
      '</div>' +
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="dd-age">Age</label><output for="dd-age" id="dd-age-o">70 years</output><input id="dd-age" type="range" min="18" max="100" step="1" value="70"></div>' +
          '<div class="w-row"><label for="dd-val">Measured D-dimer</label><output for="dd-val" id="dd-val-o">600 ng/mL</output><input id="dd-val" type="range" min="100" max="2000" step="10" value="600"></div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="dd-uln">700</span> ng/mL' +
          '<div id="dd-why" class="w-note" style="margin-top:2px"></div>' +
          '<div id="dd-res" style="font-weight:650;margin-top:6px"></div>' +
        '</div>' +
      '</div>';
    const q = (s) => root.querySelector(s);
    const dxBox = q('#dd-dx'), prBox = q('#dd-pr');
    const age = q('#dd-age'), val = q('#dd-val');
    const ageO = q('#dd-age-o'), valO = q('#dd-val-o');
    const uln = q('#dd-uln'), why = q('#dd-why'), res = q('#dd-res');
    if (!dxBox || !prBox || !age || !val || !uln || !why || !res) return;
    let dx = 'pe', pr = 'low';
    function update() {
      const a = Math.round(clamp(age.value, 18, 100, 70));
      const v = Math.round(clamp(val.value, 100, 2000, 600));
      ageO.textContent = a + ' years';
      valO.textContent = v + ' ng/mL';
      if (pr === 'high') {
        uln.textContent = '—';
        why.textContent = 'High clinical likelihood: skip D-dimer and go straight to imaging.';
        res.textContent = 'Imaging test needed whatever the D-dimer.';
        return;
      }
      let limit = 500;
      if (dx === 'dvt') {
        why.textContent = 'The age-adjusted D-dimer does not apply to patients suspected of acute DVT; the conventional upper limit of normal was 500 ng/mL.';
      } else if (a > 50) {
        limit = a * 10;
        why.textContent = 'Older than 50 with low or intermediate probability: upper limit of normal = age × 10 = ' + a + ' × 10.';
      } else {
        why.textContent = 'Age 50 or younger: the age-adjusted rule does not apply; the conventional upper limit of normal was 500 ng/mL.';
      }
      uln.textContent = String(limit);
      if (v <= limit) {
        res.textContent = dx === 'dvt'
          ? 'Normal D-dimer: with a low likelihood of DVT, no DVT and no imaging needed.'
          : 'Normal D-dimer: a useful rule-out in low pretest probability, so no PE and no imaging needed.';
        if (dx === 'dvt' && pr !== 'low') res.textContent = 'Not low likelihood of DVT: imaging test needed regardless of the D-dimer.';
      } else {
        res.textContent = 'Elevated D-dimer: not specific (MI, pneumonia, sepsis, cancer, postoperative state, second or third trimester), so imaging test needed.';
      }
    }
    dxBox.addEventListener('click', (e) => { const b = e.target.closest('button[data-d]'); if (!b) return; dx = b.dataset.d; setPressed(dxBox, b); update(); });
    prBox.addEventListener('click', (e) => { const b = e.target.closest('button[data-p]'); if (!b) return; pr = b.dataset.p; setPressed(prBox, b); update(); });
    age.addEventListener('input', update);
    val.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------- RV cascade */
  const CASCADE = [
    ['Pulmonary artery obstruction and neurohumoral mediators', 'Pulmonary artery pressure and pulmonary vascular resistance both rise.'],
    ['RV wall tension rises', 'The RV dilates, stretches and becomes dysfunctional; brain natriuretic peptide is released.'],
    ['The septum bulges into the LV', 'The interventricular septum compresses an intrinsically normal LV; diastolic LV dysfunction reduces distensibility and impairs LV filling.'],
    ['The right coronary artery is compressed', 'Increased RV wall tension limits myocardial oxygen supply and precipitates right coronary artery ischemia and RV microinfarction, with release of troponin.'],
    ['The LV is underfilled', 'LV cardiac output and systemic arterial pressure fall.'],
    ['Circulatory collapse', 'Consequent circulatory collapse and death.']
  ];
  function initCascade() {
    const root = mount('w-cascade');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Say aloud what happens next, then reveal the next link (Fig. 290-9 shows the finished chain).</p>' +
      '<ol class="steps" id="cs-list" aria-live="polite"></ol>' +
      '<div class="w-choices"><button type="button" class="btn primary" id="cs-next">Reveal next link</button><button type="button" class="btn" id="cs-reset">Start again</button></div>';
    const list = root.querySelector('#cs-list');
    const next = root.querySelector('#cs-next');
    const reset = root.querySelector('#cs-reset');
    if (!list || !next || !reset) return;
    let n = 0;
    function draw() {
      list.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = CASCADE[i][0];
        li.appendChild(b);
        li.appendChild(document.createTextNode(CASCADE[i][1]));
        list.appendChild(li);
      }
      next.disabled = n >= CASCADE.length;
      next.textContent = n === 0 ? 'Reveal the first link' : (n >= CASCADE.length ? 'Cascade complete' : 'Reveal next link');
    }
    next.addEventListener('click', () => { if (n < CASCADE.length) { n += 1; draw(); } });
    reset.addEventListener('click', () => { n = 0; draw(); });
    draw();
  }

  /* ------------------------------------------- generic sorter widget */
  function sorter(id, cats, items, intro) {
    const root = mount(id);
    if (!root) return;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">' + intro + '</p>' +
      '<div class="w-out" aria-live="polite">' +
        '<div class="w-note" id="' + id + '-count"></div>' +
        '<div id="' + id + '-item" style="font-weight:650;font-size:17px;margin:4px 0 10px"></div>' +
      '</div>' +
      '<div class="w-choices" role="group" aria-label="Choose a category" id="' + id + '-cats"></div>' +
      '<div class="w-feedback" id="' + id + '-fb" aria-live="polite" hidden></div>' +
      '<div class="w-choices"><button type="button" class="btn primary" id="' + id + '-next" hidden>Next</button></div>';
    const cnt = root.querySelector('#' + id + '-count');
    const itemEl = root.querySelector('#' + id + '-item');
    const catBox = root.querySelector('#' + id + '-cats');
    const fb = root.querySelector('#' + id + '-fb');
    const next = root.querySelector('#' + id + '-next');
    if (!cnt || !itemEl || !catBox || !fb || !next) return;
    const showNext = (on) => { next.hidden = !on; next.style.display = on ? '' : 'none'; };
    cats.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.i = String(i);
      b.setAttribute('aria-pressed', 'false');
      b.textContent = c;
      catBox.appendChild(b);
    });
    let idx = 0, score = 0, done = false, locked = false;
    function show() {
      fb.hidden = true;
      showNext(false);
      locked = false;
      Array.from(catBox.querySelectorAll('button')).forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      if (idx >= items.length) {
        done = true;
        cnt.textContent = 'Finished';
        itemEl.textContent = 'You placed ' + score + ' of ' + items.length + ' correctly on the first try.';
        Array.from(catBox.querySelectorAll('button')).forEach((b) => { b.disabled = true; });
        showNext(true);
        next.textContent = 'Go again';
        return;
      }
      done = false;
      cnt.textContent = 'Item ' + (idx + 1) + ' of ' + items.length;
      itemEl.textContent = items[idx].t;
      next.textContent = 'Next';
    }
    catBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || locked || done) return;
      const it = items[idx];
      const pick = Number(b.dataset.i);
      const ok = pick === it.a;
      if (ok) score += 1;
      locked = true;
      setPressed(catBox, b);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this belongs under ' + cats[it.a] + '. ') + it.w;
      showNext(true);
      Array.from(catBox.querySelectorAll('button')).forEach((x) => { if (x !== b) x.disabled = true; });
    });
    next.addEventListener('click', () => {
      if (done) { idx = 0; score = 0; } else { idx += 1; }
      show();
    });
    show();
  }

  function initSigns() {
    sorter('w-signs',
      ['ECG', 'Chest x-ray', 'Venous ultrasound', 'Echocardiography', 'Chest CT', 'Lung scan', 'Invasive angiography'],
      [
        { t: 'S1Q3T3: an S wave in lead I, a Q wave and an inverted T wave in lead III', a: 0, w: 'Relatively specific but insensitive; sinus tachycardia is the other frequently cited abnormality.' },
        { t: 'T-wave inversion in leads V1 to V4', a: 0, w: 'RV strain and ischemia cause this, the most common ECG abnormality.' },
        { t: 'Focal oligemia (Westermark’s sign)', a: 1, w: 'A normal or nearly normal chest x-ray often occurs in PE; Westermark’s sign is one of the well-established abnormalities.' },
        { t: 'A peripheral triangular-shaped density at the pleural base (Hampton’s hump)', a: 1, w: 'Usually due to pulmonary infarction.' },
        { t: 'An enlarged right descending pulmonary artery (Palla’s sign)', a: 1, w: 'The third well-established chest x-ray abnormality, with Westermark’s sign and Hampton’s hump.' },
        { t: 'Loss of vein compressibility, so the “wink” is lost', a: 2, w: 'Loss of compressibility from passive distention by acute thrombus is the primary diagnostic criterion for DVT.' },
        { t: 'Hypokinesis of the RV free wall with normal or hyperkinetic motion of the RV apex (McConnell’s sign)', a: 3, w: 'The best-known indirect sign of PE on transthoracic echocardiography.' },
        { t: 'Right to left ventricular diameter ratio >1', a: 4, w: 'RV enlargement on chest CT indicates an increased likelihood of death within the next 30 days.' },
        { t: 'Two or more segmental perfusion defects in the presence of normal ventilation', a: 5, w: 'This is a high-probability scan, ~90% certain for PE.' },
        { t: 'An intraluminal filling defect seen in more than one projection', a: 6, w: 'A definitive diagnosis of PE by invasive pulmonary angiography requires this; “cut-off” vessels are secondary signs.' }
      ],
      'One finding at a time: tap the test in which the book describes it.');
  }

  /* ------------------------------------------ PE risk stratification */
  function initPeClass() {
    const root = mount('w-peclass');
    if (!root) return;
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Blood pressure" id="pc-bp"><button type="button" data-v="norm" aria-pressed="true">Normal systemic pressure</button><button type="button" data-v="hypo" aria-pressed="false">Hypotension</button></div>' +
      '<div class="w-choices" role="group" aria-label="Right ventricle" id="pc-rv"><button type="button" data-v="norm" aria-pressed="true">Normal RV</button><button type="button" data-v="dys" aria-pressed="false">RV dysfunction or enlargement</button></div>' +
      '<div class="w-choices" role="group" aria-label="Troponin" id="pc-tn"><button type="button" data-v="norm" aria-pressed="true">Troponin normal</button><button type="button" data-v="high" aria-pressed="false">Troponin raised</button></div>' +
      '<div class="w-out" aria-live="polite">' +
        '<div id="pc-cls" style="font-weight:700;font-size:18px"></div>' +
        '<div class="w-note" id="pc-share" style="margin-top:2px"></div>' +
        '<p id="pc-plan" style="margin:8px 0 0"></p>' +
      '</div>';
    const bp = root.querySelector('#pc-bp'), rv = root.querySelector('#pc-rv'), tn = root.querySelector('#pc-tn');
    const cls = root.querySelector('#pc-cls'), share = root.querySelector('#pc-share'), plan = root.querySelector('#pc-plan');
    if (!bp || !rv || !tn || !cls || !share || !plan) return;
    const st = { bp: 'norm', rv: 'norm', tn: 'norm' };
    function update() {
      if (st.bp === 'hypo') {
        cls.textContent = 'Massive (high-risk) PE';
        share.textContent = '5–10% of cases; usually systemic arterial hypotension and extensive thrombosis affecting at least half of the pulmonary vasculature.';
        plan.textContent = 'Fig. 290-15: hypotension → primary therapy: anticoagulation plus thrombolysis, or embolectomy (catheter/surgical). Replete 500 mL of normal saline, then norepinephrine and dobutamine; consider venoarterial ECMO if more support is needed.';
      } else if (st.rv === 'dys') {
        cls.textContent = 'Submassive (intermediate-risk) PE';
        share.textContent = '20–25% of patients; RV dysfunction despite normal systemic arterial pressure.' + (st.tn === 'high' ? ' Right heart failure plus released troponin indicates a high risk of clinical deterioration.' : '');
        plan.textContent = 'Fig. 290-15: normotension plus RV hypokinesis → individualize therapy. Fibrinolysis remains controversial; consider thrombolysis or embolectomy with a lack of clinical improvement, clinical deterioration, clot in transit, severe or persistent RV strain, or signs of low cardiac output (2019 AHA Scientific Statement).';
      } else {
        cls.textContent = 'Low-risk PE';
        share.textContent = 'About 65–75% of cases; excellent prognosis.' + (st.tn === 'high' ? ' A raised troponin reflects RV microinfarction, so look again at RV function on echocardiography or chest CT.' : '');
        plan.textContent = 'Fig. 290-15: normotension plus normal RV → secondary prevention: anticoagulation alone, or an IVC filter when anticoagulation cannot be used (active bleeding, or recurrence despite intensive anticoagulation).';
      }
    }
    [[bp, 'bp'], [rv, 'rv'], [tn, 'tn']].forEach((pair) => {
      pair[0].addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        st[pair[1]] = b.dataset.v;
        setPressed(pair[0], b);
        update();
      });
    });
    update();
  }

  /* ----------------------------------------------- DOAC dose helper */
  function initDoac() {
    const root = mount('w-doac');
    if (!root) return;
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Drug" id="dc-drug">' +
        '<button type="button" data-d="riva" aria-pressed="true">Rivaroxaban</button>' +
        '<button type="button" data-d="api" aria-pressed="false">Apixaban</button>' +
        '<button type="button" data-d="dabi" aria-pressed="false">Dabigatran</button>' +
        '<button type="button" data-d="edox" aria-pressed="false">Edoxaban</button>' +
      '</div>' +
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="dc-age">Age</label><output for="dc-age" id="dc-age-o">60 years</output><input id="dc-age" type="range" min="18" max="100" step="1" value="60"></div>' +
          '<div class="w-row"><label for="dc-wt">Body weight</label><output for="dc-wt" id="dc-wt-o">80 kg</output><input id="dc-wt" type="range" min="30" max="150" step="1" value="80"></div>' +
          '<div class="w-row"><label for="dc-cr">Serum creatinine</label><output for="dc-cr" id="dc-cr-o">1.0 mg/dL</output><input id="dc-cr" type="range" min="0.4" max="6" step="0.1" value="1"></div>' +
          '<div class="w-row"><label for="dc-cl">Creatinine clearance</label><output for="dc-cl" id="dc-cl-o">90 mL/min</output><input id="dc-cl" type="range" min="5" max="150" step="1" value="90"></div>' +
          '<label class="w-check"><input type="checkbox" id="dc-pgp"><span>Taking a potent P-glycoprotein inhibitor</span></label>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="dc-dose" style="font-weight:700;font-size:17px"></div>' +
          '<p class="w-note" id="dc-why" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<div id="dc-flags" role="group" aria-label="Situations in which a DOAC is not the standard choice">' +
        '<label class="w-check"><input type="checkbox" id="dc-preg"><span>Pregnant or breastfeeding</span></label>' +
        '<label class="w-check"><input type="checkbox" id="dc-aps"><span>Antiphospholipid syndrome</span></label>' +
        '<label class="w-check"><input type="checkbox" id="dc-esk"><span>End-stage kidney disease or cirrhosis</span></label>' +
        '<label class="w-check"><input type="checkbox" id="dc-hit"><span>Suspected or proven heparin-induced thrombocytopenia</span></label>' +
      '</div>' +
      '<div class="w-feedback no" id="dc-warn" aria-live="polite" hidden></div>';
    const q = (s) => root.querySelector(s);
    const drugBox = q('#dc-drug');
    const age = q('#dc-age'), wt = q('#dc-wt'), cr = q('#dc-cr'), cl = q('#dc-cl'), pgp = q('#dc-pgp');
    const dose = q('#dc-dose'), why = q('#dc-why'), warn = q('#dc-warn');
    const flags = ['#dc-preg', '#dc-aps', '#dc-esk', '#dc-hit'].map(q);
    if (!drugBox || !age || !wt || !cr || !cl || !pgp || !dose || !why || !warn || flags.some((f) => !f)) return;
    let drug = 'riva';
    function update() {
      const a = Math.round(clamp(age.value, 18, 100, 60));
      const w = Math.round(clamp(wt.value, 30, 150, 80));
      const c = clamp(cr.value, 0.4, 6, 1);
      const k = Math.round(clamp(cl.value, 5, 150, 90));
      q('#dc-age-o').textContent = a + ' years';
      q('#dc-wt-o').textContent = w + ' kg';
      q('#dc-cr-o').textContent = c.toFixed(1) + ' mg/dL';
      q('#dc-cl-o').textContent = k + ' mL/min';
      let d = '', y = '';
      const none = 'Table 290-4 gives no dose below a creatinine clearance of 15 mL/min; the efficacy and safety of DOACs remain uncertain in end-stage kidney disease.';
      if (drug === 'riva') {
        if (k < 15) { d = 'No dose given in Table 290-4'; y = none; }
        else if (k <= 50) { d = 'Book: 10 mg twice daily (corrected below)'; y = 'CrCl 15–50 mL/min, as Table 290-4 prints it. Correction: the FDA label has no such reduction for DVT or PE; it keeps 15 mg twice daily for 21 days, then 20 mg once daily, at CrCl 15 mL/min or more (see the correction under the table).'; }
        else { d = '15 mg twice daily for 3 weeks, then 20 mg once daily'; y = 'Take the once-daily dose with the dinner meal. Oral monotherapy with a 3-week loading dose; no parenteral lead-in.'; }
      } else if (drug === 'api') {
        const n = (a > 80 ? 1 : 0) + (w < 60 ? 1 : 0) + (c > 1.5 ? 1 : 0);
        if (n >= 2) { d = 'Book: 2.5 mg twice daily (corrected below)'; y = n + ' of 3 characteristics (age >80 years, weight <60 kg, serum creatinine >1.5 mg/dL): Table 290-4 recommends 2.5 mg twice daily. Correction: in the FDA label this reduction is for atrial fibrillation; for DVT or PE it gives 10 mg twice daily for 7 days, then 5 mg twice daily (see the correction under the table).'; }
        else { d = '10 mg twice daily for 1 week, then 5 mg twice daily'; y = n + ' of 3 reduction characteristics (age >80 years, weight <60 kg, serum creatinine >1.5 mg/dL); at least 2 are needed to reduce the dose. Oral monotherapy; no parenteral lead-in.'; }
      } else if (drug === 'dabi') {
        if (k < 15) { d = 'No dose given in Table 290-4'; y = none; }
        else if (k <= 30) { d = 'Book: 75 mg twice daily after 5 days of parenteral anticoagulation (corrected below)'; y = 'CrCl 15–30 mL/min, as Table 290-4 prints it. Correction: in the FDA label 75 mg is an atrial fibrillation dose; for DVT or PE no dose is given at CrCl 30 mL/min or less (see the correction under the table).'; }
        else { d = '150 mg twice daily after 5 days of parenteral anticoagulation'; y = 'CrCl >30 mL/min. The 5 days are unfractionated heparin, LMWH, or fondaparinux.'; }
      } else {
        if (k < 15) { d = 'No dose given in Table 290-4'; y = none; }
        else if (k <= 50) { d = '30 mg once daily after 5 days of parenteral anticoagulation'; y = 'CrCl 15–50 mL/min. The 5 days are unfractionated heparin, LMWH, or fondaparinux.'; }
        else if (w > 60 && !pgp.checked) { d = '60 mg once daily after 5 days of parenteral anticoagulation'; y = 'Normal renal function, weight >60 kg, no potent P-glycoprotein inhibitor.'; }
        else { d = 'No dose given in Table 290-4'; y = 'The 60 mg dose is stated only for normal renal function, weight >60 kg, and no potent P-glycoprotein inhibitor.'; }
      }
      dose.textContent = d;
      why.textContent = y;
      const msgs = [];
      if (flags[0].checked) msgs.push('DOACs should not be prescribed during pregnancy or breastfeeding.');
      if (flags[1].checked) msgs.push('Warfarin, not a DOAC, is the standard treatment for antiphospholipid syndrome.');
      if (flags[2].checked) msgs.push('The efficacy and safety of DOACs remain uncertain in end-stage kidney disease or cirrhosis.');
      if (flags[3].checked) msgs.push('With suspected or proven HIT, choose argatroban (metabolized by the liver), bivalirudin (metabolized by the kidney), or subcutaneous fondaparinux.');
      warn.hidden = msgs.length === 0;
      warn.textContent = msgs.join(' ');
    }
    drugBox.addEventListener('click', (e) => { const b = e.target.closest('button[data-d]'); if (!b) return; drug = b.dataset.d; setPressed(drugBox, b); update(); });
    [age, wt, cr, cl].forEach((el) => el.addEventListener('input', update));
    [pgp].concat(flags).forEach((el) => el.addEventListener('change', update));
    update();
  }

  /* --------------------------------------------- recurrence risk */
  function initDuration() {
    sorter('w-duration',
      ['Low risk (<3% per year)', 'Intermediate risk (3–8% per year)', 'High risk (>8% per year)'],
      [
        { t: 'Major surgery or trauma', a: 0, w: 'The only example in the low-risk band of Table 290-6.' },
        { t: 'Active cancer', a: 2, w: 'High risk. Extended-duration anticoagulation continues until the patient is declared cancer-free.' },
        { t: 'Antiphospholipid syndrome', a: 2, w: 'High risk; these patients often warrant lifetime anticoagulation, even if the first VTE followed trauma or surgery.' },
        { t: 'Minor surgery', a: 1, w: 'Intermediate risk, 3–8% per year.' },
        { t: 'Hospitalized with acute medical illness', a: 1, w: 'Intermediate risk, 3–8% per year.' },
        { t: 'Pregnancy or estrogens', a: 1, w: 'Intermediate risk, 3–8% per year.' },
        { t: 'Long-haul flight', a: 1, w: 'Intermediate risk, 3–8% per year.' },
        { t: 'Inflammatory bowel disease', a: 1, w: 'Intermediate risk; an enduring risk factor that can heighten the risk of recurrence.' },
        { t: 'Autoimmune disease', a: 1, w: 'Intermediate risk, 3–8% per year.' },
        { t: 'No identifiable risk factor (formerly called “unprovoked”)', a: 1, w: 'Intermediate risk. The ESC 2019 guidelines say extended oral anticoagulation without an end date should be considered after a first PE with no identifiable, a persistent, or a minor transient or reversible risk factor.' }
      ],
      'Place each setting in the recurrence-risk band the ESC 2019 guidelines give it (Table 290-6).');
  }

  /* ------------------------------------------------ prophylaxis */
  const PROPH = [
    ['High-risk nonorthopedic surgery', ['Unfractionated heparin 5000 units SC bid or tid', 'Enoxaparin 40 mg daily', 'Dalteparin 2500 or 5000 units daily']],
    ['Medical oncology (ambulatory)', ['Apixaban or rivaroxaban for up to 6 months in high-risk patients with cancer starting a new chemotherapy regimen']],
    ['Cancer surgery, including gynecologic cancer surgery', ['Enoxaparin 40 mg daily, consider 1 month of prophylaxis']],
    ['Major orthopedic surgery', ['Aspirin 81 mg twice daily', 'Rivaroxaban 10 mg daily, beginning 6–10 h postoperatively', 'Dabigatran 110 mg first day, then 220 mg daily', 'Apixaban 2.5 mg bid, beginning 12–24 h postoperatively', 'Warfarin (target INR 2.0)', 'Enoxaparin 40 mg daily', 'Dalteparin 2500 or 5000 units daily', 'Fondaparinux 2.5 mg daily']],
    ['Medically ill patients (immobilized, prior VTE, central venous catheter, or cancer; no active gastroduodenal ulcer, major bleeding within 3 months, or platelet count <50,000)', ['Unfractionated heparin 5000 units bid or tid', 'Enoxaparin 40 mg daily', 'Dalteparin 2500 or 5000 units daily', 'Fondaparinux 2.5 mg daily']],
    ['Medically ill patients about to be discharged from hospital', ['Rivaroxaban 10 mg daily for about 5 weeks (rarely prescribed for this indication)']],
    ['Anticoagulation contraindicated', ['Intermittent pneumatic compression devices and/or graduated vascular below-knee compression stockings']]
  ];
  function initProph() {
    const root = mount('w-prophylaxis');
    if (!root) return;
    root.innerHTML =
      '<div class="w-row" style="grid-template-columns:1fr"><label for="pp-sel">Patient group</label><select id="pp-sel" class="w-select"></select></div>' +
      '<div class="w-out" aria-live="polite"><div class="w-note" style="margin-top:0">Prophylaxis strategy</div><ul id="pp-list" style="margin:4px 0 0;padding-left:1.2em"></ul></div>' +
      '<p class="w-note">Low-dose UFH or LMWH is the most common form of in-hospital prophylaxis.</p>';
    const sel = root.querySelector('#pp-sel');
    const list = root.querySelector('#pp-list');
    if (!sel || !list) return;
    PROPH.forEach((p, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = p[0];
      sel.appendChild(o);
    });
    function update() {
      const i = Math.round(clamp(sel.value, 0, PROPH.length - 1, 0));
      list.innerHTML = '';
      PROPH[i][1].forEach((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        list.appendChild(li);
      });
    }
    sel.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------ case decisions */
  function initCases() {
    document.querySelectorAll('.case-pick').forEach((box) => {
      const host = box.closest('.callout');
      const fb = host && host.querySelector('.w-feedback');
      if (!fb) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-fb]');
        if (!b) return;
        setPressed(box, b);
        fb.hidden = false;
        const ok = b.dataset.ok === 'true';
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ ' : '✕ ') + b.dataset.fb;
      });
    });
  }

  Site.ready(() => {
    initWells();
    initDdimer();
    initCascade();
    initSigns();
    initPeClass();
    initDoac();
    initDuration();
    initProph();
    initCases();
  });
})();
