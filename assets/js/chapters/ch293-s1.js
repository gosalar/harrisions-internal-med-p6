/* Page widgets for ch293-s1 — Chronic Venous Disease and Lymphedema.
   Each widget is guarded and touches only its own mount. */
(function () {
  'use strict';

  /* ------------------------------------------- name the vein by its caliber */
  function initVeinSize() {
    const root = document.querySelector('#w-vein-size .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="vs-mm">Vein diameter (mm)</label>' +
            '<output id="vs-mm-out" for="vs-mm">2.0 mm</output>' +
            '<input id="vs-mm" type="range" min="0.2" max="6" step="0.1" value="2">' +
          '</div>' +
          '<p class="w-note">Drag the slider to the caliber you saw. The classes cut at 1 mm and 3 mm.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="vs-cat" id="vs-cat">Reticular vein</span>' +
          '<p class="w-note" id="vs-why" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>';

    const inp = root.querySelector('#vs-mm');
    const out = root.querySelector('#vs-mm-out');
    const cat = root.querySelector('#vs-cat');
    const why = root.querySelector('#vs-why');
    if (!inp || !out || !cat || !why) return;

    function update() {
      let mm = Number(inp.value);
      if (!isFinite(mm)) mm = 2;
      mm = Math.max(0.2, Math.min(6, mm));
      out.textContent = mm.toFixed(1) + ' mm';
      if (mm < 1) {
        cat.textContent = 'Telangiectasia (spider vein)';
        why.textContent = 'Small, dilated vein <1 mm in diameter, located near the skin surface; forms blue, purple or red linear, branching or spider-web patterns.';
      } else if (mm < 3) {
        cat.textContent = 'Reticular vein';
        why.textContent = 'Dilated intradermal vein, blue-green, 1–3 mm in diameter, that does not protrude from the skin surface.';
      } else {
        cat.textContent = 'Varicose vein';
        why.textContent = 'Dilated, bulging, tortuous superficial vein measuring at least 3 mm in diameter.';
      }
    }
    inp.addEventListener('input', update);
    update();
  }

  /* --------------------------------- sorter: causes of leg swelling / ulcers */
  function initSwellingSorter() {
    const root = document.querySelector('#w-leg-swelling .w-body');
    if (!root) return;
    const CATS = [
      { key: 'b', label: 'Bilateral swelling' },
      { key: 'u', label: 'Unilateral swelling' },
      { key: 'o', label: 'Cause of leg ulcers' }
    ];
    const ITEMS = [
      { n: 'Congestive heart failure', c: 'b' },
      { n: 'Hypoalbuminemia (nephrotic syndrome, severe hepatic disease)', c: 'b' },
      { n: 'Myxedema from hypothyroidism', c: 'b' },
      { n: 'Dihydropyridine calcium channel blockers', c: 'b' },
      { n: 'Thiazolidinediones', c: 'b' },
      { n: 'Pretibial myxedema of Graves’ disease', c: 'b' },
      { n: 'Ruptured leg muscles', c: 'u' },
      { n: 'Popliteal cyst', c: 'u' },
      { n: 'Cellulitis', c: 'u' },
      { n: 'Hematoma after trauma', c: 'u' },
      { n: 'Severe peripheral artery disease', c: 'o' },
      { n: 'Diabetic neuropathy', c: 'o' },
      { n: 'Skin cancer', c: 'o' },
      { n: 'Hydroxyurea (rare complication)', c: 'o' }
    ];
    const WHY = {
      b: 'Bilateral leg swelling occurs in congestive heart failure, hypoalbuminemia secondary to nephrotic syndrome or severe hepatic disease, myxedema caused by hypothyroidism or pretibial myxedema associated with Graves’ disease, and with drugs such as dihydropyridine calcium channel blockers and thiazolidinediones.',
      u: 'Unilateral causes include ruptured leg muscles, hematomas secondary to trauma and popliteal cysts; cellulitis may cause erythema and swelling of the affected limb.',
      o: 'Leg ulcers may be caused by severe peripheral artery disease and chronic limb threatening ischemia; neuropathies, particularly those associated with diabetes; and less commonly, skin cancer, vasculitis, or rarely as a complication of hydroxyurea.'
    };
    let i = 0, score = 0;

    function render() {
      const item = ITEMS[i];
      root.innerHTML =
        '<p class="lead-label">Card ' + (i + 1) + ' of ' + ITEMS.length + ' · score ' + score + '</p>' +
        '<div class="ls-item"><span class="ls-name">' + item.n + '</span>' +
          '<div class="ls-btns" role="group" aria-label="Sort this cause">' +
            CATS.map((c) => '<button class="btn" type="button" data-cat="' + c.key + '">' + c.label + '</button>').join('') +
          '</div>' +
          '<span class="ls-fb" id="ls-fb" aria-live="polite"></span>' +
        '</div>' +
        '<div style="margin-top:10px"><button class="btn primary" type="button" id="ls-next" hidden>Next</button></div>';

      const fb = root.querySelector('#ls-fb');
      const next = root.querySelector('#ls-next');
      root.querySelectorAll('button[data-cat]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = b.dataset.cat === item.c;
          if (ok) score += 1;
          fb.className = 'ls-fb ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? 'Correct — ' : 'Not this one — it belongs to ') + WHY[item.c];
          root.querySelectorAll('button[data-cat]').forEach((x) => { x.disabled = true; });
          next.hidden = false;
          next.focus();
          root.querySelector('.lead-label').textContent = 'Card ' + (i + 1) + ' of ' + ITEMS.length + ' · score ' + score;
        });
      });
      next.addEventListener('click', () => {
        i += 1;
        if (i < ITEMS.length) {
          render();
          const first = root.querySelector('button[data-cat]');
          if (first) first.focus();
        } else {
          root.innerHTML =
            '<div class="w-out" aria-live="polite"><span class="w-big">' + score + ' / ' + ITEMS.length + '</span>' +
            '<p class="w-note">Bilateral causes are systemic or drug-related; unilateral causes are local; and the ulcer causes are arterial, neuropathic, malignant, vasculitic or drug-induced. Venous ulcers sit near the malleoli.</p>' +
            '<button class="btn primary" type="button" id="ls-again">Start again</button></div>';
          const again = root.querySelector('#ls-again');
          if (again) {
            again.addEventListener('click', () => {
              i = 0; score = 0; render();
              const first = root.querySelector('button[data-cat]');
              if (first) first.focus();
            });
            again.focus();
          }
        }
      });
    }
    render();
  }

  /* ------------------------------------------------- build a CEAP code */
  function initCeap() {
    const root = document.querySelector('#w-ceap .w-body');
    if (!root) return;
    const OPTS = {
      c: [['C0', 'No visible or palpable signs of venous disease'], ['C1', 'Telangiectasias or reticular veins'], ['C2', 'Varicose veins'], ['C2r', 'Recurrent varicose veins'], ['C3', 'Edema'], ['C4a', 'Pigmentation or eczema'], ['C4b', 'Lipodermatosclerosis or atrophie blanche'], ['C4c', 'Corona phlebectatica'], ['C5', 'Healed venous ulcer'], ['C6', 'Active venous ulcer'], ['C6r', 'Recurrent active venous ulcer']],
      e: [['Ep', 'Primary'], ['Es', 'Secondary'], ['Esi', 'Secondary – intravenous'], ['Ese', 'Secondary – extravenous'], ['Ec', 'Congenital'], ['En', 'No cause identified']],
      a: [['As', 'Superficial'], ['Ap', 'Perforator'], ['Ad', 'Deep'], ['An', 'No venous anatomic location identified']],
      p: [['Pr', 'Reflux'], ['Po', 'Obstruction'], ['Pr,o', 'Reflux and obstruction'], ['Pn', 'No pathophysiology identified']]
    };
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          ['c', 'e', 'a', 'p'].map((k, idx) => {
            const names = ['Clinical (C)', 'Etiologic (E)', 'Anatomic (A)', 'Pathophysiologic (P)'];
            return '<div class="w-field"><label for="ceap-' + k + '">' + names[idx] + '</label>' +
              '<select class="w-select" id="ceap-' + k + '">' +
              OPTS[k].map((o) => '<option value="' + o[0] + '"' + (o[0] === { c: 'C2', e: 'Ep', a: 'As', p: 'Pr' }[k] ? ' selected' : '') + '>' + o[0] + ' — ' + o[1] + '</option>').join('') +
              '</select></div>';
          }).join('') +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="ceap-code">C2,Ep,As,Pr</span>' +
          '<p class="w-note" id="ceap-read"></p>' +
        '</div>' +
      '</div>';

    const sels = ['c', 'e', 'a', 'p'].map((k) => root.querySelector('#ceap-' + k));
    const code = root.querySelector('#ceap-code');
    const read = root.querySelector('#ceap-read');
    if (sels.some((s) => !s) || !code || !read) return;

    function update() {
      const parts = sels.map((s) => s.value);
      code.textContent = parts.join(',');
      const desc = sels.map((s, idx) => {
        const found = OPTS[['c', 'e', 'a', 'p'][idx]].find((o) => o[0] === s.value);
        return found ? found[0] + ' ' + found[1] : '';
      });
      read.textContent = desc.join(' · ');
    }
    sels.forEach((s) => s.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------- choose the compression grade */
  function initCompression() {
    const root = document.querySelector('#w-compression .w-body');
    if (!root) return;
    const SCEN = [
      { k: 'simple', t: 'Simple varicose veins, no edema or ulcer (CEAP C2)', p: '20–30 mmHg', n: 'Suitable for most patients with simple varicose veins; higher pressures may be required when edema or ulcers appear.' },
      { k: 'c3', t: 'Varicose veins with edema or skin changes (CEAP C3–C4)', p: 'Higher than 20–30 mmHg may be required', n: 'Higher pressures may be required for patients with varicose veins and manifestations of venous insufficiency such as edema and ulcers. Graded compression therapy (stockings or multilayered compression bandages) is the standard of care for advanced chronic venous insufficiency, CEAP C3–C6.' },
      { k: 'ulcer', t: 'Active venous ulcer (CEAP C6)', p: '30–40 mmHg', n: 'Graduated compression stockings of 30–40 mmHg are more effective than lesser grades for healing venous ulcers. Low-adherent absorbent dressings go under the multilayered bandage or garment.' },
      { k: 'thigh', t: 'Varicose veins or edema extending to the thigh', p: 'Thigh-length stockings or panty hose', n: 'The length of stocking depends on the distribution of edema. Calf-length stockings are tolerated better by most patients, but thigh-length stockings or panty hose should be considered when varicose veins or edema extend to the thigh.' }
    ];
    root.innerHTML =
      '<div class="w-field"><label for="cmp-scen">Clinical scenario</label>' +
        '<select class="w-select" id="cmp-scen">' +
        SCEN.map((s, i) => '<option value="' + i + '"' + (i === 0 ? ' selected' : '') + '>' + s.t + '</option>').join('') +
        '</select></div>' +
      '<div class="w-out" aria-live="polite" style="margin-top:10px">' +
        '<span class="w-big" id="cmp-out">20–30 mmHg</span>' +
        '<p class="w-note" id="cmp-note"></p>' +
      '</div>' +
      '<p class="w-note">External compression counterbalances the hydrostatic pressure in the veins, but stockings are not curative and do not prevent progression of varicose veins.</p>';

    const sel = root.querySelector('#cmp-scen');
    const out = root.querySelector('#cmp-out');
    const note = root.querySelector('#cmp-note');
    if (!sel || !out || !note) return;
    function update() {
      const s = SCEN[Math.max(0, Math.min(SCEN.length - 1, Number(sel.value) || 0))];
      out.textContent = s.p;
      note.textContent = s.n;
    }
    sel.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------ stage the lymphedematous limb */
  function initLymphStage() {
    const root = document.querySelector('#w-lymph-stage .w-body');
    if (!root) return;
    const STAGES = [
      { k: '0', t: 'No swelling is evident, although lymph transport is impaired', s: 'Stage 0 (or Ia)', n: 'A latent or subclinical condition where swelling is not evident despite impaired lymph transport. It may exist for months or years before overt edema occurs.' },
      { k: '1', t: 'Swelling that subsides with limb elevation; pitting may occur', s: 'Stage I', n: 'Early accumulation of fluid relatively high in protein content that subsides with limb elevation. Pitting may occur. An increase in proliferating cells may also be seen.' },
      { k: '2', t: 'Elevation rarely reduces the swelling; pitting is manifest, later becoming variable', s: 'Stage II', n: 'Limb elevation alone rarely reduces tissue swelling, and pitting is manifest. Late in stage II, the limb may or may not pit as excess fat and fibrosis supervene.' },
      { k: '3', t: 'Non-pitting woody limb with acanthosis and warty overgrowths', s: 'Stage III', n: 'Lymphostatic elephantiasis where pitting can be absent and trophic skin changes such as acanthosis, further deposition of fat and fibrosis, and warty overgrowths have developed.' }
    ];
    root.innerHTML =
      '<div class="w-field"><label for="lym-scen">What you find on examination</label>' +
        '<select class="w-select" id="lym-scen">' +
        STAGES.map((s, i) => '<option value="' + i + '"' + (i === 0 ? ' selected' : '') + '>' + s.t + '</option>').join('') +
        '</select></div>' +
      '<div class="w-out" aria-live="polite" style="margin-top:10px">' +
        '<span class="w-big" id="lym-out">Stage 0 (or Ia)</span>' +
        '<p class="w-note" id="lym-note"></p>' +
      '</div>';

    const sel = root.querySelector('#lym-scen');
    const out = root.querySelector('#lym-out');
    const note = root.querySelector('#lym-note');
    if (!sel || !out || !note) return;
    function update() {
      const s = STAGES[Math.max(0, Math.min(STAGES.length - 1, Number(sel.value) || 0))];
      out.textContent = s.s;
      note.textContent = s.n;
    }
    sel.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------- case decisions */
  function initCase(boxId, fbId, replies) {
    const box = document.querySelector('#' + boxId);
    const fb = document.querySelector('#' + fbId);
    if (!box || !fb) return;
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
    initVeinSize();
    initSwellingSorter();
    initCeap();
    initCompression();
    initLymphStage();
    initCase('case-cvd-choices', 'case-cvd-feedback', {
      a: { ok: false, text: 'Ligation and stripping is still performed, but it carries up to 50% recurrence of varicose veins by 5 years and the risks of DVT, bleeding, hematoma, infection and nerve injury. Endovenous ablation techniques are generally favored over ligation and stripping.' },
      b: { ok: true, text: 'Right. Endovenous thermal or nonthermal ablation treats the incompetent great saphenous vein — for persistent symptoms, truncal incompetency and complications such as dermatitis, edema and ulcers — with 1-year occlusion rates around or above 90%.' },
      c: { ok: false, text: 'Compression alone will ease symptoms but is not curative and does not prevent progression. With persistent symptoms and great saphenous vein incompetency, ablative therapy is indicated.' }
    });
    initCase('case-lymph-choices', 'case-lymph-feedback', {
      a: { ok: false, text: 'No. Diuretics are contraindicated in lymphedema and may cause depletion of intravascular volume and metabolic abnormalities.' },
      b: { ok: true, text: 'Right. Comprehensive decongestive physiotherapy — manual lymphatic drainage followed by multilayered compression, then graduated compression garments — reduces limb volume, and meticulous skin care plus prophylactic antibiotics help prevent cellulitis and lymphangitis.' },
      c: { ok: false, text: 'No. Diuretics are contraindicated in lymphedema: they may cause depletion of intravascular volume and metabolic abnormalities. Decongestive physiotherapy with compression is the approach the book describes.' }
    });
  });
})();
