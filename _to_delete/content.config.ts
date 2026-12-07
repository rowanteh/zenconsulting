import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const service = z.enum(["AI Process Readiness", "AI Governance", "AI Adoption", "AI Independent Review", "AI Build"]);

// Case study text is approved by the clients concerned: do not edit the wording below the front matter.
const caseStudies = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/case-studies" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    industry: z.enum(["Energy & utilities", "Financial services", "Healthcare", "Manufacturing", "Agriculture", "Professional services", "Public sector"]),
    services: z.array(service).min(1),
    image: z.string(),
    client: z.string().optional(),
    engagement: z.string(),
    location: z.string(),
    status: z.string(),
    // Name in src/data/testimonials.ts, for case studies that include a client quote.
    testimonial: z.string().optional(),
    // Optional hand-picked related case studies; otherwise chosen by shared services and industry.
    related: z.array(z.string()).optional(),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/insights" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    topics: z.array(z.enum(["AI", "Process & Lean", "Technology partners"])).min(1),
    image: z.string(),
    summary: z.string(),
    // The service promoted at the end of the article.
    service,
    serviceTitle: z.string(),
    // A sentence from the article to repeat as a pull quote.
    pullQuote: z.string().optional(),
  }),
});

export const collections = { caseStudies, insights };
