/* Widgets for ch288-s3 (BP: drug therapy, targets and control). */
Site.ready(() => {
  'use strict';

  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    kids.forEach((c) => { if (c) n.appendChild(c); });
    return n;
  };

  /* ------------------------------------------------------------------
     Generic "choose the best answer" stepper used by three widgets.
     items: [{ q, opts: [text...], a: index, why: 'reasoning', done: 'pathway line' }]
     ------------------------------------------------------------------ */
  function stepper(rootSel, items, cfg) {
    const root = document.querySelector(rootSel + ' .w-body');
    if (!root || !items.length) return;
    cfg = cfg || {};
    let idx = 0;
    let score = 0;
    let answered = false;
    const path = [];

    const draw = () => {
      root.textContent = '';
      if (idx >= items.length) {
        const pct = Math.round((score / items.length) * 100);
        const bar = el('div', { class: 'meter', role: 'img', 'aria-label': 'Score ' + pct + ' percent' });
        const fill = el('i');
        fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
        bar.appendChild(fill);
        root.appendChild(el('p', { class: 'w-big', text: score + ' / ' + items.length }));
        root.appendChild(bar);
        root.appendChild(el('p', { class: 'w-note', text: cfg.finish || 'Finished.' }));
        if (path.length) {
          const ol = el('ol', { class: 'w-path' });
          path.forEach((t) => ol.appendChild(el('li', { text: t })));
          root.appendChild(el('p', { class: 'lead-label', text: cfg.pathTitle || 'The pathway you built' }));
          root.appendChild(ol);
        }
        const again = el('button', { type: 'button', class: 'btn primary', text: 'Start again' });
        again.addEventListener('click', () => { idx = 0; score = 0; path.length = 0; answered = false; draw(); });
        root.appendChild(again);
        return;
      }
      const it = items[idx];
      answered = false;
      root.appendChild(el('p', { class: 'lead-label', text: (cfg.label || 'Question') + ' ' + (idx + 1) + ' of ' + items.length }));
      root.appendChild(el('p', { class: 'w-q', html: it.q }));
      const grp = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose one' });
      const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
      const next = el('button', { type: 'button', class: 'btn primary', text: idx + 1 >= items.length ? 'See result' : 'Next', hidden: '' });
      it.opts.forEach((o, k) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false', text: o });
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = k === it.a;
          if (ok) { score += 1; if (it.done) path.push(it.done); }
          Array.prototype.forEach.call(grp.children, (x, m) => {
            x.setAttribute('aria-pressed', m === k ? 'true' : 'false');
            if (m === it.a) x.textContent = '✓ ' + it.opts[m];
            else if (m === k) x.textContent = '✕ ' + it.opts[m];
            x.disabled = true;
          });
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.why;
          next.hidden = false;
          next.focus();
        });
        grp.appendChild(b);
      });
      next.addEventListener('click', () => { idx += 1; draw(); });
      root.appendChild(grp);
      root.appendChild(fb);
      root.appendChild(next);
    };
    draw();
  }

  /* ------------------------------------------------------------------
     1. Build the initial regimen (Fig. 288-4 and the text around it)
     ------------------------------------------------------------------ */
  (function regimen() {
    const root = document.querySelector('#w-regimen .w-body');
    if (!root) return;
    const state = { sev: 's1low', stage: 'start', black: false, bb: false, preg: false };

    const choiceGroup = (label, key, opts) => {
      const wrap = el('div', {});
      wrap.appendChild(el('p', { class: 'lead-label', text: label }));
      const g = el('div', { class: 'w-choices', role: 'group', 'aria-label': label });
      opts.forEach(([v, t]) => {
        const b = el('button', { type: 'button', text: t, 'aria-pressed': state[key] === v ? 'true' : 'false' });
        b.addEventListener('click', () => {
          state[key] = v;
          Array.prototype.forEach.call(g.children, (x, m) => x.setAttribute('aria-pressed', opts[m][0] === v ? 'true' : 'false'));
          render();
        });
        g.appendChild(b);
      });
      wrap.appendChild(g);
      return wrap;
    };
    const checkbox = (label, key) => {
      const input = el('input', { type: 'checkbox' });
      input.addEventListener('change', () => { state[key] = input.checked; render(); });
      const l = el('label', { class: 'w-check' }, input, el('span', { text: label }));
      return l;
    };

    const out = el('div', { class: 'w-out', 'aria-live': 'polite' });
    root.appendChild(choiceGroup('Hypertension category', 'sev', [
      ['s1low', 'Stage 1, no CVD and 10-year ASCVD risk <10%'],
      ['s1high', 'Stage 1 at high risk for ASCVD'],
      ['s2', 'Stage 2 hypertension']
    ]));
    root.appendChild(choiceGroup('Where is the patient now?', 'stage', [
      ['start', 'Starting treatment'],
      ['again', 'Still >130/80 mmHg after 6 months of nonpharmacologic therapy'],
      ['two', 'Still >130/80 mmHg on two drugs'],
      ['three', 'Still >130/80 mmHg on three drugs']
    ]));
    root.appendChild(checkbox('Non-Hispanic black adult', 'black'));
    root.appendChild(checkbox('Clinical indication for a beta blocker (for example IHD or HF)', 'bb'));
    root.appendChild(checkbox('Pregnant or planning pregnancy', 'preg'));
    root.appendChild(out);

    function render() {
      const lines = [];
      let title = '';
      const s = state;
      if (s.stage === 'start') {
        if (s.sev === 's1low') {
          title = 'Nonpharmacologic therapy alone first';
          lines.push('Use one or more nonpharmacologic therapies: heart healthy diet (especially DASH), weight loss, dietary sodium reduction, potassium supplementation, physical activity, abstinence/reduced alcohol consumption.');
          lines.push('If BP cannot be controlled to an SBP/DBP <130/80 mmHg after 6 months, it may be reasonable to add an antihypertensive medication, especially in younger adults with a high lifetime risk of ASCVD.');
          if (s.black) lines.push('Most patients with hypertension require more than one drug, and this is especially the case for all non-Hispanic black adults, so expect to need a combination when a drug is added.');
        } else if (s.sev === 's1high' && !s.black) {
          title = 'Drug therapy plus nonpharmacologic therapy: monotherapy is possible';
          lines.push('Initial monotherapy is an option in selected nonblack adults with stage 1 hypertension whose average SBP/DBP is close to 130/80 mmHg: a diuretic, CCB, ACEI, or ARB.');
          lines.push('Only a minority can be managed successfully with a single agent combined with nonpharmacologic therapy; most need more than one.');
        } else {
          title = 'Drug therapy plus nonpharmacologic therapy: initial combination';
          lines.push(s.sev === 's2'
            ? 'Most patients need more than one agent, especially adults with stage 2 hypertension with an SBP ≥140 mmHg.'
            : 'All non-Hispanic black adults with hypertension usually need more than one agent.');
          lines.push('Combine a diuretic or CCB with an ACEI or ARB; single-pill combinations are preferred if feasible (better adherence). Starting with lower doses of a two-drug combination gives superior BP control and fewer side effects than a single drug at a high dose.');
        }
      } else if (s.stage === 'again' && s.sev !== 's1low') {
        title = 'Drug therapy should already have started';
        lines.push('Six months of nonpharmacologic therapy alone applies only to stage 1 hypertension without high CVD risk. Antihypertensive drug therapy should be used in addition to nonpharmacologic therapy from the start in stage 1 hypertension at high risk for ASCVD and in all individuals with stage 2 hypertension.');
        lines.push(s.black || s.sev === 's2'
          ? 'Start with a combination: a diuretic or CCB with an ACEI or ARB, in a single pill if feasible.'
          : 'Monotherapy (diuretic, CCB, ACEI, or ARB) can work in a minority with BP close to 130/80 mmHg; otherwise use a two-drug combination.');
      } else if (s.stage === 'again') {
        title = 'Add drug therapy to nonpharmacologic therapy';
        lines.push('It may be reasonable to add an antihypertensive medication, especially in younger adults with a high lifetime risk of ASCVD.');
        lines.push(s.black || s.sev === 's2'
          ? 'Start with a combination: a diuretic or CCB with an ACEI or ARB, in a single pill if feasible.'
          : 'Monotherapy (diuretic, CCB, ACEI, or ARB) can work in a minority with BP close to 130/80 mmHg; otherwise use a two-drug combination.');
      } else if (s.stage === 'two') {
        title = 'Triple-drug therapy';
        lines.push('If SBP/DBP remains >130/80 mmHg, use a diuretic, a CCB, and an ACEI or ARB. The average number of drugs needed to reach <130/80 mmHg in RCTs has been three.');
      } else {
        title = 'Resistant hypertension pathway';
        lines.push('SBP/DBP still >130/80 mmHg on three drugs, preferably including a diuretic, is apparent resistant hypertension: first confirm and exclude (Fig. 288-5), then consider adding an MRA and vasodilators if needed; if still uncontrolled, add other agents or refer to a specialist.');
      }
      if (s.bb) lines.push('Beta blockers are first-step drugs when clinically indicated, for example in IHD and HF (Table 288-4); they are contraindicated in high-grade heart block.');
      if (s.preg) lines.push('Neither an ACEI nor an ARB should be used in pregnancy or planned pregnancy because of the risk of teratogenic side effects in the fetus; methyldopa has a good safety record in pregnancy (Table 288-4).');
      lines.push('Use longer-acting, once-daily agents: chlorthalidone or indapamide rather than hydrochlorothiazide, and lisinopril among the ACEIs.');
      out.textContent = '';
      out.appendChild(el('p', { class: 'lead-label', text: 'Suggested plan' }));
      out.appendChild(el('div', { style: 'font-weight:650;margin-bottom:6px', text: title }));
      const ul = el('ul', {});
      lines.forEach((t) => ul.appendChild(el('li', { text: t })));
      out.appendChild(ul);
    }
    render();
  })();

  /* ------------------------------------------------------------------
     2. Which class fits the patient? (Table 288-4 and the drug text)
     ------------------------------------------------------------------ */
  stepper('#w-classes', [
    {
      q: 'A patient on lisinopril has a troublesome dry cough. What is the usual remedy?',
      opts: ['Add a second ACEI', 'Switch to a corresponding dosage of an ARB', 'Switch to a nondihydropyridine CCB', 'Stop all treatment'],
      a: 1,
      why: 'Cough is the most common problematic ACEI side effect and usually resolves quickly on switching to a corresponding dosage of an ARB, whose side effects are rare.'
    },
    {
      q: 'A patient on an ACEI still has high BP. Someone suggests adding an ARB for extra effect. What is the book’s advice?',
      opts: ['Good idea: the two are additive', 'Avoid it: it increases the risk of hyperkalemia with little if any added benefit', 'Only avoid it in men', 'Only avoid it with a thiazide'],
      a: 1,
      why: 'ACEIs and ARBs should not be used in combination; this unnecessarily increases the risk of hyperkalemia, especially in vulnerable patients, and gives little if any additional benefit.'
    },
    {
      q: 'Which pair of CCBs should not be combined with β-blockers and should not be used in high-grade AV or SA block?',
      opts: ['Amlodipine and felodipine', 'Diltiazem ER and verapamil ER', 'Amlodipine and nifedipine LA', 'Felodipine and nifedipine LA'],
      a: 1,
      why: 'Nondihydropyridine CCBs (diltiazem ER, verapamil ER) are not to be combined with β-blockers and not to be used in HFrEF or in high-grade AV or SA block. Dihydropyridines are the CCBs typically used for hypertension, although Table 288-4 also lists them as not recommended in HFrEF.'
    },
    {
      q: 'Peripheral edema develops in a patient taking amlodipine (about 10% of patients). It is mild. What does the book say you can do?',
      opts: ['It must always stop the drug immediately', 'Reduce the dose, or switch to an agent from another class', 'Add a second dihydropyridine', 'Add an α₂-agonist'],
      a: 1,
      why: 'Edema with dihydropyridine CCBs is often mild and can be minimized by dose reduction or eliminated by switching to an agent from another class.'
    },
    {
      q: 'A patient on a thiazide-like diuretic has hypokalemia. Which agents can be combined to counter it?',
      opts: ['Furosemide or torsemide', 'Amiloride or triamterene', 'Hydralazine or minoxidil', 'Doxazosin'],
      a: 1,
      why: 'Potassium-sparing agents such as amiloride or triamterene can be combined with diuretics to counter the hypokalemic effect; they have minimal effect on BP themselves, and hyperkalemia is their main risk, especially in CKD.'
    },
    {
      q: 'A man with resistant hypertension is on an MRA and develops tender breasts and gynecomastia. Which options does the book give?',
      opts: ['Switch to eplerenone or the nonsteroidal finerenone', 'Add clonidine', 'Switch to atenolol', 'Switch to enalapril'],
      a: 0,
      why: 'Many spironolactone side effects can be avoided with the newer but more expensive MRA agents eplerenone and, especially, finerenone.'
    },
    {
      q: 'Minoxidil is being used as a fourth- or fifth-step drug. What is it usually combined with to minimise side effects?',
      opts: ['A loop diuretic and a β-blocker', 'An ACEI and an ARB', 'Verapamil and a β-blocker', 'Clonidine and methyldopa'],
      a: 0,
      why: 'Table 288-4: direct vasodilators are usually combined with a diuretic (loop agents for minoxidil) and a β-blocker to minimize side effects; reflex tachycardia and fluid retention are among the adverse effects the table lists for direct vasodilators.'
    },
    {
      q: 'Which class is “best in class” for first-step prevention of CVD in meta-analyses?',
      opts: ['β-blockers', 'Diuretics', 'α₁-blockers', 'Central α₂-agonists'],
      a: 1,
      why: 'Meta-analyses have generally identified diuretics as “best in class”. β-blockers have been inferior in head-to-head RCTs, especially for stroke, and CCBs are inferior for prevention of HF.'
    }
  ], { label: 'Question', finish: 'Table 288-4 gives the doses, mechanisms, adverse effects and cautions behind each answer.', pathTitle: '' });

  /* ------------------------------------------------------------------
     3. Resistant hypertension: what is the next step? (Fig. 288-5)
     ------------------------------------------------------------------ */
  stepper('#w-resistant', [
    {
      q: 'A patient’s office BP is 148/92 mmHg on three drugs including a diuretic. What do you do first?',
      opts: ['Add spironolactone at once', 'Exclude pseudo-resistance from inaccurate BP measurement', 'Refer for renal denervation', 'Add clonidine'],
      a: 1,
      why: 'Pseudo-resistance due to inaccurate BP measurement should be excluded first.',
      done: 'Exclude pseudo-resistance from the measurement'
    },
    {
      q: 'Measurement technique is correct and the readings still show 148/92 mmHg. What is next?',
      opts: ['Obtain accurately measured out-of-office BP readings to exclude white coat hypertension', 'Stop the diuretic', 'Add a fifth drug', 'Switch to a β-blocker'],
      a: 0,
      why: 'Accurately measured out-of-office readings are needed to exclude white coat hypertension.',
      done: 'Out-of-office BP excludes white coat hypertension'
    },
    {
      q: 'Out-of-office readings are also high. What should be excluded before intensifying drug therapy?',
      opts: ['Lifestyle, OSA, medications that raise BP, and other secondary causes', 'Only renal artery stenosis', 'Only primary aldosteronism', 'Nothing more: proceed to drugs'],
      a: 0,
      why: 'Lifestyle, OSA, use of medications that raise BP, and other secondary causes of hypertension should be excluded (Fig. 288-5 lists poor diet, overweight, sodium excess, potassium insufficiency, inactivity, alcohol, renal parenchymal disease, primary aldosteronism, renovascular disease and hypertensive disorders of pregnancy).',
      done: 'Exclude lifestyle, OSA, BP-raising medications and secondary causes'
    },
    {
      q: 'The patient is on hydrochlorothiazide, with the drugs prescribed as separate pills. What do you change while confirming adherence?',
      opts: ['Nothing', 'Replace hydrochlorothiazide with chlorthalidone or indapamide, and convert to a single-pill combination', 'Add a loop diuretic to the thiazide', 'Move to twice-daily dosing'],
      a: 1,
      why: 'Management starts with confirming adherence and ensuring long-acting, once-daily agents; shorter-acting hydrochlorothiazide should be replaced by chlorthalidone or indapamide, and a single pill combination is highly desirable.',
      done: 'Confirm adherence; long-acting diuretic at full dosage; single-pill combination'
    },
    {
      q: 'BP remains >130/80 mmHg after these steps. Which fourth drug does the book add?',
      opts: ['A β-blocker', 'An MRA such as spironolactone', 'A second ACEI', 'A nondihydropyridine CCB'],
      a: 1,
      why: 'An MRA such as spironolactone should be added (Table 288-4: especially useful in resistant hypertension and low-renin states). Most patients tolerate it, but hyperkalemia, dizziness, leg cramps and gynecomastia can be troublesome in a minority.',
      done: 'Add an MRA as the fourth medication'
    },
    {
      q: 'Still uncontrolled on four drugs. What is the next drug step in Fig. 288-5?',
      opts: ['A vasodilator: hydralazine or the more potent minoxidil', 'Stop the MRA', 'Add a second MRA', 'Add an ARB to the ACEI'],
      a: 0,
      why: 'Fig. 288-5 adds a vasodilator (hydralazine or the more potent minoxidil). Table 288-4 notes these are usually reserved for fourth- or fifth-step treatment and combined with a diuretic (loop agents for minoxidil) and a β-blocker.',
      done: 'Add a vasodilator (hydralazine or minoxidil)'
    },
    {
      q: 'When is referral to an appropriate specialist considered?',
      opts: ['Always at the first visit', 'If an anatomical secondary cause is detected, or BP is still uncontrolled after 6 months of treatment', 'Only after hospital admission', 'Only for patients over 65'],
      a: 1,
      why: 'Fig. 288-5 lists referral if an anatomical secondary cause is detected or BP is still uncontrolled after 6 months of treatment. Renal denervation should be restricted to true resistant hypertension with an office SBP ≥160 mmHg.',
      done: 'Refer if an anatomical cause is found or BP is uncontrolled after 6 months'
    }
  ], { label: 'Step', finish: 'Resistant hypertension is a diagnosis of exclusion: confirm, exclude, then treat.', pathTitle: 'The pathway you followed (Fig. 288-5)' });

  /* ------------------------------------------------------------------
     4. Urgency or emergency?
     ------------------------------------------------------------------ */
  stepper('#w-urgency', [
    {
      q: 'BP 190/110 mmHg at a routine visit. He has run out of his tablets and has no symptoms.',
      opts: ['Hypertensive urgency', 'Hypertensive emergency'],
      a: 0,
      why: 'Asymptomatic: a hypertensive urgency. Treat with institution, reinstitution, or intensification of oral antihypertensive agents in an outpatient setting.'
    },
    {
      q: 'BP 210/120 mmHg with severe headache, vision defects, vomiting and a seizure.',
      opts: ['Hypertensive urgency', 'Hypertensive emergency'],
      a: 1,
      why: 'These are features of hypertensive encephalopathy: active ongoing end-organ damage, so a hypertensive emergency needing intravenous agents in an emergency room or inpatient setting.'
    },
    {
      q: 'BP 185/105 mmHg with acute left ventricular failure.',
      opts: ['Hypertensive urgency', 'Hypertensive emergency'],
      a: 1,
      why: 'Acute left ventricular failure is active hypertensive end-organ damage: an emergency.'
    },
    {
      q: 'BP 182/102 mmHg, no symptoms, on no treatment.',
      opts: ['Hypertensive urgency', 'Hypertensive emergency'],
      a: 0,
      why: 'No evidence of end-organ damage and asymptomatic: an urgency, treated with oral agents as an outpatient. Urgency is far more common than emergency.'
    },
    {
      q: 'BP 195/110 mmHg with acute kidney failure.',
      opts: ['Hypertensive urgency', 'Hypertensive emergency'],
      a: 1,
      why: 'Acute kidney failure is one of the listed forms of active end-organ damage: an emergency.'
    },
    {
      q: 'An emergency with BP ≥180/100 mmHg and acute aortic dissection. How quickly is care needed, and may you aim for immediate normalization of BP?',
      opts: ['Particularly rapid care; a reduction rather than immediate normalization is sufficient', 'Routine outpatient follow-up', 'Oral therapy and review in a week', 'Immediate normalization is the target'],
      a: 0,
      why: 'Aortic dissection, eclampsia or severe preeclampsia, and a pheochromocytoma in crisis signal the need for particularly rapid care. Whichever drug is employed, a reduction rather than immediate normalization of BP is sufficient.'
    },
    {
      q: 'You plan an intravenous agent. Which is contraindicated in severe aortic stenosis?',
      opts: ['Sodium nitroprusside', 'Nicardipine', 'Labetalol', 'None of them'],
      a: 1,
      why: 'Nicardipine is contraindicated in patients with severe aortic stenosis. Labetalol is contraindicated in obstructive airways disease, COPD, bradycardia, or second- or third-degree heart block; nitroprusside needs careful monitoring to avoid overshooting into hypotension.'
    }
  ], { label: 'Patient', finish: 'The line is active ongoing end-organ damage, not the height of the BP alone.', pathTitle: '' });
});
