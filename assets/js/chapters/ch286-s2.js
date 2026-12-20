/* Widgets for ch286-s2: LIMITATION OF INFARCT SIZE (see AUTHORING.md, "Page widgets").
   Every number and rule comes from the book's text, Table 286-2, Table 286-3 and Figure 286-5. */
Site.ready(() => {
  'use strict';

  const clamp = (v, lo, hi, d) => {
    const n = Number(v);
    if (!isFinite(n)) return d;
    return Math.max(lo, Math.min(hi, n));
  };
  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const mount = (id) => document.querySelector('#' + id + ' .w-body');

  /* A group of pill buttons with aria-pressed. */
  function pills(label, opts, initial, onChange) {
    const wrap = mk('div', 'w-choices');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', label);
    let cur = initial;
    const btns = opts.map(([val, text]) => {
      const b = mk('button', null, text);
      b.type = 'button';
      b.dataset.val = val;
      b.setAttribute('aria-pressed', String(val === cur));
      b.addEventListener('click', () => {
        cur = val;
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.val === cur)));
        onChange();
      });
      wrap.appendChild(b);
      return b;
    });
    return { el: wrap, get: () => cur };
  }
  function field(title, control) {
    const d = mk('div');
    d.appendChild(mk('p', 'w-note', title));
    d.appendChild(control);
    return d;
  }
  function slider(id, label, min, max, step, value, fmt, onChange) {
    const row = mk('div', 'w-row');
    const lab = mk('label', null, label);
    lab.setAttribute('for', id);
    const out = mk('output');
    out.setAttribute('for', id);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.id = id;
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(value);
    const refresh = () => { out.textContent = fmt(clamp(inp.value, min, max, value)); };
    inp.addEventListener('input', () => { refresh(); onChange(); });
    row.append(lab, out, inp);
    refresh();
    return { row, get: () => clamp(inp.value, min, max, value), refresh };
  }
  function check(id, text, onChange) {
    const lab = mk('label', 'w-check');
    const inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.id = id;
    inp.addEventListener('change', onChange);
    lab.append(inp, mk('span', null, text));
    return { lab, inp, get: () => inp.checked };
  }

  /* ------------------------------------------------ Table 286-2 checker */
  (function () {
    const root = mount('w-ste');
    if (!root) return;
    const grid = mk('div', 'w-grid');
    const left = mk('div');
    const out = mk('div', 'w-out');
    out.setAttribute('aria-live', 'polite');
    const big = mk('span', 'w-big', '–');
    const verdict = mk('div');
    verdict.style.fontWeight = '650';
    const why = mk('p', 'w-note');
    out.append(big, verdict, why);

    const lead = pills('Leads', [['v', 'Leads V2–V3'], ['o', 'All other leads']], 'v', update);
    const sex = pills('Sex', [['m', 'Man'], ['w', 'Woman']], 'm', update);
    const age = slider('ste-age', 'Age (years)', 20, 90, 1, 55, (v) => v + ' y', update);
    const st = slider('ste-st', 'ST elevation at the J-point (mm)', 0, 4, 0.25, 1, (v) => v.toFixed(2) + ' mm', update);
    const two = check('ste-two', 'Present in 2 contiguous leads', update);
    two.inp.checked = true;
    left.append(
      field('Where is the ST elevation?', lead.el),
      field('Sex (used for leads V2–V3)', sex.el),
      age.row, st.row, two.lab,
      mk('p', 'w-note', '1 mm on the standard scale = 0.1 mV.')
    );
    grid.append(left, out);
    root.appendChild(grid);

    function update() {
      const mm = st.get();
      const a = age.get();
      let cut, rule;
      if (lead.get() === 'o') {
        cut = 1; rule = 'In all leads other than V2–V3 the cut-point is ≥0.1 mV (1 mm).';
      } else if (sex.get() === 'w') {
        cut = 1.5; rule = 'In leads V2–V3 the cut-point in women, regardless of age, is ≥0.15 mV (1.5 mm).';
      } else if (a >= 40) {
        cut = 2; rule = 'In leads V2–V3 the cut-point in men ≥40 years old is ≥0.2 mV (2 mm).';
      } else {
        cut = 2.5; rule = 'In leads V2–V3 the cut-point in men <40 years is ≥0.25 mV (2.5 mm).';
      }
      big.textContent = '≥' + String(cut) + ' mm';
      const meets = mm >= cut;
      const ok = meets && two.get();
      verdict.textContent = ok ? '✓ Meets the ST-elevation criteria'
        : meets ? '✕ Height is enough, but it must be in 2 contiguous leads'
        : '✕ Below the cut-point';
      why.textContent = rule + ' New ST-elevation at the J-point in 2 contiguous leads is required (' + mm.toFixed(2) + ' mm entered).';
    }
    update();
  })();

  /* ---------------------------------------------- reperfusion pathway */
  (function () {
    const root = mount('w-reperf');
    if (!root) return;
    const grid = mk('div', 'w-grid');
    const left = mk('div');
    const out = mk('div', 'w-out');
    out.setAttribute('aria-live', 'polite');
    const head = mk('div');
    head.style.fontWeight = '650';
    const lines = mk('div');
    out.append(head, lines);

    const setting = pills('Where is the patient first seen', [['p', 'PCI-capable hospital'], ['n', 'Non–PCI-capable hospital']], 'p', update);
    const shock = pills('Cardiogenic shock or severe heart failure', [['n', 'No'], ['y', 'Yes']], 'n', update);
    const time = pills('Anticipated first-medical-contact to device time', [['s', '≤120 min'], ['l', '>120 min']], 's', update);
    const c1 = check('rp-ci', 'Contraindication to fibrinolysis', update);
    const c2 = check('rp-dx', 'Diagnosis in doubt', update);
    const c3 = check('rp-bl', 'High bleeding risk', update);
    const c4 = check('rp-sx', 'Symptoms present longer than 2–3 h', update);
    const after = pills('After fibrinolysis', [['n', 'Reperfusion succeeded'], ['y', 'Failed (pain and ST elevation >90 min) or reocclusion']], 'n', update);
    const nonPci = mk('div');
    const timeF = field('Anticipated device time', time.el);
    const afterF = field('What happened after the fibrinolytic?', after.el);
    nonPci.append(timeF, mk('p', 'w-note', 'Other factors the book lists'), c1.lab, c2.lab, c3.lab, c4.lab, afterF);
    left.append(field('Setting', setting.el), field('Shock or severe HF?', shock.el), nonPci);
    grid.append(left, out);
    root.appendChild(grid);

    function show(h, arr) {
      head.textContent = h;
      lines.textContent = '';
      arr.forEach((t) => lines.appendChild(mk('p', 'w-note', t)));
    }
    function update() {
      const pci = setting.get() === 'p';
      nonPci.hidden = pci || shock.get() === 'y';
      afterF.hidden = true;
      if (pci) {
        show('Send to the cath lab for primary PCI', [
          'First-medical-contact to device time ≤90 min (Class I, LOE: A).',
          'Then a diagnostic angiogram, with the options of medical therapy only, PCI or CABG.',
          'CABG is reserved for anatomy unsuited to PCI when revascularization is advisable because of extensive jeopardized myocardium or recurrent ischemia.']);
        return;
      }
      if (shock.get() === 'y') {
        show('Transfer for cardiac catheterization and revascularization as soon as possible', [
          'Shock or severe HF at a non–PCI-capable hospital: transfer irrespective of the time delay from MI onset (Class I, LOE: B).',
          'Door-in–door-out (DIDO) time ≤30 min.']);
        return;
      }
      const extra = [];
      if (c1.get()) extra.push('a contraindication to fibrinolysis');
      if (c2.get()) extra.push('doubt about the diagnosis');
      if (c3.get()) extra.push('high bleeding risk');
      if (c4.get()) extra.push('symptoms for longer than 2–3 h (clot less easily lysed)');
      if (time.get() === 's') {
        show('Transfer for primary PCI', [
          'FMC-device time as soon as possible and ≤120 min (Class I, LOE: B); DIDO time ≤30 min.',
          'Primary PCI is preferred unless the first device is anticipated to take longer than 120 min.']);
        return;
      }
      if (extra.length) {
        show('Primary PCI is still preferred: arrange transfer', [
          'The anticipated device time is >120 min, but the book prefers primary PCI with ' + extra.join(', ') + '.',
          'Primary PCI can be used in patients with contraindications to fibrinolysis who are otherwise candidates for reperfusion.']);
        return;
      }
      afterF.hidden = false;
      if (after.get() === 'y') {
        show('Urgent transfer for PCI (rescue PCI considered)', [
          'Failure of reperfusion (persistent chest pain and ST-segment elevation >90 min) or reocclusion: urgent coronary angiography (Class IIa, LOE: B).']);
      } else {
        show('Give a fibrinolytic within 30 min of arrival', [
          'Anticipated FMC-device time >120 min and no contraindication (Class I, LOE: B).',
          'Then transfer for angiography and revascularization within 3–24 h as part of an invasive strategy (Class IIa, LOE: B); not within the first 2–3 h after the fibrinolytic.']);
      }
    }
    update();
  })();

  /* ------------------------------------- contraindication sorter */
  (function () {
    const root = mount('w-contra');
    if (!root) return;
    const items = [
      ['Active internal bleeding (excluding menses)', 'c'],
      ['INR ≥2 on anticoagulants', 'r'],
      ['Pregnancy', 'r'],
      ['A nonhemorrhagic stroke or other cerebrovascular event within the past year', 'c'],
      ['Known bleeding diathesis', 'r'],
      ['Suspicion of aortic dissection', 'c'],
      ['Prolonged (>10 min) cardiopulmonary resuscitation', 'r'],
      ['History of cerebrovascular hemorrhage at any time', 'c'],
      ['Active peptic ulcer disease', 'r'],
      ['A reliably determined systolic pressure >180 mmHg and/or diastolic >110 mmHg at any time during the acute presentation', 'c'],
      ['A hemorrhagic ophthalmic condition (e.g., hemorrhagic diabetic retinopathy)', 'r'],
      ['A recent (<2 weeks) invasive or surgical procedure', 'r'],
      ['History of severe hypertension that is currently adequately controlled', 'r']
    ];
    root.appendChild(mk('p', 'w-note', 'Tap Clear or Relative for each finding. Clear contraindications rule fibrinolysis out; relative ones need a risk-to-benefit assessment.'));
    const list = mk('div');
    const score = mk('p', 'w-feedback');
    score.setAttribute('aria-live', 'polite');
    score.hidden = true;
    let done = 0, right = 0;
    items.forEach(([text, kind]) => {
      const row = mk('div', 'sort-item');
      const q = mk('span', 'sort-q', text);
      const bc = mk('button', 'btn', 'Clear');
      const br = mk('button', 'btn', 'Relative');
      bc.type = 'button';
      br.type = 'button';
      const res = mk('span', 'sort-res');
      res.setAttribute('aria-live', 'polite');
      const pick = (k) => {
        if (row.dataset.done) return;
        row.dataset.done = '1';
        done += 1;
        const ok = k === kind;
        if (ok) right += 1;
        res.className = 'sort-res ' + (ok ? 'ok' : 'no');
        res.textContent = (ok ? '✓ Correct: ' : '✕ Not quite: ') + (kind === 'c' ? 'clear contraindication' : 'relative contraindication');
        bc.disabled = true;
        br.disabled = true;
        score.hidden = false;
        score.className = 'w-feedback ' + (right === done ? 'ok' : 'no');
        score.textContent = right + ' of ' + done + ' correct' + (done === items.length ? '. All ' + items.length + ' sorted.' : '.');
      };
      bc.addEventListener('click', () => pick('c'));
      br.addEventListener('click', () => pick('r'));
      const btns = mk('span', 'sort-btns');
      btns.append(bc, br);
      row.append(q, btns, res);
      list.appendChild(row);
    });
    const reset = mk('button', 'btn', 'Start again');
    reset.type = 'button';
    reset.addEventListener('click', () => {
      done = 0; right = 0; score.hidden = true;
      list.querySelectorAll('.sort-item').forEach((r) => {
        delete r.dataset.done;
        r.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        const s = r.querySelector('.sort-res');
        if (s) { s.textContent = ''; s.className = 'sort-res'; }
      });
    });
    root.append(list, score, reset);
  })();

  /* ------------------------------------------------ dose calculator */
  (function () {
    const root = mount('w-dose');
    if (!root) return;
    const grid = mk('div', 'w-grid');
    const left = mk('div');
    const out = mk('div', 'w-out');
    out.setAttribute('aria-live', 'polite');
    const w = slider('dose-w', 'Body weight (kg)', 30, 150, 1, 80, (v) => v + ' kg', update);
    left.append(w.row,
      mk('p', 'w-note', 'UFH: bolus 60 U/kg (maximum 4000 U), then 12 U/kg per h (maximum 1000 U/h); aPTT during maintenance 1.5–2 times control. The fibrinolytic regimens are shown as the book prints them.'));
    const rows = {};
    [['bolus', 'UFH bolus'], ['inf', 'UFH infusion'], ['tnk', 'TNK'],
     ['tpa', 'tPA'], ['sk', 'Streptokinase'], ['rpa', 'rPA']].forEach(([k, label]) => {
      const p = mk('p', 'w-note');
      const b = mk('b', null, label + ': ');
      const v = mk('span');
      p.append(b, v);
      out.appendChild(p);
      rows[k] = v;
    });
    grid.append(left, out);
    root.appendChild(grid);
    function update() {
      const kg = w.get();
      const bolus = Math.min(60 * kg, 4000);
      const inf = Math.min(12 * kg, 1000);
      rows.bolus.textContent = Math.round(bolus) + ' U' + (60 * kg > 4000 ? ' (capped at the 4000 U maximum)' : '');
      rows.inf.textContent = Math.round(inf) + ' U/h' + (12 * kg > 1000 ? ' (capped at the 1000 U/h maximum)' : '');
      rows.tnk.textContent = 'single weight-based intravenous bolus of 0.53 mg/kg over 10 s';
      rows.tpa.textContent = '15-mg bolus, then 50 mg intravenously over the first 30 min, then 35 mg over the next 60 min';
      rows.sk.textContent = '1.5 MU intravenously over 1 h';
      rows.rpa.textContent = '10-MU bolus over 2–3 min, then 10 MU 30 min later';
    }
    update();
  })();

  /* ----------------------------------------------- MRA eligibility */
  (function () {
    const root = mount('w-mra');
    if (!root) return;
    const grid = mk('div', 'w-grid');
    const left = mk('div');
    const out = mk('div', 'w-out');
    out.setAttribute('aria-live', 'polite');
    const head = mk('div');
    head.style.fontWeight = '650';
    const list = mk('div');
    out.append(head, list);
    const sex = pills('Sex', [['m', 'Man'], ['w', 'Woman']], 'm', update);
    const ace = check('mra-ace', 'Already on a therapeutic dose of an ACE inhibitor', update);
    const hfdm = check('mra-hf', 'Symptomatic HF or diabetes mellitus', update);
    const ef = slider('mra-ef', 'LV ejection fraction (%)', 10, 70, 1, 35, (v) => v + '%', update);
    const cr = slider('mra-cr', 'Creatinine (mg/dL)', 0.5, 4, 0.1, 1.2, (v) => v.toFixed(1) + ' mg/dL', update);
    const k = slider('mra-k', 'Potassium (mEq/L)', 3, 6.5, 0.1, 4.3, (v) => v.toFixed(1) + ' mEq/L', update);
    left.append(field('Sex', sex.el), ace.lab, hfdm.lab, ef.row, cr.row, k.row);
    grid.append(left, out);
    root.appendChild(grid);
    function update() {
      const crLim = sex.get() === 'm' ? 2.5 : 2.0;
      const tests = [
        [ace.get(), 'On a therapeutic ACE inhibitor dose'],
        [ef.get() <= 40, 'LV ejection fraction ≤40%'],
        [hfdm.get(), 'Symptomatic HF or diabetes mellitus'],
        [cr.get() < crLim, 'No significant renal dysfunction (creatinine below ' + crLim.toFixed(1) + ' mg/dL for this sex)'],
        [k.get() < 5, 'No hyperkalemia (potassium below 5.0 mEq/L)']
      ];
      const all = tests.every((t) => t[0]);
      head.textContent = all ? '✓ Meets the book’s criteria for long-term MRA (spironolactone, eplerenone)' : '✕ Does not meet every criterion';
      list.textContent = '';
      tests.forEach(([ok, t]) => list.appendChild(mk('p', 'w-note', (ok ? '✓ ' : '✕ ') + t)));
    }
    update();
  })();

  /* --------------------------------------- scenario classifier helper */
  function runner(root, scenarios, labels, fbHeadFn) {
    const box = mk('div');
    const q = mk('p');
    q.style.fontWeight = '600';
    const choices = mk('div', 'w-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose the answer');
    const fb = mk('div', 'w-feedback');
    fb.setAttribute('aria-live', 'polite');
    fb.hidden = true;
    const nav = mk('div', 'w-row');
    const count = mk('span', 'w-note');
    const next = mk('button', 'btn primary', 'Next scenario');
    next.type = 'button';
    nav.append(count, next);
    let i = 0, score = 0, answered = false;
    const btns = labels.map(([val, text]) => {
      const b = mk('button', null, text);
      b.type = 'button';
      b.dataset.val = val;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const s = scenarios[i];
        const ok = val === s.a;
        if (ok) score += 1;
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not this one. ') + fbHeadFn(s) + ' ' + s.why;
        count.textContent = 'Scenario ' + (i + 1) + ' of ' + scenarios.length + ' · score ' + score;
      });
      choices.appendChild(b);
      return b;
    });
    function render() {
      const s = scenarios[i];
      q.textContent = s.t;
      fb.hidden = true;
      answered = false;
      btns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
      count.textContent = 'Scenario ' + (i + 1) + ' of ' + scenarios.length + ' · score ' + score;
      next.textContent = i === scenarios.length - 1 ? 'Start again' : 'Next scenario';
    }
    next.addEventListener('click', () => {
      if (i === scenarios.length - 1) { i = 0; score = 0; } else { i += 1; }
      render();
    });
    box.append(q, choices, fb, nav);
    root.appendChild(box);
    render();
  }

  /* ------------------------------------------------ Killip classes */
  (function () {
    const root = mount('w-killip');
    if (!root) return;
    const labels = [['I', 'Class I'], ['II', 'Class II'], ['III', 'Class III'], ['IV', 'Class IV']];
    const mort = { I: '0–5%', II: '10–20%', III: '35–45%', IV: '85–95%' };
    runner(root, [
      { t: 'After STEMI the lungs are clear and there are no signs of pulmonary or venous congestion.', a: 'I', why: 'Class I has no signs of pulmonary or venous congestion.' },
      { t: 'Rales at the lung bases, an S3 gallop and tachypnea; systolic pressure is normal.', a: 'II', why: 'Class II is moderate HF: rales at the lung bases, S3 gallop, tachypnea, or signs of right-sided failure including venous and hepatic congestion.' },
      { t: 'Severe heart failure with pulmonary edema; the patient is not in shock.', a: 'III', why: 'Class III is severe HF and pulmonary edema.' },
      { t: 'Systolic pressure 80 mmHg, cold cyanosed extremities, confusion and oliguria.', a: 'IV', why: 'Class IV is shock with systolic pressure <90 mmHg and evidence of peripheral vasoconstriction, peripheral cyanosis, mental confusion and oliguria. Mortality in this class has plateaued for the past 25 years.' },
      { t: 'Elevated jugular venous pressure and hepatic congestion with basal rales, no pulmonary edema, blood pressure maintained.', a: 'II', why: 'Signs of failure of the right side of the heart, including venous and hepatic congestion, still fall in class II (moderate HF).' }
    ], labels, (s) => 'Class ' + s.a + ': expected hospital mortality in 1967 was ' + mort[s.a] + '.');
  })();

  /* --------------------------------------------- hemodynamic slider */
  (function () {
    const root = mount('w-hemo');
    if (!root) return;
    const grid = mk('div', 'w-grid');
    const left = mk('div');
    const out = mk('div', 'w-out');
    out.setAttribute('aria-live', 'polite');
    const head = mk('div');
    head.style.fontWeight = '650';
    const note = mk('p', 'w-note');
    out.append(head, note);
    const p = slider('hm-p', 'LV filling pressure (mmHg)', 5, 35, 1, 24, (v) => v + ' mmHg', update);
    const c = slider('hm-c', 'Cardiac index (L/[min/m²])', 1.5, 4, 0.1, 3, (v) => v.toFixed(1), update);
    left.append(p.row, c.row, mk('p', 'w-note', 'The book gives a normal cardiac index of 2.6–3.6 L/(min/m²).'));
    grid.append(left, out);
    root.appendChild(grid);
    function update() {
      const pr = p.get(), ci = c.get();
      if (pr > 22 && ci >= 2.6 && ci <= 3.6) {
        head.textContent = 'Markedly elevated filling pressure, normal index';
        note.textContent = 'These patients usually benefit from diuresis.';
      } else if (pr < 15 && ci < 2.6) {
        head.textContent = 'Relatively low filling pressure, reduced index';
        note.textContent = 'These patients may respond to volume expansion.';
      } else {
        head.textContent = 'Outside the two profiles the book describes';
        note.textContent = 'The book names only two: >22 mmHg with a normal index (diuresis) and <15 mmHg with a reduced index (volume expansion).';
      }
    }
    update();
  })();

  /* ------------------------------------- mechanical complications */
  (function () {
    const root = mount('w-mech');
    if (!root) return;
    const labels = [['v', 'Ventricular septal rupture'], ['f', 'Free wall rupture'], ['p', 'Papillary muscle rupture']];
    const name = { v: 'ventricular septal rupture', f: 'rupture of the ventricular free wall', p: 'papillary muscle rupture' };
    runner(root, [
      { t: 'A harsh holosystolic murmur with a thrill, an S3 and pulmonary edema. Color Doppler shows a left-to-right shunt through the septum.', a: 'v', why: 'Table 286-3 lists a harsh holosystolic murmur, thrill and a shunt on color flow Doppler.' },
      { t: 'Jugular venous distention, pulsus paradoxus and electromechanical dissociation; echo shows a >5 mm pericardial effusion with layered high-acoustic echoes.', a: 'f', why: 'The layered echoes are blood clot, with signs of tamponade; jugular venous distention occurs in 29% and pulsus paradoxus in 47%.' },
      { t: 'Abrupt dyspnea and pulmonary edema with a soft murmur and no thrill. Echo: hypercontractile LV, flail leaflet, severe mitral regurgitation.', a: 'p', why: 'A torn papillary muscle or chordae tendineae with severe MR; the posteromedial muscle ruptures more often than the anterolateral.' },
      { t: 'Incidence about 0.3–1%; fibrinolytic therapy does not reduce the risk, whereas primary PCI seems to.', a: 'f', why: 'This incidence and treatment note belong to free wall rupture in the table.' },
      { t: 'Right-heart catheterization shows an increase in oxygen saturation from the RA to the RV and large v waves.', a: 'v', why: 'The saturation step-up shows the left-to-right shunt. In papillary muscle rupture there is no step-up but large v waves and a very high PCWP.' },
      { t: 'Incidence 3.9% in patients with cardiogenic shock, 0.2–0.34% with fibrinolytic therapy.', a: 'v', why: 'These incidence figures belong to ventricular septal rupture (0.2–3% without reperfusion therapy).' },
      { t: 'Chest pain, syncope, restlessness and sudden death; ventriculography is insensitive and diastolic pressures equalize in the chambers.', a: 'f', why: 'Equalization of diastolic pressures reflects tamponade, which is not always classic.' }
    ], labels, (s) => 'This is ' + name[s.a] + '.');
  })();
});
