# Zen Consulting website (zenconsulting.co.nz)

Astro site, live since 8 December 2026 (it replaced the old Hugo site). Progress and decisions are in the "Zen Website" project on claude.ai (build-progress.md, website-build-plan.md).

## Where things are
- GitHub repo: rowanteh/zenconsulting. The site lives in ~/Documents/zen-solutions/zen-website. main is the live branch: GitHub Actions publishes it on every merge.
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
GitHub Pages publishes from `main` using GitHub Actions (`.github/workflows/main.yml`). **Anything merged into `main` goes live within a minute or so.**
1. Rowan runs `npm run build`, checks the preview, then commits and pushes `astro-site` in VS Code.
2. Claude checks `astro-site` on GitHub has his latest commit, and says in plain words what will go live.
3. On Rowan's OK, Claude opens a pull request from `astro-site` into `main` and merges it. Keep the `astro-site` branch afterwards.
4. Claude watches the Actions run finish and checks the live site.

- `test` holds the old Hugo site and is retired. Never merge it into `main`: that would publish.
- `gh-pages` no longer feeds the live site.
- Old site backups: tag `hugo-final-2026` (source), branch `hugo-site-archive` (as published), and zenconsulting.zip in OneDrive (Marketing/Website).
- To bring the old site back, only with Rowan's OK: GitHub Settings > Pages, Source "Deploy from a branch", `hugo-site-archive`, / (root).

## Rules
- Never commit directly to `main`, force-push, or put anything live without Rowan's explicit OK.
- Don't edit site files unless Rowan asks.
- Never change case study or testimonial wording: clients have approved it.
- Service names: AI Process Readiness, AI Governance, AI Adoption, AI Independent Review, AI Build. "AI" then a space, never a hyphen. Don't use "assurance".
- Say "method", not "framework", for our own methods. ("Framework" is fine for a client's governance framework.)
- Don't cite Gartner, Datacom, Deloitte, IDC or BoardPro, name Prosci, or mention ISO/IEC 42001.
- No passwords or keys in this folder.
- The forms' hidden `website` field is the spam honeypot (`azure-function/src/handler.js`: a filled-in `website` gets a fake success). If a company-website question is ever added to a form, rename the honeypot field in the form and the function in the same release.
