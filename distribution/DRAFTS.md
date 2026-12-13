# Ready-to-post drafts (CRA Readiness Kit)
Disclose "I built this". Not legal advice. Site: https://gerardd95.github.io/cra-readiness-site/

## A. Show HN
Title: Show HN: Free GitHub Action + 22-question gap check for the EU Cyber Resilience Act
Body: The CRA's reporting duties for manufacturers (24h early warning for actively exploited vulnerabilities) apply since 11 September 2026. I built a dependency-free GitHub Action that scans a repo for indicative signals (security/vulnerability disclosure policy, SBOM, dependency update automation, security scanning, support period) and prints a score and fix list, plus a browser-only questionnaire for what a repo can't show. It is indicative, not a conformity assessment, and makes no network calls. Action: https://github.com/GerardD95/cra-readiness-action Site: <url>. What signals am I missing?

## B. Article (dev.to / Hashnode): "A maintainer's CRA checklist you can run in CI"
Outline: 1) who is in scope (manufacturer vs open-source steward; cite Art. 3 and 24, link the steward page on the site) 2) what a repo can evidence (SECURITY.md / disclosure contact, SBOM, update automation, scanning, support period) 3) what it cannot (risk assessment, technical file, incident reporting process) 4) workflow snippet:
```yaml
- uses: actions/checkout@v4
- uses: GerardD95/cra-readiness-action@v1
  with: { fail-under: 0 }
```
5) link to the 22-question check. Tags: security, opensource, github, compliance. Include disclaimer.

## C. Reddit (r/opensource, r/cybersecurity)
Title: Free tool: check your repo for EU Cyber Resilience Act readiness signals (GitHub Action, MIT)
Text: Short version of A. End with: "Not legal advice; it only checks repo hygiene. Happy to take feedback on what to check." Check each subreddit's rules on self-promotion before posting.

## D. LinkedIn / Mastodon
"CRA reporting duties started on 11 Sep 2026. If you maintain software sold in the EU: I built a free GitHub Action and a 10-minute gap check that show where your repo stands (indicative only, not legal advice). <url> #CyberResilienceAct #opensource"

## E. Answer template for CRA questions (GitHub Discussions, forums)
"Practical first steps that a repo can evidence: a SECURITY.md with a disclosure contact, an SBOM, dependency update automation, security scanning, a stated support period. There is a free Action that checks these (disclosure: I wrote it): <link>. The remaining obligations (risk assessment, technical documentation, conformity procedure) need your legal/compliance people."

## F. Marketplace listing copy
Name: CRA Readiness Check. Short description: Indicative EU Cyber Resilience Act readiness scan for your repository (policy, SBOM, update automation, scanning, support period). Categories: Security, Code quality.
