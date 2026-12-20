/* Ch 254 · Physiologic and Nonphysiologic Sinus Rhythm: page widgets. */
Site.ready(() => {
  'use strict';
  const esc = Site.esc;

  /* ---------------------------------------------- generic sorter widget */
  function sorter(id, buckets, items, doneMsg) {
    const root = document.querySelector('#' + id + ' .w-body');
    if (!root) return;
    const state = items.map(() => null);
    root.innerHTML =
      '<div class="sx-list"></div>' +
      '<div class="meter" aria-hidden="true" style="margin:12px 0"><i style="width:0%"></i></div>' +
      '<p class="w-note sx-score" aria-live="polite"></p>' +
      '<button class="btn" type="button" data-act="reset">Start again</button>';
    const list = root.querySelector('.sx-list');
    const meter = root.querySelector('.meter i');
    const score = root.querySelector('.sx-score');
    const reset = root.querySelector('[data-act="reset"]');
    if (!list || !meter || !score || !reset) return;

    function paint() {
      list.innerHTML = '';
      items.forEach((it, i) => {
        const row = document.createElement('div');
        row.className = 'sx-item';
        const t = document.createElement('p');
        t.className = 'sx-text';
        t.textContent = it.text;
        row.appendChild(t);
        const ch = document.createElement('div');
        ch.className = 'w-choices';
        ch.setAttribute('role', 'group');
        ch.setAttribute('aria-label', 'Choose a category for: ' + it.text);
        buckets.forEach((b, bi) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = b;
          btn.setAttribute('aria-pressed', state[i] === bi ? 'true' : 'false');
          btn.addEventListener('click', () => {
            state[i] = bi; paint();
            const again = list.children[i] && list.children[i].querySelectorAll('.w-choices button')[bi];
            if (again) again.focus();
          });
          ch.appendChild(btn);
        });
        row.appendChild(ch);
        if (state[i] !== null) {
          const ok = state[i] === it.bucket;
          const fb = document.createElement('div');
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? '✓ Correct. ' : '✕ Not quite: this is "' + buckets[it.bucket] + '". ') + it.why;
          row.appendChild(fb);
        }
        list.appendChild(row);
      });
      const done = state.filter((v) => v !== null).length;
      const right = state.filter((v, i) => v === items[i].bucket).length;
      meter.style.width = Math.max(0, Math.min(100, (done / items.length) * 100)) + '%';
      score.textContent = done < items.length
        ? done + ' of ' + items.length + ' sorted, ' + right + ' correct so far.'
        : 'All sorted: ' + right + ' of ' + items.length + ' correct. ' + doneMsg;
    }
    reset.addEventListener('click', () => { state.fill(null); paint(); });
    paint();
  }

  /* ------------------------------------------------ sinus P-wave check */
  (function () {
    const root = document.querySelector('#w-pwave .w-body');
    if (!root) return;
    const opts = ['Positive', 'Negative', 'Biphasic, initially positive'];
    const leads = [
      { n: 'I', ok: [0], why: 'The text gives a positive deflection in leads I, II and III.' },
      { n: 'II', ok: [0], why: 'Positive in II, III and aVF: the P-wave axis is directed inferiorly and leftward.' },
      { n: 'III', ok: [0], why: 'Positive in III, as in II and aVF.' },
      { n: 'aVF', ok: [0], why: 'Positive in aVF, because the axis points inferiorly.' },
      { n: 'aVR', ok: [1, 2], why: 'The text gives a negative P wave in aVR; the Figure 254-1 caption gives a biphasic, initially positive P wave. Either answer is accepted here.' },
      { n: 'V1', ok: [2], why: 'The text gives an initially positive biphasic P wave in V1.' }
    ];
    root.innerHTML =
      '<div class="px-grid">' +
      leads.map((l, i) =>
        '<div class="px-row"><label for="px-' + i + '">Lead ' + esc(l.n) + '</label>' +
        '<select class="w-select" id="px-' + i + '"><option value="">Choose…</option>' +
        opts.map((o, k) => '<option value="' + k + '">' + esc(o) + '</option>').join('') +
        '</select><span class="px-res" id="px-res-' + i + '" aria-live="polite"></span></div>').join('') +
      '</div>' +
      '<button class="btn primary" type="button" id="px-check">Check my P waves</button>' +
      '<div class="w-feedback" id="px-fb" aria-live="polite" hidden></div>';
    const btn = root.querySelector('#px-check');
    const fb = root.querySelector('#px-fb');
    if (!btn || !fb) return;
    btn.addEventListener('click', () => {
      let right = 0, blank = 0;
      leads.forEach((l, i) => {
        const sel = root.querySelector('#px-' + i);
        const res = root.querySelector('#px-res-' + i);
        if (!sel || !res) return;
        if (sel.value === '') { blank++; res.textContent = ''; return; }
        const ok = l.ok.indexOf(Number(sel.value)) >= 0;
        if (ok) right++;
        res.textContent = ok ? '✓ ' + l.why : '✕ ' + l.why;
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (right === leads.length ? 'ok' : 'no');
      fb.textContent = blank > 0
        ? right + ' correct so far; ' + blank + ' lead(s) still to choose.'
        : right + ' of ' + leads.length + ' leads correct. Normal sinus rhythm runs at 60–100 beats/min.';
    });
  })();

  /* ----------------------------------------------- sinus arrhythmia sorter */
  sorter('w-sa-sort',
    ['Respirophasic', 'Ventriculophasic', 'Nonphasic', 'PACs, not sinus arrhythmia'],
    [
      { text: 'Vagal tone is inhibited reflexively during inspiration and restored with expiration.', bucket: 0, why: 'This is the definition of respirophasic sinus arrhythmia.' },
      { text: 'Breath-holding produces exaggerated pauses, most often seen with obstructive sleep apnea.', bucket: 0, why: 'The book calls this a similar phenomenon to the respirophasic pattern.' },
      { text: 'The P-P interval is shortened by an interposed ventricular complex after a premature ventricular contraction.', bucket: 1, why: 'Ventriculophasic sinus arrhythmia is seen after a PVC or with heart block.' },
      { text: 'Irregular P-P intervals in a patient with heart block, with ventricular complexes between the P waves.', bucket: 1, why: 'Heart block is the other setting in which ventriculophasic sinus arrhythmia is most often observed.' },
      { text: 'P-P intervals vary, but the variation is unrelated to the cardiac or respiratory cycle.', bucket: 2, why: 'That is how nonphasic sinus arrhythmia is defined.' },
      { text: 'An irregular rhythm in which different P-wave morphologies are observed.', bucket: 3, why: 'Different P-wave morphologies make premature atrial contractions most likely, not sinus arrhythmia.' }
    ],
    'Asymptomatic sinus arrhythmia needs no further cardiac evaluation.');

  /* ------------------------------------------- sinus vs atrial tachycardia */
  sorter('w-tachy-sort',
    ['Favours sinus tachycardia', 'Favours atrial tachycardia'],
    [
      { text: 'A causative factor is present, for example exertion.', bucket: 0, why: 'A causative factor favours sinus tachycardia.' },
      { text: 'The rate increases gradually.', bucket: 0, why: 'A gradual rate increase favours sinus tachycardia.' },
      { text: 'The tachycardia starts and stops abruptly.', bucket: 1, why: 'Abrupt onset and offset favour atrial tachycardia.' },
      { text: '24-hour trend with abrupt surges to a high rate (Figure 254-2A).', bucket: 1, why: 'Panel A is the patient with intermittent atrial tachycardia.' },
      { text: '24-hour trend that stays largely within the normal band with a modest rise (Figure 254-2B).', bucket: 0, why: 'Panel B is normal physiologic sinus tachycardia.' }
    ],
    'When the distinction stays difficult, extended ECG monitoring or an invasive electrophysiology study may be needed.');

  /* ------------------------------------------------- therapy sorter */
  sorter('w-ther-sort',
    ['POTS', 'Inappropriate sinus tachycardia'],
    [
      { text: 'Volume expansion with salt supplementation.', bucket: 0, why: 'Volume expansion is part of POTS treatment.' },
      { text: 'Oral fludrocortisone.', bucket: 0, why: 'Listed with the POTS treatments in the text and in Figure 254-3.' },
      { text: 'Compression stockings.', bucket: 0, why: 'Listed with the POTS treatments.' },
      { text: 'The α-agonist midodrine.', bucket: 0, why: 'Midodrine raises blood pressure, so it fits POTS and is not appropriate for inappropriate sinus tachycardia.' },
      { text: 'Exercise training.', bucket: 0, why: 'Exercise training has been shown to improve symptoms and should be part of the POTS strategy.' },
      { text: 'Careful titration of beta blockers.', bucket: 1, why: 'Careful titration of beta blockers may reduce symptoms in inappropriate sinus tachycardia.' },
      { text: 'Clonidine or a serotonin reuptake inhibitor.', bucket: 1, why: 'These have also been used in inappropriate sinus tachycardia.' },
      { text: 'Ivabradine, which blocks the If current.', bucket: 1, why: 'Ivabradine is approved in the United States for heart failure but has also been effective in inappropriate sinus tachycardia.' },
      { text: 'Catheter ablation of the sinus node.', bucket: 1, why: 'It has been performed for inappropriate sinus tachycardia, but long-term control is usually poor and a permanent pacemaker may be needed. It would be ineffective for POTS.' }
    ],
    'Sinus node modification will not help POTS, and raising blood pressure does not suit inappropriate sinus tachycardia.');

  /* ------------------------------------------------------ POTS calculator */
  (function () {
    const root = document.querySelector('#w-pots .w-body');
    if (!root) return;
    root.innerHTML =
      '<div class="w-grid"><div>' +
      '<div class="w-row"><label for="pt-sup">Supine heart rate</label><output id="pt-sup-o" for="pt-sup">70 beats/min</output>' +
      '<input id="pt-sup" type="range" min="40" max="140" step="1" value="70"></div>' +
      '<div class="w-row"><label for="pt-st">Heart rate on standing</label><output id="pt-st-o" for="pt-st">105 beats/min</output>' +
      '<input id="pt-st" type="range" min="40" max="200" step="1" value="105"></div>' +
      '<div class="w-row"><label for="pt-min">Minutes after standing</label><output id="pt-min-o" for="pt-min">5 min</output>' +
      '<input id="pt-min" type="range" min="1" max="20" step="1" value="5"></div>' +
      '<label class="w-check"><input type="checkbox" id="pt-hypo"><span>Hypotension on standing</span></label>' +
      '<label class="w-check"><input type="checkbox" id="pt-sym" checked><span>Symptomatic</span></label>' +
      '</div><div class="w-out" aria-live="polite">' +
      '<span class="w-big" id="pt-delta">+35</span> beats/min' +
      '<div id="pt-verdict" style="font-weight:650;margin-top:4px"></div>' +
      '<ul class="px-list" id="pt-list"></ul></div></div>' +
      '<p class="w-note">Book description: symptomatic sinus tachycardia on moving from supine to standing; the rate increases by 30 beats/min or to &gt;120 beats/min within 10 min of standing, in the absence of hypotension.</p>';
    const q = (id) => root.querySelector(id);
    const sup = q('#pt-sup'), st = q('#pt-st'), mn = q('#pt-min'), hypo = q('#pt-hypo'), sym = q('#pt-sym');
    const delta = q('#pt-delta'), verdict = q('#pt-verdict'), list = q('#pt-list');
    if (!sup || !st || !mn || !hypo || !sym || !delta || !verdict || !list) return;
    const num = (el, lo, hi, d) => { const v = Number(el.value); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
    function update() {
      const a = num(sup, 40, 140, 70), b = num(st, 40, 200, 105), m = num(mn, 1, 20, 5);
      q('#pt-sup-o').textContent = a + ' beats/min';
      q('#pt-st-o').textContent = b + ' beats/min';
      q('#pt-min-o').textContent = m + ' min';
      const d = b - a;
      delta.textContent = (d > 0 ? '+' : '') + d;
      const rise = d >= 30 || b > 120;
      const timing = m <= 10;
      const noHypo = !hypo.checked;
      const syms = sym.checked;
      const rows = [
        [rise, 'Rate up by 30 beats/min or to >120 beats/min'],
        [timing, 'Within 10 min of standing'],
        [noHypo, 'No hypotension'],
        [syms, 'Symptomatic']
      ];
      list.innerHTML = rows.map((r) => '<li>' + (r[0] ? '✓ ' : '✕ ') + esc(r[1]) + '</li>').join('');
      const all = rows.every((r) => r[0]);
      verdict.textContent = all
        ? 'Matches the book’s description of POTS'
        : 'Does not match the POTS description';
    }
    [sup, st, mn].forEach((el) => el.addEventListener('input', update));
    [hypo, sym].forEach((el) => el.addEventListener('change', update));
    update();
  })();
});
