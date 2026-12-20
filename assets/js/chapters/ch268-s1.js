/* Widgets for ch268-s1: acute and chronic myocarditis. Each part touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------------ diagnosis checker (w-dx) */
  function initDx() {
    const root = document.querySelector('#w-dx .w-body');
    if (!root) return;
    const groups = [
      { t: 'New symptom (at least one)', k: 'sym', items: [
        ['chest', 'Chest pain'], ['dysp', 'Dyspnea'], ['arr', 'Arrhythmia symptoms (palpitations or syncope)']] },
      { t: 'Supporting finding (at least one)', k: 'sup', items: [
        ['trop', 'Elevated troponin'], ['ecg', 'Consistent ECG findings (ST elevation, conduction block, tachyarrhythmia, nonspecific ST-T change)'],
        ['img', 'Decreased LVEF or obvious wall motion abnormality on imaging']] },
      { t: 'Cardiac MRI', k: 'mri', items: [
        ['edema', 'Myocardial edema'], ['inj', 'Nonischemic myocardial injury (for example mid-wall late gadolinium enhancement)'],
        ['noc', 'No other known cause']] },
      { t: 'Biopsy triggers', k: 'bx', items: [
        ['va', 'Ventricular arrhythmias'], ['blk', 'Conduction block'], ['eos', 'Elevated eosinophil count'],
        ['aut', 'Evidence of systemic autoimmune disease']] }
    ];
    root.innerHTML =
      '<p class="w-note">Tick what your patient has. The output applies the book’s definitions.</p>' +
      '<div class="w-grid"><div>' +
      groups.slice(0, 2).map(grp).join('') + '</div><div>' + groups.slice(2).map(grp).join('') + '</div></div>' +
      '<div class="res" id="dx-res" aria-live="polite"></div>';
    function grp(g) {
      return '<div class="grp"><h5>' + g.t + '</h5>' + g.items.map((it) =>
        '<label class="w-check"><input type="checkbox" data-id="' + it[0] + '"><span>' + it[1] + '</span></label>').join('') + '</div>';
    }
    const res = root.querySelector('#dx-res');
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    if (!res || !boxes.length) return;
    const on = (id) => boxes.some((b) => b.dataset.id === id && b.checked);
    function row(ok, label, text) {
      return '<div class="' + (ok ? 'yes' : '') + '"><span class="mk">' + label + '</span><span>' + text + '</span></div>';
    }
    function update() {
      const sym = on('chest') || on('dysp') || on('arr');
      const sup = on('trop') || on('ecg') || on('img');
      const probable = sym && sup;
      const typical = on('chest') && on('ecg') && on('trop');
      const confirmed = sym && on('trop') && on('edema') && on('inj') && on('noc');
      const bx = on('va') || on('blk') || on('eos') || on('aut');
      let out = '';
      out += row(probable, probable ? '✓ Yes' : '– Not yet',
        probable ? 'Probable myocarditis: a new symptom plus at least one supporting finding.' :
          'Probable myocarditis needs at least one symptom and at least one supporting finding (troponin, ECG, or imaging).');
      out += row(typical, typical ? '! Think' : '–',
        typical ? 'Chest pain, ECG changes and troponin are typical of both myocarditis and myocardial infarction: the first step is often coronary artery imaging.' :
          'The triad of chest pain, ECG changes and elevated troponin is typical of both myocarditis and infarction.');
      out += row(confirmed, confirmed ? '✓ Yes' : '– Not yet',
        confirmed ? 'The diagnosis can be confirmed noninvasively: symptoms with elevated troponin and MRI edema plus nonischemic injury, without another known cause.' :
          'Noninvasive confirmation needs typical symptoms, elevated troponin, and MRI showing both edema and nonischemic injury in the absence of other known cause.');
      out += row(bx, bx ? '✓ Biopsy' : '– MRI may suffice',
        bx ? 'Endomyocardial biopsy should be performed: these features suggest causes with specific implications for therapy and prognosis (see Noninfective Inflammatory Myocarditis).' :
          'Cardiac MRI may often be sufficient; biopsy is for ventricular arrhythmias, conduction block, elevated eosinophil count or systemic autoimmune disease.');
      res.innerHTML = out;
    }
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* --------------------------------------------------- risk strata (w-risk) */
  function initRisk() {
    const root = document.querySelector('#w-risk .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
        '<div class="w-row"><label for="rk-ef">LVEF at presentation</label><output id="rk-ef-out" for="rk-ef">0.55</output>' +
        '<input id="rk-ef" type="range" min="0.10" max="0.70" step="0.05" value="0.55"></div>' +
        '<label class="w-check"><input type="checkbox" id="rk-va"><span>Ventricular arrhythmias</span></label>' +
        '<label class="w-check"><input type="checkbox" id="rk-sh"><span>Clinical shock, or high-dose inotropic therapy or mechanical circulatory support needed</span></label>' +
        '<p class="w-note">Uncomplicated means LVEF ≥0.50 without ventricular arrhythmias or circulatory shock.</p>' +
      '</div><div class="strata" id="rk-out" aria-live="polite"></div></div>';
    const ef = root.querySelector('#rk-ef');
    const efOut = root.querySelector('#rk-ef-out');
    const va = root.querySelector('#rk-va');
    const sh = root.querySelector('#rk-sh');
    const out = root.querySelector('#rk-out');
    if (!ef || !efOut || !va || !sh || !out) return;
    const defs = [
      ['u', 'Uncomplicated (about three-fourths of patients)', 'Good prognosis. Spontaneous recovery is common without specific therapy other than diuretics and nonsteroidal analgesics for chest pain; almost all still had LVEF ≥0.50 on follow-up imaging and survived without transplantation at 5 years.'],
      ['c', 'Complicated (about one-fourth of patients)', 'About 18% died or underwent heart transplantation in the next 5 years. With reduced LVEF, discharge on recommended HFrEF therapy; no data support routine immunosuppression in presumed viral myocarditis.'],
      ['f', 'Fulminant (3–9% of acute myocarditis)', 'Requires high-dose inotropic therapy or mechanical circulatory support; early outcomes of refractory cardiogenic shock, but recovery to near-normal LVEF in more than 50% of affected patients.']
    ];
    function update() {
      let v = Number(ef.value);
      if (!isFinite(v)) v = 0.55;
      v = Math.max(0.1, Math.min(0.7, v));
      efOut.textContent = v.toFixed(2) + (v < 0.5 ? ' (<0.50)' : ' (≥0.50)');
      let cur = 'u';
      if (sh.checked) cur = 'f';
      else if (v < 0.5 || va.checked) cur = 'c';
      out.innerHTML = defs.map((d) =>
        '<div class="' + (d[0] === cur ? 'on' : '') + '"><b>' + (d[0] === cur ? '▶ ' : '') + d[1] + '</b>' + d[2] + '</div>').join('');
    }
    [ef, va, sh].forEach((el) => el.addEventListener('input', update));
    update();
  }

  /* --------------------------------------------------- Chagas decisions */
  function initChagas() {
    const root = document.querySelector('#w-chagas .w-body');
    if (!root) return;
    const cases = [
      ['Acute myocarditis with Chagas’ cardiomyopathy', true, 'Treat. Antiparasitic treatment with nifurtimox or benznidazole is recommended. PCR is the most sensitive test in acute myocarditis.'],
      ['A child in the indeterminate phase', true, 'Treat. Before clinical symptoms, therapy is widely recommended for children.'],
      ['A premenopausal woman in the indeterminate phase', true, 'Treat. Treatment is recommended for premenopausal women.'],
      ['A patient in the indeterminate phase on immunosuppression (for example after cardiac transplantation)', true, 'Treat. Treatment is recommended for patients on immunosuppression.'],
      ['An adult under 50 in the indeterminate phase, none of the above', null, 'Controversial. Routine antiparasitic treatment is debated because of significant toxicity, but therapy is more often advocated for patients under 50 years old, who are more likely to tolerate chronic suppressive therapy.'],
      ['An older adult (50 or over) in the indeterminate phase, none of the above', null, 'Controversial. Treatment is associated with significant toxicity, and it is more often advocated for patients under 50 who are more likely to tolerate chronic suppressive therapy.'],
      ['Chronic heart failure from Chagas’ cardiomyopathy', false, 'Antiparasitic drug does not help here. A large multinational trial showed no benefit for benznidazole. Give general HFrEF therapy, with increased indications for anticoagulation and for pacemaker defibrillators. Improvement of LVEF is uncommon and survival is lower than for other cardiomyopathies.']
    ];
    root.innerHTML = '<p class="w-note">Choose a patient with T. cruzi infection to see what the book advises.</p>' +
      '<div class="w-choices" role="group" aria-label="Patient with Chagas’ disease">' +
      cases.map((c, i) => '<button type="button" data-i="' + i + '" aria-pressed="false">' + c[0] + '</button>').join('') +
      '</div><div class="w-feedback" id="cg-fb" aria-live="polite" hidden></div>';
    const fb = root.querySelector('#cg-fb');
    const btns = Array.from(root.querySelectorAll('button[data-i]'));
    if (!fb || !btns.length) return;
    btns.forEach((b) => b.addEventListener('click', () => {
      const c = cases[Number(b.dataset.i)];
      if (!c) return;
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (c[1] === true ? 'ok' : 'no');
      fb.textContent = c[2];
    }));
  }

  /* ----------------------------------------------- name the cause (w-cause) */
  function initCause() {
    const root = document.querySelector('#w-cause .w-body');
    if (!root) return;
    const all = ['Cardiac sarcoidosis', 'Giant cell myocarditis', 'Eosinophilic myocarditis', 'Checkpoint inhibitor myocarditis',
      'Chagas’ disease', 'Diphtheria', 'Lyme carditis', 'Smallpox vaccine myocarditis', 'Trichinellosis'];
    const items = [
      ['Heart failure with ventricular tachycardia and right bundle branch block, no coronary disease; chest CT shows lymphadenopathy; PET highlights glucose-avid lesions.', 0, 'Sarcoidosis: VT or conduction block, RBBB, adenopathy and active lesions on PET. Scattered granulomata are commonly missed on biopsy.'],
      ['Older patient with acute, rapidly progressive heart failure and tachyarrhythmias; biopsy shows granulomatous lesions with extensive inflammatory infiltrate, often with eosinophils.', 1, 'Giant cell myocarditis: diffuse involvement, usually diagnosed by endomyocardial biopsy; glucocorticoids alone are rarely effective.'],
      ['Hypereosinophilia and apical thrombi on cardiac imaging; the patient has taken a chronic medication for years.', 2, 'Eosinophilic myocarditis: hypereosinophilia in about three-fourths of cases, and hypersensitivity to medication accounts for up to one-third (withdrawal and acute steroids often cure).'],
      ['A cancer patient on PD-1 and CTLA-4 antibodies has raised troponin and conduction block; ejection fraction is near normal.', 3, 'Checkpoint inhibitor myocarditis: do not delay care for biopsy; start high-dose glucocorticoids rapidly.'],
      ['Long-standing infection acquired in rural South America with right bundle branch block, sinus and AV node disease, a dilated thrombogenic ventricle with an aneurysm.', 4, 'Chagas’ disease from T. cruzi: conduction disease, RBBB, arrhythmias and aneurysms in dilated ventricles.'],
      ['Pharyngeal pseudomembrane, gram-positive rods and conduction disturbance in an older adult whose immunity has lapsed.', 5, 'Diphtheria: toxin interferes with cardiac protein synthesis; give antitoxin on clinical suspicion, ahead of antibiotics.'],
      ['Arthritis and conduction system disease after tick exposure; resolves within 1–2 weeks of antibiotics.', 6, 'Lyme carditis from Borrelia burgdorferi: only rarely implicated in chronic heart failure.'],
      ['A military recruit develops myocarditis after a live vaccine.', 7, 'Best studied after smallpox vaccine in military populations; generally assumed to be a hypersensitivity response.'],
      ['Myalgias, weakness, fever and periorbital edema after eating undercooked meat; eosinophilia; heart failure is rare.', 8, 'Trichinellosis: heart failure, when it occurs, is attributed to the eosinophilic inflammatory response; treat with anthelminthic drugs and glucocorticoids if inflammation is severe.']
    ];
    let idx = 0, score = 0, answered = false;
    root.innerHTML = '<div class="meta"><span id="nc-pos"></span><span id="nc-score"></span></div>' +
      '<p class="clue" id="nc-clue"></p><div class="w-choices" id="nc-opts" role="group" aria-label="Answer options"></div>' +
      '<div class="w-feedback" id="nc-fb" aria-live="polite" hidden></div>' +
      '<button type="button" class="btn primary" id="nc-next" hidden>Next clue</button>';
    const pos = root.querySelector('#nc-pos'), sc = root.querySelector('#nc-score'), clue = root.querySelector('#nc-clue');
    const opts = root.querySelector('#nc-opts'), fb = root.querySelector('#nc-fb'), next = root.querySelector('#nc-next');
    if (!pos || !sc || !clue || !opts || !fb || !next) return;
    function show() {
      answered = false;
      fb.hidden = true; next.hidden = true;
      if (idx >= items.length) {
        pos.textContent = 'Finished';
        sc.textContent = score + ' / ' + items.length;
        clue.textContent = 'You named ' + score + ' of ' + items.length + ' causes correctly on the first try.';
        opts.innerHTML = '';
        next.hidden = false; next.textContent = 'Start again';
        return;
      }
      const it = items[idx];
      pos.textContent = 'Clue ' + (idx + 1) + ' of ' + items.length;
      sc.textContent = 'Score ' + score;
      clue.textContent = it[0];
      // four options: the answer plus three others, in a fixed rotation by clue number
      const set = [it[1]];
      for (let k = 1; set.length < 4; k++) {
        const c = (it[1] + k * 2 + idx) % all.length;
        if (set.indexOf(c) < 0) set.push(c);
      }
      set.sort((a, b) => ((a * 7 + idx) % 9) - ((b * 7 + idx) % 9));
      opts.innerHTML = '';
      set.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = all[c]; b.setAttribute('aria-pressed', 'false'); b.dataset.c = String(c);
        opts.appendChild(b);
      });
      next.textContent = 'Next clue';
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-c]');
      if (!b || answered) return;
      answered = true;
      const it = items[idx];
      const ok = Number(b.dataset.c) === it[1];
      if (ok) score++;
      Array.from(opts.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. The answer is ' + all[it[1]] + '. ') + it[2];
      sc.textContent = 'Score ' + score;
      next.hidden = false;
    });
    next.addEventListener('click', () => {
      if (idx >= items.length) { idx = 0; score = 0; } else { idx++; }
      show();
    });
    show();
  }

  Site.ready(() => {
    initDx();
    initRisk();
    initChagas();
    initCause();
  });
})();
