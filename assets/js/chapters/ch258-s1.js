/* Widgets for Chapter 258 · Atrial Fibrillation. Every part guards its own mount. */
Site.ready(() => {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const num = (v, lo, hi, d) => {
    let x = parseFloat(v);
    if (!isFinite(x)) x = d;
    return Math.max(lo, Math.min(hi, x));
  };
  const esc = (s) => (Site && Site.esc ? Site.esc(String(s)) : String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const list = (arr) => '<ul>' + arr.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>';

  /* ------------------------------------------------ generic one-at-a-time drill */
  function drill(id, items, intro) {
    const root = $('#' + id + ' .w-body');
    if (!root || !items.length) return;
    let i = 0, score = 0, locked = false, finished = false;
    root.innerHTML =
      '<p class="w-note" data-r="note"></p>' +
      '<div class="meter" aria-hidden="true"><i style="width:0%"></i></div>' +
      '<p data-r="q" style="font-weight:650;margin:12px 0 10px"></p>' +
      '<div class="w-choices" role="group" aria-label="Choose an answer"></div>' +
      '<div class="w-feedback" aria-live="polite" hidden></div>' +
      '<p style="margin:12px 0 0"><button type="button" class="btn primary" hidden>Next</button></p>';
    const note = $('[data-r="note"]', root), bar = $('.meter i', root), q = $('[data-r="q"]', root),
      box = $('.w-choices', root), fb = $('.w-feedback', root), nxt = $('.btn', root);
    if (!note || !bar || !q || !box || !fb || !nxt) return;
    function show() {
      const it = items[i];
      locked = false; finished = false;
      note.textContent = (intro ? intro + ' ' : '') + 'Item ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      bar.style.width = Math.max(0, i / items.length * 100) + '%';
      q.textContent = it.t;
      box.innerHTML = '';
      fb.hidden = true; nxt.hidden = true;
      it.o.forEach((label, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label; b.dataset.k = String(k);
        b.setAttribute('aria-pressed', 'false');
        box.appendChild(b);
      });
    }
    const toFirst = () => { if (box.firstChild) box.firstChild.focus({ preventScroll: true }); };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || locked || finished) return;
      locked = true;
      const it = items[i], k = Number(b.dataset.k), ok = k === it.a;
      if (ok) score++;
      Array.from(box.children).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The answer is “' + it.o[it.a] + '”. ') + it.why;
      nxt.hidden = false;
      nxt.textContent = i < items.length - 1 ? 'Next' : 'See score';
    });
    nxt.addEventListener('click', () => {
      if (finished) { i = 0; score = 0; show(); toFirst(); return; }
      if (i < items.length - 1) { i++; show(); toFirst(); return; }
      finished = true;
      bar.style.width = '100%';
      note.textContent = 'Finished';
      q.textContent = 'You got ' + score + ' of ' + items.length + ' right.';
      box.innerHTML = ''; fb.hidden = true;
      nxt.hidden = false; nxt.textContent = 'Try again';
    });
    show();
  }

  /* ------------------------------------------------ 1. AF pattern classifier */
  (function () {
    const o = ['Paroxysmal AF', 'Persistent AF', 'Long-standing persistent AF'];
    drill('w-classify', [
      { t: 'AF episodes stop on their own after 2 days and recur some weeks later.', o, a: 0, why: 'Episodes that self-terminate (or end with pharmacologic or electrical cardioversion) within 7 days or less are paroxysmal.' },
      { t: 'AF is terminated by electrical cardioversion after 5 days.', o, a: 0, why: 'Termination by pharmacologic or electrical cardioversion within the paroxysmal time limit still counts as paroxysmal (Table 258-1).' },
      { t: 'AF has been continuous for 3 weeks and has not stopped.', o, a: 1, why: 'Continuous AF for >7 days but <1 year is persistent.' },
      { t: 'AF has been continuous for 9 months.', o, a: 1, why: 'More than 7 days but less than 1 year: persistent AF.' },
      { t: 'AF has been persistent for 18 months.', o, a: 2, why: 'Persistent AF for >1 year is long-standing persistent AF.' },
      { t: 'Severely enlarged left atrium, high scar burden, antiarrhythmic drugs usually refractory.', o, a: 2, why: 'Table 258-1 pairs a typically severely enlarged left atrium, high scar burden and usually refractory antiarrhythmic drugs with long-standing persistent AF.' },
      { t: 'Normal to mildly enlarged left atrium, low scar burden, antiarrhythmic drugs often effective, pulmonary vein isolation alone usually effective.', o, a: 0, why: 'This is the paroxysmal column of Table 258-1.' },
      { t: 'Moderate scar burden, drugs not as effective, ablation with pulmonary vein isolation and any identified non-pulmonary vein AF source.', o, a: 1, why: 'This is the persistent column of Table 258-1.' }
    ], 'Pattern classifier.');
  })();

  /* ------------------------------------------------ estimate the burden of AF */
  drill('w-numbers', [
    { t: 'What share of AF patients are over 60 years of age?', o: ['~50%', '~75%', '>95%'], a: 2, why: 'Prevalence increases with age, and >95% of AF patients are >60 years of age.' },
    { t: 'How common is AF in people over age 80?', o: ['~5%', '~20%', '~50%'], a: 1, why: 'The prevalence over age 80 is ~20%.' },
    { t: 'What is the lifetime risk of AF for a man aged 40 years?', o: ['~25%', '~10%', '~2%'], a: 0, why: 'The lifetime risk of developing AF for men aged 40 years is ~25%.' },
    { t: 'What share of all strokes does AF cause?', o: ['~5%', '~25%', '~60%'], a: 1, why: 'AF causes ~25% of all strokes, perhaps its most important consequence.' },
    { t: 'After controlling for underlying cardiac disease, how much does AF raise mortality?', o: ['1.5- to 1.9-fold', 'Not at all', '4- to 5-fold'], a: 0, why: 'AF is not a benign condition: the risk of mortality is increased 1.5- to 1.9-fold.' },
    { t: 'Insertable cardiac monitors find AF in up to what share of patients within 6 months of a cryptogenic stroke?', o: ['Up to 1%', 'Up to 40%', 'Up to 8.9%'], a: 2, why: 'AF has been detected in up to 8.9% of patients within 6 months following cryptogenic stroke.' }
  ], 'Burden of AF.');

  /* ------------------------------------------------ 2. rhythm or rate */
  (function () {
    const o = ['Rhythm control usually selected', 'Rate control favoured'];
    drill('w-rhythm', [
      { t: 'Symptomatic paroxysmal AF.', o, a: 0, why: 'A rhythm control strategy is usually selected for symptomatic paroxysmal AF.' },
      { t: 'A sedentary or elderly patient in whom rate control is easily achieved.', o, a: 1, why: 'Rate control is more easily achieved in sedentary or elderly patients, so rhythm control is less likely to be favoured.' },
      { t: 'Recurrent episodes of symptomatic persistent AF.', o, a: 0, why: 'Recurrent symptomatic persistent AF is on the book’s list for rhythm control.' },
      { t: 'AF in which rate control is difficult to achieve.', o, a: 0, why: 'AF with difficult rate control is on the list; if adequate rate control is hard, consider restoring sinus rhythm.' },
      { t: 'AF that has resulted in depressed ventricular function, or that aggravates heart failure.', o, a: 0, why: 'Both are on the list for a rhythm control strategy.' },
      { t: 'Permanent AF with a resting heart rate settled below 110 beats/min and no symptoms.', o, a: 1, why: 'In permanent AF a lenient rate-control strategy (resting rate <110) is as effective as strict control and is easier to achieve.' },
      { t: 'A younger patient with symptomatic AF.', o, a: 0, why: 'A rhythm control strategy is more likely to be favoured in younger patients.' }
    ], 'Strategy sorter. Whichever strategy is chosen, anticoagulation still follows the CHA₂DS₂-VASc profile.');
  })();

  /* ------------------------------------------------ complications timing */
  drill('w-timing', [
    { t: 'Pulmonary vein stenosis presenting with dyspnea or hemoptysis.', o: ['Immediately after the procedure', '1–3 days', '10 days to 3 weeks', 'Weeks to months'], a: 3, why: 'Ablation within the pulmonary vein can lead to stenosis, presenting weeks to months after the procedure.' },
    { t: 'Esophageal ulcers can form.', o: ['Immediately after the procedure', '1–3 days', '10 days to 3 weeks', 'Weeks to months'], a: 0, why: 'Esophageal ulcers can form immediately after the procedure and may rarely lead to a fistula.' },
    { t: 'Left atrium–esophageal fistula presenting as endocarditis and stroke.', o: ['Immediately after the procedure', '1–3 days', '10 days to 3 weeks', 'Weeks to months'], a: 2, why: 'The fistula (estimated incidence <0.1%) presents 10 days to 3 weeks after the procedure.' },
    { t: 'Fluid overload with heart failure can emerge.', o: ['Immediately after the procedure', '1–3 days', '10 days to 3 weeks', 'Weeks to months'], a: 1, why: 'Fluid overload with heart failure can emerge 1–3 days after the procedure.' }
  ], 'Stroke, tamponade, phrenic nerve paralysis and femoral bleeding are also listed, without a stated timing.');

  /* ------------------------------------------------ AEF decision */
  drill('w-aef', [
    { t: 'Twelve days after pulmonary vein isolation a patient presents with features of endocarditis, then a stroke. A left atrium–esophageal fistula is suspected. Which test do you order?',
      o: ['Upper endoscopy to look at the esophagus', 'Chest CT with water-soluble oral and IV contrast', 'Treat as routine endocarditis and review in 2 weeks'], a: 1,
      why: 'Diagnosis is by chest CT with water-soluble oral and IV contrast. Endoscopy should be avoided in a suspected fistula because of the risk of air or esophageal fluid embolus, and delayed diagnosis leads to likely death.' },
    { t: 'The CT confirms an atrioesophageal fistula. What is the definitive management?',
      o: ['Prolonged antibiotics alone', 'Emergent surgery for definitive repair', 'Repeat catheter ablation'], a: 1,
      why: 'Definitive repair of the atrioesophageal fistula with emergent surgery is required.' }
  ], 'Choose the next step.');

  /* ------------------------------------------------ beyond pulmonary vein isolation */
  (function () {
    const o = ['Better outcomes reported', 'Not proven to improve outcomes', 'Described as a target, outcome not stated'];
    drill('w-beyond', [
      { t: 'Vein of Marshall ethanol infusion combined with catheter ablation, in persistent AF.', o, a: 0, why: 'The combination had better outcomes than catheter ablation alone in patients with persistent AF.' },
      { t: 'Empiric ablation lines to block conduction across regions of the atria, in unselected patients.', o, a: 1, why: 'Creating empiric lines has not been proven to improve outcomes in unselected patients.' },
      { t: 'Foci outside the pulmonary veins that fire in response to high-dose isoproterenol.', o, a: 2, why: 'These are listed among other ablation targets, without an outcome.' },
      { t: 'Individualized ablation of atrial low-voltage myocardium added to pulmonary vein isolation, in persistent AF.', o, a: 0, why: 'It significantly improved outcomes in patients with persistent AF in one study.' },
      { t: 'Ablation of areas of rapid activity during AF, in unselected patients.', o, a: 1, why: 'It has not been proven to improve outcomes in unselected patients.' }
    ], 'Most targets beyond pulmonary vein isolation have failed to show systematic improvement in randomized trials.');
  })();

  /* ------------------------------------------------ order the pathway to AF */
  (function () {
    const root = $('#w-path .w-body');
    if (!root) return;
    const steps = ['Risk factors converge on atrial tissue', 'Regulation of membrane channels and other proteins is altered', 'Ectopic beats, in particular from pulmonary vein musculature', 'Bouts of rapid ectopy initiate atrial tachycardia or AF', 'Remodeling shortens atrial refractory periods', 'Drivers and functional reentry sustain AF', 'Fibrosis and left atrial enlargement'];
    const order = [4, 2, 6, 0, 3, 5, 1];
    root.innerHTML = '<div class="w-choices" role="group" aria-label="Events to put in order"></div>' +
      '<div class="w-feedback" aria-live="polite"></div>' +
      '<ol data-r="done" style="margin:10px 0 0;padding-left:1.4em"></ol>' +
      '<p style="margin:12px 0 0"><button type="button" class="btn">Start again</button></p>';
    const box = $('.w-choices', root), fb = $('.w-feedback', root), done = $('[data-r="done"]', root), again = $('.btn', root);
    if (!box || !fb || !done || !again) return;
    let at = 0, miss = 0;
    function reset() {
      at = 0; miss = 0; done.innerHTML = '';
      fb.className = 'w-feedback'; fb.textContent = 'Tap the event that comes first.';
      box.innerHTML = order.map((k) => '<button type="button" data-k="' + k + '">' + esc(steps[k]) + '</button>').join('');
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (Number(b.dataset.k) !== at) {
        miss++;
        fb.className = 'w-feedback no';
        fb.textContent = '✕ “' + b.textContent + '” comes later. ' + (at ? 'What follows “' + steps[at - 1] + '”?' : 'Where does the final common pathway begin?');
        return;
      }
      const li = document.createElement('li');
      li.textContent = steps[at]; done.appendChild(li);
      b.remove(); at++;
      fb.className = 'w-feedback ok';
      if (at < steps.length) {
        fb.textContent = '✓ Right. What comes next?';
        if (box.firstChild) box.firstChild.focus({ preventScroll: true });
      } else {
        fb.textContent = '✓ Pathway complete, with ' + miss + (miss === 1 ? ' wrong tap.' : ' wrong taps.') + ' Ectopy triggers AF, remodeling sustains it, and fibrosis and enlargement follow.';
        again.focus({ preventScroll: true });
      }
    });
    again.addEventListener('click', reset);
    reset();
  })();

  /* ------------------------------------------------ 3. cardioversion planner */
  (function () {
    const root = $('#w-cv .w-body');
    if (!root) return;
    const sel = (id, lab, opts) => '<div style="margin:0 0 12px"><label for="' + id + '" style="font-weight:600;font-size:14.5px;display:block;margin-bottom:4px">' + lab + '</label><select class="w-select" id="' + id + '">' +
      opts.map((o) => '<option value="' + o[0] + '">' + esc(o[1]) + '</option>').join('') + '</select></div>';
    root.innerHTML = '<div class="w-grid"><div>' +
      sel('cv-hemo', 'Hemodynamic state', [['stable', 'Stable'], ['unstable', 'Unstable: significant compromise, pulmonary edema or coronary ischemia']]) +
      sel('cv-dur', 'Duration of the AF episode', [['short', '48 h or less (known)'], ['long', 'More than 48 h'], ['unk', 'Unknown']]) +
      sel('cv-risk', 'Thromboembolic risk', [['low', 'Not high risk'], ['high', 'High risk: prior embolic events, rheumatic mitral stenosis, or hypertrophic cardiomyopathy with marked left atrial enlargement']]) +
      sel('cv-dev', 'Left atrial appendage closure device', [['none', 'No device'], ['good', 'Device; TEE shows good position, no device-related thrombus, leak ≤5 mm'], ['bad', 'Device; TEE does not meet those criteria']]) +
      '</div><div class="w-out" aria-live="polite"><b data-r="t" style="display:block;font-size:1.05rem"></b><div data-r="b"></div></div></div>';
    const g = (id) => $('#' + id, root);
    const hemo = g('cv-hemo'), dur = g('cv-dur'), risk = g('cv-risk'), dev = g('cv-dev'), t = $('[data-r="t"]', root), b = $('[data-r="b"]', root);
    if (!hemo || !dur || !risk || !dev || !t || !b) return;
    const twoOptions = [
      'Option 1: anticoagulate continuously for 3 weeks before and a minimum of 4 weeks after cardioversion.',
      'Option 2 (more frequently used): start anticoagulation and perform a TEE or high-resolution cardiac CT to look for left atrial appendage thrombus. If none, cardiovert electrically or pharmacologically and continue anticoagulation for a minimum of 4 weeks.',
      'This applies even in patients considered low risk (CHA₂DS₂-VASc of 0 or 1).',
      'Cardioversion is associated with a substantial risk of recurrence, which may not be symptomatic.',
      'Long-term anticoagulation is decided by the individual stroke risk, commonly with CHA₂DS₂-VASc.'
    ];
    function update() {
      let title, items;
      if (hemo.value === 'unstable') {
        title = 'Emergent cardioversion';
        items = ['Significant hemodynamic compromise, pulmonary edema or evidence of coronary ischemia: emergent cardioversion is recommended.',
          'Electrical: a QRS-synchronous shock, preferably in a sedated patient.',
          'Pharmacologic: intravenous ibutilide (class III), avoided with a baseline prolonged QT interval or severe left ventricular dysfunction because of torsades des pointes.'];
      } else if (dev.value === 'good') {
        title = 'Electrical cardioversion is feasible without oral anticoagulation';
        items = ['Preprocedural TEE shows good device position, no device-related thrombus and a peri-device leak of ≤5 mm.'];
      } else if (dur.value === 'short' && risk.value === 'low') {
        title = 'Cardioversion within 48 h without TEE or cardiac CT is common practice';
        items = ['This applies to patients who have not been anticoagulated, provided they are not at high risk for stroke.',
          'Low-risk patients with occasional episodes can be told to notify their physician when AF occurs so cardioversion is done within 48 h.'];
      } else {
        title = 'Reduce thromboembolic risk before cardioversion';
        items = [];
        if (dur.value === 'short') items.push('The book gives the 48 h shortcut only for patients who are not at high risk, so use the approaches described for AF longer than 48 h or of unknown duration.');
        if (dev.value === 'bad') items.push('The closure-device exemption needs good device position, no device-related thrombus and a leak of ≤5 mm; this patient does not meet it.');
        items = items.concat(twoOptions);
      }
      t.textContent = title;
      b.innerHTML = list(items);
    }
    [hemo, dur, risk, dev].forEach((s) => s.addEventListener('change', update));
    update();
  })();

  /* ------------------------------------------------ 4. rate-control checker */
  (function () {
    const root = $('#w-rate .w-body');
    if (!root) return;
    root.innerHTML = '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="rt-rest">Resting heart rate</label><output id="rt-rest-o" for="rt-rest">90 beats/min</output><input id="rt-rest" type="range" min="40" max="180" step="1" value="90"></div>' +
      '<div class="w-row"><label for="rt-ex">Heart rate with light exertion (walking)</label><output id="rt-ex-o" for="rt-ex">110 beats/min</output><input id="rt-ex" type="range" min="50" max="200" step="1" value="110"></div>' +
      '<label class="w-check"><input type="checkbox" id="rt-sym"><span>Symptoms, for example on exertion</span></label>' +
      '<label class="w-check"><input type="checkbox" id="rt-lv" checked><span>Ventricular function is normal</span></label>' +
      '<label class="w-check"><input type="checkbox" id="rt-perm"><span>Permanent AF</span></label>' +
      '</div><div class="w-out" aria-live="polite"><b data-r="t" style="display:block;font-size:1.05rem"></b><div data-r="b"></div></div></div>';
    const rest = $('#rt-rest', root), ex = $('#rt-ex', root), sym = $('#rt-sym', root), lv = $('#rt-lv', root), perm = $('#rt-perm', root);
    const ro = $('#rt-rest-o', root), eo = $('#rt-ex-o', root), t = $('[data-r="t"]', root), b = $('[data-r="b"]', root);
    if (!rest || !ex || !sym || !lv || !perm || !ro || !eo || !t || !b) return;
    function update() {
      const r = num(rest.value, 40, 180, 90);
      if (num(ex.value, 50, 200, 110) < r) ex.value = String(r);   // exertion is not slower than rest
      const e = num(ex.value, 50, 200, 110);
      ro.textContent = r + ' beats/min'; eo.textContent = e + ' beats/min';
      let title, items = [];
      if (r < 80 && e < 100) {
        title = 'Adequate rate control';
        items.push('Resting rate <80 beats/min that rises to <100 beats/min with light exertion.');
        if (sym.checked) items.push('But exertion-related symptoms are often an indication of inadequate rate control: assess the rate with exertion and adjust medications accordingly.');
      } else if (r <= 110 && lv.checked && !sym.checked) {
        title = 'Acceptable: no symptoms, normal ventricular function';
        items.push('If the ventricular rate is difficult to slow, a resting rate of up to 110 beats/min is acceptable provided it causes no symptoms and ventricular function is normal.');
        items.push('Periodic assessment of ventricular function is warranted because some patients develop tachycardia-induced cardiomyopathy.');
        if (perm.checked && r < 110) items.push('In permanent AF a lenient strategy (resting rate <110) is as effective as strict control for cardiovascular death, heart failure hospitalization, stroke, systemic embolism, bleeding and life-threatening arrhythmic events, and is easier to achieve.');
      } else {
        title = 'Rate control is not adequate';
        if (sym.checked) items.push('Exertion-related symptoms are often an indication of inadequate rate control.');
        if (r > 110) items.push('A resting rate above 110 beats/min is beyond the acceptable lenient limit.');
        if (!lv.checked) items.push('The lenient allowance requires normal ventricular function.');
        items.push('Assess the rate with exertion and adjust medications. If adequate control is difficult, consider restoring sinus rhythm; AV junction ablation with a permanent pacemaker (“ablate and pace”) reliably controls rate.');
      }
      t.textContent = title;
      b.innerHTML = list(items);
    }
    [rest, ex, sym, lv, perm].forEach((c) => c.addEventListener('input', update));
    [sym, lv, perm].forEach((c) => c.addEventListener('change', update));
    update();
  })();

  /* ------------------------------------------------ 5. CHA₂DS₂-VASc and HAS-BLED */
  (function () {
    const root = $('#w-score .w-body');
    if (!root) return;
    const cha = [['chf', 'Congestive heart failure', 1], ['htn', 'Hypertension', 1], ['dm', 'Diabetes mellitus', 1], ['str', 'Prior stroke or TIA', 2], ['vasc', 'Vascular disease', 1], ['sex', 'Sex category (F)', 1]];
    const bled = [['b-htn', 'Hypertension', 1], ['b-ren', 'Abnormal renal function', 1], ['b-liv', 'Abnormal liver function', 1], ['b-str', 'Stroke history', 1], ['b-bld', 'Bleeding diathesis', 1], ['b-inr', 'Labile INR (on warfarin)', 1], ['b-eld', 'Elderly (age >65)', 1], ['b-drg', 'Drugs that predispose to bleeding', 1], ['b-alc', 'Alcohol', 1]];
    const strokeEst = [null, 1.3, 2.2, 3.3, 4.0, 6.7, 9.8], bleedEst = [null, 1.0, 1.9, 3.7, 8.7, 12.5, 15.0];
    const chk = (a, p) => '<label class="w-check"><input type="checkbox" id="' + p + a[0] + '"><span>' + esc(a[1]) + ' (' + a[2] + ')</span></label>';
    root.innerHTML = '<div class="w-grid"><div><h4 style="margin:0 0 6px">CHA<sub>2</sub>DS<sub>2</sub>-VASc</h4>' +
      cha.map((a) => chk(a, 'sc-')).join('') +
      '<div style="margin:6px 0 4px"><label for="sc-age" style="font-weight:600;font-size:14.5px;display:block;margin-bottom:4px">Age</label><select class="w-select" id="sc-age"><option value="0">Under 65 years (0)</option><option value="1">65–74 years (1)</option><option value="2">75 years or over (2)</option></select></div>' +
      '<p class="w-note">Age is scored once. These are the corrected age bands; Figure 258-3 prints &gt;65 and &gt;75.</p></div>' +
      '<div><h4 style="margin:0 0 6px">HAS-BLED</h4>' + bled.map((a) => chk(a, 'sc-')).join('') + '</div></div>' +
      '<div class="w-grid" style="margin-top:14px"><div class="w-out" aria-live="polite"><span class="w-big" data-r="cs">0</span> <b>CHA<sub>2</sub>DS<sub>2</sub>-VASc</b><div data-r="ct" style="margin-top:4px"></div></div>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" data-r="hs">0</span> <b>HAS-BLED</b><div data-r="ht" style="margin-top:4px"></div></div></div>' +
      '<p class="w-note" data-r="cmp" style="margin-top:10px"></p>';
    const cs = $('[data-r="cs"]', root), ct = $('[data-r="ct"]', root), hs = $('[data-r="hs"]', root), ht = $('[data-r="ht"]', root), cm = $('[data-r="cmp"]', root), age = $('#sc-age', root);
    if (!cs || !ct || !hs || !ht || !cm || !age) return;
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    function update() {
      let c = num(age.value, 0, 2, 0), only = null, n = c > 0 ? 1 : 0;
      cha.forEach((a) => { const el = $('#sc-' + a[0], root); if (el && el.checked) { c += a[2]; n++; only = a[0]; } });
      let h = 0;
      bled.forEach((a) => { const el = $('#sc-' + a[0], root); if (el && el.checked) h += a[2]; });
      cs.textContent = String(c); hs.textContent = String(h);
      let m;
      if (c === 0) m = 'Below the book’s threshold of ≥1.';
      else if (c === 1 && n === 1 && only === 'sex') m = 'The lone risk factor is female sex: the book does not recommend anticoagulation on this alone.';
      else {
        const sexBox = $('#sc-sex', root), v = c - (sexBox && sexBox.checked ? 1 : 0);
        m = 'Book: a score of ≥1 (not from female sex alone) means anticoagulation is recommended if stroke risk outweighs bleeding risk. 2023 US guideline (see the correction): ' +
          (v >= 2 ? 'recommended (Class 1).' : 'reasonable (Class 2a).');
      }
      if (c >= 1 && c <= 6) m += ' Annual stroke risk ≈ ' + strokeEst[c].toFixed(1) + '% (read from Figure 258-3).';
      else if (c > 6) m += ' Above the plotted range; the book says annual stroke risk may be as high as nearly 20% without anticoagulation.';
      ct.textContent = m;
      let hm;
      if (h === 0) hm = 'No bleeding criteria ticked.';
      else if (h <= 6) hm = 'Annual major bleeding rate ≈ ' + bleedEst[h].toFixed(1) + '% (read from Figure 258-3).';
      else hm = 'Above the plotted range (the chart stops at 6).';
      ht.textContent = hm;
      cm.textContent = 'Percentages are read from the bar chart and are approximate.';
    }
    boxes.forEach((x) => x.addEventListener('change', update));
    age.addEventListener('change', update);
    update();
  })();

  /* ------------------------------------------------ 6. DOAC dose */
  (function () {
    const root = $('#w-doac .w-body');
    if (!root) return;
    const drugs = ['Dabigatran', 'Rivaroxaban', 'Apixaban', 'Edoxaban'];
    let cur = 2;
    const nf = (id, lab, v, lo, hi, st) => '<div style="margin:0 0 10px"><label for="' + id + '" style="font-weight:600;font-size:14.5px;display:block;margin-bottom:4px">' + lab + '</label><input class="w-input" type="number" inputmode="decimal" id="' + id + '" value="' + v + '" min="' + lo + '" max="' + hi + '" step="' + st + '"></div>';
    root.innerHTML = '<div class="w-choices" role="group" aria-label="Agent">' + drugs.map((d, k) => '<button type="button" data-k="' + k + '" aria-pressed="' + (k === cur) + '">' + d + '</button>').join('') + '</div>' +
      '<div class="w-grid"><div>' + nf('dc-age', 'Age (years)', 70, 18, 110, 1) + nf('dc-wt', 'Body weight (kg)', 80, 30, 200, 1) + nf('dc-cr', 'Serum creatinine (mg/dL)', 1.0, 0.3, 15, 0.1) + nf('dc-cl', 'Creatinine clearance (mL/min)', 80, 5, 200, 1) +
      '<label class="w-check"><input type="checkbox" id="dc-ver"><span>Concomitant verapamil</span></label>' +
      '<label class="w-check"><input type="checkbox" id="dc-ble"><span>Increased bleeding risk</span></label>' +
      '<label class="w-check"><input type="checkbox" id="dc-int"><span>Concomitant dronedarone, cyclosporine, erythromycin or ketoconazole</span></label></div>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" data-r="d"></span><div data-r="b" style="margin-top:6px"></div></div></div>';
    const age = $('#dc-age', root), wt = $('#dc-wt', root), cr = $('#dc-cr', root), cl = $('#dc-cl', root), ver = $('#dc-ver', root), ble = $('#dc-ble', root), itx = $('#dc-int', root);
    const d = $('[data-r="d"]', root), b = $('[data-r="b"]', root), bar = $('.w-choices', root);
    if (!age || !wt || !cr || !cl || !ver || !ble || !itx || !d || !b || !bar) return;
    function update() {
      const need = [[age], [cl], [age, wt, cr], [wt, cl]][cur];
      if (need.some((x) => !(parseFloat(x.value) > 0))) {
        d.textContent = 'Enter the values';
        b.innerHTML = list(['This agent needs: ' + [['age'], ['creatinine clearance'], ['age', 'body weight', 'serum creatinine'], ['body weight', 'creatinine clearance']][cur].join(', ') + '.']);
        return;
      }
      const a = parseFloat(age.value), w = parseFloat(wt.value), c = parseFloat(cr.value), k = parseFloat(cl.value);
      let dose = '', why = [];
      if (cur === 0) {
        const hit = [];
        if (a >= 80) hit.push('age ≥80 years');
        if (ver.checked) hit.push('concomitant verapamil');
        if (ble.checked) hit.push('increased bleeding risk');
        dose = hit.length ? '110 mg bid' : '150 mg bid';
        why = hit.length ? ['Reduced dose because of: ' + hit.join(', ') + '.'] : ['Standard dose: none of age ≥80, verapamil or increased bleeding risk.'];
        why.push('The text adds that dabigatran is renally excreted and needs dose adjustment for modest renal impairment; the table prints no creatinine clearance cut-off for it.');
      } else if (cur === 1) {
        if (k >= 15 && k < 50) { dose = '15 mg qd'; why = ['Reduced dose: creatinine clearance 15–49 mL/min.']; }
        else if (k >= 50) { dose = '20 mg qd'; why = ['Standard dose: creatinine clearance is above the 15–49 mL/min range.']; }
        else { dose = 'Not in Table 258-2'; why = ['The table gives no dose for a creatinine clearance below 15 mL/min.']; }
      } else if (cur === 2) {
        const hit = [];
        if (a >= 80) hit.push('age ≥80 years');
        if (w <= 60) hit.push('body weight ≤60 kg');
        if (c >= 1.5) hit.push('serum creatinine ≥1.5 mg/dL');
        dose = hit.length >= 2 ? '2.5 mg bid' : '5 mg bid';
        why = ['Criteria met: ' + hit.length + ' of 3' + (hit.length ? ' (' + hit.join(', ') + ')' : '') + '. At least 2 of 3 are needed to reduce the dose.'];
      } else {
        const hit = [];
        if (k >= 30 && k <= 50) hit.push('creatinine clearance 30–50 mL/min');
        if (w <= 60) hit.push('body weight ≤60 kg');
        if (itx.checked) hit.push('concomitant dronedarone, cyclosporine, erythromycin or ketoconazole');
        dose = k < 30 ? 'Not in Table 258-2' : hit.length ? '30 mg qd' : '60 mg qd';
        why = hit.length ? ['Reduced dose because of: ' + hit.join(', ') + '.'] : ['Standard dose: none of the reduction criteria is present.'];
        if (k < 30) why = ['The table gives no edoxaban dose for a creatinine clearance below 30 mL/min.'];
      }
      d.textContent = dose;
      b.innerHTML = list(why);
    }
    bar.addEventListener('click', (e) => {
      const x = e.target.closest('button[data-k]');
      if (!x) return;
      cur = Number(x.dataset.k);
      Array.from(bar.children).forEach((y) => y.setAttribute('aria-pressed', y === x ? 'true' : 'false'));
      update();
    });
    [age, wt, cr, cl].forEach((x) => x.addEventListener('input', update));
    [ver, ble, itx].forEach((x) => x.addEventListener('change', update));
    update();
  })();

  /* ------------------------------------------------ 7. antiarrhythmic matrix */
  (function () {
    const root = $('#w-aad .w-body');
    if (!root) return;
    const profiles = ['No significant structural heart disease', 'Coronary artery disease', 'Heart failure', 'Long-standing persistent AF'];
    const NS = ['Not stated', 'The book makes no statement for this profile.'];
    const bc = ['Low risk, low efficacy', 'Help control ventricular rate and improve symptoms with a low-risk profile, but have low efficacy for preventing or terminating AF episodes.'];
    const drugsRows = [
      ['Beta blockers, calcium channel blockers', [bc, bc, bc, bc]],
      ['Class I: flecainide, propafenone, disopyramide', [['Option', 'Options for patients without significant structural heart disease.'], ['Avoid', 'Negative inotropic and proarrhythmic effects warrant avoidance in coronary artery disease.'], ['Avoid', 'Negative inotropic and proarrhythmic effects warrant avoidance in heart failure.'], NS]],
      ['Sotalol (class III)', [['Not stated', 'The book describes use in coronary artery disease or structural heart disease; ~3% risk of excessive QT prolongation and torsades des pointes, and many physicians start it in hospital with ECG monitoring.'], ['Can be given', 'Can be given in coronary artery disease; ~3% risk of QT prolongation and torsades.'], ['Not named', 'The book allows it with coronary artery disease or structural heart disease (~3% risk of excessive QT prolongation and torsades) but does not name heart failure.'], NS]],
      ['Dofetilide (class III)', [['Not stated', 'The book describes use in coronary artery disease or structural heart disease; ~3% risk of torsades, and it should be initiated only in a hospital with ECG monitoring.'], ['Can be given', 'Can be given in coronary artery disease; start only in hospital with ECG monitoring.'], ['Not named', 'The book allows it with coronary artery disease or structural heart disease (start only in hospital with ECG monitoring) but does not name heart failure.'], NS]],
      ['Dronedarone', [NS, NS, ['Avoid', 'Increases mortality in patients with heart failure.'], ['Avoid', 'Increases mortality in long-standing persistent AF.']]],
      ['Amiodarone', [['More effective', 'Maintains sinus rhythm in approximately two-thirds of patients, but >40% have toxicity on long-term therapy: monitor skin, liver, lung and thyroid.'], ['Can be given', 'Can be administered in coronary artery disease; monitor for toxicity (>40%).'], ['Can be given', 'Can be administered in heart failure; monitor for toxicity (>40%).'], NS]]
    ];
    let cur = 0;
    root.innerHTML = '<div class="w-choices" role="group" aria-label="Patient profile">' + profiles.map((p, k) => '<button type="button" data-k="' + k + '" aria-pressed="' + (k === 0) + '">' + esc(p) + '</button>').join('') + '</div>' +
      '<div class="aad-list" aria-live="polite"></div>' +
      '<p class="w-note" style="margin-top:10px">These agents have modest efficacy in paroxysmal AF (~30–50% of patients will benefit); amiodarone is more effective.</p>';
    const bar = $('.w-choices', root), out = $('.aad-list', root);
    if (!bar || !out) return;
    function paint() {
      out.innerHTML = drugsRows.map((r) => {
        const v = r[1][cur];
        return '<div class="aad-row"><b>' + esc(r[0]) + '</b><span class="aad-tag">' + esc(v[0]) + '</span><p>' + esc(v[1]) + '</p></div>';
      }).join('');
    }
    bar.addEventListener('click', (e) => {
      const x = e.target.closest('button[data-k]');
      if (!x) return;
      cur = Number(x.dataset.k);
      Array.from(bar.children).forEach((y) => y.setAttribute('aria-pressed', y === x ? 'true' : 'false'));
      paint();
    });
    paint();
  })();

  /* ------------------------------------------------ 8. electroporation thresholds */
  (function () {
    const root = $('#w-pfa .w-body');
    if (!root) return;
    const tissues = [['Myocardium', 375], ['Red blood cells', 1600], ['Smooth muscle cells', 1600], ['Endothelium', 1750], ['Nerve', 3800]];
    root.innerHTML = '<div class="w-row"><label for="pf-f">Electric field strength</label><output id="pf-o" for="pf-f">0 V/cm</output><input id="pf-f" type="range" min="0" max="4000" step="25" value="0"></div>' +
      '<div class="pfa-list">' + tissues.map((t, k) => '<div class="pfa-row"><b>' + t[0] + '</b><span class="aad-tag" data-s="' + k + '"></span><div class="meter" aria-hidden="true"><i data-m="' + k + '" style="width:0%"></i></div><span class="w-note">threshold ' + (k === 0 ? '375 V/cm (text: 268–375)' : t[1] + ' V/cm') + '</span></div>').join('') + '</div>' +
      '<p class="w-feedback" data-r="sum" aria-live="polite"></p>';
    const f = $('#pf-f', root), o = $('#pf-o', root), sum = $('[data-r="sum"]', root);
    if (!f || !o || !sum) return;
    function update() {
      const v = num(f.value, 0, 4000, 0);
      o.textContent = v + ' V/cm';
      const hit = [], spared = [];
      tissues.forEach((t, k) => {
        const tag = $('[data-s="' + k + '"]', root), m = $('[data-m="' + k + '"]', root);
        if (!tag || !m) return;
        let on = v >= t[1];
        if (k === 0 && v >= 268 && v < 375) { tag.textContent = 'Within threshold range'; on = false; hit.push('Myocardium (threshold range 268–375)'); }
        else { tag.textContent = on ? 'Threshold reached' : 'Below threshold'; (on ? hit : spared).push(t[0]); }
        m.style.width = Math.max(0, Math.min(100, v / t[1] * 100)) + '%';
      });
      sum.className = 'w-feedback ' + (!hit.length ? '' : hit.length < tissues.length ? 'ok' : 'no');
      sum.textContent = 'At ' + v + ' V/cm. Affected: ' + (hit.length ? hit.join(', ') : 'none') + '. Spared: ' + (spared.length ? spared.join(', ') : 'none') + '.';
    }
    f.addEventListener('input', update);
    update();
  })();

  /* ------------------------------------------------ 9. exercise and AF risk (schematic) */
  (function () {
    const root = $('#w-exercise .w-body');
    if (!root) return;
    let sex = 'm';
    root.innerHTML = '<div class="w-choices" role="group" aria-label="Sex"><button type="button" data-s="m" aria-pressed="true">Males</button><button type="button" data-s="f" aria-pressed="false">Females</button></div>' +
      '<div class="w-grid"><div>' +
      '<svg class="w-svg" viewBox="0 0 400 240" role="img" aria-label="Schematic curve of AF risk against amount of exercise">' +
      '<line x1="40" y1="200" x2="380" y2="200" stroke="var(--line-strong)" stroke-width="2"/><line x1="40" y1="20" x2="40" y2="200" stroke="var(--line-strong)" stroke-width="2"/>' +
      '<path id="ex-curve" fill="none" stroke="var(--accent)" stroke-width="3" vector-effect="non-scaling-stroke" d=""/>' +
      '<circle id="ex-dot" r="8" fill="var(--accent)" cx="40" cy="40"/>' +
      '<text x="210" y="232" text-anchor="middle" font-size="20">Amount of exercise →</text>' +
      '<text x="14" y="110" text-anchor="middle" font-size="20" transform="rotate(-90 14 110)">AF risk →</text></svg></div>' +
      '<div><div class="w-row"><label for="ex-s">Amount of exercise</label><output id="ex-o" for="ex-s">Sedentary</output><input id="ex-s" type="range" min="0" max="100" step="1" value="0"></div>' +
      '<div class="w-out" aria-live="polite"><b data-r="t"></b><p data-r="b" style="margin:4px 0 0"></p></div></div></div>';
    const bar = $('.w-choices', root), curve = $('#ex-curve', root), dot = $('#ex-dot', root), s = $('#ex-s', root), o = $('#ex-o', root), t = $('[data-r="t"]', root), b = $('[data-r="b"]', root);
    if (!bar || !curve || !dot || !s || !o || !t || !b) return;
    const X = (u) => 40 + 340 * u;
    const Y = (u) => (sex === 'm' ? 40 + 150 * (1 - Math.pow(2 * u - 1, 2)) : 40 + 150 * u);
    function update() {
      const v = num(s.value, 0, 100, 0), u = v / 100;
      let d = '';
      for (let k = 0; k <= 40; k++) d += (k ? ' L' : 'M') + X(k / 40).toFixed(1) + ' ' + Y(k / 40).toFixed(1);
      curve.setAttribute('d', d);
      dot.setAttribute('cx', X(u).toFixed(1)); dot.setAttribute('cy', Y(u).toFixed(1));
      if (sex === 'm') {
        if (v < 25) { o.textContent = 'Sedentary'; t.textContent = 'High AF risk'; b.textContent = 'In males AF risk is high among those with sedentary lifestyles.'; }
        else if (v <= 75) { o.textContent = 'Moderate'; t.textContent = 'Lower AF risk'; b.textContent = 'Moderate exercise appears to confer a lower risk of AF.'; }
        else { o.textContent = 'Extensive endurance'; t.textContent = 'High AF risk'; b.textContent = 'In males AF risk is also high among those who participate extensively in endurance athletics such as long-distance running or cycling.'; }
      } else {
        o.textContent = v < 25 ? 'Low' : v <= 75 ? 'Moderate' : 'High';
        t.textContent = 'Risk keeps falling';
        b.textContent = 'In females a linear relationship exists: the risk of AF decreases continuously with increasing exercise activity.';
      }
    }
    bar.addEventListener('click', (e) => {
      const x = e.target.closest('button[data-s]');
      if (!x) return;
      sex = x.dataset.s === 'f' ? 'f' : 'm';
      Array.from(bar.children).forEach((y) => y.setAttribute('aria-pressed', y === x ? 'true' : 'false'));
      update();
    });
    s.addEventListener('input', update);
    update();
  })();
});
