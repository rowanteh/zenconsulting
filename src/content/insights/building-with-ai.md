---
title: "Building with AI: faster, but not on autopilot"
date: 2026-11-17
category: "AI Build"
topics: ["AI"]
image: "/images/project/zen-crm-dashboard.png"
summary: "What we learned building our own sales and billing system with AI in five days, and why the human checks still matter."
service: "AI Build"
serviceTitle: "Thinking about building with AI?"
---

I built a working sales and billing system for my consultancy in five days, with AI writing almost all of the software. It now holds over 3,000 contacts, every live contract and every invoice, and I use it daily.

It would have taken a small team several months not long ago. But it didn't build itself. Every important decision along the way was made by a person, several of the AI's own suggestions turned out to be wrong for the business, and some of the most valuable fixes only came from using what had been built.

This is the story of how it went, and what it means if you're thinking of doing the same.


### The problem we were solving

Like many small firms, we ran sales and billing on spreadsheets. Leads, deals, contracts, invoices and payments lived in different files, and answering simple questions (what's still owed, which contracts are nearly used up, who needs a follow-up) took too long.

We had three constraints:

- **Use what we already pay for.** We had Microsoft 365, so the system had to run there, using SharePoint to store the data and Power Apps for the screens, rather than buying a new CRM subscription.
- **Fit how we actually work.** Contracts, invoices that cover more than one piece of work, part payments and credits all needed to behave the way our business does.
- **Bring the history across.** Years of companies, contacts, deals and contracts had to move over cleanly.

### See it, then decide


The biggest change wasn't the speed of writing software. It was how quickly I could see an idea working, and change my mind.


**The old way vs. building with AI**

In a traditional project you write everything down first, wait weeks for each stage to be built, and only test properly at the end, when changes are expensive. "Agile" methods break this into shorter sprints, but you still wait days or weeks between seeing one version and the next.

With Claude Code, I could describe a change, see it working in a test copy of the app within minutes, try it with real data, and adjust. Several times a day. Often I only knew what I wanted once I saw it, and that's normal: people are much better at reacting to something real than at describing it in the abstract.


### Designing: fast to draft, but the decisions are yours

The first draft was remarkable. Within hours, Claude had produced a clickable mock-up of every screen, a plan for how the data should be organised, and a step-by-step build plan. That stage alone would normally take weeks of workshops.

What it couldn't do was decide for me. The questions that mattered were business questions:


| Decision | Why AI can't answer it alone |
|---|---|
| Which Microsoft tool to build in, and what licences it needs | Depends on your budget, who will use it, and your licensing agreement |
| What to leave out (accounting software link, payment reminders) | Only you know what's worth the time and money |
| Whether background automations were needed | They only made sense with several users; with one, they added cost and complexity for nothing |
| What happens when a contract, invoice or payment is deleted | A rule that protects your records is a business policy, not a technical one |
| How payment terms, credits and write-offs should work | These follow your contracts and your accountant's advice |

Claude laid out the options and their trade-offs clearly every time. Choosing between them was still my job.


### Building: what the AI did, what I did, and what went wrong

The building was done with Claude Code, an AI assistant that writes and runs software on your own computer. Over five days it wrote the app, hundreds of automated checks, the scripts that set up the data storage, the tools that moved our old data across, and the documentation.

My part was different, but just as necessary: approving each step, signing in to our Microsoft accounts, setting up access, reviewing every "decision for you" it raised, and deciding when each change was ready to go live.

It wasn't all smooth. Some of the hurdles would stop a non-technical user in their tracks:

- **Quirks no manual mentions.** Some information looked saved but quietly wasn't, because of how Microsoft's connection to SharePoint behaves. It was found and fixed only by testing against our real data.
- **Hidden limits.** SharePoint limits how much data it will read at once, which shaped how every screen had to work.
- Dates shifting by a day because of time zones.
- AI usage limits pausing work mid-task until they reset, which meant planning the build in sensible chunks.
- Setup snags, like the wrong version of a tool installed, or an old copy of the app still running and showing yesterday's version.

And one genuine risk: client files I'd given it to import were accidentally saved into the project's history. Claude Code caught it, told me, and removed them completely before anything left my computer. From then on, every change to live data started with a backup, was rolled out in steps, and had its figures checked before and after to prove nothing had moved.


### When seeing it changed my mind

The clearest example was invoices that cover more than one contract. Some of our invoices bill two pieces of work at once, so each part, and each payment, needs to land on the right contract.


**Four versions of one feature in two days**

The AI's first suggestion was neat and mathematically sound: share each payment across the contracts in proportion. Once I saw it working, it was obviously wrong for us. A client pays for a specific piece of work, so a payment belongs to a contract. The next idea, a separate screen for moving lines between contracts, worked but felt clumsy in daily use, so it was removed. What stuck was simpler: type an existing invoice number and add your lines to it, with payments always following their lines.

In a traditional project, the first version would probably have been built, tested and shipped before anyone noticed. Here, two wrong turns cost a few hours each. But someone still had to recognise they were wrong.


### Testing: passing checks isn't the same as working software

Claude Code tested its own work thoroughly. By the end there were more than 560 automated checks, run after every change, plus a diagnostics screen that tested the app against the live data.

Yet almost every report ended with the same honest line: "I haven't clicked through it in the app myself." Automated checks prove the software does what it was told. Only a person using it proves it does what the business needs.

Real use found things no check would:

- Small frustrations: having to type "https://" before every web address, panels that scrolled sideways, and buttons that didn't match from one screen to the next.
- A missing button: there was no way to edit an invoice from the Billing screen, the first place you'd look.
- **A large "overpayment" in the billing totals.** Tracing it back showed duplicate payments left behind while I'd been testing. Once they were cleared, the balance owed matched my own records to the cent.

That last one matters most. The software was working correctly; the data was wrong. It took someone who knew what the number should be to notice.


### What people underestimate

The AI makes building fast. It doesn't make these go away:


| Area | What caught me out, or nearly did |
|---|---|
| Licences | The way I built it needs a paid Microsoft licence per user if more people use it. Worth knowing before you build, not after. |
| Hidden platform limits | Every platform has rules that only show up with real data: how much it reads at once, how dates are stored, what quietly fails. |
| Data safety | Client data ended up somewhere it shouldn't have. Backups, staged changes and before-and-after checks need to be a habit, not an afterthought. |
| Access and security | One setup step granted broader permissions than needed. The AI flagged it, but someone has to decide to tighten it. |
| Usage costs and limits | Heavy AI use hits limits. Planning work in sensible chunks, and knowing what's expensive to repeat, saves days. |
| Knowing when to stop | Because each change takes minutes, it's tempting to keep adding. Every feature still has to be tested and maintained. |
| Keeping it running | After go-live, someone needs to own changes, backups and publishing, and the project's notes need to stay up to date so the next round of work starts in the right place. |


### Where an advisor fits

AI has changed what's possible for small and mid-sized organisations. A system that once needed a team and a long budget can now be built in days. But speed amplifies direction: heading the wrong way just gets you there faster.


**Who does what**

The advisor's job is to keep the work pointed at the right problem: framing what you need, deciding which ideas are worth trying, making the calls the AI can't, protecting your data, checking the result against how your business actually runs, and knowing when it's good enough to stop.

If you're thinking about building with AI, a good way to start is:

- **Discovery and mock-up.** A short session to define the problem, then a clickable mock-up you can react to.
- **Build-and-see sessions.** Short, guided rounds where changes are built and tried the same day.
- **Testing with your own data.** Using it for real before relying on it.
- **Go-live and handover.** Backups, access, and simple notes so you can keep improving it.

You bring the knowledge of your business. AI brings the speed. An advisor makes sure the two meet.

***How can Zen Consulting help?***

Zen Consulting helps New Zealand organisations make AI pay off, safely. Whether you're choosing your first use case, scaling a pilot that stalled, or making sure your board can stand behind how AI is used, we'll help you get the groundwork right so the investment delivers.

- [**Explore our AI services**](/#services)
- [**Take the 5-minute AI Self-Assessment**](/ai-self-assessment/)
- [**Book a 30-minute call**](/contact/)
