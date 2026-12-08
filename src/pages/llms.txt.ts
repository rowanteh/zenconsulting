// A plain summary of the site for AI assistants (llmstxt.org).
import type { APIRoute } from "astro";
import { contactEmail, links, services } from "../data/site";
import { caseHref, getCaseStudies, getInsights, insightHref } from "../lib/content";

export const GET: APIRoute = async ({ site }) => {
  const link = (name: string, path: string, text: string) => `- [${name}](${new URL(path, site).href}): ${text}`;
  const cases = await getCaseStudies();
  const articles = await getInsights();
  const body = `# Zen Consulting

> Lean and AI advisory in Aotearoa New Zealand. Zen Consulting helps small to mid-sized organisations make AI pay off, safely. Founded in 2009 by Rowan Teh.

Contact: ${contactEmail}

## Services
${services.map((s) => link(s.name, s.href, s.summary)).join("\n")}
${link("Transformation & ERP services", links.transformation, "Business analysis, process excellence, project governance and organisational change.")}

## About
${link("Our approach", links.approach, "The six methods used in our work.")}
${link("About", links.about, "Background, experience and how we work.")}
${link("AI Self-Assessment", links.assessment, "Ten questions on how AI-ready your organisation is.")}
${link("Contact", links.contact, "Book a call or send a message.")}

## Case studies
Most of these projects pre-date our AI services.
${cases.map((c) => link(c.data.title, caseHref(c), `${c.data.industry}. ${c.data.engagement}.`)).join("\n")}

## Insights
${articles.map((a) => link(a.data.title, insightHref(a), a.data.summary)).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
