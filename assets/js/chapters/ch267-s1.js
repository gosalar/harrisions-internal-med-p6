/* Widgets for ch267-s1 (see AUTHORING.md, "Page widgets").
   w-gene     name the gene from the Table 267-1 clue
   w-obstruct aggravates or relieves outflow tract obstruction
   w-next     choose the next step (Fig. 267-5 and the DCM prognosis text)
   w-icd      sudden-death risk factors and the ESC 5-year risk bands (Table 267-2) */
(function () {
  'use strict';

  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'hidden') n.hidden = !!attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ------------------------------------------------ one-at-a-time question widget */
  function makeQuiz(id, items, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items.length) return;
    const key = id + '.best';
    const total = items.length;
    let order, pos, score, answered;

    const lead = el('div', { class: 'lead-label' });
    const clue = el('p', { class: 'qz-clue' });
    const box = el('div', { class: 'qz-opts', role: 'group', 'aria-label': cfg.groupLabel });
    const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: true });
    const meter = el('div', { class: 'meter', 'aria-hidden': 'true', style: 'margin:12px 0' }, [el('i', { style: 'width:0%' })]);
    const next = el('button', { type: 'button', class: 'btn primary', hidden: true, text: 'Next' });
    const nav = el('div', { class: 'qz-nav' }, [next]);
    root.textContent = '';
    [lead, clue, box, fb, meter, nav].forEach((n) => root.appendChild(n));
    const bar = meter.querySelector('i');

    function start() {
      order = cfg.shuffleItems ? shuffle(items.map((_, i) => i)) : items.map((_, i) => i);
      pos = 0; score = 0; answered = false;
      show();
    }

    function show() {
      const it = items[order[pos]];
      answered = false;
      lead.textContent = cfg.noun + ' ' + (pos + 1) + ' of ' + total;
      clue.textContent = it.clue;
      box.textContent = '';
      fb.hidden = true; fb.textContent = ''; fb.className = 'w-feedback';
      next.hidden = true;
      bar.style.width = Math.max(0, Math.min(100, (pos / total) * 100)) + '%';
      const idx = it.options.map((_, i) => i);
      (cfg.shuffleOptions ? shuffle(idx) : idx).forEach((oi) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false', 'data-oi': String(oi) });
        b.appendChild(el('span', { class: 'qz-mark', 'aria-hidden': 'true' }));
        b.appendChild(el('span', { text: it.options[oi] }));
        b.addEventListener('click', () => pick(b, oi));
        box.appendChild(b);
      });
    }

    function pick(btn, oi) {
      if (answered) return;
      answered = true;
      const it = items[order[pos]];
      const ok = oi === it.answer;
      if (ok) score++;
      Array.from(box.children).forEach((b) => {
        const bi = Number(b.getAttribute('data-oi'));
        const mark = b.querySelector('.qz-mark');
        if (bi === it.answer) { b.classList.add('is-right'); mark.textContent = '✓ Correct · '; }
        else if (b === btn) { b.classList.add('is-wrong'); mark.textContent = '✕ Your answer · '; }
        if (b === btn) b.setAttribute('aria-pressed', 'true');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Right. ' : 'Not quite. ') + it.explain;
      next.textContent = pos + 1 < total ? 'Next' : 'See my score';
      next.hidden = false;
      bar.style.width = Math.max(0, Math.min(100, ((pos + 1) / total) * 100)) + '%';
    }

    next.addEventListener('click', () => {
      if (pos + 1 < total) { pos++; show(); return; }
      finish();
    });

    function finish() {
      let best = Number(Site.store.get(key, 0));
      if (!isFinite(best)) best = 0;
      if (score > best) { best = score; Site.store.set(key, best); }
      lead.textContent = 'Finished';
      clue.textContent = 'You got ' + score + ' of ' + total + ' right first time. Best on this device: ' + best + ' of ' + total + '.';
      box.textContent = '';
      fb.hidden = true;
      bar.style.width = '100%';
      next.textContent = 'Try again';
      next.hidden = false;
      next.onclick = () => { next.onclick = null; start(); };
    }

    start();
  }

  /* ------------------------------------------------------------------- items */
  const GENES = [
    { clue: 'X-linked, HCM with preexcitation (HCM+), not an isolated cardiac phenotype; skeletal myopathy and cognitive impairment.',
      options: ['GLA', 'LAMP2', 'PRKAG2', 'FXN'], answer: 1,
      explain: 'LAMP2 (Danon’s disease). GLA is Fabry’s disease (renal failure, angiokeratomas, painful neuropathy), PRKAG2 is autosomal dominant and usually isolated cardiac, and FXN is autosomal recessive with ataxia and diabetes mellitus type 2.' },
    { clue: 'Autosomal dominant HCM with preexcitation, usually an isolated cardiac phenotype; conduction abnormalities such as AV block and ventricular preexcitation.',
      options: ['LAMP2', 'MYBPC3', 'TAZ', 'PRKAG2'], answer: 3,
      explain: 'PRKAG2 (γ-subunit of AMP kinase). LAMP2 is X-linked and not isolated; MYBPC3 causes HCM without preexcitation in Table 267-1; TAZ is X-linked DCM or LVNC.' },
    { clue: 'X-linked HCM with preexcitation; renal failure, angiokeratomas and painful neuropathy. Enzyme replacement can reduce deposits.',
      options: ['LAMP2', 'FXN', 'GLA', 'DMD'], answer: 2,
      explain: 'GLA (α-galactosidase A), Fabry’s disease. Diagnosis by enzyme activity and/or GLA sequencing is crucial because enzyme replacement can reduce abnormal deposits and improve cardiac and clinical function.' },
    { clue: 'Autosomal recessive HCM with ataxia and diabetes mellitus type 2; not an isolated cardiac phenotype.',
      options: ['FXN', 'ALPK3', 'CASQ2', 'MYL3'], answer: 0,
      explain: 'FXN (frataxin), Friedreich’s ataxia. ALPK3 is also autosomal recessive HCM but isolated cardiac; CASQ2 is autosomal recessive ARVC; MYL3 is autosomal dominant HCM.' },
    { clue: 'X-linked DCM or LVNC with skeletal myopathy, cognitive impairment and neutropenia.',
      options: ['EMD', 'DMD', 'LAMP2', 'TAZ'], answer: 3,
      explain: 'TAZ (tafazzin), Barth’s syndrome. EMD gives conduction disease with DCM and contractures; DMD gives Duchenne’s and Becker’s muscular dystrophy; LAMP2 gives HCM with preexcitation.' },
    { clue: 'Maternal transmission; DCM or HCM; MELAS, MERRF, Kearns-Sayre syndrome or ocular myopathy.',
      options: ['TAZ', 'Mitochondrial DNA', 'DMPK', 'FXN'], answer: 1,
      explain: 'Mitochondrial DNA is the only entry with maternal transmission in Table 267-1; the other three are X-linked, autosomal dominant and autosomal recessive.' },
    { clue: 'X-linked DCM with Duchenne’s and Becker’s muscular dystrophy. An isolated cardiac phenotype can occur in women.',
      options: ['DMPK', 'DMD', 'EMD', 'LMNA'], answer: 1,
      explain: 'DMD (dystrophin) in the sarcolemmal membrane group; the protein supports the sarcolemma and connects to the sarcomere. DMPK is myotonic dystrophy type 1 and is autosomal dominant.' },
    { clue: 'Autosomal dominant DCM with myotonic dystrophy type 1.',
      options: ['DES', 'FLNC', 'BAG3', 'DMPK'], answer: 3,
      explain: 'DMPK (dystrophica myotonica protein kinase). DES and FLNC give DCM with skeletal myopathy but not myotonic dystrophy; BAG3 is DCM without extracardiac features.' },
    { clue: 'X-linked conduction disease with dilated cardiomyopathy (CDDC), with skeletal myopathy and contractures.',
      options: ['LMNA', 'EMD', 'SCN5A', 'PLN'], answer: 1,
      explain: 'EMD (emerin), a nuclear membrane protein. LMNA (lamin A/C) is the autosomal partner and is not X-linked; SCN5A and PLN are excitation-contraction coupling genes.' },
    { clue: 'ARVC or DCM, autosomal dominant or recessive; “woolly hair” and hyperkeratosis of palms and soles (Naxos and Carvajal syndromes).',
      options: ['PKP2', 'RYR2', 'DSP and JUP', 'TMEM43'], answer: 2,
      explain: 'DSP (desmoplakin) and JUP (plakoglobin) in the desmosome group. PKP2 is autosomal dominant ARVC only; RYR2 and TMEM43 are autosomal dominant ARVC without these skin features.' },
    { clue: 'Truncating variants of this giant sarcomeric protein are the most common genetic cause of DCM, accounting for up to 25% of familial disease.',
      options: ['MYH7', 'TTN', 'MYBPC3', 'FLNC'], answer: 1,
      explain: 'TTN (titin). Men with TTN truncating variants develop cardiomyopathy a decade earlier than women, and patients frequently recover with medical therapy.' },
    { clue: 'About 80% of patients with hypertrophic cardiomyopathy have a variant in one of two genes that encode the thick myofilament.',
      options: ['TNNT2 or TPM1', 'ACTC1 or MYL2', 'TTN or LMNA', 'MYH7 or MYBPC3'], answer: 3,
      explain: 'MYH7 or MYBPC3. The other pairs are genes in Table 267-1 but do not account for most HCM.' },
    { clue: 'Autosomal dominant or recessive conduction disease with DCM and skeletal myopathy; arrhythmias can appear before cardiomyopathy and an ICD may be placed before LVEF falls to 0.35.',
      options: ['SCN5A', 'DES', 'LMNA', 'PLN'], answer: 2,
      explain: 'LMNA (lamin A/C). Pathogenic LMNA or FLNC variants are the examples the book gives for placing an ICD before the LVEF has declined to 0.35.' }
  ];

  const OBSTRUCT = [
    { clue: 'Valsalva manoeuvre', explain: 'Bedside manoeuvres that diminish ventricular volume transiently worsen obstruction, so the murmur is enhanced.', answer: 0 },
    { clue: 'Standing from a squatting position', explain: 'It diminishes ventricular volume and transiently worsens obstruction, enhancing the harsh, late-peaking systolic ejection murmur.', answer: 0 },
    { clue: 'Smaller chamber size', explain: 'Smaller chamber size and increased contractility exacerbate the severity of obstruction.', answer: 0 },
    { clue: 'Increased contractility', explain: 'Smaller chamber size and increased contractility exacerbate the severity of obstruction.', answer: 0 },
    { clue: 'Cardiac glycosides in atrial fibrillation', explain: 'They should be avoided, as they may increase contractility and worsen obstruction.', answer: 0 },
    { clue: 'Dehydration (low preload)', explain: 'Low preload may lead to transient hypotension and near-syncope; the smaller chamber it produces exacerbates obstruction.', answer: 0 },
    { clue: 'Rapid ventricular response in atrial fibrillation', explain: 'It is poorly tolerated and may worsen outflow tract obstruction.', answer: 0 },
    { clue: 'A β-blocker', explain: 'First-line agents reduce obstruction by slowing heart rate, enhancing diastolic filling and decreasing contractility.', answer: 1 },
    { clue: 'Verapamil (an L-type calcium channel blocker)', explain: 'Like β-blockers, L-type calcium channel blockers reduce obstruction by slowing heart rate, enhancing diastolic filling and decreasing contractility.', answer: 1 },
    { clue: 'Disopyramide', explain: 'An antiarrhythmic with potent negative inotropic properties, added when exertional dyspnea or chest pain persist.', answer: 1 },
    { clue: 'Mavacamten', explain: 'A cardiac myosin inhibitor with high efficacy in symptomatic obstructive hypertrophic cardiomyopathy; the principal risk is a transient reduction in LVEF.', answer: 1 },
    { clue: 'Surgical septal myectomy', explain: 'It relieves outflow tract obstruction by excising part of the septal myocardium involved in the dynamic obstruction.', answer: 1 }
  ].map((o) => ({ clue: o.clue, options: ['Aggravates it', 'Relieves it'], answer: o.answer, explain: o.explain }));

  const NEXT = [
    { clue: 'A 34-year-old woman with obstructive hypertrophic cardiomyopathy has exertional dyspnea and chest pain and takes no treatment. What is first-line?',
      options: ['Titrate a β-blocker and/or an L-type calcium channel blocker such as verapamil', 'Start a cardiac glycoside to slow the heart', 'Refer straight for alcohol septal ablation', 'Implant a ventricular pacemaker to relieve the gradient'], answer: 0,
      explain: 'β-Blockers and verapamil are first-line: they slow heart rate, enhance diastolic filling and decrease contractility. Glycosides may increase contractility, septal reduction is for refractory symptoms, and ventricular pacing as primary therapy is ineffective and not generally advised.' },
    { clue: 'She is still breathless on a titrated β-blocker, and echocardiography shows a persistent outflow gradient. What next?',
      options: ['Reevaluate the cause of her symptoms', 'Rarely consider cardiac transplantation', 'Increase the diuretic until the filling pressure is low', 'Try mavacamten or disopyramide'], answer: 3,
      explain: 'In Fig. 267-5, persistent symptoms with an outflow gradient lead to mavacamten or disopyramide. Reevaluating the cause is the branch for no gradient; aggressive diuresis risks hypovolemia in the presence of a gradient. Myosin inhibitors need frequent echocardiographic monitoring.' },
    { clue: 'Despite drugs, a man has severe medically refractory symptoms (about 5% of patients). He has suitable coronary anatomy and wants to avoid surgery. Which procedure?',
      options: ['Mitral valve replacement', 'Dual-chamber pacing as primary therapy', 'Alcohol septal ablation', 'Add a cardiac glycoside'], answer: 2,
      explain: 'Alcohol septal ablation in suitable coronary anatomy relieves obstruction by controlled infarction of the proximal septum; it is relegated mainly to patients who wish to avoid surgery or have limiting comorbidities. Expect complete heart block needing permanent pacing as the most common complication. Mitral valve surgery is usually unnecessary.' },
    { clue: 'A patient has persistent symptoms on treatment but no outflow gradient and no evidence of severe progressive LV dysfunction. What does the algorithm say?',
      options: ['Septal myectomy', 'Mavacamten', 'Alcohol septal ablation', 'Reevaluate the cause of symptoms'], answer: 3,
      explain: 'Persistent symptoms without a gradient lead to the question of severe progressive LV dysfunction; if absent, reevaluate the cause. Septal reduction and myosin inhibition target the outflow gradient, which is not there.' },
    { clue: 'A patient with hypertrophic cardiomyopathy and no obstruction has venous congestion and fluid retention. What is appropriate?',
      options: ['A potent arterial vasodilator', 'A diuretic, used with caution to avoid hypovolemia', 'A cardiac glycoside', 'Septal myectomy'], answer: 1,
      explain: 'Patients with or without obstruction may develop heart failure symptoms from fluid retention and need diuretics for venous congestion; caution avoids hypovolemia, particularly with a gradient. Low afterload and glycosides can worsen the physiology.' },
    { clue: 'A 45-year-old with hypertrophic cardiomyopathy has no symptoms. What must still be done?',
      options: ['Nothing until symptoms appear', 'Start mavacamten', 'Evaluate atrial fibrillation and the risk of sudden death', 'Implant an ICD in every patient'], answer: 2,
      explain: 'All patients should be evaluated for atrial fibrillation and risk of sudden death, whether or not they need treatment for symptoms. If risk is low, follow with serial evaluation; if high, consider an ICD.' },
    { clue: 'A patient starts mavacamten. What is the principal risk, and what does it call for?',
      options: ['Complete heart block; permanent pacing', 'A transient reduction in LVEF; frequent echocardiographic monitoring', 'Hypovolemia; fluid loading', 'Atrial fibrillation; cardioversion'], answer: 1,
      explain: 'The principal risk of cardiac myosin inhibitors is a transient reduction in LVEF, which warrants frequent echocardiographic monitoring. Complete heart block is the common complication of septal reduction, not of myosin inhibitors.' },
    { clue: 'A patient with hypertrophic cardiomyopathy now has an ejection fraction below 50%, low cardiac output and progressive heart failure (“burned out” disease). What may be needed?',
      options: ['Alcohol septal ablation', 'Septal myectomy', 'Increase the β-blocker dose alone', 'Timely cardiac transplantation'], answer: 3,
      explain: 'Up to 1 in 20 patients progress to overt systolic dysfunction. They have an increased risk of death from progressive heart failure and sudden death unless they undergo timely cardiac transplantation; septal procedures treat obstruction, not this.' },
    { clue: 'A 38-year-old has DCM with LVEF 0.40, a pathogenic LMNA variant and a father who died suddenly at an early age. What is the best approach?',
      options: ['Wait until LVEF is ≤0.35 before discussing an ICD, as for any heart failure patient', 'Treat as heart failure with reduced ejection fraction and consider an ICD now, since genotype and family history can justify it before LVEF reaches 0.35', 'Ignore the genetic result; it does not affect decisions in DCM', 'Start disopyramide for the outflow gradient'], answer: 1,
      explain: 'Medical therapy follows the phenotype (heart failure with reduced ejection fraction, Chap. 264), but the genotype plays a greater role in ICD decisions in DCM: pathogenic LMNA or FLNC variants or a family history of sudden death at early ages may warrant an ICD before the LVEF has declined to 0.35.' },
    { clue: 'A man with hypertrophic cardiomyopathy survived a cardiac arrest. Life expectancy is estimated at more than a year. What does Table 267-2 advise?',
      options: ['Calculate the ESC risk first; decide only if it is ≥6%', 'Implant an ICD regardless of other risk factors', 'Wait for a second arrest', 'Add disopyramide and re-stratify'], answer: 1,
      explain: 'The footnote advises an ICD for prior arrest or sustained ventricular tachycardia regardless of other risk factors if life expectancy is estimated to be >1 year. The ESC bands are for patients without such a history.' }
  ];

  /* ---------------------------------------------------------------- ICD tool */
  function initIcd() {
    const root = document.querySelector('#w-icd .w-body');
    if (!root) return;
    const major = [
      'History of cardiac arrest or spontaneous sustained ventricular tachycardia',
      'Syncope: nonvagal, often with or after exertion',
      'Family history of sudden cardiac death',
      'Left ventricular apical aneurysm',
      'LV thickness >30 mm',
      'LV systolic dysfunction (ejection fraction <50%)'
    ];
    const modifying = [
      'Late gadolinium enhancement',
      'Spontaneous nonsustained ventricular tachycardia (>3 beats at rate >120)'
    ];
    const mkChecks = (list, name) => list.map((t, i) => {
      const lab = el('label', { class: 'w-check' });
      lab.appendChild(el('input', { type: 'checkbox', id: 'icd-' + name + '-' + i }));
      lab.appendChild(el('span', { text: t }));
      return lab;
    });
    const majBox = el('div', { role: 'group', 'aria-label': 'Major risk factors' }, mkChecks(major, 'maj'));
    const modBox = el('div', { role: 'group', 'aria-label': 'Modifying risk factors' }, mkChecks(modifying, 'mod'));
    const lifeLab = el('label', { class: 'w-check' });
    const life = el('input', { type: 'checkbox', id: 'icd-life', checked: 'checked' });
    lifeLab.appendChild(life);
    lifeLab.appendChild(el('span', { text: 'Life expectancy is estimated to be >1 year' }));

    const rLab = el('label', { for: 'icd-risk', text: 'ESC estimated 5-year risk of cardiac arrest' });
    const rOut = el('output', { for: 'icd-risk', id: 'icd-risk-out', text: '3.0%' });
    const rng = el('input', { id: 'icd-risk', type: 'range', min: '0', max: '15', step: '0.5', value: '3' });
    const rRow = el('div', { class: 'w-row' }, [rLab, rOut, rng]);

    const trad = el('p', { class: 'qz-line' });
    const esc = el('p', { class: 'qz-line' });
    const fill = el('i', { style: 'width:0%' });
    const meter = el('div', { class: 'meter', 'aria-hidden': 'true', style: 'margin:10px 0' }, [fill]);
    const out = el('div', { class: 'w-out', 'aria-live': 'polite' }, [
      el('div', { class: 'lead-label', text: 'Traditional approach (major and modifying factors)' }), trad,
      el('div', { class: 'lead-label', text: 'Complementary approach (ESC risk score)' }), esc, meter
    ]);

    const left = el('div', {}, [
      el('div', { class: 'lead-label', text: 'Major risk factors' }), majBox,
      el('div', { class: 'lead-label', text: 'Modifying risk factors' }), modBox,
      el('div', { class: 'lead-label', text: 'Footnote condition' }), lifeLab
    ]);
    const right = el('div', {}, [
      rRow,
      el('p', { class: 'w-note', text: 'Enter the 5-year risk given by the ESC calculator, which uses LV outflow tract gradient, left atrial diameter, maximal LV thickness, age, syncope, family history and nonsustained ventricular tachycardia. Baseline sudden-death risk is 0.5% per year.' }),
      out
    ]);
    root.textContent = '';
    root.appendChild(el('div', { class: 'w-grid' }, [left, right]));
    root.appendChild(el('p', { class: 'w-note', text: 'A teaching tool built on Table 267-2 and its footnote. The positive predictive value of most risk factors is low, so the book emphasises discussing estimated risk with the patient.' }));

    const boxes = (list) => Array.from(list.querySelectorAll('input[type="checkbox"]'));
    const majIn = boxes(majBox), modIn = boxes(modBox);

    function update() {
      let r = Number(rng.value);
      if (!isFinite(r)) r = 0;
      r = Math.max(0, Math.min(15, r));
      rOut.textContent = r.toFixed(1) + '%';
      const nMaj = majIn.filter((b) => b.checked).length;
      const nMod = modIn.filter((b) => b.checked).length;
      let t;
      if (majIn[0].checked) {
        t = life.checked
          ? 'Prior arrest or sustained ventricular tachycardia: an ICD is advised regardless of other risk factors.'
          : 'Prior arrest or sustained ventricular tachycardia: the ICD advice applies when life expectancy is estimated to be >1 year, which is not ticked here.';
      } else if (nMaj >= 1) {
        t = nMaj + ' major risk factor' + (nMaj > 1 ? 's' : '') + ': traditionally an ICD has been advised for one or more major risk factors.';
      } else if (nMod > 1) {
        t = 'More than one modifying risk factor: an ICD is advised on a selected basis.';
      } else {
        t = 'No major risk factor and not more than one modifying factor ticked: the traditional approach does not advise an ICD on these inputs.';
      }
      trad.textContent = t;
      let e;
      if (r >= 6) e = 'Estimated risk ' + r.toFixed(1) + '%: ≥6%, an ICD is generally advised.';
      else if (r >= 4) e = 'Estimated risk ' + r.toFixed(1) + '%: between 4 and 6%, an ICD can be considered.';
      else e = 'Estimated risk ' + r.toFixed(1) + '%: <4%, an ICD is not advised.';
      esc.textContent = e;
      fill.style.width = Math.max(0, Math.min(100, (r / 15) * 100)) + '%';
    }
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    update();
  }

  Site.ready(() => {
    makeQuiz('w-gene', GENES, { noun: 'Clue', groupLabel: 'Choose the gene', shuffleItems: true, shuffleOptions: true });
    makeQuiz('w-obstruct', OBSTRUCT, { noun: 'Factor', groupLabel: 'Aggravates or relieves outflow tract obstruction', shuffleItems: true, shuffleOptions: false });
    makeQuiz('w-next', NEXT, { noun: 'Case', groupLabel: 'Choose the next step', shuffleItems: false, shuffleOptions: false });
    initIcd();
  });
})();
