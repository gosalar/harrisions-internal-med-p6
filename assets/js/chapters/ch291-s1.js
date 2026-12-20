/* Diseases of the Aorta — page widgets (ch291-s1).
   Each initialiser is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------------ etiology sorter widget */
  function initEtiology() {
    const root = document.querySelector('#w-etiology .w-body');
    if (!root) return;

    const rounds = [
      {
        cause: 'Marfan syndrome',
        cat: 'Heritable',
        why: 'A heritable connective-tissue disorder: mutations of the gene that encodes fibrillin-1, with deficiency of fibrillin-1 leading to excessive TGF-β signalling.'
      },
      {
        cause: 'Bicuspid aortic valve',
        cat: 'Congenital',
        why: 'Listed under congenital causes of aortic aneurysm in Table 291-1, along with Turner syndrome and aortic coarctation.'
      },
      {
        cause: 'Cigarette smoking',
        cat: 'Degenerative',
        why: 'One of the factors associated with degenerative aortic aneurysms, with aging, hypercholesterolemia, hypertension and male sex.'
      },
      {
        cause: 'Syphilis',
        cat: 'Infective',
        why: 'An infective cause: syphilitic periaortitis and mesoaortitis damage elastic fibres; about 90% of syphilitic aneurysms are in the ascending aorta or aortic arch.'
      },
      {
        cause: 'Takayasu’s arteritis',
        cat: 'Aortitis',
        why: 'A vasculitis associated with aortic aneurysm; with giant cell arteritis it may cause aneurysms of the aortic arch and descending thoracic aorta.'
      },
      {
        cause: 'Loeys-Dietz syndrome',
        cat: 'Heritable',
        why: 'Caused by mutations in TGFB2, TGFB3, TGFBR1, TGFBR2 or SMAD3 — a heritable cause of thoracic aortic aneurysm.'
      },
      {
        cause: 'Turner syndrome',
        cat: 'Congenital',
        why: 'Listed among the congenital causes of aortic aneurysm in Table 291-1.'
      },
      {
        cause: 'Mycotic (Salmonella) aneurysm',
        cat: 'Infective',
        why: 'A rare infective aneurysm, usually saccular and at an atherosclerotic plaque; blood cultures are often positive.'
      }
    ];

    const cats = ['Degenerative', 'Heritable', 'Congenital', 'Infective', 'Aortitis'];

    root.innerHTML =
      '<p class="w-note" id="et-progress">Cause 1 of ' + rounds.length + '</p>' +
      '<p id="et-q" style="font-weight:650;font-size:1.05rem;margin:6px 0 10px"></p>' +
      '<div class="w-choices" id="et-opts" role="group" aria-label="Choose the cause category"></div>' +
      '<div class="w-feedback" id="et-fb" aria-live="polite" hidden></div>' +
      '<button class="btn primary" type="button" id="et-next" hidden>Next cause</button>';

    const progress = root.querySelector('#et-progress');
    const q = root.querySelector('#et-q');
    const opts = root.querySelector('#et-opts');
    const fb = root.querySelector('#et-fb');
    const next = root.querySelector('#et-next');
    if (!progress || !q || !opts || !fb || !next) return;

    let i = 0;
    let score = 0;
    let answered = false;

    function paint() {
      answered = false;
      const r = rounds[i];
      progress.textContent = 'Cause ' + (i + 1) + ' of ' + rounds.length + ' · score ' + score;
      q.textContent = 'Where does this cause sit: ' + r.cause + '?';
      opts.innerHTML = cats.map((c) =>
        '<button type="button" class="w-chip" data-cat="' + c + '">' + c + '</button>'
      ).join('');
      fb.hidden = true;
      fb.textContent = '';
      next.hidden = true;
      Array.from(opts.querySelectorAll('button')).forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
      });
    }

    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-cat]');
      if (!b || answered) return;
      answered = true;
      const r = rounds[i];
      const ok = b.dataset.cat === r.cat;
      if (ok) score += 1;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite — ' + r.cause + ' belongs under ' + r.cat + '. ') + r.why;
      next.hidden = false;
      next.textContent = i === rounds.length - 1 ? 'See my score' : 'Next cause';
      progress.textContent = 'Cause ' + (i + 1) + ' of ' + rounds.length + ' · score ' + score;
    });

    next.addEventListener('click', () => {
      if (i === rounds.length - 1) {
        q.textContent = 'Sorter complete';
        opts.innerHTML = '';
        fb.hidden = false;
        fb.className = 'w-feedback ' + (score >= rounds.length - 2 ? 'ok' : 'no');
        fb.textContent = 'You sorted ' + score + ' of ' + rounds.length + ' correctly. ' +
          'The book divides the causes into degenerative or sporadic, heritable, congenital, aortitis, infective, and trauma.';
        next.hidden = false;
        next.textContent = 'Try again';
        i = 0;
        score = 0;
        return;
      }
      i += 1;
      paint();
    });

    paint();
  }

  /* --------------------------------------------- thoracic repair threshold */
  function initRepair() {
    const root = document.querySelector('#w-repair .w-body');
    if (!root) return;

    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="rp-dia">Aortic diameter</label>' +
            '<output for="rp-dia" id="rp-dia-out">4.6 cm</output>' +
            '<input id="rp-dia" type="range" min="3" max="7" step="0.1" value="4.6">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="rp-high"> High-risk features (family history of aortic dissection, growth ≥0.3 cm per year for 2 years, or &gt;0.5 cm per year)</label>' +
          '<label class="w-check"><input type="checkbox" id="rp-symp"> Symptomatic</label>' +
          '<p class="w-note" style="margin-top:10px">Choose the clinical context:</p>' +
          '<select class="w-select" id="rp-ctx" aria-label="Clinical context">' +
            '<option value="sporadic">Ascending aorta — sporadic or bicuspid, no valve replacement</option>' +
            '<option value="avr">Bicuspid valve, having aortic valve replacement</option>' +
            '<option value="marfan">Marfan syndrome</option>' +
            '<option value="lds">Loeys-Dietz or nonsyndromic familial thoracic aneurysm</option>' +
            '<option value="archdesc">Isolated arch or descending thoracic aneurysm</option>' +
            '<option value="descher">Descending thoracic aneurysm with heritable aortopathy</option>' +
          '</select>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="rp-verdict" style="font-weight:700;font-size:1.05rem;margin-bottom:4px"></div>' +
          '<p class="w-note" id="rp-why" style="margin:0"></p>' +
        '</div>' +
      '</div>';

    const dia = root.querySelector('#rp-dia');
    const diaOut = root.querySelector('#rp-dia-out');
    const high = root.querySelector('#rp-high');
    const symp = root.querySelector('#rp-symp');
    const ctx = root.querySelector('#rp-ctx');
    const verdict = root.querySelector('#rp-verdict');
    const why = root.querySelector('#rp-why');
    if (!dia || !diaOut || !high || !symp || !ctx || !verdict || !why) return;

    function update() {
      let d = Number(dia.value);
      if (!isFinite(d)) d = 4.6;
      d = Math.max(3, Math.min(7, d));
      diaOut.textContent = d.toFixed(1) + ' cm';
      const h = high.checked;
      const s = symp.checked;
      let head = '';
      let text = '';

      const ascending = ctx.value !== 'archdesc' && ctx.value !== 'descher';
      if (s && ascending) {
        verdict.textContent = 'Repair indicated';
        why.textContent = 'Operative repair with placement of a prosthetic graft is indicated in patients with symptomatic ascending thoracic aortic aneurysms.';
        return;
      }

      switch (ctx.value) {
        case 'avr':
          if (d >= 4.5) {
            head = 'Replacement is reasonable';
            text = 'Replacement of the ascending aorta ≥4.5 cm is reasonable in patients with bicuspid aortic valves undergoing aortic valve replacement because of severe aortic stenosis or aortic regurgitation.';
          } else {
            head = 'Below the valve-replacement threshold';
            text = 'The book gives ≥4.5 cm as the reasonable threshold for replacing the ascending aorta at the time of aortic valve replacement for a bicuspid valve.';
          }
          break;
        case 'marfan':
          if (d >= 5.0) {
            head = 'Surgery should be considered';
            text = 'In Marfan syndrome, aortic root and ascending thoracic aortic aneurysms of ≥4.5 to ≥5.0 cm should be considered for surgery; at ≥5.0 cm the upper end of that range is reached.';
          } else if (d >= 4.5) {
            head = 'Consider surgery — aortic team';
            text = 'In Marfan syndrome, aortic root and ascending thoracic aortic aneurysms of ≥4.5 to ≥5.0 cm should be considered for surgery, with the threshold depending on high-risk features.' + (h ? ' This patient has high-risk features, which favour the lower end.' : '');
          } else {
            head = 'Surveillance';
            text = 'Below the ≥4.5 to ≥5.0 cm range at which surgery should be considered in Marfan syndrome.';
          }
          break;
        case 'lds':
          if (d >= 4.0) {
            head = 'At or above the Loeys-Dietz threshold range';
            text = 'The threshold for operative repair ranges from ≥4.0 to ≥5.0 cm, depending on the genetic variant and presence of high-risk features.' + (h ? ' High-risk features favour the lower end of the range.' : '');
          } else {
            head = 'Surveillance';
            text = 'Below the ≥4.0 to ≥5.0 cm repair range for Loeys-Dietz syndrome and nonsyndromic familial thoracic aortic aneurysms.';
          }
          break;
        case 'archdesc':
          if (s) {
            head = 'Urgent surgical discussion';
            text = 'Symptoms make this urgent. The book gives the diameter threshold for repair of isolated aortic arch and descending thoracic aneurysms as ≥5.5 cm.';
          } else if (d >= 5.5) {
            head = 'Repair indicated';
            text = 'Repair is indicated for isolated aortic arch aneurysms and descending thoracic aortic aneurysms when the diameter is ≥5.5 cm.';
          } else {
            head = 'Surveillance';
            text = 'Below the ≥5.5 cm threshold for repair of an isolated aortic arch or descending thoracic aneurysm.';
          }
          break;
        case 'descher':
          if (d >= 5.0) {
            head = 'Repair may be considered';
            text = 'The threshold for repair of a descending thoracic aortic aneurysm of ≥5.0 cm may be considered in patients with syndromic and nonsyndromic heritable aortopathies, or when it has increased >0.5 cm per year.';
          } else if (h) {
            head = 'Consider the ≥5.0 cm threshold';
            text = 'With a heritable aortopathy or growth >0.5 cm per year, repair of a descending thoracic aneurysm ≥5.0 cm may be considered; this aneurysm is still below that diameter.';
          } else {
            head = 'Surveillance';
            text = 'Below the ≥5.0 cm threshold that may be considered for a descending thoracic aneurysm in a heritable aortopathy.';
          }
          break;
        default: /* sporadic ascending */
          if (d >= 5.5) {
            head = 'Repair indicated';
            text = 'For most asymptomatic ascending aneurysms, including those associated with bicuspid aortic valves, repair is indicated when the aortic root or ascending aortic diameter is ≥5.0 to ≥5.5 cm.';
          } else if (d >= 5.0 && h) {
            head = 'Repair indicated — lower threshold applies';
            text = 'The lower threshold of ≥5.0 cm applies to patients with high-risk features such as a family history of aortic dissection or an aortic growth rate ≥0.3 cm per year for 2 years, or >0.5 cm per year, under an experienced multidisciplinary aortic team.';
          } else if (d >= 5.0) {
            head = 'At the threshold range';
            text = 'Repair is indicated at ≥5.0 to ≥5.5 cm; the lower threshold applies with high-risk features. Add high-risk features if present, or discuss with the aortic team.';
          } else {
            head = 'Surveillance';
            text = 'Below the ≥5.0 to ≥5.5 cm threshold for most asymptomatic ascending aneurysms.';
          }
      }

      verdict.textContent = head;
      why.textContent = text;
    }

    dia.addEventListener('input', update);
    high.addEventListener('change', update);
    symp.addEventListener('change', update);
    ctx.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------- AAA screening widget */
  function initScreening() {
    const root = document.querySelector('#w-screening .w-body');
    if (!root) return;

    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="sc-age">Age (years)</label>' +
            '<output for="sc-age" id="sc-age-out">67</output>' +
            '<input id="sc-age" type="range" min="40" max="90" step="1" value="67">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="sc-male" checked> Male</label>' +
          '<label class="w-check"><input type="checkbox" id="sc-smoke" checked> Has ever smoked</label>' +
          '<label class="w-check"><input type="checkbox" id="sc-family"> Sibling or offspring with an abdominal aortic aneurysm</label>' +
          '<label class="w-check"><input type="checkbox" id="sc-other"> Thoracic aortic or peripheral arterial aneurysm</label>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="sc-verdict" style="font-weight:700;font-size:1.05rem;margin-bottom:4px"></div>' +
          '<p class="w-note" id="sc-why" style="margin:0"></p>' +
        '</div>' +
      '</div>';

    const age = root.querySelector('#sc-age');
    const ageOut = root.querySelector('#sc-age-out');
    const male = root.querySelector('#sc-male');
    const smoke = root.querySelector('#sc-smoke');
    const family = root.querySelector('#sc-family');
    const other = root.querySelector('#sc-other');
    const verdict = root.querySelector('#sc-verdict');
    const why = root.querySelector('#sc-why');
    if (!age || !ageOut || !male || !smoke || !family || !other || !verdict || !why) return;

    function update() {
      let a = Number(age.value);
      if (!isFinite(a)) a = 67;
      a = Math.max(40, Math.min(90, Math.round(a)));
      ageOut.textContent = String(a) + ' years';
      const over65 = a >= 65;
      const m = male.checked;
      const s = smoke.checked;

      if (other.checked) {
        verdict.textContent = 'Screening recommended';
        why.textContent = 'Individuals with thoracic aortic or peripheral arterial aneurysms should also undergo screening for abdominal aortic aneurysms.';
      } else if (over65 && family.checked) {
        verdict.textContent = 'Screening recommended';
        why.textContent = 'Screening for abdominal aortic aneurysms is recommended for males and females ≥65 years who have siblings or offspring with abdominal aortic aneurysms.';
      } else if (over65 && m && s) {
        verdict.textContent = 'Screening recommended';
        why.textContent = 'Screening by ultrasonography is recommended for men aged ≥65 years who have ever smoked.';
      } else if (over65 && !m && s) {
        verdict.textContent = 'Reasonable to consider';
        why.textContent = 'The prevalence of abdominal aortic aneurysms is less in women than in men, but the risk is still substantially increased in women who have smoked. It is reasonable to consider screening in women aged ≥65 years who have ever smoked.';
      } else {
        verdict.textContent = 'Not in the book’s screening groups';
        why.textContent = 'The recommended groups are men aged ≥65 years who have ever smoked; males and females ≥65 years with siblings or offspring with an abdominal aortic aneurysm; and people with thoracic aortic or peripheral arterial aneurysms. For women aged ≥65 years who have ever smoked, screening is reasonable to consider.';
      }
    }

    age.addEventListener('input', update);
    [male, smoke, family, other].forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* --------------------------------------------- dissection classifier */
  function initDissect() {
    const root = document.querySelector('#w-dissect .w-body');
    if (!root) return;

    const rounds = [
      {
        text: 'An intimal tear occurs in the ascending aorta; the dissection may propagate to the aortic arch, the descending thoracic aorta, and even the abdominal aorta.',
        answer: 'I',
        stanford: 'Stanford type A (the ascending aorta is involved).',
        why: 'DeBakey type I: the tear is in the ascending aorta and the dissection may extend through the arch, descending thoracic and abdominal aorta.'
      },
      {
        text: 'The dissection is limited to the ascending aorta.',
        answer: 'II',
        stanford: 'Stanford type A (the ascending aorta is involved).',
        why: 'DeBakey type II: limited to the ascending aorta.'
      },
      {
        text: 'The intimal tear is located in the descending aorta, with distal propagation of the dissection.',
        answer: 'III',
        stanford: 'Stanford type B (it spares the ascending aorta).',
        why: 'DeBakey type III: the tear is in the descending aorta with distal propagation.'
      },
      {
        text: 'The dissection involves the ascending aorta, independent of the site of tear and distal extension.',
        answer: 'A',
        stanford: 'This is the Stanford definition; by DeBakey it would be type I or II depending on how far it extends.',
        why: 'Stanford type A: the dissection involves the ascending aorta (proximal dissection). Type B is limited to the arch and/or descending aorta.'
      }
    ];

    root.innerHTML =
      '<p class="w-note" id="ds-progress">Case 1 of ' + rounds.length + '</p>' +
      '<p id="ds-q" style="font-weight:650;font-size:1.05rem;margin:6px 0 10px"></p>' +
      '<div class="w-choices" id="ds-opts" role="group" aria-label="Choose the dissection type"></div>' +
      '<div class="w-feedback" id="ds-fb" aria-live="polite" hidden></div>' +
      '<button class="btn primary" type="button" id="ds-next" hidden>Next case</button>';

    const progress = root.querySelector('#ds-progress');
    const q = root.querySelector('#ds-q');
    const opts = root.querySelector('#ds-opts');
    const fb = root.querySelector('#ds-fb');
    const next = root.querySelector('#ds-next');
    if (!progress || !q || !opts || !fb || !next) return;

    const debakey = { I: 'DeBakey I', II: 'DeBakey II', III: 'DeBakey III' };
    let i = 0;
    let score = 0;
    let answered = false;

    function options(r) {
      if (r.answer === 'A') return ['A', 'B'];
      return ['I', 'II', 'III'];
    }
    function label(o, r) {
      if (r.answer === 'A') return o === 'A' ? 'Stanford A' : 'Stanford B';
      return debakey[o];
    }

    function paint() {
      answered = false;
      const r = rounds[i];
      progress.textContent = 'Case ' + (i + 1) + ' of ' + rounds.length;
      q.textContent = r.text;
      opts.innerHTML = options(r).map((o) =>
        '<button type="button" class="w-chip" data-opt="' + o + '">' + label(o, r) + '</button>'
      ).join('');
      fb.hidden = true;
      fb.textContent = '';
      next.hidden = true;
      Array.from(opts.querySelectorAll('button')).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }

    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-opt]');
      if (!b || answered) return;
      answered = true;
      const r = rounds[i];
      const ok = b.dataset.opt === r.answer;
      if (ok) score += 1;
      Array.from(opts.querySelectorAll('button')).forEach((x) => {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'No — this is ' + label(r.answer, r) + '. ') + r.why + ' ' + r.stanford;
      next.hidden = false;
      next.textContent = i === rounds.length - 1 ? 'See my score' : 'Next case';
    });

    next.addEventListener('click', () => {
      if (i === rounds.length - 1) {
        q.textContent = 'Classifier complete';
        opts.innerHTML = '';
        fb.hidden = false;
        fb.className = 'w-feedback ' + (score === rounds.length ? 'ok' : 'no');
        fb.textContent = 'You named ' + score + ' of ' + rounds.length + ' correctly. ' +
          'DeBakey type I and II are both Stanford A; DeBakey type III is Stanford B.';
        next.hidden = false;
        next.textContent = 'Try again';
        i = 0;
        score = 0;
        progress.textContent = 'Case 1 of ' + rounds.length;
        return;
      }
      i += 1;
      paint();
    });

    paint();
  }

  /* ------------------------------------------------------ case decision */
  function initCase() {
    const box = document.querySelector('#case-acute-choices');
    const fb = document.querySelector('#case-acute-feedback');
    if (!box || !fb) return;
    const replies = {
      a: {
        ok: true,
        text: 'Right. CT and MRI are both highly accurate in identifying the intimal flap and the extent of the dissection and involvement of major arteries, each with sensitivity and specificity >90%. CT is the imaging method most often used because scanners are near emergency rooms and it is rapid; the ECG without ischemia also helps distinguish dissection from myocardial infarction.'
      },
      b: {
        ok: false,
        text: 'No. Exercise stress testing has no place in a patient with sudden tearing pain and a widened mediastinum. The diagnosis of aortic dissection is established urgently by echocardiography, CT or MRI.'
      },
      c: {
        ok: false,
        text: 'No. Sudden very severe tearing pain that migrates, a pulse deficit and a widened superior mediastinum are the presentation of acute aortic dissection. It needs urgent imaging, not reassurance.'
      }
    };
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
      fb.textContent = r.text;
    });
  }

  Site.ready(() => {
    initEtiology();
    initRepair();
    initScreening();
    initDissect();
    initCase();
  });
})();
