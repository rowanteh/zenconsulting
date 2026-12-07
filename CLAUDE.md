# Zen Consulting website (zenconsulting.co.nz)

Hugo site. GitHub repo: rowanteh/zenconsulting (Rowan's own account; moved from Anthony-Teh/zenconsulting in Dec 2026).
The live site is served by GitHub Pages from the `gh-pages` branch (built output only), with custom domain zenconsulting.co.nz.
The GitHub Actions deploy workflow (.github/workflows/main.yml) currently does NOT run on this repo (Actions shows as not enabled), so pushing to `main` does not update the live site. Until that is fixed, publish by building locally and pushing to `gh-pages` (steps below).

## How Rowan works
- Rowan edits site files in VS Code on the `test` branch and previews them at http://localhost:1313/ (`npm run test`).
- Rowan doesn't use GitHub directly. Claude handles all git and GitHub work: committing, pushing, pull requests, merging and publishing.
- Don't edit site files unless Rowan asks.

## Releasing test to main and publishing ("push to live", "push test to main")
1. Make sure the `test` branch is checked out.
2. If there are uncommitted changes, list them in plain words and commit them on `test` with a short descriptive message. Skip Office temp files (`~$*`) and ask about anything that looks accidental.
3. `git fetch origin`, then push `test` to GitHub (`git push origin test`).
4. Summarise what will go live: the commits and changed files in `origin/main..test`, in plain language.
5. Wait for Rowan's OK, then open a pull request from `test` into `main` and merge it (`gh pr create` / `gh pr merge`).
6. Publish: check out the updated `main`, run `npm run project-setup` and `npm run build`, copy `public/` into a separate temporary folder, add a `CNAME` file containing `zenconsulting.co.nz` and an empty `.nojekyll` file, and push that folder's contents to the `gh-pages` branch (replacing its contents). Never commit `public/` to `main` or `test`.
7. Check https://zenconsulting.co.nz/ shows the change (allow a few minutes) and report back in plain words.
8. Bring local `main` up to date, merge `main` back into `test` so they match, push `test`, and leave `test` checked out.

## Rules
- Never commit directly to `main` or force-push `main` or `test`. Force-pushing `gh-pages` (built output only) is fine.
- Never merge into `main` or publish without Rowan's explicit OK.
- Never change GitHub Pages settings, the custom domain or DNS without asking.
- Explain git/GitHub outcomes in plain language; Rowan isn't a GitHub user.
