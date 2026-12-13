/* Questionnaire data + scoring. Indicative only; not legal advice.
   Article/Annex references are pointers into Regulation (EU) 2024/2847; verify against the official text. */
(function (root) {
  const QUESTIONS = [
    { id: 'scope', group: 'Scope', w: 1, q: 'Is your product software or hardware with a network connection (directly or via another device) that you make available in the EU as part of a business activity?', ref: 'Art. 2, Art. 3(1)', why: 'Scope trigger. Commercial activity and a data connection put a product in scope.', fix: 'Confirm scope: products with digital elements that connect directly or indirectly to a device or network, supplied in the course of a commercial activity (Art. 2). Counsel should confirm borderline cases.' },
    { id: 'role', group: 'Scope', w: 1, q: 'Have you identified your CRA role (manufacturer, importer, distributor, or open-source steward)?', ref: 'Art. 13, 18-20, 24', why: 'Manufacturers carry most duties; stewards have a lighter regime.', fix: 'Write down your role. Manufacturers: Art. 13. Importers/distributors: Art. 19-20. Open-source stewards: Art. 24 (security policy, cooperation with authorities, reporting).' },
    { id: 'class', group: 'Scope', w: 1, q: 'Have you checked whether your product is in the "important" (Class I/II) or "critical" categories?', ref: 'Art. 7-8, Annex III-IV', why: 'Higher classes need stricter conformity assessment.', fix: 'Check Annex III/IV and the Commission implementing acts. Class I/II and critical products cannot always self-assess.' },
    { id: 'risk', group: 'Product security', w: 3, q: 'Do you have a documented cybersecurity risk assessment for the product?', ref: 'Art. 13(2)-(3), Annex I Part I(1)', why: 'Drives which Annex I requirements apply and goes in the technical file.', fix: 'Write a threat model covering intended use and reasonably foreseeable misuse; version it with the code.' },
    { id: 'secure-default', group: 'Product security', w: 2, q: 'Does the product ship secure by default (no default passwords, minimal attack surface)?', ref: 'Annex I Part I(2)(a)-(b)', why: 'Default credentials and open services are the classic IoT failure.', fix: 'Remove default credentials, disable unneeded services and ports, document the secure configuration.' },
    { id: 'vuln-free', group: 'Product security', w: 2, q: 'Do you test for known exploitable vulnerabilities before each release?', ref: 'Annex I Part I(2)(a), Part II(3)', why: 'Products must be placed on the market without known exploitable vulnerabilities.', fix: 'Add dependency and code scanning (OSV-Scanner, CodeQL, Trivy) to CI; block releases on exploitable findings.' },
    { id: 'access', group: 'Product security', w: 1, q: 'Does the product enforce authentication and access control, and encrypt sensitive data in transit and at rest?', ref: 'Annex I Part I(2)(d)-(e)', why: 'Protection of access, confidentiality and integrity.', fix: 'Review authN/authZ and crypto choices against Annex I Part I; record the decisions in the risk assessment.' },
    { id: 'updates', group: 'Product security', w: 3, q: 'Can you deliver security updates to users, separate from feature updates where technically feasible?', ref: 'Annex I Part I(2)(c), Part II(7)-(8)', why: 'Security patches must be disseminated without delay and free of charge.', fix: 'Define an update channel and a way to ship security fixes without forcing feature changes.' },
    { id: 'sbom', group: 'Vulnerability handling', w: 3, q: 'Do you maintain an SBOM (machine-readable, at least top-level dependencies) for each release?', ref: 'Annex I Part II(1)', why: 'SBOM = software bill of materials: the inventory of components you ship.', fix: 'Generate CycloneDX or SPDX in CI (e.g. anchore/sbom-action) and attach it to releases.' },
    { id: 'cvd', group: 'Vulnerability handling', w: 3, q: 'Do you have a published coordinated vulnerability disclosure (CVD) policy with a contact address?', ref: 'Annex I Part II(5)-(6)', why: 'Researchers need a documented, monitored way to reach you.', fix: 'Publish SECURITY.md or security.txt with a monitored contact and expected response times.' },
    { id: 'monitor', group: 'Vulnerability handling', w: 2, q: 'Do you monitor dependencies for newly disclosed vulnerabilities and fix them without delay?', ref: 'Annex I Part II(2)-(3)', why: 'Vulnerabilities must be addressed without delay, with regular testing.', fix: 'Enable Dependabot/Renovate and OSV alerts; set a triage SLA.' },
    { id: 'advisories', group: 'Vulnerability handling', w: 1, q: 'Do you publicly disclose fixed vulnerabilities (advisory with description and remediation)?', ref: 'Annex I Part II(4)', why: 'Once a fix is available, users must be told what was fixed.', fix: 'Use GitHub security advisories or equivalent; request CVE IDs where appropriate.' },
    { id: 'support', group: 'Vulnerability handling', w: 2, q: 'Have you defined and published a support period during which you provide security updates?', ref: 'Art. 13(8)', why: 'Support period is at least 5 years unless the product is expected to be used for less.', fix: 'Set the support period, state it with the product, and keep it in the technical file.' },
    { id: 'reporting', group: 'Incident reporting', w: 3, q: 'Do you have a process to send an early warning within 24 h and a notification within 72 h when you learn of an actively exploited vulnerability or severe incident?', ref: 'Art. 14(2)-(4)', why: 'Applies since 11 Sep 2026. Early warning 24 h, notification 72 h.', fix: 'Write a one-page runbook: who decides, who files, which channel, message templates, on-call cover for weekends.' },
    { id: 'report-contact', group: 'Incident reporting', w: 2, q: 'Do you know which CSIRT you report to and have access to the ENISA single reporting platform?', ref: 'Art. 14(1), (7)', why: 'Reports go via the single reporting platform to your designated CSIRT and ENISA.', fix: 'Identify your coordinating CSIRT (country of main establishment), register for the platform when available, and name a contact person.' },
    { id: 'report-final', group: 'Incident reporting', w: 2, q: 'Can you produce the final report (vulnerabilities: within 14 days after a fix is available; severe incidents: within 1 month of the notification)?', ref: 'Art. 14(2)(c), (4)(c)', why: 'Final report content: description, severity, root cause, mitigations applied.', fix: 'Add a final-report template (severity, root cause, fix, affected versions) to the runbook.' },
    { id: 'notify-users', group: 'Incident reporting', w: 1, q: 'Can you inform affected users about actively exploited vulnerabilities and mitigations?', ref: 'Art. 14(8)', why: 'Users must be told what to do, not only that something happened.', fix: 'Keep a user channel (mailing list, advisory feed) and a notification template.' },
    { id: 'techfile', group: 'Documentation', w: 3, q: 'Do you keep a technical file (design, development, vulnerability handling, risk assessment, test evidence, SBOM)?', ref: 'Art. 13(12)-(13), Annex VII', why: 'Keep it for 10 years or the support period, whichever is longer.', fix: 'Start a versioned technical-file folder following Annex VII.' },
    { id: 'userinfo', group: 'Documentation', w: 2, q: 'Do you provide user information (Annex II): manufacturer contact, secure use, how to install updates, support end date?', ref: 'Art. 13(18), Annex II', why: 'Users need instructions and a way to reach you.', fix: 'Add a short security section to the product docs covering the Annex II items.' },
    { id: 'conformity', group: 'Documentation', w: 2, q: 'Do you know your conformity assessment route and how you will issue the EU declaration of conformity and CE marking?', ref: 'Art. 28-29, Art. 32', why: 'Internal control vs. third-party assessment depends on product class.', fix: 'Pick the procedure for your class and draft the declaration of conformity (Annex V).' },
    { id: 'components', group: 'Supply chain', w: 2, q: 'Do you do due diligence on third-party and open-source components, and report vulnerabilities you find to their maintainers?', ref: 'Art. 13(5)-(6)', why: 'You are responsible for what you ship, including dependencies.', fix: 'Define component selection criteria (maintained? known issues? licence?) and an upstream reporting habit.' },
    { id: 'owner', group: 'Governance', w: 1, q: 'Is a named person or role responsible for CRA compliance?', ref: 'Good practice', why: 'Guidance and standards are still evolving; someone has to track them.', fix: 'Assign an owner and a review cadence.' }
  ];

  const VAL = { yes: 1, partial: 0.5, no: 0, unknown: 0 };

  function score(answers) {
    let total = 0, got = 0;
    const gaps = [], unknown = [], groups = {};
    for (const q of QUESTIONS) {
      const a = answers[q.id] || 'unknown';
      total += q.w;
      const v = VAL[a];
      got += v * q.w;
      const g = (groups[q.group] = groups[q.group] || { total: 0, got: 0 });
      g.total += q.w;
      g.got += v * q.w;
      if (a === 'unknown') unknown.push({ id: q.id, group: q.group, w: q.w, status: a, fix: q.fix, q: q.q, ref: q.ref });
      else if (v < 1) gaps.push({ id: q.id, group: q.group, w: q.w, status: a, fix: q.fix, q: q.q, ref: q.ref });
    }
    const impact = (x) => x.w * (1 - VAL[x.status]);
    gaps.sort((x, y) => impact(y) - impact(x) || y.w - x.w);
    unknown.sort((x, y) => y.w - x.w);
    const s = Math.round((got / total) * 100);
    return { score: s, band: band(s), gaps, unknown, groups, top: gaps.concat(unknown).sort((x, y) => impact2(y) - impact2(x)).slice(0, 3) };
  }
  function severity(w) { return w >= 3 ? 'High' : w === 2 ? 'Medium' : 'Low'; }
  function badge(s) {
    const c = s >= 70 ? 'blue' : s >= 35 ? 'orange' : 'red';
    return `[![CRA readiness: ${s}/100](https://img.shields.io/badge/CRA%20readiness-${s}%2F100-${c})](https://gerardd95.github.io/cra-readiness-site/)`;
  }
  function impact2(x) { return x.w * (1 - VAL[x.status]); }

  function band(s) {
    return s >= 70 ? 'Well prepared' : s >= 35 ? 'Getting there' : 'Early stage';
  }

  // Scope triage: three yes/no/unsure answers -> outcome
  const TRIAGE = [
    { id: 't-commercial', q: 'Do you make software or hardware available in the EU as part of a business activity (selling, paid support, monetising)?' },
    { id: 't-saas', q: 'Is it purely a hosted service (SaaS) that users reach remotely, with nothing they install or run?' },
    { id: 't-oss', q: 'Is it an open-source project you maintain without commercial activity (no sales, no paid support)?' }
  ];
  function triage(a) {
    const c = a['t-commercial'], s = a['t-saas'], o = a['t-oss'];
    if (!c || !s || !o) return { key: 'pending', text: 'Answer all three.' };
    if (c === 'no' && o === 'yes') return { key: 'oss', text: 'Likely out of scope as a non-commercial open-source project. If a company or foundation systematically supports it for commercial use, the open-source steward regime (Art. 24) may apply to them. If you monetise it later, you become a manufacturer.' };
    if (s === 'yes') return { key: 'saas', text: 'Pure SaaS is generally out of scope, but a remote data processing solution that is part of a product with digital elements (for example the cloud backend of an app or device) is in scope (Art. 3(2)). Check that, then continue.' };
    if (c === 'yes') return { key: 'manufacturer', text: 'You are likely a manufacturer (Art. 13). Continue with the questions below.' };
    return { key: 'unclear', text: 'Unclear. Continue and treat yourself as a manufacturer to be safe, and ask counsel to confirm scope.' };
  }

  const CODES = { yes: 'y', partial: 'p', no: 'n', unknown: 'u' };
  function encode(answers) {
    return QUESTIONS.map((q) => CODES[answers[q.id]] || '-').join('');
  }
  function decode(s) {
    const out = {};
    if (!/^[ypnu-]+$/.test(s || '')) return out;
    const rev = { y: 'yes', p: 'partial', n: 'no', u: 'unknown' };
    QUESTIONS.forEach((q, i) => { if (rev[s[i]]) out[q.id] = rev[s[i]]; });
    return out;
  }

  function toMarkdown(answers) {
    const r = score(answers);
    const L = [];
    L.push(`# CRA readiness checklist (indicative): ${r.band}, ${r.score}/100`);
    L.push('');
    L.push('_Self-assessment, not legal advice or a conformity assessment. Regulation (EU) 2024/2847._');
    L.push('');
    L.push('## Top actions');
    r.top.forEach((g) => L.push(`- [ ] **[${severity(g.w)}] ${g.group}** (${g.ref}): ${g.fix}`));
    L.push('');
    L.push('## All gaps');
    r.gaps.forEach((g) => L.push(`- [ ] [${severity(g.w)}] ${g.status === 'partial' ? '(partly) ' : ''}**${g.group}** (${g.ref}): ${g.fix}`));
    if (r.unknown.length) {
      L.push('');
      L.push('## Needs investigation (answered "Not sure" or skipped)');
      r.unknown.forEach((g) => L.push(`- [ ] ${g.q} (${g.ref})`));
    }
    return L.join('\n') + '\n';
  }

  const api = { severity, badge, QUESTIONS, TRIAGE, triage, score, band, encode, decode, toMarkdown };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CRA = api;
})(typeof window !== 'undefined' ? window : globalThis);
