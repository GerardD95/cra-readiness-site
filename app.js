(function () {
  const { QUESTIONS, score, encode, decode } = window.CRA;
  const form = document.getElementById('form');
  const result = document.getElementById('result');
  let answers = decode(location.hash.replace('#r=', ''));

  let lastGroup = '';
  QUESTIONS.forEach((q, i) => {
    if (q.group !== lastGroup) {
      const h = document.createElement('h3');
      h.textContent = q.group;
      form.appendChild(h);
      lastGroup = q.group;
    }
    const fs = document.createElement('fieldset');
    const lg = document.createElement('legend');
    lg.textContent = `${i + 1}. ${q.q}`;
    fs.appendChild(lg);
    [['yes', 'Yes'], ['partial', 'Partly'], ['no', 'No / not sure']].forEach(([v, label]) => {
      const l = document.createElement('label');
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = q.id;
      r.value = v;
      r.checked = answers[q.id] === v;
      r.addEventListener('change', () => { answers[q.id] = v; });
      l.append(r, ' ' + label);
      fs.appendChild(l);
    });
    form.appendChild(fs);
  });

  function render() {
    const r = score(answers);
    const answered = Object.keys(answers).length;
    result.hidden = false;
    result.textContent = '';
    const h = document.createElement('h2');
    h.textContent = `Readiness: ${r.score}/100`;
    result.appendChild(h);
    const p = document.createElement('p');
    p.textContent = `${answered}/${QUESTIONS.length} questions answered. Unanswered counts as "No".`;
    result.appendChild(p);
    const ul = document.createElement('ul');
    Object.entries(r.groups).forEach(([g, v]) => {
      const li = document.createElement('li');
      li.textContent = `${g}: ${Math.round((v.got / v.total) * 100)}%`;
      ul.appendChild(li);
    });
    result.appendChild(ul);
    const h2 = document.createElement('h3');
    h2.textContent = r.gaps.length ? 'Gaps, biggest first' : 'No gaps flagged';
    result.appendChild(h2);
    const ol = document.createElement('ol');
    r.gaps.forEach((g) => {
      const li = document.createElement('li');
      const b = document.createElement('strong');
      b.textContent = g.group + ': ';
      li.append(b, g.fix);
      ol.appendChild(li);
    });
    result.appendChild(ol);
    const share = document.createElement('p');
    const url = location.origin + location.pathname + '#r=' + encode(answers);
    history.replaceState(null, '', '#r=' + encode(answers));
    share.textContent = 'Bookmark/share this result (answers live only in the URL, nothing is sent anywhere): ' + url;
    result.appendChild(share);
    const d = document.createElement('p');
    d.className = 'disclaimer';
    d.textContent = 'Indicative self-assessment only. Not legal advice and not a conformity assessment.';
    result.appendChild(d);
    result.scrollIntoView({ behavior: 'smooth' });
  }
  document.getElementById('go').addEventListener('click', render);
  if (Object.keys(answers).length) render();
})();
