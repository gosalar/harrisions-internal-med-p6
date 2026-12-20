/* Chapter 291, section 2 — treatment of aortic dissection, occlusive disease and aortitis.
   Each widget is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------- acute dissection: drug and targets */
  function initDissection() {
    const root = document.querySelector('#w-dissection .w-body');
    if (!root) return;

    const qs = [
      {
        q: 'A 54-year-old with a type A dissection has a heart rate of 104/min and a blood pressure of 160/90 mmHg. Which drug comes first?',
        opts: ['Intravenous β-blocker', 'Intravenous hydralazine', 'Intravenous sodium nitroprusside alone', 'Oral ACE inhibitor'],
        a: 0,
        why: 'A parenteral β-blocker — propranolol, metoprolol or the short-acting esmolol — lowers contractility, rate and therefore shear stress. A dilator such as sodium nitroprusside is added afterwards if systolic pressure remains above the target; hydralazine alone is contraindicated.'
      },
      {
        q: 'Which heart rate is targeted once the β-blocker is running?',
        opts: ['<60 beats/min', '60–80 beats/min', '80–100 beats/min', '100–120 beats/min'],
        a: 1,
        why: 'The book targets 60–80 beats/min. Below 60 is not the stated target; 80–100 and 100–120 leave the heart beating faster and more forcefully than the dissection can tolerate.'
      },
      {
        q: 'The β-blocker is at target rate but systolic pressure is still 150 mmHg. What systolic pressure is the aim?',
        opts: ['≤100 mmHg', '≤110 mmHg', '≤120 mmHg', '≤140 mmHg'],
        a: 2,
        why: 'Add an intravenous dilator such as sodium nitroprusside if needed to lower systolic blood pressure to ≤120 mmHg. ≤140 mmHg leaves the pressure too high; ≤100 and ≤110 are lower than the book’s target and risk hypoperfusion.'
      },
      {
        q: 'A patient cannot receive a β-blocker or nitroprusside. Which intravenous agents may be used instead?',
        opts: ['Hydralazine and another direct vasodilator', 'Verapamil and diltiazem', 'Enalaprilat alone', 'Two other β-blockers'],
        a: 1,
        why: 'The calcium channel antagonists verapamil and diltiazem may be used intravenously if nitroprusside or β-adrenergic blockers cannot be employed. Hydralazine alone is contraindicated; enalaprilat is only considered as an addition to a β-blocker; two other β-blockers are not an alternative when β-blockers cannot be employed.'
      }
    ];

    const answers = qs.map(() => null);

    root.innerHTML =
      '<div id="dis-qs">' +
        qs.map((item, qi) =>
          '<div class="w-q" data-q="' + qi + '" style="margin-bottom:18px">' +
            '<p class="w-note" style="font-weight:650;color:var(--ink)"><b>Step ' + (qi + 1) + '.</b> ' + item.q + '</p>' +
            '<div class="w-choices" role="group" aria-label="Step ' + (qi + 1) + '">' +
              item.opts.map((o, oi) =>
                '<button type="button" data-opt="' + oi + '">' + o + '</button>'
              ).join('') +
            '</div>' +
            '<div class="w-feedback" aria-live="polite" hidden></div>' +
          '</div>'
        ).join('') +
      '</div>' +
      '<div class="meter" aria-hidden="true" style="margin:4px 0 12px"><i id="dis-meter" style="width:0%"></i></div>' +
      '<div class="w-out" aria-live="polite"><span class="w-big" id="dis-score">0</span> of 4 correct</div>';

    const blocks = Array.from(root.querySelectorAll('.w-q'));
    const meter = root.querySelector('#dis-meter');
    const score = root.querySelector('#dis-score');

    function paint() {
      const n = answers.filter((x) => x === true).length;
      if (score) score.textContent = String(n);
      if (meter) meter.style.width = (answers.filter((x) => x !== null).length / qs.length) * 100 + '%';
    }

    blocks.forEach((block, qi) => {
      const box = block.querySelector('.w-choices');
      const fb = block.querySelector('.w-feedback');
      if (!box || !fb) return;
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-opt]');
        if (!b) return;
        const oi = Number(b.dataset.opt);
        const correct = oi === qs[qi].a;
        answers[qi] = correct;
        Array.from(box.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (correct ? 'ok' : 'no');
        fb.textContent = (correct ? 'Correct. ' : 'Not quite. ') + qs[qi].why;
        paint();
      });
    });

    paint();
  }

  /* ------------------------------------------------- which aortitis? classifier */
  function initAortitis() {
    const root = document.querySelector('#w-aortitis .w-body');
    if (!root) return;

    const items = [
      {
        q: 'A 26-year-old woman of Asian descent has fever, malaise, weight loss, a high ESR and absent radial pulses.',
        opts: ['Takayasu arteritis', 'Giant cell arteritis', 'IgG4-related aortitis', 'Syphilitic aortitis'],
        a: 0,
        why: 'Takayasu arteritis is most prevalent in young females of Asian descent, and the acute stage brings fever, malaise and weight loss with a raised ESR. Occlusion of the large arteries off the aorta is why it is called pulseless disease.'
      },
      {
        q: 'A 76-year-old woman with polymyalgia rheumatica is found to have obstruction of the temporal and ophthalmic arteries.',
        opts: ['Takayasu arteritis', 'Isolated aortitis', 'Giant cell arteritis', 'Infective aortitis'],
        a: 2,
        why: 'Giant cell arteritis occurs in older individuals, affects women more often than men, and is frequently associated with polymyalgia rheumatica. Obstruction of the temporal and ophthalmic arteries is an important complication.'
      },
      {
        q: 'A middle-aged man has aortitis with retroperitoneal fibrosis and hydronephrosis; serum IgG4 is elevated.',
        opts: ['Rheumatic aortitis', 'IgG4-related aortitis', 'Mycotic aortitis', 'Takayasu arteritis'],
        a: 1,
        why: 'IgG4-related aortitis is associated with retroperitoneal fibrosis and hydronephrosis, affects men more than women and typically occurs in middle age. The raised serum IgG4 supports but does not establish the diagnosis.'
      },
      {
        q: 'An elderly man has fever, sepsis and back pain after a diarrheal illness; blood cultures grow Staphylococcus and CT shows a suprarenal saccular aneurysm.',
        opts: ['Syphilitic aortitis', 'Giant cell arteritis', 'Isolated aortitis', 'Infective (mycotic) aortitis'],
        a: 3,
        why: 'Bacteria infect the aorta at sites of atherosclerotic plaque, proteases degrade collagen, and a saccular mycotic aneurysm forms with a predilection for the suprarenal abdominal aorta. Blood cultures are positive in the majority.'
      },
      {
        q: 'A 60-year-old man has linear calcification of the ascending aorta and a positive FTA-ABS.',
        opts: ['Syphilitic aortitis', 'IgG4-related aortitis', 'Takayasu arteritis', 'Rheumatic aortitis'],
        a: 0,
        why: 'Syphilitic aortitis usually affects the proximal ascending aorta and aortic root, 15–30 years after infection, and destruction of collagen and elastic tissue gives the characteristic linear calcification. Diagnosis is by RPR, VDRL or FTA-ABS.'
      },
      {
        q: 'A man with long-standing ankylosing spondylitis develops aortic regurgitation and a conduction abnormality.',
        opts: ['Infective aortitis', 'Rheumatic aortitis', 'Giant cell arteritis', 'Isolated aortitis'],
        a: 1,
        why: 'Ankylosing spondylitis — an HLA-B27–associated spondyloarthropathy — may be associated with aortitis of the ascending aorta, extending to the sinuses of Valsalva and adjacent myocardium, with aneurysm, aortic regurgitation and conduction system involvement.'
      },
      {
        q: 'A patient has adventitial and periaortic inflammation with thickening of the aortic wall, an abdominal aortic aneurysm and idiopathic retroperitoneal fibrosis.',
        opts: ['Takayasu arteritis', 'Syphilitic aortitis', 'Isolated aortitis', 'IgG4-related aortitis'],
        a: 2,
        why: 'Isolated abdominal aortitis is characterized by adventitial and periaortic inflammation with thickening of the aortic wall, associated with abdominal aortic aneurysms and idiopathic retroperitoneal fibrosis.'
      }
    ];

    let i = 0;
    let score = 0;

    function render() {
      const item = items[i];
      root.innerHTML =
        '<p class="w-note" style="font-weight:650;color:var(--ink)">Case ' + (i + 1) + ' of ' + items.length + '</p>' +
        '<p style="margin:4px 0 12px">' + item.q + '</p>' +
        '<div class="w-choices" id="aor-opts" role="group" aria-label="Choose the diagnosis">' +
          item.opts.map((o, oi) => '<button type="button" data-opt="' + oi + '">' + o + '</button>').join('') +
        '</div>' +
        '<div class="w-feedback" id="aor-fb" aria-live="polite" hidden></div>' +
        '<div style="margin-top:12px"><button class="btn primary" type="button" id="aor-next" hidden>Next case</button></div>';

      const box = root.querySelector('#aor-opts');
      const fb = root.querySelector('#aor-fb');
      const next = root.querySelector('#aor-next');
      if (!box || !fb || !next) return;

      box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-opt]');
        if (!b) return;
        const oi = Number(b.dataset.opt);
        const correct = oi === item.a;
        if (correct) score += 1;
        Array.from(box.querySelectorAll('button')).forEach((x) => {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (correct ? 'ok' : 'no');
        fb.textContent = (correct ? 'Correct. ' : 'Not quite. ') + item.why;
        next.hidden = false;
      });

      next.addEventListener('click', () => {
        if (i < items.length - 1) {
          i += 1;
          render();
        } else {
          root.innerHTML =
            '<div class="w-out" aria-live="polite"><span class="w-big">' + score + '</span> of ' + items.length + ' correct</div>' +
            '<p class="w-note">Each subtype has its own age group, site and serology. Read the clue — young woman with absent pulses, older woman with polymyalgia rheumatica, middle-aged man with retroperitoneal fibrosis, febrile man with positive cultures, linear calcification of the ascending aorta — and the treatment follows.</p>' +
            '<div style="margin-top:12px"><button class="btn primary" type="button" id="aor-restart">Try again</button></div>';
          const again = root.querySelector('#aor-restart');
          if (again) again.addEventListener('click', () => { i = 0; score = 0; render(); });
        }
      });
    }

    render();
  }

  /* -------------------------------------------------------- type B case decision */
  function initCase() {
    const box = document.querySelector('#case-choices');
    const fb = document.querySelector('#case-feedback');
    if (!box || !fb) return;
    const replies = {
      a: { ok: false, text: 'No. The dissection has become complicated: the false lumen is propagating and the pain continues despite a heart rate of 64 and systolic pressure of 118. Medical therapy alone is for uncomplicated, stable type B dissection.' },
      b: { ok: true, text: 'Right. Thoracic endovascular aortic repair with an endoluminal stent graft is indicated for complicated type B dissections — propagation, compromise of major aortic branches, impending rupture, or continued pain.' },
      c: { ok: false, text: 'No. Hydralazine is a direct vasodilator; isolated use is contraindicated because it can increase hydraulic shear and heart rate and may propagate the dissection.' },
      d: { ok: false, text: 'Not first. Surgical correction is indicated for complicated type B dissection, particularly if endovascular repair is not feasible. Here endovascular repair is the indicated option.' }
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
    initDissection();
    initAortitis();
    initCase();
  });
})();
