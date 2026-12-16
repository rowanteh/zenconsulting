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
- Rowan previews in VS Code or the browser. Claude commits and pushes (since December 2026 Rowan no longer commits himself), and handles pull requests, merging and checking releases. Rowan doesn't use GitHub directly.
- Explain git and GitHub in plain language.

## Releasing
GitHub Pages publishes from `main` using GitHub Actions (`.github/workflows/main.yml`). **Anything merged into `main` goes live within a minute or so.**
1. Each change starts on a new branch off an up-to-date `main`. Claude creates it and tells Rowan the name.
2. Rowan previews with `npm run build` / the localhost preview, or Claude does, and Rowan confirms.
3. Claude pushes the branch, opens a pull request into `main`, says in plain words what will go live, and merges only on Rowan's OK.
4. After merging, Claude deletes the branch, both locally and on GitHub.
5. Claude watches the Actions run finish and checks the live site.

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
- Don't cite Gartner, Datacom, Deloitte, IDC or BoardPro, or name Prosci.
- Rowan's credentials: he is "Claude certified", never "Anthropic certified". His BSI courses (AI Governance & ISO 42001 Readiness; ISO/IEC 22989 Fundamentals of AI) are certificates of completion: write "BSI-trained", never "BSI-certified" or "certified in ISO 42001". ISO/IEC 42001 may be mentioned in that context, including on the AI Governance page (this replaced an earlier rule not to mention it, December 2026).
- No passwords or keys in this folder.
- The forms' hidden `website` field is the spam honeypot (`azure-function/src/handler.js`: a filled-in `website` gets a fake success). If a company-website question is ever added to a form, rename the honeypot field in the form and the function in the same release.
