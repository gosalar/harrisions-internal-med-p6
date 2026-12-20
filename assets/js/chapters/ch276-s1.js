/* Widgets for ch276-s1: sorter, auscultation lab, test chooser, treatment walkthrough. */
Site.ready(() => {
  'use strict';

  const el = (tag, attrs, text) => {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------------------------------------------- generic one-at-a-time questions */
  function runQuestions(id, items, intro) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let i = 0, score = 0, locked = false;
    function render() {
      root.textContent = '';
      if (i >= items.length) {
        root.appendChild(el('p', { class: 'w-big' }, score + ' / ' + items.length));
        root.appendChild(el('p', { class: 'w-note' }, score === items.length ? 'All correct. Reread the flagged reasoning in the page text if any felt like a guess.' : 'Review the reasoning shown after each step, then try again.'));
        const again = el('button', { type: 'button', class: 'btn primary' }, 'Try again');
        again.addEventListener('click', () => { i = 0; score = 0; render(); });
        root.appendChild(again);
        return;
      }
      const it = items[i];
      locked = false;
      root.appendChild(el('p', { class: 'w-note' }, intro + ' ' + (i + 1) + ' of ' + items.length));
      root.appendChild(el('p', { style: 'font-weight:650' }, it.q));
      const grp = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Options', style: 'flex-direction:column;align-items:stretch' });
      const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
      const next = el('button', { type: 'button', class: 'btn primary', hidden: '' }, i + 1 < items.length ? 'Next' : 'See score');
      it.o.forEach((txt, k) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false', style: 'text-align:left;white-space:normal' }, txt);
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = k === it.a;
          if (ok) score += 1;
          b.setAttribute('aria-pressed', 'true');
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The best answer: ' + it.o[it.a] + '. ') + it.why;
          fb.hidden = false;
          next.hidden = false;
          grp.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        });
        grp.appendChild(b);
      });
      next.addEventListener('click', () => { i += 1; render(); });
      root.appendChild(grp);
      root.appendChild(fb);
      root.appendChild(next);
    }
    render();
  }

  /* ---------------------------------------------------------------- 1. sorter */
  (function sorter() {
    const root = document.querySelector('#w-sorter .w-body');
    if (!root) return;
    const bins = ['GWAS candidate gene', 'Gene often expressed as cardiomyopathy', 'Heritable connective tissue disorder', 'Skeletal feature', 'Other associated feature'];
    const items = [
      ['TGFB2', 0, 'TGFB2 is one of the candidate genes (with LMCD1, SPTBN1, LTBP2, NMB and ALPK3) from the meta-analysis of six GWAS.'],
      ['Marfan syndrome', 2, 'Marfan syndrome (Chap. 425) is a heritable disorder of connective tissue in which MVP is frequent.'],
      ['High-arched palate', 3, 'Thoracic skeletal deformities similar to but not as severe as Marfan syndrome, such as a high-arched palate.'],
      ['LMNA', 1, 'LMNA, FLNC and FLNA are associations that are often expressed as cardiomyopathies.'],
      ['History of inguinal hernias', 4, 'Other associated features: inguinal hernias, joint dislocations, meniscal tears, and easy bruisability.'],
      ['Osteogenesis imperfecta', 2, 'Osteogenesis imperfecta is a heritable connective tissue disorder in which MVP is frequent.'],
      ['Straight back syndrome', 3, 'The so-called straight back syndrome is a thoracic spine alteration, with kyphosis.'],
      ['ALPK3', 0, 'ALPK3 is a candidate gene from the GWAS meta-analysis.'],
      ['Easy bruisability', 4, 'Easy bruisability is among the other associated features.'],
      ['FLNC', 1, 'FLNC is among the genes often expressed as cardiomyopathies.'],
      ['Kyphosis', 3, 'Kyphosis is one of the alterations of the chest and thoracic spine.'],
      ['Ehlers-Danlos syndrome', 2, 'Ehlers-Danlos syndrome is a heritable connective tissue disorder with frequent MVP.'],
      ['Meniscal tears', 4, 'Meniscal tears are among the other associated features.']
    ];
    let i = 0, score = 0, locked = false;
    function render() {
      root.textContent = '';
      if (i >= items.length) {
        root.appendChild(el('p', { class: 'w-big' }, score + ' / ' + items.length));
        const again = el('button', { type: 'button', class: 'btn primary' }, 'Sort again');
        again.addEventListener('click', () => { i = 0; score = 0; render(); });
        root.appendChild(again);
        return;
      }
      const it = items[i];
      locked = false;
      root.appendChild(el('p', { class: 'w-note' }, 'Finding ' + (i + 1) + ' of ' + items.length + '. Pick its group.'));
      root.appendChild(el('p', { class: 'w-big', style: 'font-size:1.4rem' }, it[0]));
      const grp = el('div', { class: 'w-choices', role: 'group', 'aria-label': 'Groups' });
      const fb = el('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: '' });
      const next = el('button', { type: 'button', class: 'btn primary', hidden: '' }, i + 1 < items.length ? 'Next' : 'See score');
      bins.forEach((bn, k) => {
        const b = el('button', { type: 'button', 'aria-pressed': 'false' }, bn);
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = k === it[1];
          if (ok) score += 1;
          b.setAttribute('aria-pressed', 'true');
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ It belongs under: ' + bins[it[1]] + '. ') + it[2];
          fb.hidden = false; next.hidden = false;
          grp.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        });
        grp.appendChild(b);
      });
      next.addEventListener('click', () => { i += 1; render(); });
      root.appendChild(grp); root.appendChild(fb); root.appendChild(next);
    }
    render();
  })();

  /* --------------------------------------------------------- 2. auscultation lab */
  (function ausc() {
    const root = document.querySelector('#w-ausc .w-body');
    if (!root) return;
    const mans = {
      base: { name: 'No manoeuvre', vol: 'Baseline', x: 220, fade: 1, text: 'Mid- or late (nonejection) systolic click, 0.14 s or more after S1, followed by a high-pitched mid-late systolic crescendo–decrescendo murmur heard best at the apex.' },
      stand: { name: 'Standing', vol: 'LV volume (preload) decreased', x: 130, fade: 1, text: 'The click and murmur occur earlier, exaggerating the propensity of the leaflet to prolapse.' },
      val: { name: 'Valsalva strain phase', vol: 'LV volume (preload) decreased', x: 130, fade: 1, text: 'The click and murmur occur earlier during the strain phase of the Valsalva maneuver, as with any intervention that decreases LV volume.' },
      squat: { name: 'Squatting', vol: 'LV volume increased', x: 330, fade: 0.35, text: 'MVP is diminished: the click-murmur complex is delayed, moves away from S1, and may even disappear.' },
      iso: { name: 'Isometric exercise', vol: 'LV volume increased', x: 330, fade: 0.35, text: 'MVP is diminished: the click-murmur complex is delayed, moves away from S1, and may even disappear.' }
    };
    const leaf = {
      post: { name: 'Posterior leaflet prolapse', jet: 'The jet of MR is directed anteriorly.', rad: 'The murmur radiates to the base of the heart.' },
      ant: { name: 'Anterior leaflet involvement', jet: 'The jet of MR is directed posteriorly.', rad: 'The murmur radiates to the axilla and back.' }
    };
    root.innerHTML =
      '<p class="lead-label">Phonocardiogram sketch · schematic, not to scale</p>' +
      '<div class="w-choices" id="au-man" role="group" aria-label="Manoeuvre"></div>' +
      '<svg class="w-svg" viewBox="0 0 480 130" role="img" aria-label="Schematic systole between S1 and S2 showing the click and murmur position">' +
        '<line class="au-base" x1="10" y1="85" x2="470" y2="85"></line>' +
        '<line class="au-s" x1="40" y1="35" x2="40" y2="135"></line>' +
        '<line class="au-s" x1="440" y1="35" x2="440" y2="135"></line>' +
        '<text x="40" y="22" text-anchor="middle" font-size="20">S1</text>' +
        '<text x="440" y="22" text-anchor="middle" font-size="20">S2</text>' +
        '<g id="au-g"><line class="au-click" id="au-click" x1="220" y1="40" x2="220" y2="130"></line>' +
        '<text id="au-cl" x="220" y="22" text-anchor="middle" font-size="20">click</text>' +
        '<path class="au-mur" id="au-mur" d="M220 85 L320 55 L430 85 L320 115 Z"></path></g>' +
      '</svg>' +
      '<div class="w-out" aria-live="polite"><div style="font-weight:650" id="au-vol"></div><p id="au-txt" style="margin:4px 0 0"></p></div>' +
      '<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">' +
      '<p class="lead-label">Which leaflet is prolapsing?</p>' +
      '<div class="w-choices" id="au-leaf" role="group" aria-label="Leaflet"></div>' +
      '<div class="w-out" aria-live="polite"><div style="font-weight:650" id="au-jet"></div><p id="au-rad" style="margin:4px 0 0"></p></div>';
    const manBox = root.querySelector('#au-man'), leafBox = root.querySelector('#au-leaf');
    const click = root.querySelector('#au-click'), cl = root.querySelector('#au-cl'), mur = root.querySelector('#au-mur'), g = root.querySelector('#au-g');
    const vol = root.querySelector('#au-vol'), txt = root.querySelector('#au-txt'), jet = root.querySelector('#au-jet'), rad = root.querySelector('#au-rad');
    if (!manBox || !leafBox || !click || !cl || !mur || !g || !vol || !txt || !jet || !rad) return;
    function setMan(k) {
      const m = mans[k]; if (!m) return;
      const x = Math.max(60, Math.min(420, m.x));
      click.setAttribute('x1', x); click.setAttribute('x2', x); cl.setAttribute('x', x);
      const mid = x + (430 - x) / 2;
      mur.setAttribute('d', 'M' + x + ' 85 L' + mid + ' 55 L430 85 L' + mid + ' 115 Z');
      g.style.opacity = String(m.fade);
      vol.textContent = m.name + ': ' + m.vol;
      txt.textContent = m.text;
      manBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    }
    function setLeaf(k) {
      const l = leaf[k]; if (!l) return;
      jet.textContent = l.name;
      rad.textContent = l.jet + ' ' + l.rad;
      leafBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    }
    Object.keys(mans).forEach((k) => { const b = el('button', { type: 'button', 'data-k': k, 'aria-pressed': 'false' }, mans[k].name); b.addEventListener('click', () => setMan(k)); manBox.appendChild(b); });
    Object.keys(leaf).forEach((k) => { const b = el('button', { type: 'button', 'data-k': k, 'aria-pressed': 'false' }, leaf[k].name); b.addEventListener('click', () => setLeaf(k)); leafBox.appendChild(b); });
    setMan('base'); setLeaf('post');
  })();

  /* ------------------------------------------------------------ 3. test chooser */
  runQuestions('w-tests', [
    { q: 'You want to confirm the abnormal position and prolapse of the mitral leaflets in a patient with a click and murmur. Which test?', o: ['Left ventriculography', 'Transthoracic echocardiography', 'Exercise testing', 'Resting ECG'], a: 1, why: 'TTE is particularly effective in identifying the abnormal position and prolapse of the leaflets. The ECG is most commonly normal, and ventriculography is rarely necessary.' },
    { q: 'On a parasternal long axis TTE, how far must the belly of the leaflets be displaced into the LA, superior to the annular plane in systole, for the useful definition of MVP?', o: ['At least 0.5 mm', 'At least 5 mm', 'At least 10 mm', 'At least 2 mm'], a: 3, why: 'The useful echocardiographic definition is systolic displacement by at least 2 mm into the LA superior to the plane of the mitral annulus.' },
    { q: 'The MR jet is eccentric and the effective regurgitant orifice area and regurgitant volume are hard to assess. What gives more precise LV volumes?', o: ['Resting ECG', 'Left ventriculography alone', 'Three-dimensional echocardiography and cardiac MRI', 'Auscultation after standing'], a: 2, why: 'Both 3D echocardiography and cardiac magnetic resonance imaging can provide more precise determinations of LV volumes.' },
    { q: 'A surgeon needs more accurate anatomic information before and during valve repair. Which test?', o: ['Exercise testing', 'Resting ECG', 'Left ventriculography', 'Transesophageal echocardiography'], a: 3, why: 'TEE is indicated when more accurate anatomic information is required and is performed routinely for intraoperative guidance during surgical or transcatheter valve repair.' },
    { q: 'Functional capacity is uncertain and you also want to see the dynamic nature of MR and pulmonary artery pressures. Which approach?', o: ['Exercise testing, often with rest and immediate poststress TTE', 'TEE alone', 'Resting ECG', 'Cardiac catheterization as first test'], a: 0, why: 'Exercise testing can be performed when functional capacity is uncertain, often combined with rest and immediate poststress TTE to assess LV and RV function, the dynamic nature of MR and pulmonary artery pressures.' },
    { q: 'Which ECG finding may be seen in MVP, though the ECG is most commonly normal?', o: ['Delta waves', 'ST elevation in V1 to V3', 'Biphasic or inverted T waves in leads II, III, and aVF', 'Q waves in lead I'], a: 2, why: 'Biphasic or inverted T waves in leads II, III, and aVF, and occasionally supraventricular or ventricular premature beats.' },
    { q: 'How often is left ventriculography needed for MVP?', o: ['Always, before surgery', 'Rarely necessary', 'It replaces echocardiography', 'Only to measure the click'], a: 1, why: 'It is done at the time of right and left heart catheterization, is rarely necessary, but can show prolapse of the posterior and sometimes of both leaflets.' }
  ], 'Question');

  /* --------------------------------------------------- 4. treatment walkthrough */
  runQuestions('w-treat', [
    { q: 'A patient with MVP has a prior history of infective endocarditis. What does the book indicate?', o: ['Infective endocarditis prophylaxis', 'No specific measure', 'Long-term anticoagulation', 'Immediate mitral valve surgery'], a: 0, why: 'Infective endocarditis prophylaxis is indicated for patients with a prior history of endocarditis.' },
    { q: 'MVP with troublesome palpitations and chest pain. Which drug class sometimes helps?', o: ['Oral anticoagulants', 'Prophylactic antibiotics', 'Beta blockers', 'None; therapy never helps'], a: 2, why: 'Beta blockers sometimes relieve chest pain and control palpitations.' },
    { q: 'A patient with MVP has atrial fibrillation. What should guide anticoagulation for stroke prevention?', o: ['The loudness of the murmur', 'The CHA₂DS₂-VASc score and an assessment of bleeding risk', 'The presence of a click alone', 'Always anticoagulate'], a: 1, why: 'Decisions regarding anticoagulation for stroke prevention in AF should be based on the CHA₂DS₂-VASc score and an assessment of bleeding risk.' },
    { q: 'A patient with MVP is symptomatic from severe MR. Which is indicated?', o: ['Observation', 'Mitral valve replacement as first choice', 'TEER in every case', 'Mitral valve repair'], a: 3, why: 'If the patient is symptomatic from severe MR, mitral valve repair is indicated; repair is preferred over replacement in MVP or flail leaflet.' },
    { q: 'An asymptomatic patient has severe primary MR from MVP with established or progressive LV systolic dysfunction. What does the book say?', o: ['Surgery is indicated', 'Wait for symptoms', 'Only beta blockers', 'TEER is the only option'], a: 0, why: 'Established or progressive LV systolic dysfunction is another indication for surgery in MVP with severe primary MR.' },
    { q: 'An asymptomatic low-risk patient could have a successful and durable repair with at least 95% likelihood by an expert surgeon. What does the book say?', o: ['Surgery is contraindicated', 'Surgery can be considered', 'Surgery is mandatory', 'Prophylaxis alone'], a: 1, why: 'Surgery can also be considered for low-risk asymptomatic patients when a successful and durable repair can be achieved with at least 95% likelihood by an expert surgeon.' },
    { q: 'A symptomatic patient with severe primary MR due to MVP is at prohibitive surgical risk. Which option can be considered?', o: ['Transcatheter edge-to-edge repair (TEER)', 'Mitral valve replacement surgery', 'No option exists', 'Beta blocker alone for MR'], a: 0, why: 'TEER can be considered for symptomatic patients at prohibitive or high surgical risk with severe primary MR due to MVP. MR is usually reduced, not eliminated; symptoms and LV indices can improve.' },
    { q: 'A colleague suggests transcatheter mitral valve replacement for MVP in the United States. What does the book say?', o: ['It is the standard of care', 'It is preferred over repair', 'It is approved only for Barlow’s deformity', 'It remains under active investigation and is not yet approved in the United States'], a: 3, why: 'Transcatheter replacement devices remain under active investigation but are not yet approved for use in the United States (see Chap. 275). (Since May 2025 the FDA has approved one such system, for severe mitral annular calcification only; see the correction under Treatment.)' }
  ], 'Scenario');
});
