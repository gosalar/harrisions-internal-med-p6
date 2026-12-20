/* Widgets for ch270-s1: three classifiers and a diagnostic walkthrough. */
Site.ready(() => {
  'use strict';

  /* ------------------------------------------------------------ helpers */
  function el(tag, attrs, text) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
    if (text != null) e.textContent = text;
    return e;
  }

  /* Generic one-item-at-a-time classifier. */
  function sorter(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    function draw() {
      root.textContent = '';
      if (idx >= cfg.items.length) {
        const pct = cfg.items.length ? Math.round((score / cfg.items.length) * 100) : 0;
        root.appendChild(el('p', { 'class': 'w-note' }, cfg.doneNote));
        const out = el('div', { 'class': 'w-out', 'aria-live': 'polite' });
        out.appendChild(el('span', { 'class': 'w-big' }, score + ' / ' + cfg.items.length));
        out.appendChild(el('div', { style: 'font-weight:650;margin-top:2px' }, 'correct on the first try (' + pct + '%)'));
        root.appendChild(out);
        const again = el('button', { type: 'button', 'class': 'btn primary' }, 'Start again');
        again.addEventListener('click', () => { idx = 0; score = 0; draw(); });
        root.appendChild(again);
        return;
      }
      const item = cfg.items[idx];
      answered = false;
      root.appendChild(el('p', { 'class': 'w-note' }, cfg.prompt + ' · item ' + (idx + 1) + ' of ' + cfg.items.length));
      const meter = el('div', { 'class': 'meter', 'aria-hidden': 'true', style: 'margin:6px 0 12px' });
      const bar = el('i', { style: 'width:' + Math.round((idx / cfg.items.length) * 100) + '%' });
      meter.appendChild(bar);
      root.appendChild(meter);
      root.appendChild(el('p', { style: 'font-weight:650;font-size:17px;margin:0 0 12px' }, item.t));
      const choices = el('div', { 'class': 'w-choices', role: 'group', 'aria-label': 'Choose a category' });
      const fb = el('div', { 'class': 'w-feedback', 'aria-live': 'polite' });
      fb.hidden = true;
      const next = el('button', { type: 'button', 'class': 'btn primary' }, idx + 1 === cfg.items.length ? 'See score' : 'Next item');
      next.hidden = true;
      next.addEventListener('click', () => { idx += 1; draw(); });
      let missed = false;
      cfg.cats.forEach((c) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false' }, c);
        b.addEventListener('click', () => {
          if (answered) return;
          const right = Array.isArray(item.cat) ? item.cat.indexOf(c) !== -1 : item.cat === c;
          Array.from(choices.children).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
          fb.hidden = false;
          if (right) {
            answered = true;
            if (!missed) score += 1;
            fb.className = 'w-feedback ok';
            fb.textContent = '✓ Correct. ' + item.why;
            next.hidden = false;
            Array.from(choices.children).forEach((x) => { x.disabled = true; });
          } else {
            missed = true;
            fb.className = 'w-feedback no';
            fb.textContent = '✕ Not ' + c + '. Try another category.';
          }
        });
        choices.appendChild(b);
      });
      root.appendChild(choices);
      root.appendChild(fb);
      root.appendChild(next);
    }
    draw();
  }

  /* ----------------------------------------------- 1. causes of RCM */
  sorter('w-rcm-sort', {
    prompt: 'Which group in Table 270-1 does this cause belong to?',
    doneNote: 'Table 270-1 groups the causes by where the abnormal material sits and what kind of injury it is.',
    cats: ['Infiltrative', 'Storage', 'Fibrotic', 'Endomyocardial', 'Genetic variants'],
    items: [
      { t: 'Light chain (AL) amyloid', cat: 'Infiltrative', why: 'Amyloidosis is infiltrative, between myocytes, and is the most common cause of RCM.' },
      { t: 'Wild-type (normal) transthyretin', cat: 'Infiltrative', why: 'Wild-type TTR amyloid is listed with the infiltrative (between myocytes) causes.' },
      { t: 'Hemochromatosis (iron)', cat: 'Storage', why: 'Storage within myocytes; it can also show a dilated cardiomyopathy phenotype when advanced.' },
      { t: 'Fabry’s disease', cat: 'Storage', why: 'An inherited metabolic defect with storage within myocytes.' },
      { t: 'Glycogen storage disease (II, III)', cat: 'Storage', why: 'An inherited metabolic defect with storage within myocytes.' },
      { t: 'Scleroderma', cat: 'Fibrotic', why: 'Acquired fibrotic injury is most commonly caused by radiation or connective tissue disease.' },
      { t: 'Radiation', cat: ['Fibrotic', 'Endomyocardial'], why: 'Radiation is listed under both Fibrotic and Endomyocardial in the table.' },
      { t: 'Tropical endomyocardial fibrosis', cat: 'Endomyocardial', why: 'Listed under endomyocardial: possibly related fibrotic diseases.' },
      { t: 'Hypereosinophilic syndrome (Löffler’s endocarditis)', cat: 'Endomyocardial', why: 'Listed under endomyocardial: possibly related fibrotic diseases.' },
      { t: 'Carcinoid syndrome', cat: 'Endomyocardial', why: 'Listed in the endomyocardial group.' },
      { t: 'Drugs: e.g., serotonin, ergotamine', cat: 'Endomyocardial', why: 'Listed in the endomyocardial group.' },
      { t: 'RCM with skeletal muscle involvement (desminopathy) due to pathogenic DES variants', cat: 'Genetic variants', why: 'Genetic variants affecting cardiomyocyte function.' }
    ]
  });

  /* ------------------------------------------------ 2. clinical clues */
  const AL = 'AL amyloidosis';
  const TTR = 'TTR amyloidosis';
  const EITHER = 'AL or variant TTR (not wild-type)';
  sorter('w-clue-sort', {
    prompt: 'Which amyloid does this clinical clue point to?',
    doneNote: 'Macroglossia, periorbital purpura, a hard liver and renal involvement point to AL; tendon and ligament disease, aortic stenosis and refractory atrial arrhythmia point to TTR; autonomic and peripheral neuropathy fit AL and variant TTR but not wild-type TTR.',
    cats: [AL, TTR, EITHER],
    items: [
      { t: 'Macroglossia', cat: AL, why: 'Macroglossia (~10% of cases) strongly suggests AL amyloidosis.' },
      { t: 'Periorbital bruising (purpura)', cat: AL, why: 'Virtually pathognomonic of AL amyloidosis, occurring in 20–30% of cases.' },
      { t: 'An unusually hard liver', cat: AL, why: 'May be amyloid infiltration of the liver, which occurs in AL amyloidosis but not TTR.' },
      { t: 'Heavy proteinuria with hypoalbuminemia', cat: AL, why: 'Renal involvement is not a feature of transthyretin amyloidosis.' },
      { t: 'History of bilateral carpal tunnel syndrome', cat: TTR, why: 'Points toward TTR amyloidosis; TTR has a predilection for ligaments and tendons.' },
      { t: 'Ruptured biceps tendon', cat: TTR, why: 'Points toward TTR amyloidosis; often occurring 5–8 years before heart failure.' },
      { t: 'Spinal stenosis', cat: TTR, why: 'TTR has a predilection for ligaments and tendons; carpal tunnel syndrome, spinal stenosis or ruptured biceps tendon is elicited in about half of wild-type patients.' },
      { t: 'Aortic stenosis murmur', cat: TTR, why: 'There is an association between aortic valve stenosis and TTR amyloidosis; whether amyloid causes it is unclear.' },
      { t: 'Refractory atrial fibrillation in a patient in the mid-60s or older without another reason', cat: TTR, why: 'Atrial arrhythmia is a common presenting feature, particularly in TTR, and refractory arrhythmia should raise the possibility of TTR cardiac amyloidosis.' },
      { t: 'Abnormal postural drop in blood pressure from autonomic neuropathy', cat: EITHER, why: 'A feature of AL amyloidosis and some forms of variant TTR amyloidosis but not wild-type TTR.' },
      { t: 'Severe sensorimotor neuropathy with a family history of neuropathy or cardiomyopathy', cat: EITHER, why: 'Neuropathy is a clue to multisystem AL disease and occurs in variant TTR; in wild-type TTR the heart is the sole major organ clinically involved.' }
    ]
  });

  /* ----------------------------------------------- 3. treatment sorter */
  const USE = 'Favoured or useful';
  const SEL = 'Use selectively';
  const AVOID = 'Avoid or not needed';
  sorter('w-rx-sort', {
    prompt: 'How does the book position this measure in cardiac amyloidosis?',
    doneNote: 'Diuretics, sodium restriction, anticoagulation and amiodarone are favoured; rate-control drugs, ablation and ICDs are used selectively; ACE inhibitors or ARBs in AL, routine beta-blockade and right ventricular pacing are avoided.',
    cats: [USE, SEL, AVOID],
    items: [
      { t: 'Sodium restriction', cat: USE, why: 'Integral to management of heart failure in all forms; it can significantly improve the response to diuretics.' },
      { t: 'Loop diuretic (preferably torsemide) with spironolactone or eplerenone', cat: USE, why: 'Diuretics are the mainstay; the combination is usually well tolerated. Monitor renal function.' },
      { t: 'ACE inhibitor or ARB in AL amyloidosis', cat: AVOID, why: 'Autonomic function is often impaired, and these drugs may cause profound hypotension, so they are generally avoided.' },
      { t: 'Beta blocker for heart failure', cat: AVOID, why: 'Often problematic, with decreased exercise tolerance; if already taking one, taper, stop and reassess well-being.' },
      { t: 'Beta-blockade or digoxin for atrial fibrillation with rapid ventricular response', cat: SEL, why: 'Beta-blockade may be needed and digoxin can also be used, but restoration of sinus rhythm is preferable.' },
      { t: 'SGLT2 inhibitor', cat: USE, why: 'Appears clinically well tolerated and may be of value in cardiac amyloidosis.' },
      { t: 'Anticoagulation for atrial fibrillation or flutter', cat: USE, why: 'Mandatory because of the high thromboembolic risk; major bleeding risk does not appear increased.' },
      { t: 'Amiodarone, loaded before elective cardioversion', cat: USE, why: 'Appears to be the most effective antiarrhythmic drug for atrial arrhythmias.' },
      { t: 'Transesophageal echocardiography before cardioversion in a patient adequately anticoagulated before and during the procedure', cat: AVOID, why: 'There is no reason to perform it in that setting.' },
      { t: 'Pulmonary vein isolation for atrial fibrillation', cat: SEL, why: 'More complex, with a higher recurrence rate, so ablation is generally limited to atrial flutter with no evidence of atrial fibrillation.' },
      { t: 'Atrioventricular nodal ablation with a biventricular pacemaker for symptomatic atrial fibrillation', cat: USE, why: 'An effective way of both controlling and regularizing the ventricular rate.' },
      { t: 'Prophylactic implantable defibrillator', cat: SEL, why: 'Generally ineffective in preventing sudden death; limit to a prior resuscitated cardiac arrest or sustained ventricular tachycardia.' },
      { t: 'Right ventricular pacing when a pacemaker is needed', cat: AVOID, why: 'It produces abnormal septal contraction that, with a small cavity ventricle, may decrease cardiac output; biventricular pacing is recommended.' },
      { t: 'Therapies proven for dilated cardiomyopathy and HFrEF, other than diuretics, in RCM', cat: AVOID, why: 'Not recommended for routine use in RCM.' }
    ]
  });

  /* --------------------------------------------- 4. diagnostic walkthrough */
  (function workup() {
    const root = document.querySelector('#w-workup .w-body');
    if (!root) return;
    const N = {
      start: { q: 'Echocardiography, cardiac MRI or a strongly suggestive clinical scenario raises suspicion of cardiac amyloidosis. What is the first step of the suggested algorithm?', o: [
        { l: 'Assess for plasma cell dyscrasia: serum and urine PEP and IFE, and serum free light chains', n: 'screen', ok: true, f: 'The suggested algorithm starts here. The screen is needed first because PYP uptake can occasionally occur in AL amyloidosis.' },
        { l: 'Technetium bone-tracer scan straight away', f: 'Not first. Bone tracers are highly sensitive and specific for TTR but can occasionally show uptake in AL, so exclusion of a plasma cell dyscrasia is mandatory when interpreting the scan.' },
        { l: 'Endomyocardial biopsy', f: 'Not first. Biopsy of fat pad or deep skin comes after an abnormal screen, and cardiac biopsy comes later if that is negative or if suspicion stays high despite no cardiac uptake.' }
      ] },
      screen: { q: 'Serum and urine PEP and IFE and serum free light chains are back. What do they show?', o: [
        { l: 'Abnormal (positive serum or urine PEP or IFE, or abnormal free light chains)', n: 'abn', ok: true, f: 'Abnormal results may not always reflect AL amyloidosis, because MGUS not uncommonly coexists with TTR amyloidosis, so expert evaluation of all abnormalities is mandatory.' },
        { l: 'Negative (normal for renal function)', n: 'neg', ok: true, f: 'Normal values are negative serum and urine PEP and IFE with normal free kappa and lambda light chains adjusted for renal function.' }
      ] },
      abn: { q: 'The screen is abnormal. What next?', o: [
        { l: 'Fat pad or deep skin biopsy with staining for amyloid, assessment of other organ involvement (renal, hepatic, neurologic) and hematology referral including bone marrow biopsy', n: 'fat', ok: true, f: 'Most patients with AL have widespread systemic involvement, so a fat pad aspirate or deep skin biopsy will show amyloid in the majority, avoiding cardiac biopsy.' },
        { l: 'Diagnose TTR amyloidosis from the bone-tracer scan alone', f: 'Not with an abnormal screen: if AL remains a possibility despite a strongly positive scan, consult a hematologist, and if uncertain obtain a biopsy with definitive typing.' },
        { l: 'Dismiss the result because MGUS is common in older people', f: 'MGUS may be unrelated to the cardiomyopathy, but findings suggesting a plasma cell dyscrasia must be interpreted in the clinical picture with expert evaluation, not dismissed.' }
      ] },
      fat: { q: 'What does the fat pad or deep skin biopsy show?', o: [
        { l: 'Positive, with positive typing for light chain amyloid', end: 'AL (light chain) amyloidosis.', ok: true, f: 'Typing for amyloidosis should ideally be performed by mass spectrometry, generally only available in specialized centers; immunohistochemistry may be misleading.' },
        { l: 'Negative', n: 'organ', ok: true, f: 'A negative skin or fat biopsy does not end the work-up.' }
      ] },
      organ: { q: 'The fat pad or skin biopsy is negative. What is reasonable?', o: [
        { l: 'Proceed to cardiac or other affected organ biopsy', end: 'If negative for amyloid deposits, amyloidosis is excluded. If amyloid heart disease is present, endomyocardial biopsy will be positive in well over 90% of cases, and the amyloid must then be typed.', ok: true, f: 'Correct: it is reasonable to proceed to endomyocardial biopsy.' },
        { l: 'Stop; amyloidosis is excluded', f: 'Not yet. If skin or fat biopsy is negative, it is reasonable to proceed to endomyocardial (or other affected organ) biopsy.' }
      ] },
      neg: { q: 'The plasma cell screen is negative. What next?', o: [
        { l: 'Technetium imaging (PYP, DPD or HMDP) with SPECT and, ideally, cardiac CT', n: 'scan', ok: true, f: 'CT fusion helps localize uptake to the myocardium and prevents misreading blood pool uptake as a positive scan.' },
        { l: 'Genetic testing for the TTR gene', f: 'Genetic testing follows a positive scan; in the algorithm it separates familial from wild-type TTR.' },
        { l: 'Stop the work-up; amyloidosis is excluded', f: 'A negative screen does not exclude TTR amyloidosis, which is detected by bone-tracer imaging.' }
      ] },
      scan: { q: 'What does the bone-tracer scan show?', o: [
        { l: 'Cardiac uptake equal to or greater than ribs', n: 'ttr', ok: true, f: 'With a negative screen and consistent echocardiography or cardiac MRI, TTR amyloidosis can be diagnosed confidently.' },
        { l: 'Uptake present but less than rib uptake', end: 'Evaluate carefully to ensure this is not just blood pool isotope uptake; if it is not, consider possible amyloidosis with further evaluation based on expert evaluation of likely cardiac amyloid.', ok: true, f: 'This is the footnoted grey zone of the algorithm.' },
        { l: 'No cardiac uptake', n: 'none', ok: true, f: 'In the normal heart and almost all other pathologies there is no myocardial uptake of bone tracers such as PYP.' }
      ] },
      ttr: { q: 'TTR amyloidosis is established. What does the TTR gene sequencing show?', o: [
        { l: 'Positive for a variant TTR gene', end: 'Familial TTR amyloidosis, which has obvious ramifications for the family.', ok: true, f: 'This is variant (ATTRv) disease.' },
        { l: 'Negative for a variant TTR gene', end: 'Wild-type TTR amyloidosis.', ok: true, f: 'This is wild-type (ATTRwt) disease.' }
      ] },
      none: { q: 'There is no cardiac uptake. Amyloidosis is unlikely and the work-up can stop, but suspicion remains high. What now?', o: [
        { l: 'Proceed to cardiac biopsy to exclude rare forms, including rare variant TTR forms with negative TTR imaging', n: 'bx', ok: true, f: 'Correct, as the algorithm advises when suspicion is still high.' },
        { l: 'Stop: negative imaging excludes all forms of amyloidosis', f: 'Rare forms (Table 270-2) and rare variant TTR forms can have negative TTR imaging, so biopsy is advised if suspicion is still high.' }
      ] },
      bx: { q: 'What does the biopsy show?', o: [
        { l: 'Biopsy positive', end: 'Mass spectrometry to determine the precise amyloid protein.', ok: true, f: 'Most rare forms are diagnosed on mass spectrometry of a tissue biopsy when there is no plasma cell dyscrasia or abnormality on technetium imaging.' },
        { l: 'Biopsy negative', end: 'Amyloidosis excluded.', ok: true, f: 'This is the end of the algorithm.' }
      ] }
    };
    let trail = [];

    function draw(key) {
      root.textContent = '';
      const node = N[key];
      if (!node) return;
      if (trail.length) {
        const ol = el('ol', { 'class': 'w-note', style: 'margin:0 0 12px;padding-left:20px' });
        trail.forEach((t) => ol.appendChild(el('li', null, t)));
        root.appendChild(ol);
      }
      root.appendChild(el('p', { style: 'font-weight:650;font-size:17px;margin:0 0 12px' }, node.q));
      const box = el('div', { 'class': 'w-choices', role: 'group', 'aria-label': 'Choose the next step', style: 'flex-direction:column;align-items:stretch' });
      const fb = el('div', { 'class': 'w-feedback', 'aria-live': 'polite' });
      fb.hidden = true;
      node.o.forEach((o) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false', style: 'text-align:left;height:auto' }, o.l);
        b.addEventListener('click', () => {
          Array.from(box.children).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
          fb.hidden = false;
          fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
          fb.textContent = (o.ok ? '✓ ' : '✕ ') + o.f;
          if (!o.ok) return;
          Array.from(box.children).forEach((x) => { x.disabled = true; });
          const go = el('button', { type: 'button', 'class': 'btn primary', style: 'margin-top:10px' }, o.end ? 'See the outcome' : 'Continue');
          go.addEventListener('click', () => {
            trail.push(o.l);
            if (o.end) finish(o.end); else draw(o.n);
          });
          root.appendChild(go);
        });
        box.appendChild(b);
      });
      root.appendChild(box);
      root.appendChild(fb);
    }

    function finish(text) {
      root.textContent = '';
      const ol = el('ol', { 'class': 'w-note', style: 'margin:0 0 12px;padding-left:20px' });
      trail.forEach((t) => ol.appendChild(el('li', null, t)));
      root.appendChild(ol);
      const out = el('div', { 'class': 'w-out', 'aria-live': 'polite' });
      out.appendChild(el('div', { style: 'font-weight:700;font-size:17px' }, 'Outcome'));
      out.appendChild(el('div', { style: 'margin-top:4px' }, text));
      root.appendChild(out);
      const again = el('button', { type: 'button', 'class': 'btn primary', style: 'margin-top:12px' }, 'Try another branch');
      again.addEventListener('click', () => { trail = []; draw('start'); });
      root.appendChild(again);
    }
    draw('start');
  })();
});
