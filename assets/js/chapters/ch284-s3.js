/* Widgets for ch284-s3 (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ------------------------------------------------ aggravating conditions sorter */
  function initSorter() {
    const root = document.querySelector('#w-aggravating .w-body');
    if (!root) return;
    const cats = [
      ['a', 'May cause or contribute to angina: exclude or treat'],
      ['b', 'Treat aggressively to reduce frequency and severity of episodes'],
      ['c', 'Reduced oxygenation of the arterial blood'],
      ['d', 'Decreased oxygen-carrying capacity']
    ];
    const items = [
      ['LVH', 'a'],
      ['Aortic valve disease', 'a'],
      ['Hypertrophic cardiomyopathy', 'a'],
      ['Obesity', 'b'],
      ['Hypertension', 'b'],
      ['Hyperthyroidism', 'b'],
      ['Pulmonary disease', 'c'],
      ['Carboxyhemoglobin from cigarette or cigar smoking', 'c'],
      ['Anemia', 'd']
    ];
    root.innerHTML = '';
    root.appendChild(el('p', 'w-note', 'Choose the group the book places each condition in, then check.'));
    const rows = items.map((it, i) => {
      const row = el('div', 'sr-row');
      const id = 'sr-sel-' + i;
      const lab = el('label', 'sr-name', it[0]);
      lab.setAttribute('for', id);
      const sel = el('select', 'w-select');
      sel.id = id;
      sel.appendChild(el('option', '', 'Choose a group'));
      sel.firstChild.value = '';
      cats.forEach((c) => {
        const o = el('option', '', c[1]);
        o.value = c[0];
        sel.appendChild(o);
      });
      const mark = el('span', 'sr-mark', '');
      row.appendChild(lab);
      row.appendChild(sel);
      row.appendChild(mark);
      root.appendChild(row);
      return { sel: sel, mark: mark, ans: it[1] };
    });
    const meter = el('div', 'meter', '<i style="width:0%"></i>');
    meter.style.margin = '12px 0';
    meter.setAttribute('aria-hidden', 'true');
    const btn = el('button', 'btn primary', 'Check my sorting');
    btn.type = 'button';
    const fb = el('div', 'w-feedback');
    fb.hidden = true;
    fb.setAttribute('aria-live', 'polite');
    root.appendChild(meter);
    root.appendChild(btn);
    root.appendChild(fb);
    btn.addEventListener('click', () => {
      let n = 0;
      let answered = 0;
      rows.forEach((r) => {
        const v = r.sel.value;
        const right = cats.filter((c) => c[0] === r.ans)[0][1];
        if (!v) {
          r.mark.textContent = 'Not sorted yet';
          r.mark.className = 'sr-mark';
          return;
        }
        answered++;
        if (v === r.ans) {
          n++;
          r.mark.textContent = '✓ Correct';
          r.mark.className = 'sr-mark ok';
        } else {
          r.mark.textContent = '✕ The book groups this under: ' + right;
          r.mark.className = 'sr-mark no';
        }
      });
      const bar = meter.querySelector('i');
      if (bar) bar.style.width = Math.round((n / rows.length) * 100) + '%';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (n === rows.length ? 'ok' : 'no');
      fb.textContent = n === rows.length
        ? 'All nine correct. Correcting these abnormalities, if present, may reduce or even eliminate angina pectoris.'
        : n + ' of ' + rows.length + ' correct' + (answered < rows.length ? ' (' + (rows.length - answered) + ' not sorted yet)' : '') + '. Read the marks and adjust.';
    });
  }

  /* ----------------------------------------- METs and heart-rate prescription */
  function initMets() {
    const root = document.querySelector('#w-mets .w-body');
    const tbl = document.querySelector('#table-284-3 table');
    if (!root || !tbl || !tbl.tBodies[0]) return;
    const bands = ['Less than 3 METs', '3–5 METs', '5–7 METs', '7–9 METs', 'More than 9 METs'];
    const acts = [];
    let group = '';
    Array.prototype.forEach.call(tbl.tBodies[0].rows, (r) => {
      if (r.cells.length === 1) { group = r.cells[0].textContent.trim(); return; }
      for (let c = 0; c < Math.min(5, r.cells.length); c++) {
        const t = r.cells[c].textContent.trim();
        if (t) acts.push({ g: group, c: c, t: t });
      }
    });
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="mt-band">Workload at the onset of ischemia on the exercise test</label></div>' +
        '<select class="w-select" id="mt-band">' +
          bands.map((b, i) => '<option value="' + i + '"' + (i === 2 ? ' selected' : '') + '>' + b + '</option>').join('') +
        '</select>' +
        '<div class="w-row" style="margin-top:12px"><label for="mt-hr">Heart rate at the onset of ischemia (beats/min)</label></div>' +
        '<input class="w-input" id="mt-hr" type="number" inputmode="numeric" min="40" max="220" step="1" value="130">' +
        '<p class="w-note">Table 284-3 groups activities by energy cost. The METs at the onset of ischemia can be estimated from the exercise test (Table 284-2).</p>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<div><span class="w-big" id="mt-cap">104</span> beats/min</div>' +
        '<div id="mt-capnote" style="font-weight:650">Ceiling for regular isotonic exercise (80% of the ischemic heart rate)</div>' +
        '<div id="mt-list" style="margin-top:10px"></div>' +
      '</div></div>';
    const band = root.querySelector('#mt-band');
    const hr = root.querySelector('#mt-hr');
    const cap = root.querySelector('#mt-cap');
    const capnote = root.querySelector('#mt-capnote');
    const list = root.querySelector('#mt-list');
    if (!band || !hr || !cap || !list || !capnote) return;
    function update() {
      let b = parseInt(band.value, 10);
      if (!isFinite(b)) b = 2;
      b = Math.max(0, Math.min(4, b));
      const v = Number(hr.value);
      if (!isFinite(v) || v < 40 || v > 220) {
        cap.textContent = '—';
        capnote.textContent = 'Enter a heart rate between 40 and 220 beats/min.';
      } else {
        cap.textContent = String(Math.round(v * 0.8));
        capnote.textContent = 'Ceiling for regular isotonic exercise (80% of the ischemic heart rate)';
      }
      const below = acts.filter((a) => a.c < b);
      const same = acts.filter((a) => a.c === b);
      const groups = [];
      below.forEach((a) => { if (groups.indexOf(a.g) < 0) groups.push(a.g); });
      let html = '<p class="w-note" style="margin:0 0 4px"><b>Below the threshold band (' + bands[b] + ')</b></p>';
      if (!below.length) {
        html += '<p class="w-note">No activity in Table 284-3 sits in a lower band.</p>';
      } else {
        groups.forEach((g) => {
          html += '<p class="mt-group"><b>' + Site.esc(g) + ':</b> ' +
            below.filter((a) => a.g === g).map((a) => Site.esc(a.t)).join('; ') + '</p>';
        });
      }
      html += '<p class="w-note" style="margin:8px 0 0">' + same.length + ' activities share the threshold band itself and are not counted as below it.</p>';
      list.innerHTML = html;
    }
    band.addEventListener('change', update);
    hr.addEventListener('input', update);
    update();
  }

  /* ----------------------------------------------- scenario walkthrough engine */
  function scenarios(id, cases) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let i = 0;
    let score = 0;
    function render() {
      root.innerHTML = '';
      if (i >= cases.length) {
        root.appendChild(el('p', 'sc-q', 'Finished: ' + score + ' of ' + cases.length + ' correct.'));
        const again = el('button', 'btn primary', 'Start again');
        again.type = 'button';
        again.addEventListener('click', () => { i = 0; score = 0; render(); });
        root.appendChild(again);
        return;
      }
      const c = cases[i];
      root.appendChild(el('p', 'sc-count', 'Case ' + (i + 1) + ' of ' + cases.length));
      root.appendChild(el('p', 'sc-q', c.q));
      const box = el('div', 'w-choices');
      const fb = el('div', 'w-feedback');
      fb.hidden = true;
      fb.setAttribute('aria-live', 'polite');
      const next = el('button', 'btn primary', i + 1 < cases.length ? 'Next case' : 'See result');
      next.type = 'button';
      next.hidden = true;
      next.style.marginTop = '12px';
      let done = false;
      /* show the options in a fresh random order each time, so position gives nothing away */
      const order = c.o.map((_, k) => k);
      for (let m = order.length - 1; m > 0; m--) {
        const r = Math.floor(Math.random() * (m + 1));
        const t = order[m]; order[m] = order[r]; order[r] = t;
      }
      order.forEach((k) => {
        const txt = c.o[k];
        const b = el('button', '', txt);
        b.dataset.k = String(k);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (done) return;
          done = true;
          const ok = k === c.a;
          if (ok) score++;
          Array.prototype.forEach.call(box.children, (x) => {
            const j = Number(x.dataset.k);
            x.setAttribute('aria-pressed', j === k ? 'true' : 'false');
            if (j === c.a) x.innerHTML = '✓ ' + c.o[j];
            else if (j === k) x.innerHTML = '✕ ' + c.o[j];
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> The best answer is “' + c.o[c.a] + '”. ') + c.why;
          next.hidden = false;
        });
        box.appendChild(b);
      });
      next.addEventListener('click', () => { i++; render(); });
      root.appendChild(box);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  }

  const lipid = [
    {
      q: 'A man with IHD is on a maximally tolerated statin and his LDL cholesterol is 85 mg/dL. What is the recommended next step?',
      o: ['Add ezetimibe', 'Add a PCSK9 inhibitor straight away', 'Add bempedoic acid', 'Stop the statin and rely on diet'],
      a: 0,
      why: 'In IHD on a maximally tolerated statin with LDL cholesterol ≥70 mg/dL, ezetimibe is the recommended next step, followed by a PCSK9 inhibitor (in patients at very high risk) if the goal is still not reached.'
    },
    {
      q: 'The same patient is at very high risk and the LDL cholesterol goal is still not achieved on a statin plus ezetimibe. What follows?',
      o: ['A PCSK9 inhibitor', 'Fibrates', 'Resin-binding agents alone', 'Nothing further is recommended'],
      a: 0,
      why: 'A PCSK9 inhibitor (in patients at very high risk) follows ezetimibe. When these therapies are not sufficient or tolerated, bempedoic acid may be considered for further LDL cholesterol reduction.'
    },
    {
      q: 'A patient with IHD has a pretreatment LDL cholesterol that is already low. Should a statin be withheld?',
      o: ['Yes, statins only work with a high LDL cholesterol', 'No, the treatment effect of statins on atherosclerosis, IHD and outcomes is seen regardless of the pretreatment LDL cholesterol', 'Yes, use ezetimibe alone', 'No, but only in men'],
      a: 1,
      why: 'A powerful treatment effect of statins on atherosclerosis, IHD, and outcomes is seen regardless of the pretreatment LDL cholesterol level. Lipid-regulating regimens give equal proportional benefit for men, women, the elderly, patients with diabetes and smokers.'
    },
    {
      q: 'Which triglyceride-lowering option has been shown to reduce cardiovascular risk in the statin era?',
      o: ['Fibrates', 'Resin-binding agents', 'Icosapent ethyl (purified eicosapentaenoic acid)', 'All three equally'],
      a: 2,
      why: 'Icosapent ethyl, fibrates and resin-binding agents can all lower triglycerides, but only icosapent ethyl has been shown to reduce cardiovascular risk in the statin era.'
    }
  ];

  const antianginal = [
    {
      q: 'A patient with angina has a damaged left ventricle after a myocardial infarction. Which agent is generally preferred for initial therapy?',
      o: ['A beta blocker', 'A calcium channel blocker', 'A short-acting dihydropyridine', 'A long-acting nitrate alone'],
      a: 0,
      why: 'Beta blockers have been shown to improve life expectancy after acute myocardial infarction and calcium channel blockers have not, so the former may be preferable in angina with a damaged left ventricle.'
    },
    {
      q: 'A patient with angina has a history of asthma. Which class is indicated instead of a beta blocker?',
      o: ['Propranolol', 'A calcium channel blocker', 'Nadolol', 'Labetalol'],
      a: 1,
      why: 'Calcium channel blockers are indicated in angina with a history of asthma or chronic obstructive pulmonary disease. Asthma is a contraindication to beta blockers in Table 284-7.'
    },
    {
      q: 'Angina persists despite a beta blocker plus a nitrate. Which addition does the book describe as doing well for many of these patients?',
      o: ['Verapamil', 'A dihydropyridine calcium channel blocker', 'Short-acting nifedipine without the beta blocker', 'Stopping the nitrate'],
      a: 1,
      why: 'Inadequate responsiveness to the combination of beta blockers and nitrates is an indication for a calcium channel blocker, and many do well with a beta blocker plus a dihydropyridine. Verapamil ordinarily should not be combined with beta blockers.'
    },
    {
      q: 'A patient has vasospastic angina. What does the book say responds particularly well?',
      o: ['Beta blockers', 'Calcium channel blockers (especially dihydropyridines), supplemented when necessary by nitrates', 'Ranolazine alone', 'Clopidogrel'],
      a: 1,
      why: 'Vasospastic angina responds particularly well to calcium channel blockers, especially members of the dihydropyridine class, supplemented when necessary by nitrates. Vasospastic angina is a contraindication to beta blockers in Table 284-7.'
    },
    {
      q: 'Which of these is a contraindication to ranolazine?',
      o: ['Asthma', 'Liver cirrhosis (hepatic impairment)', 'Hypertrophic obstructive cardiomyopathy', 'Severe aortic stenosis'],
      a: 1,
      why: 'Ranolazine is contraindicated in hepatic impairment, with conditions or drugs associated with QTc prolongation, and with CYP3A inhibitors such as ketoconazole, diltiazem, verapamil, macrolide antibiotics, HIV protease inhibitors and large quantities of grapefruit juice. Asthma, hypertrophic obstructive cardiomyopathy and severe aortic stenosis are contraindications for other agents in Table 284-7. (See the correction on this page: the current U.S. label contraindicates ranolazine with liver cirrhosis, strong CYP3A inhibitors and CYP3A inducers, and limits the dose with diltiazem or verapamil.)'
    },
    {
      q: 'Which antianginal agent lists phosphodiesterase type 5 inhibitors (sildenafil and similar agents) among its potential drug interactions in Table 284-7?',
      o: ['Nitrates', 'Beta blockers', 'Ranolazine', 'Dihydropyridine calcium channel blockers'],
      a: 0,
      why: 'Table 284-7 lists phosphodiesterase type 5 inhibitors, beta-adrenergic blockers and calcium channel blockers as potential interactions of short-acting and long-acting nitrates.'
    },
    {
      q: 'A patient with chronic stable IHD cannot take aspirin because of dyspepsia. What is the appropriate antiplatelet choice?',
      o: ['Clopidogrel alone', 'Clopidogrel plus aspirin', 'Prasugrel', 'No antiplatelet therapy'],
      a: 0,
      why: 'Clopidogrel gives benefits similar to aspirin in stable chronic IHD and may be substituted if aspirin causes side effects. Routine addition of clopidogrel to aspirin has shown no benefit in chronic stable IHD.'
    },
    {
      q: 'A patient with angina and established congestive heart failure now has controlled symptoms and signs. What is the approach to beta blockade?',
      o: ['Avoid beta blockers permanently', 'Use a beta blocker, for angina and for survival, perhaps testing safety with esmolol first', 'Use verapamil with a beta blocker', 'Use a short-acting dihydropyridine instead'],
      a: 1,
      why: 'Trials in heart failure have shown significant improvement in survival, so beta blockers should be tried; an intravenous trial of esmolol may establish the safety of beta blockade in selected patients. Verapamil and diltiazem are more likely to aggravate LV failure.'
    }
  ];

  const algorithm = [
    {
      q: 'What are the core elements of medical therapy that every patient receives at the top of the algorithm?',
      o: ['Decrease demand ischemia, minimize IHD risk factors, aspirin (clopidogrel if aspirin intolerant)', 'Coronary arteriography, then PCI', 'Aspirin plus clopidogrel plus ranolazine', 'Exercise testing only'],
      a: 0,
      why: 'All patients receive these core elements; the algorithm then asks whether any high-risk features are present.'
    },
    {
      q: 'Medical therapy has been started. There are no high-risk features and exertional symptoms are controlled. What is the next step?',
      o: ['Continue medical therapy with periodic stress assessment', 'Refer for coronary arteriography', 'PCI', 'CABG'],
      a: 0,
      why: 'Without high-risk features and with controlled symptoms, the algorithm continues medical therapy with periodic stress assessment (see Fig. 284-3).'
    },
    {
      q: 'A patient has an ejection fraction of 35%. What does the algorithm do?',
      o: ['Continue medical therapy only', 'Refer for coronary arteriography', 'Go straight to unconventional treatments', 'Offer CABG without imaging'],
      a: 1,
      why: 'High-risk features are low exercise capacity or ischemia at low workload, EF <40% and an ACS presentation. If present, the patient is referred for coronary arteriography.'
    },
    {
      q: 'Exertional symptoms are not controlled on medical therapy and there are no other high-risk features. What follows?',
      o: ['Refer for coronary arteriography', 'Continue the same medical therapy', 'Unconventional treatments', 'Stop aspirin'],
      a: 0,
      why: 'In the algorithm, uncontrolled exertional symptoms lead to coronary arteriography, as do high-risk features.'
    },
    {
      q: 'Arteriography shows single-vessel disease with anatomy suitable for revascularization. What is the algorithm’s route?',
      o: ['PCI', 'Assess PCI versus CABG', 'Unconventional treatments', 'CABG with a venous conduit'],
      a: 0,
      why: 'Suitable single-vessel disease goes to PCI; left main and/or multivessel disease goes to an assessment of PCI versus CABG.'
    },
    {
      q: 'Arteriography shows left main and multivessel disease that is anatomically suitable. What does the algorithm say?',
      o: ['Assess PCI versus CABG', 'PCI automatically', 'Continue medical therapy only', 'Unconventional treatments'],
      a: 0,
      why: 'Left main and/or multivessel disease leads to “Assess: PCI vs CABG”, which the text develops in the choice between PCI and CABG.'
    },
    {
      q: 'Persistent disabling angina despite maximal medical therapy, and the anatomy (small diffusely diseased vessels) is not suitable for revascularization. What next?',
      o: ['Consider unconventional treatments', 'Repeat PCI', 'CABG', 'Stop treatment'],
      a: 0,
      why: 'Where the anatomy is not suitable, the algorithm considers unconventional treatments, such as enhanced external counterpulsation.'
    }
  ];

  const revasc = [
    {
      q: 'A patient has lifestyle-limiting angina despite guideline-directed medical therapy, with single-vessel disease, normal LV function and an anatomically suitable lesion. Which revascularization is ordinarily advised?',
      o: ['PCI', 'CABG', 'No revascularization ever', 'CABG with a saphenous vein only'],
      a: 0,
      why: 'Patients with single- or two-vessel disease with normal LV function and anatomically suitable lesions ordinarily are advised to undergo PCI. Remember that in stable exertional angina PCI relieves angina better than medical therapy but does not reduce death or myocardial infarction compared with optimum medical therapy.'
    },
    {
      q: 'Left main disease with high-complexity CAD. Which is preferred to improve survival?',
      o: ['PCI', 'CABG', 'Medical therapy alone', 'Enhanced external counterpulsation'],
      a: 1,
      why: 'In left main disease with high-complexity CAD, CABG remains preferred to PCI to improve survival. PCI of an unprotected left main can be considered only in selected cases such as prohibitive surgical risk, by a highly skilled operator.'
    },
    {
      q: 'A patient with diabetes has multivessel disease involving the LAD, and the lesions are of high complexity. Which choice?',
      o: ['CABG with a left internal mammary conduit', 'PCI with a drug-eluting stent', 'Medical therapy alone', 'CABG with only saphenous vein'],
      a: 0,
      why: 'In diabetes with multivessel disease involving the LAD, CABG (with a left internal mammary conduit) is preferred, although PCI may be considered in low- or intermediate-complexity CAD.'
    },
    {
      q: 'Three-vessel disease with an LV ejection fraction <50%. What is the initial method of revascularization to consider?',
      o: ['CABG', 'PCI', 'Neither: medical therapy only', 'Spinal cord stimulation'],
      a: 0,
      why: 'Three-vessel disease (or two-vessel disease including the proximal left descending coronary artery) with impaired global LV function (EF <50%) or diabetes, and left main CAD or other lesions unsuitable for catheter-based procedures, should be considered for CABG as the initial method.'
    },
    {
      q: 'A patient with lifestyle-limiting angina is a poor candidate for surgery. What is reasonable?',
      o: ['PCI instead of CABG, to improve symptoms and reduce major adverse cardiac events', 'No revascularization', 'CABG regardless', 'Repeating the exercise test until improved'],
      a: 0,
      why: 'For patients who are poor candidates for surgery, it is reasonable to choose PCI over CABG to improve symptoms and reduce major adverse cardiac events.'
    },
    {
      q: 'A patient most wants to avoid the stroke risk of surgery and can accept a higher chance of repeat procedures. Which statement fits the book?',
      o: ['Stroke rates are lower with PCI, but angina requiring repeat angiography and revascularization is higher', 'Stroke rates are higher with PCI and repeat procedures are less frequent', 'Both have identical stroke and repeat-procedure rates', 'CABG avoids stroke and repeat procedures'],
      a: 0,
      why: 'PCI avoids the stroke risk associated with CABG, but the early benefits are reduced over time because of the greater need for follow-up and repeat procedures (restenosis and new stenoses in unstented portions).'
    }
  ];

  Site.ready(() => {
    initSorter();
    initMets();
    scenarios('w-lipid', lipid);
    scenarios('w-antianginal', antianginal);
    scenarios('w-algorithm', algorithm);
    scenarios('w-revasc', revasc);
  });
})();
