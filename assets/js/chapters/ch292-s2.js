/* Page widgets for ch292-s2 — Arterial Diseases of the Extremities (2 of 2).
   Each part is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------- thoracic outlet manoeuvres */
  function initTos() {
    const root = document.querySelector('#w-tos .w-body');
    if (!root) return;

    const items = [
      {
        q: 'The affected arm is abducted by 90° and the shoulder is externally rotated.',
        key: 'a',
        why: 'That is the abduction and external rotation test. Along with the other manoeuvres it may precipitate symptoms, cause a subclavian artery bruit, and diminish arm pulses.'
      },
      {
        q: 'The neck is extended and the head is rotated to the side of the symptoms.',
        key: 'b',
        why: 'That is the scalene maneuver. It is one of several manoeuvres used to precipitate symptoms of arterial thoracic outlet compression.'
      },
      {
        q: 'The shoulders are rotated posteriorly.',
        key: 'c',
        why: 'That is the costoclavicular maneuver — posterior rotation of shoulders.'
      },
      {
        q: 'The arm is raised to 180°.',
        key: 'd',
        why: 'That is the hyperabduction maneuver — raising the arm 180°.'
      }
    ];
    const names = [
      ['a', 'Abduction and external rotation test'],
      ['b', 'Scalene manoeuvre'],
      ['c', 'Costoclavicular manoeuvre'],
      ['d', 'Hyperabduction manoeuvre']
    ];

    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Read the description, then choose the manoeuvre it names.</p>' +
      '<p id="tos-q" style="font-weight:600;margin:0 0 10px"></p>' +
      '<div class="w-choices" id="tos-choices" role="group" aria-label="Choose the manoeuvre">' +
        names.map(function (n) {
          return '<button type="button" data-choice="' + n[0] + '">' + n[1] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="w-feedback" id="tos-fb" aria-live="polite" hidden></div>' +
      '<p style="margin:12px 0 0"><button class="btn" type="button" id="tos-next">Next description</button> ' +
        '<span class="w-note" id="tos-score" style="margin-left:6px"></span></p>';

    const qEl = root.querySelector('#tos-q');
    const box = root.querySelector('#tos-choices');
    const fb = root.querySelector('#tos-fb');
    const next = root.querySelector('#tos-next');
    const score = root.querySelector('#tos-score');
    if (!qEl || !box || !fb || !next || !score) return;

    let i = 0;
    let right = 0;
    let answered = false;

    function show() {
      const it = items[i];
      qEl.textContent = it.q;
      fb.hidden = true;
      fb.textContent = '';
      answered = false;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.disabled = false;
      });
      score.textContent = 'Scenario ' + (i + 1) + ' of ' + items.length +
        (right ? ' · ' + right + ' correct' : '');
      next.textContent = i === items.length - 1 ? 'Start again' : 'Next description';
    }

    box.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-choice]');
      if (!b || answered) return;
      answered = true;
      const it = items[i];
      const ok = b.dataset.choice === it.key;
      if (ok) right += 1;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.why;
      score.textContent = 'Scenario ' + (i + 1) + ' of ' + items.length + ' · ' + right + ' correct';
    });

    next.addEventListener('click', function () {
      i = (i + 1) % items.length;
      if (i === 0) right = 0;
      show();
    });

    show();
  }

  /* -------------------------------------------------- popliteal aneurysm */
  function initPopliteal() {
    const root = document.querySelector('#w-popliteal .w-body');
    if (!root) return;

    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="pp-dia">Maximum diameter (cm)</label>' +
            '<output id="pp-dia-out" for="pp-dia">2.5 cm</output>' +
            '<input id="pp-dia" type="range" min="1" max="6" step="0.1" value="2.5">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="pp-sym"><span>Symptomatic — limb ischemia, or compression of the popliteal vein or peroneal nerve</span></label>' +
          '<p class="w-note">Repair is indicated for symptomatic aneurysms or when the diameter exceeds 2–3 cm, owing to the risk of thrombosis, embolism, or rupture.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="pp-verdict" style="font-size:1.6rem">At the threshold</span>' +
          '<div class="w-note" id="pp-why" style="margin-top:6px"></div>' +
        '</div>' +
      '</div>';

    const dia = root.querySelector('#pp-dia');
    const out = root.querySelector('#pp-dia-out');
    const sym = root.querySelector('#pp-sym');
    const verdict = root.querySelector('#pp-verdict');
    const why = root.querySelector('#pp-why');
    if (!dia || !out || !sym || !verdict || !why) return;

    function update() {
      let d = Number(dia.value);
      if (!isFinite(d)) d = 2.5;
      d = Math.max(1, Math.min(6, d));
      out.textContent = d.toFixed(1) + ' cm';
      if (sym.checked) {
        verdict.textContent = 'Repair indicated';
        why.textContent = 'A symptomatic aneurysm is repaired at any size — the symptoms here are limb ischemia, or compression of the adjacent popliteal vein or peroneal nerve.';
      } else if (d > 3) {
        verdict.textContent = 'Repair indicated';
        why.textContent = 'The diameter exceeds the book’s 2–3 cm threshold, so repair is indicated because of the risk of thrombosis, embolism or rupture.';
      } else if (d >= 2) {
        verdict.textContent = 'At the threshold';
        why.textContent = 'The book gives a 2–3 cm threshold and repairs when the diameter exceeds it. At ' + d.toFixed(1) + ' cm, weigh the risk of thrombosis, embolism or rupture with the operative risk.';
      } else {
        verdict.textContent = 'Below the threshold';
        why.textContent = 'At ' + d.toFixed(1) + ' cm the aneurysm is below the 2–3 cm size at which repair is indicated; it still needs follow-up, because thrombosis and embolism are the common presentation.';
      }
    }

    dia.addEventListener('input', update);
    sym.addEventListener('change', update);
    update();
  }

  /* ---------------------------------------- primary or secondary Raynaud */
  function initRaynaudSort() {
    const root = document.querySelector('#w-raynaud-sort .w-body');
    if (!root) return;

    const cases = [
      {
        q: 'A 25-year-old woman has had attacks since age 20: both hands turn white, then blue, then red after cold. Radial, ulnar and pedal pulses are normal, nailfold capillaroscopy is normal, and she takes no drugs.',
        answer: 'primary',
        why: 'Nothing secondary is present: over 50% of patients have the primary form, women about five times more often than men, presentation is usually between 20 and 40 years, and the examination is often entirely normal.'
      },
      {
        q: 'A 58-year-old male smoker has cold-induced pallor confined to one digit of the left foot.',
        answer: 'secondary',
        why: 'Atherosclerosis of the extremities is a common cause of Raynaud phenomenon in men aged >50 years, and cold-induced pallor in these disorders may be confined to one or two digits of the involved extremity.'
      },
      {
        q: 'A 44-year-old woman with systemic sclerosis has ischemic fingertip ulcers.',
        answer: 'secondary',
        why: 'Raynaud phenomenon occurs in 80–90% of patients with systemic sclerosis and may be the only symptom for many years; ischemic fingertip ulcers may progress to gangrene and autoamputation.'
      },
      {
        q: 'A 29-year-old man who smokes heavily has attacks in the fingers and toes.',
        answer: 'secondary',
        why: 'Thromboangiitis obliterans is an uncommon cause of Raynaud phenomenon but should be considered in young men, particularly those who are cigarette smokers.'
      },
      {
        q: 'A 37-year-old woman with a myeloproliferative disorder has cold-induced attacks in the fingers.',
        answer: 'secondary',
        why: 'Blood dyscrasias are associated with Raynaud phenomenon, and hyperviscosity syndromes that accompany myeloproliferative disorders should be considered in the initial evaluation.'
      },
      {
        q: 'A 40-year-old man who uses a chain saw every working day has attacks in both hands.',
        answer: 'secondary',
        why: 'Raynaud phenomenon occurs often in patients whose vocations require the use of vibrating hand tools, such as chain saws or jackhammers.'
      }
    ];

    root.innerHTML =
      '<p id="rs-q" style="font-weight:600;margin:0 0 10px"></p>' +
      '<div class="w-choices" id="rs-choices" role="group" aria-label="Primary or secondary Raynaud">' +
        '<button type="button" data-choice="primary">Primary</button>' +
        '<button type="button" data-choice="secondary">Secondary</button>' +
      '</div>' +
      '<div class="w-feedback" id="rs-fb" aria-live="polite" hidden></div>' +
      '<p style="margin:12px 0 0"><button class="btn" type="button" id="rs-next">Next patient</button> ' +
        '<span class="w-note" id="rs-score" style="margin-left:6px"></span></p>';

    const qEl = root.querySelector('#rs-q');
    const box = root.querySelector('#rs-choices');
    const fb = root.querySelector('#rs-fb');
    const next = root.querySelector('#rs-next');
    const score = root.querySelector('#rs-score');
    if (!qEl || !box || !fb || !next || !score) return;

    let i = 0;
    let right = 0;
    let answered = false;

    function show() {
      qEl.textContent = cases[i].q;
      fb.hidden = true;
      fb.textContent = '';
      answered = false;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', 'false');
      });
      score.textContent = 'Patient ' + (i + 1) + ' of ' + cases.length +
        (right ? ' · ' + right + ' correct' : '');
      next.textContent = i === cases.length - 1 ? 'Start again' : 'Next patient';
    }

    box.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-choice]');
      if (!b || answered) return;
      answered = true;
      const it = cases[i];
      const ok = b.dataset.choice === it.answer;
      if (ok) right += 1;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.why;
      score.textContent = 'Patient ' + (i + 1) + ' of ' + cases.length + ' · ' + right + ' correct';
    });

    next.addEventListener('click', function () {
      i = (i + 1) % cases.length;
      if (i === 0) right = 0;
      show();
    });

    show();
  }

  /* --------------------------------------- temperature-related disorders */
  function initColdSort() {
    const root = document.querySelector('#w-cold-sort .w-body');
    if (!root) return;

    const opts = [
      ['raynaud', 'Raynaud phenomenon'],
      ['acrocyanosis', 'Acrocyanosis'],
      ['livedo', 'Livedo reticularis'],
      ['pernio', 'Pernio'],
      ['erythro', 'Erythromelalgia'],
      ['frostbite', 'Frostbite']
    ];

    const cases = [
      {
        q: 'A 30-year-old woman: the fingers turn white, then blue, then bright red after cold exposure, and the colour returns on rewarming.',
        answer: 'raynaud',
        why: 'Episodic, well-demarcated blanching, cyanosis and rubor after cold and rewarming is the triphasic response of Raynaud phenomenon.'
      },
      {
        q: 'A young woman has persistent blue hands that extend proximally from the digits; the discoloration is not episodic, does not blanch, and the pulses are normal with moist palms.',
        answer: 'acrocyanosis',
        why: 'Acrocyanosis is persistent, not episodic, extends proximally from the digits, and blanching does not occur; pulses are normal and there is no ulceration or gangrene.'
      },
      {
        q: 'A symmetric, uniform, netlike reddish-blue mottling of both legs is more prominent after cold and improves with warming.',
        answer: 'livedo',
        why: 'That is the benign primary form of livedo reticularis: symmetric and uniform, more prominent after cold and improving with warming, in a patient who is usually asymptomatic.'
      },
      {
        q: 'Raised erythematous lesions on the toes in cold weather are itchy and burning, and one has blistered.',
        answer: 'pernio',
        why: 'Pernio is a vasculitic disorder associated with cold: raised erythematous lesions, pruritus and a burning sensation, which may blister and ulcerate.'
      },
      {
        q: 'Burning pain and erythema of the feet, worse in a warm environment and with dependency, relieved by cool air and elevation; the peripheral pulses are present.',
        answer: 'erythro',
        why: 'These are the features of erythromelalgia, distinguished from ischemia secondary to peripheral arterial disorders because the pulses are present.'
      },
      {
        q: 'After severe cold exposure the toes are white and waxy; after rewarming they become cyanotic and oedematous with superficial blisters.',
        answer: 'frostbite',
        why: 'Frostbite is tissue injury from freezing and vasoconstriction; superficial frostbite gives white waxy skin and, after rewarming, cyanosis and erythema, edema and superficial blisters.'
      }
    ];

    root.innerHTML =
      '<p id="cs-q" style="font-weight:600;margin:0 0 10px"></p>' +
      '<div class="w-choices" id="cs-choices" role="group" aria-label="Choose the disorder">' +
        opts.map(function (o) {
          return '<button type="button" data-choice="' + o[0] + '">' + o[1] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="w-feedback" id="cs-fb" aria-live="polite" hidden></div>' +
      '<p style="margin:12px 0 0"><button class="btn" type="button" id="cs-next">Next patient</button> ' +
        '<span class="w-note" id="cs-score" style="margin-left:6px"></span></p>';

    const qEl = root.querySelector('#cs-q');
    const box = root.querySelector('#cs-choices');
    const fb = root.querySelector('#cs-fb');
    const next = root.querySelector('#cs-next');
    const score = root.querySelector('#cs-score');
    if (!qEl || !box || !fb || !next || !score) return;

    let i = 0;
    let right = 0;
    let answered = false;

    function show() {
      qEl.textContent = cases[i].q;
      fb.hidden = true;
      fb.textContent = '';
      answered = false;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', 'false');
      });
      score.textContent = 'Patient ' + (i + 1) + ' of ' + cases.length +
        (right ? ' · ' + right + ' correct' : '');
      next.textContent = i === cases.length - 1 ? 'Start again' : 'Next patient';
    }

    box.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-choice]');
      if (!b || answered) return;
      answered = true;
      const it = cases[i];
      const ok = b.dataset.choice === it.answer;
      if (ok) right += 1;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.why;
      score.textContent = 'Patient ' + (i + 1) + ' of ' + cases.length + ' · ' + right + ' correct';
    });

    next.addEventListener('click', function () {
      i = (i + 1) % cases.length;
      if (i === 0) right = 0;
      show();
    });

    show();
  }

  /* -------------------------------------------------- fistula case */
  function initFistulaCase() {
    const box = document.querySelector('#fistula-choices');
    const fb = document.querySelector('#fistula-feedback');
    if (!box || !fb) return;

    const replies = {
      a: {
        ok: false,
        text: 'No. New communications frequently develop after ligation of the most obvious ones in congenital fistulas, which is why they are often difficult to treat.'
      },
      b: {
        ok: true,
        text: 'Right. Congenital arteriovenous fistulas are often difficult to treat because the communications may be numerous and extensive. Many of these lesions are best treated conservatively using elastic support hose to reduce the consequences of venous hypertension.'
      },
      c: {
        ok: false,
        text: 'No. Radiotherapy is listed among the modalities that may be involved in management, but it is not the first choice for an extensive congenital fistula with venous hypertension.'
      }
    };

    box.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-choice]');
      if (!b) return;
      const r = replies[b.dataset.choice];
      if (!r) return;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.text;
    });
  }

  Site.ready(function () {
    initTos();
    initPopliteal();
    initRaynaudSort();
    initColdSort();
    initFistulaCase();
  });
})();
