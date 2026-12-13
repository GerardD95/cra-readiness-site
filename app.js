(function () {
  const { QUESTIONS, TRIAGE, triage, score, encode, decode, toMarkdown } = window.CRA;
  const $ = (id) => document.getElementById(id);
  const mk = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const answers = decode(location.hash.replace('#r=', ''));
  const tri = {};

  function segmented(name, labelId, current, opts, onChange) {
    const g = mk('div', undefined, 'seg');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-labelledby', labelId);
    opts.forEach(([v, label]) => {
      const l = mk('label');
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = name;
      r.value = v;
      r.checked = current === v;
      r.addEventListener('change', () => onChange(v));
      l.append(r, mk('span', label));
      g.appendChild(l);
    });
    return g;
  }

  // Triage
  TRIAGE.forEach((t, i) => {
    const box = mk('div', undefined, 'card');
    box.appendChild(Object.assign(mk('p', `${i + 1}. ${t.q}`, 'q'), { id: 'l-' + t.id }));
    box.appendChild(segmented(t.id, 'l-' + t.id, tri[t.id], [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']], (v) => {
      tri[t.id] = v;
      const o = triage(tri);
      $('triage-out').textContent = o.text;
      $('triage-out').hidden = o.key === 'pending';
    }));
    $('triage').appendChild(box);
  });

  // Questionnaire
  const form = $('form');
  let lastGroup = '';
  QUESTIONS.forEach((q, i) => {
    if (q.group !== lastGroup) {
      form.appendChild(mk('h3', q.group));
      lastGroup = q.group;
    }
    const card = mk('div', undefined, 'card');
    card.appendChild(Object.assign(mk('p', `${i + 1}. ${q.q}`, 'q'), { id: 'l-' + q.id }));
    card.appendChild(segmented(q.id, 'l-' + q.id, answers[q.id], [['yes', 'Yes'], ['partial', 'Partly'], ['no', 'No'], ['unknown', 'Not sure']], (v) => {
      answers[q.id] = v;
      progress();
    }));
    const d = mk('details');
    d.appendChild(mk('summary', 'Why / reference'));
    d.appendChild(mk('p', `${q.why} Reference: ${q.ref}.`));
    card.appendChild(d);
    form.appendChild(card);
  });

  function progress() {
    const n = Object.keys(answers).length;
    $('prog').value = n;
    $('prog').max = QUESTIONS.length;
    $('prog-text').textContent = `${n}/${QUESTIONS.length} answered`;
  }
  progress();

  function render() {
    const r = score(answers);
    const out = $('result');
    out.hidden = false;
    out.textContent = '';
    const h = mk('h2', `${r.band}: ${r.score}/100 (indicative)`);
    h.tabIndex = -1;
    out.appendChild(h);
    out.appendChild(mk('p', `Unanswered or "Not sure" counts as 0 and is listed under "needs investigation". This is a self-assessment, not certification.`));

    out.appendChild(mk('h3', 'Top 3 things to do this month'));
    const top = mk('ol');
    r.top.forEach((g) => { const li = mk('li'); li.append(mk('strong', `${g.group} (${g.ref}): `), g.fix); top.appendChild(li); });
    out.appendChild(top);

    out.appendChild(mk('h3', 'By area'));
    Object.entries(r.groups).forEach(([g, v]) => {
      const row = mk('div', undefined, 'bar');
      const pct = Math.round((v.got / v.total) * 100);
      row.appendChild(mk('span', `${g}: ${pct}%`));
      const m = document.createElement('meter');
      m.min = 0; m.max = 100; m.low = 35; m.high = 70; m.optimum = 100; m.value = pct;
      m.setAttribute('aria-label', g);
      row.appendChild(m);
      out.appendChild(row);
    });

    out.appendChild(mk('h3', 'Your gaps, highest impact first'));
    const ol = mk('ol');
    r.gaps.forEach((g) => { const li = mk('li'); li.append(mk('strong', `${g.group} (${g.ref}): `), g.fix); ol.appendChild(li); });
    out.appendChild(ol);
    if (r.unknown.length) {
      out.appendChild(mk('h3', 'Needs investigation'));
      const ul = mk('ul');
      r.unknown.forEach((g) => ul.appendChild(mk('li', `${g.q} (${g.ref})`)));
      out.appendChild(ul);
    }

    const md = toMarkdown(answers);
    const actions = mk('p', undefined, 'noprint');
    const copy = mk('button', 'Copy as Markdown checklist');
    copy.type = 'button';
    copy.addEventListener('click', () => navigator.clipboard.writeText(md).then(() => { copy.textContent = 'Copied'; }));
    const dl = mk('a', 'Download .md');
    dl.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    dl.download = 'cra-readiness-checklist.md';
    dl.className = 'btn';
    const pr = mk('button', 'Print');
    pr.type = 'button';
    pr.addEventListener('click', () => window.print());
    actions.append(copy, ' ', dl, ' ', pr);
    out.appendChild(actions);

    const hash = '#r=' + encode(answers);
    history.replaceState(null, '', hash);
    const share = mk('p', `Your answers are encoded in this page's URL (private to whoever you share it with; nothing is sent to a server): ${location.origin}${location.pathname}${hash}`, 'noprint');
    out.appendChild(share);
    out.appendChild(mk('p', 'Indicative self-assessment only. Not legal advice and not a conformity assessment.', 'disclaimer'));
    h.focus();
    out.scrollIntoView({ behavior: 'smooth' });
  }
  $('go').addEventListener('click', render);
  $('go2').addEventListener('click', render);
  if (Object.keys(answers).length) render();

  // Copy button for the Action snippet
  document.querySelectorAll('button[data-copy]').forEach((b) => {
    b.addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent).then(() => { b.textContent = 'Copied'; });
    });
  });

  // Timeline status
  const today = new Date().toISOString().slice(0, 10);
  document.querySelectorAll('[data-date]').forEach((li) => {
    const passed = li.dataset.date <= today;
    li.classList.add(passed ? 'passed' : 'upcoming');
    li.prepend(mk('span', passed ? 'Passed' : 'Upcoming', 'tag'));
  });

  // Scoring transparency
  const tbl = $('weights');
  QUESTIONS.forEach((q) => {
    const tr = mk('tr');
    tr.append(mk('td', q.group), mk('td', q.q), mk('td', String(q.w)));
    tbl.appendChild(tr);
  });
})();
