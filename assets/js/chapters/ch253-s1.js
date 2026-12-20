/* Chapter 253: Approach to Supraventricular Arrhythmias. Page widgets. */
Site.ready(() => {
  'use strict';

  function el(tag, attrs) {
    const n = document.createElement(tag);
    const a = attrs || {};
    Object.keys(a).forEach((k) => {
      if (k === 'class') n.className = a[k];
      else if (k === 'text') n.textContent = a[k];
      else n.setAttribute(k, a[k]);
    });
    for (let i = 2; i < arguments.length; i++) {
      const c = arguments[i];
      if (c == null) continue;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return n;
  }

  function mount(id) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return null;
    root.textContent = '';
    return root;
  }

  /* One-question-at-a-time multiple choice used by two widgets. */
  function mcq(id, items, intro) {
    const root = mount(id);
    if (!root || !items.length) return;
    let i = 0;
    let score = 0;
    const stage = el('div');
    root.appendChild(stage);

    function render() {
      stage.textContent = '';
      if (intro) stage.appendChild(el('p', { class: 'w-note', text: intro }));
      if (i >= items.length) {
        stage.appendChild(el('p', { class: 'w-big', text: score + ' / ' + items.length }));
        stage.appendChild(el('p', { text: score === items.length ? 'All correct.' : 'Review the explanations, then try again.' }));
        const again = el('button', { type: 'button', class: 'btn primary', text: 'Start again' });
        again.addEventListener('click', () => { i = 0; score = 0; render(); });
        stage.appendChild(again);
        return;
      }
      const it = items[i];
      let done = false;
      stage.appendChild(el('p', { class: 'w-note', text: 'Question ' + (i + 1) + ' of ' + items.length + ' · score ' + score }));
      stage.appendChild(el('p', { text: it.q }));
      const ch = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose one answer' });
      const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite' });
      fb.hidden = true;
      const next = el('button', { type: 'button', class: 'btn primary', text: i + 1 < items.length ? 'Next question' : 'See score' });
      next.hidden = true;
      const btns = it.options.map((o, k) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false', text: o });
        b.addEventListener('click', () => {
          if (done) return;
          done = true;
          const ok = k === it.answer;
          if (ok) score++;
          b.setAttribute('aria-pressed', 'true');
          btns.forEach((x) => { x.disabled = true; });
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The best answer is: ' + it.options[it.answer] + '. ') + it.why;
          fb.hidden = false;
          next.hidden = false;
          next.focus();
        });
        ch.appendChild(b);
        return b;
      });
      next.addEventListener('click', () => { i++; render(); });
      stage.appendChild(ch);
      stage.appendChild(fb);
      stage.appendChild(next);
    }
    render();
  }

  /* 1. Name the rhythm from its defining feature (Table 253-1) */
  mcq('w-mech', [
    { q: 'Regular rhythm with a rate <100 beats/min but usually faster than sinus rhythm, and a P wave distinct from sinus that may or may not sustain.',
      options: ['Accelerated junctional rhythm', 'Sinus arrhythmia', 'Ectopic atrial rhythm', 'Inappropriate sinus tachycardia'], answer: 2,
      why: 'This is the defining feature of ectopic atrial rhythm in Table 253-1. Accelerated junctional rhythm has P waves at the end of the QRS or not visible.' },
    { q: 'Paroxysmal regular tachycardia with P waves visible at the end of the QRS complex or not visible at all, in a healthy young woman.',
      options: ['Focal atrial tachycardia', 'AV nodal reentry tachycardia', 'Multifocal atrial tachycardia', 'Atrial flutter'], answer: 1,
      why: 'AVNRT is the most common paroxysmal sustained tachycardia in healthy young adults and is more common in women.' },
    { q: 'Chaotic rapid atrial electrical activity with a variable ventricular rate in an older adult.',
      options: ['Atrial flutter', 'Multifocal atrial tachycardia', 'Premature atrial contractions', 'Atrial fibrillation'], answer: 3,
      why: 'Atrial fibrillation is the most common sustained cardiac arrhythmia in older adults. Flutter is organized (sawtooth) atrial activity.' },
    { q: 'Multiple discrete P waves in a patient with pulmonary disease during an acute exacerbation of pulmonary insufficiency.',
      options: ['Multifocal atrial tachycardia', 'Atrial fibrillation', 'Sinus arrhythmia', 'Ectopic atrial rhythm'], answer: 0,
      why: 'Multiple discrete P waves, often in pulmonary disease during acute exacerbations, define multifocal atrial tachycardia.' },
    { q: 'Tachycardia from the normal sinus node area with no identifiable precipitating factor, from dysfunctional autonomic regulation.',
      options: ['Physiologic sinus tachycardia', 'Focal atrial tachycardia', 'Inappropriate sinus tachycardia', 'Accelerated junctional rhythm'], answer: 2,
      why: 'Physiologic sinus tachycardia is precipitated by exertion, stress, stimulants or concurrent illness; the inappropriate form has no identifiable precipitant.' },
    { q: 'Irregular wide-complex or intermittently wide-complex tachycardia, some with dangerously rapid rates faster than 250/min.',
      options: ['Antidromic AV reciprocating tachycardia', 'Atrial tachycardia or flutter with preexcitation', 'Orthodromic AV reciprocating tachycardia', 'Atrial fibrillation with preexcitation'], answer: 3,
      why: 'This is atrial fibrillation with preexcitation. Antidromic AVRT is regular and paroxysmal.' },
    { q: 'Organized atrial activity from macroreentry, with sawtooth flutter waves at rates typically faster than 200 beats/min.',
      options: ['Atrial flutter and macroreentrant atrial tachycardia', 'Focal atrial tachycardia', 'Atrial fibrillation', 'Multifocal atrial tachycardia'], answer: 0,
      why: 'Sawtooth flutter waves reflect macroreentry with organized atrial activity. Focal AT has a defined P wave; atrial fibrillation is chaotic.' },
    { q: 'Irregular rhythm with a sinus P wave, with P-P intervals varying with respiration.',
      options: ['Premature atrial contractions', 'Atrial fibrillation', 'Multifocal atrial tachycardia', 'Sinus arrhythmia'], answer: 3,
      why: 'Sinus arrhythmia keeps a sinus P wave with respiratory variation. PACs show an early atrial complex distinct from the sinus P wave.' },
    { q: 'Paroxysmal sustained tachycardia similar to AV nodal reentry; in sinus rhythm there may be preexcitation (Wolff-Parkinson-White syndrome) or none (concealed accessory pathway).',
      options: ['Orthodromic AV reciprocating tachycardia', 'Antidromic AV reciprocating tachycardia', 'AV nodal reentry tachycardia', 'Focal atrial tachycardia'], answer: 0,
      why: 'This is orthodromic AVRT, a tachycardia associated with an accessory atrioventricular pathway. Antidromic AVRT is a wide-QRS preexcited tachycardia.' },
    { q: 'Sinus rhythm with an early atrial complex distinct from the sinus P wave, sometimes in a pattern of trigeminy or bigeminy.',
      options: ['Sinus arrhythmia', 'Premature atrial contractions', 'Ectopic atrial rhythm', 'Accelerated junctional rhythm'], answer: 1,
      why: 'Early atrial complexes with a P wave distinct from sinus define PACs; a pattern of ectopy such as trigeminy or bigeminy is sometimes seen.' }
  ], 'Choose the rhythm that matches the defining feature in Table 253-1.');

  /* 2. Figure 253-1 decision tree */
  (function tree() {
    const root = mount('w-tree');
    if (!root) return;
    const F = {
      AVNRT: 'AV nodal reentry tachycardia (AVNRT): paroxysmal regular tachycardia with P waves visible at the end of the QRS complex or not visible at all; the most common paroxysmal sustained tachycardia in healthy young adults; more common in women.',
      ORT: 'Orthodromic AV reciprocating tachycardia (ORT): paroxysmal sustained tachycardia similar to AV nodal reentry; during sinus rhythm, evidence of ventricular preexcitation may be present (Wolff-Parkinson-White syndrome) or absent (concealed accessory pathway).',
      AT: 'Focal atrial tachycardia (AT): regular atrial tachycardia with defined P wave; may be sustained, nonsustained, paroxysmal, or incessant.',
      FLUTTER: 'Atrial flutter: macroreentry reflected as organized atrial activity on an ECG, commonly seen as sawtooth flutter waves at rates typically faster than 200 beats/min.',
      AF: 'Atrial fibrillation: chaotic rapid atrial electrical activity with variable ventricular rate; the most common sustained cardiac arrhythmia in older adults.',
      MAT: 'Multifocal atrial tachycardia: multiple discrete P waves often seen in patients with pulmonary disease during acute exacerbations of pulmonary insufficiency.'
    };
    const nodes = {
      root: { q: 'On the 12-lead ECG with a long rhythm strip, what are the atrial and ventricular rates like?',
        opts: [{ t: 'Regular atrial rate', to: 'reg' }, { t: 'Irregular atrial and ventricular rates', to: 'irr' }] },
      reg: { q: 'How do atrial and ventricular beats relate?',
        opts: [{ t: '1:1 AV response', to: 'l11' }, { t: "AV block: more A's than V's", to: 'lav' }, { t: "VA block: more V's than A's", to: 'lva' }] }
    };
    const leaves = {
      l11: { title: '1:1 AV response', items: [F.AVNRT, F.ORT, F.AT, 'Rarely atrial flutter.'] },
      lav: { title: "AV block: more A's than V's", items: [F.FLUTTER, F.AT, 'Rarely AVNRT with 2:1 block below the His bundle.'] },
      lva: { title: "VA block: more V's than A's", items: ['Junctional tachycardia.'] },
      irr: { title: 'Irregular atrial and ventricular rates', items: [F.AF, F.MAT] }
    };
    let path = ['root'];
    const stage = el('div');
    root.appendChild(stage);

    function render() {
      stage.textContent = '';
      const cur = path[path.length - 1];
      stage.appendChild(el('p', { class: 'w-note', text: 'Step ' + path.length + ' of Figure 253-1 (narrow-complex tachycardia).' }));
      if (leaves[cur]) {
        const lf = leaves[cur];
        const box = el('div', { class: 'w-out', 'aria-live': 'polite' });
        box.appendChild(el('p', { text: 'Branch: ' + lf.title + '. Possibilities in the figure:' }));
        const ul = el('ul');
        lf.items.forEach((t) => ul.appendChild(el('li', { text: t })));
        box.appendChild(ul);
        box.appendChild(el('p', { class: 'w-note', text: 'These are possibilities, not a diagnosis. Next, AV nodal blockade (Figure 253-2) sorts them further.' }));
        stage.appendChild(box);
      } else {
        const n = nodes[cur];
        stage.appendChild(el('p', { text: n.q }));
        const ch = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose a branch' });
        n.opts.forEach((o) => {
          const b = el('button', { type: 'button', 'aria-pressed': 'false', text: o.t });
          b.addEventListener('click', () => { path.push(o.to); render(); });
          ch.appendChild(b);
        });
        stage.appendChild(ch);
      }
      const row = el('div', { class: 'w-choices' });
      if (path.length > 1) {
        const back = el('button', { type: 'button', class: 'btn', text: 'Back' });
        back.addEventListener('click', () => { path.pop(); render(); });
        row.appendChild(back);
        const restart = el('button', { type: 'button', class: 'btn', text: 'Start over' });
        restart.addEventListener('click', () => { path = ['root']; render(); });
        row.appendChild(restart);
        stage.appendChild(row);
      }
    }
    render();
  })();

  /* 3. Figure 253-2: response to AV nodal blockade */
  (function block() {
    const R = ['No effect', 'SVT slows', 'SVT terminated', 'Atrial rate continues with AV block'];
    const cases = [
      { d: 'AV nodal reentry tachycardia (AVNRT)', r: 2 },
      { d: 'Fascicular VT', r: 0 },
      { d: 'Atrial flutter', r: 3 },
      { d: 'Sinus tachycardia', r: 1 },
      { d: 'AV reciprocating tachycardia (AVRT)', r: 2 },
      { d: 'Adenosine-sensitive focal atrial tachycardia', r: 2 },
      { d: 'Junctional tachycardia', r: 1 },
      { d: 'Atrial tachycardia', r: 3 },
      { d: 'Inadequate dose or effect of the blocking maneuver', r: 0 }
    ];
    const items = cases.map((c) => ({
      q: 'The rhythm is: ' + c.d + '. You apply AV nodal blockade (adenosine or a vagal reflex maneuver). What happens?',
      options: R, answer: c.r,
      why: 'In Figure 253-2, ' + c.d + ' sits under "' + R[c.r] + '".' + (c.r === 2 ? ' Termination with adenosine does not exclude atrial tachycardia, because some are adenosine sensitive.' : '')
    }));
    mcq('w-block', items, 'Predict the outcome, then check it against Figure 253-2.');
  })();

  /* 4. Choose the next step */
  mcq('w-next', [
    { q: 'A patient with an ongoing regular tachycardia is febrile and acutely ill. What is the first step in diagnosis?',
      options: ['Immediate adenosine 12 mg', 'Consider sinus tachycardia, the most common SVT', 'Invasive electrophysiology study', 'Catheter ablation'], answer: 1,
      why: 'The first step in diagnosis of SVT is to consider sinus tachycardia, which may reflect physiologic stress or acute illness. If it is sinus tachycardia, the primary approach is to treat the underlying inciting cause.' },
    { q: 'Sinus tachycardia is diagnosed. What is the primary approach?',
      options: ['Terminate it with adenosine', 'Treat the underlying inciting cause', 'Cardioversion', 'Refer for catheter ablation'], answer: 1,
      why: 'If sinus tachycardia is diagnosed, treatment of the underlying inciting cause is the primary approach.' },
    { q: 'An ongoing tachycardia is not sinus tachycardia, and the patient is hypotensive with impaired consciousness. What does the assessment call for?',
      options: ['Ambulatory ECG recording', 'Exercise testing', 'Immediate therapy to terminate the arrhythmia or slow the rate, guided by its type', 'Reassurance and outpatient follow-up'], answer: 2,
      why: 'Arrhythmias that cause hypotension, impaired consciousness, angina, or heart failure warrant immediate therapy, guided by the type of arrhythmia.' },
    { q: 'A stable patient in urgent care has SVT. Which first treatment achieves AV block?',
      options: ['Vagal maneuvers or carotid sinus massage', 'Exercise testing', 'Invasive electrophysiology study', 'Catheter ablation'], answer: 0,
      why: 'In the urgent care or inpatient setting, SVT treatment often involves vagal maneuvers or carotid sinus massage to achieve AV block (Table 253-2). Carotid sinus massage should be used cautiously, if at all, when carotid atherosclerosis is a concern.' },
    { q: 'Vagal maneuvers failed to terminate the SVT. What next?',
      options: ['Observe only', 'Adenosine 6 or 12 mg to cause transient AV block', 'Ambulatory ECG for a week', 'Exercise testing'], answer: 1,
      why: 'Adenosine 6 or 12 mg causes transient AV block and is usually successful in terminating an AV nodal-dependent SVT or diagnosing a non-AV nodal-dependent SVT such as atrial tachycardia or atrial flutter.' },
    { q: 'Palpitations come and go and the resting ECG in clinic is normal. What is warranted?',
      options: ['Ambulatory ECG recording', 'Emergency cardioversion', 'Adenosine in clinic', 'No evaluation is needed'], answer: 0,
      why: 'For transient arrhythmias, ambulatory ECG recording is warranted. Patients may already hold a watch or smartphone ECG tracing (Figure 253-3).' },
    { q: 'A routine ECG shows asymptomatic supraventricular ectopy. Which is the usual course?',
      options: ['Most do not require treatment or further evaluation', 'Immediate admission', 'Catheter ablation', 'Lifelong adenosine'], answer: 0,
      why: 'Most asymptomatic supraventricular arrhythmias do not require treatment or further evaluation, though history and examination should assess possible underlying heart disease.' }
  ], 'Pick the next step in each scenario.');
});
