// Shared site data: navigation, services and key links.
// Page URLs for pages built in later stages are fixed here so links stay consistent.

export const links = {
  home: "/",
  approach: "/our-approach/",
  caseStudies: "/case-studies/",
  insights: "/insights/",
  about: "/about/",
  assessment: "/ai-self-assessment/",
  contact: "/contact/",
  privacy: "/privacy-policy/",
  transformation: "/services/transformation-erp/",
  // Replace with the Microsoft Bookings page in stage 5.
  bookCall: "/contact/",
  linkedin: "https://www.linkedin.com/company/596895",
};

export const services = [
  {
    name: "AI Process Readiness",
    href: "/services/ai-process-readiness/",
    summary: "Fix the process before you automate it. Find where AI will genuinely pay off.",
  },
  {
    name: "AI Governance",
    href: "/services/ai-governance/",
    summary: "Board-ready oversight: policy, accountability and the decisions AI can't make for you.",
  },
  {
    name: "AI Adoption",
    href: "/services/ai-adoption/",
    summary: "Bring your people with you, so AI tools get used well and the change sticks.",
  },
  {
    name: "AI Independent Review",
    href: "/services/ai-independent-review/",
    summary: "An independent review of AI programmes, vendors and business cases before you commit.",
  },
  {
    name: "AI Build",
    href: "/services/ai-build/",
    summary: "Working business tools in days, not months: guided build-and-see sessions with your team.",
  },
];

export const mainNav = [
  { label: "Our approach", href: links.approach },
  { label: "Case studies", href: links.caseStudies },
  { label: "Insights", href: links.insights },
  { label: "About", href: links.about },
];

export const footerNav = [
  { label: "Services", href: services[0].href },
  { label: "Transformation & ERP services", href: links.transformation },
  { label: "Our approach", href: links.approach },
  { label: "AI Self-Assessment", href: links.assessment },
  { label: "Insights", href: links.insights },
  { label: "Contact", href: links.contact },
  { label: "Privacy policy", href: links.privacy },
  { label: "LinkedIn", href: links.linkedin, external: true },
];
