/* Chapter 244 · Basic Biology of the Cardiovascular System: page widgets.
   Every widget guards its own mount and touches nothing else. */
(function () {
  'use strict';

  const clamp = (v, lo, hi, dflt) => {
    const n = Number(v);
    if (!isFinite(n)) return dflt;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------------------------
     Generic "sort each item" widget: one item at a time, tap a category,
     get the book's reasoning, finish with a score.
  ------------------------------------------------------------------ */
  function matcher(id, cfg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    root.innerHTML =
      '<p class="w-note mx-intro"></p>' +
      '<div class="mx-stat" aria-live="polite"></div>' +
      '<div class="mx-card" role="group" aria-label="Item to sort"></div>' +
      '<div class="w-choices mx-cats" role="group" aria-label="Choose a category"></div>' +
      '<div class="w-feedback" aria-live="polite" hidden></div>' +
      '<div class="mx-nav"><button class="btn primary" type="button" hidden>Next item</button></div>';

    const intro = root.querySelector('.mx-intro');
    const stat = root.querySelector('.mx-stat');
    const card = root.querySelector('.mx-card');
    const cats = root.querySelector('.mx-cats');
    const fb = root.querySelector('.w-feedback');
    const nav = root.querySelector('.mx-nav button');
    if (!intro || !stat || !card || !cats || !fb || !nav) return;
    intro.textContent = cfg.intro;

    const buttons = cfg.cats.map((label, ci) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.textContent = label;
      b.addEventListener('click', () => pick(ci, b));
      cats.appendChild(b);
      return b;
    });

    function show() {
      answered = false;
      fb.hidden = true;
      fb.className = 'w-feedback';
      nav.hidden = true;
      cats.hidden = false;
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      const it = cfg.items[idx];
      card.innerHTML = it.t;
      stat.textContent = 'Item ' + (idx + 1) + ' of ' + cfg.items.length + ' · score ' + score;
    }

    function pick(ci, btn) {
      if (answered) return;
      answered = true;
      const it = cfg.items[idx];
      const ok = ci === it.c;
      if (ok) score += 1;
      buttons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✕ Not quite.</b> Answer: ' + cfg.cats[it.c] + '. ') + it.why;
      stat.textContent = 'Item ' + (idx + 1) + ' of ' + cfg.items.length + ' · score ' + score;
      nav.textContent = idx + 1 < cfg.items.length ? 'Next item' : 'See result';
      nav.hidden = false;
    }

    nav.addEventListener('click', () => {
      if (idx + 1 < cfg.items.length) {
        idx += 1;
        show();
      } else {
        finish();
      }
    });

    function finish() {
      cats.hidden = true;
      nav.hidden = true;
      fb.hidden = true;
      stat.textContent = 'Finished';
      card.innerHTML = '';
      const p = document.createElement('p');
      p.innerHTML = '<b>' + score + ' of ' + cfg.items.length + '.</b> ' +
        (score === cfg.items.length ? 'Every item sorted correctly.' : 'Re-run it and aim to explain each placement from the text above.');
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'btn primary';
      again.textContent = 'Start again';
      again.addEventListener('click', () => { idx = 0; score = 0; show(); });
      card.appendChild(p);
      card.appendChild(again);
    }

    show();
  }

  /* ------------------------------------------------------------------
     Origin of cardiovascular cells
  ------------------------------------------------------------------ */
  function initOrigin() {
    matcher('w-origin', {
      intro: 'Tap the embryonic source of each cell population or structure. Use the text above.',
      cats: ['Neural crest', 'Second heart field', 'Lateral plate mesoderm', 'Proepicardial organ', 'Sinus venosus', 'AV canal'],
      items: [
        { t: 'Smooth-muscle cells in the <b>tunica media of the aortic arch</b>', c: 0, why: 'Smooth-muscle cells of the aortic arch, the ductus arteriosus and the carotid arteries all derive from neural crest.' },
        { t: 'Smooth-muscle cells of the <b>ductus arteriosus</b>', c: 0, why: 'The ductus arteriosus is one of the three neural-crest-derived smooth-muscle territories (with the aortic arch and carotids).' },
        { t: 'Smooth muscle of the <b>descending aorta</b>', c: 2, why: 'By contrast with the arch, smooth muscle within the descending aorta arises from lateral plate mesoderm.' },
        { t: 'Smooth muscle of the <b>proximal outflow tract</b>', c: 1, why: 'Smooth muscle of the proximal outflow tract arises from the second heart field.' },
        { t: 'Large portions of the <b>right ventricle and outflow tract</b>', c: 1, why: 'Second-heart-field cells add myocardium to the inflow and outflow poles; large portions of the RV and outflow tract and some atrial cells derive from it (Fig. 244-1E).' },
        { t: 'Smooth muscle of the <b>coronary arteries</b>', c: 3, why: 'Epicardial cells arise in the proepicardial organ, a derivative of the septum transversum; proepicardial cells contribute smooth muscle to the coronary arteries.' },
        { t: '<b>Cardiac fibroblasts</b> (some of them)', c: 3, why: 'Other cell types within the heart, such as fibroblasts, also can arise from the proepicardium.' },
        { t: 'The <b>sinoatrial node</b>', c: 4, why: 'Precursors within the sinus venosus give rise to the SA node.' },
        { t: 'The <b>atrioventricular node</b>', c: 5, why: 'Precursors within the AV canal mature into the heterogeneous cell types that compose the AV node.' }
      ]
    });
  }

  /* ------------------------------------------------------------------
     Vascular tone: constrict or relax
  ------------------------------------------------------------------ */
  function initTone() {
    matcher('w-tone', {
      intro: 'Does each signal constrict or relax vascular smooth muscle? Decide, then read the book’s reason.',
      cats: ['Vasoconstriction', 'Vasorelaxation'],
      items: [
        { t: 'Norepinephrine on postjunctional <b>α<sub>1</sub></b> receptors in <b>large arteries</b>', c: 0, why: 'In most vessels norepinephrine activates α<sub>1</sub> receptors in large arteries, leading to vasoconstriction.' },
        { t: 'Norepinephrine on <b>α<sub>2</sub></b> receptors in <b>small arteries and arterioles</b>', c: 0, why: 'α<sub>2</sub> receptors in small arteries and arterioles also lead to vasoconstriction.' },
        { t: 'A <b>β agonist</b> acting on vascular <b>β<sub>2</sub>-adrenergic</b> receptors', c: 1, why: 'Most vessels express β<sub>2</sub> receptors and respond to β agonists by cyclic AMP–dependent relaxation.' },
        { t: 'Acetylcholine on muscarinic receptors of the <b>vascular smooth-muscle cell</b>', c: 0, why: 'Binding to muscarinic receptors on vascular smooth-muscle cells causes vasoconstriction.' },
        { t: 'Acetylcholine on muscarinic receptors of the <b>endothelial cell</b>', c: 1, why: 'Acetylcholine acting on endothelial cells causes NO-dependent vasorelaxation.' },
        { t: 'NO released by a <b>nitrergic neuron</b>', c: 1, why: 'Nitrergic neurons release NO, which relaxes vascular smooth-muscle cells via cyclic GMP–dependent and –independent mechanisms.' },
        { t: '<b>Endothelin</b> produced by endothelial cells', c: 0, why: 'Endothelial cells also produce potent vasoconstrictor substances such as endothelin.' },
        { t: '<b>IP<sub>3</sub></b> binding sarcoplasmic reticulum receptors', c: 0, why: 'IP<sub>3</sub> binds specific SR receptors to increase calcium efflux from this storage pool into the cytoplasm, so contraction increases.' },
        { t: 'Calcium acting on <b>myosin light chain kinase</b> via calmodulin', c: 0, why: 'This augments myosin ATPase activity and enhances contraction.' },
        { t: 'Activity of <b>myosin light chain phosphatase</b>', c: 1, why: 'Myosin light chain phosphatase reduces myosin ATPase activity and contractile force.' }
      ]
    });
  }

  /* ------------------------------------------------------------------
     Determinants of stroke volume
  ------------------------------------------------------------------ */
  function initSv() {
    matcher('w-sv-sort', {
      intro: 'Which determinant of stroke volume does each change act on first? Use Table 244-2 as your key.',
      cats: ['Preload', 'Afterload', 'Contractility'],
      items: [
        { t: 'A moderate <b>reduction of blood volume</b> (hypovolemia)', c: 0, why: 'Blood volume is a preload determinant (Table 244-2, I.A). A depressed ejection fraction and cardiac output can then occur with normal ventricular function.' },
        { t: '<b>Venoconstriction</b> during exercise', c: 0, why: 'Venous tone changes the distribution of blood volume and so the preload; with hyperventilation and muscle pumping it augments venous return and filling.' },
        { t: 'Loss of the <b>atrial contribution</b> to ventricular contraction', c: 0, why: 'Atrial contraction is listed under ventricular preload; the book notes it can be tolerated without a fall in resting cardiac output because compensatory mechanisms take over.' },
        { t: 'Vasoconstriction that raises <b>arterial pressure</b>', c: 1, why: 'Systemic vascular resistance is an afterload determinant. Higher arterial pressure augments afterload, opposes fibre shortening and reduces stroke volume.' },
        { t: 'A <b>dilated left ventricle</b> at the same aortic pressure', c: 1, why: 'By Laplace’s law wall tension rises with radius, so afterload on a dilated ventricle exceeds that on a normal-sized one.' },
        { t: 'A <b>hypertrophied ventricle</b> at the same pressure and diastolic volume', c: 1, why: 'Wall thickness is in the denominator of Laplace’s law, so afterload on a hypertrophied ventricle is lower than on a normal chamber.' },
        { t: 'Arterial stiffness with <b>aging or disease</b>', c: 1, why: 'Elasticity of the arterial tree is an afterload determinant; arterial stiffness increases left ventricular afterload and portends a poor outcome.' },
        { t: 'Rising <b>circulating catecholamines</b>', c: 2, why: 'Circulating catecholamines and adrenergic nerve activity raise contractility (initially; later it becomes depressed, footnote b of Table 244-2).' },
        { t: '<b>Digitalis glycosides</b>', c: 2, why: 'Digitalis glycosides and β-adrenergic agonists are positive inotropic stimuli that increase cytoplasmic [Ca<sup>2+</sup>].' },
        { t: '<b>Myocardial ischemia</b> or <b>fibrosis</b>', c: 2, why: 'Both are listed among the determinants that depress contractility (arrow ↓ in Table 244-2).' }
      ]
    });
  }

  /* ------------------------------------------------------------------
     Excitation-contraction coupling: put the events in order
  ------------------------------------------------------------------ */
  function initEc() {
    const root = document.querySelector('#w-ec-seq .w-body');
    if (!root) return;
    const steps = [
      { t: 'Depolarizing current spreads across the sarcolemma and deep into the cell along the T tubules', why: 'The resting interior is –80 to –100 mV; the action potential has four phases and penetrates via the T tubular system.' },
      { t: 'Slow inward current through sarcolemmal L-type Ca<sup>2+</sup> channels (plateau, phase 2)', why: 'The quantity of Ca<sup>2+</sup> entering is modest and insufficient to fully activate contraction on its own.' },
      { t: 'Ca<sup>2+</sup>-induced Ca<sup>2+</sup> release: the SR ryanodine receptor (RyR<sub>2</sub>) opens', why: 'The small entering current triggers substantial Ca<sup>2+</sup> release from the SR.' },
      { t: 'Ca<sup>2+</sup> binds troponin C, exposing the actin cross-bridge interaction sites', why: 'Ca<sup>2+</sup> binding produces conformational changes in tropomyosin, relieving the inhibition of contraction.' },
      { t: 'Cross-bridge cycling: actin slides along myosin and the muscle shortens or develops tension', why: 'ATPase activity, activated by Ca<sup>2+</sup>, supplies the energy for the repetitive myosin-head and actin interaction.' },
      { t: 'During repolarization SERCA<sub>2A</sub> pumps Ca<sup>2+</sup> into the SR and the Na<sup>+</sup>/Ca<sup>2+</sup> exchanger extrudes Ca<sup>2+</sup>', why: 'Uptake against a gradient is ATP-dependent; Ca<sup>2+</sup> is stored in the SR bound to calsequestrin.' },
      { t: 'Cytoplasmic [Ca<sup>2+</sup>] falls, the troponin–tropomyosin complex inhibits actomyosin again, and the muscle relaxes', why: 'Relaxation follows once [Ca<sup>2+</sup>] drops below the critical level for cross-bridge cycling.' }
    ];
    // fixed scramble so the order is not given away
    const order = [4, 0, 6, 2, 5, 1, 3];

    root.innerHTML =
      '<p class="w-note">Tap the events of one beat in the order they happen. Each correct tap adds the book’s reason.</p>' +
      '<ol class="steps ec-done" aria-label="Your sequence"></ol>' +
      '<div class="w-choices ec-pool" role="group" aria-label="Events still to place"></div>' +
      '<div class="w-feedback" aria-live="polite" hidden></div>' +
      '<div class="ec-nav"><button class="btn" type="button">Reset</button></div>';
    const done = root.querySelector('.ec-done');
    const pool = root.querySelector('.ec-pool');
    const fb = root.querySelector('.w-feedback');
    const reset = root.querySelector('.ec-nav button');
    if (!done || !pool || !fb || !reset) return;
    let next = 0;

    function build() {
      next = 0;
      done.innerHTML = '';
      pool.innerHTML = '';
      fb.hidden = true;
      order.forEach((si) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = steps[si].t;
        b.addEventListener('click', () => tap(si, b));
        pool.appendChild(b);
      });
    }

    function tap(si, b) {
      fb.hidden = false;
      if (si === next) {
        const li = document.createElement('li');
        li.innerHTML = '<b>' + steps[si].t + '</b>' + steps[si].why;
        done.appendChild(li);
        b.remove();
        next += 1;
        if (next === steps.length) {
          fb.className = 'w-feedback ok';
          fb.innerHTML = '<b>✓ Complete.</b> The membrane, T tubules and SR transmit the action potential, release and then re-accumulate Ca<sup>2+</sup>, and so control the cyclic contraction and relaxation of heart muscle.';
        } else {
          fb.className = 'w-feedback ok';
          fb.innerHTML = '<b>✓ Yes.</b> Next, what follows that?';
        }
      } else {
        fb.className = 'w-feedback no';
        fb.innerHTML = '<b>✕ Not the next event.</b> Ask what must already have happened before that step can occur.';
      }
    }

    reset.addEventListener('click', build);
    build();
  }

  /* ------------------------------------------------------------------
     Laplace's law: wall tension = pressure x radius / wall thickness
  ------------------------------------------------------------------ */
  function initLaplace() {
    const root = document.querySelector('#w-laplace .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="lp-p">Intracavitary pressure</label><output id="lp-p-out" for="lp-p">100%</output>' +
            '<input id="lp-p" type="range" min="50" max="200" step="5" value="100"></div>' +
          '<div class="w-row"><label for="lp-r">Ventricular radius</label><output id="lp-r-out" for="lp-r">100%</output>' +
            '<input id="lp-r" type="range" min="60" max="160" step="5" value="100"></div>' +
          '<div class="w-row"><label for="lp-h">Wall thickness</label><output id="lp-h-out" for="lp-h">100%</output>' +
            '<input id="lp-h" type="range" min="60" max="200" step="5" value="100"></div>' +
          '<p class="w-note">All three are relative to a normal ventricle (100%). Values are illustrative; the relationship is the book’s.</p>' +
          '<div class="w-choices lp-presets" role="group" aria-label="Presets">' +
            '<button type="button" data-p="100" data-r="100" data-h="100">Normal</button>' +
            '<button type="button" data-p="100" data-r="135" data-h="100">Dilated ventricle</button>' +
            '<button type="button" data-p="100" data-r="100" data-h="150">Hypertrophied ventricle</button>' +
            '<button type="button" data-p="160" data-r="100" data-h="100">Higher aortic pressure</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div class="w-note">Wall tension (afterload) = pressure × radius ÷ wall thickness</div>' +
          '<span class="w-big" id="lp-t">100%</span> of normal' +
          '<div id="lp-cat" style="font-weight:650;margin-top:2px">Afterload at the normal level</div>' +
          '<div class="meter" aria-hidden="true" style="margin:8px 0"><i id="lp-m" style="width:50%"></i></div>' +
          '<p class="w-note" id="lp-why" style="margin:4px 0 0"></p>' +
        '</div>' +
      '</div>';
    const ip = root.querySelector('#lp-p');
    const ir = root.querySelector('#lp-r');
    const ih = root.querySelector('#lp-h');
    const op = root.querySelector('#lp-p-out');
    const or = root.querySelector('#lp-r-out');
    const oh = root.querySelector('#lp-h-out');
    const big = root.querySelector('#lp-t');
    const cat = root.querySelector('#lp-cat');
    const why = root.querySelector('#lp-why');
    const meter = root.querySelector('#lp-m');
    const presets = root.querySelector('.lp-presets');
    if (!ip || !ir || !ih || !op || !or || !oh || !big || !cat || !why || !meter || !presets) return;

    function update() {
      const p = clamp(ip.value, 50, 200, 100);
      const r = clamp(ir.value, 60, 160, 100);
      const h = clamp(ih.value, 60, 200, 100);
      op.textContent = p + '%';
      or.textContent = r + '%';
      oh.textContent = h + '%';
      const t = (p * r) / (h * 100) * 100;
      big.textContent = Math.round(t) + '%';
      meter.style.width = Math.max(0, Math.min(100, t / 3)) + '%';
      if (t > 105) {
        cat.textContent = 'Afterload above normal';
        why.textContent = 'Greater wall tension opposes fibre shortening, so at the same preload and contractility stroke volume falls. A dilated ventricle at the same aortic pressure has the higher afterload.';
      } else if (t < 95) {
        cat.textContent = 'Afterload below normal';
        why.textContent = 'Less tension to develop during ejection. At the same aortic pressure and diastolic volume the afterload on a hypertrophied ventricle is lower than on a normal chamber; vasodilators likewise lower afterload and cardiac output rises.';
      } else {
        cat.textContent = 'Afterload at the normal level';
        why.textContent = 'Change a slider or choose a preset to see which factor moves the tension.';
      }
    }
    [ip, ir, ih].forEach((el) => el.addEventListener('input', update));
    presets.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-p]');
      if (!b) return;
      ip.value = b.dataset.p;
      ir.value = b.dataset.r;
      ih.value = b.dataset.h;
      update();
    });
    update();
  }

  /* ------------------------------------------------------------------
     Ejection fraction from EDV and ESV
  ------------------------------------------------------------------ */
  function initEf() {
    const root = document.querySelector('#w-ef .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="ef-edv">End-diastolic volume (mL/m²)</label><output id="ef-edv-out" for="ef-edv">75</output>' +
            '<input id="ef-edv" type="range" min="30" max="200" step="1" value="75"></div>' +
          '<div class="w-row"><label for="ef-esv">End-systolic volume (mL/m²)</label><output id="ef-esv-out" for="ef-esv">25</output>' +
            '<input id="ef-esv" type="range" min="5" max="180" step="1" value="25"></div>' +
          '<div class="w-choices ef-presets" role="group" aria-label="Presets">' +
            '<button type="button" data-e="75" data-s="25">Book mean values</button>' +
            '<button type="button" data-e="140" data-s="95">Dilated, poor ejection</button>' +
            '<button type="button" data-e="50" data-s="15">Low filling (hypovolemia)</button>' +
          '</div>' +
          '<p class="w-note">The two presets after the first are illustrative numbers, not book data.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div class="w-note">Ejection fraction = stroke volume ÷ end-diastolic volume</div>' +
          '<span class="w-big" id="ef-ef">67%</span> EF' +
          '<div class="w-note" id="ef-sv" style="margin-top:2px">Stroke volume 50 mL/m²</div>' +
          '<ul id="ef-flags" style="margin:8px 0 0;padding-left:1.1em"></ul>' +
          '<p class="w-note" id="ef-why" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>';
    const ie = root.querySelector('#ef-edv');
    const is = root.querySelector('#ef-esv');
    const oe = root.querySelector('#ef-edv-out');
    const os = root.querySelector('#ef-esv-out');
    const big = root.querySelector('#ef-ef');
    const sv = root.querySelector('#ef-sv');
    const flags = root.querySelector('#ef-flags');
    const why = root.querySelector('#ef-why');
    const presets = root.querySelector('.ef-presets');
    if (!ie || !is || !oe || !os || !big || !sv || !flags || !why || !presets) return;

    const place = (v, mean, sd) => {
      if (v < mean - sd) return 'below';
      if (v > mean + sd) return 'above';
      return 'within';
    };

    function update() {
      const edv = clamp(ie.value, 30, 200, 75);
      let esv = clamp(is.value, 5, 180, 25);
      if (esv >= edv) { esv = edv - 1; is.value = String(esv); }
      oe.textContent = String(edv);
      os.textContent = String(esv);
      const stroke = edv - esv;
      const ef = edv > 0 ? (stroke / edv) * 100 : 0;
      big.textContent = ef.toFixed(0) + '%';
      sv.textContent = 'Stroke volume ' + stroke + ' mL/m²';
      const f1 = place(ef, 67, 8);
      const f2 = place(edv, 75, 20);
      const f3 = place(esv, 25, 7);
      flags.innerHTML =
        '<li>EF is ' + f1 + ' the printed 67 ± 8%</li>' +
        '<li>EDV is ' + f2 + ' the printed 75 ± 20 mL/m²</li>' +
        '<li>ESV is ' + f3 + ' the printed 25 ± 7 mL/m²</li>';
      if (f1 === 'below' && (f3 === 'above' || f2 === 'above')) {
        why.textContent = 'A low EF with raised ventricular volumes is the pattern of left ventricular systolic impairment. Stroke volume itself can stay normal, which is why EF is the more sensitive index.';
      } else if (f1 === 'below') {
        why.textContent = 'A depressed EF with small volumes can reflect reduced preload (as in hypovolemia) or raised afterload rather than failing muscle: these indices depend on loading conditions.';
      } else {
        why.textContent = 'Compare with the printed values; remember that loading conditions also move all three numbers.';
      }
    }
    [ie, is].forEach((el) => el.addEventListener('input', update));
    presets.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-e]');
      if (!b) return;
      ie.value = b.dataset.e;
      is.value = b.dataset.s;
      update();
    });
    update();
  }

  /* ------------------------------------------------------------------
     Cardiac fuel by metabolic state
  ------------------------------------------------------------------ */
  function initFuel() {
    const root = document.querySelector('#w-fuel .w-body');
    if (!root) return;
    const states = [
      { k: 'Fasted, resting', t: 'Circulating free fatty acids furnish most of the heart’s acetyl-CoA (~70%).' },
      { k: 'Fed (high glucose and insulin)', t: 'Glucose oxidation increases and FFA oxidation subsides.' },
      { k: 'More work, inotropes, hypoxia, mild ischemia', t: 'All enhance myocardial glucose uptake, production (glycogenolysis) and metabolism to pyruvate (glycolysis).' },
      { k: 'Exercise', t: 'Raises circulating lactate levels and myocardial utilization of acetyl-CoA.' },
      { k: 'β-adrenergic stimulation', t: 'Raises the circulating levels and metabolism of FFAs in favor of glucose.' },
      { k: 'Severe ischemia', t: 'Inhibits cytoplasmic pyruvate dehydrogenase, producing incomplete glucose metabolism to lactic acid (anaerobic glycolysis), which yields much less ATP per mole of glucose than aerobic metabolism.' },
      { k: 'Severe ischemia + adrenergic stimulation', t: 'High circulating FFAs reduce oxidative phosphorylation, myocardial ATP declines and contraction is impaired; FFA breakdown products may exert toxic or arrhythmogenic effects on cardiac cell membranes.' }
    ];
    root.innerHTML =
      '<p class="w-note">Pick a state, say first what you expect the heart to burn, then read what the book says.</p>' +
      '<div class="w-choices fu-states" role="group" aria-label="Metabolic state"></div>' +
      '<div class="w-out fu-out" aria-live="polite"><div class="fu-k" style="font-weight:650">No state chosen yet</div><p class="fu-t" style="margin:4px 0 0">Choose one above.</p></div>';
    const wrap = root.querySelector('.fu-states');
    const k = root.querySelector('.fu-k');
    const t = root.querySelector('.fu-t');
    if (!wrap || !k || !t) return;
    const btns = states.map((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.textContent = s.k;
      b.addEventListener('click', () => {
        btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        k.textContent = s.k;
        t.textContent = s.t;
      });
      wrap.appendChild(b);
      return b;
    });
  }

  Site.ready(() => {
    initOrigin();
    initTone();
    initSv();
    initEc();
    initLaplace();
    initEf();
    initFuel();
  });
})();
