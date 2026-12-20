/* Chapter 294 · Pulmonary Hypertension — page widgets.
   Each widget is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------------ BMPR2 pathway sorter */
  function initPathway() {
    const root = document.querySelector('#w-pathway .w-body');
    if (!root) return;

    const items = [
      { name: 'BMPR-II', side: 'anti', why: 'The BMP receptor type II carries the antiproliferative BMP signal; PAH is associated with dysregulation of the BMPR-II–Smad1/5/8 pathway.' },
      { name: 'pSmad1/5/8', side: 'anti', why: 'Phosphorylated Smad1/5/8 is the antiproliferative output of BMPR-II–ALK 1/2/3/6 signalling.' },
      { name: 'activin A', side: 'pro', why: 'An activin ligand that rises when BMPR-II signalling falls and drives the proproliferative arm.' },
      { name: 'GDF8', side: 'pro', why: 'Growth differentiation factor 8 is one of the activin-like ligands increased in PAH.' },
      { name: 'GDF11', side: 'pro', why: 'GDF11, like GDF8 and activin A, signals through the ActRIIA–Smad2/3 arm.' },
      { name: 'ActRIIA', side: 'pro', why: 'Activin receptor type IIA transmits the proproliferative activin–Smad2/3 signal; sotatercept blocks it.' },
      { name: 'pSmad2/3', side: 'pro', why: 'Phosphorylated Smad2/3 is the proproliferative output and also drives gremlin-1 and noggin.' },
      { name: 'gremlin-1', side: 'pro', why: 'An endogenous BMP antagonist induced by pSmad2/3; it further reduces BMP–Smad1/5/8 signalling, so it reinforces the proproliferative shift.' },
      { name: 'noggin', side: 'pro', why: 'The second endogenous BMP antagonist induced by pSmad2/3, feeding back to suppress the antiproliferative arm.' }
    ];

    root.innerHTML =
      '<p class="w-note" id="pw-count">Signal 1 of ' + items.length + '</p>' +
      '<div class="w-out" aria-live="polite" style="margin:8px 0">' +
        '<span class="w-big" id="pw-name">BMPR-II</span>' +
      '</div>' +
      '<div class="w-choices" id="pw-btns" role="group" aria-label="Choose the signalling arm">' +
        '<button type="button" data-side="anti">Antiproliferative · BMP–Smad1/5/8</button>' +
        '<button type="button" data-side="pro">Proproliferative · activin–Smad2/3</button>' +
      '</div>' +
      '<div class="w-feedback" id="pw-fb" aria-live="polite" hidden></div>' +
      '<button class="btn" type="button" id="pw-next" hidden>Next signal</button>' +
      '<button class="btn" type="button" id="pw-reset" style="margin-left:8px">Start again</button>';

    const name = root.querySelector('#pw-name');
    const count = root.querySelector('#pw-count');
    const btns = root.querySelector('#pw-btns');
    const fb = root.querySelector('#pw-fb');
    const next = root.querySelector('#pw-next');
    const reset = root.querySelector('#pw-reset');
    if (!name || !count || !btns || !fb || !next || !reset) return;

    let i = 0;
    let score = 0;
    let answered = false;

    function show() {
      answered = false;
      name.textContent = items[i].name;
      count.textContent = 'Signal ' + (i + 1) + ' of ' + items.length;
      fb.hidden = true;
      next.hidden = true;
      Array.from(btns.querySelectorAll('button')).forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
    }

    btns.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-side]');
      if (!b || answered) return;
      answered = true;
      const item = items[i];
      const ok = b.dataset.side === item.side;
      if (ok) score += 1;
      Array.from(btns.querySelectorAll('button')).forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not this arm. ') + item.why;
      next.hidden = false;
      next.textContent = i + 1 < items.length ? 'Next signal' : 'See result';
    });

    next.addEventListener('click', function () {
      if (i + 1 < items.length) {
        i += 1;
        show();
      } else {
        answered = true;
        name.textContent = 'Result';
        count.textContent = 'You placed ' + score + ' of ' + items.length + ' correctly';
        fb.hidden = false;
        fb.className = 'w-feedback ' + (score === items.length ? 'ok' : '');
        fb.textContent = score === items.length
          ? 'Every signal placed. The therapeutic point: sotatercept blocks activin receptor II–ALK 4/5/7 signal transduction to upregulate BMPR2 bioactivity, rebalancing the TGF-β–BMPR2 pathway.'
          : 'Revisit Figure 294-2: BMPR-II and pSmad1/5/8 are the antiproliferative arm; activin A, GDF8, GDF11, ActRIIA, pSmad2/3, gremlin-1 and noggin all belong to the proproliferative shift.';
        next.hidden = true;
      }
    });

    reset.addEventListener('click', function () {
      i = 0;
      score = 0;
      show();
    });

    show();
  }

  /* --------------------------------------------- right heart catheter classifier */
  function initRhc() {
    const root = document.querySelector('#w-rhc .w-body');
    if (!root) return;

    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="rhc-mpap">mPAP (mmHg)</label>' +
            '<output for="rhc-mpap" id="rhc-mpap-out">32</output>' +
            '<input id="rhc-mpap" type="range" min="10" max="60" step="1" value="32">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="rhc-pawp">PAWP (mmHg)</label>' +
            '<output for="rhc-pawp" id="rhc-pawp-out">10</output>' +
            '<input id="rhc-pawp" type="range" min="2" max="35" step="1" value="10">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="rhc-pvr">PVR (WU)</label>' +
            '<output for="rhc-pvr" id="rhc-pvr-out">4.1</output>' +
            '<input id="rhc-pvr" type="range" min="0.5" max="15" step="0.1" value="4.1">' +
          '</div>' +
          '<p class="w-note">Book thresholds: PH is mPAP &gt;20 mmHg; precapillary adds PVR &gt;2.0 WU and PAWP ≤15 mmHg; postcapillary is PAWP &gt;15 mmHg.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="rhc-class" style="font-weight:650">Precapillary PH</div>' +
          '<p class="w-note" id="rhc-why" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>';

    const mpap = root.querySelector('#rhc-mpap');
    const pawp = root.querySelector('#rhc-pawp');
    const pvr = root.querySelector('#rhc-pvr');
    const mOut = root.querySelector('#rhc-mpap-out');
    const pOut = root.querySelector('#rhc-pawp-out');
    const vOut = root.querySelector('#rhc-pvr-out');
    const cls = root.querySelector('#rhc-class');
    const why = root.querySelector('#rhc-why');
    if (!mpap || !pawp || !pvr || !mOut || !pOut || !vOut || !cls || !why) return;

    function update() {
      const m = Math.max(10, Math.min(60, Number(mpap.value) || 32));
      const p = Math.max(2, Math.min(35, Number(pawp.value) || 10));
      const v = Math.max(0.5, Math.min(15, Number(pvr.value) || 4.1));
      mOut.textContent = String(Math.round(m));
      pOut.textContent = String(Math.round(p));
      vOut.textContent = v.toFixed(1);

      let label, text;
      if (m <= 20) {
        label = 'No PH by the current definition';
        text = 'mPAP must be >20 mmHg to diagnose PH. A PVR or PAWP abnormality alone does not meet the book’s PH definition.';
      } else if (p <= 15 && v > 2.0) {
        label = 'Precapillary PH';
        text = 'mPAP >20, PAWP ≤15 and PVR >2.0. Isolated precapillary PH is most often due to primary lung disease, PAH, or CTEPH. Beware the left heart disease patient diuresed aggressively before RHC: diuresis can mask the true profile.';
      } else if (p > 15 && v <= 2.0) {
        label = 'Isolated postcapillary PH';
        text = 'mPAP >20, PAWP >15 and PVR ≤2.0. Seen in mitral valvular disease, left ventricular systolic dysfunction, HFpEF, HCM and amyloid cardiomyopathy; PAH cannot be diagnosed with it.';
      } else if (p > 15 && v > 2.0) {
        label = 'Combined pre-/postcapillary PH';
        text = 'mPAP >20, PAWP >15 and PVR >2.0. The same etiologies as isolated postcapillary PH; chronic vascular congestion due to left atrial hypertension has resulted in substantial pulmonary vascular remodeling. PAH cannot be diagnosed with this profile.';
      } else {
        label = 'mPAP >20, but not a precapillary profile';
        text = 'PAWP ≤15 with PVR ≤2.0 fits none of the three profiles in Fig. 294-7: isolated precapillary PH also requires PVR >2.0 WU, and postcapillary PH requires PAWP >15 mmHg.';
      }
      cls.textContent = label;
      why.textContent = text;
    }

    [mpap, pawp, pvr].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* ------------------------------------------------- WSPH group classifier */
  function initWsph() {
    const root = document.querySelector('#w-wsph .w-body');
    if (!root) return;

    const items = [
      { name: 'Idiopathic PAH', group: 1 },
      { name: 'Heart failure with preserved ejection fraction', group: 2 },
      { name: 'COPD with emphysema', group: 3 },
      { name: 'Chronic thromboembolic PH', group: 4 },
      { name: 'Sickle cell disease', group: 5 },
      { name: 'Schistosomiasis-associated PAH', group: 1 },
      { name: 'Mitral stenosis', group: 2 },
      { name: 'Sarcoidosis', group: 5 },
      { name: 'Obesity-hypoventilation syndrome', group: 3 },
      { name: 'Pulmonary tumour thrombotic microangiopathy', group: 5 }
    ];

    let html = '<p class="w-note">Choose the WSPH group for each disease, then check your answers.</p>';
    items.forEach(function (it, idx) {
      html += '<div class="w-row" style="display:block">' +
        '<label for="wsph-' + idx + '" style="display:block;margin-bottom:4px">' + it.name + '</label>' +
        '<select class="w-select" id="wsph-' + idx + '">' +
          '<option value="">Choose a group…</option>' +
          '<option value="1">Group 1 · PAH</option>' +
          '<option value="2">Group 2 · left heart disease</option>' +
          '<option value="3">Group 3 · lung disease/hypoxia</option>' +
          '<option value="4">Group 4 · pulmonary artery obstruction</option>' +
          '<option value="5">Group 5 · unclear/multifactorial</option>' +
        '</select>' +
        '<p class="w-note" id="wsph-fb-' + idx + '" style="margin:4px 0 0"></p>' +
      '</div>';
    });
    html += '<button class="btn primary" type="button" id="wsph-check">Check answers</button>' +
      '<div class="w-feedback" id="wsph-total" aria-live="polite" hidden></div>';
    root.innerHTML = html;

    const selects = items.map(function (_, idx) { return root.querySelector('#wsph-' + idx); });
    const check = root.querySelector('#wsph-check');
    const total = root.querySelector('#wsph-total');
    if (!check || !total || selects.some(function (s) { return !s; })) return;

    check.addEventListener('click', function () {
      let correct = 0;
      let answered = 0;
      items.forEach(function (it, idx) {
        const sel = selects[idx];
        const fb = root.querySelector('#wsph-fb-' + idx);
        if (!fb) return;
        if (!sel.value) {
          fb.textContent = '';
          return;
        }
        answered += 1;
        const ok = Number(sel.value) === it.group;
        if (ok) correct += 1;
        fb.textContent = ok ? 'Correct — group ' + it.group + '.' : 'No — this belongs in group ' + it.group + '.';
        fb.style.color = ok ? 'var(--green)' : 'var(--coral)';
      });
      total.hidden = false;
      if (answered < items.length) {
        total.className = 'w-feedback no';
        total.textContent = 'You have answered ' + answered + ' of ' + items.length + '. Fill in the rest to see the full score.';
      } else if (correct === items.length) {
        total.className = 'w-feedback ok';
        total.textContent = 'All ten correct. The five groups are PAH, left heart disease, lung disease/hypoxia, pulmonary artery obstruction, and unclear/multifactorial disease.';
      } else {
        total.className = 'w-feedback no';
        total.textContent = 'You placed ' + correct + ' of ' + items.length + ' correctly. Recheck Table 294-1: schistosomiasis sits inside group 1, while sickle cell disease and sarcoidosis are group 5.';
      }
    });
  }

  /* ------------------------------------------------- treatment decision walk */
  function initTreatment() {
    const root = document.querySelector('#w-treatment .w-body');
    if (!root) return;

    const highRisk = 'chest pain, syncope, WHO FC IV, pV<sub>O2</sub> &lt;11 mL/kg/min, NT-proBNP &gt;1100 ng/mL, at least moderate pericardial effusion, cardiac index &lt;2.0 L/min/m², or PVR ≥12 WU';

    root.innerHTML =
      '<div id="tx-step">' +
        '<p class="w-note" id="tx-count">Step 1 of 2</p>' +
        '<p id="tx-q" style="font-weight:650;margin:6px 0">Has vasoreactivity testing been positive, with no high-risk findings?</p>' +
        '<div class="w-choices" id="tx-btns" role="group" aria-label="Answer the treatment question">' +
          '<button type="button" data-answer="yes">Yes</button>' +
          '<button type="button" data-answer="no">No</button>' +
        '</div>' +
        '<div class="w-feedback" id="tx-fb" aria-live="polite" hidden></div>' +
        '<button class="btn" type="button" id="tx-reset" hidden>Start again</button>' +
      '</div>';

    const q = root.querySelector('#tx-q');
    const btns = root.querySelector('#tx-btns');
    const fb = root.querySelector('#tx-fb');
    const count = root.querySelector('#tx-count');
    const reset = root.querySelector('#tx-reset');
    if (!q || !btns || !fb || !count || !reset) return;

    let step = 1;

    function askVaso() {
      step = 1;
      count.textContent = 'Step 1 of 2';
      q.textContent = 'Has vasoreactivity testing been positive, with no high-risk findings?';
      fb.hidden = true;
      reset.hidden = true;
      btns.hidden = false;
      Array.from(btns.querySelectorAll('button')).forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
    }

    function askRisk() {
      step = 2;
      count.textContent = 'Step 2 of 2';
      q.textContent = 'Does the patient have any high-risk finding?';
      fb.hidden = true;
      btns.hidden = false;
      Array.from(btns.querySelectorAll('button')).forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
    }

    function finish(label, text, ok) {
      btns.hidden = true;
      reset.hidden = false;
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : '');
      fb.textContent = label + ' ' + text;
    }

    btns.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-answer]');
      if (!b) return;
      const yes = b.dataset.answer === 'yes';
      if (step === 1) {
        if (yes) {
          finish('Oral calcium channel antagonist therapy.', 'A positive vasoreactivity response without high-risk findings is the one pathway to calcium channel blockers, titrated to the best balance of benefit and adverse effect. (Fewer than 5% of patients qualify.)', true);
        } else {
          askRisk();
        }
      } else if (step === 2) {
        if (yes) {
          finish('i.v. or s.c. prostacyclin plus ambrisentan and tadalafil.', 'High-risk, non-vasoreactive PAH gets up-front parenteral prostacyclin (treprostinil by IV or SC route) plus the PDE5 inhibitor tadalafil and the ERA ambrisentan.', true);
        } else {
          finish('Ambrisentan plus tadalafil, or macitentan plus tadalafil.', 'Non-vasoreactive PAH without high-risk findings starts dual oral therapy: ambrisentan plus tadalafil or the alternate ERA macitentan plus tadalafil.', true);
        }
      }
      Array.from(btns.querySelectorAll('button')).forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
    });

    reset.addEventListener('click', askVaso);

    /* Expose the high-risk list under the widget as a static definition. */
    const note = document.createElement('p');
    note.className = 'w-note';
    note.style.marginTop = '10px';
    note.innerHTML = 'High-risk findings in the algorithm: ' + highRisk + '.';
    root.appendChild(note);

    askVaso();
  }

  /* ---------------------------------------------- drug–pathway sorter */
  function initDrugs() {
    const root = document.querySelector('#w-drugs .w-body');
    if (!root) return;

    const items = [
      { name: 'Epoprostenol', side: 'pgi', why: 'A prostacyclin derivative given as a continuous intravenous infusion; it replaces the deficient PGI₂ signal.' },
      { name: 'Iloprost', side: 'pgi', why: 'An inhaled prostacyclin derivative approved for PAH with severe heart failure symptoms.' },
      { name: 'Treprostinil', side: 'pgi', why: 'A prostacyclin derivative with a longer half-life than epoprostenol; given IV, subcutaneous, inhaled or oral.' },
      { name: 'Selexipag', side: 'pgi', why: 'An oral nonprostanoid that binds the prostaglandin I₂ (IP) receptor with high affinity — still the prostacyclin pathway.' },
      { name: 'Bosentan', side: 'et', why: 'A nonselective ETA/B endothelin receptor antagonist.' },
      { name: 'Ambrisentan', side: 'et', why: 'A selective ETA endothelin receptor antagonist.' },
      { name: 'Macitentan', side: 'et', why: 'A nonselective ETA/B endothelin receptor antagonist with optimized receptor binding affinity.' },
      { name: 'Sildenafil', side: 'no', why: 'A PDE5 inhibitor: it prevents hydrolysis of cGMP, maximizing NO•-dependent vasodilation.' },
      { name: 'Tadalafil', side: 'no', why: 'The second PDE5 inhibitor used in PAH; like sildenafil it preserves cGMP.' },
      { name: 'Riociguat', side: 'no', why: 'A soluble guanylyl cyclase stimulator: it stabilizes the NO•–sGC interaction and stimulates sGC directly, independent of NO•.' }
    ];

    root.innerHTML =
      '<p class="w-note" id="dr-count">Drug 1 of ' + items.length + '</p>' +
      '<div class="w-out" aria-live="polite" style="margin:8px 0">' +
        '<span class="w-big" id="dr-name">Epoprostenol</span>' +
      '</div>' +
      '<div class="w-choices" id="dr-btns" role="group" aria-label="Choose the drug pathway">' +
        '<button type="button" data-side="pgi">Prostacyclin (PGI₂)</button>' +
        '<button type="button" data-side="no">Nitric oxide–cGMP</button>' +
        '<button type="button" data-side="et">Endothelin</button>' +
      '</div>' +
      '<div class="w-feedback" id="dr-fb" aria-live="polite" hidden></div>' +
      '<button class="btn" type="button" id="dr-next" hidden>Next drug</button>' +
      '<button class="btn" type="button" id="dr-reset" style="margin-left:8px">Start again</button>';

    const name = root.querySelector('#dr-name');
    const count = root.querySelector('#dr-count');
    const btns = root.querySelector('#dr-btns');
    const fb = root.querySelector('#dr-fb');
    const next = root.querySelector('#dr-next');
    const reset = root.querySelector('#dr-reset');
    if (!name || !count || !btns || !fb || !next || !reset) return;

    let i = 0;
    let score = 0;
    let answered = false;

    function show() {
      answered = false;
      name.textContent = items[i].name;
      count.textContent = 'Drug ' + (i + 1) + ' of ' + items.length;
      fb.hidden = true;
      next.hidden = true;
      Array.from(btns.querySelectorAll('button')).forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
    }

    btns.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-side]');
      if (!b || answered) return;
      answered = true;
      const item = items[i];
      const ok = b.dataset.side === item.side;
      if (ok) score += 1;
      Array.from(btns.querySelectorAll('button')).forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not that pathway. ') + item.why;
      next.hidden = false;
      next.textContent = i + 1 < items.length ? 'Next drug' : 'See result';
    });

    next.addEventListener('click', function () {
      if (i + 1 < items.length) {
        i += 1;
        show();
      } else {
        answered = true;
        name.textContent = 'Result';
        count.textContent = 'You placed ' + score + ' of ' + items.length + ' correctly';
        fb.hidden = false;
        fb.className = 'w-feedback ' + (score === items.length ? 'ok' : '');
        fb.textContent = score === items.length
          ? 'Every drug placed. In the book, all approved PAH therapies act on prostacyclin, nitric oxide or endothelin signalling; sotatercept, an activin signal inhibitor, has since been approved (see the correction on this page).'
          : 'Revisit Table 294-2 and the three pathway headings: prostanoids and selexipag act on prostacyclin, the three ERAs on endothelin, and the PDE5 inhibitors plus riociguat on NO–cGMP.';
        next.hidden = true;
      }
    });

    reset.addEventListener('click', function () {
      i = 0;
      score = 0;
      show();
    });

    show();
  }

  /* ---------------------------------------------------- CTEPH case decision */
  function initCase() {
    const box = document.querySelector('#case-cteph-choices');
    const fb = document.querySelector('#case-cteph-feedback');
    if (!box || !fb) return;
    const replies = {
      a: { ok: false, text: 'No. The cause is not yet established, and with a prior pulmonary embolism he is at increased risk for CTEPH, which should be considered in any PH of unclear etiology. CTEPH is curable in many patients by surgical endarterectomy, yet it is widely underdiagnosed.' },
      b: { ok: true, text: 'Right. Ventilation–perfusion scanning is still the primary test to screen and diagnose CTEPH, which should be considered in any PH of unclear etiology. CT angiography then helps stage the thromboembolic burden for operative candidacy, and digital subtraction pulmonary angiography is the definitive diagnostic procedure.' },
      c: { ok: false, text: 'Not yet. Echocardiography has already suggested PH; repeating it does not answer whether his pulmonary arteries are obstructed by chronic thrombus. The next question is the cause, and V̇/Q̇ scanning is the book’s primary screening test for CTEPH.' }
    };
    box.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.text;
    });
  }

  Site.ready(function () {
    initPathway();
    initRhc();
    initWsph();
    initDrugs();
    initTreatment();
    initCase();
  });
})();
