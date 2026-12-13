# Distribution plan: CRA Readiness Kit

Audience: open-source maintainers and product-security staff at software vendors facing EU Cyber Resilience Act duties (reporting applies since 11 Sep 2026). Site: https://gerardd95.github.io/cra-readiness-site/ ; Action: https://github.com/GerardD95/cra-readiness-action
Principle: factual, "not legal advice", disclose authorship, no spam, no bought links.

## Done without any login
- IndexNow ping on deploy, sitemap/canonical/JSON-LD (WebApplication + FAQPage; Article on the steward page), robots.txt.
- Cookie-free visit counter (`count.js`), flows to the dashboard.
- GitHub topics and homepage on both repos.
- **PR submitted:** https://github.com/cra-compliance-lab/awesome-cra-compliance/pull/33 (Community, Portals & Further Reading). Follow it; adjust section if the maintainer asks.

## Ranked channels
| # | Channel | Needs | Notes |
|---|---|---|---|
| 1 | Google Search Console + Bing Webmaster | user login | Highest-value SEO signal; CRA queries are rising |
| 2 | Awesome-CRA lists via PR | personal GitHub | #33 sent. Second list `keanonollet-max/awesome-cyber-resilience-act` (1 star, low value): optional later |
| 3 | GitHub Marketplace listing for `cra-readiness-action` | user click: release -> "Publish this Action to the GitHub Marketplace" + accept developer agreement | Discoverable in Actions search; `action.yml` exists. Needs name/branding/icon fields checked |
| 4 | GitHub Discussions / issues in CRA-related OSS communities (Eclipse ORC WG, OpenSSF, CycloneDX) | personal GitHub | Answer real "how do we prepare" questions; link only if relevant |
| 5 | dev.to / Hashnode article | account (GitHub OAuth) | draft B |
| 6 | Show HN | HN account | draft A |
| 7 | Reddit r/opensource, r/cybersecurity, r/devsecops | account; read self-promo rules | draft C |
| 8 | LinkedIn / Mastodon post | personal account | draft D short post |

## Measurement
Counter keys `cra-readiness-kit-*`; GitHub stars/forks on the Action repo (dashboard `github` block).
