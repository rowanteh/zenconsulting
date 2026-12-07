// Structured data (schema.org), so search engines and AI assistants understand the site.
import { contactEmail, links } from "../data/site";

const site = "https://zenconsulting.co.nz";
const orgId = `${site}/#organisation`;
const url = (path: string) => new URL(path, site).href;

export const founder = {
  "@type": "Person",
  "@id": `${site}/#founder`,
  name: "Rowan Teh",
  jobTitle: "Founder",
  worksFor: { "@id": orgId },
  sameAs: [links.linkedinRowan],
};

const organisation = {
  "@type": "ProfessionalService",
  "@id": orgId,
  name: "Zen Consulting",
  legalName: "Zen Consulting Limited",
  url: `${site}/`,
  logo: url("/images/logo.png"),
  image: url("/images/logo.png"),
  description: "Lean and AI advisory in Aotearoa New Zealand: AI process readiness, governance, adoption, independent review and build.",
  foundingDate: "2009",
  founder: { "@type": "Person", "@id": founder["@id"], name: founder.name },
  email: contactEmail,
  telephone: "+64 21 880 920",
  address: { "@type": "PostalAddress", addressLocality: "Auckland", addressCountry: "NZ" },
  areaServed: { "@type": "Country", name: "New Zealand" },
  sameAs: [links.linkedin],
};

const sections: Record<string, { name: string; path?: string }> = {
  "case-studies": { name: "Case studies", path: links.caseStudies },
  insights: { name: "Insights", path: links.insights },
  services: { name: "Services", path: "/#services" },
};

function breadcrumbs(path: string, title: string) {
  const parts = path.split("/").filter(Boolean);
  const trail = [{ name: "Home", path: "/" }];
  const section = sections[parts[0]];
  if (parts.length > 1 && section) trail.push({ name: section.name, path: section.path! });
  trail.push({ name: title, path });
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: url(t.path) })),
  };
}

interface Page { path: string; title?: string; schema: Record<string, unknown>[] }
export function structuredData({ path, title, schema }: Page) {
  const graph: Record<string, unknown>[] = [organisation, { "@type": "WebSite", "@id": `${site}/#website`, url: `${site}/`, name: "Zen Consulting", inLanguage: "en-NZ", publisher: { "@id": orgId } }];
  if (title) graph.push(breadcrumbs(path, title));
  graph.push(...schema);
  // "<" is escaped so the data can't end the script tag early.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

export const articleSchema = (a: { title: string; summary: string; date: Date; image: string; path: string }) => ({
  "@type": "Article",
  headline: a.title,
  description: a.summary,
  datePublished: a.date.toISOString().slice(0, 10),
  image: url(a.image),
  mainEntityOfPage: url(a.path),
  inLanguage: "en-NZ",
  author: { "@id": orgId },
  publisher: { "@id": orgId },
});

export const serviceSchema = (s: { name: string; description: string; path: string }) => ({
  "@type": "Service",
  name: s.name,
  description: s.description,
  url: url(s.path),
  provider: { "@id": orgId },
  areaServed: { "@type": "Country", name: "New Zealand" },
});
