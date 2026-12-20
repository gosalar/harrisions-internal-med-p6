/* Widgets for ch287-s1: sorter, device matcher, stent-thrombosis timeline, high-risk checklist,
   revascularization decisions, and an intervention matcher. Every number comes from the chapter. */
(function () {
  'use strict';

  /* ---------------------------------------------- generic one-at-a-time stepper */
  function stepper(id, items, unit) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items.length) return;
    root.innerHTML =
      '<div class="st-top"><span class="w-note" data-r="pos"></span><div class="meter" aria-hidden="true"><i data-r="bar" style="width:0%"></i></div></div>' +
      '<p class="st-q" data-r="q" aria-live="polite"></p>' +
      '<div class="w-choices st-opts" role="group" aria-label="Choose one answer" data-r="opts"></div>' +
      '<div class="w-feedback" data-r="fb" aria-live="polite" hidden></div>' +
      '<div class="st-btns"><button class="btn primary" type="button" data-r="next" hidden>Next</button></div>';
    const $r = (k) => root.querySelector('[data-r="' + k + '"]');
    const pos = $r('pos'), bar = $r('bar'), q = $r('q'), opts = $r('opts'), fb = $r('fb'), next = $r('next');
    if (!pos || !bar || !q || !opts || !fb || !next) return;
    let i = 0, score = 0, answered = false, finished = false;

    function render() {
      const it = items[i];
      answered = false;
      pos.textContent = unit + ' ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      bar.style.width = Math.max(0, Math.min(100, (i / items.length) * 100)) + '%';
      q.textContent = it.q;
      opts.innerHTML = '';
      it.opts.forEach((o, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = o;
        b.dataset.k = String(k);
        b.setAttribute('aria-pressed', 'false');
        opts.appendChild(b);
      });
      fb.hidden = true;
      fb.className = 'w-feedback';
      next.hidden = true;
      next.textContent = i === items.length - 1 ? 'See my score' : 'Next';
    }

    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b || answered || finished) return;
      answered = true;
      const it = items[i];
      const k = Number(b.dataset.k);
      const ok = k === it.a;
      if (ok) score += 1;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        const kk = Number(x.dataset.k);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        if (kk === it.a) x.textContent = it.opts[kk] + ' ✓';
        else if (x === b) x.textContent = it.opts[kk] + ' ✕';
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. The answer is “' + it.opts[it.a] + '”. ') + it.why;
      pos.textContent = unit + ' ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      next.hidden = false;
    });

    next.addEventListener('click', () => {
      if (finished) { i = 0; score = 0; finished = false; render(); return; }
      if (!answered) return;
      if (i < items.length - 1) { i += 1; render(); return; }
      bar.style.width = '100%';
      pos.textContent = 'Finished';
      q.textContent = 'You scored ' + score + ' of ' + items.length + '.';
      opts.innerHTML = '';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (score === items.length ? 'ok' : 'no');
      fb.textContent = score === items.length ? 'Every item right. Move on, and come back to the review cards later.' : 'Re-read the passages above for the ones you missed, then try again.';
      next.textContent = 'Try again';
      next.hidden = false;
      finished = true;
    });
    render();
  }

  /* ---------------------------------------------------------- drug sorter */
  const DRUG_CATS = [
    'Oral antiplatelet before the procedure',
    'IV P2Y12 inhibitor',
    'Anticoagulant during the procedure',
    'IV glycoprotein IIb/IIIa inhibitor'
  ];
  const drug = (name, a, why) => ({ q: name, opts: DRUG_CATS, a: a, why: why });
  function initDrugs() {
    stepper('w-drugs', [
      drug('Cangrelor', 1, 'Cangrelor is a potent IV P2Y12 inhibitor, approved for patients who have not received an oral agent before the procedure.'),
      drug('Aspirin 325 mg', 0, 'Patients anticipated to need PCI are given aspirin (325 mg) before the procedure to prevent thrombotic complications.'),
      drug('Unfractionated heparin', 2, 'Anticoagulation during the procedure is achieved with unfractionated heparin, enoxaparin or bivalirudin.'),
      drug('Tirofiban', 3, 'Tirofiban and eptifibatide are the IV glycoprotein IIb/IIIa inhibitors that may be given in STEMI, high-risk acute coronary syndrome or a large thrombus.'),
      drug('Ticagrelor (loading dose 180 mg)', 0, 'Ticagrelor is an oral platelet P2Y12 inhibitor that may be given before the procedure, with a loading dose of 180 mg.'),
      drug('Bivalirudin', 2, 'Bivalirudin is a direct thrombin inhibitor used for anticoagulation during the procedure.'),
      drug('Clopidogrel (loading dose 600 mg)', 0, 'Clopidogrel is an oral P2Y12 inhibitor given before the procedure, with a loading dose of 600 mg.'),
      drug('Eptifibatide', 3, 'Eptifibatide is an IV glycoprotein IIb/IIIa inhibitor; cangrelor appears to be as effective with less bleeding risk.'),
      drug('Enoxaparin', 2, 'Enoxaparin is a low-molecular-weight heparin used for anticoagulation during the procedure.'),
      drug('Prasugrel (loading dose 60 mg)', 0, 'Prasugrel is an oral P2Y12 inhibitor given before the procedure, with a loading dose of 60 mg.')
    ], 'Drug');
  }

  /* ------------------------------------------------------- device matcher */
  const DEV = ['Rotational atherectomy', 'Intravascular lithotripsy (IVL)', 'Manual catheter thrombus aspiration', 'Distal protection filter', 'Intravascular imaging (IVUS or OCT)', 'Drug-coated balloon (DCB)'];
  const dv = (q, a, why) => ({ q: q, opts: DEV, a: a, why: why });
  function initDevices() {
    stepper('w-devices', [
      dv('A heavily calcified plaque resists balloon dilatation. Which device drills it with a small round burr on a flexible wire shaft?', 0, 'Rotational atherectomy is modeled after a dentist’s drill, with burrs of 1.25–2.5 mm; the particles are ≤25 μm, so they pass through the microcirculation and rarely cause complications.'),
      dv('Which device emits pressure waves that fracture calcium within the vessel wall, making the vessel more compliant for stent deployment?', 1, 'IVL catheters emit pressure waves that fracture calcium within vessel walls, increasing compliance and enhancing stent deployment.'),
      dv('You are about to treat a degenerated saphenous vein graft lesion, where distal embolization is a risk. What do you deploy first?', 3, 'A collapsible wire filter at the end of a guidewire is expanded in the distal vessel before PCI; the basket captures dislodged debris and is pulled into a delivery catheter at the end.'),
      dv('Acute STEMI with a large thrombus burden: which device can improve flow in primary PCI, although it should not be used routinely?', 2, 'Specialized balloonless catheters aspirate thrombus to prevent distal embolization; current studies show manual aspiration should not be used routinely but can improve flow when the thrombus burden is large.'),
      dv('Which adjunct optimizes stent diameters and reduces delayed complications such as in-stent restenosis and stent thrombosis?', 4, 'Both IVUS and OCT optimize stent diameters and reduce delayed complications in meta-analyses; OCT has the better resolution.'),
      dv('Which device, covered with an antiproliferative drug, is used primarily to treat in-stent restenosis?', 5, 'Drug-coated balloons are covered with an antiproliferative drug that can also reduce restenosis and are used primarily to treat in-stent restenosis.')
    ], 'Problem');
  }

  /* ----------------------------------------------- revascularization cases */
  function initRevasc() {
    const MED = 'Medical therapy first';
    stepper('w-revasc', [
      { q: 'A man with stable angina is well controlled on medical therapy. Stress testing shows moderate ischemia; there is no left main disease and the ejection fraction is not reduced. What next?', opts: [MED + '; revascularize if symptoms worsen or severe ischemia appears', 'PCI now to prevent death', 'CABG now to prevent myocardial infarction', 'Primary PCI'], a: 0, why: 'COURAGE, BARI 2D and ISCHEMIA show initial revascularization does not give better outcomes in such patients, and it can be safely delayed.' },
      { q: 'A patient with diabetes and multivessel coronary disease needs revascularization. Which strategy gave the lower rate of death, myocardial infarction or stroke in FREEDOM?', opts: ['PCI', 'CABG', 'Equal outcome, either', 'Medical therapy alone'], a: 1, why: 'FREEDOM randomized 1900 patients with diabetes and multivessel disease and found a significantly lower primary endpoint with CABG than PCI.' },
      { q: 'Angiography shows the most severe, extensive left main and three-vessel disease. Which approach do the studies support?', opts: ['PCI', 'Medical therapy', 'CABG', 'Thrombolysis'], a: 2, why: 'Recent trials show a better outcome with CABG when disease is severe and extensive, supporting CABG for the most severe left main and three-vessel disease or those with diabetes.' },
      { q: 'A patient has left main disease with favorable angiographic characteristics. What do the book’s studies say?', opts: ['CABG is clearly better', 'Equal outcome with PCI', 'Medical therapy is clearly better', 'Neither can be offered'], a: 1, why: 'Lesser degrees of multivessel disease, including left main disease with favorable angiographic characteristics, have an equal outcome with PCI.' },
      { q: 'A patient presents 2 h after the onset of chest pain with STEMI, and a catheterization laboratory is readily available within 90 min of hospital presentation.', opts: ['Primary PCI', 'Elective CABG', 'Stress test first', 'Medical therapy and review in clinic'], a: 0, why: 'PCI is more effective than thrombolysis at restoring flow, so it is preferred if readily available within 90 min; benefit is within the first 12 h.' },
      { q: 'A patient with STEMI cannot be rapidly transferred to a hospital that performs primary PCI and receives thrombolysis, but develops cardiogenic shock. What is added?', opts: ['Nothing; thrombolysis alone suffices', 'PCI as a rescue procedure', 'Elective PCI in 6 months', 'Balloon valvuloplasty'], a: 1, why: 'PCI is also performed following thrombolysis to facilitate reperfusion or as a rescue procedure, including in patients who cannot be transferred rapidly or who develop cardiogenic shock.' },
      { q: 'A patient has a high-risk NSTE acute coronary syndrome, with a treatable culprit lesion and no severe multivessel disease. Which is preferred?', opts: ['PCI over surgical therapy', 'CABG over PCI', 'Intensive medical therapy alone', 'Thrombolysis'], a: 0, why: 'PCI is preferred over surgical therapy in most high-risk patients unless they have severe multivessel disease or the culprit lesion cannot be determined or treated.' }
    ], 'Case');
  }

  /* ----------------------------------------- intervention matcher (sections 5-9) */
  function initMatch() {
    stepper('w-match', [
      { q: 'Symptomatic rheumatic mitral stenosis with commissural fusion, no calcification and no significant mitral regurgitation.', opts: ['Mitral balloon valvuloplasty', 'TEER', 'Transcatheter mitral valve replacement', 'Valve-in-valve'], a: 0, why: 'Mitral valvuloplasty is the preferred treatment in symptomatic rheumatic mitral stenosis with favorable anatomy, with an outcome equal to surgical commissurotomy.' },
      { q: 'Severe functional mitral regurgitation in a carefully selected patient with heart failure who is not a good surgical candidate.', opts: ['Mitral balloon valvuloplasty', 'TEER (MitraClip or PASCAL)', 'Transcatheter replacement of the native valve', 'Inferior vena cava filter'], a: 1, why: 'COAPT showed that, in carefully selected patients with heart failure and functional mitral regurgitation, TEER can reduce mortality. No devices are approved for native-valve TMVR.' },
      { q: 'Severe symptomatic aortic stenosis in a low-risk patient.', opts: ['Balloon valvuloplasty alone', 'TAVR with a Sapien or Evolut valve', 'Navitor only', 'No percutaneous option exists'], a: 1, why: 'The Sapien and Evolut valves are approved for low-, intermediate-, high- and extreme-risk patients; Navitor is only approved for high surgical risk.' },
      { q: 'A degenerated surgical aortic bioprosthesis in a high-risk patient.', opts: ['Transcatheter valve-in-valve', 'Repeat balloon valvuloplasty only', 'Renal denervation', 'Impella 5.5'], a: 0, why: 'Bioprosthetic valve degeneration can be treated with repeat surgery or, in high-risk patients, a transcatheter valve placed inside the prior surgical valve.' },
      { q: 'Recurrent paradoxical stroke despite adequate anticoagulation or antiplatelet therapy.', opts: ['PFO closure may be considered', 'Closure for migraine', 'Carotid stenting', 'TAVR'], a: 0, why: 'PFO closure may be considered after recurrent paradoxical stroke or TIA despite adequate medical therapy; RESPECT, REDUCE and CLOSE support benefit, but migraine use is not supported.' },
      { q: 'A catheter-placed microaxial pump from the femoral artery into the left ventricle that can pump up to 2.5–5 L/min.', opts: ['Intra-aortic balloon pump', 'Impella CP', 'Impella 5.5', 'Peripheral ECMO'], a: 1, why: 'The Impella CP is placed percutaneously; the larger Impella 5.5 needs surgical implantation, typically through the axillary artery.' },
      { q: 'Which circulatory support device is contraindicated in aortic regurgitation, aortic dissection or severe peripheral artery disease?', opts: ['Intra-aortic balloon pump', 'Impella CP', 'Peripheral ECMO', 'Inferior vena cava filter'], a: 0, why: 'The intra-aortic balloon pump is contraindicated in these three conditions; its major complications are vascular and thrombotic.' },
      { q: 'Massive PE with hemodynamic instability, with systemic fibrinolysis contraindicated or failed.', opts: ['Surgical pulmonary embolectomy', 'Inferior vena cava filter only', 'Renal denervation', 'Balloon valvuloplasty'], a: 0, why: 'Surgical pulmonary embolectomy is an option for massive PE with hemodynamic instability when systemic fibrinolysis is contraindicated or has failed.' },
      { q: 'A patient needs carotid revascularization but is at high risk of complications from carotid endarterectomy.', opts: ['Carotid stenting', 'Renal denervation', 'Impella', 'TEER'], a: 0, why: 'Randomized clinical trial data support carotid stenting in patients at high risk of complications from carotid endarterectomy.' }
    ], 'Problem');
  }

  /* ------------------------------------------- stent thrombosis timeline */
  function initThrombosis() {
    const root = document.querySelector('#w-thrombosis .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="th-d">Time since stent implantation</label><output id="th-d-out" for="th-d">12 h</output>' +
        '<input id="th-d" type="range" min="0" max="730" step="1" value="0"></div>' +
        '<div class="w-choices" role="group" aria-label="Quick time points" id="th-q">' +
          '<button type="button" data-d="0">12 h</button><button type="button" data-d="14">2 weeks</button><button type="button" data-d="120">4 months</button><button type="button" data-d="270">9 months</button><button type="button" data-d="730">2 years</button>' +
        '</div>' +
        '<div class="w-choices" role="group" aria-label="Reason for the stent" id="th-i">' +
          '<button type="button" data-k="stable" aria-pressed="true">Stable coronary disease</button><button type="button" data-k="acs" aria-pressed="false">Acute coronary syndrome</button>' +
        '</div>' +
      '</div><div class="w-out" aria-live="polite">' +
        '<span class="w-big" id="th-cat">Acute</span>' +
        '<div class="w-note" id="th-note" style="margin-top:4px"></div>' +
        '<p class="w-note" id="th-surg" style="margin:8px 0 0"></p>' +
        '<p class="w-note" id="th-dapt" style="margin:8px 0 0"></p>' +
        '<p class="w-note" id="th-out" style="margin:8px 0 0">Stent thrombosis results in death in 10–20% and myocardial infarction in 30–70% of patients.</p>' +
      '</div></div>';
    const inp = root.querySelector('#th-d'), out = root.querySelector('#th-d-out'), cat = root.querySelector('#th-cat'),
      nt = root.querySelector('#th-note'), surg = root.querySelector('#th-surg'), dapt = root.querySelector('#th-dapt'),
      qs = root.querySelector('#th-q'), ind = root.querySelector('#th-i');
    if (!inp || !out || !cat || !nt || !surg || !dapt || !qs || !ind) return;
    let kind = 'stable';
    function label(d) {
      if (d === 0) return '12 h';
      if (d < 60) return d + (d === 1 ? ' day' : ' days');
      if (d < 365) return Math.round(d / 30.4) + ' months (day ' + d + ')';
      return (d / 365).toFixed(1) + ' years (day ' + d + ')';
    }
    function update() {
      let d = Number(inp.value);
      if (!isFinite(d)) d = 0;
      d = Math.max(0, Math.min(730, Math.round(d)));
      out.textContent = label(d);
      if (d === 0) {
        cat.textContent = 'Acute (<24 h)';
        nt.textContent = 'All types of stents are prone to stent thrombosis (1–3%); greater attention to full initial stent deployment and DAPT can ameliorate it.';
      } else if (d < 30) {
        cat.textContent = 'Subacute (1–30 days)';
        nt.textContent = 'Premature discontinuation of DAPT in the first month is associated with a three- to nine-fold greater risk of stent thrombosis.';
      } else if (d === 30) {
        cat.textContent = 'End of subacute, start of late';
        nt.textContent = 'The book defines subacute as 1–30 days and late as 30 days–1 year.';
      } else if (d <= 365) {
        cat.textContent = 'Late (30 days–1 year)';
        nt.textContent = 'Late stent thrombosis occurs very infrequently with stents but is slightly more common with first-generation DESs; second-generation stents have lower rates.';
      } else {
        cat.textContent = 'Very late (>1 year)';
        nt.textContent = 'Very late stent thrombosis is very infrequent, slightly more common with first-generation DESs, and more likely due to neoatherosclerosis than intimal hyperplasia.';
      }
      if (d <= 90) surg.textContent = 'Elective surgery that requires stopping antiplatelet therapy after a DES: postpone until after 3 months and preferably after 6 months, if at all possible.';
      else if (d <= 180) surg.textContent = 'Past 3 months, but the book prefers waiting until after 6 months for elective surgery that requires stopping antiplatelet therapy, if at all possible.';
      else surg.textContent = 'Beyond the preferred 6 months for elective surgery that requires discontinuing antiplatelet therapy after a DES.';
      dapt.textContent = kind === 'acs'
        ? 'DAPT: longer durations up to 1 year should be considered for patients undergoing PCI for acute coronary syndromes.'
        : 'DAPT: shorter durations (6 months) are recommended for second-generation stents, although longer durations may be useful depending on atherothrombotic and bleeding risks.';
    }
    inp.addEventListener('input', update);
    qs.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-d]');
      if (!b) return;
      inp.value = String(Number(b.dataset.d) || 0);
      update();
    });
    ind.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      kind = b.dataset.k === 'acs' ? 'acs' : 'stable';
      Array.from(ind.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
    update();
  }

  /* ------------------------------------------- high-risk NSTE-ACS checklist */
  function initHighRisk() {
    const root = document.querySelector('#w-highrisk .w-body');
    if (!root) return;
    const items = ['Refractory ischemia', 'Recurrent angina', 'Positive cardiac-specific enzymes', 'New ST-segment depression', 'Transient ST-segment elevation', 'Low ejection fraction', 'Severe arrhythmias', 'A recent PCI or CABG'];
    root.innerHTML =
      '<p class="w-note">Tick the findings this patient has. The book defines high risk as any one of them.</p>' +
      '<div>' + items.map((t, i) => '<label class="w-check"><input type="checkbox" id="hr-' + i + '"><span>' + t + '</span></label>').join('') + '</div>' +
      '<div class="w-feedback" id="hr-fb" aria-live="polite"></div>';
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const fb = root.querySelector('#hr-fb');
    if (!boxes.length || !fb) return;
    function update() {
      const n = boxes.filter((b) => b.checked).length;
      if (n === 0) {
        fb.className = 'w-feedback';
        fb.textContent = 'Nothing ticked yet. With none of these findings the patient does not meet the book’s high-risk definition.';
      } else {
        fb.className = 'w-feedback ok';
        fb.textContent = 'High risk: ' + n + (n === 1 ? ' finding' : ' findings') + ' ticked (any one is enough). PCI is superior to intensive medical therapy in reducing mortality and myocardial infarction here, and is preferred over surgical therapy in most such patients unless severe multivessel disease is present or the culprit lesion cannot be adequately determined or treated.';
      }
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  Site.ready(() => {
    initDrugs();
    initDevices();
    initThrombosis();
    initHighRisk();
    initRevasc();
    initMatch();
  });
})();
