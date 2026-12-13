# Metrics: how to measure

Goal of weeks 1-8: validate demand before asking to set up any payment. All sources are free.

| Signal | Where | Cadence |
|---|---|---|
| Action usage (repos using it) | GitHub code search: `"GerardD95/cra-readiness-action" path:.github/workflows` (count results); repo Insights > Dependency graph > Dependents | weekly |
| Action repo traffic (views, clones, referrers) | Repo Insights > Traffic (last 14 days only: record weekly in the table below) | weekly |
| Stars / forks / issues | repo pages; `gh api repos/GerardD95/cra-readiness-action --jq '.stargazers_count'` | weekly |
| Marketplace listing views | Marketplace page after publishing (manual release step) | weekly |
| Site visits | Cloudflare Web Analytics (free, cookieless) if deployed to Cloudflare Pages; otherwise GitHub Pages has none, so use `gh api repos/GerardD95/cra-readiness-site/traffic/views` for the repo only | weekly |
| Questionnaire completions | Not tracked by design (privacy). Proxy: shares of result URLs seen in referrers | n/a |
| Paid-pack demand | Count of issues/discussions titled "Pack interest" and replies | weekly |

Quick snapshot script:
```sh
for r in cra-readiness-action cra-readiness-site; do
  gh api repos/GerardD95/$r --jq '"\(.name) stars=\(.stargazers_count) forks=\(.forks_count) issues=\(.open_issues_count)"'
  gh api repos/GerardD95/$r/traffic/views --jq '"  views14d=\(.count) uniques=\(.uniques)"'
done
gh api -X GET search/code -f q='GerardD95/cra-readiness-action path:.github/workflows' --jq '"  repos using action (code hits)=\(.total_count)"'
```

## Decision gates (my suggested thresholds, adjust freely)
- After 4 weeks: >= 5 external repos using the Action OR >= 100 unique site visitors/week -> continue distribution.
- Ask coordinator to approve a payment path (merchant of record) only if >= 10 pack-interest signals (issues, replies, emails) from real vendors.
- Below those after 8 weeks: treat as a failed bet; stop investing.

## Log
| Week | Stars | Action users | Site uniques | Pack interest | Notes |
|---|---|---|---|---|---|
