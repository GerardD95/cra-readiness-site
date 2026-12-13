# Audience

## Who
Maintainers, tech leads and CTOs at small/mid EU software and IoT vendors (5-200 people, no compliance team), plus OSS stewards (foundations, commercial-OSS companies). Not hobbyists: they have no CRA obligation and won't pay.

## Context
They know the CRA exists, have a deadline (reporting since 11 Sep 2026, main obligations 11 Dec 2027), and don't know what "done" looks like. They are short on time, skeptical of compliance vendors, and wary of legal jargon. They live in GitHub, CI, and READMEs.

## Tone and vocabulary
Terse, concrete, engineer-to-engineer. Use their words: SBOM, CycloneDX/SPDX, SECURITY.md, Dependabot, advisory, CVE, support period, technical file, Annex I/VII. No "unlock", "empower", "seamless", "AI-powered", no fear marketing. State limits plainly ("repo hygiene, not conformity").

## Trust signals they look for
- Source is public, zero dependencies, no network calls, no data leaves the runner or browser.
- Article/Annex references, linked to the Commission page, with a review date.
- Explicit "not legal advice" and honest scope limits.
- A real maintainer account, changelog, tests, passing CI.
- Honest about what is free vs. not yet built.

## UI conventions they already use
README-first docs, copy-paste YAML with pinned major tag, job-summary tables with check/cross, `fail-under`-style thresholds, dark mode via `prefers-color-scheme`, monospace code blocks, no popups, no email gates, no cookie banners (none needed).

## What converts
- Action: one copy-paste snippet, result in under a minute, concrete fix list per failed check.
- Site: answer questions, get a prioritized gap list immediately, no signup.
- Paid pack (later): ready-to-edit templates that save days of writing, visible sample, clear scope, refund. Demand is measured via "Pack interest" issues before anything is sold.

## Design direction
Researched reference points of this audience: GitHub Security tab, OpenSSF Scorecard, Socket/Snyk reports, Linear. They scan for evidence first: a score, a reference (Art./Annex), a severity, a fix. Eyes land on the headline, then on artifacts (sample report, timeline), not on prose.

- **Identity:** security tooling, dark-first (light mode follows the OS). Near-black base, one restrained EU-blue accent for the regulatory frame, no gradients beyond a faint top glow. Deliberately different from the other products in this portfolio (paper/forms, dense diff tables, cockpit).
- **Typography:** monospace for kickers, article refs, scores and severity labels; clean system sans for body. System stacks only, so the page makes no third-party requests (a privacy claim this audience checks).
- **Colour:** blue / amber / vermilion scale, never red-green, and always paired with a glyph or label (✓ ◐ ✗ ?, ▲ High, ◆ Medium, ● Low) so colour is never the only signal. Text and UI contrast checked for AA in both schemes.
- **Layout:** timeline is the hero artifact (what is already in force, what is next, days remaining). Left sticky section navigator with completion rings, single-column checklist density, sticky progress and "Show my gaps".
- **Interaction:** keyboard answering (1-4, J/K), copyable Markdown checklist and README badge, print stylesheet. Designed empty, copy-failed and no-JS states.
- **Tone:** security-report language ("gap", "severity", references), no marketing.

### Polish pass 2
- Self-hosted fonts (Inter variable, JetBrains Mono 400/600, WOFF2 latin subsets, OFL licences in `fonts/`), `font-display:swap`, no third-party requests.
- Persisted theme toggle (default follows the OS). Small mono text measured at >= 4.5:1 on all panels in both themes.
- Timeline is explicitly "not to scale"; the today marker interpolates between milestones and the countdown sits in the 11 Dec 2027 node.
- Disclaimer is a one-line note in the hero with the full text at the bottom, to keep the first screen about the product.
- Scrollspy on the top nav and section navigator; visible focus ring everywhere.
- Result view needs >= 5 answers; unreadable share links get a plain-language message.
