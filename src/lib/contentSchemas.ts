// Checks the settings at the top of each case study and article file.
import { z } from "astro/zod";

const service = z.enum(["AI Process Readiness", "AI Governance", "AI Adoption", "AI Independent Review", "AI Build"]);

// Case study text is approved by the clients concerned: do not edit the wording below the settings.
export const caseStudySchema = z.object({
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
});

export const insightSchema = z.object({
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
});
