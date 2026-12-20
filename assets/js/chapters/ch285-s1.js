/* Widgets for ch285-s1: NSTE-ACS (see AUTHORING.md, "Page widgets").
   Every widget touches only its own mount and uses only the book's numbers and logic. */
(function () {
  'use strict';

  const q = (sel, root) => (root || document).querySelector(sel);
  const qa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ------------------------------------------------ 1. name the syndrome */
  function initDx() {
    const root = q('#w-dx .w-body');
    if (!root) return;
    const opts = ['Unstable angina', 'NSTEMI', 'STEMI', 'Myocardial injury (not MI)'];
    const cases = [
      {
        t: 'Rest chest pain lasting 40 min. The presenting ECG shows ST-segment depression and no ST elevation. High-sensitivity troponin is above the 99th percentile and rises and falls.',
        a: 1,
        why: 'No ST elevation plus evidence of myocyte necrosis (an abnormally elevated, dynamic troponin) is NSTEMI.'
      },
      {
        t: 'Rest pain lasting 15 min, the first episode within the past 2 weeks. The ECG shows no ST elevation. Troponin is not elevated.',
        a: 0,
        why: 'The chest discomfort qualifies as NSTE-ACS, but with no myocyte necrosis it is unstable angina. Elevated troponin with a dynamic early change is what separates NSTEMI from UA.'
      },
      {
        t: 'Severe chest pain at rest. The presenting ECG shows ST-segment elevation.',
        a: 2,
        why: 'ST-segment elevation on the presenting ECG defines STEMI, which is managed separately (see Chap. 286).'
      },
      {
        t: 'A patient with sepsis and chronic kidney disease has troponin above the 99th percentile of the upper reference limit, with no clear clinical history or ECG features of acute myocardial ischemia.',
        a: 3,
        why: 'Elevated cTn without a clear history or ECG features of acute ischemia is myocardial injury, which noncardiac conditions such as sepsis and chronic kidney disease can cause (Table 285-2).'
      }
    ];
    root.innerHTML = cases.map((c, i) =>
      '<div class="dx-case" data-i="' + i + '">' +
        '<p><b>Case ' + (i + 1) + '.</b> ' + c.t + '</p>' +
        '<div class="w-choices" role="group" aria-label="Diagnosis for case ' + (i + 1) + '">' +
          opts.map((o, k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + o + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
      '</div>'
    ).join('') + '<p class="w-note" id="dx-score" aria-live="polite">Answer all four cases.</p>';
    const score = q('#dx-score', root);
    const picked = {};
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      const box = b.closest('.dx-case');
      if (!box) return;
      const i = Number(box.dataset.i);
      const k = Number(b.dataset.k);
      const c = cases[i];
      if (!c || !isFinite(k)) return;
      picked[i] = k;
      qa('button', box).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const fb = q('.w-feedback', box);
      fb.hidden = false;
      fb.className = 'w-feedback ' + (k === c.a ? 'ok' : 'no');
      fb.textContent = (k === c.a ? 'Correct: ' + opts[c.a] + '. ' : 'Not quite; this is ' + opts[c.a] + '. ') + c.why;
      const n = Object.keys(picked).length;
      const right = cases.filter((cc, j) => picked[j] === cc.a).length;
      if (score) score.textContent = n < cases.length ? 'Answered ' + n + ' of ' + cases.length + '.' : 'Score: ' + right + ' of ' + cases.length + ' correct.';
    });
  }

  /* ------------------------------------------------ 2. TIMI risk score */
  function initTimi() {
    const root = q('#w-timi .w-body');
    if (!root) return;
    const markers = [
      'Age ≥65 years',
      'Known CAD (≥50% stenosis)',
      'ST deviation >0.5 mm on presenting ECG',
      '↑ cardiac markers',
      '≥2 original episodes in prior 24 h',
      'Prior angina',
      '≥3 CAD risk factors'
    ];
    const rate = [5, 5, 8, 13, 20, 26, 41, 41];   // index = number of markers (Table 285-1)
    const rowLabel = ['0/1', '0/1', '2', '3', '4', '5', '6/7', '6/7'];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div id="timi-list">' +
          markers.map((m, i) => '<label class="w-check"><input type="checkbox" id="timi-' + i + '"><span>' + m + '</span></label>').join('') +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div><span class="w-big" id="timi-n">0</span> of 7 risk markers</div>' +
          '<div class="meter" aria-hidden="true" style="margin:8px 0"><i id="timi-meter" style="width:5%"></i></div>' +
          '<div id="timi-risk" style="font-weight:650"></div>' +
          '<p class="w-note" id="timi-note" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<p class="w-note">Markers as printed in Table 285-1. In the original score, the 24-h marker is ≥2 <em>anginal</em> episodes and the marker printed as “Prior angina” is aspirin use within a week of presentation (see the correction above).</p>';
    const boxes = qa('input[type="checkbox"]', root);
    const nOut = q('#timi-n', root);
    const meter = q('#timi-meter', root);
    const risk = q('#timi-risk', root);
    const note = q('#timi-note', root);
    if (!boxes.length || !nOut || !meter || !risk || !note) return;
    function update() {
      const n = Math.max(0, Math.min(7, boxes.filter((b) => b.checked).length));
      const pct = rate[n];
      nOut.textContent = String(n);
      meter.style.width = Math.max(0, Math.min(100, pct)) + '%';
      risk.textContent = rowLabel[n] + ' risk markers: ' + pct + '% incidence of adverse cardiac events';
      note.textContent = 'Risk at 14 days of death, new or recurrent myocardial infarction, or severe recurrent ischemia requiring urgent revascularization (Table 285-1).';
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------------ 3. anti-ischemic screen */
  function initAnti() {
    const root = q('#w-anti .w-body');
    if (!root) return;
    const drugs = [
      { id: 'nit', name: 'Nitrates', use: 'Sublingual or intravenous nitrates to relieve angina; intravenous if recurrent angina, uncontrolled hypertension, or signs of heart failure; consider in vasospastic angina.' },
      { id: 'bb', name: 'Beta blockers', use: 'Initiate early for ischemic symptoms; continue chronic therapy.' },
      { id: 'ccb', name: 'Calcium channel blockers', use: 'Consider in vasospastic angina or when beta blockers are contraindicated. Short-acting nifedipine is always to be avoided.' },
      { id: 'mor', name: 'Morphine or other narcotic analgesics', use: 'Continued severe angina despite 3 sublingual nitroglycerin tablets, or recurrent ischemia despite adequate anti-ischemic therapy.' }
    ];
    const finds = [
      { t: 'Recent PDE-5 inhibitor (sildenafil or vardenafil <24 h, tadalafil <48 h)', h: { nit: 'Recent use of a PDE-5 inhibitor' } },
      { t: 'Hypotension (systolic pressure <90 mmHg)', h: { nit: 'Hypotension', bb: 'Systolic pressure <90 mmHg', ccb: 'Systolic pressure <90 mmHg', mor: 'Hypotension' } },
      { t: 'Right ventricular infarct', h: { nit: 'Right ventricular infarct' } },
      { t: 'Severe aortic stenosis', h: { nit: 'Severe aortic stenosis' } },
      { t: 'PR interval >0.24 s', h: { bb: 'PR interval >0.24 s' } },
      { t: '2nd or 3rd atrioventricular block', h: { bb: '2nd or 3rd atrioventricular block' } },
      { t: 'Heart rate <50 beats/min', h: { bb: 'Heart rate <50 beats/min' } },
      { t: 'Shock or Killip class III or IV heart failure', h: { bb: 'Shock or Killip class III or IV heart failure' } },
      { t: 'Severe reactive airways disease', h: { bb: 'Severe reactive airways disease' } },
      { t: 'Pulmonary edema', h: { ccb: 'Pulmonary edema' } },
      { t: 'Left ventricular dysfunction', h: { ccb: 'Left ventricular dysfunction (diltiazem or verapamil)' } },
      { t: 'Respiratory depression', h: { mor: 'Respiratory depression' } },
      { t: 'Confusion or obtundation', h: { mor: 'Confusion or obtundation' } }
    ];
    root.innerHTML =
      '<p class="w-note">Tick what the patient has. The four drug cards show which classes Table 285-3 says to avoid.</p>' +
      '<div class="ai-finds">' +
        finds.map((f, i) => '<label class="w-check"><input type="checkbox" id="ai-f-' + i + '"><span>' + f.t + '</span></label>').join('') +
      '</div>' +
      '<div class="ai-grid" aria-live="polite">' +
        drugs.map((d) => '<div class="ai-card" id="ai-d-' + d.id + '"></div>').join('') +
      '</div>';
    const boxes = qa('.ai-finds input', root);
    function update() {
      drugs.forEach((d) => {
        const card = q('#ai-d-' + d.id, root);
        if (!card) return;
        const reasons = [];
        boxes.forEach((b, i) => {
          if (b.checked && finds[i].h[d.id]) reasons.push(finds[i].h[d.id]);
        });
        const bad = reasons.length > 0;
        card.className = 'ai-card ' + (bad ? 'is-avoid' : 'is-open');
        card.innerHTML =
          '<h4></h4><p class="ai-state"></p>' + (bad ? '<ul></ul>' : '') + '<p class="w-note ai-use"></p>';
        q('h4', card).textContent = d.name;
        q('.ai-state', card).textContent = bad ? '✕ Avoid' : '✓ No listed reason to avoid in what you ticked';
        if (bad) {
          const ul = q('ul', card);
          reasons.forEach((r) => { const li = document.createElement('li'); li.textContent = r; ul.appendChild(li); });
        }
        q('.ai-use', card).textContent = 'Recommended: ' + d.use;
      });
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------------ 4. troponin sorter */
  function initTrop() {
    const root = q('#w-trop .w-body');
    if (!root) return;
    const groups = [
      'Myocardial infarction (plaque disruption or erosion with thrombosis)',
      'Ischemia from supply/demand imbalance',
      'Other myocardial injury (cardiac or systemic condition)'
    ];
    const items = [
      { t: 'Atherosclerotic plaque erosion with thrombosis', a: 0, why: 'Plaque disruption or erosion with thrombosis is the myocardial infarction row of Table 285-2.' },
      { t: 'Coronary artery spasm', a: 1, why: 'Spasm and microvascular dysfunction sit under reduced myocardial perfusion, an oxygen supply/demand imbalance.' },
      { t: 'Sustained tachyarrhythmia', a: 1, why: 'It raises myocardial oxygen demand, so it is ischemia from supply/demand imbalance.' },
      { t: 'Severe anemia', a: 1, why: 'Severe anemia reduces myocardial perfusion: supply/demand imbalance.' },
      { t: 'Myocarditis', a: 2, why: 'Myocarditis is one of the cardiac conditions listed under other causes of myocardial injury.' },
      { t: 'Sepsis', a: 2, why: 'Sepsis is a systemic condition listed under other causes of myocardial injury.' },
      { t: 'Pulmonary embolism', a: 2, why: 'Pulmonary embolism is a systemic condition under other causes of myocardial injury (and a life-threatening alternative diagnosis to exclude).' },
      { t: 'Severe hypertension', a: 1, why: 'It increases myocardial oxygen demand: supply/demand imbalance.' },
      { t: 'Takotsubo syndrome', a: 2, why: 'Takotsubo syndrome is listed among the cardiac conditions causing other myocardial injury.' },
      { t: 'Hypotension or shock', a: 1, why: 'Hypotension or shock reduces myocardial perfusion: supply/demand imbalance.' }
    ];
    let idx = 0;
    let right = 0;
    let answered = false;
    root.innerHTML =
      '<p class="w-note">Sort each reason for a troponin rise into its Table 285-2 category.</p>' +
      '<div class="w-out"><span class="w-note" id="tr-count"></span><p id="tr-item" style="font-weight:650;margin:4px 0 0"></p></div>' +
      '<div class="w-choices tr-choices" role="group" aria-label="Category">' +
        groups.map((g, k) => '<button type="button" data-k="' + k + '">' + g + '</button>').join('') +
      '</div>' +
      '<div class="w-feedback" id="tr-fb" aria-live="polite" hidden></div>' +
      '<button class="btn primary" type="button" id="tr-next" hidden>Next</button>';
    const count = q('#tr-count', root);
    const item = q('#tr-item', root);
    const fb = q('#tr-fb', root);
    const next = q('#tr-next', root);
    const btns = qa('.tr-choices button', root);
    if (!count || !item || !fb || !next) return;
    function show() {
      answered = false;
      fb.hidden = true;
      next.hidden = true;
      btns.forEach((b) => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
      if (idx >= items.length) {
        count.textContent = 'Finished';
        item.textContent = 'Score: ' + right + ' of ' + items.length + '. Start again to retry.';
        btns.forEach((b) => { b.disabled = true; });
        next.hidden = false;
        next.textContent = 'Start again';
        return;
      }
      count.textContent = 'Item ' + (idx + 1) + ' of ' + items.length;
      item.textContent = items[idx].t;
      next.textContent = idx === items.length - 1 ? 'See score' : 'Next';
    }
    btns.forEach((b) => b.addEventListener('click', () => {
      if (answered || idx >= items.length) return;
      answered = true;
      const k = Number(b.dataset.k);
      const it = items[idx];
      b.setAttribute('aria-pressed', 'true');
      const ok = k === it.a;
      if (ok) right += 1;
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite: this belongs under "' + groups[it.a] + '". ') + it.why;
      next.hidden = false;
    }));
    next.addEventListener('click', () => {
      if (idx >= items.length) { idx = 0; right = 0; } else { idx += 1; }
      show();
    });
    show();
  }

  /* ------------------------------------------------ 5. invasive strategy */
  function initInvasive() {
    const root = q('#w-invasive .w-body');
    if (!root) return;
    const vh = [
      'Cardiogenic shock or unstable hemodynamics',
      'Acute heart failure due to ongoing ischemia',
      'Cardiac arrest post presentation',
      'Life-threatening arrhythmias',
      'Mechanical complications of MI',
      'Angina refractory to medical treatment',
      'Recurrent dynamic ischemic ECG changes'
    ];
    const hi = [
      'Confirmed NSTEMI',
      'GRACE risk score >140',
      'Transient ST elevation',
      'Dynamic ST or T wave changes'
    ];
    const mv = [
      'Cardiogenic shock',
      'Severe comorbidities (e.g., AKI)',
      'Complex or unfavorable anatomy'
    ];
    const grp = (title, arr, p) =>
      '<fieldset class="inv-set"><legend>' + title + '</legend>' +
      arr.map((s, i) => '<label class="w-check"><input type="checkbox" data-g="' + p + '" id="inv-' + p + i + '"><span>' + s + '</span></label>').join('') +
      '</fieldset>';
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' + grp('Very high risk features (1 or more)', vh, 'v') + grp('High risk features (1 or more)', hi, 'h') + '</div>' +
        '<div>' +
          '<div class="w-out" aria-live="polite">' +
            '<div class="w-note">Timing of coronary angiography</div>' +
            '<div class="w-big" id="inv-strat" style="font-size:1.4rem">Selective invasive</div>' +
            '<p id="inv-why" style="margin:6px 0 0"></p>' +
          '</div>' +
          grp('Multivessel disease: after culprit lesion PCI', mv, 'm') +
          '<div class="w-out" aria-live="polite"><p id="inv-stage" style="margin:0"></p></div>' +
        '</div>' +
      '</div>';
    const strat = q('#inv-strat', root);
    const why = q('#inv-why', root);
    const stage = q('#inv-stage', root);
    if (!strat || !why || !stage) return;
    const cnt = (g) => qa('input[data-g="' + g + '"]', root).filter((b) => b.checked).length;
    function update() {
      if (cnt('v') > 0) {
        strat.textContent = 'Immediate invasive (<2 hours)';
        why.textContent = 'One or more very-high risk features: coronary angiography as soon as possible (within 2 hours), unless absolute contraindications exist.';
      } else if (cnt('h') > 0) {
        strat.textContent = 'Early invasive (<24 hours)';
        why.textContent = 'In a stable patient with one or more high risk features, an early invasive strategy should be considered within 24 hours.';
      } else {
        strat.textContent = 'Selective invasive';
        why.textContent = 'No very-high or high risk features: clinical and non-invasive assessments and patient preferences guide management (conservative therapy, with angiography if rest pain or ST-segment changes recur, a biomarker of necrosis becomes positive, or a stress test shows severe ischemia).';
      }
      stage.textContent = cnt('m') > 0
        ? 'High risk (cardiogenic shock, severe comorbidities such as AKI, or complex or unfavorable anatomy): staged revascularization. Coronary anatomy that is unfavorable or high risk requires evaluation by the Heart Team for CABG vs complex coronary intervention.'
        : 'No high-risk feature ticked: single-stage PCI during the index procedure to achieve complete coronary revascularization should be considered (consider functional invasive evaluation of non-culprit lesions).';
    }
    qa('input', root).forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------------ 6. DAPT duration */
  function initDapt() {
    const root = q('#w-dapt .w-body');
    if (!root) return;
    const sc = [
      {
        b: 'Not on anticoagulant, no high bleeding risk',
        t: 'Low-dose aspirin (75–100 mg/d) plus a P2Y12 inhibitor (prasugrel or ticagrelor favored over clopidogrel) for 12 months. After 12 months, continue a single antiplatelet.'
      },
      {
        b: 'High bleeding risk, low ischemic risk, no anticoagulant',
        t: 'Shorter DAPT of 3–6 months, then stop aspirin and continue the P2Y12 inhibitor alone. Another option is de-escalation of P2Y12 intensity (prasugrel or ticagrelor to clopidogrel at 3 months) while continuing aspirin. Do not de-escalate in the first 30 days after ACS: this has been associated with increased ischemic events.'
      },
      {
        b: 'High ischemic risk (prior MI, diabetes, vein graft, heart failure), low bleeding risk, no anticoagulant',
        t: 'Continuing DAPT for up to 3 years has been shown to be beneficial. If ticagrelor is used, reduce the dose to 60 mg twice daily 1 year after ACS, which reduces bleeding without an increase in ischemic events.'
      },
      {
        b: 'High atherothrombotic risk (e.g., left main or proximal LAD stenting, recurrent MI, stent thrombosis)',
        t: 'Longer duration DAPT, i.e., >12 months, is favored.'
      },
      {
        b: 'Needs long-term anticoagulation (e.g., atrial fibrillation) and has PCI',
        t: 'Keep triple therapy (aspirin, clopidogrel, oral anticoagulant) to a minimum: stop aspirin at discharge or 1 week (the antithrombotic section says after discharge or at most 1 month after PCI, except in patients at very high ischemic risk). Continue the oral anticoagulant plus P2Y12 inhibitor to month 12, then oral anticoagulant alone.'
      }
    ];
    root.innerHTML =
      '<p class="w-note">Pick the patient group to see the book’s antiplatelet plan.</p>' +
      '<div class="w-choices dp-choices" role="group" aria-label="Patient group">' +
        sc.map((s, i) => '<button type="button" data-i="' + i + '" aria-pressed="false">' + s.b + '</button>').join('') +
      '</div>' +
      '<div class="w-feedback ok" id="dp-out" aria-live="polite" hidden></div>';
    const out = q('#dp-out', root);
    if (!out) return;
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const s = sc[Number(b.dataset.i)];
      if (!s) return;
      qa('.dp-choices button', root).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      out.hidden = false;
      out.textContent = s.t;
    });
  }

  /* ------------------------------------------------ 7. case decision */
  function initCase() {
    const box = q('#case-p2y12-choices');
    const fb = q('#case-p2y12-fb');
    if (!box || !fb) return;
    const replies = {
      a: { ok: false, text: 'No. Prasugrel is contraindicated in patients with prior stroke or transient ischemic attack, and it should be given only once the coronary anatomy is known (after angiography), not before.' },
      b: { ok: true, text: 'Right. Ticagrelor (loading dose 180 mg, then 90 mg twice daily) is a potent reversible P2Y12 inhibitor that reduces cardiovascular death, total mortality, or MI compared with clopidogrel, and it showed benefit whether patients were managed conservatively or with an early invasive strategy.' },
      c: { ok: false, text: 'No. Without a high risk of bleeding, patients with NSTE-ACS should receive a P2Y12 receptor blocker in addition to aspirin, whichever strategy is selected. Aspirin alone leaves out dual antiplatelet therapy, which gave a 20% relative reduction in cardiovascular death, MI, or stroke.' }
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      qa('button', box).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.text;
    });
  }

  /* ------------------------------------------------ 8. HEART pathway (Fig. 285-3) */
  function initHeart() {
    const root = q('#w-heart .w-body');
    if (!root) return;
    const groups = [
      { k: 'ecg', label: 'ECG', opts: [['non', 'Nonischemic'], ['isch', 'Ischemic'], ['stemi', 'STEMI']] },
      { k: 'cad', label: 'Known CAD', opts: [['no', 'No'], ['yes', 'Yes']] },
      { k: 'heart', label: 'HEART score', opts: [['low', '0–3'], ['high', '≥4']] },
      { k: 'trop', label: 'Troponin', opts: [['lo', '<99th %'], ['hi', '≥99th %']] }
    ];
    const state = {};
    root.innerHTML =
      groups.map((g) =>
        '<div class="hp-group" data-g="' + g.k + '"><span class="w-note">' + g.label + '</span>' +
        '<div class="w-choices" role="group" aria-label="' + g.label + '">' +
          g.opts.map((o) => '<button type="button" data-g="' + g.k + '" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>').join('') +
        '</div></div>'
      ).join('') +
      '<div class="w-feedback ok" id="hp-out" aria-live="polite"></div>';
    const out = q('#hp-out', root);
    if (!out) return;
    function need(k) {
      if (k === 'ecg') return true;
      if (k === 'cad') return state.ecg === 'non';
      if (k === 'heart') return state.ecg === 'non' && state.cad === 'no';
      return state.ecg === 'non' || state.ecg === 'isch';
    }
    function result() {
      if (!state.ecg) return 'Start with the ECG in a patient with acute chest pain.';
      if (state.ecg === 'stemi') return 'STEMI: follow the STEMI guidelines (see Byrne, RA et al in Further Reading, and Chap. 286).';
      let serial = false;
      if (state.ecg === 'non') {
        if (!state.cad) return 'Nonischemic ECG: is there known CAD?';
        if (state.cad === 'no') {
          if (!state.heart) return 'Nonischemic ECG, no known CAD: calculate the HEART score (0, 1, or 2 points each for History, ECG, Age, Risk factors, Troponin).';
          serial = state.heart === 'low';
        }
      }
      if (!state.trop) return serial ? 'HEART score 0–3: obtain serial troponins.' : 'Obtain the initial troponin.';
      if (serial) {
        return state.trop === 'lo'
          ? 'Serial troponins <99th %: early discharge.'
          : 'Serial troponins ≥99th %: cardiology consult and admission; stress testing or angiography.';
      }
      return state.trop === 'lo'
        ? 'Initial troponin <99th %: observation or admission; stress testing or angiography.'
        : 'Initial troponin ≥99th %: cardiology consult and admission; stress testing or angiography.';
    }
    function update() {
      qa('.hp-group', root).forEach((g) => { g.hidden = !need(g.dataset.g); });
      qa('button[data-g]', root).forEach((b) => b.setAttribute('aria-pressed', state[b.dataset.g] === b.dataset.v ? 'true' : 'false'));
      out.textContent = result();
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-g]');
      if (!b) return;
      state[b.dataset.g] = b.dataset.v;
      if (b.dataset.g === 'ecg') { delete state.cad; delete state.heart; }
      if (b.dataset.g === 'cad') { delete state.heart; }
      update();
    });
    update();
  }

  Site.ready(() => {
    initDx();
    initHeart();
    initTimi();
    initAnti();
    initTrop();
    initInvasive();
    initDapt();
    initCase();
  });
})();
