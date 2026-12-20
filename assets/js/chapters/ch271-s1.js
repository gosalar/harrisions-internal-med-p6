/* Chapter 271: Cardiac Transplantation and Prolonged Assisted Circulation.
   Widgets: listing check (Table 271-1), donor offer check, ACR/AMR sorter,
   immunosuppressant sorter (Table 271-2), device chooser, LVAD next-step cases. */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function num(el) {
    if (!el) return null;
    const v = parseFloat(el.value);
    return isFinite(v) ? v : null;
  }

  function note(tone, title, text) {
    const cls = tone === 'ok' ? 'w-feedback ok' : tone === 'no' ? 'w-feedback no' : 'w-feedback lst-info';
    const icon = tone === 'ok' ? '✓ ' : tone === 'no' ? '⚠ ' : 'ℹ ';
    return '<div class="' + cls + '"><b>' + icon + esc(title) + '</b> ' + esc(text) + '</div>';
  }

  /* ------------------------------------------------ generic sort / decide */
  function quizzer(mountId, items, sharedOpts, doneText) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const total = items.length;
    root.innerHTML =
      '<div class="q-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0 6px"><i class="q-meter" style="width:0%"></i></div>' +
      '<p class="w-note q-score" aria-live="polite"></p>' +
      '<button class="btn" type="button" data-reset>Start again</button>';
    const list = root.querySelector('.q-list');
    const meter = root.querySelector('.q-meter');
    const score = root.querySelector('.q-score');
    const reset = root.querySelector('[data-reset]');
    if (!list || !meter || !score || !reset) return;

    let first = {};
    function paint() {
      const answered = Object.keys(first).length;
      const right = Object.keys(first).filter((k) => first[k]).length;
      meter.style.width = Math.max(0, (answered / total) * 100) + '%';
      score.textContent = answered === 0
        ? 'Choose an answer for each item. ' + total + ' items.'
        : right + ' of ' + answered + ' right on the first try' + (answered === total ? '. ' + doneText : '.');
    }
    function build() {
      first = {};
      list.innerHTML = items.map((it, n) => {
        const opts = it.opts || sharedOpts;
        return '<div class="q-item" data-n="' + n + '">' +
          '<p class="q-stem">' + it.t + '</p>' +
          '<div class="w-choices" role="group" aria-label="Item ' + (n + 1) + ' of ' + total + '">' +
          opts.map((o, i) => '<button type="button" aria-pressed="false" data-i="' + i + '">' + o + '</button>').join('') +
          '</div><div class="w-feedback" aria-live="polite" hidden></div></div>';
      }).join('');
      paint();
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const box = b.closest('.q-item');
      if (!box) return;
      const n = Number(box.dataset.n);
      const it = items[n];
      if (!it) return;
      const i = Number(b.dataset.i);
      const ok = i === it.a;
      if (!(n in first)) first[n] = ok;
      Array.from(box.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const fb = box.querySelector('.w-feedback');
      if (fb) {
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = '<b>' + (ok ? '✓ Correct. ' : '✕ Not quite. ') + '</b>' + it.why;
      }
      paint();
    });
    reset.addEventListener('click', build);
    build();
  }

  /* ----------------------------------------- Table 271-1 listing check */
  function initListing() {
    const root = document.querySelector('#w-listing .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
      '<div>' +
      '<p class="lead-label">Advanced disease severity</p>' +
      '<div class="w-row"><label for="ls-vo2">Peak VO<sub>2</sub> (mL/kg per min)</label><input class="w-input" id="ls-vo2" type="number" inputmode="decimal" step="0.5" min="0" max="60" value="13"></div>' +
      '<label class="w-check"><input type="checkbox" id="ls-bb"><span>On beta blockers</span></label>' +
      '<div class="w-row"><label for="ls-pct">Percent predicted VO<sub>2</sub> (%)</label><input class="w-input" id="ls-pct" type="number" inputmode="decimal" step="1" min="0" max="200" value="60"></div>' +
      '<label class="w-check"><input type="checkbox" id="ls-intol"><span>Intolerance to disease-modifying therapy</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-crs"><span>Cardiorenal syndrome</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-ino"><span>Inotropic therapy needed to maintain stability</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-lvas"><span>Needs a left ventricular assist system</span></label>' +
      '<p class="lead-label" style="margin-top:14px">Comorbidity</p>' +
      '<div class="w-row"><label for="ls-bmi">BMI (kg/m<sup>2</sup>)</label><input class="w-input" id="ls-bmi" type="number" inputmode="decimal" step="0.5" min="10" max="80" value="31"></div>' +
      '<div class="w-row"><label for="ls-egfr">eGFR (mL/min/1.73 m<sup>2</sup>), persistent</label><input class="w-input" id="ls-egfr" type="number" inputmode="decimal" step="1" min="0" max="200" value="45"></div>' +
      '<label class="w-check"><input type="checkbox" id="ls-frail"><span>Frailty</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-dm"><span>Poorly controlled diabetes mellitus or end-organ damage</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-vasc"><span>Severe cerebrovascular or peripheral vascular disease limiting rehabilitation or function</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-ca"><span>Cancer</span></label>' +
      '</div>' +
      '<div>' +
      '<p class="lead-label">Donor-recipient matching</p>' +
      '<label class="w-check"><input type="checkbox" id="ls-sens"><span>Sensitized, with circulating antibodies</span></label>' +
      '<div class="w-row"><label for="ls-tpg">Transpulmonary gradient (mmHg)</label><input class="w-input" id="ls-tpg" type="number" inputmode="decimal" step="1" min="0" max="80" value="12"></div>' +
      '<div class="w-row"><label for="ls-pvr">PVR (Wood units)</label><input class="w-input" id="ls-pvr" type="number" inputmode="decimal" step="0.1" min="0" max="20" value="2.5"></div>' +
      '<div class="w-row"><label for="ls-pa">PA systolic pressure (mmHg)</label><input class="w-input" id="ls-pa" type="number" inputmode="decimal" step="1" min="0" max="150" value="45"></div>' +
      '<div class="w-row"><label for="ls-sbp">Systolic blood pressure (mmHg)</label><input class="w-input" id="ls-sbp" type="number" inputmode="decimal" step="1" min="0" max="250" value="100"></div>' +
      '<p class="lead-label" style="margin-top:14px">Psychosocial issues</p>' +
      '<div class="w-row"><label for="ls-tob">Tobacco use</label><select class="w-select" id="ls-tob"><option value="never">None</option><option value="cur" selected>Current, any form</option><option value="short">Stopped for less than 6 months</option><option value="long">Stopped for at least 6 months</option></select></div>' +
      '<label class="w-check"><input type="checkbox" id="ls-sub"><span>Substance abuse (including marijuana) without demonstrated control and cessation</span></label>' +
      '<label class="w-check"><input type="checkbox" id="ls-cog"><span>Severe cognitive-behavioral disability or dementia (inability to ever understand and cooperate with medical care)</span></label>' +
      '</div>' +
      '</div>' +
      '<div class="w-out" aria-live="polite"><p class="lead-label">Table 271-1 read-out</p><div id="ls-out"></div></div>';

    const $ = (id) => root.querySelector('#' + id);
    const out = $('ls-out');
    if (!out) return;
    const checked = (id) => !!($(id) && $(id).checked);

    function update() {
      const f = [];
      const vo2 = num($('ls-vo2')), pct = num($('ls-pct'));
      const thr = checked('ls-bb') ? 12 : 14;
      const sev = [];
      if (vo2 !== null && vo2 < thr) sev.push('peak VO2 ' + vo2 + ' mL/kg per min is below ' + thr + (checked('ls-bb') ? ' (the threshold if on beta blockers)' : ''));
      if (pct !== null && pct < 50) sev.push('percent predicted VO2 ' + pct + '% is below 50%');
      if (checked('ls-intol')) sev.push('intolerance to disease-modifying therapy');
      if (checked('ls-crs')) sev.push('cardiorenal syndrome');
      if (checked('ls-ino')) sev.push('inotropic therapy to maintain stability');
      if (checked('ls-lvas')) sev.push('need for a left ventricular assist system');
      if (sev.length) f.push(note('ok', 'Advanced disease severity present:', sev.join('; ') + '.'));
      else f.push(note('info', 'Severity criteria not met on these entries.', 'The table asks for refractory heart failure with VO2 <14 mL/kg per min (<12 on beta blockers) or percent predicted VO2 <50%, or intolerance, cardiorenal syndrome, inotrope use or a need for an LVAS.'));

      let rel = 0;
      const bmi = num($('ls-bmi')), egfr = num($('ls-egfr'));
      if (checked('ls-frail')) { rel++; f.push(note('no', 'Frailty:', 'a relative contraindication (age itself is not an absolute contraindication).')); }
      if (bmi !== null && bmi > 35) f.push(note('no', 'BMI ' + bmi + ' kg/m² is above 35:', 'weight loss should be required.'));
      if (egfr !== null && egfr < 30) { rel++; f.push(note('no', 'eGFR ' + egfr + ' is below 30:', 'a relative contraindication if persistent, and it requires consideration of a combined kidney transplant.')); }
      if (checked('ls-dm')) { rel++; f.push(note('no', 'Poorly controlled diabetes or end-organ damage:', 'may be a contraindication.')); }
      if (checked('ls-vasc')) { rel++; f.push(note('no', 'Severe cerebrovascular or peripheral vascular disease:', 'a relative contraindication because it limits rehabilitation or function.')); }
      if (checked('ls-ca')) f.push(note('info', 'Cancer:', 'dealt with on an individual basis (for example, low-grade prostate cancer may not be a contraindication).'));

      if (checked('ls-sens')) f.push(note('info', 'Sensitized recipient:', 'needs a prospective or virtual cross match.'));
      const tpg = num($('ls-tpg')), pvr = num($('ls-pvr')), pa = num($('ls-pa')), sbp = num($('ls-sbp'));
      const pv = [];
      if (tpg !== null && tpg > 15) pv.push('transpulmonary gradient ' + tpg + ' (>15)');
      if (pvr !== null && pvr > 3) pv.push('PVR ' + pvr + ' Wood units (>3)');
      if (pa !== null && pa > 50 && sbp !== null && sbp > 85) pv.push('absolute PA systolic pressure ' + pa + ' mmHg (>50, with systolic blood pressure >85)');
      if (pv.length) { rel++; f.push(note('no', 'Raised pulmonary vascular resistance:', pv.join('; ') + '. A relative contraindication unless reactive to therapy.')); }
      else if (pa !== null && pa > 50) f.push(note('info', 'PA systolic pressure ' + pa + ' mmHg:', 'the table applies the >50 mmHg limit when systolic blood pressure is >85 mmHg.'));

      const tob = $('ls-tob') ? $('ls-tob').value : 'never';
      if (tob === 'cur') { rel++; f.push(note('no', 'Tobacco use:', 'in any form it limits posttransplant survival and should be stopped for at least 6 months.')); }
      else if (tob === 'short') f.push(note('no', 'Tobacco stopped for under 6 months:', 'abstinence should reach at least 6 months.'));
      else if (tob === 'long') f.push(note('ok', 'Tobacco stopped for at least 6 months:', 'meets the table’s abstinence period.'));
      if (checked('ls-sub')) { rel++; f.push(note('no', 'Substance abuse, including marijuana:', 'a contraindication if the individual cannot demonstrate control and cessation.')); }
      if (checked('ls-cog')) { rel++; f.push(note('no', 'Severe cognitive-behavioral disability or dementia:', 'potential for self-harm; these patients should not receive a transplant.')); }

      f.push('<p class="w-note" style="margin-top:10px">' + (rel === 0
        ? 'No contraindication flagged by these entries.'
        : rel + ' item' + (rel === 1 ? '' : 's') + ' flagged as a (relative) contraindication or a barrier to address before listing.') + '</p>');
      out.innerHTML = f.join('');
    }
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------- donor offer check */
  function initDonor() {
    const root = document.querySelector('#w-donor .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="dn-rw">Recipient weight (kg)</label><input class="w-input" id="dn-rw" type="number" inputmode="decimal" min="20" max="250" step="1" value="80"></div>' +
      '<div class="w-row"><label for="dn-dw">Donor weight (kg)</label><input class="w-input" id="dn-dw" type="number" inputmode="decimal" min="20" max="250" step="1" value="60"></div>' +
      '<div class="w-row"><label for="dn-sex">Donor to recipient</label><select class="w-select" id="dn-sex"><option value="same">Same sex</option><option value="fm">Female to male</option><option value="other">Male to female</option></select></div>' +
      '<div class="w-row"><label for="dn-age">Donor age (years)</label><input class="w-input" id="dn-age" type="number" inputmode="numeric" min="0" max="90" step="1" value="48"></div>' +
      '<div class="w-row"><label for="dn-isch">Out-of-body ischemia time (h)</label><input class="w-input" id="dn-isch" type="number" inputmode="decimal" min="0" max="12" step="0.5" value="3.5"></div>' +
      '<div class="w-row"><label for="dn-path">Donor heart assessment</label><select class="w-select" id="dn-path"><option value="none">No concomitant pathology</option><option value="cad">Coronary artery disease</option><option value="lvh">Left ventricular hypertrophy</option><option value="inj">Troponin leak or poor contraction not improving on serial tests</option><option value="poor">Poor contractile function at first evaluation only</option></select></div>' +
      '</div><div class="w-out" aria-live="polite"><p class="lead-label">Offer read-out</p><div id="dn-out"></div></div></div>' +
      '<p class="w-note">Enter the weights; the size rule is the one printed in the section. ABO group is matched at the time of the offer, and HLA matching is not usually possible in the time available.</p>';

    const $ = (id) => root.querySelector('#' + id);
    const out = $('dn-out');
    if (!out) return;
    function update() {
      const rw = num($('dn-rw')), dw = num($('dn-dw')), age = num($('dn-age')), isch = num($('dn-isch'));
      const sex = $('dn-sex') ? $('dn-sex').value : 'same';
      const path = $('dn-path') ? $('dn-path').value : 'none';
      const f = [];
      if (rw !== null && rw > 0 && dw !== null && dw > 0) {
        const diff = ((dw - rw) / rw) * 100;
        const txt = (diff >= 0 ? '+' : '−') + Math.abs(diff).toFixed(0) + '% (donor ' + dw + ' kg vs recipient ' + rw + ' kg)';
        if (sex === 'other') f.push(note('info', 'Weight difference ' + txt + '.', 'The section gives limits for same-sex (30% below) and female-to-male (20% below) transplants, or a predicted heart mass calculator.'));
        else {
          const lim = sex === 'same' ? 30 : 20;
          if (-diff > lim) f.push(note('no', 'Weight difference ' + txt + ':', 'the donor is more than ' + lim + '% lighter, outside the size-match rule for this pairing.'));
          else f.push(note('ok', 'Weight difference ' + txt + ':', 'within the rule that donor weight be no greater than ' + lim + '% below the recipient’s.'));
        }
      } else f.push(note('info', 'Enter both weights.', 'The size match needs donor and recipient body weight.'));
      if (age !== null) {
        if (age < 55) f.push(note('ok', 'Donor age ' + age + ':', 'under the typical limit of 55 years.'));
        else f.push(note('no', 'Donor age ' + age + ':', 'typically restricted to <55 years, but this is often exceeded because of organ shortages.'));
      }
      if (isch !== null) {
        if (isch <= 4) f.push(note('ok', 'Ischemia time ' + isch + ' h:', 'within the typical 4 h limit.'));
        else f.push(note('no', 'Ischemia time ' + isch + ' h:', 'beyond the typical 4 h limit, unless novel techniques for organ transport (such as ex situ normothermic perfusion) are employed.'));
      }
      if (path === 'cad') f.push(note('no', 'Coronary artery disease in the donor:', 'concomitant pathology weighed in the decision to accept or decline.'));
      else if (path === 'lvh') f.push(note('no', 'Left ventricular hypertrophy in the donor:', 'concomitant pathology weighed in the decision to accept or decline.'));
      else if (path === 'inj') f.push(note('no', 'Severe allograft injury:', 'excess leak of injury markers (troponins) or poor contractile performance that does not improve in serial testing weighs against acceptance.'));
      else if (path === 'poor') f.push(note('info', 'Poor function at first evaluation:', 'in many cases the allograft can be reconditioned over time and still used.'));
      else f.push(note('ok', 'No concomitant pathology:', 'nothing from the donor heart assessment weighs against acceptance.'));
      out.innerHTML = f.join('');
    }
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    update();
  }

  /* --------------------------------------------------------- sorters etc. */
  function initRejection() {
    quizzer('w-reject', [
      { t: 'A T cell–mediated assault on the donor allograft tissue.', a: 0, why: 'This is the book’s description of acute cellular rejection (ACR).' },
      { t: 'Circulating donor-specific antibodies thought to fix complement and bind to the allograft.', a: 1, why: 'Emergence of donor-specific antibodies characterizes antibody-mediated rejection (AMR).' },
      { t: 'Lymphocytic infiltrates, perivenular when mild and diffuse into the interstitium when severe.', a: 0, why: 'Lymphocytic infiltration of the myocardium is the histology of ACR.' },
      { t: 'Immunoglobulin deposition and complement fixation on immunofluorescence, with endothelial swelling, interstitial edema and arteriolar vasculitis.', a: 1, why: 'A noncellular, antibody-driven pattern is AMR.' },
      { t: 'Incidence is highest early after transplantation and tends to decline after 6 months.', a: 0, why: 'The book gives this time course for ACR.' },
      { t: 'Increases the risk of cardiac allograft vasculopathy and is associated with worse allograft survival than the other form.', a: 1, why: 'AMR leads to allograft dysfunction, raises CAV risk and worsens graft survival compared with ACR.' },
      { t: 'Subclinical disease is treated with high-dose corticosteroid pulses (or mild cases simply observed); hemodynamic compromise adds rescue polyclonal antibodies.', a: 0, why: 'This is the ACR treatment ladder.' },
      { t: 'Treated with plasmapheresis and rituximab; bortezomib or eculizumab in refractory cases; intravenous immunoglobulin as an immune modulator.', a: 1, why: 'Therapy for AMR removes and suppresses circulating antibodies.' }
    ], ['Acute cellular rejection (ACR)', 'Antibody-mediated rejection (AMR)'], 'The two forms can sometimes coexist.');
  }

  function initImmuno() {
    quizzer('w-immuno', [
      { t: 'Gum hypertrophy and hypertrichosis; binds cyclophilin.', a: 0, why: 'Cyclosporine, a calcineurin inhibitor.' },
      { t: 'Alopecia and diabetes mellitus; binds FK506 binding protein.', a: 0, why: 'Tacrolimus, a calcineurin inhibitor.' },
      { t: 'Cytokine release syndrome, leukopenia, thrombocytopenia and serum sickness; T-cell depletion.', a: 1, why: 'Rabbit or horse antithymocyte globulin (ATG).' },
      { t: 'Well tolerated, rare hypersensitivity; inhibits CD-25.', a: 2, why: 'Basiliximab, an interleukin-2 receptor antagonist (more infection risk when used with calcineurin inhibitors).' },
      { t: 'Prodrug of 6-mercaptopurine; bone marrow suppression, pancreatitis, hepatitis.', a: 3, why: 'Azathioprine, an antimetabolite.' },
      { t: 'Inhibits inosine monophosphate dehydrogenase; leukopenia and gastrointestinal toxicity.', a: 3, why: 'Mycophenolate mofetil, an antimetabolite.' },
      { t: 'Binds FKBP12 and inhibits mTOR; delayed wound healing, pericardial effusion, hypertriglyceridemia.', a: 4, why: 'Sirolimus, a proliferation signal inhibitor.' },
      { t: 'Inhibits mTORC1 and not mTORC2; stomatitis, pericardial effusions, pancytopenia.', a: 4, why: 'Everolimus, a proliferation signal inhibitor.' }
    ], ['Calcineurin inhibitor', 'Antithymocyte globulin', 'IL-2 receptor antagonist', 'Antimetabolite', 'Proliferation signal inhibitor'], 'Check each answer against Table 271-2.');
  }

  function initDevice() {
    quizzer('w-device', [
      { t: 'Severe persistent systolic heart failure that has failed optimal medical management, peak oxygen consumption <12 mL/kg per min, bound to inotropes.', a: 0, why: 'This is the patient for whom the HeartMate 3 LVAS should ideally be used; median survival without it is often under 1 year.' },
      { t: 'Severe right-sided heart failure.', a: 1, why: 'Not a candidate for an LVAS: consider a biventricular assist device or a total artificial heart.' },
      { t: 'Restrictive cardiomyopathy or cardiac amyloidosis.', a: 1, why: 'The book lists these as conditions that do not allow placement of an LVAS.' },
      { t: 'Massive anterior myocardial infarction, or complex congenital heart disease.', a: 1, why: 'Also conditions that do not allow an LVAS; a biventricular device or total artificial heart can be considered.' },
      { t: 'Chronic systolic heart failure with only moderate symptoms, ambulatory.', a: 2, why: 'Use of LVAS in less sick patients is less well supported (no equipoise because of the external driveline and the stroke risk) and is discouraged throughout the world.' },
      { t: 'A recipient with potentially reversible renal insufficiency or pulmonary hypertension whose transplant eligibility is uncertain.', a: 3, why: 'This is the “bridge to decision” use of an LVAS.' }
    ], ['LVAS (HeartMate 3)', 'Biventricular device or total artificial heart', 'Role less well supported', 'LVAS as a bridge to decision'], 'Compare with the section on total artificial heart.');
  }

  function initLvad() {
    quizzer('w-lvad', [
      { t: 'An LVAD patient has no detectable peripheral pulse. How should blood pressure be measured and what is the target?', opts: ['Cuff auscultation of systolic pressure; target <120 mmHg', 'Doppler ultrasound (mean or opening pressure); mean arterial pressure ≤90 mmHg', 'Arterial pulse palpation; target ≥140 mmHg'], a: 1, why: 'Flow is low-pulsatile, so Doppler measures the mean or opening pressure (lower than systolic). Keep the mean arterial pressure ≤90 mmHg with renin-angiotensin-aldosterone system drugs or other vasodilators, because forward flow depends on the gradient between ventricle and aorta.' },
      { t: 'An LVAD patient has recurrent gastrointestinal bleeding and iron-deficiency anemia. What is the mechanism?', opts: ['Excess vitamin K antagonist effect alone', 'Right ventricular failure', 'Shear stress causing loss of high-molecular-weight von Willebrand multimers (acquired von Willebrand disease), with intestinal arteriovenous malformations'], a: 2, why: 'Shear stress from the blood flow path causes low-grade hemolysis and acquired von Willebrand disease; this has been associated with GI bleeding from intestinal arteriovenous malformations.' },
      { t: 'To reduce nonsurgical bleeding on a HeartMate 3 with a vitamin K antagonist (INR 2–3), what change helps?', opts: ['Add a second antiplatelet agent', 'Eliminate aspirin', 'Raise the INR target above 3'], a: 1, why: 'ARIES HM3 showed that eliminating aspirin substantially reduces nonsurgical bleeding, bleeding-related hospitalizations and cost of care.' },
      { t: 'Lactate dehydrogenase is rising and LVAD thrombosis is suspected. What is the preferred therapy?', opts: ['Observation alone', 'Increase aspirin', 'Pump exchange (or cardiac transplantation)'], a: 2, why: 'LDH is an excellent though nonspecific marker of hemolysis that can herald pump thrombosis. Without exchange or transplantation mortality is high; pump exchange carries a modest perioperative mortality and is preferred.' },
      { t: 'A driveline infection is diagnosed. What does the book advise?', opts: ['Local internal exploration and long-term suppressive antibiotics, unless transplanted or the device is exchanged', 'A short oral antibiotic course then stop', 'Remove the device at once without replacement'], a: 0, why: 'Driveline infection is the commonest infection (20–50% at 5 years). Infection and its inflammatory sequelae predispose to thrombosis and heighten the risk of neurologic complications.' },
      { t: 'Congestion appears after LVAS implant because the unsupported right ventricle is failing. First-line measure from the section?', opts: ['Stop the pump', 'Diuretic therapy', 'Increase device flow'], a: 1, why: 'Right ventricular function often worsens and causes congestion requiring diuretics. Increased device flow raises right heart preload, and septal effects reduce right ventricular contractile efficiency.' },
      { t: 'A patient has frequent arrhythmias with episodes of low pump flow. What is the approach?', opts: ['Antiarrhythmic therapy or ablation', 'Ignore them as benign', 'Reduce the antithrombotic regimen'], a: 0, why: 'Arrhythmias are common and often need antiarrhythmic therapy or ablation because they can trigger low flow through the device.' }
    ], [], 'Each reasoning step is from the section on management of LVAS.');
  }

  Site.ready(() => {
    initListing();
    initDonor();
    initRejection();
    initImmuno();
    initDevice();
    initLvad();
  });
})();
