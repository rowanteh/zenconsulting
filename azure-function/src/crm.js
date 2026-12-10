// Adds a lead to Zen CRM following the app's data rules (Zen CRM docs/lead-intake-plan.md, "The rules both entry points
// follow"): the person is a Contact found by email, the organisation a Company found by name, and the deal is linked to
// both. Someone already on an open deal gets a note at the top of their newest one instead of a second deal.
import { nzDate } from "./limits.js";

const REFS_FOR = 3600000; // Stages and Sources are read at most once an hour per running copy
let refs = { at: -Infinity };

// Same rule as the app's companyNameKey (src/lib/companyPicker.ts): lower case, accents and punctuation removed.
export const nameKey = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const quote = (s) => `'${s.replace(/'/g, "''")}'`;
const lastName = (name) => {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts.at(-1) : undefined;
};

export function dealText(d, result) {
  const title = `${d.type === "contact" ? "Website enquiry" : "AI Self-Assessment"}: ${d.organisation || d.name}`;
  const lines = result
    ? [`Answering as: ${d.role === "board" ? "Board director" : "Executive or manager"}`, `Readiness band: ${result.band}`, ...result.areas.map((a) => `${a.name}: ${a.level} (${a.percent}%)`)]
    : [`Help with: ${d.topic}`, "", d.message, ""];
  return { title, notes: [...lines, `Contact: ${d.name}, ${d.email}`, `Organisation: ${d.organisation || "Not given"}`].join("\n") };
}

// Lead in Stages (by Title) and Website in Sources (by Value): looked up by value, never by a fixed ID.
async function stageAndSource(env, graph, now) {
  if (now - refs.at > REFS_FOR) {
    const [stages, sources] = await Promise.all([graph.items(env, "stages", { select: ["Title"] }), graph.items(env, "sources", { select: ["Value"] })]);
    const stage = stages.find((s) => s.fields.Title === "Lead")?.id;
    const source = sources.find((s) => s.fields.Value === "Website")?.id;
    if (!stage || !source) throw new Error(`Zen CRM has no ${stage ? "Website source" : "Lead stage"}`);
    refs = { at: now, stage, source };
  }
  return refs;
}
export const forgetRefs = () => { refs = { at: -Infinity }; };

async function findOrAddCompany(env, graph, name) {
  const found = await graph.items(env, "companies", { filter: `startswith(fields/Name,${quote(name.slice(0, 3))})`, select: ["Name"] });
  const same = found.filter((c) => nameKey(c.fields.Name ?? "") === nameKey(name)).sort((a, b) => a.id - b.id)[0];
  if (same) return { id: same.id, added: false };
  return { id: (await graph.addItem(env, "companies", { Title: name, Name: name })).id, added: true };
}

// Found: reused, with Company filled in only if it's empty. Not found: added.
async function findOrAddContact(env, graph, d, companyId) {
  const found = await graph.items(env, "contacts", { filter: `fields/Email eq ${quote(d.email.toLowerCase())}`, select: ["FullName", "CompanyLookupId"] });
  const contact = found.sort((a, b) => a.id - b.id)[0];
  if (contact) {
    const current = Number(contact.fields.CompanyLookupId) || undefined;
    if (!current && companyId) await graph.updateItem(env, "contacts", contact.id, { CompanyLookupId: companyId });
    return { id: contact.id, added: false, companyId: current ?? companyId, elsewhere: Boolean(current && companyId && current !== companyId) };
  }
  const fields = { Title: d.name, FullName: d.name, LastName: lastName(d.name), Email: d.email.toLowerCase(), CompanyLookupId: companyId };
  for (const k of Object.keys(fields)) if (fields[k] === undefined) delete fields[k];
  return { id: (await graph.addItem(env, "contacts", fields)).id, added: true, companyId };
}

// The contact's newest open deal, through DealContacts (indexed) and then each deal by ID.
async function openDeal(env, graph, contactId) {
  const links = await graph.items(env, "dealContacts", { filter: `fields/ContactLookupId eq ${contactId}`, select: ["DealLookupId"] });
  const ids = [...new Set(links.map((l) => Number(l.fields.DealLookupId)).filter(Boolean))].sort((a, b) => b - a);
  for (const id of ids) {
    const deal = await graph.getItem(env, "deals", id, ["Title", "Outcome", "Notes"]);
    if (deal.fields.Outcome === "Open") return deal;
  }
}

/**
 * Saves the lead. With `people` false (daily cap reached, or the limits couldn't be checked) only the deal is saved.
 * Returns { existing: title of the deal the note went on } or { added: true if a contact or company was added },
 * plus `warning` for the notification. Throws only when nothing could be saved.
 */
export async function saveLead(d, result, { env, graph, log, now, people }) {
  const { title, notes } = dealText(d, result);
  const { stage, source } = await stageAndSource(env, graph, now);
  let company, contact, step, warning;
  if (people) {
    try {
      step = "company";
      if (d.organisation) company = await findOrAddCompany(env, graph, d.organisation);
      step = "contact";
      contact = await findOrAddContact(env, graph, d, company?.id);
      step = "open deals";
      const deal = await openDeal(env, graph, contact.id);
      if (deal) {
        step = "adding the note";
        const date = new Date(now).toLocaleDateString("en-NZ", { day: "numeric", month: "long", year: "numeric", timeZone: "Pacific/Auckland" });
        await graph.updateItem(env, "deals", deal.id, { Notes: `${title} (${date})\n${notes}\n\n${deal.fields.Notes ?? ""}`.trimEnd() });
        return { existing: deal.fields.Title || "Untitled", added: company?.added || contact.added };
      }
      step = "";
    } catch (e) {
      log(`CRM ${step}: ${e.message}`); // a duplicate is better than a lost lead: the deal is still saved below
      warning = `Zen CRM matching stopped at "${step}" (${e.message}). The deal was saved; check its company and contact.`;
    }
  }
  const elsewhere = contact?.elsewhere ? "\n\nNote: this contact is linked to a different company in Zen CRM." : "";
  const fields = {
    Title: title, Notes: notes + elsewhere, StageLookupId: stage, SourceLookupId: source, Outcome: "Open", Amount: 0,
    FollowUpDate: nzDate(now), // a date-only column: Graph stores it as that day in the site's time zone
    ...((company?.id ?? contact?.companyId) && { CompanyLookupId: company?.id ?? contact.companyId }),
    ...(env.CRM_OWNER_ID && { OwnerLookupId: Number(env.CRM_OWNER_ID) }),
  };
  const deal = await graph.addItem(env, "deals", fields);
  if (contact) {
    try {
      await graph.addItem(env, "dealContacts", { Title: "Contact", DealLookupId: deal.id, ContactLookupId: contact.id });
    } catch (e) {
      log(`CRM link: ${e.message}`);
      warning = `The deal was saved but not linked to its contact (${e.message}). Link them in Zen CRM.`;
    }
  }
  return { added: Boolean(company?.added || contact?.added), warning };
}
