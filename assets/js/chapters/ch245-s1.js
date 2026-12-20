/* Ch 245 · Epidemiology of Cardiovascular Disease: page widgets.
   All numbers come from the chapter text, Table 245-1 and Figure 245-2. */
Site.ready(() => {
  'use strict';
  const esc = Site.esc;

  /* ------------------------------------------------ one-at-a-time classifier */
  function runner(id, label, options, items, doneText) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root || !items.length) return;
    let pos = 0;
    let score = 0;
    let locked = false;
    root.innerHTML =
      '<p class="lead-label rn-count"></p>' +
      '<p class="rn-q" tabindex="-1"></p>' +
      '<div class="w-choices rn-opts" role="group" aria-label="' + esc(label) + '"></div>' +
      '<div class="w-feedback rn-fb" aria-live="polite" hidden></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0 0"><i style="width:0%"></i></div>' +
      '<div class="rn-actions"><button class="btn primary rn-next" type="button" hidden>Next</button>' +
      '<button class="btn rn-reset" type="button" hidden>Start again</button></div>';
    const count = root.querySelector('.rn-count');
    const q = root.querySelector('.rn-q');
    const opts = root.querySelector('.rn-opts');
    const fb = root.querySelector('.rn-fb');
    const meter = root.querySelector('.meter i');
    const next = root.querySelector('.rn-next');
    const reset = root.querySelector('.rn-reset');
    if (!count || !q || !opts || !fb || !meter || !next || !reset) return;

    function show() {
      locked = false;
      fb.hidden = true;
      next.hidden = true;
      reset.hidden = true;
      opts.hidden = false;
      const it = items[pos];
      count.textContent = 'Case ' + (pos + 1) + ' of ' + items.length;
      q.textContent = it.text;
      opts.innerHTML = '';
      options.forEach((o, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rn-opt';
        b.textContent = o;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => choose(k, b));
        opts.appendChild(b);
      });
      meter.style.width = Math.max(0, Math.min(100, (pos / items.length) * 100)) + '%';
    }

    function choose(k, btn) {
      if (locked) return;
      locked = true;
      const it = items[pos];
      const ok = k === it.answer;
      if (ok) score += 1;
      Array.from(opts.querySelectorAll('button')).forEach((b, bi) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        if (bi === it.answer) b.dataset.state = 'right';
        else if (b === btn) b.dataset.state = 'wrong';
      });
      fb.hidden = false;
      fb.className = 'w-feedback rn-fb ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? '✓ Correct. ' : '✕ Not this one. The answer is “' + options[it.answer] + '”. ') + it.why;
      next.hidden = false;
      next.textContent = pos + 1 < items.length ? 'Next' : 'See result';
    }

    function finish() {
      opts.hidden = true;
      next.hidden = true;
      reset.hidden = false;
      count.textContent = 'Finished';
      q.textContent = 'You scored ' + score + ' of ' + items.length + '.';
      fb.hidden = false;
      fb.className = 'w-feedback rn-fb ' + (score >= items.length - 1 ? 'ok' : 'no');
      fb.textContent = doneText;
      meter.style.width = '100%';
    }

    next.addEventListener('click', () => {
      if (pos + 1 < items.length) { pos += 1; show(); } else finish();
      q.focus({ preventScroll: true });
    });
    reset.addEventListener('click', () => { pos = 0; score = 0; show(); q.focus({ preventScroll: true }); });
    show();
  }

  /* ----------------------------------------------------------- stage classifier */
  runner('w-stage', 'Choose the stage of the epidemiologic transition',
    ['Pestilence and famine', 'Receding pandemics', 'Degenerative and man-made diseases', 'Delayed degenerative diseases', 'Inactivity and obesity'],
    [
      { text: 'Mean life expectancy is about 30 years. Tuberculosis, dysentery, cholera and influenza are often fatal, and high fertility offsets high infant and child mortality.', answer: 0,
        why: 'CVD is <10% of deaths, in the form of rheumatic heart disease and cardiomyopathies due to infection and malnutrition.' },
      { text: 'Cleaner water, public health systems and better nutrition are driving down deaths from infection and malnutrition. CVD is 10–35% of deaths, with hypertension and predominantly hemorrhagic stroke alongside rheumatic valvular disease.', answer: 1,
        why: 'This is the second stage; almost 40% of the world’s population is in it.' },
      { text: 'Caloric intake, particularly from animal fat, rises. CHD and stroke are prevalent, CHD deaths outnumber stroke deaths 2:1 to 3:1, and 35–65% of deaths are due to CVD.', answer: 2,
        why: 'Noncommunicable disease mortality has surpassed mortality from malnutrition and infection, and life expectancy is above 50. Roughly 35% of the world’s population is here.' },
      { text: 'CVD accounts for 40% of deaths, and age-adjusted CVD mortality is falling thanks to smoking cessation programs, effective blood pressure control and bypass surgery.', answer: 3,
        why: 'CVD and cancer remain the major causes of morbidity and mortality, and CVD affects older and older individuals.' },
      { text: 'Overweight and obesity rise at an alarming rate, diabetes and hypertension increase, the decline in smoking levels off, and age-adjusted CVD mortality that fell for decades starts to rise. Peripheral vascular disease joins CHD, stroke and heart failure.', answer: 4,
        why: 'This is the emerging fifth stage, with CVD under 40% of deaths.' },
      { text: 'A region with the highest CVD share of deaths in the world (~55%), where CHD deaths strongly affect working-age people.', answer: 2,
        why: 'Eastern Europe and Central Asia are firmly in the peak of the third phase.' },
      { text: 'Vietnam and Cambodia, which the book describes as just emerging from this stage.', answer: 0,
        why: 'Vietnam and Cambodia are just emerging from the pestilence and famine transition, while the rest of the East Asia and Pacific regions are fully in the third phase.' }
    ],
    'The key anchors are the CVD share of deaths (<10, 10–35, 35–65, 40–50, <40) and the predominant CVD type in Table 245-1.');

  /* ------------------------------------------------- drivers of US CVD mortality */
  runner('w-drivers', 'Choose the direction',
    ['Pushes CVD mortality up', 'Pulls CVD mortality down'],
    [
      { text: 'Rapid urbanization and its lifestyle changes, by the 1930s.', answer: 0,
        why: 'CVD mortality rose while infectious disease mortality fell, reaching ~390 per 100,000.' },
      { text: 'New therapeutic approaches, preventive measures and public health campaigns, 1965–2000.', answer: 1,
        why: 'They led to substantial declines in age-adjusted mortality rates and a steadily rising age at first CVD event.' },
      { text: 'Increased statin use, with cholesterol levels continuing to decline.', answer: 1,
        why: 'This is the favorable side of the competing trends now at play.' },
      { text: 'Smoking rates still decline, but more slowly than before.', answer: 0,
        why: 'The book puts the slowing in the rate of decline in smoking in the negative column.' },
      { text: 'The rate of detection of hypertension levels off and its treatment worsens.', answer: 0,
        why: 'This is in the negative column too, with the rising prevalence of diabetes and obesity.' }
    ],
    'In 2020 and 2021 there was an increase in US CVD mortality rates that had not been seen since the early 1960s.');

  /* ---------------------------------------------------------- strategy decision */
  runner('w-strategy', 'Choose the strategy',
    ['Population-wide public health measures', 'Low-cost prevention for higher-risk subgroups', 'Acute and secondary prevention', 'Better assessment of mortality and risk factors first'],
    [
      { text: 'A national campaign against cigarette smoking, unhealthy diets and physical inactivity.', answer: 0,
        why: 'This lowers the overall burden of CVD risk factors across the whole population.' },
      { text: 'Screening for and treatment of hypertension and elevated cholesterol in people at higher risk.', answer: 1,
        why: 'The second strategy is to identify higher-risk subgroups who stand to benefit the most from specific, low-cost prevention interventions.' },
      { text: 'The “polypill” (aspirin, a statin and an antihypertensive agent), now on the WHO Essential Medicines list.', answer: 1,
        why: 'It is a simple, low-cost intervention with trial data showing reductions in events for both primary and secondary prevention.' },
      { text: 'Resources are allocated to care for patients with acute events and to prevent recurrence after an event.', answer: 2,
        why: 'The third strategy is to allocate resources to acute, as well as secondary, prevention interventions.' },
      { text: 'A country with limited resources has incomplete data on cause-specific mortality and on how common the major preventable risk factors are.', answer: 3,
        why: 'For countries with limited resources, better assessment of cause-specific mortality and morbidity, and of the prevalence of the major preventable risk factors, is the critical first step in a comprehensive plan.' }
    ],
    'The three complementary strategies are population-wide measures, low-cost prevention for higher-risk subgroups, and acute plus secondary prevention.');

  /* -------------------------------------------------------------- region explorer */
  (function () {
    const root = document.querySelector('#w-region .w-body');
    if (!root) return;
    const R = [
      { n: 'Europe and Central Asia', pct: 55.1, pop: 875, stage: 'Firmly in the peak of the third phase, with the highest CVD death rates (~55%) in the world.', note: 'Deaths due to CHD are not limited to the elderly here and have a significant effect on working-age populations.' },
      { n: 'Middle East and North Africa', pct: 41.8, pop: 437, stage: 'Well into the third phase of the epidemiologic transition.', note: 'Life expectancy is increasing and CVD death rates are just below those of HICs.' },
      { n: 'Southeast and East Asia and Pacific', pct: 40.2, pop: 2257, stage: 'East Asia and Pacific appear to be fully in the third phase.', note: 'CVD is a major cause of death in China but, like Japan, stroke causes more deaths than CHD in a ratio of about three to one. Vietnam and Cambodia are just emerging from the pestilence and famine transition.' },
      { n: 'High-income', pct: 31.5, pop: 1139, stage: 'Have proceeded through four stages in roughly the same pattern as the United States.', note: 'CHD is the dominant form of CVD, with rates two- to fivefold higher than stroke rates. Japan is the exception, with stroke rising dramatically and CHD less sharply.' },
      { n: 'South Asia', pct: 27.5, pop: 1813, stage: 'The transition appears to be in the Western style, with CHD as the dominant form of CVD.', note: 'India, which accounts for the greatest proportion of the region’s population, is experiencing an alarming increase in heart disease. Rheumatic heart disease continues to be a major cause of morbidity and mortality.' },
      { n: 'Latin America and the Caribbean', pct: 26.9, pop: 619, stage: 'In general in the third phase, although there is vast regional heterogeneity.', note: 'Some areas are in the second phase of the transition and more in the fourth.' },
      { n: 'Sub-Saharan Africa', pct: 13.1, pop: 1087, stage: 'Largely remains in the first phase of the epidemiologic transition.', note: 'Rheumatic heart disease is an important cause of CVD morbidity and mortality, as in South Asia.' }
    ];
    const PH = ['Largely in the first phase', 'In the third phase', 'Through four stages, like the United States', 'Western style, CHD dominant (no phase number given)'];
    const ANS = [1, 1, 1, 2, 3, 1, 0];
    const picked = R.map(() => -1);
    let mode = 'pct';
    let sel = 0;
    root.innerHTML =
      '<p class="w-note">Pick a region, use its CVD share as a clue, and choose where the book places it.</p>' +
      '<div class="rg-sort w-choices" role="group" aria-label="Bar length shows">' +
        '<button type="button" data-mode="pct" aria-pressed="true">Bars: CVD share of deaths</button>' +
        '<button type="button" data-mode="pop" aria-pressed="false">Bars: population</button>' +
      '</div>' +
      '<div class="rg-list" role="group" aria-label="Regions"></div>' +
      '<div class="rg-detail"><h5></h5><p class="rg-facts"></p>' +
        '<div class="rg-ask"><p><b>Where does the book place it?</b></p>' +
        '<div class="w-choices" role="group" aria-label="Place on the transition"></div></div>' +
        '<div class="w-feedback rg-fb" aria-live="polite" hidden></div>' +
        '<p class="w-note rg-score" aria-live="polite"></p></div>';
    const list = root.querySelector('.rg-list');
    const name = root.querySelector('.rg-detail h5');
    const facts = root.querySelector('.rg-facts');
    const ask = root.querySelector('.rg-ask .w-choices');
    const fb = root.querySelector('.rg-fb');
    const scoreEl = root.querySelector('.rg-score');
    const modes = Array.from(root.querySelectorAll('[data-mode]'));
    if (!list || !name || !facts || !ask || !fb || !scoreEl) return;

    const rows = R.map((r, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rg-row';
      b.innerHTML = '<span class="rg-name">' + esc(r.n) + '</span>' +
        '<span class="rg-track"><span class="rg-fill"></span><span class="rg-val"></span></span>';
      b.addEventListener('click', () => { sel = i; paint(); });
      return b;
    });
    const choices = PH.map((p, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p;
      b.addEventListener('click', () => { if (picked[sel] < 0) { picked[sel] = k; paint(); } });
      ask.appendChild(b);
      return b;
    });

    function order() {
      R.map((r, i) => i).sort((a, b) => R[b][mode] - R[a][mode]).forEach((i) => list.appendChild(rows[i]));
    }

    function paint() {
      const max = Math.max(1, ...R.map((r) => r[mode]));
      rows.forEach((b, i) => {
        b.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
        b.querySelector('.rg-fill').style.setProperty('--v', Math.max(0, Math.min(100, (R[i][mode] / max) * 100)).toFixed(1) + '%');
        b.querySelector('.rg-val').textContent = mode === 'pct' ? R[i].pct.toFixed(1) + '%' : R[i].pop + ' M';
      });
      const r = R[sel];
      const got = picked[sel];
      name.textContent = r.n;
      facts.textContent = 'CVD share of deaths: ' + r.pct.toFixed(1) + '% · Population: ' + r.pop + ' million';
      choices.forEach((b, k) => {
        b.setAttribute('aria-pressed', got === k ? 'true' : 'false');
        delete b.dataset.state;
        if (got >= 0 && k === ANS[sel]) b.dataset.state = 'right';
        else if (got >= 0 && got === k) b.dataset.state = 'wrong';
      });
      fb.hidden = got < 0;
      if (got >= 0) {
        const ok = got === ANS[sel];
        fb.className = 'w-feedback rg-fb ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ Correct. ' : '✕ Not this one. The answer is “' + PH[ANS[sel]] + '”. ') + r.stage + ' ' + r.note;
      }
      const done = picked.filter((p) => p >= 0).length;
      const right = picked.filter((p, i) => p >= 0 && p === ANS[i]).length;
      scoreEl.textContent = 'Placed ' + done + ' of ' + R.length + ' regions, ' + right + ' correct.';
      modes.forEach((m) => m.setAttribute('aria-pressed', m.dataset.mode === mode ? 'true' : 'false'));
    }
    modes.forEach((m) => m.addEventListener('click', () => { mode = m.dataset.mode === 'pop' ? 'pop' : 'pct'; order(); paint(); }));
    order();
    paint();
  })();

  /* -------------------------------------------------- rates versus deaths */
  (function () {
    const root = document.querySelector('#w-aging .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="ag-rate">Change in age-adjusted death rate</label><output for="ag-rate" id="ag-rate-out">−32.4%</output>' +
            '<input id="ag-rate" type="range" min="-60" max="20" step="0.1" value="-32.4"></div>' +
          '<div class="w-row"><label for="ag-grow">Effect of population growth and aging</label><output for="ag-grow" id="ag-grow-out">+127.8%</output>' +
            '<input id="ag-grow" type="range" min="0" max="200" step="0.1" value="127.8"></div>' +
          '<div class="ag-presets"><button class="btn" type="button" id="ag-book">Use the book’s global 1990–2019 figures</button>' +
            '<button class="btn" type="button" id="ag-flat">Rates fall, no growth or aging</button></div>' +
          '<p class="w-note">Change in deaths = (1 + rate change) × (1 + growth and aging effect) − 1. The book gives the rate change (−32.4%) and the death change (+54%); the growth and aging effect shown for the book’s figures is the value implied by those two numbers, not a figure printed in the book.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="ag-deaths">+54.0%</span> change in the number of CVD deaths' +
          '<div id="ag-verdict" style="font-weight:650;margin-top:4px"></div>' +
          '<p class="w-note" id="ag-why" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>';
    const rate = root.querySelector('#ag-rate');
    const grow = root.querySelector('#ag-grow');
    const rateOut = root.querySelector('#ag-rate-out');
    const growOut = root.querySelector('#ag-grow-out');
    const deaths = root.querySelector('#ag-deaths');
    const verdict = root.querySelector('#ag-verdict');
    const why = root.querySelector('#ag-why');
    const book = root.querySelector('#ag-book');
    const flat = root.querySelector('#ag-flat');
    if (!rate || !grow || !rateOut || !growOut || !deaths || !verdict || !why) return;
    const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : d; };
    const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%';

    function update() {
      const r = Math.max(-60, Math.min(20, num(rate.value, -32.4)));
      const g = Math.max(0, Math.min(200, num(grow.value, 0)));
      const d = ((1 + r / 100) * (1 + g / 100) - 1) * 100;
      rateOut.textContent = sign(r);
      growOut.textContent = sign(g);
      deaths.textContent = sign(d);
      if (d > 2) {
        verdict.textContent = 'Deaths rise';
        why.textContent = r < 0
          ? 'The rate falls, but population aging and growth outstrip the gain. This is the LMIC pattern: overall CVD deaths continued to climb.'
          : r > 0 && g > 0 ? 'Both the rate and the population effect push deaths up.'
          : r > 0 ? 'The rising rate alone pushes deaths up.'
          : 'The rate is unchanged, but population growth and aging push deaths up.';
      } else if (d >= -2) {
        verdict.textContent = 'Deaths about steady';
        why.textContent = r < 0
          ? 'The falling rate and the growth and aging effect cancel out. In HICs, slower population growth kept overall CVD deaths steady.'
          : 'Neither the rate nor the population effect is changing deaths much.';
      } else {
        verdict.textContent = 'Deaths fall';
        why.textContent = 'The fall in the age-adjusted rate is larger than any growth and aging effect.';
      }
    }
    rate.addEventListener('input', update);
    grow.addEventListener('input', update);
    if (book) book.addEventListener('click', () => { rate.value = '-32.4'; grow.value = '127.8'; update(); });
    if (flat) flat.addEventListener('click', () => { rate.value = '-32.4'; grow.value = '0'; update(); });
    update();
  })();

  /* ------------------------------------------------------------- risk matching */
  (function () {
    const root = document.querySelector('#w-risk .w-body');
    if (!root) return;
    const F = ['Tobacco', 'Secondhand smoke', 'Physical inactivity', 'High LDL cholesterol', 'High blood pressure', 'High BMI', 'Diabetes mellitus'];
    const items = [
      { s: '598,000 CVD deaths of nonsmokers in 2019', a: 1, w: 'Secondhand smoke is a well-established cause of CVD.' },
      { s: '1.3 million global deaths in 2019; prevalence steady between 2001 and 2016 (28.5% to 27.5%)', a: 2, w: 'Highest mortality in North Africa, the Middle East and Central and Eastern Europe; lowest in sub-Saharan Africa.' },
      { s: 'A role in 41% of ischemic heart disease deaths and 9% of stroke deaths: 4 million deaths in 2019', a: 3, w: 'Mean total cholesterol fell globally between 1980 and 2008, with large declines in Australasia, North America and Western Europe.' },
      { s: '53% of stroke deaths (3.44 million) and 53% of CHD deaths (4.86 million): 10.8 million deaths in 2019', a: 4, w: 'Risk begins with SBP above 110–115 mmHg; undetected hypertension is a major concern in LMICs.' },
      { s: '5.0 million deaths (7.1% of deaths from any cause); CVD the leading cause with 1.95 million', a: 5, w: 'Diabetes followed with 0.6 million deaths and 30.4 million DALYs.' },
      { s: '476 million people, predicted 693 million by 2045; nearly 50% undiagnosed, 80% in LMICs', a: 6, w: 'The Middle East and North Africa have the highest regional age-standardized prevalence (8.7%).' },
      { s: 'About 8.7 million deaths annually (15.4% of all deaths), 3.2 million of them CVD related', a: 0, w: 'Over 1.3 billion people use tobacco worldwide.' }
    ];
    root.innerHTML =
      '<p class="w-note">Choose the risk factor each statistic describes, then check.</p>' +
      '<div class="rk-list"></div>' +
      '<div class="rk-actions"><button class="btn primary" type="button" id="rk-check">Check my matches</button>' +
      '<button class="btn" type="button" id="rk-reset">Clear</button></div>' +
      '<div class="w-feedback" id="rk-fb" aria-live="polite" hidden></div>';
    const list = root.querySelector('.rk-list');
    const check = root.querySelector('#rk-check');
    const clear = root.querySelector('#rk-reset');
    const fb = root.querySelector('#rk-fb');
    if (!list || !check || !clear || !fb) return;
    const sels = [];
    const notes = [];
    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'rk-row';
      const p = document.createElement('p');
      p.className = 'rk-stat';
      p.textContent = it.s;
      const lab = document.createElement('label');
      lab.className = 'lead-label';
      lab.htmlFor = 'rk-sel-' + i;
      lab.textContent = 'Risk factor ' + (i + 1);
      const s = document.createElement('select');
      s.className = 'w-select';
      s.id = 'rk-sel-' + i;
      s.innerHTML = '<option value="-1">Choose…</option>' + F.map((f, k) => '<option value="' + k + '">' + esc(f) + '</option>').join('');
      const n = document.createElement('p');
      n.className = 'rk-fb';
      n.hidden = true;
      row.appendChild(p); row.appendChild(lab); row.appendChild(document.createElement('br')); row.appendChild(s); row.appendChild(n);
      list.appendChild(row);
      sels.push(s); notes.push(n);
    });
    check.addEventListener('click', () => {
      let right = 0;
      let blank = 0;
      items.forEach((it, i) => {
        const v = Number(sels[i].value);
        const n = notes[i];
        n.hidden = false;
        if (!isFinite(v) || v < 0) { blank += 1; delete n.dataset.ok; n.textContent = 'Choose a risk factor for this one, then check again.'; return; }
        if (v === it.a) { right += 1; n.dataset.ok = 'yes'; n.textContent = it.w; } else { n.dataset.ok = 'no'; n.textContent = 'This is ' + F[it.a] + '. ' + it.w; }
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (right === items.length ? 'ok' : 'no');
      fb.textContent = right + ' of ' + items.length + ' matched' + (blank ? ' (' + blank + ' left blank)' : '') + '.';
    });
    clear.addEventListener('click', () => {
      sels.forEach((s) => { s.value = '-1'; });
      notes.forEach((n) => { n.hidden = true; });
      fb.hidden = true;
    });
  })();
});
