/* Widgets for ch260-s1: PVC origin, reassuring vs concerning ectopy, post-MI ICD, PVC burden. */
(function () {
  'use strict';

  const num = (v, lo, hi, dflt) => {
    let n = Number(v);
    if (!isFinite(n)) n = dflt;
    return Math.max(lo, Math.min(hi, n));
  };

  /* ------------------------------------------------ PVC origin from V1 + axis */
  function initOrigin() {
    const root = document.querySelector('#w-origin .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="or-v1">Lead V1: dominant deflection of the PVC</label></div>' +
          '<select id="or-v1" class="w-select">' +
            '<option value="S">Dominant S wave (left bundle branch block–like)</option>' +
            '<option value="R">Dominant R wave (right bundle branch block configuration)</option>' +
          '</select>' +
          '<div class="w-row" style="margin-top:12px"><label for="or-ax">Frontal plane axis: II, III and aVF</label></div>' +
          '<select id="or-ax" class="w-select">' +
            '<option value="inf">Positive in II, III, aVF (inferior axis)</option>' +
            '<option value="sup">Negative in II, III, aVF (superior axis)</option>' +
          '</select>' +
          '<p class="w-note">Set the two findings you read off the 12-lead ECG.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="or-side" style="font-weight:650"></div>' +
          '<p class="w-note" id="or-level" style="margin:6px 0 0"></p>' +
          '<p class="w-note" id="or-sub" style="margin:6px 0 0"></p>' +
        '</div>' +
      '</div>';
    const v1 = root.querySelector('#or-v1');
    const ax = root.querySelector('#or-ax');
    const side = root.querySelector('#or-side');
    const level = root.querySelector('#or-level');
    const sub = root.querySelector('#or-sub');
    if (!v1 || !ax || !side || !level || !sub) return;

    function update() {
      const s = v1.value === 'R' ? 'R' : 'S';
      const a = ax.value === 'sup' ? 'sup' : 'inf';
      side.textContent = s === 'S'
        ? 'Dominant S wave in V1 (left bundle branch block–like): originates from the right ventricle or interventricular septum.'
        : 'Dominant R wave in V1: originates from the left ventricle.';
      level.textContent = a === 'sup'
        ? 'Superior axis (negative in II, III, aVF): initial depolarization of the inferior wall (diaphragmatic aspect of the heart).'
        : 'Inferior axis (positive in II, III, aVF): an origin in the cranial aspect of the heart.';
      let t;
      if (s === 'S' && a === 'inf') {
        t = 'Most common ventricular arrhythmias that are not associated with structural heart disease have a left bundle branch block–like configuration. Idiopathic outflow tract arrhythmias, near the valve annuli, give exactly this pattern with an inferiorly directed frontal plane axis.';
      } else if (s === 'S') {
        t = 'Most common ventricular arrhythmias that are not associated with structural heart disease have a left bundle branch block–like configuration; the location of origin often suggests the nature of underlying heart disease.';
      } else if (a === 'sup') {
        t = 'PVCs with a right bundle branch block configuration are more likely to be associated with structural heart disease. In Figure 260-2, RBBB in V1 with a superiorly directed axis and negative V4–V6 was consistent with an origin in the posteromedial papillary muscle of the left ventricle.';
      } else {
        t = 'PVCs with a right bundle branch block configuration are more likely to be associated with structural heart disease.';
      }
      sub.textContent = t;
    }
    v1.addEventListener('change', update);
    ax.addEventListener('change', update);
    update();
  }

  /* --------------------------------------- reassuring vs concerning sorter */
  function initTriage() {
    const root = document.querySelector('#w-triage .w-body');
    if (!root) return;
    const items = [
      { t: 'Monomorphic NSVT at a rate of 150 beats/min', c: 'r', why: 'NSVT from a benign idiopathic source is usually monomorphic, with rates <200 beats/min.' },
      { t: 'NSVT that is polymorphic', c: 'c', why: 'Polymorphic NSVT is uncommon and should prompt concern and careful evaluation for underlying disease or genetic syndromes associated with sudden death.' },
      { t: 'NSVT whose first beat occurs before the peak of the T wave (“short-coupled”)', c: 'c', why: 'Short-coupled NSVT is uncommon and should prompt concern and careful evaluation.' },
      { t: 'PVCs from the outflow tract: left bundle branch block–like with an inferior axis', c: 'r', why: 'Idiopathic ventricular arrhythmias frequently originate from the outflow tracts near the valve annuli with exactly this pattern.' },
      { t: 'A family history of sudden death', c: 'c', why: 'It should prompt evaluation for genetic syndromes associated with sudden death: cardiomyopathy, long QT syndrome, ARVC.' },
      { t: 'Any abnormality on the 12-lead ECG', c: 'c', why: 'Any abnormality on the 12-lead ECG warrants further evaluation (repolarization abnormalities occur in long QT, Brugada syndrome, ARVC and hypertrophic cardiomyopathy).' },
      { t: 'Multifocal PVCs', c: 'c', why: 'Multiple morphologies are more likely to indicate structural heart disease or a myopathic disease process.' },
      { t: 'PVCs with smooth uninterrupted contours and sharp QRS deflections', c: 'r', why: 'These may suggest an ectopic focus in relatively normal myocardium (broad notching and slurred deflections suggest diseased substrate).' },
      { t: 'PVCs with a right bundle branch block configuration', c: 'c', why: 'These are more likely to be associated with structural heart disease.' },
      { t: 'Papillary muscle PVCs with mitral valve prolapse or mitral annular disjunction', c: 'c', why: 'These structural abnormalities can be associated with papillary muscle PVCs and sudden death.' }
    ];
    const state = items.map(() => null);
    root.innerHTML =
      '<p class="w-note" style="margin-top:0">Judge each finding, then read the book’s reasoning.</p>' +
      '<div id="tri-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i id="tri-meter" style="width:0%"></i></div>' +
      '<div class="w-out" aria-live="polite"><span id="tri-score">0 of ' + items.length + ' answered correctly</span></div>' +
      '<button class="btn" type="button" id="tri-reset" style="margin-top:10px">Start again</button>';
    const list = root.querySelector('#tri-list');
    const meter = root.querySelector('#tri-meter');
    const score = root.querySelector('#tri-score');
    const reset = root.querySelector('#tri-reset');
    if (!list || !meter || !score || !reset) return;

    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'tri-item';
      row.innerHTML =
        '<p>' + Site.esc(it.t) + '</p>' +
        '<div class="w-choices" role="group" aria-label="' + Site.esc(it.t) + '">' +
          '<button type="button" data-v="r" aria-pressed="false">Reassuring</button>' +
          '<button type="button" data-v="c" aria-pressed="false">Concerning</button>' +
        '</div>' +
        '<p class="tri-fb" hidden></p>';
      list.appendChild(row);
    });

    function paint() {
      const rows = Array.from(list.children);
      let ok = 0, done = 0;
      rows.forEach((row, i) => {
        const fb = row.querySelector('.tri-fb');
        const btns = Array.from(row.querySelectorAll('button'));
        btns.forEach((b) => b.setAttribute('aria-pressed', state[i] === b.dataset.v ? 'true' : 'false'));
        if (state[i] === null) { fb.hidden = true; return; }
        done += 1;
        const right = state[i] === items[i].c;
        if (right) ok += 1;
        fb.hidden = false;
        fb.textContent = (right ? '✓ Correct. ' : '✕ Not quite. ') +
          'This is ' + (items[i].c === 'r' ? 'reassuring' : 'concerning') + '. ' + items[i].why;
      });
      meter.style.width = (ok / items.length * 100) + '%';
      score.textContent = ok + ' of ' + items.length + ' correct' + (done < items.length ? ' (' + done + ' answered)' : '');
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      const row = b.closest('.tri-item');
      const i = Array.from(list.children).indexOf(row);
      if (i < 0) return;
      state[i] = b.dataset.v;
      paint();
    });
    reset.addEventListener('click', () => { state.fill(null); paint(); });
    paint();
  }

  /* ----------------------------------------------- ICD criteria after MI */
  function initIcd() {
    const root = document.querySelector('#w-icd .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="icd-d">Days since the MI</label><output for="icd-d" id="icd-d-out">60</output>' +
            '<input id="icd-d" type="range" min="0" max="120" step="1" value="60"></div>' +
          '<div class="w-row"><label for="icd-ef">Left ventricular ejection fraction (%)</label><output for="icd-ef" id="icd-ef-out">28</output>' +
            '<input id="icd-ef" type="range" min="10" max="60" step="1" value="28"></div>' +
          '<div class="w-row"><label for="icd-ny">Heart failure symptoms</label></div>' +
          '<select id="icd-ny" class="w-select">' +
            '<option value="0">No heart failure symptoms</option>' +
            '<option value="1">NYHA class I</option>' +
            '<option value="2">NYHA class II</option>' +
            '<option value="3">NYHA class III</option>' +
            '<option value="4">NYHA class IV</option>' +
          '</select>' +
          '<label class="w-check"><input type="checkbox" id="icd-ns"><span>NSVT documented</span></label>' +
          '<label class="w-check"><input type="checkbox" id="icd-in"><span>Sustained VT or VF inducible on electrophysiologic testing</span></label>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<div id="icd-head" style="font-weight:650"></div>' +
          '<ul class="icd-list" id="icd-list"></ul>' +
          '<p class="w-note" id="icd-time" style="margin:8px 0 0"></p>' +
        '</div>' +
      '</div>' +
      '<p class="w-note">Study aid built from the book’s groups, not a clinical decision rule. The book gives the 40-day timing for the first group only, and gives no ejection fraction cut-off for the third.</p>';
    const d = root.querySelector('#icd-d');
    const ef = root.querySelector('#icd-ef');
    const dOut = root.querySelector('#icd-d-out');
    const efOut = root.querySelector('#icd-ef-out');
    const ny = root.querySelector('#icd-ny');
    const ns = root.querySelector('#icd-ns');
    const inn = root.querySelector('#icd-in');
    const head = root.querySelector('#icd-head');
    const list = root.querySelector('#icd-list');
    const time = root.querySelector('#icd-time');
    if (!d || !ef || !dOut || !efOut || !ny || !ns || !inn || !head || !list || !time) return;

    function update() {
      const days = Math.round(num(d.value, 0, 120, 60));
      const lv = Math.round(num(ef.value, 10, 60, 28));
      const cls = Math.round(num(ny.value, 0, 4, 0));
      dOut.textContent = days + ' d';
      efOut.textContent = lv + '%';
      const g1 = days > 40 && lv < 30;
      const g2 = lv < 35 && (cls === 2 || cls === 3);
      const g3base = days > 5 && ns.checked && inn.checked;
      const g3 = g3base && lv < 35;
      const g3maybe = g3base && !g3;
      const rows = [
        [g1, 'Survived >40 days after the MI and LVEF <30%'],
        [g2, 'LVEF <35% with symptomatic heart failure (functional class II or III)'],
        [g3, '>5 days after MI with reduced LVEF, NSVT, and inducible sustained VT or VF']
      ];
      list.innerHTML = rows.map((r, i) => {
        let mark = r[0] ? '✓ Met: ' : '✕ Not met: ';
        if (i === 2 && g3maybe) mark = '? Depends on whether the LVEF counts as reduced (no cut-off in the book): ';
        return '<li>' + mark + Site.esc(r[1]) + '</li>';
      }).join('');
      const any = g1 || g2 || g3;
      head.textContent = any
        ? 'Matches a group in which an ICD reduces mortality.'
        : g3maybe ? 'Possible match: check whether the ejection fraction counts as reduced.'
        : 'Matches none of the book’s post-MI ICD groups.';
      const parts = [];
      if (days <= 40) {
        parts.push('Early after MI (the book does not define “early”): ICDs do not reduce total mortality when routinely implanted early after MI, and have not been demonstrated to improve mortality when implanted early after coronary artery revascularization.');
      }
      if (g2) {
        parts.push('With LVEF <35% and NYHA class II or III heart failure, ICDs are recommended and reduce mortality from 36 to 29% over 5 years.');
      }
      const t = parts.join(' ');
      time.textContent = t;
    }
    [d, ef, ny, ns, inn].forEach((el) => {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });
    update();
  }

  /* ------------------------------------------------------- PVC burden */
  function initBurden() {
    const root = document.querySelector('#w-burden .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row"><label for="bu-p">PVCs in 24 h</label><output for="bu-p" id="bu-p-out">12,000</output>' +
            '<input id="bu-p" type="range" min="0" max="40000" step="500" value="12000"></div>' +
          '<div class="w-row"><label for="bu-t">Total beats in 24 h</label><output for="bu-t" id="bu-t-out">100,000</output>' +
            '<input id="bu-t" type="range" min="50000" max="150000" step="5000" value="100000"></div>' +
          '<p class="w-note">Enter the counts from the 24-h monitor report. Burden = PVCs ÷ total beats.</p>' +
        '</div>' +
        '<div class="w-out" aria-live="polite">' +
          '<span class="w-big" id="bu-pct">12.0</span>% of total beats' +
          '<div class="meter" aria-hidden="true" style="margin:10px 0 4px"><i id="bu-meter" style="width:0%"></i></div>' +
          '<div class="bu-marks" aria-hidden="true"><span style="left:0">0%</span><span style="left:25%;transform:translateX(-50%)">10%</span><span style="left:50%;transform:translateX(-50%)">20%</span><span style="right:0">40%</span></div>' +
          '<div id="bu-cat" style="font-weight:650;margin-top:8px"></div>' +
          '<p class="w-note" style="margin:4px 0 0">Only a minority of patients with PVCs will have a reversible cardiomyopathy.</p>' +
        '</div>' +
      '</div>';
    const p = root.querySelector('#bu-p');
    const t = root.querySelector('#bu-t');
    const pOut = root.querySelector('#bu-p-out');
    const tOut = root.querySelector('#bu-t-out');
    const pct = root.querySelector('#bu-pct');
    const meter = root.querySelector('#bu-meter');
    const cat = root.querySelector('#bu-cat');
    if (!p || !t || !pOut || !tOut || !pct || !meter || !cat) return;
    const fmt = (n) => n.toLocaleString('en-US');

    function update() {
      const total = num(t.value, 50000, 150000, 100000);
      const pv = Math.min(num(p.value, 0, 40000, 12000), total);
      const b = total > 0 ? pv / total * 100 : 0;
      pOut.textContent = fmt(pv);
      tOut.textContent = fmt(total);
      pct.textContent = b.toFixed(1);
      meter.style.width = Math.max(0, Math.min(100, b / 40 * 100)) + '%';
      cat.textContent = b < 10
        ? 'Below the 10–20% range: depression of ventricular function rarely occurs unless PVCs account for at least 10–20% of total beats over 24 h.'
        : b < 20
        ? 'Within the 10–20% range at which PVCs can depress ventricular function.'
        : 'At or above 20% of total beats: beyond the 10–20% range at which PVCs can depress ventricular function.';
    }
    p.addEventListener('input', update);
    t.addEventListener('input', update);
    update();
  }

  Site.ready(() => {
    initOrigin();
    initTriage();
    initIcd();
    initBurden();
  });
})();
