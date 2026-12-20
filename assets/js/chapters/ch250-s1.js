/* Ch 250 · Principles of Clinical Cardiac Electrophysiology: page widgets. */
Site.ready(() => {
  'use strict';
  const esc = Site.esc;
  const NS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------- generic sorter */
  function sorter(id, buckets, items, doneMsg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    const state = items.map(() => null);
    root.innerHTML =
      '<div class="sx-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i style="width:0%"></i></div>' +
      '<p class="w-note sx-score" aria-live="polite"></p>' +
      '<button class="btn" type="button" data-act="reset">Start again</button>';
    const list = root.querySelector('.sx-list');
    const meter = root.querySelector('.meter i');
    const score = root.querySelector('.sx-score');
    const reset = root.querySelector('[data-act="reset"]');
    if (!list || !meter || !score || !reset) return;
    function paint() {
      list.innerHTML = '';
      items.forEach((it, i) => {
        const row = document.createElement('div');
        row.className = 'sx-item';
        const t = document.createElement('p');
        t.className = 'sx-text';
        t.textContent = it.text;
        row.appendChild(t);
        const ch = document.createElement('div');
        ch.className = 'w-choices';
        ch.setAttribute('role', 'group');
        ch.setAttribute('aria-label', 'Choose a category for: ' + it.text);
        buckets.forEach((b, bi) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = b;
          btn.setAttribute('aria-pressed', state[i] === bi ? 'true' : 'false');
          btn.addEventListener('click', () => {
            state[i] = bi; paint();
            const again = list.children[i] && list.children[i].querySelectorAll('.w-choices button')[bi];
            if (again) again.focus();
          });
          ch.appendChild(btn);
        });
        row.appendChild(ch);
        if (state[i] !== null) {
          const ok = state[i] === it.bucket;
          const fb = document.createElement('div');
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this is "' + buckets[it.bucket] + '". ') + it.why;
          row.appendChild(fb);
        }
        list.appendChild(row);
      });
      const done = state.filter((v) => v !== null).length;
      const right = state.filter((v, i) => v === items[i].bucket).length;
      meter.style.width = Math.max(0, Math.min(100, (done / items.length) * 100)) + '%';
      score.textContent = done < items.length
        ? done + ' of ' + items.length + ' sorted, ' + right + ' correct so far.'
        : 'All sorted: ' + right + ' of ' + items.length + ' correct. ' + doneMsg;
    }
    reset.addEventListener('click', () => { state.fill(null); paint(); });
    paint();
  }

  sorter('w-mech-sort', ['Enhanced or suppressed automaticity', 'EADs', 'DADs', 'Reentry'], [
    { text: 'Pulmonary vein firing that triggers paroxysmal atrial fibrillation.', bucket: 0, why: 'Abnormal automaticity in the pulmonary veins is believed to underpin the triggers that drive paroxysmal AF.' },
    { text: 'Torsades des pointes with QT prolongation, hypokalemia and a QT-prolonging drug.', bucket: 1, why: 'QT-prolonging factors predispose the ventricles to EADs, leading to TdP.' },
    { text: 'Bidirectional ventricular tachycardia in digitalis toxicity.', bucket: 2, why: 'Increased intracellular Ca enhances repetitive late depolarizations (DADs); bidirectional VT is the well-described example.' },
    { text: 'Atrial flutter, AV nodal reentry or scar-based VT.', bucket: 3, why: 'Reentry is the mechanism of these clinically important and common arrhythmias.' },
    { text: 'Sinus node dysfunction from absent or decelerated phase 4 depolarization.', bucket: 0, why: 'Table 250-1 lists suppressed automaticity (absent or decelerated phase 4) with sinus node dysfunction.' },
    { text: 'Abnormal depolarizations in phases 2–3 facilitated by intracellular Ca loading.', bucket: 1, why: 'EADs occur typically during phases 2–3 and may be facilitated by intracellular Ca loading.' },
    { text: 'Needs unidirectional block plus a zone of slow conduction around a barrier.', bucket: 3, why: 'These are the two requirements for initiating and maintaining reentry.' },
    { text: 'Abnormal depolarizations in phase 4 with increased intracellular Ca; catecholamines and ischemia are causes.', bucket: 2, why: 'DADs occur in phase 4; digitalis toxicity, ischemia and catecholamines are the commonly described causes.' },
    { text: 'Idiopathic VT or atrial tachycardia from a focus with accelerated phase 4 depolarization.', bucket: 0, why: 'Table 250-1 lists enhanced automaticity with idiopathic VT and AT as prototypes.' }
  ], 'Mechanism decides therapy.');

  sorter('w-tx-sort', ['Enhanced automaticity', 'Triggered activity', 'Anatomic reentry', 'Functional reentry'], [
    { text: 'Beta-adrenergic blocker, Ca channel blocker or ivabradine.', bucket: 0, why: 'These target phase 4 depolarization (beta blockers via indirect action on adrenergic input).' },
    { text: 'Ablation of a precisely localized focus.', bucket: 0, why: 'For automaticity-based arrhythmias, localization and ablation or isolation of the focus is effective.' },
    { text: 'Discontinue a QT-prolonging medication.', bucket: 1, why: 'For triggered activity, correcting the precipitating factor is most effective.' },
    { text: 'Remove digitalis glycosides from the body.', bucket: 1, why: 'Digitalis toxicity is a cause of DADs; removing the precipitant is the treatment.' },
    { text: 'Increase the heart rate to shorten the QT interval.', bucket: 1, why: 'For triggered activity, increasing heart rate shortens the QT interval; correcting the precipitating factor is most effective.' },
    { text: 'K channel blocker to increase the refractory period beyond the circuit length.', bucket: 2, why: 'A longer refractory period increases the wavelength beyond the circuit length so reentry cannot be sustained.' },
    { text: 'Series of ablation lesions interrupting the circuit.', bucket: 2, why: 'For anatomically bound reentrant arrhythmias, interrupting the circuit is effective.' },
    { text: 'Catheter ablation of identified sites appears ineffective.', bucket: 3, why: 'There is no fixed circuit and perhaps multiple, often migratory, circuits.' }
  ], 'Each mechanism has its own treatment logic.');

  sorter('w-aad-sort', ['IA', 'IB', 'IC', 'II', 'III', 'IV', 'No single class'], [
    { text: 'Procainamide', bucket: 0, why: 'Class IA: intermediate binding kinetics and potency.' },
    { text: 'Quinidine', bucket: 0, why: 'Class IA (the text names procainamide and quinidine).' },
    { text: 'Lidocaine', bucket: 1, why: 'Class IB: rapid binding kinetics and relatively low potency.' },
    { text: 'Mexiletine', bucket: 1, why: 'Class IB, with lidocaine.' },
    { text: 'Flecainide', bucket: 2, why: 'Class IC: slow kinetics and high potency.' },
    { text: 'Propafenone', bucket: 2, why: 'Class IC, with flecainide.' },
    { text: 'A beta-adrenergic blocking agent', bucket: 3, why: 'Class II consists entirely of beta-adrenergic blockers.' },
    { text: 'Dofetilide', bucket: 4, why: 'Class III targets the Kv11.1 K channel (KCNH2) and risks QT prolongation; sotalol and ibutilide are the others named.' },
    { text: 'Verapamil', bucket: 5, why: 'Class IV: cardioselective Ca channel blockers, verapamil and diltiazem.' },
    { text: 'Amiodarone', bucket: 6, why: 'It exhibits properties of all AAD classes.' },
    { text: 'Adenosine', bucket: 6, why: 'An acute, transient IV AV nodal blocker that does not neatly fit the schema.' },
    { text: 'Digitalis glycoside', bucket: 6, why: 'It blocks the Na+/K+ pump, which inhibits the Na+/Ca++ exchanger; it does not fit the schema.' }
  ], 'Table 250-2 shows the multiple-class actions.');

  /* --------------------------------------------- action potential map */
  (function () {
    const root = document.querySelector('#w-ap .w-body');
    if (!root) return;
    const PH = [
      { n: 'Phase 0 · rapid upstroke', cur: 'The sodium current generates the upstroke; Na and Ca currents drive phase 0. In nodal tissue, Ca currents, which activate more slowly, dominate.', ecg: 'The QRS deflection.', hook: 'Drugs that block the cardiac Na channel treat tachyarrhythmias arising in atria and ventricles; Ca channel blockers act at nodal tissue.' },
      { n: 'Phase 1 · early repolarization', cur: 'Activation of Ito with inactivation of the Na current inscribes early repolarization.', ecg: 'Phases 1–2 account for the ST segment.', hook: 'Slow K channel opening and Na and Ca channel closing and inactivation drive phases 1–2.' },
      { n: 'Phase 2 · plateau', cur: 'A balance of repolarizing potassium currents and depolarizing calcium current.', ecg: 'The ST segment, determined predominantly by the plateau.', hook: 'EADs occur typically during phases 2–3 and may be facilitated by intracellular Ca loading.' },
      { n: 'Phase 3 · late repolarization', cur: 'Inactivation of the calcium current with persistent activation of potassium currents, predominantly IKr and IKs.', ecg: 'The T wave.', hook: 'Mutations that delay closing or inactivation of K channels prolong the QT interval (inherited long QT syndrome). Class III drugs act on phases 2/3.' },
      { n: 'Phase 4 · diastole', cur: 'Potassium current IK1 is the principal current and determines the resting membrane potential.', ecg: 'The segment between the end of the T wave and the next QRS (isoelectric).', hook: 'Atrial and ventricular myocytes are quiescent; sinus nodal tissue depolarizes gradually through If (target of ivabradine). DADs occur in phase 4.' }
    ];
    const X = (v) => v; // viewBox is already in final units
    const segs = [
      'M20 150 H190', // 0: used for phase 4 left
      'M190 150 L210 30', 'M210 30 L250 52', 'M250 52 L520 58', 'M520 58 C585 62 650 90 690 150', 'M690 150 H880'
    ];
    const bands = [[185, 215], [215, 265], [265, 520], [520, 690]];
    const lab = [
      ['4', 100, 128], ['0', 165, 95], ['1', 236, 30], ['2', 385, 42], ['3', 652, 58], ['4', 780, 128]
    ];
    root.innerHTML =
      '<div class="w-choices" role="group" aria-label="Action potential phase" id="ap-btns"></div>' +
      '<svg class="ap-svg w-svg" viewBox="0 0 900 340" role="img" aria-label="A ventricular action potential above a surface ECG, aligned in time, with phases 0 to 4 marked">' +
      '<line class="ap-axis" x1="20" y1="150" x2="880" y2="150"/>' +
      '<g id="ap-bands"></g>' +
      '<path class="ap-base" d="M20 150 H190 L210 30 L250 52 L520 58 C585 62 650 90 690 150 H880"/>' +
      '<g id="ap-segs"></g>' +
      '<path class="ap-ecg" d="M20 285 H60 Q90 252 120 285 H182 L188 292 L200 222 L214 305 L222 285 H500 C540 235 650 235 690 285 H880"/>' +
      '<g class="rm-text" font-size="30">' + lab.map((l) => '<text x="' + l[1] + '" y="' + l[2] + '" text-anchor="middle">' + l[0] + '</text>').join('') +
      '<text x="90" y="245" text-anchor="middle">P</text><text x="205" y="200" text-anchor="middle">QRS</text><text x="360" y="330" text-anchor="middle">ST</text><text x="595" y="228" text-anchor="middle">T</text></g>' +
      '</svg>' +
      '<dl class="ap-panel" aria-live="polite"><div><dt>Phase</dt><dd id="ap-n"></dd></div><div><dt>Current</dt><dd id="ap-c"></dd></div><div><dt>On the ECG</dt><dd id="ap-e"></dd></div><div><dt>Clinical hook</dt><dd id="ap-h"></dd></div></dl>';
    const btns = root.querySelector('#ap-btns');
    const bandG = root.querySelector('#ap-bands');
    const segG = root.querySelector('#ap-segs');
    const out = { n: root.querySelector('#ap-n'), c: root.querySelector('#ap-c'), e: root.querySelector('#ap-e'), h: root.querySelector('#ap-h') };
    if (!btns || !bandG || !segG || !out.n || !out.c || !out.e || !out.h) return;
    // band geometry per phase (phase 4 has two bands)
    const phBands = [[[185, 215]], [[215, 265]], [[265, 520]], [[520, 690]], [[20, 185], [690, 880]]];
    const phSegs = [[1], [2], [3], [4], [0, 5]];
    const bandEls = [], segEls = [];
    phBands.forEach((arr, pi) => {
      arr.forEach((b) => {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', b[0]); r.setAttribute('y', 0);
        r.setAttribute('width', Math.max(0, b[1] - b[0])); r.setAttribute('height', 340);
        r.setAttribute('class', 'ap-band');
        bandG.appendChild(r); bandEls.push({ pi, el: r });
      });
    });
    segs.forEach((d, si) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('class', 'ap-seg');
      segG.appendChild(p); segEls.push({ si, el: p });
    });
    function pick(i) {
      const k = Math.max(0, Math.min(4, Number(i) || 0));
      const d = PH[k];
      out.n.textContent = d.n; out.c.textContent = d.cur; out.e.textContent = d.ecg; out.h.textContent = d.hook;
      bandEls.forEach((b) => b.el.setAttribute('class', 'ap-band' + (b.pi === k ? ' on' : '')));
      segEls.forEach((s) => s.el.setAttribute('class', 'ap-seg' + (phSegs[k].indexOf(s.si) >= 0 ? ' on' : '')));
      btns.querySelectorAll('button').forEach((b, bi) => b.setAttribute('aria-pressed', bi === k ? 'true' : 'false'));
    }
    PH.forEach((d, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Phase ' + i;
      b.addEventListener('click', () => pick(i));
      btns.appendChild(b);
    });
    pick(0);
  })();

  /* ------------------------------------------ wavelength / excitable gap */
  (function () {
    const root = document.querySelector('#w-wl .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="wl-v">Conduction velocity θ</label><output for="wl-v" id="wl-v-o"></output><input id="wl-v" type="range" min="0.05" max="1" step="0.05" value="0.35"></div>' +
      '<div class="w-row"><label for="wl-t">Refractory period tr</label><output for="wl-t" id="wl-t-o"></output><input id="wl-t" type="range" min="100" max="400" step="5" value="250"></div>' +
      '<div class="w-row"><label for="wl-l">Circuit length</label><output for="wl-l" id="wl-l-o"></output><input id="wl-l" type="range" min="4" max="40" step="1" value="12"></div>' +
      '<div class="wl-presets" role="group" aria-label="Presets">' +
      '<button class="btn" type="button" data-p="base">Baseline</button>' +
      '<button class="btn" type="button" data-p="k">K channel blocker</button>' +
      '<button class="btn" type="button" data-p="na">Na channel blocker</button></div>' +
      '<p class="w-note">Velocity starts at 0.35 m/s, inside the book’s 0.3–0.4 m/s for myocardial cells. The refractory period and circuit length are illustrative values, not from the book.</p></div>' +
      '<div class="w-out" aria-live="polite">' +
      '<svg class="wl-svg w-svg" viewBox="0 0 500 500" style="max-width:260px" role="img" aria-label="A reentrant circuit drawn as a ring; the red arc is the wavelength and the green arc is the excitable gap">' +
      '<circle class="wl-ring wl-gap" cx="250" cy="250" r="190" pathLength="100"/>' +
      '<g class="wl-spin"><circle class="wl-ring wl-wave" id="wl-wave" cx="250" cy="250" r="190" pathLength="100" stroke-dasharray="30 70"/></g>' +
      '<text x="250" y="262" text-anchor="middle" font-size="40" fill="currentColor" id="wl-c"></text></svg>' +
      '<ul class="wl-read"><li>Wavelength λ = θ × tr = <b id="wl-lam"></b></li><li>Excitable gap = <b id="wl-gap"></b></li></ul>' +
      '<div class="w-feedback" id="wl-fb"></div></div></div>';
    const v = root.querySelector('#wl-v'), t = root.querySelector('#wl-t'), l = root.querySelector('#wl-l');
    const vo = root.querySelector('#wl-v-o'), to = root.querySelector('#wl-t-o'), lo = root.querySelector('#wl-l-o');
    const wave = root.querySelector('#wl-wave'), c = root.querySelector('#wl-c');
    const lam = root.querySelector('#wl-lam'), gap = root.querySelector('#wl-gap'), fb = root.querySelector('#wl-fb');
    if (!v || !t || !l || !vo || !to || !lo || !wave || !c || !lam || !gap || !fb) return;
    function update() {
      const th = Math.max(0.05, Math.min(1, Number(v.value) || 0.35));
      const tr = Math.max(100, Math.min(400, Number(t.value) || 250));
      const L = Math.max(4, Math.min(40, Number(l.value) || 12));
      const wlen = th * 100 * tr / 1000; // cm
      const g = L - wlen;
      vo.textContent = th.toFixed(2) + ' m/s';
      to.textContent = Math.round(tr) + ' ms';
      lo.textContent = Math.round(L) + ' cm';
      lam.textContent = wlen.toFixed(1) + ' cm';
      c.textContent = Math.round(L) + ' cm';
      const f = Math.max(0, Math.min(100, wlen / L * 100));
      wave.setAttribute('stroke-dasharray', f.toFixed(1) + ' ' + Math.max(0, 100 - f).toFixed(1));
      if (g > 0) {
        gap.textContent = g.toFixed(1) + ' cm';
        fb.className = 'w-feedback no';
        fb.textContent = '✕ Circuit is longer than λ: an excitable gap exists, so reentry can be sustained.';
      } else {
        gap.textContent = 'none';
        fb.className = 'w-feedback ok';
        fb.textContent = '✓ λ is at least the circuit length: no excitable gap, so reentry cannot be sustained.';
      }
    }
    [v, t, l].forEach((el) => el.addEventListener('input', update));
    const P = { base: [0.35, 250, 12], k: [0.35, 400, 12], na: [0.15, 250, 12] };
    root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      const p = P[b.getAttribute('data-p')]; if (!p) return;
      v.value = p[0]; t.value = p[1]; l.value = p[2]; update();
      if (b.getAttribute('data-p') === 'na') fb.textContent += ' Slowing conduction shrinks λ and enlarges the gap, which is why Na channel blockers can be proarrhythmic.';
      if (b.getAttribute('data-p') === 'k') fb.textContent += ' A longer refractory period raises λ beyond the circuit length.';
    }));
    update();
  })();

  /* ------------------------------------------------ choose the next test */
  (function () {
    const root = document.querySelector('#w-test .w-body');
    if (!root) return;
    const Q = [
      { q: 'A patient has arrhythmia symptoms every day. Which ambulatory monitor fits?', o: ['Patient-activated event recorder', '24- or 48-h continuous Holter monitor', 'Tilt table test', 'Invasive EP study'], a: 1, w: 'The most appropriate option is guided by the cadence of episodes; for daily symptoms a 24- or 48-h continuous Holter monitor is appropriate.' },
      { q: 'A patient has syncope. Which statement about monitoring is right?', o: ['A patient-activated recorder is ideal because the patient can trigger it', 'A patient-activated recorder is inappropriate: the event will likely have passed once the patient reawakens', 'A single resting ECG excludes arrhythmia', 'Echocardiography replaces monitoring'], a: 1, w: 'The book calls a patient-activated event recorder inappropriate in syncope for exactly this reason.' },
      { q: 'You suspect an exercise-induced arrhythmia. Which provocation?', o: ['Carotid sinus massage', 'Pharmacologic provocation', 'ECG-monitored treadmill test', 'Tilt table test'], a: 2, w: 'An ECG-monitored treadmill test may elicit exercise-induced arrhythmias.' },
      { q: 'Long QT is suspected. What finding on exercise testing helps?', o: ['QT shortens appropriately', 'QT fails to shorten appropriately with increased heart rate', 'PR interval shortens', 'ST segment normalizes'], a: 1, w: 'A QT interval that fails to shorten appropriately with increased heart rate may be helpful.' },
      { q: 'Which provocation suits suspected Brugada syndrome?', o: ['Pharmacologic provocation', 'Carotid sinus massage', 'Holter monitor', 'Treadmill test'], a: 0, w: 'Pharmacologic provocation may be indicated for certain suspected diagnoses, such as Brugada syndrome.' },
      { q: 'Carotid hypersensitivity or vagally mediated syncope is suspected. Which maneuver may help?', o: ['Judicious carotid sinus massage', 'Programmed ventricular stimulation', 'Cardiac PET', 'Treadmill test'], a: 0, w: 'Judicious use of carotid sinus massage or other means to enhance vagal tone may help diagnose these.' },
      { q: 'A careful history already points to a neurally mediated cause of syncope. What is the role of tilt table testing?', o: ['Always required to confirm', 'Seldom indicated; its role is unclear given poor sensitivity and specificity', 'The most useful invasive test', 'Replaces the ECG'], a: 1, w: 'Given the significant lack of both sensitivity and specificity, the role of TTT is unclear and it is seldom indicated after a careful history.' },
      { q: 'Structural heart disease is suspected as the substrate. Which test is most often the best next?', o: ['Echocardiography', 'Carotid sinus massage', 'Event recorder', 'Tilt table test'], a: 0, w: 'Echocardiography assesses structural disease and LV function, and atrial dimensions and mitral valve function if AF is suspected.' },
      { q: 'You need soft-tissue resolution to look for infarct, cardiomyopathy or infiltrative disease. Which test?', o: ['Cardiac CT', 'Cardiac magnetic resonance imaging', 'Holter monitor', 'Treadmill test'], a: 1, w: 'Cardiac MRI provides significant resolution of soft-tissue characteristics and may be used to assess ischemia, infarct, cardiomyopathy or infiltrative disease.' },
      { q: 'You want ventricular scar, left atrial anatomy or congenital anomalies. Which test offers broad utility, depending on protocol?', o: ['Cardiac PET', 'Cardiac computed tomography', 'Event recorder', 'Carotid sinus massage'], a: 1, w: 'Cardiac CT provides broad diagnostic utility, including ventricular scar, coronary artery disease, congenital anomalies and left atrial anatomy.' }
    ];
    let i = 0, right = 0, answered = false;
    root.innerHTML = '<p class="ts-count" id="ts-count"></p><p class="ts-q" id="ts-q"></p><div class="w-choices" id="ts-o" role="group" aria-label="Answer options"></div><div class="w-feedback" id="ts-fb" hidden aria-live="polite"></div><div class="ts-actions"><button class="btn primary" type="button" id="ts-next" hidden>Next scenario</button><button class="btn" type="button" id="ts-reset">Start again</button></div>';
    const cnt = root.querySelector('#ts-count'), qe = root.querySelector('#ts-q'), oe = root.querySelector('#ts-o');
    const fb = root.querySelector('#ts-fb'), next = root.querySelector('#ts-next'), reset = root.querySelector('#ts-reset');
    if (!cnt || !qe || !oe || !fb || !next || !reset) return;
    function show() {
      answered = false; fb.hidden = true; next.hidden = true;
      if (i >= Q.length) {
        cnt.textContent = 'Finished';
        qe.textContent = 'You chose the best answer first time in ' + right + ' of ' + Q.length + ' scenarios.';
        oe.innerHTML = ''; return;
      }
      const d = Q[i];
      cnt.textContent = 'Scenario ' + (i + 1) + ' of ' + Q.length;
      qe.textContent = d.q;
      oe.innerHTML = '';
      d.o.forEach((txt, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = txt; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = k === d.a; if (ok) right++;
          b.setAttribute('aria-pressed', 'true');
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. Best answer: ' + d.o[d.a] + '. ') + d.w;
          next.hidden = false; next.textContent = i + 1 >= Q.length ? 'See result' : 'Next scenario';
        });
        oe.appendChild(b);
      });
    }
    next.addEventListener('click', () => { i++; show(); });
    reset.addEventListener('click', () => { i = 0; right = 0; show(); });
    show();
  })();
});
