import type { APIRoute } from "astro";
import { links, services } from "../data/site";
import { caseHref, getCaseStudies, getInsights, insightHref } from "../lib/content";

export const GET: APIRoute = async ({ site }) => {
  const paths = [
    links.home, ...services.map((s) => s.href), links.transformation, links.approach, links.caseStudies,
    ...(await getCaseStudies()).map(caseHref), links.insights, ...(await getInsights()).map(insightHref),
    links.about, links.assessment, links.contact, links.privacy, links.terms,
  ];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
};
