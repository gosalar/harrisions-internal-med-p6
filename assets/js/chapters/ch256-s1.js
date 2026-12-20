/* Widgets for ch256-s1: Paroxysmal Supraventricular Tachycardias.
   Every number and rule comes from the chapter text on the page. */
Site.ready(() => {
  'use strict';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  /* ------------------------------------------------------------------
     Generic "choose the next step" walkthrough (three widgets use it)
  ------------------------------------------------------------------ */
  function walk(id, items, doneText) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items || !items.length) return;
    let i = 0;
    let score = 0;
    let locked = false;

    const prog = el('p', 'lead-label');
    const q = el('p', 'w-q');
    const opts = el('div', 'w-choices');
    opts.setAttribute('role', 'group');
    opts.setAttribute('aria-label', 'Choose one answer');
    const fb = el('div', 'w-feedback');
    fb.setAttribute('aria-live', 'polite');
    fb.hidden = true;
    const nav = el('div', 'w-nav');
    const next = el('button', 'btn primary', 'Next');
    next.type = 'button';
    next.hidden = true;
    nav.appendChild(next);
    const meter = el('div', 'meter');
    meter.appendChild(el('i'));
    root.textContent = '';
    [prog, meter, q, opts, fb, nav].forEach((n) => root.appendChild(n));

    function show() {
      const it = items[i];
      locked = false;
      prog.textContent = 'Step ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      const bar = meter.querySelector('i');
      if (bar) bar.style.width = Math.max(0, Math.min(100, (i / items.length) * 100)) + '%';
      q.textContent = it.q;
      opts.textContent = '';
      fb.hidden = true;
      fb.className = 'w-feedback';
      next.hidden = true;
      next.textContent = i === items.length - 1 ? 'Finish' : 'Next';
      it.o.forEach((text, k) => {
        const b = el('button', '', text);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => pick(k, b));
        opts.appendChild(b);
      });
    }

    function pick(k, btn) {
      if (locked) return;
      locked = true;
      const it = items[i];
      const ok = k === it.a;
      if (ok) score += 1;
      Array.from(opts.children).forEach((b, n) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        b.disabled = true;
        if (n === it.a) b.textContent = '✓ ' + it.o[n];
        else if (b === btn) b.textContent = '✕ ' + it.o[n];
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + it.why;
      next.hidden = false;
      prog.textContent = 'Step ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
    }

    function finish() {
      prog.textContent = 'Finished · score ' + score + ' of ' + items.length;
      const bar = meter.querySelector('i');
      if (bar) bar.style.width = '100%';
      q.textContent = doneText + ' You scored ' + score + ' of ' + items.length + '.';
      opts.textContent = '';
      fb.hidden = true;
      next.hidden = false;
      next.textContent = 'Start again';
      next.dataset.mode = 'restart';
    }

    next.addEventListener('click', () => {
      if (next.dataset.mode === 'restart') {
        next.dataset.mode = '';
        i = 0;
        score = 0;
        show();
        return;
      }
      if (i >= items.length - 1) { finish(); return; }
      i += 1;
      show();
    });

    show();
  }

  /* ---------------------------- W1: where is the pathway? ---------------------------- */
  walk('w-ap-location', [
    {
      q: 'Sinus rhythm shows a short P-R interval, a slurred QRS start, and delta waves that are negative in leads III and aVF, mimicking inferior wall infarction. Where is the pathway?',
      o: ['Right free wall', 'The diaphragmatic surface of the heart, typically paraseptal', 'Left free wall', 'Between the His bundle and the ventricular septum'],
      a: 1,
      why: 'Preexcitation from an AP at the diaphragmatic surface, typically in the paraseptal region, produces delta waves that are negative in leads III and aVF and mimic the Q waves of inferior wall infarction.'
    },
    {
      q: 'Lead V1 has a left bundle branch block–like configuration and preexcitation is marked. Which pathways produce this?',
      o: ['Left-sided pathways', 'Right-sided pathways', 'Fasciculoventricular connections', 'Concealed pathways'],
      a: 1,
      why: 'Right-sided pathways preexcite the right ventricle, giving a left bundle branch block–like V1, and often create marked preexcitation because the AP lies relatively close to the sinus node.'
    },
    {
      q: 'Lead V1 looks like right bundle branch block and aVL has a negative delta wave that mimics lateral wall infarction. Which side is the pathway?',
      o: ['Right-sided', 'Left-sided', 'Posteroseptal at the diaphragmatic surface', 'Atriofascicular'],
      a: 1,
      why: 'Left-sided pathways preexcite the left ventricle and may give a right bundle branch–like V1 and a negative delta wave in aVL, indicating initial depolarization of the lateral left ventricle.'
    },
    {
      q: 'A patient has an AP on the left free wall, yet the 12-lead ECG in sinus rhythm shows little or no preexcitation. Why?',
      o: ['Left free wall pathways cannot conduct antegrade', 'The relatively large distance between the sinus node and a left free wall AP', 'The AV node always conducts faster than any AP', 'Left-sided pathways are always concealed'],
      a: 1,
      why: 'Because of the relatively large distance between the sinus node and left free wall APs, preexcitation may be minimal or absent on 12-lead ECG.'
    },
    {
      q: 'Which location is the most frequent for an accessory pathway?',
      o: ['Anteroseptal', 'Right free wall', 'Posteroseptal', 'Between the left atrium and the free wall of the left ventricle'],
      a: 3,
      why: 'APs occur most frequently between the left atrium and free wall of the left ventricle, followed by posteroseptal, right free wall, and anteroseptal locations.'
    },
    {
      q: 'A wide-complex tachycardia with a left bundle branch block configuration is caused by a connection that probably represents a duplicate AV node and His-Purkinje system running from the right atrium to a fascicle of the right bundle branch. What is it called?',
      o: ['Fasciculoventricular connection', 'Concealed accessory pathway', 'Atriofascicular pathway (Mahaim fibers)', 'Slow AV nodal pathway'],
      a: 2,
      why: 'Atriofascicular pathways, also known as Mahaim fibers, connect the right atrium to fascicles of the right bundle branch and produce a wide-complex tachycardia with a left bundle branch block configuration. Fasciculoventricular connections cause preexcitation but not arrhythmia.'
    }
  ], 'You have placed the pathway from the ECG clues.');

  /* ---------------------------- W5: preexcitation management ---------------------------- */
  walk('w-mgmt', [
    {
      q: 'An adult with preexcitation has symptoms of arrhythmia. What does the chapter recommend to find out whether the pathway can support dangerously rapid rates if AF occurred?',
      o: ['Routine follow-up without therapy', 'An invasive electrophysiology study, usually combined with potentially curative catheter ablation', 'Ambulatory monitoring alone', 'A trial of intravenous verapamil'],
      a: 1,
      why: 'An invasive electrophysiology study is recommended to assess whether the pathway can support dangerously rapid heart rates if AF were to occur, and it is usually combined with potentially curative catheter ablation.'
    },
    {
      q: 'An adult pilot has preexcitation on an ECG but has never had arrhythmia symptoms. What is usually advised?',
      o: ['Electrophysiology study', 'No evaluation under any circumstances', 'Oral verapamil daily', 'Intravenous adenosine'],
      a: 0,
      why: 'Electrophysiology study is usually advised for people in occupations for which an arrhythmia would place them or others at risk, such as police, military, and pilots.'
    },
    {
      q: 'An asymptomatic adult in a low-risk occupation has preexcitation and does not want an evaluation for risk. What is reasonable?',
      o: ['Immediate catheter ablation', 'Routine follow-up without therapy', 'Intravenous procainamide', 'Lifelong flecainide'],
      a: 1,
      why: 'Routine follow-up without therapy is reasonable in others. For adults with preexcitation and no symptoms, sudden death risk is estimated at 1 per 1000 patient-years.'
    },
    {
      q: 'On exercise, preexcitation disappears abruptly at a physiologic heart rate. How reliable is that as reassurance?',
      o: ['It proves the pathway is safe', 'It is consistent with a low-risk pathway, but not completely reliable', 'It proves the pathway is dangerous', 'It means the pathway is concealed'],
      a: 1,
      why: 'Ambulatory monitoring or exercise testing looks for abrupt loss of conduction at physiologic heart rates consistent with a low-risk pathway, but this is not completely reliable.'
    },
    {
      q: 'Preexcitation fades gradually as sympathetic tone rises. Does this show the pathway is low risk?',
      o: ['Yes, gradual loss is the best sign of low risk', 'No, it can occur as AV nodal conduction time shortens, so rapid antegrade AP conduction is not excluded', 'Yes, but only in children', 'No, because it proves antidromic tachycardia'],
      a: 1,
      why: 'Gradual loss of AP conduction with increased sympathetic tone does not reliably indicate low risk, since it can occur as AV nodal conduction time shortens.'
    },
    {
      q: 'A patient with a concealed AP has occasional episodes of orthodromic AVRT. How is chronic therapy chosen?',
      o: ['Always by immediate ablation of the AV node', 'Guided by symptoms and frequency of events; vagal maneuvers or a dose of beta blocker, verapamil, or diltiazem at onset may terminate episodes', 'By avoiding all AV nodal–blocking agents', 'By prescribing intravenous amiodarone'],
      a: 1,
      why: 'For concealed or known low-risk APs causing orthodromic AVRT, therapy is guided by symptoms and frequency. Chronic therapy with these agents or flecainide can reduce the frequency of episodes in some patients.'
    },
    {
      q: 'Before catheter ablation of an AP, which locations carry a higher risk of AV block?',
      o: ['Left free wall', 'Right free wall', 'Anteroseptal or mid-septal, near the AV node and/or His bundle', 'The coronary sinus'],
      a: 2,
      why: 'The risk of AV block is higher when the AP is located near the AV node and/or His bundle, in the so-called anteroseptal or mid-septal locations.'
    },
    {
      q: 'Why is an echocardiogram reasonable in a patient with newly found preexcitation?',
      o: ['To measure the delta wave', 'To exclude Ebstein’s anomaly, forms of hypertrophic cardiomyopathy associated with APs, or tachycardia-mediated cardiomyopathy', 'To terminate the tachycardia', 'To replace the electrophysiology study'],
      a: 1,
      why: 'Examination should focus on excluding underlying heart disease, and an echocardiogram is reasonable to exclude those conditions.'
    }
  ], 'You have worked through the management decisions for accessory pathways.');

  /* ---------------------------- W6: PSVT treatment walkthrough ---------------------------- */
  walk('w-psvt-walk', [
    {
      q: 'A patient has a regular narrow-complex tachycardia with hypotension and unconsciousness. What is the first treatment?',
      o: ['Intravenous verapamil', 'QRS-synchronous direct current cardioversion', 'Carotid sinus massage', 'Oral beta blocker'],
      a: 1,
      why: 'With hypotension and unconsciousness or respiratory distress, QRS-synchronous direct current cardioversion is warranted, although it is rarely needed because intravenous adenosine works promptly in most situations.'
    },
    {
      q: 'The patient is stable, cooperative, and has a regular narrow-complex tachycardia. Which step comes first?',
      o: ['A Valsalva maneuver (carotid sinus massage is also reasonable if carotid disease risk is low)', 'Intravenous amiodarone', 'Catheter ablation now', 'Intravenous procainamide'],
      a: 0,
      why: 'Most PSVTs depend on AV nodal conduction and respond to sympatholytic and vagotonic maneuvers. A Valsalva maneuver should be attempted in cooperative individuals; carotid sinus massage is reasonable if there are no carotid bruits and no prior stroke.'
    },
    {
      q: 'Vagal maneuvers fail. What terminates the vast majority of PSVT episodes?',
      o: ['Intravenous adenosine, by transiently blocking conduction in the AV node', 'Oral flecainide', 'Intravenous ibutilide', 'Waiting for sympathetic tone to rise'],
      a: 0,
      why: 'If vagal maneuvers fail or cannot be performed, intravenous adenosine will terminate the vast majority of PSVT episodes by transiently blocking conduction in the AV node.'
    },
    {
      q: 'The patient has WPW syndrome and you are about to give adenosine. What is the caution?',
      o: ['None; adenosine is safest in WPW', 'Adenosine precipitates AF in up to 15% of patients, so it must be used cautiously because AF may produce hemodynamic instability in WPW', 'Adenosine always causes complete heart block in WPW', 'Adenosine must be replaced by oral verapamil'],
      a: 1,
      why: 'Adenosine precipitates AF, which is usually brief, in up to 15% of patients, so it should be used cautiously in patients with WPW syndrome.'
    },
    {
      q: 'While AV block is produced, the tachycardia slows only transiently and ongoing P waves are exposed. What is the mechanism?',
      o: ['AV nodal reentry', 'Orthodromic AV reentry', 'Atrial tachycardia or atrial flutter', 'Junctional ectopic tachycardia'],
      a: 2,
      why: 'AV block with only transient slowing of tachycardia may expose ongoing P waves, indicating AT or atrial flutter as the mechanism. AV nodal reentry and orthodromic AV reentry depend on the AV node and usually terminate.'
    },
    {
      q: 'A stable patient has a regular wide-complex tachycardia and the diagnosis is unclear. How should it be managed?',
      o: ['As ventricular tachycardia until proven otherwise; a trial of intravenous adenosine is reasonable if regular and stable', 'As PSVT with aberrancy, with oral verapamil', 'With no monitoring', 'With intravenous diltiazem'],
      a: 0,
      why: 'Ventricular tachycardia, PSVT with bundle branch block aberrancy, and preexcited tachycardia should be managed as ventricular tachycardia until proven otherwise. If regular and stable, a trial of intravenous adenosine is reasonable.'
    },
    {
      q: 'A very irregular wide-complex tachycardia with bizarre, beat-to-beat changing QRS complexes is most likely preexcited AF or flutter. Treatment?',
      o: ['Intravenous verapamil', 'Intravenous adenosine', 'Cardioversion, intravenous procainamide, or ibutilide', 'Intravenous beta blocker'],
      a: 2,
      why: 'Very irregular wide-complex tachycardia is most likely preexcited AF or flutter and should be managed with cardioversion, intravenous procainamide, or ibutilide.'
    },
    {
      q: 'Between episodes, a patient has recurrent PSVT. What do most such patients become candidates for?',
      o: ['Catheter ablation', 'No treatment ever', 'Intravenous amiodarone at home', 'Carotid sinus massage daily'],
      a: 0,
      why: 'For management of PSVT outside of the acute setting, most patients with recurrent episodes are candidates for catheter ablation.'
    }
  ], 'You have followed the acute treatment pathway from instability to ablation.');

  /* ---------------------------- W2: name the tachycardia ---------------------------- */
  (function mechanism() {
    const root = document.querySelector('#w-mechanism .w-body');
    if (!root) return;
    const MECH = [
      'AV nodal reentry tachycardia (AVNRT)',
      'Junctional ectopic tachycardia (JET)',
      'Accelerated junctional rhythm',
      'Orthodromic AV reciprocating tachycardia',
      'Permanent junctional reciprocating tachycardia (PJRT)',
      'Antidromic AV reciprocating tachycardia',
      'Preexcited atrial fibrillation',
      'Atriofascicular (Mahaim) tachycardia'
    ];
    const CLUES = [
      { c: 'Narrow-complex tachycardia; the P wave sits at the end of the QRS as a pseudo-r′ in V1 and pseudo-S waves in leads II, III, and aVF.', a: 0, why: 'In typical AVNRT atrial and ventricular activation occur at about the same time, so the P wave is inscribed during, slightly before, or slightly after the QRS.' },
      { c: 'Narrow QRS tachycardia with ventriculoatrial block and AV dissociation, in a child in the perioperative period after surgery for congenital heart disease.', a: 1, why: 'JET is due to automaticity within the AV node and is more frequent as an incessant tachycardia in children, often perioperatively.' },
      { c: 'Junctional automatic rhythm of 50 to 100 beats/min that starts with gradual acceleration; VA conduction makes it resemble AVNRT at a slow rate.', a: 2, why: 'This is accelerated junctional rhythm; it usually does not require specific therapy.' },
      { c: 'Narrow QRS tachycardia; R-P interval shorter than the P-R interval; P waves always follow the QRS, in the ST segment; preexcitation is seen in sinus rhythm if the pathway also allows anterograde conduction.', a: 3, why: 'Orthodromic AVRT: antegrade over the AV node, retrograde over the AP, so the ventricles are activated before the atria and the P wave can never be simultaneous with a narrow QRS.' },
      { c: 'Long R-P tachycardia with negative P waves in II, III, and aVF from a septal pathway that conducts extremely slowly retrograde; nearly incessant, with tachycardia-induced cardiomyopathy.', a: 4, why: 'Slow AP conduction facilitates reentry and leads to nearly incessant tachycardia known as PJRT.' },
      { c: 'Regular wide-complex tachycardia, often indistinguishable from monomorphic ventricular tachycardia; preexcitation is present in sinus rhythm.', a: 5, why: 'In antidromic AVRT activation passes atrium to ventricle via the AP, so the wide QRS is produced entirely over the AP.' },
      { c: 'Very irregular wide-complex rhythm, bizarre beat-to-beat QRS changes; the shortest R-R intervals are below 250 ms.', a: 6, why: 'Preexcited AF presents as a wide-complex, very irregular rhythm; minimum R-to-R intervals of less than 250 ms carry a higher risk of ventricular fibrillation and sudden death.' },
      { c: 'Wide-complex tachycardia with a left bundle branch block configuration from a connection between the right atrium and fascicles of the right bundle branch.', a: 7, why: 'Atriofascicular pathways (Mahaim fibers) probably represent a duplicate AV node and His-Purkinje system.' }
    ];
    root.textContent = '';
    const note = el('p', 'w-note', 'Choose a mechanism for each clue, then press Check. The first answer does not have to be right; read the reason.');
    root.appendChild(note);
    const list = el('div', 'mech-list');
    const selects = [];
    CLUES.forEach((cl, n) => {
      const row = el('div', 'mech-row');
      row.appendChild(el('p', 'mech-clue', (n + 1) + '. ' + cl.c));
      const sel = document.createElement('select');
      sel.className = 'w-select';
      sel.id = 'mech-sel-' + n;
      sel.setAttribute('aria-label', 'Mechanism for clue ' + (n + 1));
      const ph = el('option', '', 'Choose…');
      ph.value = '';
      sel.appendChild(ph);
      MECH.forEach((m, k) => {
        const o = el('option', '', m);
        o.value = String(k);
        sel.appendChild(o);
      });
      row.appendChild(sel);
      const fb = el('p', 'mech-fb');
      fb.hidden = true;
      row.appendChild(fb);
      list.appendChild(row);
      selects.push({ sel, fb, row, cl });
    });
    root.appendChild(list);
    const bar = el('div', 'w-nav');
    const check = el('button', 'btn primary', 'Check answers');
    check.type = 'button';
    const reset = el('button', 'btn', 'Clear');
    reset.type = 'button';
    const result = el('p', 'mech-score');
    result.setAttribute('aria-live', 'polite');
    bar.appendChild(check);
    bar.appendChild(reset);
    root.appendChild(bar);
    root.appendChild(result);

    check.addEventListener('click', () => {
      let right = 0;
      let answered = 0;
      selects.forEach((s) => {
        const v = s.sel.value;
        s.fb.hidden = false;
        if (v === '') {
          s.fb.className = 'mech-fb';
          s.fb.textContent = 'Not answered yet.';
          return;
        }
        answered += 1;
        const ok = Number(v) === s.cl.a;
        if (ok) right += 1;
        s.fb.className = 'mech-fb ' + (ok ? 'ok' : 'no');
        s.fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite; the answer is ' + MECH[s.cl.a] + '. ') + s.cl.why;
      });
      result.textContent = answered === 0
        ? 'Choose at least one mechanism first.'
        : right + ' of ' + CLUES.length + ' correct' + (answered < CLUES.length ? ' (' + (CLUES.length - answered) + ' not answered)' : '') + '.';
    });
    reset.addEventListener('click', () => {
      selects.forEach((s) => { s.sel.value = ''; s.fb.hidden = true; s.fb.textContent = ''; });
      result.textContent = '';
    });
  })();

  /* ---------------------------- W3: R-R interval in preexcited AF ---------------------------- */
  (function rr() {
    const root = document.querySelector('#w-rr .w-body');
    if (!root) return;
    const W = 900;
    const X0 = 80;
    const PX = 1.75; // viewBox units per millisecond (400 ms = 700 units)
    let grid = '';
    for (let ms = 0; ms <= 400; ms += 40) {
      const x = X0 + ms * PX;
      grid += '<path d="M' + x.toFixed(1) + ' 10 V130"/>';
    }
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="rr-ms">Shortest R–R interval between preexcited QRS complexes</label>' +
            '<output for="rr-ms" id="rr-out">300 ms</output>' +
            '<input id="rr-ms" type="range" min="120" max="400" step="10" value="300">' +
          '</div>' +
          '<p class="w-note">Each vertical grid line is one small square (40 ms at 25 mm/s). The dashed line marks the book’s 250 ms threshold.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="rr-rate">200</span> beats/min' +
          '<div id="rr-sq" class="w-note" style="margin-top:2px"></div>' +
          '<div id="rr-cat" style="font-weight:650;margin-top:4px"></div>' +
        '</div>' +
      '</div>' +
      '<figure class="rhythm-strip">' +
        '<span class="rm-label">Preexcited AF · two QRS complexes</span>' +
        '<svg viewBox="0 0 ' + W + ' 150" role="img" aria-label="Two preexcited QRS complexes separated by the chosen R–R interval, with a dashed line at 250 milliseconds">' +
          '<g class="rm-grid">' + grid + '</g>' +
          '<path class="trace" id="rr-trace" d=""/>' +
          '<path class="rm-mark" id="rr-span" d=""/>' +
          '<path class="rm-mark" id="rr-thr" d=""/>' +
          '<g class="rm-text" font-size="32"><text id="rr-thr-t" x="0" y="148">250 ms</text></g>' +
        '</svg>' +
      '</figure>';

    const inp = root.querySelector('#rr-ms');
    const out = root.querySelector('#rr-out');
    const rate = root.querySelector('#rr-rate');
    const sq = root.querySelector('#rr-sq');
    const cat = root.querySelector('#rr-cat');
    const trace = root.querySelector('#rr-trace');
    const span = root.querySelector('#rr-span');
    const thr = root.querySelector('#rr-thr');
    const thrT = root.querySelector('#rr-thr-t');
    if (!inp || !out || !rate || !sq || !cat || !trace || !span || !thr || !thrT) return;

    const qrs = (x) => ' H' + (x - 12).toFixed(1) + ' l4 6 4 -80 5 90 4 -16';

    function update() {
      let ms = Number(inp.value);
      if (!isFinite(ms)) ms = 300;
      ms = Math.max(120, Math.min(400, ms));
      const x1 = X0;
      const x2 = X0 + ms * PX;
      out.textContent = ms + ' ms';
      rate.textContent = String(Math.round(60000 / ms));
      sq.textContent = (ms / 40).toFixed(1) + ' small squares between the two R waves';
      trace.setAttribute('d', 'M10 100' + qrs(x1) + qrs(x2) + ' H' + (W - 10));
      span.setAttribute('d', 'M' + x1.toFixed(1) + ' 126 H' + x2.toFixed(1));
      const xt = X0 + 250 * PX;
      thr.setAttribute('d', 'M' + xt.toFixed(1) + ' 14 V118');
      thr.setAttribute('stroke-dasharray', '8 6');
      thrT.setAttribute('x', Math.max(0, Math.min(W - 130, xt - 45)).toFixed(1));
      if (ms < 250) {
        cat.textContent = '✕ Below 250 ms: this is the kind of pathway associated with a higher risk of ventricular fibrillation and sudden death during AF.';
      } else {
        cat.textContent = '250 ms or more: not in the book’s <250 ms group.';
      }
    }
    inp.addEventListener('input', update);
    update();
  })();

  /* ---------------------------- W4: drugs in preexcited AF ---------------------------- */
  (function drugs() {
    const root = document.querySelector('#w-drugs .w-body');
    if (!root) return;
    const DRUGS = [
      { n: 'Oral or intravenous verapamil', bad: true },
      { n: 'Oral or intravenous diltiazem', bad: true },
      { n: 'Beta blockers', bad: true },
      { n: 'Intravenous adenosine', bad: true },
      { n: 'Intravenous amiodarone', bad: true },
      { n: 'Electrical cardioversion', bad: false },
      { n: 'Intravenous procainamide', bad: false },
      { n: 'Ibutilide', bad: false }
    ];
    root.textContent = '';
    root.appendChild(el('p', 'w-note', 'The patient is in preexcited AF with a rapid, very irregular, wide-complex rhythm. Sort each option.'));
    const list = el('div', 'drug-list');
    let done = 0;
    let right = 0;
    const tally = el('p', 'mech-score');
    tally.setAttribute('aria-live', 'polite');
    DRUGS.forEach((d) => {
      const row = el('div', 'drug-row');
      row.appendChild(el('span', 'drug-name', d.n));
      const grp = el('div', 'w-choices');
      grp.setAttribute('role', 'group');
      grp.setAttribute('aria-label', d.n);
      const bContra = el('button', '', 'Contraindicated');
      const bOk = el('button', '', 'Appropriate');
      [bContra, bOk].forEach((b) => { b.type = 'button'; b.setAttribute('aria-pressed', 'false'); grp.appendChild(b); });
      const fb = el('p', 'mech-fb');
      fb.hidden = true;
      let locked = false;
      function choose(sayBad, btn) {
        if (locked) return;
        locked = true;
        const ok = sayBad === d.bad;
        done += 1;
        if (ok) right += 1;
        btn.setAttribute('aria-pressed', 'true');
        bContra.disabled = true;
        bOk.disabled = true;
        fb.hidden = false;
        fb.className = 'mech-fb ' + (ok ? 'ok' : 'no');
        const reason = d.bad
          ? 'AV nodal–blocking agents are contraindicated during preexcited AF: slowing the AV node without slowing the AP can dangerously accelerate the ventricular rate.'
          : 'Rapid preexcited tachycardia should be treated with electrical cardioversion or intravenous procainamide or ibutilide, which may terminate the arrhythmia or slow the ventricular rate.';
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. ') + reason;
        tally.textContent = right + ' of ' + done + ' correct so far (' + DRUGS.length + ' items).';
      }
      bContra.addEventListener('click', () => choose(true, bContra));
      bOk.addEventListener('click', () => choose(false, bOk));
      row.appendChild(grp);
      row.appendChild(fb);
      list.appendChild(row);
    });
    root.appendChild(list);
    root.appendChild(tally);
  })();
});
