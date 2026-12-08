// Scoring for the AI Self-Assessment. Must match src/data/assessment.ts on the website: the tests check that it does.
// First steps are DRAFT wording for Rowan to review.
const site = "https://zenconsulting.co.nz";

export const areas = [
  {
    name: "Process readiness", service: "AI Process Readiness", focus: "See how we help you fix the process before you automate it.", href: `${site}/services/ai-process-readiness/`,
    steps: ["Pick one process that causes regular pain, and map how it really works today.", "Mark the steps that add value and the ones that don't.", "Simplify and standardise it before adding any AI."],
  },
  {
    name: "Governance", service: "AI Governance", focus: "See how we help boards put practical oversight in place.", href: `${site}/services/ai-governance/`,
    steps: ["List where AI is already being used, including tools people chose themselves.", "Agree a short policy: what's allowed, what isn't, and what data stays out.", "Name who is accountable, and report it to leadership or the board regularly."],
  },
  {
    name: "People & adoption", service: "AI Adoption", focus: "See how we help your people use AI well, so the change sticks.", href: `${site}/services/ai-adoption/`,
    steps: ["Agree a simple, shared reason for using AI.", "Build skills on people's real work, not generic training.", "Check how it's going a few weeks after launch, not just on the day."],
  },
  {
    name: "Review & measurement", service: "AI Independent Review", focus: "See how we help you check the evidence before you commit.", href: `${site}/services/ai-independent-review/`,
    steps: ["Write down what each AI investment is meant to achieve, and how you'll know.", "Ask vendors for evidence, not just a demo.", "Get an independent view before the larger commitments."],
  },
  {
    name: "Ability to build", service: "AI Build", focus: "See how we help you turn ideas into working tools, safely.", href: `${site}/services/ai-build/`,
    steps: ["Choose one small, low-risk idea and try a working version with real users.", "Back up and test before anything touches live data.", "Decide who will own the tool once it's in use."],
  },
];

export const band = (percent) => (percent <= 40 ? "Exploring" : percent <= 75 ? "Building" : "Scaling");

const percentOf = (list) => Math.round((list.reduce((a, b) => a + b, 0) / (list.length * 3)) * 100);

// answers: ten numbers from 0 to 3, two for each area in order.
export function score(answers) {
  const scored = areas.map((area, i) => {
    const percent = percentOf(answers.slice(i * 2, i * 2 + 2));
    return { ...area, percent, level: band(percent) };
  });
  const focus = scored.reduce((a, b) => (b.percent < a.percent ? b : a));
  const exploring = scored.filter((a) => a.level === "Exploring");
  // Up to two more areas to suggest: the lowest of the others in the Exploring band.
  const also = exploring.filter((a) => a !== focus).sort((a, b) => a.percent - b.percent).slice(0, 2);
  return { band: band(percentOf(answers)), areas: scored, focus, also, several: exploring.length >= 3 };
}
