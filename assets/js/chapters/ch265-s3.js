/* Widgets for ch265-s3: CRT sorter, ICD decision tool, procedure verdict sorter, monitoring sorter. */
(function () {
  'use strict';

  /* ------------------------------------------------------------- generic sorter */
  function sorter(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    let idx = 0;
    let score = 0;
    let answered = false;

    root.innerHTML =
      '<div class="srt-top">' +
        '<span class="srt-count" aria-live="polite"></span>' +
        '<div class="meter" aria-hidden="true" style="margin:6px 0"><i style="width:0%"></i></div>' +
      '</div>' +
      '<p class="srt-item" aria-live="polite"></p>' +
      '<div class="w-choices srt-cats" role="group" aria-label="' + cfg.groupLabel + '"></div>' +
      '<div class="w-feedback" hidden aria-live="polite"></div>' +
      '<div class="srt-actions"><button type="button" class="btn primary srt-next" hidden></button></div>';

    const count = root.querySelector('.srt-count');
    const meter = root.querySelector('.meter i');
    const itemEl = root.querySelector('.srt-item');
    const catBox = root.querySelector('.srt-cats');
    const fb = root.querySelector('.w-feedback');
    const next = root.querySelector('.srt-next');
    if (!count || !meter || !itemEl || !catBox || !fb || !next) return;

    cfg.cats.forEach(function (c) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.cat = c.k;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = c.label;
      catBox.appendChild(b);
    });

    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      catBox.hidden = false;
      itemEl.textContent = items[idx].t;
      count.textContent = 'Finding ' + (idx + 1) + ' of ' + items.length + ' · score ' + score;
      meter.style.width = Math.max(0, Math.min(100, (idx / items.length) * 100)) + '%';
      Array.prototype.forEach.call(catBox.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
    }

    function finish() {
      catBox.hidden = true;
      itemEl.textContent = 'Done: you sorted ' + score + ' of ' + items.length + ' correctly.';
      count.textContent = 'Finished';
      meter.style.width = '100%';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (score === items.length ? 'ok' : 'no');
      fb.textContent = score === items.length
        ? 'Every finding in the right group.'
        : 'Reread the explanations for the ones you missed, then try again.';
      next.hidden = false;
      next.textContent = 'Start again';
      next.dataset.mode = 'restart';
    }

    catBox.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-cat]');
      if (!b || answered) return;
      answered = true;
      const it = items[idx];
      const ok = b.dataset.cat === it.cat;
      if (ok) score += 1;
      Array.prototype.forEach.call(catBox.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        x.disabled = true;
      });
      const right = cfg.cats.filter(function (c) { return c.k === it.cat; })[0];
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this belongs under "' + (right ? right.label : '') + '". ') + it.why;
      next.hidden = false;
      next.dataset.mode = 'next';
      next.textContent = idx === items.length - 1 ? 'See score' : 'Next finding';
      count.textContent = 'Finding ' + (idx + 1) + ' of ' + items.length + ' · score ' + score;
    });

    next.addEventListener('click', function () {
      if (next.dataset.mode === 'restart') {
        idx = 0;
        score = 0;
        show();
        return;
      }
      if (idx >= items.length - 1) {
        finish();
      } else {
        idx += 1;
        show();
      }
    });

    show();
  }

  /* ------------------------------------------------------------------ CRT sorter */
  function initCrt() {
    sorter('w-crt', {
      groupLabel: 'Choose the group for this finding',
      cats: [
        { k: 'a', label: 'Benefit shown' },
        { k: 'b', label: 'Uncertain benefit' },
        { k: 'c', label: 'Disappointing or not a good target' }
      ],
      items: [
        { t: 'Mildly symptomatic HFrEF with QRS >149 ms and a left bundle branch block pattern', cat: 'a',
          why: 'Most benefit in mildly symptomatic HFrEF accrues from CRT in those with a QRS width of >149 ms and a left bundle branch block pattern.' },
        { t: 'HFrEF on optimal therapy with continued moderate-to-severe residual symptoms (NYHA class III or IV)', cat: 'a',
          why: 'CARE-HF was the first study to demonstrate a reduction in all-cause mortality with CRT in this group.' },
        { t: 'Minimally symptomatic HFrEF given CRT in combination with an implantable defibrillator (RAFT, MADIT-CRT)', cat: 'a',
          why: 'These trials demonstrated disease-modifying properties of CRT even in minimally symptomatic patients.' },
        { t: 'Narrow QRS with dyssynchrony on echocardiography', cat: 'c',
          why: 'Echocardiographically derived measures of dyssynchrony vary tremendously, and narrow QRS dyssynchrony has not proven to be a good target for treatment.' },
        { t: 'Using modalities other than the ECG to refine risk stratification and widen CRT indications', cat: 'c',
          why: 'Such attempts have proven disappointing.' },
        { t: 'A predominant right bundle branch block pattern', cat: 'b',
          why: 'Uncertainty surrounds the benefits of CRT in a predominant right bundle branch block pattern.' },
        { t: 'Atrial fibrillation', cat: 'b',
          why: 'Uncertainty surrounds the benefits of CRT in atrial fibrillation.' },
        { t: 'Scar in the lateral wall, where the CRT lead is positioned', cat: 'b',
          why: 'Evidence of scar in the lateral wall, the precise location of the CRT lead, is one of the settings of uncertain benefit.' },
        { t: 'ADHF (acute decompensated heart failure)', cat: 'b',
          why: 'Uncertainty surrounds the benefits of CRT in those with ADHF.' },
        { t: 'His-Purkinje conduction system or left bundle branch area pacing instead of biventricular pacing', cat: 'b',
          why: 'These are evolving alternatives, but the evidence supporting their benefits over conventional CRT remains less certain.' }
      ]
    });
  }

  /* --------------------------------------------------------- procedure verdicts */
  function initSurg() {
    sorter('w-surg', {
      groupLabel: 'Choose the verdict for this procedure',
      cats: [
        { k: 'a', label: 'Benefit shown or still advocated' },
        { k: 'b', label: 'No benefit shown' },
        { k: 'c', label: 'Controversial' }
      ],
      items: [
        { t: 'CABG in ischemic cardiomyopathy with EF ≤35% (STICH)', cat: 'a',
          why: 'No significant initial benefit, but lower rates of cardiovascular death and of death or cardiovascular hospitalization over 10 years versus medical therapy.' },
        { t: 'Detecting hibernation (viability) before revascularization to select patients', cat: 'b',
          why: 'The STICH ancillary study found it did not materially influence efficacy or define a population unlikely to benefit.' },
        { t: 'Percutaneous coronary revascularization in ischemic LV dysfunction (REVIVED-BCIS2)', cat: 'b',
          why: 'The study did not show clinical benefit.' },
        { t: 'Revascularization for left ventricular failure in the absence of angina', cat: 'c',
          why: 'It is most robustly supported with ongoing angina and left ventricular failure; without angina it remains controversial.' },
        { t: 'Adding surgical ventricular restoration to CABG (1000-patient trial)', cat: 'b',
          why: 'The addition of SVR to CABG had no disease-modifying effect.' },
        { t: 'Left ventricular aneurysm surgery in refractory HF, ventricular arrhythmias or thromboembolism from an akinetic segment', cat: 'a',
          why: 'It is still advocated in these patients.' },
        { t: 'External mesh-like net around the heart', cat: 'b',
          why: 'It has not been shown to provide hard clinical benefits, although favorable cardiac remodeling was noted.' },
        { t: 'Surgical mitral valve repair for functional MR in patients not candidates for surgical coronary revascularization', cat: 'c',
          why: 'It carries significant risk and remains controversial.' },
        { t: 'Percutaneous edge-to-edge MVR in the COAPT study', cat: 'a',
          why: 'A marked reduction in both HF hospitalizations and mortality at 2 years versus standard HF therapy.' },
        { t: 'Percutaneous edge-to-edge MVR in the MITRA-FR study', cat: 'b',
          why: 'Rates of death or HF hospitalization did not differ between the percutaneous MVR and medical therapy groups.' }
      ]
    });
  }

  /* -------------------------------------------------------------- monitoring */
  function initMon() {
    sorter('w-mon', {
      groupLabel: 'Choose what the evidence showed',
      cats: [
        { k: 'a', label: 'Benefit suggested' },
        { k: 'b', label: 'Not proven or negative' },
        { k: 'c', label: 'Depends on the analysis' }
      ],
      items: [
        { t: 'Intensive titration to guideline-recommended targets within 2 weeks of discharge with frequent follow-up through 2 months (STRONG-HF)', cat: 'a',
          why: 'It was associated with a substantial reduction in all-cause mortality and HF readmission at 180 days.' },
        { t: 'Intensive surveillance of weight and vital signs with telemonitoring', cat: 'b',
          why: 'Although routinely advocated, it has not decreased hospitalizations.' },
        { t: 'Serial measurement of intrathoracic impedance', cat: 'b',
          why: 'It has not been proven to improve outcomes versus routine HF care and may even raise hospitalization because of frequent threshold crossings and device alerts.' },
        { t: 'Implantable pulmonary artery pressure sensor in NYHA class III HF (CHAMPION)', cat: 'a',
          why: 'It provided information that allowed therapy to avoid hospitalizations by as much as 39%.' },
        { t: 'Hemodynamic-guided management with the same sensor (GUIDE-HF)', cat: 'c',
          why: 'The primary analysis showed no lower composite rate (confounded by COVID-19), but the prespecified pre-pandemic analysis showed a significant reduction driven by lower HF hospitalization.' },
        { t: 'Systematic palliative care by a specialized team in high-risk HF (small randomized trials)', cat: 'a',
          why: 'It has been suggested to improve QOL, anxiety, depression and spiritual well-being and to facilitate goal-concordant care.' },
        { t: 'Cell-based therapy with bone marrow–derived or autologous cardiac-derived precursor cells', cat: 'b',
          why: 'They have not generally improved clinical outcomes in a convincing manner.' },
        { t: 'SERCA2a gene transfer (CUPID)', cat: 'c',
          why: 'It initially reduced natriuretic peptides and improved remodeling and symptoms, but a confirmatory trial failed to meet its primary efficacy endpoint.' }
      ]
    });
  }

  /* ------------------------------------------------------------ ICD decision */
  function initIcd() {
    const root = document.querySelector('#w-icd .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="icd-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="icd-ef">LVEF on optimal therapy (%)</label>' +
            '<output for="icd-ef" id="icd-ef-out">30%</output>' +
            '<input id="icd-ef" type="range" min="10" max="60" step="1" value="30">' +
          '</div>' +
          '<p><label class="w-check"><input type="checkbox" id="icd-omt" checked><span>LVEF measured on optimal medical therapy or after revascularization</span></label></p>' +
          '<p><label class="w-check"><input type="checkbox" id="icd-scd"><span>Survived an episode of sudden cardiac death</span></label></p>' +
          '<p><label class="w-check"><input type="checkbox" id="icd-term"><span>Terminal illness (life span &lt;6 months) or NYHA IV refractory to medications and not a transplant candidate</span></label></p>' +
          '<p><label class="w-check"><input type="checkbox" id="icd-qrs"><span>Meets the QRS criteria for CRT</span></label></p>' +
        '</div>' +
        '<div>' +
          '<p><label for="icd-nyha">NYHA class</label><br>' +
            '<select id="icd-nyha" class="w-select"><option value="1">I</option><option value="2">II</option><option value="3" selected>III</option><option value="4">IV</option></select></p>' +
          '<p><label for="icd-etio">Etiology</label><br>' +
            '<select id="icd-etio" class="w-select"><option value="isch">Post-MI or ischemic cardiomyopathy</option><option value="non">Nonischemic</option></select></p>' +
          '<p><label for="icd-mi">Time since MI</label><br>' +
            '<select id="icd-mi" class="w-select"><option value="none">No recent MI</option><option value="early">Within 40 days of an MI</option><option value="late">More than 40 days after an MI</option></select></p>' +
          '<p><label for="icd-age">Age (matters in nonischemic HF)</label><br>' +
            '<select id="icd-age" class="w-select"><option value="young">&lt;60 years</option><option value="mid" selected>60–68 years</option><option value="old">&gt;68 years</option></select></p>' +
        '</div>' +
      '</div>' +
      '<div class="w-out" aria-live="polite">' +
        '<p class="icd-verdict" id="icd-verdict"></p>' +
        '<ul class="icd-why" id="icd-why"></ul>' +
        '<p class="w-note">Table 265-3: patients and clinicians often overestimate benefits of ICDs; an ICD discharge is not equivalent to an episode of sudden death.</p>' +
      '</div>';

    const $ = function (id) { return root.querySelector('#' + id); };
    const ef = $('icd-ef'), efOut = $('icd-ef-out'), omt = $('icd-omt'), scd = $('icd-scd'), term = $('icd-term'),
      qrs = $('icd-qrs'), nyha = $('icd-nyha'), etio = $('icd-etio'), mi = $('icd-mi'), age = $('icd-age'),
      verdict = $('icd-verdict'), why = $('icd-why');
    if (!ef || !efOut || !omt || !scd || !term || !qrs || !nyha || !etio || !mi || !age || !verdict || !why) return;

    function update() {
      let e = Number(ef.value);
      if (!isFinite(e)) e = 30;
      e = Math.max(10, Math.min(60, Math.round(e)));
      efOut.textContent = e + '%';
      const n = Number(nyha.value) || 3;
      const reasons = [];
      let v;
      let eligible = false;

      if (scd.checked) {
        v = 'ICD indicated (secondary prevention)';
        eligible = true;
        reasons.push('Patients who survive an episode of SCD are at very high risk and qualify for placement of an ICD.');
        if (term.checked) reasons.push('Terminal illness with a predicted life span of <6 months, or NYHA class IV refractory to medications without transplant candidacy: the risks of multiple ICD shocks must be carefully weighed against the survival benefits.');
      } else if (!omt.checked) {
        v = 'Not yet: re-evaluate LVEF first';
        reasons.push('LVEF should be evaluated on optimal medical therapy or after revascularization before ICD therapy is employed.');
      } else if (term.checked) {
        v = 'Weigh the risks of shocks against the benefit';
        reasons.push('In patients with a terminal illness and a predicted life span of <6 months or in those with NYHA class IV symptoms who are refractory to medications and who are not candidates for transplant, the risks of multiple ICD shocks must be carefully weighed against the survival benefits.');
      } else if (mi.value === 'early') {
        v = 'No benefit within 40 days of an MI';
        reasons.push('There is no benefit to ICD implant within 40 days of an MI (unless for secondary prevention); reassess LVEF on optimal medical therapy.');
      } else if (mi.value === 'late' && e <= 30) {
        v = 'ICD appropriate';
        eligible = true;
        reasons.push('In patients with a myocardial infarction and optimal medical therapy with residual LVEF ≤30% (even when asymptomatic), placement of an ICD is appropriate.');
      } else if ((n === 2 || n === 3) && e <= 35) {
        v = e < 35 ? 'ICD appropriate' : 'Borderline: LVEF exactly 35%';
        eligible = e < 35;
        reasons.push('Patients with NYHA class II or III symptoms of HF and an LVEF <35%, irrespective of etiology of HF, are appropriate candidates for ICD prophylactic therapy.');
        if (e === 35) reasons.push('The book prints the residual LVEF risk marker as ≤35% but the criterion as <35%, so 35% sits on the boundary.');
        if (etio.value === 'non') {
          reasons.push('A recent Danish trial suggested that prophylactic ICD in symptomatic systolic HF not caused by coronary artery disease was not associated with a significantly lower long-term rate of death from any cause than usual clinical care.');
          if (age.value === 'young') reasons.push('In this trial, benefits were noted in those aged <60 years.');
          if (age.value === 'old') reasons.push('Table 265-3: recent trials show uncertain benefit in nonischemic cardiomyopathy, especially in those >68 years old.');
        }
      } else {
        v = 'Does not meet the prophylactic criteria';
        reasons.push('The criteria are NYHA class II or III with an LVEF <35% irrespective of etiology, or a myocardial infarction with LVEF ≤30% on optimal medical therapy (even when asymptomatic).');
        if (n === 4) reasons.push('NYHA class IV symptoms are not covered by the prophylactic criteria; weigh the risks of shocks if refractory and not a transplant candidate.');
        if (n === 1 && e <= 35 && etio.value === 'non') reasons.push('NYHA class I with nonischemic cause: the book gives no prophylactic criterion.');
      }
      if (eligible && qrs.checked) reasons.push('If a patient meets the QRS criteria for CRT, combined CRT with ICD is often employed (Table 265-3).');

      verdict.textContent = v;
      while (why.firstChild) why.removeChild(why.firstChild);
      reasons.forEach(function (r) {
        const li = document.createElement('li');
        li.textContent = r;
        why.appendChild(li);
      });
    }

    [ef, omt, scd, term, qrs, nyha, etio, mi, age].forEach(function (el) {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });
    update();
  }

  Site.ready(function () {
    initCrt();
    initIcd();
    initSurg();
    initMon();
  });
})();
