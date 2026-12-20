/* Ch 282 · Atrial Myxoma and Other Cardiac Tumors: page widgets.
   One small "pick the best answer" engine drives four tools; each touches only its own mount. */
(function () {
  'use strict';

  function makeQuiz(mountId, cfg) {
    const root = document.querySelector('#' + mountId + ' .w-body');
    if (!root) return;
    const items = cfg.items;
    if (!Array.isArray(items) || !items.length) return;
    let idx = 0;
    let score = 0;
    let answered = false;

    function el(tag, cls, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    }

    function renderEnd() {
      root.textContent = '';
      if (cfg.intro) root.appendChild(el('p', 'w-note', cfg.intro));
      const meta = el('div', 'wq-meta');
      meta.appendChild(el('span', '', 'Finished'));
      meta.appendChild(el('span', '', 'Score ' + score + ' / ' + items.length));
      root.appendChild(meta);
      const bar = el('div', 'meter');
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('i');
      fill.style.width = Math.max(0, Math.min(100, Math.round(score / items.length * 100))) + '%';
      bar.appendChild(fill);
      root.appendChild(bar);
      const fb = el('div', 'w-feedback ' + (score === items.length ? 'ok' : 'no'));
      fb.setAttribute('aria-live', 'polite');
      fb.textContent = score === items.length ? cfg.perfect : cfg.retry;
      root.appendChild(fb);
      const act = el('div', 'wq-actions');
      const again = el('button', 'btn primary', 'Try again');
      again.type = 'button';
      again.addEventListener('click', () => { idx = 0; score = 0; answered = false; render(); });
      act.appendChild(again);
      root.appendChild(act);
    }

    function render() {
      if (idx >= items.length) { renderEnd(); return; }
      answered = false;
      const it = items[idx];
      root.textContent = '';
      if (cfg.intro) root.appendChild(el('p', 'w-note', cfg.intro));
      const meta = el('div', 'wq-meta');
      meta.appendChild(el('span', '', cfg.unit + ' ' + (idx + 1) + ' of ' + items.length));
      meta.appendChild(el('span', '', 'Score ' + score));
      root.appendChild(meta);
      root.appendChild(el('p', 'wq-prompt', it.p));
      const opts = el('div', 'wq-opts');
      opts.setAttribute('role', 'group');
      opts.setAttribute('aria-label', 'Answer options');
      const options = it.o || cfg.options || [];
      options.forEach((txt, i) => {
        const b = el('button', '');
        b.type = 'button';
        b.dataset.i = String(i);
        b.appendChild(el('span', 'wq-mark', ''));
        b.appendChild(document.createTextNode(txt));
        opts.appendChild(b);
      });
      root.appendChild(opts);
      const fb = el('div', 'w-feedback');
      fb.setAttribute('aria-live', 'polite');
      fb.hidden = true;
      root.appendChild(fb);
      const act = el('div', 'wq-actions');
      const next = el('button', 'btn primary', idx + 1 < items.length ? 'Next' : 'See result');
      next.type = 'button';
      next.hidden = true;
      next.addEventListener('click', () => { idx += 1; render(); });
      act.appendChild(next);
      root.appendChild(act);

      opts.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b || answered) return;
        answered = true;
        const pick = Number(b.dataset.i);
        const ok = pick === it.a;
        if (ok) score += 1;
        Array.from(opts.querySelectorAll('button')).forEach((x) => {
          const i = Number(x.dataset.i);
          const mark = x.querySelector('.wq-mark');
          x.disabled = true;
          if (i === it.a) { x.dataset.state = 'right'; if (mark) mark.textContent = '✓ Correct'; }
          else if (i === pick) { x.dataset.state = 'wrong'; if (mark) mark.textContent = '✕ Your answer'; }
          x.setAttribute('aria-pressed', i === pick ? 'true' : 'false');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + it.w;
        next.hidden = false;
        next.focus();
      });
    }
    render();
  }

  Site.ready(() => {
    /* ---------------------------------------------- imaging (Table 282-1) */
    makeQuiz('w-imaging', {
      unit: 'Question',
      intro: 'Use Table 282-1 above. Pick the modality that fits each clinical question.',
      options: [
        'Transthoracic echocardiography (TTE)',
        'Transesophageal echocardiography (TEE)',
        'Cardiac MRI with gadolinium',
        'Gated cardiac CT',
        'Nuclear imaging (including FDG-PET)'
      ],
      perfect: 'All correct. You can match each modality to the question it answers.',
      retry: 'Reread the rows of Table 282-1 for the ones you missed, then try again.',
      items: [
        { p: 'First imaging of a suspected cardiac tumor: you want its location and size and its impact on adjacent structures such as the valves and pericardium.', a: 0,
          w: 'TTE (including two-dimensional, three-dimensional and contrast) assesses tumor location and size and its impact on adjacent structures. Echocardiography is usually the initial modality.' },
        { p: 'The tumor is seen on TTE, but you want improved characterization and spatial resolution, and help in determining the surgical approach.', a: 1,
          w: 'TEE gives improved tumor characterization and spatial resolution compared with TTE, and may aid in determining the surgical approach.' },
        { p: 'You need better tissue characterization and definition of tumor size and local invasion, and must differentiate tumor from thrombus.', a: 2,
          w: 'Cardiac MRI with gadolinium improves tissue characterization, size definition and identification of local invasion compared with TTE or TEE, and may differentiate tumor from thrombus.' },
        { p: 'The patient has an implantable cardiac device and MRI is not feasible. You still want anatomic assessment, tissue characterization and a view of any calcified lesion.', a: 3,
          w: 'Gated cardiac CT is useful when patients cannot tolerate MRI or MRI is not feasible (for example, implantable cardiac devices). It also assesses calcified lesions and extracardiac tumor involvement.' },
        { p: 'You want to define extracardiac disease, and a neuroendocrine tumor is suspected.', a: 4,
          w: 'Nuclear imaging, including FDG-PET, defines extracardiac disease and may help diagnose certain tumors such as neuroendocrine tumors.' },
        { p: 'Which modality may fall short for small tumors because of surrounding myocardial uptake of the tracer?', a: 4,
          w: 'Assessment of smaller tumors by FDG-PET may be limited by surrounding myocardial FDG uptake.' }
      ]
    });

    /* ----------------------------------------- resect, watch or operate */
    makeQuiz('w-resect', {
      unit: 'Tumor',
      intro: 'For each tumor, choose the approach the book describes.',
      options: [
        'Resect if it causes symptoms (mechanical interference, arrhythmias or conduction disturbances)',
        'Resect in general, even if asymptomatic (a conservative approach may be considered for small, right-sided lesions)',
        'Resect only if it causes obstruction (it tends to regress)',
        'Resect completely when possible (it tends to grow and cause arrhythmias and obstruction)',
        'Surgical excision with cardiopulmonary bypass regardless of size'
      ],
      perfect: 'All correct. You have the resection logic for each tumor.',
      retry: 'Reopen the tabs under Other Benign Tumors for the ones you missed, then try again.',
      items: [
        { p: 'A cardiac lipoma found incidentally. It can grow as large as 15 cm.', a: 0,
          w: 'Lipomas are usually incidental findings at postmortem; they should be resected if they produce symptoms from mechanical interference with cardiac function, arrhythmias or conduction disturbances.' },
        { p: 'A papillary fibroelastoma, a friable frond-like tumor of a cardiac valve, found in a patient with no symptoms.', a: 1,
          w: 'These tumors can embolize (TIA, stroke, myocardial infarction), so in general they should be resected even when asymptomatic; a more conservative approach may be considered for small, right-sided lesions.' },
        { p: 'Multiple rhabdomyomas in the ventricles of a child with tuberous sclerosis.', a: 2,
          w: 'Rhabdomyomas have a tendency to regress completely or partially; only tumors that cause obstruction require surgical resection.' },
        { p: 'A single, calcified, ventricular fibroma in a child.', a: 3,
          w: 'Fibromas tend to grow and cause arrhythmias and obstructive symptoms and should be completely resected when possible.' },
        { p: 'A left atrial myxoma of small size.', a: 4,
          w: 'Surgical excision using cardiopulmonary bypass is indicated regardless of tumor size and is generally curative.' }
      ]
    });

    /* ----------------------------------------------- name the tumor */
    makeQuiz('w-namer', {
      unit: 'Clue',
      intro: 'Read the clues and name the tumor.',
      perfect: 'All correct. You can name the tumors from their clues.',
      retry: 'Reread the tabs and the Malignant Tumors comparison for the ones you missed, then try again.',
      items: [
        { p: 'A newborn has multiple ventricular tumors; many such children have tuberous sclerosis and TSC1 or TSC2 mutations.', a: 1,
          o: ['Fibroma', 'Rhabdomyoma', 'Hemangioma', 'Rhabdomyosarcoma'],
          w: 'Rhabdomyomas are multiple in 90% of cases, occur in ~50% of children with tuberous sclerosis and are associated with TSC1 and TSC2. Fibromas are usually single.' },
        { p: 'A single, calcified ventricular tumor that grows and causes arrhythmias; it may be associated with mutations in PTCH1.', a: 2,
          o: ['Rhabdomyoma', 'Paraganglioma', 'Fibroma', 'Lipoma'],
          w: 'Fibromas are usually single, universally ventricular, often calcified and may be associated with PTCH1 mutations.' },
        { p: 'A frond-like, friable tumor on a cardiac valve; the patient presents with a stroke.', a: 1,
          o: ['Myxoma', 'Papillary fibroelastoma', 'Hemangioma', 'Lipoma'],
          w: 'Papillary fibroelastomas are the most common tumors of the cardiac valves and can embolize, causing transient ischemic attacks, stroke or myocardial infarction.' },
        { p: 'A left atrial mass on a stalk near the fossa ovalis, with a low-pitched early diastolic sound, fever, weight loss and a raised ESR.', a: 2,
          o: ['Angiosarcoma', 'Papillary fibroelastoma', 'Atrial myxoma', 'Paraganglioma'],
          w: 'Sporadic myxomas are solitary, arise from the interatrial septum near the fossa ovalis and are pedunculated. The sound is the tumor plop and the constitutional symptoms come from cytokines such as interleukin 6.' },
        { p: 'A highly vascular tumor in the roof of the left atrium with uncontrolled hypertension; it is located with 131I-metaiodobenzylguanidine.', a: 0,
          o: ['Paraganglioma', 'Hemangioma', 'Myxoma', 'Lipoma'],
          w: 'Paragangliomas are rare chromaffin cell tumors (extra-adrenal pheochromocytomas), may be hormonally active, and usually need extensive surgical resection.' },
        { p: 'A small intramyocardial tumor near the AV node with conduction disturbances and a risk of sudden death.', a: 1,
          o: ['Rhabdomyoma', 'Hemangioma or mesothelioma', 'Fibroma', 'Lipoma'],
          w: 'Hemangiomas and mesotheliomas are generally small, most often intramyocardial, and tend to develop in the region of the AV node.' },
        { p: 'A rapidly growing right-heart mass in an adult that invades the pericardial space; the patient may die within weeks to months.', a: 2,
          o: ['Rhabdomyosarcoma', 'Papillary fibroelastoma', 'Angiosarcoma', 'Lipoma'],
          w: 'Angiosarcomas are the most common sarcomas in adults. Rhabdomyosarcomas are the most common type in children.' },
        { p: 'An elderly man with a right-heart tumor, syncope and arrhythmias, usually of the large B-cell type.', a: 0,
          o: ['Primary cardiac lymphoma', 'Angiosarcoma', 'Fibroma', 'Myxoma'],
          w: 'Primary cardiac lymphoma is more common in men and the elderly, usually involves the right heart and is the most chemotherapy-sensitive primary cardiac malignancy.' }
      ]
    });

    /* ----------------------------------- malignant pericardial effusion */
    makeQuiz('w-effusion', {
      unit: 'Step',
      intro: 'A patient with advanced cancer has cardiac metastases. Work through the book’s sequence.',
      perfect: 'All correct. You can follow the ladder from drainage to goals of care.',
      retry: 'Reread the steps above for the ones you missed, then try again.',
      items: [
        { p: 'The patient has a symptomatic malignant pericardial effusion. What is the first intervention?', a: 1,
          o: ['Surgical creation of a pericardial window at once', 'Drain the effusion by pericardiocentesis', 'Prolonged drainage with a sclerosing agent', 'Treat the primary tumor alone and observe'],
          w: 'Symptomatic malignant pericardial effusions should be drained by pericardiocentesis. Therapy is otherwise palliative: controlling symptoms and treating the primary tumor.' },
        { p: 'The effusion is refractory or keeps recurring. Which measure may prevent recurrent pericardial tamponade?', a: 0,
          o: ['Surgical creation of a pericardial window, draining to the adjacent pleural or peritoneal space', 'Complete resection, as for cardiac sarcoma', 'Angiography to delineate discrete myocardial lesions', 'Echocardiographic screening of first-degree relatives'],
          w: 'A pericardial window allows drainage of the effusion to the adjacent pleural or peritoneal space and may prevent recurrent tamponade.' },
        { p: 'The patient is terminally ill. Which palliative measure can be considered?', a: 2,
          o: ['Extensive surgical resection', 'A single pericardiocentesis and discharge', 'Prolonged drainage (3–5 days) with instillation of a sclerosing agent such as bleomycin', 'Complete resection with neoadjuvant chemotherapy'],
          w: 'Prolonged drainage (3–5 days) and concomitant instillation of a sclerosing agent (e.g., bleomycin) can be considered as a palliative measure in terminally ill patients.' },
        { p: 'Given the overall poor prognosis, what is often appropriate alongside treatment?', a: 3,
          o: ['Cardiac catheterization before any intervention', 'Echocardiographic screening of relatives', 'Complete resection of every metastasis', 'Discussions regarding goals of care and involvement of palliative care services'],
          w: 'Because the overall prognosis is poor, discussions regarding goals of care and involvement of palliative care services are often appropriate.' }
      ]
    });
  });
})();
