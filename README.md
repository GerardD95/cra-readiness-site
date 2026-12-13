# CRA readiness site

Static site (no framework, no build step beyond copying files): 20-question EU Cyber Resilience Act gap check, key dates, link to the free [GitHub Action](https://github.com/GerardD95/cra-readiness-action).

**Not legal advice.** Indicative self-assessment; verify with the official regulation (EU 2024/2847) and counsel.

Live (GitHub Pages): https://gerardd95.github.io/cra-readiness-site/

## Develop
`npm test` (scoring logic). Open `index.html` locally; answers stay in the URL hash, nothing is sent anywhere.

## Deploy
- **GitHub Pages** (already wired): `.github/workflows/pages.yml` tests and deploys on push to `main`.
- **Cloudflare Pages** (optional, needs a free Cloudflare login): dashboard > Workers & Pages > Create > Pages > Connect to Git > select this repo; build command `mkdir _site && cp -r index.html open-source-steward.html app.js questions.js theme.js style.css favicon.svg og.png robots.txt sitemap.xml _headers fonts _site/`, output dir `_site`. Then optionally enable free Web Analytics (see METRICS.md) and add the beacon script tag to `index.html`.

## Docs
- [LAUNCH.md](LAUNCH.md) distribution plan
- [METRICS.md](METRICS.md) how to measure
- [PAID_PACK_DESIGN.md](PAID_PACK_DESIGN.md) paid pack design (NOT on sale)
