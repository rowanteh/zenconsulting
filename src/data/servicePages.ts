// Content for the five AI service pages (template: src/pages/services/[slug].astro).
import { caseCards, type CaseCardData } from "./caseStudyCards";
import { links } from "./site";

export type MethodId =
  | "lean-before-ai"
  | "five-ai-decisions"
  | "see-it-then-decide"
  | "protecting-the-data"
  | "align-equip-sustain"
  | "evidence-before-commitment";

interface Item { title: string; text: string }

export interface ServicePage {
  slug: string;
  name: string;
  description: string;
  headline: string;
  lede: string;
  builtOn: string;
  builtOnLink?: { label: string; href: string };
  heroCta: string;
  panel:
    | { kind: "report" }
    | { kind: "diagram"; label: string; method: MethodId }
    | { kind: "checklist"; label: string; items: Item[] };
  why?: {
    title: string;
    text: string;
    stat?: { value: number; versus?: number; text: string; source: string; href: string };
  };
  points: { eyebrow: string; title: string; text?: string; items: Item[] };
  deliver: { title: string; items: Item[]; note?: string };
  steps: { title: string; items: Item[] };
  method: { id: MethodId; name: string; text: string };
  insight?: { title: string; date: string; href: string };
  cases?: { title: string; items: CaseCardData[] };
  /** Matches a client name in testimonials.ts */
  testimonial?: string;
  /** A question only shows on the page once it has an answer. */
  faqs: { q: string; a?: string }[];
  cta: string;
}

export const servicePages: ServicePage[] = [
  {
    slug: "ai-process-readiness",
    name: "AI Process Readiness",
    description: "Fix the process before you automate it. We map how work really flows, remove the waste and show you where AI will genuinely pay off.",
    headline: "Fix the process before you automate it.",
    lede: "AI makes a messy process faster, not better. We map how work really flows, remove the waste, and show you where AI will genuinely pay off, so your investment lands on a process worth automating.",
    builtOn: "Built on 30+ Lean Six Sigma projects and nearly 30 years’ consulting experience.",
    heroCta: "Book a process conversation",
    panel: { kind: "diagram", label: "Our approach · Lean before AI", method: "lean-before-ai" },
    why: {
      title: "Most organisations now use AI. Far fewer redesign the work first.",
      text: "Adding AI to processes full of rework, workarounds and hand-offs locks the waste in. Real value usually starts with the workflow, not the tool.",
      stat: {
        value: 88,
        text: "of organisations worldwide now use AI in at least one business function.",
        source: "Stanford AI Index 2026",
        href: "https://hai.stanford.edu/ai-index/2026-ai-index-report/economy",
      },
    },
    points: {
      eyebrow: "Questions we answer",
      title: "Know where AI fits before you buy",
      items: [
        { title: "Where is the waste?", text: "Rework, waiting and duplicate effort, measured." },
        { title: "What should stay human?", text: "Judgement, relationships and accountability." },
        { title: "Which steps suit AI?", text: "Repetitive, rules-based and high-volume work." },
        { title: "What data do you need?", text: "And whether it is good enough today." },
        { title: "What is it worth?", text: "Time and cost saved, before you invest." },
      ],
    },
    deliver: {
      title: "A clear path from today’s process to AI",
      items: [
        { title: "Process and value map", text: "How work really flows today, with time, cost and waste measured end to end." },
        { title: "AI opportunity shortlist", text: "Use cases prioritised by value, effort and risk, so you start where it pays." },
        { title: "Ready-to-run future process", text: "A simpler, standard process with AI placed where the value is proven." },
      ],
    },
    steps: {
      title: "From messy to ready, in four steps",
      items: [
        { title: "Understand your why", text: "The outcomes that matter to you." },
        { title: "Map the real process", text: "With the people who do the work." },
        { title: "Simplify and standardise", text: "Remove waste before adding technology." },
        { title: "Place AI where it pays", text: "Prioritised, measured and owned." },
      ],
    },
    method: {
      id: "lean-before-ai",
      name: "Lean before AI",
      text: "AI makes bad processes faster and more expensive. Simplify first, then digitise one standard process, then automate with AI where the value is proven.",
    },
    cases: { title: "Process work we have delivered", items: [caseCards.healthcare, caseCards.depositTaker, caseCards.utilities] },
    testimonial: "Ramesh Vedachalam",
    faqs: [
      { q: "Do we need to be using AI already?", a: "No. It’s often easier to start before you’ve bought anything, because you can fix the process first and then choose the tools that suit it. If you’re already using AI, we’ll look at where it’s helping and where it’s just speeding up a messy process." },
      { q: "How long does a process review take?", a: "It depends on the size of the process and how many teams are involved. Mapping and reviewing a single process usually takes a day or two. Designing the future process takes longer. We’ll agree the timing with you before we start." },
      { q: "Is this about cutting jobs?", a: "No. It’s about removing rework, waiting and duplicate effort, so your people can spend more time on work that needs their judgement. What you do with the time saved is your decision, and we encourage you to be open with your team about it from the start." },
    ],
    cta: "Ready to find where AI will pay off?",
  },
  {
    slug: "ai-governance",
    name: "AI Governance",
    description: "Practical AI oversight for boards and executives: who decides, what's allowed, and how risk reaches the board.",
    headline: "Govern AI with confidence, not paperwork.",
    lede: "Your people are already using AI. We help boards and executives put clear, practical oversight in place: who decides, what's allowed, and how risk reaches the board.",
    builtOn: "Built on nearly 30 years’ consulting experience, including project governance and steering committees.",
    builtOnLink: { label: "Project Governance →", href: `${links.transformation}#project-governance` },
    heroCta: "Book a governance conversation",
    panel: { kind: "report" },
    why: {
      title: "AI use has raced ahead of oversight",
      text: "NZ's approach to AI regulation is light-touch, so the responsibility sits with your board and leadership team. Customers, insurers and auditors may ask how you manage AI risk.",
      stat: {
        value: 79,
        versus: 2,
        text: "of directors and governance professionals surveyed use AI tools weekly, but only 2% say their board has a formal AI governance framework.",
        source: "Cited by the Institute of Directors, 2026",
        href: "https://www.iod.org.nz/news/articles/boards-face-an-ai-judgement-curve",
      },
    },
    points: {
      eyebrow: "Decisions AI can't make for you",
      title: "Governance is a set of business calls",
      text: "AI can lay out the options. Choosing between them, and owning the choice, stays with you.",
      items: [
        { title: "Tools & licences", text: "Which platforms, for whom, at what cost." },
        { title: "Scope", text: "What AI should and shouldn't touch." },
        { title: "Data rules", text: "What data goes where, and what's protected." },
        { title: "Accountability", text: "Who owns each AI-assisted decision." },
        { title: "Board oversight", text: "How AI risk and value reach the board." },
      ],
    },
    deliver: {
      title: "Practical governance you can run",
      // ISO/IEC 42001 appears only as Rowan's BSI training ("BSI-trained", never "certified"). Keep the NZ Public Service AI Framework sentence as it is.
      note: "Our frameworks are aligned with recognised guidance, including the NZ Public Service AI Framework. Led by a BSI-trained AI governance practitioner (ISO/IEC 42001 readiness).",
      items: [
        { title: "Board AI briefing & framework", text: "A working session for directors, then a governance framework sized to your organisation." },
        { title: "AI policy & register of use", text: "A clear policy, a register of where AI is used, and a risk register your team maintains." },
        { title: "Board AI reporting", text: "A simple quarterly view of where AI is used, its risks and its value, so the board sees AI on one page." },
      ],
    },
    steps: {
      title: "From first conversation to a working framework",
      items: [
        { title: "Understand your why", text: "Where AI is used today and what you want from it." },
        { title: "Assess the gaps", text: "Policy, accountability, data and risk." },
        { title: "Design with you", text: "Right-sized framework, not a generic template." },
        { title: "Embed and hand over", text: "Your team owns and runs it." },
      ],
    },
    method: {
      id: "five-ai-decisions",
      name: "The five AI decisions",
      text: "AI can lay out the options. Choosing between them, and owning the choice, stays with your leadership.",
    },
    insight: { title: "Building with AI: faster, but not on autopilot", date: "November 2026", href: "/insights/building-with-ai/" },
    testimonial: "Ross McMillan",
    faqs: [
      { q: "Is AI governance a legal requirement in New Zealand?", a: "Not by name: New Zealand has no AI-specific law. But existing laws, such as the Privacy Act 2020, still apply when you use AI. Good governance helps you meet them, and shows customers and insurers that you’re managing the risk. This is general information, not legal advice." },
      { q: "We're a small to mid-sized organisation. Is this overkill?", a: "It shouldn’t be. For many organisations, a short policy, a list of where AI is used and a one-page board report are enough to start with. We size it to your organisation, so your team can run it without extra staff." },
      { q: "How long does it take?", a: "A first version usually takes one to two weeks: a working session with your leaders, then a policy, a register and a board report for you to review. Your team can build on it from there." },
    ],
    cta: "Ready to put AI oversight in place?",
  },
  {
    slug: "ai-adoption",
    name: "AI Adoption",
    description: "AI tools only pay off when people use them well. We help leaders plan the change, build skills and confidence, and make adoption stick.",
    headline: "Bring your people with you.",
    lede: "AI tools only pay off when people use them well. We help leaders plan the change, build skills and confidence, and embed new ways of working so adoption sticks.",
    builtOn: "Built on nearly 30 years’ consulting experience, including organisational change on major transformations.",
    heroCta: "Book an adoption conversation",
    panel: {
      kind: "checklist",
      label: "What adoption depends on",
      items: [
        { title: "A clear purpose", text: "Why we are using AI, and what it is not for." },
        { title: "Skills and confidence", text: "Hands-on practice with real work." },
        { title: "Leaders who model it", text: "Sponsors who use the tools themselves." },
        { title: "Measures that matter", text: "Usage, value and how people feel." },
      ],
    },
    why: {
      title: "Buying licences is the easy part",
      text: "AI rollouts tend to stall on people, not technology: unclear purpose, low confidence and old habits. Adoption needs the same care as any other change.",
      stat: {
        value: 52,
        text: "of NZ businesses use AI, and a further 18% plan to.",
        source: "MBIE / Stats NZ, SOBO 2026",
        href: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
    points: {
      eyebrow: "What we help you get right",
      title: "The people side of AI",
      items: [
        { title: "Purpose", text: "A simple story of why, for everyone." },
        { title: "Skills", text: "Practical training on everyday tasks." },
        { title: "Confidence", text: "Safe ways to try, ask and learn." },
        { title: "Roles", text: "How jobs and responsibilities change." },
        { title: "Measures", text: "Evidence that adoption is working." },
      ],
    },
    deliver: {
      title: "Change that sticks",
      items: [
        { title: "Adoption plan and stakeholder map", text: "Who is affected, what they need, and when." },
        { title: "Hands-on AI training", text: "Workshops built around your team’s real work, not generic demos." },
        { title: "Adoption tracking", text: "A simple view of usage, value and sentiment, so you can act early." },
      ],
    },
    steps: {
      title: "How we embed new ways of working",
      items: [
        { title: "Understand your why", text: "What success looks like for your people." },
        { title: "Assess readiness", text: "Skills, culture and current use of AI." },
        { title: "Equip and coach", text: "Training, champions and leadership support." },
        { title: "Embed and measure", text: "Your team owns it and keeps improving." },
      ],
    },
    method: {
      id: "align-equip-sustain",
      name: "Align, equip, sustain",
      text: "Change sticks when people share the purpose, have the skills, and keep going after launch, with progress measured all the way.",
    },
    cases: { title: "Change and capability work we have delivered", items: [caseCards.gis, caseCards.utilities] },
    faqs: [
      { q: "Our people are wary of AI. Where do we start?", a: "Start by listening. Wariness usually has a reason, such as worry about jobs, mistakes or privacy. We help leaders give honest answers and be clear about what AI will and won’t be used for. Then we start small, with a task people would be glad to spend less time on." },
      { q: "Do you train staff directly?", a: "Yes. We run hands-on workshops based on your team’s real work, and coach leaders and champions so they can keep supporting others after we’ve gone." },
      { q: "How long does it take?", a: "Training for one team usually takes a day or two. Building new habits takes longer, so we check in over the following two to three months to see what’s working and what needs more support." },
    ],
    cta: "Ready to help your people adopt AI well?",
  },
  {
    slug: "ai-independent-review",
    name: "AI Independent Review",
    description: "An independent review of AI programmes, vendors and business cases, so decisions rest on evidence, not hype.",
    headline: "A second opinion before you commit.",
    lede: "An independent review of AI programmes, vendors and business cases, so decisions rest on evidence, not hype.",
    // The design says "quality assurance" here; Rowan avoids "assurance" for liability reasons.
    builtOn: "Built on nearly 30 years’ consulting experience, including independent project governance and quality reviews.",
    heroCta: "Book a review conversation",
    panel: {
      kind: "checklist",
      label: "What we review",
      items: [
        { title: "Business cases", text: "Are the benefits realistic and measurable?" },
        { title: "Vendors and solutions", text: "Do the claims hold up for your context?" },
        { title: "Data and privacy", text: "Is your information handled safely?" },
        { title: "Delivery plans", text: "Is the plan achievable, and who owns what?" },
      ],
    },
    why: {
      title: "Every proposal looks good on paper",
      text: "Vendors and internal teams are rarely neutral about their own plans. An independent view tests the assumptions before money is spent, while it is still cheap to change course.",
    },
    points: {
      eyebrow: "What we test",
      title: "Questions worth asking before you sign",
      items: [
        { title: "Business case", text: "Benefits, costs and assumptions." },
        { title: "Vendor claims", text: "What is proven and what is promised." },
        { title: "Data and privacy", text: "Where data goes and who can see it." },
        { title: "Delivery plan", text: "Scope, timeline and resourcing." },
        { title: "Risks and controls", text: "What could go wrong, and the safeguards." },
      ],
    },
    deliver: {
      title: "Clear findings you can act on",
      items: [
        { title: "Business case review", text: "A plain-language assessment of benefits, costs and risks." },
        { title: "Vendor and solution assessment", text: "A structured comparison against your needs, not the sales pitch." },
        { title: "Programme health check", text: "An independent view of a programme already under way, with practical recommendations." },
      ],
      note: "Our reviews provide independent advice to inform your decisions.",
    },
    steps: {
      title: "How a review works",
      items: [
        { title: "Agree scope", text: "The decision you need to make." },
        { title: "Review the evidence", text: "Documents, data and demos." },
        { title: "Test with stakeholders", text: "Interviews across the business." },
        { title: "Report and recommend", text: "Findings, risks and next steps." },
      ],
    },
    method: {
      id: "evidence-before-commitment",
      name: "Evidence before commitment",
      text: "Test the assumptions while it is still cheap to change course.",
    },
    cases: { title: "Independent reviews and governance we have delivered", items: [caseCards.localGovernment, caseCards.forest, caseCards.infrastructure] },
    testimonial: "Chris Blythe",
    faqs: [
      { q: "Are you independent of AI vendors?", a: "Yes. We don’t sell AI software or take commissions from vendors, so our advice rests on what suits you. Rowan is Claude certified, and we use Claude in our own work. If that’s relevant to your review, we’ll say so up front." },
      { q: "Can you review a programme already under way?", a: "Yes. We look at where the programme is now: its benefits, risks, plan and who owns what. You get practical recommendations on what to keep, change or stop, while there’s still time to act on them." },
      { q: "How long does a review take?", a: "Reviewing a single business case or vendor usually takes one to two weeks. A programme already under way can take longer, depending on how many people and documents are involved. We’ll agree the scope and timing with you before we start." },
    ],
    cta: "Want an independent view before you commit?",
  },
  {
    slug: "ai-build",
    name: "AI Build",
    description: "Working business tools in days, not months: guided build-and-see sessions where your team sees a working version, built with AI, the same day.",
    headline: "Working tools in days, not months.",
    lede: "Guided build-and-see sessions where your team describes what it needs and sees a working version, built with AI, the same day. Decisions get made on something real.",
    builtOn: "We built our own sales and billing system this way.",
    heroCta: "Book a build conversation",
    panel: { kind: "diagram", label: "See it, then decide", method: "see-it-then-decide" },
    points: {
      eyebrow: "We did it ourselves first",
      title: "Our own sales and billing system, built with AI",
      text: "Built by a Claude-certified practitioner.",
      items: [
        { title: "5 days", text: "from idea to live app." },
        { title: "3,000+", text: "contacts moved across." },
        { title: "560+", text: "automated checks." },
        { title: "~30", text: "rounds of changes." },
      ],
    },
    deliver: {
      title: "From idea to a tool your team uses",
      items: [
        { title: "Build-and-see workshop", text: "Your team describes the need and reacts to a working version on the day." },
        { title: "Working tool", text: "Built on platforms you already have, such as Microsoft 365, where possible." },
        { title: "Safe hand-over", text: "Every change to live data backed up, staged and checked, then handed to your team." },
      ],
    },
    steps: {
      title: "See it, then decide",
      items: [
        { title: "Describe", text: "You explain what you need in plain words." },
        { title: "See", text: "A working version appears the same day." },
        { title: "React", text: "You respond to something real, not a document." },
        { title: "Adjust", text: "We refine it and go round again." },
      ],
    },
    method: {
      id: "protecting-the-data",
      name: "Protecting the data",
      text: "Every change to live data is backed up, staged and checked before it goes live, so building fast never puts your information at risk.",
    },
    cases: { title: "Tools we have built with AI", items: [caseCards.professionalServices, caseCards.website] },
    faqs: [
      { q: "Do we need developers?", a: "Not to get started. You describe what you need in plain words, and we build it with you using AI. Before you rely on the tool, we’ll agree who will look after it. If it needs specialist IT support, we’ll tell you early." },
      { q: "Who owns what we build?", a: "You do. The tool and your data are yours, and we hand over what your team needs to run it. Where possible, we build on platforms you already have, such as Microsoft 365. Any software it runs on stays under that provider’s own licence." },
      { q: "Is it safe to use with our data?", a: "We agree up front what data the AI tools can and can’t see, and can start with made-up data while the tool takes shape. Every change to live data is backed up, tested on a copy and checked before it goes live. No system is risk-free, so we’ll be clear about what’s left for you to decide." },
    ],
    cta: "Have a tool in mind?",
  },
];
