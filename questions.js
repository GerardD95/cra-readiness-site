/* Questionnaire data + scoring. Indicative only; not legal advice. */
(function (root) {
  const QUESTIONS = [
    { id: 'scope', group: 'Scope', w: 1, q: 'Do you know whether your product is a "product with digital elements" placed on the EU market (software, firmware, connected device, or a component of one)?', fix: 'Determine scope first: CRA covers products with digital elements that connect directly or indirectly to a device or network. Pure SaaS is generally out of scope except remote data processing solutions of a product. Non-commercial OSS is generally out of scope; commercial activity is the trigger. Confirm with counsel.' },
    { id: 'role', group: 'Scope', w: 1, q: 'Have you identified your CRA role (manufacturer, importer, distributor, or open-source steward)?', fix: 'Write down your role. Manufacturers carry the most obligations; open-source stewards have a lighter regime (security policy, cooperation with authorities, reporting).' },
    { id: 'class', group: 'Scope', w: 1, q: 'Have you checked whether your product falls in the "important" (Class I/II) or "critical" categories?', fix: 'Check Annex III/IV and the implementing regulation. Class I/II and critical products need stricter conformity assessment than default products.' },
    { id: 'risk', group: 'Product security', w: 3, q: 'Do you have a documented cybersecurity risk assessment for the product?', fix: 'Create a threat model / risk assessment covering intended use and reasonably foreseeable misuse. It drives which Annex I requirements apply and goes in the technical file.' },
    { id: 'secure-default', group: 'Product security', w: 2, q: 'Is the product shipped with a secure-by-default configuration (no default passwords, minimal attack surface)?', fix: 'Remove default credentials, disable unneeded services, and document secure configuration.' },
    { id: 'vuln-free', group: 'Product security', w: 2, q: 'Do you test for known exploitable vulnerabilities before each release?', fix: 'Add dependency and code scanning to CI and block releases with known exploitable vulnerabilities.' },
    { id: 'access', group: 'Product security', w: 1, q: 'Does the product protect against unauthorised access (authentication, access control) and protect data confidentiality/integrity (encryption in transit/at rest where relevant)?', fix: 'Review authN/authZ and cryptography against Annex I Part I; document the decisions.' },
    { id: 'updates', group: 'Product security', w: 3, q: 'Can you deliver security updates to users (ideally automatically, separate from feature updates)?', fix: 'Define an update mechanism and make security fixes available without forcing feature changes where technically feasible.' },
    { id: 'sbom', group: 'Vulnerability handling', w: 3, q: 'Do you maintain an SBOM (machine-readable, at least top-level dependencies) for each release?', fix: 'Generate CycloneDX or SPDX SBOMs in CI and keep them with release artifacts.' },
    { id: 'cvd', group: 'Vulnerability handling', w: 3, q: 'Do you have a published coordinated vulnerability disclosure policy with a contact address?', fix: 'Publish SECURITY.md or a security.txt with a monitored contact and expected response times.' },
    { id: 'monitor', group: 'Vulnerability handling', w: 2, q: 'Do you monitor your dependencies for newly disclosed vulnerabilities and fix them without delay?', fix: 'Enable Dependabot/Renovate and OSV or similar alerts; define a triage SLA.' },
    { id: 'advisories', group: 'Vulnerability handling', w: 1, q: 'Do you publicly disclose fixed vulnerabilities (advisories) with description and remediation advice?', fix: 'Use GitHub security advisories or equivalent and request CVE IDs where appropriate.' },
    { id: 'support', group: 'Vulnerability handling', w: 2, q: 'Have you defined and published a support period during which security updates are provided?', fix: 'Set a support period (the CRA expects at least 5 years unless the product is expected to be used for less) and state it with the product.' },
    { id: 'reporting', group: 'Incident reporting', w: 3, q: 'Do you have an internal process to report actively exploited vulnerabilities and severe incidents to your CSIRT and ENISA (early warning within 24h, notification within 72h, final report after)?', fix: 'Write a short runbook: who decides, who reports, which channel (ENISA single reporting platform), template texts. Reporting obligations already apply from 11 Sep 2026.' },
    { id: 'notify-users', group: 'Incident reporting', w: 1, q: 'Do you have a way to inform affected users about actively exploited vulnerabilities and mitigations?', fix: 'Keep a user contact channel (mailing list, advisory feed) and a notification template.' },
    { id: 'techfile', group: 'Documentation', w: 3, q: 'Do you keep a technical file (design, development, vulnerability handling, risk assessment, test evidence, SBOM) ready for 10 years / the support period?', fix: 'Start a technical-file folder following Annex VII. Keep it versioned next to the code.' },
    { id: 'userinfo', group: 'Documentation', w: 2, q: 'Do you provide user information and instructions (Annex II): manufacturer contact, secure use, how to install updates, support end date?', fix: 'Add a short security section to product docs covering Annex II items.' },
    { id: 'conformity', group: 'Documentation', w: 2, q: 'Have you identified the conformity assessment route (internal control vs. third party) and how you will issue the EU declaration of conformity and CE marking?', fix: 'Pick the module based on your product class and plan for the declaration of conformity (Annex V).' },
    { id: 'components', group: 'Supply chain', w: 2, q: 'Do you perform due diligence on third-party and open-source components (maintained? known issues? licence?) and report vulnerabilities to their maintainers?', fix: 'Define component selection criteria and an upstream reporting habit.' },
    { id: 'owner', group: 'Governance', w: 1, q: 'Is a named person or role responsible for CRA compliance?', fix: 'Assign an owner and a review cadence; the regulation and guidance are still being clarified.' }
  ];
  const ANSWERS = { yes: 1, partial: 0.5, no: 0 };

  function score(answers) {
    let total = 0, got = 0;
    const gaps = [];
    const groups = {};
    for (const q of QUESTIONS) {
      const a = answers[q.id];
      total += q.w;
      const v = ANSWERS[a] === undefined ? 0 : ANSWERS[a];
      got += v * q.w;
      groups[q.group] = groups[q.group] || { total: 0, got: 0 };
      groups[q.group].total += q.w;
      groups[q.group].got += v * q.w;
      if (v < 1) gaps.push({ id: q.id, group: q.group, w: q.w, status: a || 'no', fix: q.fix, q: q.q });
    }
    gaps.sort((x, y) => y.w * (1 - ANSWERS[y.status]) - x.w * (1 - ANSWERS[x.status]) || y.w - x.w);
    return { score: Math.round((got / total) * 100), gaps, groups };
  }

  function encode(answers) {
    return QUESTIONS.map((q) => ({ yes: 'y', partial: 'p', no: 'n' }[answers[q.id]] || '-')).join('');
  }
  function decode(s) {
    const out = {};
    if (!/^[ypn-]+$/.test(s || '')) return out;
    QUESTIONS.forEach((q, i) => {
      const c = s[i];
      if (c === 'y') out[q.id] = 'yes';
      else if (c === 'p') out[q.id] = 'partial';
      else if (c === 'n') out[q.id] = 'no';
    });
    return out;
  }

  const api = { QUESTIONS, score, encode, decode };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CRA = api;
})(typeof window !== 'undefined' ? window : globalThis);
