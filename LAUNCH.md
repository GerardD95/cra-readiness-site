# Launch & distribution plan

Principle: hand-written, genuinely useful posts. No scaled AI content, no spam, no unsolicited DMs. Disclose that you built the tool.

## Week 0 (human, ~1h)
1. Publish the Action to GitHub Marketplace (repo page > Releases > Draft release > tick "Publish this Action to the GitHub Marketplace"; accept the developer agreement; needs the user's click).
2. Enable GitHub Discussions on the site repo (Settings > Features) for pack-interest feedback.
3. Optional: connect Cloudflare Pages (see README) and enable Web Analytics.

## Weeks 1-4 (human, ~2h/week)
- Show HN: "Free CRA readiness check for repos (Action + 20-question gap check)". Honest framing, ask for rule feedback.
- Answer existing questions where people ask what to do for the CRA (e.g. openjs-foundation/security-wg#347, rocky-linux/operations#21): link only where relevant and say it is your tool.
- Post in r/opensource, r/devops, r/netsec-adjacent communities that allow tool posts; LinkedIn post for EU small vendors/IoT.
- Open PRs adding the Action to awesome-lists such as awesome-cra-compliance (follow their contribution rules).
- Run the Action on 5 well-known OSS repos via fork (not PRs) and write one honest blog post "How ready are popular OSS projects for the CRA?" with aggregate findings only; do not shame projects.

## Ongoing
- Update rules when Commission guidance/harmonised standards change; note changes in CHANGELOG.
- One new explainer per quarter, tied to a deadline.

## What the agent cannot do
Post under the user's accounts on HN/Reddit/LinkedIn, publish to Marketplace (needs ToS acceptance), or set up payments without approval.
