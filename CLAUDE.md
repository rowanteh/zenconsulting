# Zen Consulting website (zenconsulting.co.nz)

Astro site, replacing the old Hugo site. Not live yet: launch is stage 6 of the rebuild. Progress and decisions are in the "Zen Website" project on claude.ai (build-progress.md, website-build-plan.md).

## Where things are
- GitHub repo: rowanteh/zenconsulting. This folder is a git worktree of ../zenconsulting, on the `astro-site` branch.
- `src/pages`: pages. `src/components`, `src/layouts`: shared parts. `src/styles/global.css`: brand colours and shared styles.
- `src/content`: case studies, insights, privacy policy and terms (wording in markdown).
- `src/data`: service page wording (`servicePages.ts`), self-assessment questions (`assessment.ts`), links and launch settings (`site.ts`), old-address redirects (`redirects.mjs`).
- `static`: images, CNAME and robots.txt, served as they are.
- `azure-function`: the code behind the contact and self-assessment forms. It runs in Azure and is deployed separately (see its README). Publishing the website doesn't update it.

## Commands
- `npm run dev`: preview at http://localhost:4321/
- `npm run build`: production build into `dist`. Run it before any release.
- `npm test` in `azure-function`: form tests. Run them after changing `azure-function` or `src/data/assessment.ts`: the scoring must match in both places.

## How Rowan works
- Rowan previews and commits in VS Code. He doesn't use GitHub directly: Claude handles pushing, pull requests, merging and checking releases.
- Explain git and GitHub in plain language.

## Releasing
- **The live site is still the Hugo site**, served by GitHub Pages from the `gh-pages` branch. Pushing `astro-site` doesn't change it.
- `test` is frozen until launch. Don't release from it, and don't copy case studies from it: `src/content/case-studies` here is the master copy.
- `.github/workflows/main.yml` publishes from `main`, but GitHub Actions isn't enabled on the repo yet. Fix that at launch, then update this section.

## Rules
- Never commit directly to `main`, force-push, or put anything live without Rowan's explicit OK.
- Don't edit site files unless Rowan asks.
- Never change case study or testimonial wording: clients have approved it.
- Service names: AI Process Readiness, AI Governance, AI Adoption, AI Independent Review, AI Build. "AI" then a space, never a hyphen. Don't use "assurance".
- Say "method", not "framework", for our own methods. ("Framework" is fine for a client's governance framework.)
- Don't cite Gartner, Datacom, Deloitte, IDC or BoardPro, name Prosci, or mention ISO/IEC 42001.
- No passwords or keys in this folder.
