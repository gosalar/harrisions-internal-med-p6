/* Ch 273 Aortic Regurgitation: page widgets.
   Every widget is guarded and touches only its own mount. */
(function () {
  'use strict';

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------- generic sorter */
  function buildSorter(rootSel, prefix, cats, items, intro) {
    const root = document.querySelector(rootSel + ' .w-body');
    if (!root) return;
    root.innerHTML =
      '<p class="w-note">' + esc(intro) + '</p>' +
      '<div class="srt-top"><span class="w-note" id="' + prefix + '-score" aria-live="polite">0 of ' + items.length + ' sorted correctly</span>' +
      '<div class="meter" aria-hidden="true"><i id="' + prefix + '-meter" style="width:0%"></i></div>' +
      '<button type="button" class="btn" id="' + prefix + '-reset">Start again</button></div>' +
      '<div id="' + prefix + '-list">' +
      items.map((it, i) =>
        '<div class="srt-row" data-i="' + i + '">' +
          '<p>' + esc(it.t) + '</p>' +
          '<div class="w-choices" role="group" aria-label="Choose a category for: ' + esc(it.t) + '">' +
          cats.map((c) => '<button type="button" data-k="' + c.k + '" aria-pressed="false">' + esc(c.label) + '</button>').join('') +
          '</div>' +
          '<p class="srt-fb" hidden></p>' +
        '</div>'
      ).join('') +
      '</div>';
    const list = root.querySelector('#' + prefix + '-list');
    const score = root.querySelector('#' + prefix + '-score');
    const meter = root.querySelector('#' + prefix + '-meter');
    const reset = root.querySelector('#' + prefix + '-reset');
    if (!list || !score || !meter || !reset) return;
    const catLabel = {};
    cats.forEach((c) => { catLabel[c.k] = c.label; });
    const done = {};

    function paint() {
      const right = Object.keys(done).filter((k) => done[k] === 'ok').length;
      const tried = Object.keys(done).length;
      score.textContent = right + ' of ' + items.length + ' sorted correctly' + (tried === items.length ? ' (all sorted)' : '');
      meter.style.width = Math.max(0, Math.min(100, (right / items.length) * 100)) + '%';
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      const row = b.closest('.srt-row');
      if (!row) return;
      const i = Number(row.dataset.i);
      const it = items[i];
      if (!it) return;
      const ok = b.dataset.k === it.k;
      Array.from(row.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      done[i] = ok ? 'ok' : 'no';
      row.dataset.state = ok ? 'ok' : 'no';
      const fb = row.querySelector('.srt-fb');
      if (fb) {
        fb.hidden = false;
        fb.textContent = (ok ? '✓ Correct: ' : '✕ Not quite: this belongs under “' + (catLabel[it.k] || '') + '”. ') + it.why;
      }
      paint();
    });
    reset.addEventListener('click', () => {
      Object.keys(done).forEach((k) => { delete done[k]; });
      Array.from(list.querySelectorAll('.srt-row')).forEach((row) => {
        delete row.dataset.state;
        Array.from(row.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', 'false'));
        const fb = row.querySelector('.srt-fb');
        if (fb) { fb.hidden = true; fb.textContent = ''; }
      });
      paint();
    });
    paint();
  }

  function initEtio() {
    buildSorter('#w-etio', 'et', [
      { k: 'valve', label: 'Primary valve disease' },
      { k: 'root', label: 'Primary aortic root disease' },
      { k: 'both', label: 'Both' }
    ], [
      { t: 'Rheumatic fever', k: 'valve', why: 'Rheumatic disease thickens, deforms and shortens the cusps so they cannot close in diastole.' },
      { t: 'Infective endocarditis', k: 'valve', why: 'It can develop on a rheumatic, congenital or normal aortic valve and may perforate or destroy one or more leaflets.' },
      { t: 'Traumatic rupture or avulsion of a cusp', k: 'valve', why: 'An uncommon cause of acute AR, but the most frequent serious lesion in patients surviving nonpenetrating cardiac injuries.' },
      { t: 'Myxomatous degeneration with cusp prolapse', k: 'valve', why: 'Cusp prolapse produces progressive chronic AR; it is listed as “Myxomatous (prolapse)” under valvular causes.' },
      { t: 'Radiation', k: 'valve', why: 'Table 273-1 lists radiation under the valvular causes.' },
      { t: 'Marfan syndrome / medial degeneration of the ascending aorta', k: 'root', why: 'Medial degeneration, with or without other Marfan features, widens the aortic annulus and leads to progressive AR.' },
      { t: 'Retrograde aortic dissection involving the annulus', k: 'root', why: 'Aortic dissection is listed under aortic root disease in Table 273-1.' },
      { t: 'Severe, chronic hypertension', k: 'root', why: 'It may widen the aortic annulus and lead to progressive AR.' },
      { t: 'Takayasu’s or giant cell aortitis', k: 'root', why: 'Aortitis can result in aneurysm formation and secondary AR; it is listed under aortic root disease.' },
      { t: 'Syphilis', k: 'both', why: 'The leaflets may become scarred and retracted, and scarring of the media of the thoracic aorta leads to dilation and aneurysm; Table 273-1 lists it among the valvular causes.' },
      { t: 'Ankylosing spondylitis', k: 'both', why: 'Like syphilis it may affect the aortic leaflets and cause cellular infiltration and scarring of the media of the thoracic aorta.' },
      { t: 'Bicuspid aortic valve', k: 'both', why: 'Table 273-1 lists it under both the valvular and the aortic root causes; patients may develop predominant AR.' }
    ], 'For each cause, choose where it acts. Answers carry the book’s reasoning; you can change your choice at any time.');
  }

  function initAcute() {
    buildSorter('#w-acute', 'ac', [
      { k: 'acute', label: 'Acute severe AR' },
      { k: 'chronic', label: 'Chronic severe AR' }
    ], [
      { t: 'The LV cannot dilate enough to maintain stroke volume; pulmonary edema or cardiogenic shock may develop rapidly', k: 'acute', why: 'The LV is unprepared for the regurgitant volume load, so LV diastolic pressure and wedge pressures rise rapidly.' },
      { t: 'Patients may remain relatively asymptomatic for as long as 10–15 years', k: 'chronic', why: 'Chronic severe AR may have a long latent period.' },
      { t: 'Heaving LV impulse displaced laterally and inferiorly', k: 'chronic', why: 'It reflects the dilated, hypertrophied LV of chronic severe AR.' },
      { t: 'Soft S1 with early closure of the mitral valve', k: 'acute', why: 'The elevated LV end-diastolic pressure may close the mitral valve early.' },
      { t: 'Markedly widened pulse pressure with a water-hammer pulse', k: 'chronic', why: 'The widened pulse pressure of chronic AR comes from both systolic hypertension and a lowered diastolic pressure.' },
      { t: 'Pulse pressure only slightly widened', k: 'acute', why: 'The aortic diastolic pressure cannot fall below the LV end-diastolic pressure, which is high in acute severe AR.' },
      { t: 'Invariably tachycardic', k: 'acute', why: 'The heart rate rises in an attempt to preserve the CO.' },
      { t: 'Soft, short, early diastolic murmur', k: 'acute', why: 'This is the murmur described for acute severe AR; in chronic severe AR the murmur becomes louder and longer, indeed holodiastolic.' },
      { t: 'Loud, long, holodiastolic decrescendo murmur', k: 'chronic', why: 'As severity increases in chronic AR, the murmur generally becomes louder and longer, indeed holodiastolic.' },
      { t: 'Rapid deceleration time of the continuous-wave Doppler profile', k: 'acute', why: 'It is due to the rapid increase in LV diastolic pressure.' },
      { t: 'Bobbing of the head and jarring of the whole body with each systole', k: 'chronic', why: 'These and the visible abrupt distention and collapse of the larger arteries are signs of chronic severe AR.' },
      { t: 'ECG with LV hypertrophy and “LV strain” in I, aVL, V5 and V6', k: 'chronic', why: 'The book gives LV hypertrophy and ST depression/T-wave inversion in these leads for chronic severe AR.' },
      { t: 'LV diastolic pressure occasionally above 40 mmHg', k: 'acute', why: 'LV compliance is normal or reduced and diastolic pressures rise rapidly.' }
    ], 'Sort each finding by the tempo of the disease it fits best.');
  }

  /* ----------------------------------------------------- volume calculator */
  function initVolume() {
    const root = document.querySelector('#w-volume .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="vo-fwd">Effective forward stroke volume (mL)</label><output id="vo-fwd-out" for="vo-fwd">70 mL</output>' +
            '<input id="vo-fwd" type="range" min="30" max="120" step="5" value="70"></div>' +
          '<div class="w-row"><label for="vo-reg">Regurgitant volume (mL/beat)</label><output id="vo-reg-out" for="vo-reg">70 mL</output>' +
            '<input id="vo-reg" type="range" min="0" max="120" step="5" value="70"></div>' +
          '<div class="w-row"><label for="vo-edv">LV end-diastolic volume (mL)</label><output id="vo-edv-out" for="vo-edv">220 mL</output>' +
            '<input id="vo-edv" type="range" min="100" max="450" step="10" value="220"></div>' +
          '<div class="w-choices" role="group" aria-label="Presets">' +
            '<button type="button" data-p="0" aria-pressed="false">No regurgitation</button>' +
            '<button type="button" data-p="1" aria-pressed="false">Compensated severe AR</button>' +
            '<button type="button" data-p="2" aria-pressed="false">LV function failing</button>' +
          '</div>' +
          '<p class="w-note">Total stroke volume = forward + regurgitant. LVEF = total stroke volume ÷ end-diastolic volume, as the book defines it. The end-diastolic volume is kept above the total stroke volume.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div>Total stroke volume: <span class="w-big" id="vo-tot">140</span> mL</div>' +
          '<div>Regurgitant fraction: <b id="vo-rf">50%</b></div>' +
          '<div>LVEF: <b id="vo-ef">64%</b></div>' +
          '<ul class="vol-flags"><li id="vo-f1"></li><li id="vo-f2"></li></ul>' +
          '<p class="w-note" id="vo-msg" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>';
    const fwd = root.querySelector('#vo-fwd');
    const reg = root.querySelector('#vo-reg');
    const edv = root.querySelector('#vo-edv');
    const o1 = root.querySelector('#vo-fwd-out');
    const o2 = root.querySelector('#vo-reg-out');
    const o3 = root.querySelector('#vo-edv-out');
    const tot = root.querySelector('#vo-tot');
    const rf = root.querySelector('#vo-rf');
    const ef = root.querySelector('#vo-ef');
    const f1 = root.querySelector('#vo-f1');
    const f2 = root.querySelector('#vo-f2');
    const msg = root.querySelector('#vo-msg');
    const presets = Array.from(root.querySelectorAll('button[data-p]'));
    if (!fwd || !reg || !edv || !tot || !rf || !ef || !f1 || !f2 || !msg) return;
    const PRE = [[70, 0, 130], [70, 70, 220], [50, 70, 330]];
    const num = (el, d) => { const v = Number(el.value); return isFinite(v) ? v : d; };

    function update() {
      const fv = num(fwd, 70), rv = num(reg, 0);
      const total = fv + rv;
      let ev = num(edv, 220);
      if (ev < total + 10) { ev = Math.min(450, total + 10); edv.value = String(ev); }
      o1.textContent = fv + ' mL';
      o2.textContent = rv + ' mL';
      o3.textContent = ev + ' mL';
      tot.textContent = String(total);
      const rfv = total > 0 ? (rv / total) * 100 : 0;
      const efv = ev > 0 ? Math.min(100, (total / ev) * 100) : 0;
      rf.textContent = rfv.toFixed(0) + '%';
      ef.textContent = efv.toFixed(0) + '%';
      f1.textContent = (rv >= 60 ? '✓ ' : '✕ ') + 'Regurgitant volume ≥60 mL/beat: ' + (rv >= 60 ? 'meets the severe criterion' : 'below the severe criterion');
      f2.textContent = (rfv >= 50 ? '✓ ' : '✕ ') + 'Regurgitant fraction ≥50%: ' + (rfv >= 50 ? 'meets the severe criterion' : 'below the severe criterion');
      if (rv === 0) {
        msg.textContent = 'With no regurgitation the LV ejects only the effective forward stroke volume.';
      } else if (rv >= fv) {
        msg.textContent = 'Here the regurgitant flow equals or exceeds the effective forward stroke volume, as the book says may happen in severe AR. Note that the LVEF counts the regurgitant volume too.';
      } else {
        msg.textContent = 'The LVEF counts the regurgitant volume as well as the forward volume, so it can look normal while the effective forward flow is falling.';
      }
      presets.forEach((b) => {
        const p = PRE[Number(b.dataset.p)];
        b.setAttribute('aria-pressed', p && p[0] === fv && p[1] === rv && p[2] === ev ? 'true' : 'false');
      });
    }
    [fwd, reg, edv].forEach((el) => el.addEventListener('input', update));
    presets.forEach((b) => b.addEventListener('click', () => {
      const p = PRE[Number(b.dataset.p)];
      if (!p) return;
      fwd.value = String(p[0]); reg.value = String(p[1]); edv.value = String(p[2]);
      update();
    }));
    update();
  }

  /* ------------------------------------------------ echo severity checklist */
  function initEchoCheck() {
    const root = document.querySelector('#w-echo-check .w-body');
    if (!root) return;
    const text = [
      'Central jet width by color flow Doppler exceeds 65% of the width of the LV outflow tract',
      'Regurgitant volume ≥60 mL/beat',
      'Regurgitant fraction ≥50%',
      'Diastolic flow reversal in the proximal portion of the descending thoracic aorta'
    ];
    const fig = [
      'Vena contracta >0.6 cm (Fig. 273-2)',
      'Effective regurgitant orifice ≥0.3 cm² (Fig. 273-2)'
    ];
    const box = (g, i, s) => '<label class="w-check"><input type="checkbox" data-g="' + g + '" id="ec-' + g + i + '"><span>' + esc(s) + '</span></label>';
    root.innerHTML =
      '<p class="w-note">Tick every finding present on the study. The first four are the severe-AR findings in the echo text; the last two are in the box of Figure 273-2.</p>' +
      '<div>' + text.map((s, i) => box('t', i, s)).join('') + '</div>' +
      '<div>' + fig.map((s, i) => box('f', i, s)).join('') + '</div>' +
      '<label class="w-check"><input type="checkbox" id="ec-dec"><span>Rapid deceleration time of the continuous-wave Doppler profile</span></label>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="ec-meter" style="width:0%"></i></div>' +
      '<button class="btn primary" type="button" id="ec-btn">Read the study</button>' +
      '<div class="w-feedback" id="ec-fb" aria-live="polite" hidden></div>';
    const boxes = Array.from(root.querySelectorAll('input[data-g]'));
    const dec = root.querySelector('#ec-dec');
    const meter = root.querySelector('#ec-meter');
    const btn = root.querySelector('#ec-btn');
    const fb = root.querySelector('#ec-fb');
    if (!boxes.length || !dec || !meter || !btn || !fb) return;
    function counts() {
      const t = boxes.filter((b) => b.dataset.g === 't' && b.checked).length;
      const f = boxes.filter((b) => b.dataset.g === 'f' && b.checked).length;
      meter.style.width = ((t + f) / boxes.length) * 100 + '%';
      return { t: t, f: f };
    }
    boxes.forEach((b) => b.addEventListener('change', counts));
    dec.addEventListener('change', counts);
    btn.addEventListener('click', () => {
      const c = counts();
      fb.hidden = false;
      let m = c.t + ' of 4 severe-AR findings from the echo text and ' + c.f + ' of 2 from the figure box are present. ';
      if (c.t === 4) {
        fb.className = 'w-feedback ok';
        m += 'All four describe severe AR as the book gives it.';
      } else {
        fb.className = 'w-feedback no';
        m += 'The book describes severe AR with all four text findings together; if some are absent, consider whether the study is limited (TEE or CMR can help when TTE is inadequate).';
      }
      if (dec.checked) m += ' A rapid deceleration time points to acute severe AR, from the rapid rise in LV diastolic pressure.';
      fb.textContent = m;
    });
    counts();
  }

  /* ------------------------------------------------------- case decisions */
  function initCases() {
    const root = document.querySelector('#w-case .w-body');
    if (!root) return;
    const cases = [
      { q: 'A man with infective endocarditis develops acute severe AR. He is tachycardic with pulmonary edema, a soft S1 and a soft, short early diastolic murmur; the pulse pressure is only slightly widened. What is the best plan?',
        o: [
          { t: 'Intravenous diuretics and a vasodilator such as sodium nitroprusside as a bridge, with urgent surgery', ok: true, why: 'Patients with acute severe AR may respond to intravenous diuretics and vasodilators, but stabilization is usually short-lived and operation is indicated urgently, usually within 24 h of diagnosis.' },
          { t: 'Start a beta blocker to slow the heart rate', ok: false, why: 'Beta blockers are best avoided: they reduce the CO further and slow the heart rate, thus allowing more time for diastolic filling of the LV.' },
          { t: 'Intra-aortic balloon counterpulsation', ok: false, why: 'Intra-aortic balloon counterpulsation is contraindicated in acute AR.' },
          { t: 'Medical therapy now and repeat echo in 6–12 months', ok: false, why: 'Six- to twelve-monthly follow-up is for chronic severe AR without indications for operation, not for acute severe AR.' }
        ] },
      { q: 'A man has chronic severe AR, no symptoms, normal blood pressure, LVEF stable on serial studies and no severe or progressive chamber dilation. What now?',
        o: [
          { t: 'Aortic valve replacement now', ok: false, why: 'Operation can be deferred as long as the patient both remains asymptomatic and retains normal LV function without severe or progressive chamber dilation.' },
          { t: 'Clinical and echocardiographic follow-up every 6–12 months', ok: true, why: 'Patients with severe AR without indications for operation should be followed by clinical and echocardiographic examination every 6–12 months; exercise testing helps whenever questions about symptoms arise.' },
          { t: 'Vasodilators to extend the compensated phase', ok: false, why: 'Vasodilators to extend the compensated phase in asymptomatic patients are not useful (they are used to treat hypertension, systolic BP >140 mmHg).' },
          { t: 'Transcatheter aortic valve implantation', ok: false, why: 'TAVI is not recommended for patients with severe AR who are surgical candidates.' }
        ] },
      { q: 'A patient with severe AR has no symptoms, but serial studies show an LVEF of 50%. Which is the best decision?',
        o: [
          { t: 'Continue annual follow-up only', ok: false, why: 'Progressive LV dysfunction (LVEF <55% on serial studies) is an indication to operate even without symptoms.' },
          { t: 'Add a beta blocker and wait for dyspnea', ok: false, why: 'Waiting for symptoms is the trap: patients usually become symptomatic only after myocardial dysfunction has developed, and delay of more than 1 year often fails to restore normal LV size and function.' },
          { t: 'Aortic valve replacement', ok: true, why: 'Operate in asymptomatic severe AR with progressive LV dysfunction defined by an LVEF <55% on serial studies (Fig. 273-2: EF ≤55%, Stage C2, AVR (1)).' },
          { t: 'Repeat the study in 5 years', ok: false, why: 'The follow-up interval in the book is 6–12 months, and here an indication for operation already exists.' }
        ] },
      { q: 'A patient with severe AR has exertional dyspnea, marked cardiac enlargement and established LV dysfunction. Operative mortality is estimated at ~5–10%. What do you advise?',
        o: [
          { t: 'Medical therapy only, because the LV is too damaged', ok: false, why: 'Because of the very poor prognosis with medical management, even patients with advanced LV systolic dysfunction should be considered for operation.' },
          { t: 'Wait for the LV to recover on vasodilators', ok: false, why: 'Vasodilators are a temporizing measure; the onset of symptoms or LV systolic dysfunction is itself an indication for surgery.' },
          { t: 'TAVI as the lower-risk option', ok: false, why: 'TAVI is not recommended for patients with severe AR who are surgical candidates.' },
          { t: 'Aortic valve replacement, accepting the risk', ok: true, why: 'AVR is indicated in symptomatic severe AR irrespective of LV function. Late mortality of ~3–5% per year from LV failure persists despite a technically satisfactory operation, but the outlook without surgery is very poor.' }
        ] },
      { q: 'A patient with severe chronic AR is a surgical candidate. A colleague suggests transcatheter valve implantation. Your answer?',
        o: [
          { t: 'Agree: TAVI is preferred when the annulus is dilated', ok: false, why: 'Technical success with TAVI in chronic AR is limited by the degree of annular dilation.' },
          { t: 'Agree if the leaflets are heavily calcified', ok: false, why: 'The problem is the relative paucity of valvular and annular calcium in chronic AR, not an excess of it.' },
          { t: 'Decline: TAVI is not recommended for surgical candidates with severe AR', ok: true, why: 'TAVI is not recommended in patients with severe AR who are surgical candidates; success is limited by annular dilation and the paucity of valvular and annular calcium.' },
          { t: 'Agree if the patient is asymptomatic', ok: false, why: 'Symptom status does not change the book’s statement; asymptomatic patients are managed by the operative thresholds and follow-up.' }
        ] },
      { q: 'A young patient with Marfan’s syndrome has aortic root dilation. Which drug approach does the book support to retard root enlargement?',
        o: [
          { t: 'Penicillin for a full course', ok: false, why: 'A full course of penicillin is for syphilitic aortitis.' },
          { t: 'Long-acting nitrates', ok: false, why: 'Nitrates are only worth a trial for angina in severe AR; they are not the aortic root therapy.' },
          { t: 'Either a beta blocker or the ARB losartan', ok: true, why: 'Beta blockers and losartan may be useful; a randomized controlled trial showed no difference in efficacy between atenolol and losartan for this indication.' },
          { t: 'Avoid all beta blockers because AR is a contraindication', ok: false, why: 'Beta blockers were previously considered relatively contraindicated in valvular AR, but observational reports suggest functional benefit in some patients with chronic AR.' }
        ] }
    ];
    let cur = 0;
    let score = 0;
    const answered = {};

    function render() {
      const c = cases[cur];
      if (!c) return;
      root.innerHTML =
        '<p class="case-step">Case ' + (cur + 1) + ' of ' + cases.length + ' · ' + score + ' correct so far</p>' +
        '<p><b>' + esc(c.q) + '</b></p>' +
        '<div class="case-opts" role="group" aria-label="Choose the next step">' +
        c.o.map((o, i) => '<button type="button" class="btn" data-i="' + i + '" aria-pressed="false">' + esc(o.t) + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" aria-live="polite" hidden></div>' +
        '<div class="case-nav"><button type="button" class="btn" data-nav="prev"' + (cur === 0 ? ' disabled' : '') + '>Previous</button>' +
        '<button type="button" class="btn primary" data-nav="next">' + (cur === cases.length - 1 ? 'Restart' : 'Next case') + '</button></div>';
      const fb = root.querySelector('.w-feedback');
      const prev = answered[cur];
      if (prev !== undefined) show(prev);
      function show(i) {
        const o = c.o[i];
        if (!o || !fb) return;
        Array.from(root.querySelectorAll('.case-opts button')).forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
        fb.hidden = false;
        fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
        fb.textContent = (o.ok ? '✓ Correct. ' : '✕ Not the best choice. ') + o.why;
      }
      root.querySelector('.case-opts').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b) return;
        const i = Number(b.dataset.i);
        if (answered[cur] === undefined && c.o[i] && c.o[i].ok) score += 1;
        if (answered[cur] === undefined) answered[cur] = i; else answered[cur] = i;
        show(i);
        const step = root.querySelector('.case-step');
        if (step) step.textContent = 'Case ' + (cur + 1) + ' of ' + cases.length + ' · ' + score + ' correct so far';
      });
      root.querySelector('.case-nav').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-nav]');
        if (!b || b.disabled) return;
        if (b.dataset.nav === 'prev') { cur = Math.max(0, cur - 1); }
        else if (cur === cases.length - 1) { cur = 0; score = 0; Object.keys(answered).forEach((k) => { delete answered[k]; }); }
        else { cur = Math.min(cases.length - 1, cur + 1); }
        render();
      });
    }
    render();
  }

  Site.ready(() => {
    initEtio();
    initAcute();
    initVolume();
    initEchoCheck();
    initCases();
  });
})();
