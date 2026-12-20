/* Chapter 252 widgets: AV block classifier, cause sorter, level-of-block probe,
   AH/HV calculator, pacing decision (Fig. 252-5), and two scenario walkthroughs.
   Every widget is guarded and touches only its own mount. */
(function () {
  'use strict';

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* One step-by-step choice engine used by the classifier, sorter and both scenarios.
     steps: [{ q, opts: [text, ...], ok: index, why, hint }]  (text is our own static copy) */
  function walk(root, steps, kind) {
    if (!root || !steps || !steps.length) return;
    var i = 0, firstTry = 0, missed = false;
    function render() {
      var s = steps[i];
      var html = '<p class="w-note" style="margin:0 0 6px">' + esc(kind) + ' ' + (i + 1) + ' of ' + steps.length + '</p>' +
        '<p style="font-weight:650;margin:0 0 10px">' + s.q + '</p>' +
        '<div class="w-choices" role="group" aria-label="Choose one answer">' +
        s.opts.map(function (o, k) { return '<button type="button" data-k="' + k + '" aria-pressed="false">' + o + '</button>'; }).join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<p style="margin:10px 0 0"><button type="button" class="btn primary" data-next hidden>' + (i + 1 < steps.length ? 'Next' : 'See result') + '</button></p>';
      root.innerHTML = html;
      missed = false;
      var box = root.querySelector('.w-choices');
      var fb = root.querySelector('.w-feedback');
      var nxt = root.querySelector('[data-next]');
      if (!box || !fb || !nxt) return;
      box.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-k]') : null;
        if (!b || box.getAttribute('data-done') === '1') return;
        var k = Number(b.getAttribute('data-k'));
        if (!isFinite(k)) return;
        Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        fb.hidden = false;
        if (k === s.ok) {
          if (!missed) firstTry += 1;
          fb.className = 'w-feedback ok';
          fb.innerHTML = '<b>✓ Correct.</b> ' + s.why;
          box.setAttribute('data-done', '1');
          nxt.hidden = false;
        } else {
          missed = true;
          fb.className = 'w-feedback no';
          fb.innerHTML = '<b>✕ Not that one.</b> ' + (s.hint || 'Think again about what the book says, then choose another answer.');
        }
      });
      nxt.addEventListener('click', function () {
        i += 1;
        if (i < steps.length) { render(); return; }
        root.innerHTML = '<p style="font-weight:650;margin:0 0 8px">Done: ' + firstTry + ' of ' + steps.length + ' right on the first try.</p>' +
          '<div class="meter" aria-hidden="true" style="margin:8px 0 12px"><i style="width:' + Math.round(100 * firstTry / steps.length) + '%"></i></div>' +
          '<button type="button" class="btn" data-again>Try again</button>';
        var again = root.querySelector('[data-again]');
        if (again) again.addEventListener('click', function () { i = 0; firstTry = 0; render(); });
      });
    }
    render();
  }

  function body(id) { return document.querySelector('#' + id + ' .w-body'); }

  /* ------------------------------------------------ 1. classifier */
  function initClassify() {
    var root = body('w-classify');
    if (!root) return;
    var O = ['First-degree AV block', 'Mobitz I (Wenckebach)', 'Mobitz II', 'Complete (third-degree) block', '2:1 block: type I and II cannot be told apart'];
    var D = [
      ['Every P wave is conducted to the ventricle, but the PR interval is fixed at 240 ms.', 0, 'A fixed PR interval &gt;200 ms with all atrial impulses conducted is first-degree AV block. The delay usually occurs within the AV node.', 'Look at whether any QRS is dropped.'],
      ['The PR interval lengthens beat by beat, the RR interval shortens and the QRS complexes appear in groups before a dropped beat.', 1, 'Progressive PR prolongation, RR shortening and grouped beating are classic for Mobitz I (type I, Wenckebach). It typically involves the AV node and is hemodynamically stable.', 'Is the PR interval fixed before the dropped beat, or does it lengthen?'],
      ['Every conducted beat has the same PR interval, then one P wave is not followed by a QRS. The QRS is wide.', 2, 'A fixed PR interval before the dropped beat, usually with QRS widening, is Mobitz II. It is infranodal, with a less reliable escape rhythm and a risk of sudden death.', 'The PR does not lengthen before the dropped beat.'],
      ['P waves and QRS complexes occur independently, and the ventricular rate is slower than the atrial rate.', 3, 'Complete AV dissociation with a ventricular rate slower than the atrial rate is complete heart block (third-degree block).', 'Is any conduction left between atria and ventricles?'],
      ['Only every second P wave is conducted (2:1) and the strip gives nothing else to go on.', 4, 'In 2:1 AV block the ECG cannot differentiate type I from type II.', 'Can you see any PR lengthening to call it type I?'],
      ['2:1 conduction; the PR interval is 140 ms before each conducted beat and the QRS is wider than normal.', 2, 'In 2:1 block, a PR interval &lt;160 ms before the conducted beat with a QRS wider than normal makes infranodal (type II) block most likely.', 'Use the PR interval and QRS width given.'],
      ['A sleeping young adult: the sinus rate slows, then the PR interval progressively lengthens before a dropped QRS.', 1, 'Increased vagal tone during sleep can produce sinus bradycardia with Mobitz I (Wenckebach) AV block (Fig. 252-2).', 'Progressive PR lengthening before the dropped beat.']
    ];
    walk(root, D.map(function (d) { return { q: d[0], opts: O, ok: d[1], why: d[2], hint: d[3] }; }), 'Tracing');
  }

  /* ------------------------------------------------ 2. cause sorter */
  function initSort() {
    var root = body('w-sort');
    if (!root) return;
    var C = ['Fibrosis, sclerosis or calcification', 'Iatrogenic', 'Acute MI or ischemia', 'Infectious', 'Infiltrative or inflammatory heart disease', 'Congenital AV block', 'Enhanced vagal tone', 'Other: endocrine, autoimmune, neuromuscular, lymphoma'];
    var I = [
      ['Lenègre’s disease', 0], ['Alcohol septal ablation', 1], ['Lyme carditis', 3], ['Calcification of the aortic valve annulus', 0],
      ['Cardiac sarcoidosis', 4], ['Verapamil, diltiazem or digoxin', 1], ['Acute inferior MI', 2], ['Maternal lupus', 5],
      ['Bacterial endocarditis with perivalvular abscess', 3], ['High vagal tone during sleep', 6], ['Myotonic dystrophy', 7], ['Amyloid', 4], ['Chagas’ disease', 3]
    ];
    var group = ['Fibrosis/sclerosis/calcification of the conduction system', 'Iatrogenic', 'Acute MI/coronary ischemia', 'Infectious causes', 'Infiltrative heart disease/inflammatory disease', 'Congenital AV block', 'Enhanced vagal tone/neurocardiogenic', 'its own row in Table 252-2 (endocrine, autoimmune, neuromuscular disease, lymphoma)'];
    walk(root, I.map(function (x) {
      return { q: 'Which family of cause is <b>' + esc(x[0]) + '</b>?', opts: C, ok: x[1], why: 'Table 252-2 lists it under “' + group[x[1]] + '”.', hint: 'Check the group headings of Table 252-2 above.' };
    }), 'Cause');
  }

  /* ------------------------------------------------ 3. level-of-block probe */
  function initProbe() {
    var root = body('w-probe');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Choose where the block is and what you do to the patient.</p>' +
      '<div class="w-choices" role="group" aria-label="Level of block" id="pr-level">' +
        '<button type="button" data-v="node" aria-pressed="true">Block in the AV node</button>' +
        '<button type="button" data-v="infra" aria-pressed="false">Block below the node (infranodal)</button></div>' +
      '<div class="w-choices" role="group" aria-label="Maneuver" id="pr-man">' +
        '<button type="button" data-v="vagal" aria-pressed="true">Vagal maneuver or carotid sinus massage</button>' +
        '<button type="button" data-v="symp" aria-pressed="false">Atropine, isoproterenol or exercise</button></div>' +
      '<div class="w-out" aria-live="polite"><div id="pr-out" style="font-weight:650"></div><p class="w-note" id="pr-why" style="margin:6px 0 0"></p></div>';
    var lv = root.querySelector('#pr-level'), mn = root.querySelector('#pr-man'), out = root.querySelector('#pr-out'), why = root.querySelector('#pr-why');
    if (!lv || !mn || !out || !why) return;
    var state = { l: 'node', m: 'vagal' };
    var T = {
      'node|vagal': ['Conduction in the AV node slows.', 'Vagal stimulation and carotid sinus massage slow conduction in the AV node.'],
      'infra|vagal': ['Little effect, and conduction may even appear to improve.', 'Infranodal tissue is less affected, and conduction may appear to improve because of a reduced rate of activation of distal tissues.'],
      'node|symp': ['Conduction through the AV node improves.', 'Atropine, isoproterenol and exercise improve conduction through the AV node.'],
      'infra|symp': ['Conduction may appear to impair.', 'Atropine, isoproterenol and exercise may appear to impair infranodal conduction. This is how the response points to the level of block, on which prognosis and therapy depend.']
    };
    function paint() {
      var t = T[state.l + '|' + state.m] || ['', ''];
      out.textContent = t[0];
      why.textContent = t[1];
    }
    function bind(box, key) {
      box.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-v]') : null;
        if (!b) return;
        state[key] = b.getAttribute('data-v');
        Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        paint();
      });
    }
    bind(lv, 'l'); bind(mn, 'm');
    paint();
  }

  /* ------------------------------------------------ 4. AH / HV calculator */
  function initEp() {
    var root = body('w-ep');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="ep-ah">AH interval (AV node)</label><output id="ep-ah-out" for="ep-ah">90 ms</output>' +
          '<input id="ep-ah" type="range" min="40" max="250" step="5" value="90"></div>' +
        '<div class="w-row"><label for="ep-hv">HV interval (His–Purkinje)</label><output id="ep-hv-out" for="ep-hv">45 ms</output>' +
          '<input id="ep-hv" type="range" min="20" max="140" step="5" value="45"></div>' +
        '<p class="w-note">Normal AH is &lt;130 ms; normal HV is ≤55 ms. HV &gt;100 ms in asymptomatic bundle branch block is the high-risk zone.</p>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<div class="ep-bar" aria-hidden="true"><span class="band" id="ep-band-ah"></span><span class="pin" id="ep-pin-ah"></span></div>' +
        '<div id="ep-ah-txt" style="font-weight:650"></div>' +
        '<div class="ep-bar" aria-hidden="true" style="margin-top:14px"><span class="band" id="ep-band-hv"></span><span class="pin" id="ep-pin-hv"></span></div>' +
        '<div id="ep-hv-txt" style="font-weight:650"></div>' +
        '<p class="w-note" id="ep-why" style="margin:6px 0 0"></p>' +
      '</div></div>';
    var ah = root.querySelector('#ep-ah'), hv = root.querySelector('#ep-hv');
    var ahO = root.querySelector('#ep-ah-out'), hvO = root.querySelector('#ep-hv-out');
    var ahT = root.querySelector('#ep-ah-txt'), hvT = root.querySelector('#ep-hv-txt'), why = root.querySelector('#ep-why');
    var pa = root.querySelector('#ep-pin-ah'), ph = root.querySelector('#ep-pin-hv'), ba = root.querySelector('#ep-band-ah'), bh = root.querySelector('#ep-band-hv');
    if (!ah || !hv || !ahO || !hvO || !ahT || !hvT || !why || !pa || !ph || !ba || !bh) return;
    function clamp(v, lo, hi, d) { v = Number(v); if (!isFinite(v)) v = d; return Math.max(lo, Math.min(hi, v)); }
    function update() {
      var a = clamp(ah.value, 40, 250, 90), h = clamp(hv.value, 20, 140, 45);
      ahO.textContent = a + ' ms'; hvO.textContent = h + ' ms';
      ba.style.left = '0%'; ba.style.width = Math.max(0, 100 * (130 - 40) / (250 - 40)) + '%';
      bh.style.left = '0%'; bh.style.width = Math.max(0, 100 * (55 - 20) / (140 - 20)) + '%';
      pa.style.left = (100 * (a - 40) / (250 - 40)) + '%';
      ph.style.left = (100 * (h - 20) / (140 - 20)) + '%';
      ahT.textContent = a < 130 ? 'AH normal (<130 ms): AV node conduction time is normal.' : 'AH prolonged (normal <130 ms): slowing in the AV node.';
      var txt, w = '';
      if (h <= 55) txt = 'HV normal (≤55 ms): His–Purkinje conduction time is normal.';
      else if (h <= 100) txt = 'HV prolonged (normal ≤55 ms): conduction through the His–Purkinje system is slowed.';
      else txt = 'HV >100 ms: in asymptomatic bundle branch block the annual incidence of complete AV block approaches 10%.';
      hvT.textContent = txt;
      if (h > 100) w = 'This indicates a need for pacing. Prolonged HV is associated with an increased risk of progression to higher grades of block, and the risk increases with greater prolongation.';
      else if (h > 55) w = 'Prolongation of conduction through the His–Purkinje system (long HV interval) is associated with an increased risk of progression to higher grades of block and is generally an indication for pacing.';
      else if (a >= 130) w = 'Type I second-degree block is typically associated with AH prolongation (AV node). AH prolongation may also be due to drugs (beta blockers, calcium channel blockers, digitalis) or increased vagal tone; atropine can reverse vagal tone, and if it persists at long pacing cycle lengths, intrinsic AV node disease is likely.';
      else w = 'Both intervals are in the normal range.';
      why.textContent = w;
    }
    ah.addEventListener('input', update); hv.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------ 5. pacing decision (Fig. 252-5) */
  function initPace() {
    var root = body('w-pace');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Follow Fig. 252-5: choose the block, symptoms and any disease that affects the conduction system.</p>' +
      '<div class="w-choices" role="group" aria-label="Type of block" id="pc-type">' +
        '<button type="button" data-v="first" aria-pressed="true">Marked first-degree AV block</button>' +
        '<button type="button" data-v="m1" aria-pressed="false">Mobitz type I block</button>' +
        '<button type="button" data-v="high" aria-pressed="false">Acquired CHB, advanced AV block, Mobitz type II, or infranodal block</button></div>' +
      '<div class="w-choices" role="group" aria-label="Symptoms" id="pc-sym">' +
        '<button type="button" data-v="no" aria-pressed="true">No symptoms</button>' +
        '<button type="button" data-v="yes" aria-pressed="false">Symptoms</button></div>' +
      '<div class="w-choices" role="group" aria-label="Associated disease" id="pc-dis">' +
        '<button type="button" data-v="none" aria-pressed="true">No Lamin A/C or neuromuscular disease</button>' +
        '<button type="button" data-v="neuro" aria-pressed="false">Neuromuscular disease</button>' +
        '<button type="button" data-v="lamin" aria-pressed="false">Lamin A/C cardiomyopathy</button></div>' +
      '<div class="w-out" aria-live="polite"><div id="pc-out" style="font-weight:650"></div><p class="w-note" id="pc-why" style="margin:6px 0 0"></p></div>';
    var gT = root.querySelector('#pc-type'), gS = root.querySelector('#pc-sym'), gD = root.querySelector('#pc-dis');
    var out = root.querySelector('#pc-out'), why = root.querySelector('#pc-why');
    if (!gT || !gS || !gD || !out || !why) return;
    var st = { t: 'first', s: 'no', d: 'none' };
    var CL = {
      I: 'Class I: indicated, should be performed.',
      IIa: 'Class IIa: reasonable to perform.',
      IIb: 'Class IIb: may be considered.',
      III: 'Class III: Harm: associated with more harm than benefit.'
    };
    function result() {
      if (st.t === 'high') return ['Permanent pacing, Class I', CL.I + ' In complete heart block or Mobitz II AV block permanent pacing is generally indicated, regardless of symptoms (unless the block is reversible or physiologic).'];
      if (st.t === 'first') {
        if (st.s === 'yes') return ['Permanent pacing, Class IIa', CL.IIa + ' Symptoms with marked first-degree AV block.'];
        if (st.d === 'lamin') return ['Permanent pacing, Class IIa', CL.IIa + ' Lamin A/C cardiomyopathy.'];
        if (st.d === 'neuro') return ['Permanent pacing, Class IIb', CL.IIb + ' Neuromuscular disease.'];
        return ['Observation (permanent pacing is Class III: Harm)', CL.III];
      }
      if (st.s === 'yes') return ['Permanent pacing, Class IIa', CL.IIa + ' Symptoms with Mobitz I block.'];
      if (st.d === 'neuro') return ['Permanent pacing, Class I', CL.I + ' Neuromuscular disease associated with a progressive conduction tissue disorder.'];
      if (st.d === 'lamin') return ['Pacing may be considered (see caption of Fig. 252-5)', 'The caption says that in Mobitz I block pacing may be considered with symptoms or the additional disease mentioned with first-degree AV block (neuromuscular disease or Lamin A/C cardiomyopathy); the flowchart prints Class I on the neuromuscular disease branch.'];
      return ['Observation (permanent pacing is Class III: Harm)', CL.III];
    }
    function paint() {
      var r = result();
      out.textContent = r[0]; why.textContent = r[1];
      var dim = st.t === 'high';
      gS.style.opacity = dim ? '0.55' : '1'; gD.style.opacity = dim ? '0.55' : '1';
    }
    function bind(box, key) {
      box.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-v]') : null;
        if (!b) return;
        st[key] = b.getAttribute('data-v');
        Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        paint();
      });
    }
    bind(gT, 't'); bind(gS, 's'); bind(gD, 'd');
    paint();
  }

  /* ------------------------------------------------ 6. MI case */
  function initMi() {
    var root = document.querySelector('#w-mi');
    if (!root) return;
    var o = function (a) { return a; };
    walk(root, [
      { q: 'Patient A: acute <b>inferior</b> MI, high-grade AV block, narrow junctional escape at 50 beats/min, stable. Is a temporary pacemaker needed?',
        opts: ['Yes: all high-grade block in MI needs one', 'Typically not: the block is often reversible and managed pharmacologically', 'A permanent pacemaker now'], ok: 1,
        why: 'High-grade AV block in inferior MI is often proximal to the His bundle (90%), with a narrow junctional escape typically &gt;40 beats/min, so a temporary pacemaker is typically not required.',
        hint: 'Think about the level of block and the escape rhythm in inferior MI.' },
      { q: 'Patient B: acute <b>anterior</b> MI with high-grade AV block. What does this mean?',
        opts: ['Benign nodal block, observe', 'Extensive infarction with block more often distal to the AV node and increased mortality: temporary pacing is typically indicated', 'Enhanced autonomic tone only: no pacing is needed'], ok: 1,
        why: 'High-grade block in anterior MI is typically indicative of extensive infarction, more often distal to the AV node, and associated with an increased mortality. Temporary pacing is typically indicated.',
        hint: 'Anterior MI blocks lie in the distal conduction system, with unstable escape rhythms.' },
      { q: 'In anterior MI, complete heart block may be preceded by which conduction finding?',
        opts: ['Right bundle branch block', 'Sinus tachycardia', 'First-degree AV block only'], ok: 0,
        why: 'CHB in anterior MI may be preceded by RBB block because of the arterial supply of the proximal RBB.',
        hint: 'It relates to the arterial supply of the proximal right bundle branch.' }
    ], 'Decision');
  }

  /* ------------------------------------------------ 7. acute management scenario */
  function initAcute() {
    var root = body('w-acute');
    if (!root) return;
    walk(root, [
      { q: 'A symptomatic patient has AV block with a <b>wide-complex escape rhythm at 30 beats/min</b>, and takes a beta blocker and verapamil. What is the first-line strategy?',
        opts: ['Implant a permanent pacemaker today and ignore the drugs', 'Eliminate reversible causes, judge how safe and reliable the rhythm is, and decide whether temporary or permanent pacing is warranted', 'Observe: any escape rhythm is reliable'], ok: 1,
        why: 'The first-line strategies are to eliminate reversible causes and to determine the immediate safety and reliability of the heart rhythm (e.g., escape rhythm) and whether temporary or permanent pacing is warranted.',
        hint: 'Reversible causes and reliability of the escape rhythm come first.' },
      { q: 'What does the wide QRS of the escape rhythm tell you about the pacing need?',
        opts: ['The block is lower in the conduction system, the escape is less reliable, and urgent temporary pacing is warranted', 'It is the same as a narrow escape at 45 beats/min, so no urgent pacing', 'The width is irrelevant; only the heart rate counts'], ok: 0,
        why: 'The lower in the conduction system an escape rhythm occurs, the lower its reliability. A narrow-complex junctional escape of 45 beats/min with no symptoms does not warrant urgent temporary pacing, whereas a wide-complex escape at 30 beats/min does.',
        hint: 'Compare the book’s two escape examples (45 beats/min narrow versus 30 beats/min wide).' },
      { q: 'What else do you do while arranging pacing?',
        opts: ['Continue the beta blocker and verapamil; they are harmless', 'Eliminate unnecessary medications that slow AV conduction, correct electrolytes and ischemia, inhibit excessive vagal tone; atropine or isoproterenol may help only if the block is in the AV node', 'Give atropine and rely on it whatever the level of block'], ok: 1,
        why: 'Elimination of unnecessary medications known to slow AV conduction (beta blockers, diltiazem, verapamil, digoxin), correction of electrolyte abnormalities, ischemia, and inhibition of excessive vagal tone may increase the heart rate. Atropine or isoproterenol may be useful if the block is in the AV node.',
        hint: 'Atropine and isoproterenol act on the AV node; this patient’s block is lower.' },
      { q: 'Which pacing technique is the most expeditious?',
        opts: ['Transvenous temporary pacing through the jugular vein', 'Transcutaneous pacing with patches (apex and back, or above the right nipple)', 'Permanent pacemaker implantation'], ok: 1,
        why: 'The most expeditious technique is transcutaneous pacing: patches anteriorly over the cardiac apex (cathode) and posteriorly between the spine and the scapula or above the right nipple (anode).',
        hint: 'It requires no venous access.' },
      { q: 'Transcutaneous pacing has captured, but the patient is uncomfortable and capture is becoming unreliable. What next?',
        opts: ['Transvenous temporary pacing: a wire from the jugular, subclavian or femoral vein advanced to the right ventricle', 'Continue transcutaneous pacing for days', 'Stop pacing'], ok: 0,
        why: 'Transcutaneous pacing is highly effective acutely, but its duration is limited by patient discomfort and longer-term failure to capture owing to changes in lead impedance. Transvenous temporary pacing is more reliable.',
        hint: 'The book calls one method more reliable.' },
      { q: 'The block turns out to be infranodal and not reversible. What is the definitive treatment?',
        opts: ['Permanent pacing', 'Atropine at home', 'Repeat the ECG in a year'], ok: 0,
        why: 'When symptomatic or infranodal AV block is not reversible, which is often the case, permanent pacing is warranted.',
        hint: 'Think about irreversible, infranodal block.' }
    ], 'Step');
  }

  Site.ready(function () {
    initClassify(); initSort(); initProbe(); initEp(); initPace(); initMi(); initAcute();
  });
})();
