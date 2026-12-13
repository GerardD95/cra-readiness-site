(function () {
  const { QUESTIONS, TRIAGE, triage, score, severity, badge, encode, decode, toMarkdown } = window.CRA;
  const $ = (id) => document.getElementById(id);
  const mk = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const MIN_ANSWERS = 5;
  const rawHash = location.hash.startsWith('#r=') ? location.hash.slice(3) : null;
  const answers = decode(rawHash || '');
  const badLink = rawHash !== null && (rawHash.length !== QUESTIONS.length || !Object.keys(answers).length);
  const tri = {};
  const OPTS = [['yes', 'Yes', '✓'], ['partial', 'Partly', '◐'], ['no', 'No', '✗'], ['unknown', 'Not sure', '?']];
  const GLYPH = { yes: '✓', partial: '◐', no: '✗', unknown: '?' };

  function segmented(name, labelId, current, opts, onChange) {
    const g = mk('div', undefined, 'seg');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-labelledby', labelId);
    opts.forEach(([v, label, glyph], i) => {
      const l = mk('label');
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = name;
      r.value = v;
      r.checked = current === v;
      r.addEventListener('change', () => onChange(v));
      const s = mk('span');
      s.append(mk('i', glyph), label, mk('kbd', String(i + 1)));
      l.append(r, s);
      g.appendChild(l);
    });
    return g;
  }

  // Triage
  TRIAGE.forEach((t, i) => {
    const box = mk('div', undefined, 'card');
    box.appendChild(mk('span', `Q${i + 1}`, 'ref'));
    box.appendChild(Object.assign(mk('p', t.q, 'q'), { id: 'l-' + t.id }));
    box.appendChild(segmented(t.id, 'l-' + t.id, tri[t.id], [['yes', 'Yes', '✓'], ['no', 'No', '✗'], ['unsure', 'Not sure', '?']], (v) => {
      tri[t.id] = v;
      const o = triage(tri);
      $('triage-out').textContent = o.text;
      $('triage-out').hidden = o.key === 'pending';
    }));
    $('triage').appendChild(box);
  });

  // Questionnaire + section navigator
  const form = $('form');
  const nav = $('nav');
  const groups = [];
  const cards = [];
  let lastGroup = '';
  QUESTIONS.forEach((q, i) => {
    if (q.group !== lastGroup) {
      const gid = 'g-' + groups.length;
      const h = mk('h3', q.group);
      h.id = gid;
      form.appendChild(h);
      const a = mk('a');
      a.href = '#' + gid;
      const ring = mk('span', undefined, 'ring');
      a.append(ring, mk('span', q.group));
      nav.appendChild(a);
      groups.push({ name: q.group, ring, total: 0, done: 0 });
      lastGroup = q.group;
    }
    groups[groups.length - 1].total++;
    const card = mk('div', undefined, 'card');
    card.appendChild(mk('span', `${String(i + 1).padStart(2, '0')} · ${q.ref}`, 'ref'));
    card.appendChild(Object.assign(mk('p', q.q, 'q'), { id: 'l-' + q.id }));
    card.appendChild(segmented(q.id, 'l-' + q.id, answers[q.id], OPTS, (v) => {
      answers[q.id] = v;
      progress();
    }));
    const d = mk('details');
    d.appendChild(mk('summary', 'Why / reference'));
    d.appendChild(mk('p', `${q.why} Reference: ${q.ref}.`));
    card.appendChild(d);
    card.dataset.group = String(groups.length - 1);
    card.addEventListener('focusin', () => setCurrent(cards.indexOf(card), false));
    form.appendChild(card);
    cards.push({ q, el: card });
    card._i = cards.length - 1;
  });

  function progress() {
    const n = Object.keys(answers).length;
    $('prog').value = n;
    $('prog').max = QUESTIONS.length;
    $('prog-text').textContent = `${n}/${QUESTIONS.length} answered`;
    groups.forEach((g) => { g.done = 0; });
    cards.forEach((c) => { if (answers[c.q.id]) groups[Number(c.el.dataset.group)].done++; });
    groups.forEach((g) => {
      const p = Math.round((g.done / g.total) * 100);
      g.ring.style.setProperty('--p', p + '%');
      g.ring.parentElement.title = `${g.done}/${g.total} answered`;
      g.ring.parentElement.classList.toggle('done', g.done === g.total);
    });
  }
  progress();

  // Keyboard answering: 1-4 answer, J/K move
  let cur = -1;
  function setCurrent(i, scroll) {
    if (i < 0 || i >= cards.length) return;
    cards.forEach((c) => c.el.classList.remove('current'));
    cur = i;
    cards[i].el.classList.add('current');
    if (scroll) cards[i].el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'radio'))) return;
    const k = e.key.toLowerCase();
    if (k === 'j' || k === 'k') {
      e.preventDefault();
      const next = cur < 0 ? 0 : cur + (k === 'j' ? 1 : -1);
      setCurrent(Math.max(0, Math.min(cards.length - 1, next)), true);
    } else if (['1', '2', '3', '4'].includes(k) && cur >= 0) {
      e.preventDefault();
      const c = cards[cur];
      const v = OPTS[Number(k) - 1][0];
      answers[c.q.id] = v;
      c.el.querySelectorAll('input').forEach((r) => { r.checked = r.value === v; });
      progress();
      setCurrent(Math.min(cards.length - 1, cur + 1), true);
    }
  });

  function row(g) {
    const li = mk('li');
    li.append(mk('span', severity(g.w), 'sev sev-' + severity(g.w).toLowerCase()), mk('strong', `${g.group} `), mk('code', g.ref), ' — ' + g.fix);
    return li;
  }

  function render() {
    const out = $('result');
    out.hidden = false;
    out.textContent = '';
    const n = Object.keys(answers).length;
    if (n < MIN_ANSWERS) {
      out.appendChild(mk('p', `Answer at least ${MIN_ANSWERS} questions to see your score (${n} so far). Tip: press J to start, then 1-4.`, 'empty'));
      return;
    }
    const r = score(answers);
    const head = mk('div', undefined, 'score');
    const h = mk('h2', undefined);
    h.tabIndex = -1;
    h.append(mk('span', String(r.score), 'big'), mk('span', '/100', 'of'));
    head.append(h, mk('p', r.band + ' (indicative)', 'band band-' + r.band.split(' ')[0].toLowerCase()));
    out.appendChild(head);
    out.appendChild(mk('p', 'Self-assessment, not certification. "Not sure" and unanswered count as 0 and are listed under "needs investigation".', 'note'));

    out.appendChild(mk('h3', 'Top 3 things to do this month'));
    const top = mk('ol', undefined, 'gaps');
    r.top.forEach((g) => top.appendChild(row(g)));
    out.appendChild(top);

    out.appendChild(mk('h3', 'By area'));
    Object.entries(r.groups).forEach(([g, v]) => {
      const pct = Math.round((v.got / v.total) * 100);
      const rw = mk('div', undefined, 'bar');
      rw.appendChild(mk('span', g));
      const m = document.createElement('meter');
      m.min = 0; m.max = 100; m.low = 35; m.high = 70; m.optimum = 100; m.value = pct;
      m.setAttribute('aria-label', g);
      rw.append(m, mk('span', pct + '%', 'pct'));
      out.appendChild(rw);
    });

    out.appendChild(mk('h3', 'Gaps, highest impact first'));
    const ol = mk('ol', undefined, 'gaps');
    r.gaps.forEach((g) => ol.appendChild(row(g)));
    out.appendChild(ol);
    if (r.unknown.length) {
      out.appendChild(mk('h3', 'Needs investigation'));
      const ul = mk('ul', undefined, 'gaps');
      r.unknown.forEach((g) => { const li = mk('li'); li.append(mk('span', '?', 'sev sev-unknown'), g.q + ' ', mk('code', g.ref)); ul.appendChild(li); });
      out.appendChild(ul);
    }

    const md = toMarkdown(answers);
    const actions = mk('p', undefined, 'noprint');
    const flash = (b, ok, label) => { b.textContent = ok; setTimeout(() => { b.textContent = label; }, 1800); };
    const mkCopy = (label, text) => {
      const b = mk('button', label);
      b.type = 'button';
      b.addEventListener('click', () => navigator.clipboard.writeText(text).then(() => flash(b, 'Copied', label), () => flash(b, 'Copy failed: select manually', label)));
      return b;
    };
    const dl = mk('a', 'Download .md', 'btn alt');
    dl.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    dl.download = 'cra-readiness-checklist.md';
    const pr = mk('button', 'Print', 'alt');
    pr.type = 'button';
    pr.addEventListener('click', () => window.print());
    actions.append(mkCopy('Copy checklist (Markdown)', md), dl, pr);
    out.appendChild(actions);

    const b = badge(r.score);
    const bd = mk('div', undefined, 'noprint');
    bd.append(mk('h3', 'README badge'), Object.assign(mk('pre'), {}), mkCopy('Copy badge', b));
    bd.querySelector('pre').appendChild(mk('code', b));
    bd.appendChild(mk('p', 'The badge is a static image link served by shields.io; adding it to a README makes readers\' browsers request it from there.', 'note'));
    out.appendChild(bd);

    const hash = '#r=' + encode(answers);
    history.replaceState(null, '', hash);
    out.appendChild(mk('p', `Your answers are encoded in this page's URL (private to whoever you share it with; nothing is sent to a server): ${location.origin}${location.pathname}${hash}`, 'note noprint'));
    out.appendChild(mk('p', 'Indicative self-assessment only. Not legal advice and not a conformity assessment.', 'disclaimer'));
    h.focus();
    out.scrollIntoView({ behavior: 'smooth' });
  }
  $('go').addEventListener('click', render);
  $('go2').addEventListener('click', render);
  if (badLink) {
    const out = $('result');
    out.hidden = false;
    out.appendChild(mk('p', "Couldn't read this result link. It may be truncated or from an older version of the check. Answer the questions below to create a new one.", 'err'));
    history.replaceState(null, '', location.pathname);
  } else if (Object.keys(answers).length >= MIN_ANSWERS) render();

  document.querySelectorAll('button[data-copy]').forEach((b) => {
    b.addEventListener('click', () => {
      const pre = document.getElementById(b.dataset.copy).querySelector('pre:not([hidden])');
      navigator.clipboard.writeText(pre.textContent).then(
        () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1800); },
        () => { b.textContent = 'Select manually'; setTimeout(() => { b.textContent = 'Copy'; }, 2500); }
      );
    });
  });

  // Tabs (Tag / SHA-pinned)
  const tabs = [...document.querySelectorAll('[role=tab]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }));
  tabs.forEach((t) => t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const o = tabs[(tabs.indexOf(t) + 1) % tabs.length];
      o.focus();
      o.click();
    }
  }));

  // Theme toggle (persisted); default follows the OS
  const root = document.documentElement;
  const isLight = () => (root.dataset.theme ? root.dataset.theme === 'light' : matchMedia('(prefers-color-scheme: light)').matches);
  $('theme').addEventListener('click', () => {
    const next = isLight() ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
    document.querySelector('meta[name=theme-color]').content = next === 'dark' ? '#0b0f14' : '#f7f9fc';
  });

  // Timeline: evenly spaced milestones; the today marker interpolates between neighbours
  const day = (s) => Date.parse(s) / 86400000;
  const nowD = Date.now() / 86400000;
  const items = [...document.querySelectorAll('[data-date]')];
  items.forEach((li) => {
    const passed = day(li.dataset.date) <= nowD;
    li.classList.add(passed ? 'passed' : 'upcoming');
    li.prepend(mk('span', passed ? 'Passed' : 'Upcoming', 'tag'));
  });
  const tl = document.querySelector('.tl');
  if (tl && items.length) {
    const ds = items.map((li) => day(li.dataset.date));
    let idx = ds.filter((d) => d <= nowD).length - 1;
    let pos;
    if (idx < 0) pos = 0;
    else if (idx >= ds.length - 1) pos = 75;
    else pos = (idx + (nowD - ds[idx]) / (ds[idx + 1] - ds[idx])) * (75 / (ds.length - 1));
    tl.style.setProperty('--now', pos.toFixed(1) + '%');
    tl.style.setProperty('--fill', (pos / 75 * 100).toFixed(1) + '%');
    tl.dataset.now = 'today';
    const last = items[items.length - 1];
    const left = Math.ceil(ds[ds.length - 1] - nowD);
    last.appendChild(mk('span', left > 0 ? `${left} days to go` : 'In force', 'count'));
  }

  const tbl = $('weights');
  QUESTIONS.forEach((q) => {
    const tr = mk('tr');
    tr.append(mk('td', q.group), mk('td', q.q), mk('td', `${q.w} (${severity(q.w)})`));
    tbl.appendChild(tr);
  });

  // Scrollspy: top nav and section navigator
  const spy = (links, targets) => {
    const set = () => {
      const y = window.scrollY + 160;
      let active = -1;
      targets.forEach((t, i) => { if (t && t.offsetTop <= y) active = i; });
      links.forEach((l, i) => { if (i === active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    };
    return set;
  };
  const topLinks = [...document.querySelectorAll('.links a[href^="#"]')];
  const topSet = spy(topLinks, topLinks.map((a) => document.querySelector(a.getAttribute('href'))));
  const navLinks = [...nav.querySelectorAll('a')];
  const navSet = spy(navLinks, navLinks.map((a) => document.querySelector(a.getAttribute('href'))));
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => { topSet(); navSet(); tick = false; });
  }, { passive: true });
  topSet();
  navSet();
})();
