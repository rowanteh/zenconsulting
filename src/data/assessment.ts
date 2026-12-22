// AI Self-Assessment: questions, scoring and results wording. DRAFT wording for Rowan to review.
// Two questions per area. Answers score 0, 1, 2 or 3, in the order listed.
// A "board" version replaces the question for people answering as a board director.

export type Band = "Exploring" | "Building" | "Scaling";
interface Question { q: string; a: [string, string, string, string] }

export const areas = [
  {
    id: "process", name: "Process readiness", service: "AI Process Readiness", href: "/services/ai-process-readiness/",
    focus: "See how we help you fix the process before you automate it.",
  },
  {
    id: "governance", name: "Governance", service: "AI Governance", href: "/services/ai-governance/",
    focus: "See how we help boards put practical oversight in place.",
  },
  {
    id: "people", name: "People & adoption", service: "AI Adoption", href: "/services/ai-adoption/",
    focus: "See how we help your people use AI well, so the change sticks.",
  },
  {
    id: "review", name: "Review & measurement", service: "AI Independent View", href: "/services/ai-independent-view/",
    focus: "See how we help you look at the evidence before you commit.",
  },
  {
    id: "build", name: "Ability to build", service: "AI Build", href: "/services/ai-build/",
    focus: "See how we help you turn ideas into working tools, safely.",
  },
];

export const questions: { area: string; exec: Question; board?: Question }[] = [
  {
    area: "process",
    exec: {
      q: "How well do you understand how work flows through your key processes?",
      a: ["It’s mostly in people’s heads", "Some processes are written down, but out of date", "Key processes are written down and current", "They’re written down, measured and regularly improved"],
    },
  },
  {
    area: "process",
    exec: {
      q: "Before using AI in a process, do you simplify the process first?",
      a: ["No, or we haven’t used AI in a process yet", "We talk about it, but rarely do it", "Usually, for bigger changes", "Always, and we measure the improvement"],
    },
  },
  {
    area: "governance",
    exec: {
      q: "Does your organisation have an agreed policy on how staff may use AI tools?",
      a: ["No, not yet", "Informally, but not written down", "Yes, a written policy", "Yes, and it is reviewed regularly"],
    },
    board: {
      q: "Does the board receive regular reporting on how AI is used and the risks it creates?",
      a: ["No, not yet", "Occasionally, when something comes up", "Yes, regularly", "Yes, and it shapes our decisions"],
    },
  },
  {
    area: "governance",
    exec: {
      q: "Is it clear who is accountable for decisions made with AI?",
      a: ["No, not yet", "Informally, but not written down", "Yes, for our main uses of AI", "Yes, for every use, and it is reviewed regularly"],
    },
    board: {
      q: "Has the board agreed how much AI risk the organisation is willing to take?",
      a: ["No, not yet", "We’ve discussed it, but not agreed", "Yes, in general terms", "Yes, in writing, and it is reviewed regularly"],
    },
  },
  {
    area: "people",
    exec: {
      q: "How confident are your people in using AI tools at work?",
      a: ["Most people don’t use them", "A few enthusiasts do", "Most teams do, with some training", "People across the organisation are trained and confident"],
    },
    board: {
      q: "How confident is the board in its own understanding of AI?",
      a: ["Not confident yet", "One or two directors are", "Most directors are", "All directors are, and we keep it current"],
    },
  },
  {
    area: "people",
    exec: {
      q: "When you introduce new tools, how well do people take them up?",
      a: ["Use usually drops off after launch", "It varies from team to team", "Most people take them up, with support", "Uptake is planned, supported and measured"],
    },
  },
  {
    area: "review",
    exec: {
      q: "Before committing to an AI tool or project, do you test the business case?",
      a: ["No, or we rely on what the vendor tells us", "Informally", "Yes, with a written business case", "Yes, with evidence and an independent view"],
    },
    board: {
      q: "Before approving AI spending, does the board see an independent view of the risks and benefits?",
      a: ["No, not yet", "Only if someone asks", "Yes, for larger investments", "Yes, as standard"],
    },
  },
  {
    area: "review",
    exec: {
      q: "Do you measure the value you get from AI?",
      a: ["No, not yet", "We go on impressions", "Yes, for some uses", "Yes, for all our main uses, and we act on the results"],
    },
  },
  {
    area: "build",
    exec: {
      q: "How quickly can you turn an idea for a tool into something people can try?",
      a: ["We rarely get that far", "It takes months", "It takes weeks", "It takes days"],
    },
  },
  {
    area: "build",
    exec: {
      q: "How well is your data protected when you build or change systems?",
      a: ["We don’t have a set routine", "We back up, but don’t always check", "We back up, and test before going live", "We back up, test and check the figures every time"],
    },
  },
];

export const band = (percent: number): Band => (percent <= 40 ? "Exploring" : percent <= 75 ? "Building" : "Scaling");

// Up to two more areas to suggest, besides the main focus: the lowest of those in the Exploring band.
// Three or more Exploring areas in all also brings up a line suggesting a call.
export function suggest<T extends { percent: number }>(scores: T[]) {
  const focus = scores.reduce((a, b) => (b.percent < a.percent ? b : a));
  const exploring = scores.filter((s) => band(s.percent) === "Exploring");
  const also = exploring.filter((s) => s !== focus).sort((a, b) => a.percent - b.percent).slice(0, 2);
  return { focus, also, several: exploring.length >= 3 };
}

export const bandText: Record<Band, string> = {
  Exploring: "You’re at the start of your AI journey. The next step is choosing where AI can genuinely help, and agreeing the ground rules before you invest.",
  Building: "You have some good foundations for AI. The next step is making them consistent and well governed, so the value is repeatable.",
  Scaling: "You have strong foundations for AI. The next step is extending what works, and getting an independent view of whether it keeps paying off.",
};
