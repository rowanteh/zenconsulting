# Zen Consulting website rebuild: build plan

Hand-over for the Astro build sessions. Last updated 7 December 2026.

## Where things are
- **Design (Claude Design canvas):** https://claude.ai/artifact/A2qBjoHVR2oTKNcqqwgCmG. The colour pages are the boards ending in `Visual.dc.html`. The greyscale boards in the top row are the earlier wireframes, kept for reference only.
- **Website folder:** `/Users/rowanteh/Documents/zenconsulting` (Hugo today). GitHub repo `rowanteh/zenconsulting`. The live site is served from the `gh-pages` branch, because GitHub Actions won't run on the repo (fix this during the build). `CLAUDE.md` holds the release routine.
- **The `test` branch is frozen until launch.** It holds uncommitted content changes that must go live only with the new site:
  - "Rowan" changed to "Zen Consulting" in three case studies
  - Gartner references removed
  - new Zen CRM article and Professional Services case study
  - new images in `static/images/about`, `static/images/clients` and `static/images/project/zen-crm-dashboard.png`

## Design pages (board file → page)
| Board | Page |
|---|---|
| HomeVisual | Home |
| ServiceVisual | AI Governance |
| ServiceProcessesVisual | AI Process Readiness |
| ServiceAdoptionVisual | AI Adoption |
| ServiceReviewVisual | AI Independent Review |
| ServiceBuildVisual | AI Build |
| TransformVisual | Transformation & ERP services (one page, four sections) |
| ApproachVisual | Our approach (six methods + journey map) |
| CaseStudiesVisual | Case studies list (service and industry filters) |
| CaseStudyDetail | Case study page template (Forest Products example) |
| InsightsVisual / ArticleVisual | Insights list / article template |
| AboutVisual | About |
| AssessmentVisual | AI Self-Assessment (start, question, results + email) |
| ContactVisual | Contact |
| PrivacyVisual | Privacy policy |
| NotFoundVisual | 404 |

The option boards (ApproachTabs, LeanOptions, HeroOptions) are reference only and are not to be built.

## Brand
- **Font:** Inter throughout.
- **Colours:** indigo #2E3092, lavender #8182BD, navy #172231, text #393A3A, tint #EEEEF8, ground #FBFAF6, border #E4E3EE.
- **Animations:** respect "reduce motion" on every animation. They are:
  - the hero "messy to clean" line
  - number count-ups
  - method diagrams drawing in
  - card hover lift
  - the rotating testimonial spotlight
- **Photos:** case study and insight photos get the indigo tint. Rowan's portrait stays natural, as a cut-out (homepage) or the whiteboard banner (About).

## Decisions to keep
- **Service names:** AI Process Readiness · AI Governance · AI Adoption · AI Independent Review · AI Build, plus the AI Self-Assessment. Always "AI" plus a space, never a hyphen.
- **Methods:** use the word "method", not "framework". The six methods are:
  - Lean before AI
  - The five AI decisions
  - See it, then decide
  - Protecting the data
  - Align, equip, sustain
  - Evidence before commitment
- **Case studies:**
  - Approved wording is never changed, except the approved "Rowan → Zen Consulting" edits.
  - Tagged with the AI service each relates to, with the note that most projects pre-date the AI services.
  - The homepage shows "16 case studies across seven industries" as industry tiles, with no per-industry counts.
- **Testimonials:**
  - The four quotes are used verbatim: NZ Health Group, Tasman (now says "Zen Consulting ‘read the room’"), Pan Pac and NBS.
  - They're shown with client logos, not headshots, and rotate on the homepage.
- **Statistics:** each has a linked source (MBIE / Stats NZ, Stanford AI Index 2026, Institute of Directors). Never cite Gartner, Datacom, Deloitte, IDC or BoardPro, and never name Prosci.
- **Wording rules:**
  - No "Rowan Teh" on Insights cards or article bylines.
  - "Nearly 30 years" of experience.
  - Footer: "Copyright © 2027 Zen Consulting Limited. All rights reserved."
- **Old addresses:** the traditional service URLs (`/service/...`) redirect to their sections on the Transformation & ERP page.

## Build stages
1. **Foundations and homepage:** Astro project on a new branch (not `test`), layout, header and footer, homepage.
2. **Service pages:** shared template, then the 5 AI services and Transformation & ERP.
3. **Case studies and Insights:** list pages and templates, migrating the existing markdown content automatically.
4. **Remaining pages:** About, Our approach, Contact, Privacy, 404, and the AI Self-Assessment screens.
5. **Behind the scenes:**
   - Azure function for the AI Self-Assessment and contact forms: adds the lead to the Zen CRM SharePoint list and emails the summary from the M365 mailbox. Includes spam protection and an NZ$5 budget alert. Rowan does four steps himself: Azure subscription, sign-in, admin consent, choice of mailbox.
   - Microsoft Bookings link.
   - Redirects, analytics, privacy policy update, llms.txt and structured data.
   - DMARC and M365 DKIM.
   - Remove theme leftovers.
6. **Testing and launch:**
   - Phone and desktop checks.
   - Launch backups: tag `hugo-final-2026`, a `hugo-site-archive` branch from `gh-pages`, and a repo zip to OneDrive.
   - Fix GitHub Actions.
   - Go-live with all parked content changes.

## Outstanding items (Rowan)
- FAQ answers on the five AI service pages (placeholders).
- Review the drafted wording on the service pages and the method steps (especially Align, equip, sustain; See it, then decide; Protecting the data).
- Confirm permission for: the four client quotes and logos; the Datacom whiteboard photo (or replace it); the Lean workshop photo.
- Set up the Microsoft Bookings page.
- Review the new privacy section (ideally against the Privacy Act 2020).
- Re-export the updated Sales Profile PDFs; decide whether to restore the three old CVs from `_backup 2026-12-07`.

## After launch
- Write an Insights article and a second AI Build case study on the journey of rebuilding this website.
- Review moving DNS off cPanel and cancelling the WebhostingNZ hosting plan ($85.92/yr, renews 31 Jul 2027) while keeping the domain.
- Ask Anthony Teh to archive the old `Anthony-Teh/zenconsulting` repo.
