/* Widgets for ch280-s1: Congenital Heart Disease in the Adult.
   Each widget touches only its own mount (#w-... on this page). */
(function () {
  'use strict';

  const esc = (t) => (window.Site && Site.esc ? Site.esc(String(t)) : String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));

  /* ------------------------------------------------------------ CARPREG 2 */
  function initCarpreg() {
    const root = document.querySelector('#w-carpreg .w-body');
    if (!root) return;
    const groups = [
      { pts: 3, items: ['Prior history of cardiac events or arrhythmias', 'Decreased functional status (NYHA class ≥III) or cyanosis (cyanosis: see the correction above)', 'Presence of a mechanical heart valve'] },
      { pts: 2, items: ['Ventricular dysfunction', 'High-risk left-sided valve disease / left ventricular outflow tract obstruction', 'Pulmonary hypertension', 'Coronary artery disease', 'High-risk aortopathy'] },
      { pts: 1, items: ['Late pregnancy assessment', 'No prior cardiac intervention'] }
    ];
    let html = '<div class="w-grid"><div>';
    groups.forEach((g, gi) => {
      html += '<fieldset><legend>' + g.pts + (g.pts === 1 ? ' point' : ' points') + ' each</legend>';
      g.items.forEach((t, i) => {
        html += '<label class="w-check"><input type="checkbox" data-pts="' + g.pts + '" id="cp-' + gi + '-' + i + '"><span>' + esc(t) + '</span></label>';
      });
      html += '</fieldset>';
    });
    html += '<button class="btn" type="button" id="cp-reset">Clear all</button></div>' +
      '<div class="w-out" aria-live="polite">' +
      '<span class="w-big" id="cp-score">0</span> <span>points</span>' +
      '<div id="cp-band" style="font-weight:650;margin-top:4px"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:10px 0"><i id="cp-meter" style="width:0%"></i></div>' +
      '<p class="w-note" id="cp-note"></p>' +
      '</div></div>';
    root.innerHTML = html;
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const score = root.querySelector('#cp-score');
    const band = root.querySelector('#cp-band');
    const meter = root.querySelector('#cp-meter');
    const note = root.querySelector('#cp-note');
    const reset = root.querySelector('#cp-reset');
    if (!boxes.length || !score || !band || !meter || !note || !reset) return;

    function update() {
      let total = 0;
      boxes.forEach((b) => { if (b.checked) total += Number(b.dataset.pts) || 0; });
      let label, risk;
      if (total <= 1) { label = '≤1 point'; risk = 5; }
      else if (total === 2) { label = '2 points'; risk = 10; }
      else if (total === 3) { label = '3 points'; risk = 15; }
      else if (total === 4) { label = '4 points'; risk = 22; }
      else { label = '>4 points'; risk = 41; }
      score.textContent = String(total);
      band.textContent = 'Band ' + label + ': predicted risk of cardiac events ' + risk + '%';
      meter.style.width = Math.max(0, Math.min(100, (risk / 41) * 100)) + '%';
      note.textContent = 'In the CARPREG 2 cohort, 16% of women overall had an adverse cardiac outcome, primarily heart failure and arrhythmia related. Bar scale: 0 to 41%.';
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    reset.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); update(); });
    update();
  }

  /* ----------------------------------------------- generic question rounds */
  function rounds(id, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !cfg || !cfg.items || !cfg.items.length) return;
    const items = cfg.items;
    root.innerHTML =
      '<p class="w-note">' + esc(cfg.intro) + '</p>' +
      '<div class="meter" aria-hidden="true" style="margin:8px 0"><i data-r="meter" style="width:0%"></i></div>' +
      '<p class="w-note" data-r="count"></p>' +
      '<p class="w-prompt" data-r="prompt"></p>' +
      '<div class="w-choices" data-r="choices" role="group" aria-label="' + esc(cfg.ask || 'Choose an answer') + '"></div>' +
      '<div class="w-feedback" data-r="fb" aria-live="polite" hidden></div>' +
      '<div class="w-choices" style="margin-top:12px"><button class="btn primary" type="button" data-r="next" hidden>Next</button><button class="btn" type="button" data-r="again" hidden>Try again</button></div>';
    const q = (k) => root.querySelector('[data-r="' + k + '"]');
    const meter = q('meter'), count = q('count'), prompt = q('prompt'), choices = q('choices'), fb = q('fb'), next = q('next'), again = q('again');
    if (!meter || !count || !prompt || !choices || !fb || !next || !again) return;
    let i = 0, score = 0, locked = false;

    function show() {
      const it = items[i];
      const opts = it.o || cfg.options;
      locked = false;
      fb.hidden = true;
      next.hidden = true;
      again.hidden = true;
      choices.hidden = false;
      meter.style.width = Math.max(0, Math.min(100, (i / items.length) * 100)) + '%';
      count.textContent = 'Question ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      prompt.textContent = it.p;
      choices.innerHTML = '';
      opts.forEach((label, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => pick(k, b, opts));
        choices.appendChild(b);
      });
    }

    function pick(k, btn, opts) {
      if (locked) return;
      locked = true;
      const it = items[i];
      const ok = k === it.a;
      if (ok) score++;
      Array.from(choices.querySelectorAll('button')).forEach((b) => { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite. The answer is ' + opts[it.a] + '. ') + it.w;
      count.textContent = 'Question ' + (i + 1) + ' of ' + items.length + ' · score ' + score;
      next.hidden = false;
      next.textContent = i + 1 < items.length ? 'Next' : 'See result';
      meter.style.width = Math.max(0, Math.min(100, ((i + 1) / items.length) * 100)) + '%';
    }

    function finish() {
      choices.hidden = true;
      next.hidden = true;
      again.hidden = false;
      prompt.textContent = 'Result: ' + score + ' of ' + items.length + '.';
      fb.hidden = false;
      fb.className = 'w-feedback ' + (score >= Math.ceil(items.length * 0.75) ? 'ok' : 'no');
      fb.textContent = score >= Math.ceil(items.length * 0.75)
        ? 'Well done. Reopen the section above to check anything you missed.'
        : 'Go back over this section, then try again.';
      try { if (window.Site && Site.store) Site.store.set('w.' + id, Math.max(score, Number(Site.store.get('w.' + id, 0)) || 0)); } catch (e) { /* ignore */ }
    }

    next.addEventListener('click', () => { if (i + 1 < items.length) { i++; show(); } else { finish(); } });
    again.addEventListener('click', () => { i = 0; score = 0; show(); });
    show();
  }

  /* ------------------------------------------------------------- data sets */
  const mwhoRisk = {
    'mWHO I': 'No detectable increased risk of maternal mortality and no/mild increased risk in morbidity.',
    'mWHO II': 'Small increased risk of maternal mortality or moderate increase in morbidity.',
    'mWHO II–III': 'Intermediate increased risk of maternal mortality or moderate to severe increase in morbidity.',
    'mWHO III': 'Significantly increased risk of maternal mortality or severe morbidity.',
    'mWHO IV': 'Extremely high risk of maternal mortality or severe morbidity.'
  };
  const mwhoOpts = ['mWHO I', 'mWHO II', 'mWHO II–III', 'mWHO III', 'mWHO IV'];
  const mw = (p, a) => ({ p, a, w: mwhoOpts[a] + ': ' + mwhoRisk[mwhoOpts[a]] });

  function initMwho() {
    rounds('w-mwho', {
      intro: 'Diagnosis if otherwise well and uncomplicated. Choose the modified WHO class from Table 280-1.',
      ask: 'Choose the mWHO class',
      options: mwhoOpts,
      items: [
        mw('Successfully repaired simple lesions (atrial or ventricular septal defect, patent ductus arteriosus, anomalous pulmonary venous drainage)', 0),
        mw('Unoperated atrial or ventricular septal defect', 1),
        mw('Repaired tetralogy of Fallot', 1),
        mw('Repaired coarctation', 2),
        mw('Atrioventricular septal defect', 2),
        mw('Mechanical valve', 3),
        mw('Unrepaired cyanotic heart disease', 3),
        mw('Pulmonary arterial hypertension', 4),
        mw('Severe (re)coarctation', 4),
        mw('Fontan with any complication', 4)
      ]
    });
  }

  function initShunt() {
    const R = 'Right heart dilation', L = 'Left heart dilation';
    rounds('w-shunt', {
      intro: 'Shunts proximal to the tricuspid valve load the right heart; shunts below it load the left heart. Table 280-2 lists the congenital causes of right heart dilation.',
      ask: 'Choose the side that dilates',
      options: [R, L],
      items: [
        { p: 'Secundum atrial septal defect', a: 0, w: 'Left-to-right flow across the atrial septum raises RA and RV volume (x + y), so the right heart dilates (Fig. 280-3).' },
        { p: 'Ventricular septal defect', a: 1, w: 'The shunt below the tricuspid valve returns through the lungs to the LA and LV, which dilate (Fig. 280-6).' },
        { p: 'Partial anomalous pulmonary venous return', a: 0, w: 'Oxygenated blood drains to the right heart, so the SVC, RA and RV carry x + y (Fig. 280-4).' },
        { p: 'Patent ductus arteriosus (large)', a: 1, w: 'Aorta-to-PA flow returns to the LA and LV, which dilate; large PDAs can raise pulmonary vascular resistance and lead to ES.' },
        { p: 'Ebstein anomaly', a: 0, w: 'Tricuspid regurgitant flow adds to systemic venous return, so the RA and RV dilate (Fig. 280-5; Table 280-2).' },
        { p: 'Sinus venosus defect', a: 0, w: 'Listed under shunt lesions in Table 280-2; it lies between the SVC–atrial junction and the right upper pulmonary vein(s).' },
        { p: 'Primum ASD', a: 0, w: 'An atrial-level shunt lesion in Table 280-2, always with abnormal development of the AV valves.' },
        { p: 'Congenital pulmonary valve regurgitation', a: 0, w: 'Table 280-2 lists it as a congenital cause of right heart dilation.' },
        { p: 'Gerbode defect (LV-RA shunt)', a: 0, w: 'Table 280-2 lists it among the shunt lesions causing right heart dilation, because the left-sided blood enters the RA.' },
        { p: 'Subpulmonary (conal septal) VSD', a: 1, w: 'A VSD is a shunt below the tricuspid valve; this type is commonly associated with prolapse of the right coronary cusp and aortic insufficiency.' }
      ]
    });
  }

  function initTga() {
    const A = 'Atrial switch', S = 'Arterial switch', Rp = 'Rastelli procedure';
    rounds('w-tga', {
      intro: 'Table 280-4 lists the long-term sequelae of D-loop TGA surgery by operation. Choose the operation that leaves each one.',
      ask: 'Choose the operation',
      options: [A, S, Rp],
      items: [
        { p: 'Baffle leaks', a: 0, w: 'Leaks in the baffle material allow shunting of blood after the atrial switch (Fig. 280-9B).' },
        { p: 'RV (systemic) dysfunction', a: 0, w: 'The atrial switch leaves a systemic RV; its dysfunction is the most worrisome complication.' },
        { p: 'Neo-aortic root dilation', a: 1, w: 'Table 280-4 lists neo-aortic root dilation under the arterial switch.' },
        { p: 'RV-PA conduit obstruction', a: 2, w: 'The Rastelli procedure places an RV-to-PA conduit, which can obstruct.' },
        { p: 'Tricuspid regurgitation', a: 0, w: 'In the atrial switch the tricuspid valve guards the systemic RV (regurgitation from the RV to the LA, as the figure caption describes).' },
        { p: 'Coronary artery stenosis', a: 1, w: 'The arterial switch needs translocation of the coronary artery origins in buttons, which can narrow.' },
        { p: 'Subaortic stenosis', a: 2, w: 'The Rastelli routes the LV to the aorta through the VSD; Table 280-4 lists subaortic stenosis under it.' },
        { p: 'Branch PA stenosis', a: 1, w: 'After the arterial switch the branch PAs drape over the ascending aorta; Table 280-4 lists branch PA stenosis under it.' },
        { p: 'Pulmonary regurgitation', a: 2, w: 'Table 280-4 lists pulmonary regurgitation under the Rastelli procedure.' },
        { p: 'LVOT obstruction (PS)', a: 0, w: 'Table 280-4 lists LVOT obstruction (PS) under the atrial switch.' },
        { p: 'Neo-aortic regurgitation', a: 1, w: 'Table 280-4 lists neo-aortic regurgitation under the arterial switch.' },
        { p: 'Pulmonary venous baffle', a: 0, w: 'Table 280-4 lists the pulmonary venous baffle under the atrial switch.' }
      ]
    });
  }

  function initFinder() {
    rounds('w-finder', {
      intro: 'Each clue is taken from the page. Choose the best match.',
      ask: 'Choose the best match',
      items: [
        { p: 'Wide, fixed splitting of S2 with an incomplete right bundle branch block on the ECG.', o: ['Atrial septal defect', 'Ventricular septal defect', 'Patent ductus arteriosus', 'Coarctation of the aorta'], a: 0, w: 'Prolonged RV ejection and increased PA capacitance delay pulmonary valve closure; incomplete RBBB is common on the ECG.' },
        { p: 'A snapping second component of the first heart sound (sail sign) and Wolff-Parkinson-White pattern in up to 20%.', o: ['Tetralogy of Fallot', 'Ebstein anomaly', 'L-loop TGA', 'Eisenmenger syndrome'], a: 1, w: 'The sail sign reflects redundancy of the anterior tricuspid valve leaflet in Ebstein anomaly.' },
        { p: 'A murmur just below the left clavicle running from systole past the second heart sound into diastole.', o: ['Secundum ASD', 'Subpulmonary VSD', 'Patent ductus arteriosus', 'Coarctation of the aorta'], a: 2, w: 'The classic PDA murmur reflects flow turbulence and the aorta-to-PA gradient.' },
        { p: 'Lower-limb pressure and pulses lower and delayed compared with the arms, and a continuous murmur over the scapula.', o: ['Coarctation of the aorta', 'Patent ductus arteriosus', 'Fontan circulation', 'Tetralogy of Fallot'], a: 0, w: 'A shelf-like obstruction in the descending aorta; the scapular murmur comes from collateral flow.' },
        { p: 'A repaired TOF adult with a resting QRS duration of 180 ms or more.', o: ['Higher risk of ventricular tachycardia and sudden death', 'A residual VSD', 'Branch pulmonary artery stenosis', 'A reassuring finding needing no follow-up'], a: 0, w: 'QRS ≥180 ms has been associated with increased risk of VT and sudden death in this population.' },
        { p: 'Normal arterial saturation, an RV that supports the aorta, and complete heart block in up to 30%.', o: ['D-loop TGA after an atrial switch', 'L-loop (congenitally corrected) TGA', 'Ebstein anomaly', 'Fontan circulation'], a: 1, w: 'L-loop TGA has both AV and ventriculoarterial discordance.' },
        { p: 'An adult who had a Mustard or Senning operation is developing heart failure. Which chamber is the systemic ventricle?', o: ['The LV', 'A single ventricle', 'The RV', 'Neither; the baffle pumps'], a: 2, w: 'The atrial switch relieved cyanosis but left a systemic RV, whose dysfunction is the most worrisome complication.' },
        { p: 'The most common cyanotic CHD: RV outflow tract obstruction, a VSD, RV hypertrophy and an overriding aorta.', o: ['Transposition of the great arteries', 'Tetralogy of Fallot', 'Ebstein anomaly', 'Coarctation of the aorta'], a: 1, w: 'TOF occurs in 0.5 per 1000 live births.' },
        { p: 'Coarctation in a woman with short stature, webbed neck, lymphedema and primary amenorrhea.', o: ['Williams syndrome', 'Noonan syndrome', 'Turner syndrome', 'DiGeorge syndrome'], a: 2, w: 'Turner syndrome indicates greater degree of, and risks from, sequelae of seemingly similar coarctation.' },
        { p: 'Supravalvar aortic stenosis, diffuse arteriopathy, a “cocktail-like” personality and hypercalcemia.', o: ['Noonan syndrome', 'Williams syndrome (7q11.23 deletion)', 'Trisomy 21', '22q11 deletion'], a: 1, w: 'These are the adult features of Williams syndrome.' },
        { p: 'A conotruncal defect with a right aortic arch or aberrant subclavian artery, plus untreated psychiatric disorders.', o: ['Noonan syndrome', 'Trisomy 21', 'Williams syndrome', '22q11 deletion (DiGeorge syndrome)'], a: 3, w: 'Many adults with conotruncal defects have never been tested for DiGeorge syndrome.' },
        { p: 'Passive flow of systemic venous return to the lungs with RA pressure above LA pressure; atrial arrhythmias, hepatic dysfunction and thrombosis.', o: ['Atrial switch', 'Rastelli procedure', 'Arterial switch', 'Fontan circulation'], a: 3, w: 'The Fontan bypasses any pumping chamber to the PA; comorbidities include arrhythmias, heart failure, renal and hepatic dysfunction and thrombosis.' }
      ]
    });
  }

  function initEs() {
    rounds('w-es', {
      intro: 'Choose the option that matches the care recommendations for Eisenmenger syndrome (ES).',
      ask: 'Choose the next step',
      items: [
        { p: 'An asymptomatic adult with ES has a hematocrit above what is appropriate for the degree of cyanosis. What now?', o: ['Perform routine phlebotomy', 'No routine phlebotomy; sustain adequate hydration', 'Start estrogen', 'Reassure and stop hydration'], a: 1, w: 'Routine phlebotomy in the asymptomatic adult with ES is contraindicated. Symptomatic patients may be managed by hydration alone or, occasionally, phlebotomy with isovolumic replenishment.' },
        { p: 'A woman of childbearing age with ES asks about contraception and pregnancy.', o: ['Estrogen-containing contraception, with pregnancy allowed if monitored', 'Contraception strongly recommended, avoiding estrogen; pregnancy is contraindicated', 'No contraception needed because the shunt is reversed', 'Pregnancy is acceptable after iron therapy'], a: 1, w: 'Estrogen may be thrombogenic, and pregnancy is contraindicated because of the high risk of maternal mortality.' },
        { p: 'An iron-deficient adult with ES has poor functional performance.', o: ['Avoid iron to prevent erythrocytosis', 'Optimize iron stores', 'Routine phlebotomy', 'Start estrogen'], a: 1, w: 'Appropriate optimization of iron stores has been demonstrated to improve quality of life and functional performance in iron-deficient adults with ES.' },
        { p: 'Which drug therapy does the section describe as efficacious in ES?', o: ['Selective pulmonary vasodilators such as bosentan or sildenafil', 'Routine phlebotomy', 'Anticoagulation for everyone', 'Pregnancy to reduce resistance'], a: 0, w: 'Bosentan or sildenafil are efficacious in ES; select patients may be candidates for heart–lung transplantation, or preferably lung transplantation with repair of the intracardiac defect if feasible. Anticoagulation remains controversial because of bleeding and hemoptysis.' }
      ]
    });
  }

  Site.ready(() => {
    initCarpreg();
    initMwho();
    initShunt();
    initTga();
    initFinder();
    initEs();
  });
})();
