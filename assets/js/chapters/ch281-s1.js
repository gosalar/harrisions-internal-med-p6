/* Widgets for ch281-s1: Pericardial Disease (see AUTHORING.md, "Page widgets"). */
(function () {
  'use strict';

  /* One engine for the three step-by-step widgets: each item is a prompt, a
     list of options, the index of the best option and the book's reasoning. */
  function runner(rootSel, cfg) {
    const root = document.querySelector(rootSel + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    if (!items || !items.length) return;
    let pos = 0;
    let score = 0;
    let answered = false;

    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    function render() {
      if (pos >= items.length) {
        const pct = Math.round((score / items.length) * 100);
        root.innerHTML =
          '<p class="w-note">' + esc(cfg.intro) + '</p>' +
          '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + items.length + '</span>' +
          '<div style="font-weight:650">' + (pct >= 80 ? 'Well sorted.' : 'Worth another pass.') + '</div></div>' +
          '<div class="meter" aria-hidden="true" style="margin:12px 0"><i style="width:' + pct + '%"></i></div>' +
          '<button type="button" class="btn primary" data-act="again">Start again</button>';
        const again = root.querySelector('[data-act="again"]');
        if (again) again.addEventListener('click', () => { pos = 0; score = 0; render(); });
        return;
      }
      const it = items[pos];
      const opts = it.opts || cfg.opts;
      answered = false;
      root.innerHTML =
        '<p class="w-note">' + esc(cfg.intro) + '</p>' +
        '<div class="meter" aria-hidden="true" style="margin:8px 0"><i style="width:' + Math.round((pos / items.length) * 100) + '%"></i></div>' +
        '<p class="w-note" style="margin:0 0 6px">Item ' + (pos + 1) + ' of ' + items.length + '</p>' +
        '<div class="w-out"><p style="margin:0;font-weight:650">' + esc(it.q) + '</p></div>' +
        '<div class="w-choices" role="group" aria-label="' + esc(cfg.label) + '" style="margin-top:12px">' +
          opts.map((o, i) => '<button type="button" data-i="' + i + '" aria-pressed="false">' + esc(o) + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<button type="button" class="btn primary" data-act="next" hidden>' + (pos === items.length - 1 ? 'See result' : 'Next') + '</button>';
      const box = root.querySelector('.w-choices');
      const fb = root.querySelector('.w-feedback');
      const next = root.querySelector('[data-act="next"]');
      if (!box || !fb || !next) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b || answered) return;
        answered = true;
        const i = Number(b.dataset.i);
        const ok = i === it.a;
        if (ok) score++;
        Array.from(box.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.disabled = true;
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite; the best answer is “' + opts[it.a] + '”. ') + it.why;
        next.hidden = false;
      });
      next.addEventListener('click', () => { pos++; render(); });
    }
    render();
  }

  /* Plain single-question case decision with its own feedback box. */
  function decision(boxSel, fbSel, replies) {
    const box = document.querySelector(boxSel);
    const fb = document.querySelector(fbSel);
    if (!box || !fb) return;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.from(box.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = (r.ok ? '✓ Correct. ' : '✕ Not the best step. ') + r.text;
    });
  }

  function initPericarditisAmi() {
    const P = 'Pericarditis';
    const A = 'Myocardial infarction';
    runner('#w-pericarditis-ami', {
      label: 'Which condition does this describe?',
      intro: 'Decide whether each finding points to acute pericarditis or to acute myocardial infarction (AMI).',
      opts: [P, A],
      items: [
        { q: 'ST elevation with upward concavity in two or three standard limb leads and V2–V6.', a: 0, why: 'In pericarditis the ST elevation is widespread, often with upward concavity; in AMI it is upwardly convex.' },
        { q: 'ST elevation is upwardly convex and reciprocal depression is usually prominent.', a: 1, why: 'These are the AMI features; reciprocal depression in pericarditis is limited to aVR and occasionally V1.' },
        { q: 'PR-segment depression below the TP segment.', a: 0, why: 'It reflects atrial involvement in acute pericarditis and may occur even before the ST elevation.' },
        { q: 'The ST changes return to normal within a day or two.', a: 1, why: 'In pericarditis the ST segments return to normal after several days, and the ECG only normalises weeks or months later.' },
        { q: 'T waves become inverted only after the ST segments have returned to normal.', a: 0, why: 'That is stage 3 of the pericarditis sequence, following stage 2 when the ST segments normalise.' },
        { q: 'Biomarkers of myocardial damage are only modestly raised despite often extensive ST elevation.', a: 0, why: 'The injury is superficial, (sub-)epicardial, so the elevation is quite modest compared with AMI. This dissociation helps the differentiation.' },
        { q: 'Fever and precordial pain develop almost together, often 10–12 days after a presumed viral illness.', a: 0, why: 'In AMI, chest pain precedes fever.' },
        { q: 'Chest pain comes first and fever follows.', a: 1, why: 'The almost simultaneous onset of fever and pain is the pericarditis pattern; in AMI chest pain precedes fever.' },
        { q: 'Pain intensified by lying supine and relieved by sitting up and leaning forward.', a: 0, why: 'Characteristic of pericardial pain, though it may also be steady, radiate to the trapezius ridge or arm and resemble ischemia, which is why confusion is common.' }
      ]
    });
  }

  function initLadder() {
    runner('#w-pericarditis-ladder', {
      label: 'Choose the next step',
      intro: 'Four patients with acute pericarditis, each at a different rung of the ladder. Choose the next step.',
      items: [
        {
          q: 'A patient has acute idiopathic pericarditis with no complication. What do you start?',
          opts: ['Prednisone 1 mg/kg per day', 'Aspirin 2–4 g/d or an NSAID with gastric protection, plus colchicine for 3 months', 'Heparin to prevent thrombosis', 'No treatment, because the disease is self-limited'],
          a: 1,
          why: 'There is no specific therapy, but anti-inflammatory treatment (aspirin 2–4 g/d, ibuprofen 600–800 mg tid or indomethacin 25–50 mg tid) is given with gastric protection (e.g., omeprazole 20 mg/d), continued 1–2 weeks and then tapered. Colchicine enhances the response to NSAIDs and reduces the risk of recurrence. Anticoagulants should be avoided because they could cause bleeding into the pericardial cavity and tamponade.'
        },
        {
          q: 'An 82-kg patient is to start colchicine and has normal liver and kidney function. Which regimen does the book give?',
          opts: ['0.5 to 0.6 mg qd', '0.5 to 0.6 mg bid', '2 mg tid', 'Colchicine is contraindicated'],
          a: 1,
          why: 'The dose is 0.5 to 0.6 mg qd for those <70 kg and 0.5 to 0.6 mg bid for those >70 kg, for 3 months. It may cause diarrhea and other gastrointestinal side effects and is contraindicated in hepatic or renal dysfunction.'
        },
        {
          q: 'The patient has failed, or cannot tolerate, NSAIDs and colchicine. What is the next step, and for how long?',
          opts: ['Full-dose prednisone for weeks', 'Prednisone 1 mg/kg per day for only 2–4 days, then taper', 'Azathioprine at once', 'Pericardial stripping'],
          a: 1,
          why: 'Glucocorticoids usually suppress the manifestations, but they increase the risk of subsequent recurrence, so full-dose corticosteroids are given for only 2–4 days and then tapered.'
        },
        {
          q: 'Disabling recurrences continue for >2 years despite colchicine, NSAIDs and glucocorticoids. What has been reported to help?',
          opts: ['Azathioprine or anakinra (an interleukin 1β receptor antagonist)', 'Anticoagulation', 'Longer glucocorticoid courses', 'Bed rest alone'],
          a: 0,
          why: 'Azathioprine or anakinra has been reported to be of benefit. Rarely pericardial stripping may be necessary, but it may not always terminate the recurrences.'
        }
      ]
    });
  }

  function initTamponadeSorter() {
    const T = 'Tamponade';
    const C = 'Constrictive pericarditis';
    const B = 'Both';
    runner('#w-tamponade-sorter', {
      label: 'Which condition does this describe?',
      intro: 'Sort each finding using Table 281-2 and the text: tamponade, constrictive pericarditis, or both.',
      opts: [T, C, B],
      items: [
        { q: 'Prominent y descent in the jugular veins.', a: 1, why: 'The y descent is the most prominent deflection in constriction (++) and is absent or diminished in tamponade (–).' },
        { q: 'Prominent x descent with an absent y descent.', a: 0, why: 'This is part of Beck’s triad; filling is impeded throughout diastole.' },
        { q: 'Kussmaul’s sign.', a: 1, why: 'Kussmaul’s sign is +++ in constriction and absent in tamponade.' },
        { q: 'Pericardial knock.', a: 1, why: 'An early third heart sound at the apex, with the abrupt cessation of ventricular filling; absent in tamponade.' },
        { q: 'Electrical alternans.', a: 0, why: 'Present (++) in tamponade, absent in constrictive pericarditis.' },
        { q: 'Pericardial effusion on echocardiography.', a: 0, why: '+++ in tamponade, absent in constriction.' },
        { q: 'Thickened pericardium and pericardial calcification.', a: 1, why: 'Thickening is +++ and calcification ++ in constriction; both are absent in tamponade.' },
        { q: 'Equalization of diastolic pressures on CT/MRI.', a: 2, why: '+++ in both: in both conditions diastolic pressures are elevated to similar levels, within 5 mmHg of one another.' },
        { q: 'Exaggerated respiratory variation in flow velocity on Doppler.', a: 2, why: '+++ in both; tricuspid flow rises and mitral flow falls in inspiration in each.' },
        { q: 'Low ECG voltage.', a: 2, why: '++ in both tamponade and constrictive pericarditis.' },
        { q: 'Late diastolic inward collapse of the right ventricular free wall and right atrium.', a: 0, why: 'This is the echocardiographic sign of tamponade.' },
        { q: 'Ventricular filling is unimpeded in early diastole and then stops abruptly at the elastic limit of the pericardium.', a: 1, why: 'In tamponade, filling is impeded throughout diastole.' }
      ]
    });
  }

  function initCauseMatch() {
    runner('#w-cause-match', {
      label: 'Which cause does this describe?',
      intro: 'Match each clue to the cause of acute pericarditis.',
      opts: ['Pyogenic', 'Renal failure', 'Neoplastic', 'Lupus or drug-induced lupus', 'Postcardiac injury'],
      items: [
        { q: 'Fever, chills, septicemia and infection elsewhere; poor prognosis; immediate drainage and vigorous antibiotics.', a: 0, why: 'Pyogenic (purulent) pericarditis; the diagnosis is made by examination of the pericardial fluid.' },
        { q: 'Occurs in up to one-third of patients with severe renal dysfunction; pain absent or mild; a friction rub is common.', a: 1, why: 'Uremic pericarditis; NSAID and intensification of dialysis are usually adequate.' },
        { q: 'Seen in patients on chronic dialysis who have normal blood urea nitrogen.', a: 1, why: 'Dialysis-associated pericarditis; if recurrent or persistent, create a pericardial window or consider pericardiectomy.' },
        { q: 'Metastatic carcinoma of lung or breast, malignant melanoma, lymphoma or leukemia; diagnosis by fluid cytology or pericardial biopsy.', a: 2, why: 'Tamponade and atrial arrhythmias occasionally complicate it.' },
        { q: 'Pericarditis with no obvious underlying disorder and a rise in antinuclear antibody titer.', a: 3, why: 'Most important in the differential diagnosis: SLE, or lupus induced by hydralazine or procainamide.' },
        { q: 'Rupture of the esophagus into the pericardial sac, or of a valvular ring abscess in infective endocarditis.', a: 0, why: 'These are routes to pyogenic pericarditis, along with cardiothoracic operations and extension from lungs or pleural cavities.' },
        { q: 'Pain 1–4 weeks after a cardiac operation or cardiac perforation, with recurrences up to 2 years or more.', a: 4, why: 'Postcardiac injury syndrome, differentiated from idiopathic pericarditis chiefly by timing; probably a hypersensitivity (autoimmune) reaction.' }
      ]
    });
  }

  Site.ready(() => {
    initPericarditisAmi();
    initLadder();
    initTamponadeSorter();
    initCauseMatch();
    decision('#case-tamponade', '#case-tamponade-fb', {
      a: { ok: false, text: 'Intravenous saline may be given while the patient is being readied for the procedure, but pericardiocentesis must not be delayed; untreated tamponade may be rapidly fatal.' },
      b: { ok: false, text: 'Anticoagulants should be avoided in pericarditis because they could cause bleeding into the pericardial cavity and tamponade.' },
      c: { ok: true, text: 'If manifestations of tamponade appear, pericardiocentesis (apical, parasternal or, most commonly, subxiphoid) must be carried out at once, under echocardiographic guidance whenever possible. Measure intrapericardial pressure if possible and drain as completely as possible.' },
      d: { ok: false, text: 'Glucocorticoids are for patients who have failed NSAIDs and colchicine; they do not relieve obstructed ventricular inflow.' }
    });
    decision('#case-tb', '#case-tb-fb', {
      a: { ok: true, text: 'If the etiology of chronic pericardial effusion remains obscure despite detailed analysis including culture of the pericardial fluid, a pericardial biopsy, preferably by a limited thoracotomy, should be performed. If the specimen shows granulomas with caseation, antituberculous chemotherapy is indicated.' },
      b: { ok: false, text: 'Glucocorticoids are not the answer for an obscure chronic effusion in a patient with HIV; the tuberculosis question needs tissue.' },
      c: { ok: false, text: 'Pericardiectomy comes later: if the biopsy shows a thickened pericardium after 2–4 weeks of antituberculous therapy, it is performed to prevent constriction.' },
      d: { ok: false, text: 'Culture has already been done without a diagnosis; the next step is pericardial biopsy.' }
    });
  });
})();
