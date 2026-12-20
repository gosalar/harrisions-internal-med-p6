/* Widgets for ch275-s1: Mitral Regurgitation (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  const num = (v, lo, hi, dflt) => {
    let n = Number(v);
    if (!isFinite(n)) n = dflt;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------ generic one-at-a-time sorter */
  function sorter(id, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    let pos = 0;
    let score = 0;
    let answered = false;

    root.innerHTML =
      '<p class="w-note">' + cfg.intro + '</p>' +
      '<p class="w-note" data-r="count"></p>' +
      '<p class="srt-item" data-r="item"></p>' +
      '<div class="w-choices" role="group" aria-label="' + cfg.label + '" data-r="cats"></div>' +
      '<div class="w-feedback" data-r="fb" aria-live="polite" hidden></div>' +
      '<div class="srt-bar"><button type="button" class="btn primary" data-r="next" hidden>Next</button></div>';

    const q = (r) => root.querySelector('[data-r="' + r + '"]');
    const countEl = q('count');
    const itemEl = q('item');
    const catsEl = q('cats');
    const fb = q('fb');
    const nextBtn = q('next');
    if (!countEl || !itemEl || !catsEl || !fb || !nextBtn) return;

    cfg.cats.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.k = c.k;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = c.label;
      catsEl.appendChild(b);
    });

    function render() {
      answered = false;
      fb.hidden = true;
      fb.textContent = '';
      Array.from(catsEl.querySelectorAll('button')).forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
      if (pos >= items.length) {
        countEl.textContent = 'Finished';
        itemEl.textContent = 'You placed ' + score + ' of ' + items.length + ' correctly.';
        catsEl.hidden = true;
        nextBtn.textContent = 'Sort again';
        nextBtn.hidden = false;
        return;
      }
      catsEl.hidden = false;
      countEl.textContent = 'Item ' + (pos + 1) + ' of ' + items.length + ' · correct so far: ' + score;
      itemEl.innerHTML = items[pos].t;
      nextBtn.hidden = true;
    }

    catsEl.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered || pos >= items.length) return;
      answered = true;
      const it = items[pos];
      const ok = b.dataset.k === it.k;
      if (ok) score += 1;
      Array.from(catsEl.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      const right = cfg.cats.filter((c) => c.k === it.k)[0];
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '✓ Correct. ' : '✕ Not quite: this is <b>' + (right ? right.label : '') + '</b>. ') + it.why;
      nextBtn.textContent = pos + 1 >= items.length ? 'See score' : 'Next';
      nextBtn.hidden = false;
    });

    nextBtn.addEventListener('click', () => {
      if (pos >= items.length) { pos = 0; score = 0; } else { pos += 1; }
      render();
    });

    render();
  }

  function initCause() {
    sorter('w-sort-cause', {
      label: 'Choose a category',
      intro: 'Sort each cause from Table 275-1. Choose the category the book uses.',
      cats: [
        { k: 'acute', label: 'Acute' },
        { k: 'primary', label: 'Chronic primary' },
        { k: 'secondary', label: 'Chronic secondary' },
        { k: 'mixed', label: 'Mixed' }
      ],
      items: [
        { t: 'Papillary muscle rupture (post-MI)', k: 'acute', why: 'Listed under Acute; the posteromedial papillary muscle is involved much more often.' },
        { t: 'Myxomatous degeneration (MVP, Barlow’s, <em>forme fruste</em>)', k: 'primary', why: 'Leaflets and chordae are themselves diseased: chronic primary MR. Rupture of chordae can make it acute-on-chronic.' },
        { t: 'Ischemic cardiomyopathy', k: 'secondary', why: 'Leaflets and chordae are “innocent bystanders”; LV size, shape and function change after prior MI(s).' },
        { t: 'Blunt trauma', k: 'acute', why: 'Acute MR can follow blunt chest wall trauma.' },
        { t: 'Rheumatic fever', k: 'primary', why: 'The rheumatic process deforms the cusps and chordae, and MR can persist after the acute phase.' },
        { t: 'HOCM (with SAM)', k: 'secondary', why: 'The MR is usually dynamic and depends on systolic anterior motion of the anterior leaflet into a narrowed LV outflow tract.' },
        { t: 'Mitral annular calcification', k: 'mixed', why: 'Footnote a: it may include elements of both primary and secondary MR as it may encroach on the leaflets, impair sphincteric function of the annulus, or both.' },
        { t: 'Chordal rupture or leaflet flail (MVP, IE)', k: 'acute', why: 'Listed under Acute in Table 275-1.' },
        { t: 'Dilated cardiomyopathy', k: 'secondary', why: 'Annular dilation and ventricular remodeling contribute once the LV end-diastolic dimension reaches 6 cm.' },
        { t: 'Radiation', k: 'primary', why: 'Leaflet thickening, retraction and calcification, often with annular and chordal involvement.' },
        { t: 'AF with LA enlargement and annular dilation (atrial functional MR)', k: 'secondary', why: 'Atrial remodeling and annular dilation with inadequate leaflet lengthening; less common in the community than MR from LV remodeling.' },
        { t: 'Congenital (cleft, AV canal)', k: 'primary', why: 'A cleft anterior mitral leaflet accompanies ostium primum atrial septal defect.' },
        { t: 'Infective endocarditis causing leaflet perforation or destruction', k: 'acute', why: 'IE appears under Acute; healed IE is a chronic primary cause.' }
      ]
    });
  }

  function initAcute() {
    sorter('w-sort-acute', {
      label: 'Acute or chronic',
      intro: 'Place each finding with the form of severe MR it belongs to.',
      cats: [
        { k: 'acute', label: 'Acute severe MR' },
        { k: 'chronic', label: 'Chronic severe MR' }
      ],
      items: [
        { t: 'Regurgitant volume delivered into a normal-sized LA with normal or reduced compliance', k: 'acute', why: 'LA pressure rises markedly for any increase in LA volume.' },
        { t: 'Marked LA enlargement with increased LA compliance', k: 'chronic', why: 'Little if any rise in LA and pulmonary venous pressure for any increase in volume.' },
        { t: 'Prominent <i>v</i> wave in the LA pressure pulse', k: 'acute', why: 'In chronic MR the <i>v</i> wave is relatively less prominent.' },
        { t: 'Holosystolic murmur with a plateau configuration', k: 'chronic', why: 'It reflects the near-constant LV-LA pressure gradient.' },
        { t: 'Early, decrescendo murmur ending well before S<sub>2</sub>', k: 'acute', why: 'The LV-LA gradient progressively diminishes as LA pressure rises rapidly.' },
        { t: 'Severe fatigue and exhaustion from low forward CO', k: 'chronic', why: 'Symptoms of pulmonary congestion are less prominent initially.' },
        { t: 'Pulmonary edema is common', k: 'acute', why: 'LA and pulmonary venous pressures are markedly elevated.' },
        { t: 'AF almost invariably present', k: 'chronic', why: 'AF is almost invariably present once the LA dilates significantly.' },
        { t: 'Arterial pressure may be reduced with a narrow pulse pressure; apical impulse not displaced', k: 'acute', why: 'In chronic MR the arterial pressure is usually normal and the apex beat is often displaced laterally.' },
        { t: 'Hyperdynamic LV with apical thrill and laterally displaced apex beat', k: 'chronic', why: 'These are the chronic severe MR findings.' },
        { t: 'Fourth heart sound in a patient in sinus rhythm', k: 'acute', why: 'A fourth heart sound is often audible in acute severe MR in sinus rhythm.' },
        { t: 'LA so large that it forms the right border of the cardiac silhouette', k: 'chronic', why: 'Seen late in the course of chronic MR.' },
        { t: 'Asymmetric pulmonary edema on the chest film', k: 'acute', why: 'Occurs if the jet is directed predominantly to the orifice of an upper lobe pulmonary vein.' }
      ]
    });
  }

  /* ------------------------------------------------------- severity calculator */
  function initSeverity() {
    const root = document.querySelector('#w-sev .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="sev-rvol">Regurgitant volume (mL/beat)</label><output for="sev-rvol" id="sev-rvol-o">45</output>' +
          '<input id="sev-rvol" type="range" min="0" max="120" step="1" value="45"></div>' +
        '<div class="w-row"><label for="sev-rf">Regurgitant fraction (%)</label><output for="sev-rf" id="sev-rf-o">40</output>' +
          '<input id="sev-rf" type="range" min="0" max="90" step="1" value="40"></div>' +
        '<div class="w-row"><label for="sev-ero">Effective regurgitant orifice area (cm²)</label><output for="sev-ero" id="sev-ero-o">0.25</output>' +
          '<input id="sev-ero" type="range" min="0" max="0.8" step="0.01" value="0.25"></div>' +
        '<div class="w-row"><label for="sev-ef">LV ejection fraction (%)</label><output for="sev-ef" id="sev-ef-o">65</output>' +
          '<input id="sev-ef" type="range" min="20" max="80" step="1" value="65"></div>' +
        '<p class="w-note">Chronic severe MR: regurgitant volume ≥60 mL/beat, RF ≥50% and effective regurgitant orifice area ≥0.40 cm².</p>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="sev-n">0 of 3</span> criteria met' +
        '<div class="meter" style="margin:8px 0"><i id="sev-bar" style="width:0%"></i></div>' +
        '<div id="sev-verdict" style="font-weight:650"></div>' +
        '<ul class="sev-list" id="sev-list"></ul>' +
        '<p class="w-note" id="sev-ef-msg" style="margin-top:10px"></p>' +
      '</div></div>';
    const g = (id) => root.querySelector('#' + id);
    const rvolI = g('sev-rvol'), rfI = g('sev-rf'), eroI = g('sev-ero'), efI = g('sev-ef');
    const rvolO = g('sev-rvol-o'), rfO = g('sev-rf-o'), eroO = g('sev-ero-o'), efO = g('sev-ef-o');
    const nEl = g('sev-n'), bar = g('sev-bar'), verdict = g('sev-verdict'), list = g('sev-list'), efMsg = g('sev-ef-msg');
    if (!rvolI || !rfI || !eroI || !efI || !nEl || !bar || !verdict || !list || !efMsg) return;

    function update() {
      const rvol = num(rvolI.value, 0, 120, 45);
      const rf = num(rfI.value, 0, 90, 40);
      const ero = num(eroI.value, 0, 0.8, 0.25);
      const ef = num(efI.value, 20, 80, 65);
      rvolO.textContent = String(Math.round(rvol));
      rfO.textContent = String(Math.round(rf));
      eroO.textContent = ero.toFixed(2);
      efO.textContent = String(Math.round(ef));
      const a = rvol >= 60, b = rf >= 50, c = ero >= 0.4;
      const n = (a ? 1 : 0) + (b ? 1 : 0) + (c ? 1 : 0);
      nEl.textContent = n + ' of 3';
      bar.style.width = Math.max(0, Math.min(100, Math.round(n / 3 * 100))) + '%';
      verdict.textContent = n === 3
        ? 'Meets the book’s definition of chronic severe MR.'
        : 'Does not meet all three criteria for chronic severe MR.';
      const row = (ok, txt) => '<li>' + (ok ? '✓ ' : '✕ ') + txt + '</li>';
      list.innerHTML =
        row(a, 'Regurgitant volume ' + Math.round(rvol) + ' mL/beat ' + (a ? '(≥60)' : '(below 60)')) +
        row(b, 'RF ' + Math.round(rf) + '% ' + (b ? '(≥50%)' : '(below 50%)')) +
        row(c, 'ERO ' + ero.toFixed(2) + ' cm² ' + (c ? '(≥0.40)' : '(below 0.40)'));
      efMsg.textContent = ef < 60
        ? 'EF ' + Math.round(ef) + '%: in severe MR the EF rises when LV function is normal, so even a modest reduction (<60%) reflects significant contractile dysfunction.'
        : 'EF ' + Math.round(ef) + '%: compatible with preserved LV function, because the EF rises in severe MR when LV function is normal. In secondary MR, remember that echo/Doppler can underappreciate severity, so lesser degrees may carry greater prognostic weight.';
    }
    [rvolI, rfI, eroI, efI].forEach((i) => i.addEventListener('input', update));
    update();
  }

  /* ------------------------------------------------------------ murmur explorer */
  function initMurmur() {
    const root = document.querySelector('#w-murmur .w-body');
    if (!root) return;
    const NA = 'Not specified in this chapter.';
    const L = {
      chronic: {
        timing: 'Usually holosystolic with a plateau configuration (near-constant LV-LA pressure gradient). At least grade III/VI is the most characteristic finding.',
        where: 'Most prominent at the apex and radiates to the axilla.',
        other: 'S<sub>1</sub> absent, soft or buried in the murmur; wide but physiologic S<sub>2</sub> splitting; low-pitched S<sub>3</sub>, possibly followed by a short rumbling mid-diastolic murmur.',
        man: true
      },
      acute: {
        timing: 'Early in timing, decrescendo, ending well before S<sub>2</sub> (ceases in mid-to-late systole).',
        where: NA,
        other: 'A fourth heart sound is often audible in sinus rhythm; arterial pressure may be reduced; the apical impulse is not displaced; signs of pulmonary congestion are prominent.',
        man: false
      },
      posterior: {
        timing: NA,
        where: 'The regurgitant jet is eccentric and directed anteriorly, striking the LA wall adjacent to the aortic root. The murmur is transmitted to the base of the heart and may be confused with the murmur of AS.',
        other: 'With ruptured chordae the murmur may have a cooing or “seagull” quality; a flail leaflet may give a musical quality.',
        man: false
      },
      anterior: {
        timing: NA,
        where: 'The murmur associated with anterior leaflet prolapse or flail is directed to the axilla.',
        other: 'A flail leaflet may produce a murmur with a musical quality.',
        man: false
      }
    };
    root.innerHTML =
      '<div class="w-row" style="grid-template-columns:minmax(0,1fr)"><label for="mm-sel">Lesion</label>' +
        '<select id="mm-sel" class="w-select">' +
          '<option value="chronic">Chronic severe MR (typical)</option>' +
          '<option value="acute">Acute severe MR</option>' +
          '<option value="posterior">Ruptured chordae, or posterior leaflet prolapse/flail</option>' +
          '<option value="anterior">Anterior leaflet prolapse or flail</option>' +
        '</select></div>' +
      '<div class="w-choices" role="group" aria-label="Maneuver" id="mm-man">' +
        '<button type="button" data-m="none" aria-pressed="true">Rest</button>' +
        '<button type="button" data-m="grip" aria-pressed="false">Handgrip</button>' +
        '<button type="button" data-m="valsalva" aria-pressed="false">Valsalva strain</button>' +
      '</div>' +
      '<div class="mm-grid" aria-live="polite">' +
        '<div><b>Timing and shape</b><span id="mm-timing"></span></div>' +
        '<div><b>Where it goes</b><span id="mm-where"></span></div>' +
        '<div><b>Other findings</b><span id="mm-other"></span></div>' +
        '<div><b>Maneuver</b><span id="mm-man-out"></span></div>' +
      '</div>';
    const sel = root.querySelector('#mm-sel');
    const manBox = root.querySelector('#mm-man');
    const out = (id) => root.querySelector('#' + id);
    if (!sel || !manBox || !out('mm-timing') || !out('mm-where') || !out('mm-other') || !out('mm-man-out')) return;
    let man = 'none';
    function update() {
      const d = L[sel.value] || L.chronic;
      out('mm-timing').innerHTML = d.timing;
      out('mm-where').innerHTML = d.where;
      out('mm-other').innerHTML = d.other;
      let m;
      if (man === 'none') {
        m = 'Choose a maneuver to see the book’s response.';
      } else if (!d.man) {
        m = 'The book gives the maneuver response for the systolic murmur of chronic MR not due to MVP.';
      } else if (man === 'grip') {
        m = 'Intensified by isometric exercise (handgrip).';
      } else {
        m = 'Reduced during the strain phase of the Valsalva maneuver, because of the associated decrease in LV preload.';
      }
      out('mm-man-out').textContent = m;
    }
    sel.addEventListener('change', update);
    manBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-m]');
      if (!b) return;
      man = b.dataset.m;
      Array.from(manBox.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
    update();
  }

  /* ------------------------------------------------ choose-the-next-step walkthrough */
  function initPlan() {
    const root = document.querySelector('#w-plan .w-body');
    if (!root) return;
    const cases = [
      { tag: 'Primary MR', q: 'Chronic severe primary (degenerative) MR now causes symptoms due to MR (Stage D). Repair looks feasible. What is the next step?',
        o: ['Continue surveillance echocardiography', 'Start vasodilators alone', 'MV surgery, repairing rather than replacing the valve (Class 1)', 'Transcatheter edge-to-edge repair first'], a: 2,
        why: 'Surgery for chronic severe primary MR is indicated once symptoms occur, especially if repair is feasible. Repair is strongly preferred over replacement whenever feasible. TEER is reserved for high or prohibitive surgical risk.' },
      { tag: 'Primary MR', q: 'Asymptomatic severe primary MR in sinus rhythm. LVEF is 58% and LV ESD is 36 mm. What now?',
        o: ['Reassure and repeat the echo later', 'MV surgery (Stage C2: EF ≤60%)', 'Anticoagulate with warfarin', 'Start sodium nitroprusside'], a: 1,
        why: 'Surgery is recommended for asymptomatic patients with LV dysfunction, an EF ≤60% or an LV ESD ≥40 mm. The aim is to avoid waiting for LV function to decline further.' },
      { tag: 'Primary MR', q: 'Asymptomatic severe primary MR with LVEF >60% and LV ESD <40 mm (Stage C1). Expected surgical mortality is <1% with >95% likelihood of a successful, durable repair without residual MR. Which option fits Fig. 275-2?',
        o: ['Repair at a primary or comprehensive valve center (2a)', 'Lifelong medical therapy only', 'Valve replacement (2b)', 'TEER (2a)'], a: 0,
        why: 'The book lists mitral valve anatomy predicting a >95% likelihood of successful and durable repair in a low surgical risk patient as an indication for early consideration of repair in asymptomatic patients.' },
      { tag: 'Primary MR', q: 'Same asymptomatic Stage C1 patient, but the expected-repair criteria are not met and three serial studies show progressive increase in LV size or decrease in LVEF. Which box of Fig. 275-2?',
        o: ['MV repair or replacement (2b)', 'Observe without further imaging', 'TEER (2a)', 'Surgery is contraindicated'], a: 0,
        why: 'The “No” branch leads to the box for a progressive increase in LV size or decrease in LVEF on at least 3 studies, and then to MV repair or replacement (2b).' },
      { tag: 'Primary MR', q: 'Symptomatic degenerative primary MR, high or prohibitive surgical risk, anatomy favorable for a transcatheter approach and life expectancy >1 year. Best option?',
        o: ['Open valve replacement', 'MV repair at a primary center', 'Transcatheter edge-to-edge repair (2a)', 'Cardiac resynchronization therapy'], a: 2,
        why: 'Two clip systems are available for degenerative MR in symptomatic patients at high or prohibitive surgical risk, with appropriate anatomy on transesophageal imaging.' },
      { tag: 'Secondary MR', q: 'Ischemic cardiomyopathy with symptomatic severe secondary MR. What comes first in Fig. 275-3?',
        o: ['Immediate TEER', 'GDMT supervised by a heart failure specialist (Class 1)', 'Surgical replacement', 'Mitral annuloplasty with an undersized ring'], a: 1,
        why: 'Secondary MR can diminish with aggressive GDMT (diuretics, beta blockers, ACE inhibitors/ARBs, angiotensin-neprilysin inhibitors, MRAs, SGLT2 inhibitors) and CRT when indicated. Surgical referral is made only after these attempts.' },
      { tag: 'Secondary MR', q: 'Severe secondary MR with LVEF 35% and persistent symptoms on optimal GDMT. Mitral anatomy is favorable, LV ESD ≤70 mm and PASP ≤70 mm Hg. Which option does Fig. 275-3 give?',
        o: ['Transcatheter edge-to-edge MV repair (2a)', 'No further treatment', 'Heart transplant', 'Antibiotic prophylaxis'], a: 0,
        why: 'TEER with a clip plus medical therapy beat medical therapy alone through 5 years, with fewer HF hospitalizations and lower all-cause mortality.' },
      { tag: 'Secondary MR', q: 'A patient with severe ischemic secondary MR is already undergoing CABG. What does Fig. 275-3 advise?',
        o: ['Do nothing to the valve', 'MV surgery (2a); replacement may be preferred over repair for ischemic MR', 'TEER after discharge only', 'Valve surgery contraindicated'], a: 1,
        why: 'Surgery for ischemic MR most often involves simultaneous coronary revascularization. Repair has lower perioperative mortality than replacement but significantly higher recurrence of MR over time.' },
      { tag: 'Acute MR', q: 'Post-MI papillary muscle rupture with acute severe MR and pulmonary edema. What is the plan?',
        o: ['Elective surgery in several weeks', 'Stabilize (diuretics, IV vasodilators such as sodium nitroprusside, possibly mechanical circulatory support) and operate emergently', 'TEER as first line', 'Warfarin alone'], a: 1,
        why: 'Patients with acute severe MR require urgent stabilization and preparation for surgery. Surgical correction will be necessary emergently in the case of papillary muscle rupture.' },
      { tag: 'Medical', q: 'Chronic severe MR with new AF and moderate rheumatic mitral stenosis. Which anticoagulant?',
        o: ['Apixaban', 'Rivaroxaban', 'Warfarin, guided by the CHA₂DS₂-VASc risk score', 'None needed'], a: 2,
        why: 'Anticoagulation should be provided with warfarin or a direct oral agent if AF intervenes, but DOACs should not be used with moderate or severe rheumatic mitral stenosis, or in patients with mechanical prosthetic valves.' }
    ];
    let pos = 0, score = 0, answered = false;
    root.innerHTML =
      '<p class="w-note" data-r="count"></p>' +
      '<p class="pl-tag" data-r="tag"></p>' +
      '<p class="pl-q" data-r="q"></p>' +
      '<div class="w-choices" role="group" aria-label="Choose the next step" data-r="opts"></div>' +
      '<div class="w-feedback" data-r="fb" aria-live="polite" hidden></div>' +
      '<div class="pl-bar"><button type="button" class="btn" data-r="prev">Previous</button><button type="button" class="btn primary" data-r="next" disabled>Next</button></div>';
    const q = (r) => root.querySelector('[data-r="' + r + '"]');
    const countEl = q('count'), tagEl = q('tag'), qEl = q('q'), optsEl = q('opts'), fb = q('fb'), prev = q('prev'), next = q('next');
    if (!countEl || !tagEl || !qEl || !optsEl || !fb || !prev || !next) return;
    const done = {};

    function render() {
      const c = cases[pos];
      answered = Object.prototype.hasOwnProperty.call(done, pos);
      countEl.textContent = 'Case ' + (pos + 1) + ' of ' + cases.length + ' · correct so far: ' + score;
      tagEl.textContent = c.tag;
      qEl.textContent = c.q;
      optsEl.innerHTML = '';
      c.o.forEach((t, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.i = String(i);
        b.setAttribute('aria-pressed', answered && done[pos] === i ? 'true' : 'false');
        b.textContent = t;
        b.disabled = answered;
        optsEl.appendChild(b);
      });
      if (answered) {
        const ok = done[pos] === c.a;
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ The better choice: ' + c.o[c.a] + '. ') + c.why;
      } else {
        fb.hidden = true;
      }
      prev.disabled = pos === 0;
      next.disabled = !answered || pos >= cases.length - 1;
    }

    optsEl.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || answered) return;
      const i = Number(b.dataset.i);
      if (!isFinite(i)) return;
      done[pos] = i;
      if (i === cases[pos].a) score += 1;
      render();
    });
    prev.addEventListener('click', () => { if (pos > 0) { pos -= 1; render(); } });
    next.addEventListener('click', () => { if (pos < cases.length - 1) { pos += 1; render(); } });
    render();
  }

  Site.ready(() => {
    initCause();
    initAcute();
    initSeverity();
    initMurmur();
    initPlan();
  });
})();
