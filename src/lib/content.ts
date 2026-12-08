// Helpers for the case study and Insights pages: sorting, dates, and turning the
// rendered markdown into page sections without changing any of its wording.
import type { z } from "astro/zod";
import { caseStudySchema, insightSchema } from "./contentSchemas";
import { links } from "../data/site";
import { testimonials } from "../data/testimonials";

interface Entry<T> { id: string; data: T; body: string; html: string }
export type CaseStudy = Entry<z.infer<typeof caseStudySchema>>;
export type Insight = Entry<z.infer<typeof insightSchema>>;

interface MarkdownFile { frontmatter: Record<string, unknown>; rawContent(): string; compiledContent(): Promise<string> }
const caseStudyFiles = import.meta.glob<MarkdownFile>("../content/case-studies/*.md", { eager: true });
const insightFiles = import.meta.glob<MarkdownFile>("../content/insights/*.md", { eager: true });

const load = <S extends z.ZodType>(files: Record<string, MarkdownFile>, schema: S) =>
  Promise.all(
    Object.entries(files).map(async ([path, file]): Promise<Entry<z.infer<S>>> => {
      const parsed = schema.safeParse(file.frontmatter);
      if (!parsed.success) throw new Error(`${path}: ${parsed.error.message}`);
      return { id: path.split("/").pop()!.replace(/\.md$/, ""), data: parsed.data, body: file.rawContent(), html: await file.compiledContent() };
    })
  );

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-");
export const shortDate = (d: Date) => d.toLocaleDateString("en-NZ", { month: "short", year: "numeric", timeZone: "UTC" }).replace("Sept", "Sep");
export const longDate = (d: Date) => d.toLocaleDateString("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" });

const newestFirst = <T extends { data: { date: Date; title: string } }>(a: T, b: T) =>
  b.data.date.valueOf() - a.data.date.valueOf() || a.data.title.localeCompare(b.data.title);

export const getCaseStudies = async () => (await load(caseStudyFiles, caseStudySchema)).sort(newestFirst);
export const getInsights = async () => (await load(insightFiles, insightSchema)).sort(newestFirst);

export const caseHref = (c: CaseStudy) => `${links.caseStudies}${c.id}/`;
export const insightHref = (a: Insight) => `${links.insights}${a.id}/`;
export const caseCard = (c: CaseStudy) => ({ title: c.data.title, industry: c.data.industry, image: c.data.image, href: caseHref(c) });
export const readingTime = (a: Insight) => `${Math.max(1, Math.round(a.body.split(/\s+/).length / 220))} min read`;

export function relatedCaseStudies(study: CaseStudy, all: CaseStudy[], count = 3) {
  if (study.data.related) {
    return study.data.related.map((id) => {
      const match = all.find((c) => c.id === id);
      if (!match) throw new Error(`${study.id}: related case study "${id}" not found`);
      return match;
    });
  }
  const score = (c: CaseStudy) =>
    2 * c.data.services.filter((s) => study.data.services.includes(s)).length + (c.data.industry === study.data.industry ? 1 : 0);
  return all.filter((c) => c.id !== study.id).sort((a, b) => score(b) - score(a) || newestFirst(a, b)).slice(0, count);
}

// Point links written for the old site at the new addresses. Link text is untouched.
const fixLinks = (html: string) =>
  html
    .replaceAll('href="https://zenconsulting.co.nz/contact/"', `href="${links.contact}"`)
    .replace(/href="\/service\/([a-z-]+)\/"/g, `href="${links.transformation}#$1"`)
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');

const text = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&#(?:x27|39);/gi, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

export interface Block { kind: "p" | "list"; html: string; items: string[] }

function blocks(html: string, where: string) {
  const found: Block[] = [];
  let quote = "";
  const rest = html.replace(/<(p|ol|ul|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/g, (_, tag: string, inner: string) => {
    if (tag === "blockquote") quote = text(inner);
    else if (tag === "p") found.push({ kind: "p", html: inner, items: [] });
    else found.push({ kind: "list", html: "", items: [...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim()) });
    return "";
  });
  // Never drop approved wording silently.
  if (rest.trim()) throw new Error(`${where}: content the case study page can't show: ${rest.trim().slice(0, 80)}`);
  return { found, quote };
}

const SECTIONS = ["The Challenge", "Key Outcomes", "Our Difference", "Conclusion"] as const;

export function parseCaseStudy(study: CaseStudy) {
  const parts = fixLinks(study.html).split(/<h3[^>]*>([\s\S]*?)<\/h3>/);
  const titles = parts.filter((_, i) => i % 2 === 1).map((t) => t.trim());
  if (titles.join("|") !== SECTIONS.join("|")) throw new Error(`${study.id}: unexpected headings: ${titles.join(", ")}`);
  const [intro, challenge, outcomes, difference, conclusion] = parts.filter((_, i) => i % 2 === 0).map((p) => blocks(p, study.id));

  const quoted = [intro, challenge, outcomes, difference, conclusion].map((s) => s.quote).join("");
  const testimonial = testimonials.find((t) => t.name === study.data.testimonial);
  const plain = (s: string) => s.replace(/\s+/g, " ");
  if (Boolean(quoted) !== Boolean(testimonial)) throw new Error(`${study.id}: client quote and testimonial setting don't match`);
  if (testimonial && !plain(quoted).includes(plain(testimonial.quote))) throw new Error(`${study.id}: quote differs from testimonials.ts`);

  const summary = text(intro.found[0].html);
  const description = summary.length <= 155 ? summary : summary.slice(0, 155).replace(/\s+\S*$/, "") + "…";
  return { intro: intro.found, challenge: challenge.found, outcomes: outcomes.found, difference: difference.found, conclusion: conclusion.found, testimonial, description };
}

export function articleHtml(article: Insight) {
  let html = fixLinks(article.html);
  const hasHeadings = /<h3\b/.test(html);
  html = html.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/g, "<h2$1>$2</h2>");
  // Older articles use a bold line on its own as a heading.
  let first = true;
  html = html.replace(/<p>([\s\S]*?)<\/p>/g, (whole, inner: string) => {
    const wasFirst = first;
    first = false;
    const bold = inner.match(/^(?:<em>)?<strong>((?:(?!<strong>)[\s\S])*?)<\/strong>(?:<\/em>)?$/) ?? inner.match(/^<strong><em>([\s\S]*?)<\/em><\/strong>$/);
    if (!bold) return wasFirst ? `<p class="lede">${inner}</p>` : whole;
    const t = bold[1].replace(/<\/?em>/g, "");
    if (wasFirst) return `<p class="lede">${t}</p>`;
    // The closing section's heading is the same size in every article.
    return hasHeadings || t === "How can Zen Consulting help?" || /^\d+\./.test(t) ? `<h3>${t}</h3>` : `<h2>${t}</h2>`;
  });
  html = html.replace(/<table>[\s\S]*?<\/table>/g, (t) => `<div class="table-wrap" tabindex="0" role="region" aria-label="Table">${t}</div>`);
  const pull = article.data.pullQuote;
  if (pull) {
    const at = html.indexOf(pull);
    if (at < 0) throw new Error(`${article.id}: pull quote isn't in the article`);
    // Place it ahead of the paragraph before, so it doesn't sit next to the sentence it repeats.
    const place = html.lastIndexOf("<p>", html.lastIndexOf("<p>", at) - 1);
    html = `${html.slice(0, place)}<div class="pull" aria-hidden="true">${pull}</div>${html.slice(place)}`;
  }
  return html;
}
