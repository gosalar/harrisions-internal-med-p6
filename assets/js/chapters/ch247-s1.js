/* Chapter 247 · Electrocardiography: page widgets.
   Every part is guarded and touches only its own mount. */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, lo, hi, dflt) => {
    v = Number(v);
    if (!isFinite(v)) v = dflt;
    return Math.max(lo, Math.min(hi, v));
  };
  const mount = (id) => document.querySelector('#' + id + ' .w-body');
  const signed = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

  /* ---------------------------------------------------------- generic sorter */
  function sorter(id, cfg) {
    const root = mount(id);
    if (!root) return;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">' + cfg.intro + '</p>' +
      '<div class="so-list">' +
      cfg.items.map((it, i) =>
        '<div class="so-item" data-i="' + i + '">' +
          '<p class="so-q">' + it.q + '</p>' +
          '<label class="so-lab" for="' + id + '-sel-' + i + '">' + esc(cfg.label) + '</label> ' +
          '<select class="w-select" id="' + id + '-sel-' + i + '">' +
            '<option value="">Choose…</option>' +
            cfg.cats.map((c, k) => '<option value="' + k + '">' + esc(c) + '</option>').join('') +
          '</select>' +
          '<p class="so-res" hidden></p>' +
        '</div>').join('') +
      '</div>' +
      '<div class="so-foot"><span class="so-score" aria-live="polite">0 of ' + cfg.items.length + ' correct</span>' +
      '<button type="button" class="btn so-reset">Start again</button></div>';
    const items = Array.from(root.querySelectorAll('.so-item'));
    const score = root.querySelector('.so-score');
    const reset = root.querySelector('.so-reset');
    if (!score || !reset) return;
    const state = items.map(() => null);
    const paint = () => {
      const done = state.filter((s) => s !== null).length;
      const ok = state.filter((s) => s === true).length;
      score.textContent = ok + ' of ' + cfg.items.length + ' correct' + (done === cfg.items.length ? ' · finished' : '');
    };
    items.forEach((el, i) => {
      const sel = el.querySelector('select');
      const res = el.querySelector('.so-res');
      if (!sel || !res) return;
      sel.addEventListener('change', () => {
        if (sel.value === '') { state[i] = null; el.className = 'so-item'; res.hidden = true; paint(); return; }
        const pick = Number(sel.value);
        const it = cfg.items[i];
        const good = pick === it.a;
        state[i] = good;
        el.className = 'so-item ' + (good ? 'ok' : 'no');
        res.hidden = false;
        res.innerHTML = (good ? '<b>✓ Correct.</b> ' : '<b>✕ Not quite.</b> It is ' + esc(cfg.cats[it.a]) + '. ') + it.why;
        paint();
      });
    });
    reset.addEventListener('click', () => {
      items.forEach((el, i) => {
        const sel = el.querySelector('select');
        const res = el.querySelector('.so-res');
        if (sel) sel.value = '';
        if (res) res.hidden = true;
        el.className = 'so-item';
        state[i] = null;
      });
      paint();
    });
  }

  /* ------------------------------------------------- lead polarity from angle */
  function initPolarity() {
    const root = mount('w-polarity');
    if (!root) return;
    const leads = [
      { n: 'I', a: 0 }, { n: 'II', a: 60 }, { n: 'III', a: 120 },
      { n: 'aVR', a: -150 }, { n: 'aVL', a: -30 }, { n: 'aVF', a: 90 }
    ];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="pol-ang">Mean depolarization vector (frontal plane)</label>' +
          '<output for="pol-ang" id="pol-ang-out">+70°</output>' +
          '<input id="pol-ang" type="range" min="-180" max="180" step="5" value="70"></div>' +
          '<p class="w-note">0° points to the patient’s left (the positive pole of lead I); +90° points down (aVF). The normal ECG of Figure 247-7 has a mean QRS axis of about +70°.</p>' +
          '<div class="w-out" aria-live="polite"><span class="w-big" id="pol-cls">Normal axis</span>' +
          '<p class="w-note" id="pol-why" style="margin:4px 0 0"></p></div>' +
        '</div>' +
        '<div>' +
          '<svg class="w-svg" viewBox="0 0 260 260" role="img" aria-label="Hexaxial diagram with the mean vector drawn at the chosen angle">' +
            '<circle cx="130" cy="130" r="100" fill="none" stroke="var(--line-strong)" stroke-width="2"></circle>' +
            leads.map((l) => {
              const r = l.a * Math.PI / 180;
              const x1 = 130 - Math.cos(r) * 100, y1 = 130 - Math.sin(r) * 100;
              const x2 = 130 + Math.cos(r) * 100, y2 = 130 + Math.sin(r) * 100;
              const tx = 130 + Math.cos(r) * 118, ty = 130 + Math.sin(r) * 118 + 6;
              return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="var(--line-strong)" stroke-width="1.5" stroke-dasharray="4 4"></line>' +
                '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink-soft)">' + l.n + '</text>';
            }).join('') +
            '<line id="pol-vec" x1="130" y1="130" x2="200" y2="130" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"></line>' +
            '<circle id="pol-head" cx="200" cy="130" r="7" fill="var(--accent)"></circle>' +
            '<circle cx="130" cy="130" r="5" fill="var(--ink)"></circle>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="pol-table" id="pol-table"></div>';
    const inp = root.querySelector('#pol-ang');
    const out = root.querySelector('#pol-ang-out');
    const cls = root.querySelector('#pol-cls');
    const why = root.querySelector('#pol-why');
    const vec = root.querySelector('#pol-vec');
    const head = root.querySelector('#pol-head');
    const tab = root.querySelector('#pol-table');
    if (!inp || !out || !cls || !why || !vec || !head || !tab) return;
    const norm = (d) => { while (d > 180) d -= 360; while (d <= -180) d += 360; return d; };
    function update() {
      const ang = clamp(inp.value, -180, 180, 70);
      out.textContent = signed(ang) + '°';
      const r = ang * Math.PI / 180;
      const x = 130 + Math.cos(r) * 84, y = 130 + Math.sin(r) * 84;
      vec.setAttribute('x2', x.toFixed(1)); vec.setAttribute('y2', y.toFixed(1));
      head.setAttribute('cx', x.toFixed(1)); head.setAttribute('cy', y.toFixed(1));
      tab.innerHTML = leads.map((l) => {
        const d = Math.abs(norm(ang - l.a));
        let sym, txt;
        if (d >= 80 && d <= 100) { sym = '◆'; txt = 'biphasic (about 90° to the lead)'; }
        else if (d < 80) { sym = '▲'; txt = 'positive (upright)'; }
        else { sym = '▼'; txt = 'negative'; }
        return '<div class="pol-row"><b>' + l.n + '</b><span aria-hidden="true">' + sym + '</span><span>' + txt + '</span></div>';
      }).join('');
      let c, t;
      if (ang >= -30 && ang <= 100) { c = 'Normal axis'; t = 'Normally the QRS axis ranges from −30° to +100°.'; }
      else if (ang < -30 && ang >= -90) { c = 'Left axis deviation'; t = 'More negative than −30°: left ventricular hypertrophy, left anterior fascicular block (more negative than −45°), inferior infarction, or a normal variant.'; }
      else if (ang > 100) { c = 'Right axis deviation'; t = 'More positive than +90 to +100°: right ventricular overload, lateral infarction, dextrocardia, left pneumothorax, left posterior fascicular block (more rightward than +110–120°), arm-electrode reversal, or a normal variant in children and young adults.'; }
      else { c = 'Extreme axis deviation'; t = 'The sector between −90° and 180° on the hexaxial diagram of Figure 247-4.'; }
      cls.textContent = c;
      why.textContent = t;
    }
    inp.addEventListener('input', update);
    update();
  }

  /* --------------------------------------------------------- rate from RR */
  function initRate() {
    const root = mount('w-rate');
    if (!root) return;
    const U = 10, X0 = 20;
    let grid = '';
    for (let i = 0; i <= 52; i++) {
      const x = X0 + i * U;
      grid += '<line x1="' + x + '" y1="10" x2="' + x + '" y2="130" stroke="var(--line)" stroke-width="' + (i % 5 === 0 ? 1.4 : 0.5) + '"></line>';
    }
    for (let j = 0; j <= 12; j++) {
      const y = 10 + j * 10;
      grid += '<line x1="' + X0 + '" y1="' + y + '" x2="' + (X0 + 520) + '" y2="' + y + '" stroke="var(--line)" stroke-width="' + (j % 5 === 0 ? 1.4 : 0.5) + '"></line>';
    }
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="rt-mm">R–R interval (small squares)</label>' +
          '<output for="rt-mm" id="rt-mm-out">20 mm</output>' +
          '<input id="rt-mm" type="range" min="8" max="42" step="1" value="20"></div>' +
          '<p class="w-note">At 25 mm/s one small square (1 mm) is 40 ms and one large square (5 mm) is 200 ms.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite"><span class="w-big" id="rt-bpm">75</span> beats/min' +
          '<div class="w-note" id="rt-detail" style="margin-top:4px"></div>' +
        '</div>' +
      '</div>' +
      '<svg class="w-svg" viewBox="0 0 560 140" role="img" aria-label="Two R waves on ECG paper with the R to R interval bracketed">' +
        grid +
        '<path id="rt-trace" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>' +
        '<path id="rt-br" fill="none" stroke="var(--ink)" stroke-width="2.5" vector-effect="non-scaling-stroke"></path>' +
      '</svg>';
    const inp = root.querySelector('#rt-mm');
    const out = root.querySelector('#rt-mm-out');
    const bpm = root.querySelector('#rt-bpm');
    const det = root.querySelector('#rt-detail');
    const tr = root.querySelector('#rt-trace');
    const br = root.querySelector('#rt-br');
    if (!inp || !out || !bpm || !det || !tr || !br) return;
    const beat = (x) => ' L' + (x - 20) + ' 110 L' + (x - 12) + ' 110 L' + (x - 8) + ' 100 L' + (x - 4) + ' 110 L' + (x - 2) + ' 118 L' + x + ' 40 L' + (x + 3) + ' 122 L' + (x + 6) + ' 110 L' + (x + 16) + ' 110 L' + (x + 26) + ' 100 L' + (x + 36) + ' 110 L' + (x + 50) + ' 110';
    function update() {
      const mm = Math.round(clamp(inp.value, 8, 42, 20));
      out.textContent = mm + ' mm';
      const rate = Math.round(1500 / mm);
      bpm.textContent = String(rate);
      det.textContent = 'RR = ' + mm * 40 + ' ms = ' + (mm / 5).toFixed(1) + ' large squares. 1500 ÷ ' + mm + ' ≈ ' + rate + '; 300 ÷ ' + (mm / 5).toFixed(1) + ' ≈ ' + Math.round(300 / (mm / 5)) + '.';
      const x1 = X0 + 60, x2 = x1 + mm * U;
      tr.setAttribute('d', 'M' + X0 + ' 110' + beat(x1) + beat(x2) + ' L' + (X0 + 520) + ' 110');
      br.setAttribute('d', 'M' + x1 + ' 32 V20 H' + x2 + ' V32');
    }
    inp.addEventListener('input', update);
    update();
  }

  /* ----------------------------------------------------------- QTc calculator */
  function initQtc() {
    const root = mount('w-qtc');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="qt-qt">QT interval</label><output for="qt-qt" id="qt-qt-out">360 ms</output>' +
          '<input id="qt-qt" type="range" min="240" max="600" step="5" value="360"></div>' +
          '<div class="w-row"><label for="qt-hr">Heart rate</label><output for="qt-hr" id="qt-hr-out">75 beats/min</output>' +
          '<input id="qt-hr" type="range" min="40" max="180" step="1" value="75"></div>' +
          '<div class="w-choices" role="group" aria-label="Sex" id="qt-sex">' +
            '<button type="button" data-sex="m" aria-pressed="true">Man (limit 450 ms)</button>' +
            '<button type="button" data-sex="f" aria-pressed="false">Woman (limit 460 ms)</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div>Framingham QTc <span class="w-big" id="qt-fr">390</span> ms</div>' +
          '<div class="w-note" id="qt-sq" style="margin-top:4px"></div>' +
          '<div id="qt-verdict" style="font-weight:650;margin-top:6px"></div>' +
        '</div>' +
      '</div>' +
      '<p class="w-note">Framingham (ms): QTc = QT + 0.154 (1000 – RR). Classic “square root” formula: QTc = QT/√RR, with RR in seconds. The starting values are those of Figure 247-7.</p>';
    const qt = root.querySelector('#qt-qt');
    const hr = root.querySelector('#qt-hr');
    const qtOut = root.querySelector('#qt-qt-out');
    const hrOut = root.querySelector('#qt-hr-out');
    const fr = root.querySelector('#qt-fr');
    const sq = root.querySelector('#qt-sq');
    const ver = root.querySelector('#qt-verdict');
    const sexBox = root.querySelector('#qt-sex');
    if (!qt || !hr || !qtOut || !hrOut || !fr || !sq || !ver || !sexBox) return;
    let sex = 'm';
    function update() {
      const q = clamp(qt.value, 240, 600, 360);
      const rate = clamp(hr.value, 40, 180, 75);
      const rr = 60000 / rate;
      qtOut.textContent = q + ' ms';
      hrOut.textContent = rate + ' beats/min (RR ' + Math.round(rr) + ' ms)';
      const f = q + 0.154 * (1000 - rr);
      const s = q / Math.sqrt(rr / 1000);
      fr.textContent = String(Math.round(f));
      sq.textContent = 'Square-root QTc: ' + Math.round(s) + ' ms';
      const lim = sex === 'f' ? 460 : 450;
      ver.textContent = f > lim
        ? '▲ Above the proposed upper normal limit of ' + lim + ' ms.'
        : '✓ At or below the proposed upper normal limit of ' + lim + ' ms.';
    }
    qt.addEventListener('input', update);
    hr.addEventListener('input', update);
    sexBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-sex]');
      if (!b) return;
      sex = b.dataset.sex === 'f' ? 'f' : 'm';
      Array.from(sexBox.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
    update();
  }

  /* ------------------------------------------------------------ LVH voltage */
  function initLvh() {
    const root = mount('w-lvh');
    if (!root) return;
    const fields = [
      ['sv1', 'S wave in V1 (mm)', 14], ['rv5', 'R wave in V5 (mm)', 18], ['rv6', 'R wave in V6 (mm)', 12],
      ['ravl', 'R wave in aVL (mm)', 6], ['sv3', 'S wave in V3 (mm)', 10]
    ];
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          fields.map((f) =>
            '<div class="w-row"><label for="lv-' + f[0] + '">' + f[1] + '</label>' +
            '<input class="w-input" id="lv-' + f[0] + '" type="number" inputmode="decimal" min="0" max="60" step="1" value="' + f[2] + '" style="width:5.5em"></div>').join('') +
          '<div class="w-choices" role="group" aria-label="Sex" id="lv-sex">' +
            '<button type="button" data-sex="f" aria-pressed="false">Woman</button>' +
            '<button type="button" data-sex="m" aria-pressed="true">Man</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-out" aria-live="polite" id="lv-out"></div>' +
      '</div>' +
      '<p class="w-note">Enter the measured amplitudes in millimetres (1 mV = 10 mm).</p>';
    const get = (k) => root.querySelector('#lv-' + k);
    const out = root.querySelector('#lv-out');
    const sexBox = root.querySelector('#lv-sex');
    if (!out || !sexBox || fields.some((f) => !get(f[0]))) return;
    let sex = 'm';
    const val = (k) => clamp(get(k).value, 0, 60, 0);
    function update() {
      const a = val('sv1') + Math.max(val('rv5'), val('rv6'));
      const lim2 = sex === 'f' ? 20 : 28;
      const b = val('ravl') + val('sv3');
      const p1 = a > 35, p2 = b > lim2;
      out.innerHTML =
        '<div><b>S<sub>V1</sub> + (R<sub>V5</sub> or R<sub>V6</sub>)</b> = ' + a + ' mm (criterion &gt;35 mm): ' + (p1 ? '<b>▲ met</b>' : 'not met') + '</div>' +
        '<div style="margin-top:6px"><b>R<sub>aVL</sub> + S<sub>V3</sub></b> = ' + b + ' mm (criterion &gt;' + lim2 + ' mm in ' + (sex === 'f' ? 'women' : 'men') + '): ' + (p2 ? '<b>▲ met</b>' : 'not met') + '</div>' +
        '<p class="w-note" style="margin:8px 0 0">' + (p1 || p2
          ? 'A voltage criterion is met. Prominent precordial voltages are also a common normal variant, especially in athletic or young individuals, and the ECG is of limited utility in diagnosing ventricular enlargement.'
          : 'No voltage criterion is met. Sensitivity is low in middle-aged to older adults and may be decreased further in obese persons, smokers and with right bundle branch block.') + '</p>';
    }
    fields.forEach((f) => get(f[0]).addEventListener('input', update));
    sexBox.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-sex]');
      if (!b) return;
      sex = b.dataset.sex === 'f' ? 'f' : 'm';
      Array.from(sexBox.querySelectorAll('button')).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
    update();
  }

  /* ------------------------------------------------------ ST localizer */
  function initLocalize() {
    const root = mount('w-localize');
    if (!root) return;
    const names = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
    const st = {};
    names.forEach((n) => { st[n] = 0; });
    let rv = false;
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Tap a lead to cycle: no change → ST elevation (↑) → ST depression (↓).</p>' +
      '<div class="loc-grid" id="loc-grid">' +
      names.map((n) => '<button type="button" class="loc-btn" data-lead="' + n + '" data-state="0" aria-pressed="false" aria-label="Lead ' + n + ': no ST change"><b>' + n + '</b><span>–</span></button>').join('') +
      '</div>' +
      '<div class="w-choices" style="margin-top:10px"><button type="button" id="loc-rv" aria-pressed="false">ST elevation in right-sided chest leads (V3R–V6R)</button></div>' +
      '<div class="w-out" aria-live="polite" id="loc-out"></div>';
    const grid = root.querySelector('#loc-grid');
    const rvBtn = root.querySelector('#loc-rv');
    const out = root.querySelector('#loc-out');
    if (!grid || !rvBtn || !out) return;
    const up = (a) => a.some((n) => st[n] === 1);
    const down = (a) => a.some((n) => st[n] === 2);
    function update() {
      const lines = [];
      const ant = up(['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'I', 'aVL']);
      const inf = up(['II', 'III', 'aVF']);
      const postDep = down(['V1', 'V2', 'V3']);
      if (ant) lines.push('<b>Anterior wall</b> (including apical and lateral): ST elevations or increased T-wave positivity in one or more of V1–V6 and leads I and aVL. Look for reciprocal ST depressions in II, III and aVF.');
      if (inf) lines.push('<b>Inferior wall</b>: changes in leads II, III and aVF. Acute inferior (or posterolateral) infarcts may be associated with reciprocal ST depressions in V1 to V3.');
      if (postDep && !ant) lines.push('<b>“Posterior” wall?</b> Reciprocal ST depression in V1 to V3 may indirectly indicate posterior wall ischemia, almost always with lateral or inferior involvement, an ST-elevation “equivalent” acute coronary syndrome. Additional leads V7–V9 may show acute changes.');
      if (rv) lines.push('<b>Right ventricle</b>: acute right ventricular ischemia usually produces ST elevations in right-sided chest leads.');
      const depAny = down(['I', 'II', 'III', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']);
      if (st.aVR === 1 && depAny) lines.push('<b>Subendocardial pattern</b>: with ischemia confined primarily to the subendocardium, overlying leads show ST-segment depression, with ST elevation in lead aVR. Profound ST change in multiple leads usually indicates very severe ischemia.');
      if (!lines.length) {
        const any = names.some((n) => st[n] !== 0);
        lines.push(any ? 'This combination does not map onto one wall from the leads chosen. The ECG is usually more helpful in localizing ST elevation than non-ST elevation ischemia.' : 'No ST deviation entered. A single normal ECG does not exclude ischemia or even acute infarction.');
      }
      lines.push('<span class="w-note">ST elevation is not always ischemia: compare with Table 247-1 (pericarditis, early repolarization, LVH, LBBB and others).</span>');
      out.innerHTML = lines.map((l) => '<p style="margin:0 0 8px">' + l + '</p>').join('');
    }
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-lead]');
      if (!b) return;
      const n = b.dataset.lead;
      if (!(n in st)) return;
      st[n] = (st[n] + 1) % 3;
      const sym = ['–', '↑', '↓'][st[n]];
      const word = ['no ST change', 'ST elevation', 'ST depression'][st[n]];
      b.setAttribute('aria-pressed', st[n] ? 'true' : 'false');
      b.setAttribute('aria-label', 'Lead ' + n + ': ' + word);
      b.dataset.state = String(st[n]);
      const sp = b.querySelector('span');
      if (sp) sp.textContent = sym;
      update();
    });
    rvBtn.addEventListener('click', () => {
      rv = !rv;
      rvBtn.setAttribute('aria-pressed', rv ? 'true' : 'false');
      update();
    });
    update();
  }

  /* ------------------------------------------------- hyperkalemia sequence */
  function initHyperK() {
    const root = mount('w-hyperk');
    if (!root) return;
    const stages = [
      { t: 'Normal', d: 'Normal P wave, QRS complex and T wave.' },
      { t: 'Mild to moderate', d: 'Narrowing and peaking (“tenting”) of the T waves: the earliest change (Figure 247-14, leads V1 and V2).' },
      { t: 'Moderate to severe', d: 'Further elevation of extracellular K⁺ leads to AV conduction disturbances, diminution in P-wave amplitude (the P waves may disappear) and widening of the QRS interval.' },
      { t: 'Very severe', d: 'A slow sinusoidal “sine-wave” pattern (leads I and II in Figure 247-14) leads to cardiac arrest with asystole unless emergency therapy is given.' }
    ];
    const paths = [
      'M0 70 L14 70 Q22 54 30 70 L46 70 L50 74 L54 20 L60 88 L64 70 L84 70 Q100 40 116 70 L160 70',
      'M0 70 L14 70 Q22 54 30 70 L46 70 L50 74 L54 20 L60 88 L64 70 L74 70 L92 8 L110 70 L160 70',
      'M0 70 L22 70 L26 67 L30 70 L40 70 L46 76 L54 8 L66 104 L76 70 L84 70 L102 6 L120 70 L160 70',
      'M0 70 Q20 10 40 70 Q60 130 80 70 Q100 10 120 70 Q140 130 160 70'
    ];
    root.innerHTML =
      '<div class="w-row"><label for="hk-st">ECG severity of hyperkalemia</label><output for="hk-st" id="hk-out">Normal</output>' +
      '<input id="hk-st" type="range" min="0" max="3" step="1" value="0"></div>' +
      '<svg class="w-svg" viewBox="0 0 160 140" role="img" aria-label="Schematic ECG complex for the chosen stage of hyperkalemia">' +
        '<line x1="0" y1="70" x2="160" y2="70" stroke="var(--line)" stroke-width="1"></line>' +
        '<path id="hk-path" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>' +
      '</svg>' +
      '<div class="w-out" aria-live="polite" id="hk-txt"></div>' +
      '<p class="w-note">Schematic drawing for orientation only; the real tracings are in Figure 247-14.</p>';
    const inp = root.querySelector('#hk-st');
    const out = root.querySelector('#hk-out');
    const p = root.querySelector('#hk-path');
    const txt = root.querySelector('#hk-txt');
    if (!inp || !out || !p || !txt) return;
    function update() {
      const i = Math.round(clamp(inp.value, 0, 3, 0));
      out.textContent = stages[i].t;
      p.setAttribute('d', paths[i]);
      txt.innerHTML = '<b>' + esc(stages[i].t) + '.</b> ' + esc(stages[i].d);
    }
    inp.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------ 14-parameter checklist */
  function initChecklist() {
    const root = mount('w-checklist');
    if (!root) return;
    const P = [
      ['Standardization (calibration) and technical features', 'Including lead placement and artifacts. Standard calibration: 1 mV = 10 mm; sweep speed 25 mm/s. Reversal of the left and right arm electrodes can cause a spurious right axis deviation.'],
      ['Rhythm', 'The sinus P wave is positive in lead II and negative in aVR; retrograde P waves (negative in II, positive in aVR) point to a pacemaker low in either atrium or in the AV junction.'],
      ['Heart rate', 'Divide 300 by the number of large squares, or 1500 by the number of small squares, between consecutive R waves.'],
      ['PR interval/AV conduction', 'Normally 120–200 ms; it includes the physiologic delay imposed by the AV junction.'],
      ['QRS interval', 'Normally 100–110 ms or less. Complete bundle branch block is ≥120 ms; incomplete is about 110–120 ms.'],
      ['QT/QTc intervals', 'Framingham: QTc = QT + 0.154 (1000 – RR). Proposed upper limits: 460 ms in women, 450 ms in men.'],
      ['Mean QRS electrical axis', 'Normally −30° to +100°. Left anterior fascicular block: more negative than −45°; left posterior fascicular block: more rightward than +110–120°.'],
      ['P waves', 'Right atrial overload: amplitude ≥2.5 mm. Left atrial abnormality: biphasic P in V1 with a broad negative component, or a broad (≥120 ms), often notched P in the limb leads.'],
      ['QRS voltages', 'LVH: S in V1 + (R in V5 or V6) >35 mm; R in aVL + S in V3 >20 mm in women, >28 mm in men. Low voltage: ≤5 mm in the limb leads and/or ≤10 mm in the chest leads.'],
      ['Precordial R-wave progression', 'R waves grow and S waves shrink from V1 to V6; the transition zone (R ≈ S) is usually V3 or V4. Emphysema and acute right ventricular dilation can give slow R-wave progression.'],
      ['Abnormal Q waves', 'Infarction, but the differential also includes physiologic or positional variants, ventricular hypertrophy, noncoronary myocardial injury, hypertrophic cardiomyopathy and ventricular conduction disorders.'],
      ['ST segments', 'Elevation: ischemia/infarction and the mimics of Table 247-1. Depression: subendocardial ischemia, or ventricular hypertrophy, hypokalemia and digoxin mimicking it.'],
      ['T waves', 'Normally roughly concordant with the QRS (within about 45° in the frontal plane). Tall T waves: hyperacute ischemia, normal variants, hyperkalemia, cerebrovascular injury. Inversions: ischemia, hypertrophy, cardiomyopathies, myocarditis, takotsubo, intracranial bleeds, cardiac memory.'],
      ['U waves', 'Normally small, rounded, ≤1 mm and of the same polarity as the T wave. Prominent with hypokalemia or drugs (dofetilide, amiodarone, sotalol, quinidine) and a marker of susceptibility to torsades de pointes.']
    ];
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Work down the list as you would on a real tracing. Tick each parameter to see what the book tells you to look for.</p>' +
      '<div id="ck-list">' +
      P.map((p, i) =>
        '<div class="ck-item"><label class="w-check"><input type="checkbox" id="ck-' + i + '"><span><b>' + (i + 1) + '.</b> ' + esc(p[0]) + '</span></label>' +
        '<p class="ck-detail" id="ck-d-' + i + '" hidden>' + esc(p[1]) + '</p></div>').join('') +
      '</div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="ck-meter" style="width:0%"></i></div>' +
      '<div class="w-feedback" id="ck-fb" aria-live="polite" hidden></div>';
    const boxes = Array.from(root.querySelectorAll('input[type="checkbox"]'));
    const meter = root.querySelector('#ck-meter');
    const fb = root.querySelector('#ck-fb');
    if (!boxes.length || !meter || !fb) return;
    boxes.forEach((b, i) => b.addEventListener('change', () => {
      const d = root.querySelector('#ck-d-' + i);
      if (d) d.hidden = !b.checked;
      const n = boxes.filter((x) => x.checked).length;
      meter.style.width = (n / boxes.length * 100) + '%';
      fb.hidden = n === 0;
      fb.className = 'w-feedback ' + (n === boxes.length ? 'ok' : 'no');
      fb.textContent = n === boxes.length
        ? 'All 14 parameters covered. Comparison with any previous ECGs is invaluable.'
        : n + ' of 14 parameters covered. Many mistakes in ECG interpretation are errors of omission.';
    }));
  }

  /* ------------------------------------------------------------- sorters */
  function initSorters() {
    sorter('w-axis-sort', {
      intro: 'Decide whether each cause shifts the QRS axis to the left (more negative than −30°) or to the right.',
      label: 'Axis shift:',
      cats: ['Left axis deviation', 'Right axis deviation'],
      items: [
        { q: 'Inferior myocardial infarction', a: 0, why: 'Left axis deviation is more commonly associated with left ventricular hypertrophy, left anterior fascicular block or inferior myocardial infarction.' },
        { q: 'Reversal of the left and right arm electrodes', a: 1, why: 'A spurious cause of right axis deviation.' },
        { q: 'Left anterior fascicular block', a: 0, why: 'A block in the anterior fascicle of the left bundle system.' },
        { q: 'Left pneumothorax', a: 1, why: 'One of the conditions listed with right axis deviation.' },
        { q: 'Left ventricular hypertrophy', a: 0, why: 'Listed with left axis deviation (which may also occur as a normal variant).' },
        { q: 'Acute or chronic right ventricular overload', a: 1, why: 'Right ventricular overload (acute or chronic) shifts the axis rightward.' },
        { q: 'Dextrocardia', a: 1, why: 'Listed among the conditions that cause right axis deviation.' },
        { q: 'Lateral infarction', a: 1, why: 'Listed with right axis deviation, together with left posterior fascicular block.' }
      ]
    });
    sorter('w-bbb-sort', {
      intro: 'Name the pattern from its description.',
      label: 'Pattern:',
      cats: ['Right bundle branch block', 'Left bundle branch block (or its pacing look-alike)', 'Left anterior fascicular block', 'Left posterior fascicular block', 'Preexcitation (Wolff-Parkinson-White)', 'Brugada pattern'],
      items: [
        { q: 'Terminal QRS vector to the right and anteriorly: rSR′ in V1 and qRS in V6.', a: 0, why: 'The QRS vector is oriented toward the region where depolarization is delayed.' },
        { q: 'Wide, predominantly negative QS complexes in V1 and entirely positive R complexes in V6; septal activation runs right to left.', a: 1, why: 'Left bundle branch block alters both early and later phases of ventricular depolarization.' },
        { q: 'A sharp spike followed by an LBBB-like waveform after electronic right ventricular pacing.', a: 1, why: 'The pattern is identical to left bundle branch block because of the relative delay in left ventricular activation.' },
        { q: 'QRS duration barely prolonged, frontal axis more negative than −45°.', a: 2, why: 'Probably the most common cause of marked left axis deviation in adults.' },
        { q: 'Axis more rightward than +110–120°, extremely rare as an isolated finding.', a: 3, why: 'Other factors causing right axis deviation must be excluded first.' },
        { q: 'Wide QRS due to ventricular activation through a bypass tract.', a: 4, why: 'Prolonged QRS does not always mean conduction delay; preexcitation is the exception (Chap. 256).' },
        { q: 'RBBB-like morphology with ST elevations in the right chest leads.', a: 5, why: 'A distinctive abnormality simulating right bundle branch block (Chap. 262).' }
      ]
    });
    sorter('w-st-sort', {
      intro: 'Each item is a cause of ST-segment elevation from Table 247-1 (above). Choose the heading of the table it sits under.',
      label: 'Table row:',
      cats: ['Myocardial ischemia/infarction', 'Acute pericarditis', 'Normal variants', 'Other (rarer)', 'Other (rarer): under Nonischemic myocardial injury'],
      items: [
        { q: 'Prinzmetal’s syndrome (noninfarction transmural ischemia)', a: 0, why: 'Reversible transmural ischemia can cause transient ST elevation without Q waves.' },
        { q: 'Takotsubo syndrome or coronary dissection', a: 0, why: 'Acute myocardial infarction due to nonatherosclerotic causes.' },
        { q: 'Benign “early repolarization” pattern', a: 2, why: 'A normal variant, as are LVH and LBBB (usually localized to V1–V2 or V3).' },
        { q: 'Left ventricular hypertrophy or left bundle branch block, in V1–V2 or V3', a: 2, why: 'Listed under normal variants; ST elevation and tall T waves are common in V1 and V2 without ischemia.' },
        { q: 'Acute pulmonary embolism', a: 3, why: 'Listed under “Other (rarer)”, usually localized to V1–V2 or V3.' },
        { q: 'Hyperkalemia or hypercalcemia', a: 3, why: 'Both are under “Other (rarer)”, usually localized to V1–V2 or V3.' },
        { q: 'Hypothermia with J (Osborn) waves', a: 3, why: 'Listed under “Other (rarer)”.' },
        { q: 'Class 1C antiarrhythmic drugs or transient DC cardioversion', a: 3, why: 'Both are under “Other (rarer)”.' },
        { q: 'Myocarditis syndromes (infectious and noninfectious)', a: 4, why: 'Listed under Nonischemic myocardial injury (itself within Other (rarer)), together with tumor invading the left ventricle and trauma to the ventricles.' },
        { q: 'Left ventricular motion abnormality or aneurysm after myocardial infarction', a: 0, why: 'Persistent ST elevation for weeks after a Q-wave infarct usually correlates with a severe wall motion disorder.' },
        { q: 'Acute pericarditis', a: 1, why: 'A cause of ST elevation that simulates acute ischemia/infarction.' }
      ]
    });
    sorter('w-metab-sort', {
      intro: 'Match each ECG clue to the metabolic disturbance or drug effect.',
      label: 'Cause:',
      cats: ['Hyperkalemia', 'Hypokalemia', 'Hypocalcemia', 'Hypercalcemia', 'Systemic hypothermia', 'Subarachnoid hemorrhage (intracranial bleed)', 'Digitalis effect', 'Tricyclic antidepressant overdose'],
      items: [
        { q: 'Narrowing and peaking (“tenting”) of the T waves as the earliest change.', a: 0, why: 'Later come AV conduction disturbance, small P waves, a wide QRS, then a sine-wave pattern and asystole.' },
        { q: 'Prolonged ventricular repolarization with prominent U waves.', a: 1, why: 'Prominent repolarization prolongation, particularly if due to hypokalemia, indicates susceptibility to torsades de pointes.' },
        { q: 'QT prolonged through the ST-segment portion (QT 480 ms, QTc 500 ms in Figure 247-16).', a: 2, why: 'Hypocalcemia typically prolongs the QT interval (ST portion).' },
        { q: 'Abbreviated ST segment with a shortened QT (QT 260 ms, QTc 350 ms in Figure 247-16).', a: 3, why: 'Hypercalcemia shortens the QT interval.' },
        { q: 'Distinctive convex elevation of the J point (Osborn wave) with bradycardia.', a: 4, why: 'Systemic hypothermia also prolongs repolarization.' },
        { q: 'Marked QT prolongation with deep, wide T-wave inversions (“CVA T-wave” pattern).', a: 5, why: 'Seen with intracranial bleeds, particularly subarachnoid hemorrhage.' },
        { q: 'Shortened QT with characteristic “scooping” of the ST–T-wave complex.', a: 6, why: 'Digitalis glycosides also shorten the QT interval.' },
        { q: 'Sinus tachycardia with both QRS and QT prolongation.', a: 7, why: 'Described under Figure 247-15 for tricyclic antidepressant overdose.' }
      ]
    });
  }

  Site.ready(() => {
    initPolarity();
    initRate();
    initQtc();
    initLvh();
    initLocalize();
    initHyperK();
    initChecklist();
    initSorters();
  });
})();
