// Checks each form, adds the lead to Zen CRM, and sends the emails.
import { score } from "./assessment.js";
import { assessmentSummary, contactReply, notification } from "./emails.js";

const ORIGINS = ["https://zenconsulting.co.nz", "https://www.zenconsulting.co.nz"];
const TOPICS = ["Not sure yet", "AI Process Readiness", "AI Governance", "AI Adoption", "AI Independent Review", "AI Build", "Transformation & ERP"];
const LIMIT = 5; // forms per address, per hour
const HOUR = 3600000;
const recent = new Map();

function tooMany(ip, now) {
  for (const [key, times] of recent) if (now - times.at(-1) > HOUR) recent.delete(key);
  const times = (recent.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= LIMIT) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const line = (value, max) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");

export function validate(raw) {
  if (!raw || typeof raw !== "object") return { error: "Invalid form" };
  const d = { type: raw.type, name: line(raw.name, 100), email: line(raw.email, 200), organisation: line(raw.organisation, 150) };
  if (!["contact", "assessment"].includes(d.type)) return { error: "Unknown form" };
  if (!d.name) return { error: "Name is missing" };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(d.email)) return { error: "Email is not valid" };
  if (!raw.consent) return { error: "Consent is missing" };
  if (d.type === "contact") {
    d.topic = TOPICS.includes(raw.topic) ? raw.topic : TOPICS[0];
    d.message = typeof raw.message === "string" ? raw.message.trim().slice(0, 5000) : "";
    if (!d.message) return { error: "Message is missing" };
  } else {
    d.role = raw.role === "board" ? "board" : "exec";
    const ok = Array.isArray(raw.answers) && raw.answers.length === 10 && raw.answers.every((a) => Number.isInteger(a) && a >= 0 && a <= 3);
    if (!ok) return { error: "Answers are not valid" };
    d.answers = raw.answers;
  }
  return { data: d };
}

// CRM_FIELDS says which Zen CRM column each detail goes in; CRM_DEFAULTS are fixed values, such as the stage and source.
export function crmFields(d, result, env) {
  const values = {
    title: d.type === "contact" ? `Website enquiry: ${d.organisation || d.name}` : `AI Self-Assessment: ${d.organisation || d.name}`,
    name: d.name,
    email: d.email,
    organisation: d.organisation,
    notes: result
      ? [`Answering as: ${d.role === "board" ? "Board director" : "Executive or manager"}`, `Readiness band: ${result.band}`, ...result.areas.map((a) => `${a.name}: ${a.level} (${a.percent}%)`), `Contact: ${d.name}, ${d.email}`].join("\n")
      : [`Help with: ${d.topic}`, "", d.message, "", `Contact: ${d.name}, ${d.email}`].join("\n"),
  };
  values.notes += `\nOrganisation: ${d.organisation || "Not given"}`;
  const fields = { ...JSON.parse(env.CRM_DEFAULTS || "{}") };
  for (const [key, column] of Object.entries(JSON.parse(env.CRM_FIELDS))) if (values[key]) fields[column] = values[key];
  return fields;
}

// The newest open deal that already has this email address in its notes.
export function findDeal(items, email, notesColumn) {
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const whole = new RegExp(`(?<![\\w.+'-])${escaped}(?![\\w-]|\\.\\w)`, "i");
  return items.filter((i) => i.fields.Outcome === "Open" && whole.test(i.fields[notesColumn] ?? "")).sort((a, b) => b.id - a.id)[0];
}

// Someone with an open deal gets a note at the top of it, and its name is returned; anyone else is a new lead.
async function saveLead(d, result, { env, graph, log, now }) {
  const fields = crmFields(d, result, env);
  const { title, notes } = JSON.parse(env.CRM_FIELDS);
  try {
    const deal = findDeal(await graph.listItems(env), d.email, notes);
    if (deal) {
      const date = new Date(now).toLocaleDateString("en-NZ", { day: "numeric", month: "long", year: "numeric", timeZone: "Pacific/Auckland" });
      await graph.updateListItem(env, deal.id, { [notes]: `${fields[title]} (${date})\n${fields[notes]}\n\n${deal.fields[notes]}` });
      return deal.fields[title] || "Untitled";
    }
  } catch (e) {
    log(`CRM lookup: ${e.message}`); // a duplicate is better than a lost lead
  }
  await graph.addListItem(env, fields);
}

export async function handle({ method, origin, ip, text }, { env, graph, log, now = Date.now() }) {
  const allowed = env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",") : ORIGINS;
  const headers = { Vary: "Origin" };
  if (!allowed.includes(origin)) return { status: 403, headers, body: { error: "Not allowed" } };
  Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" });
  const reply = (status, body) => ({ status, headers, body });
  if (method === "OPTIONS") return reply(204);

  if (text.length > 20000) return reply(413, { error: "Too long" });
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return reply(400, { error: "Invalid form" });
  }
  // The hidden "website" box is only ever filled in by spam robots. Let them think it worked.
  if (raw?.website) return reply(200, { ok: true });
  const { data, error } = validate(raw);
  if (error) return reply(400, { error });
  if (tooMany(ip, now)) return reply(429, { error: "Too many messages" });

  const result = data.type === "assessment" ? score(data.answers) : undefined;
  const attempt = async (what, run) => {
    try {
      await run();
      return "";
    } catch (e) {
      log(`${what}: ${e.message}`); // no personal details in the logs
      return e.message;
    }
  };

  let existing;
  const crmError = await attempt("CRM", async () => { existing = await saveLead(data, result, { env, graph, log, now }); });
  const noticeError = await attempt("Notification", () => graph.sendMail(env, { to: env.NOTIFY || env.MAILBOX, replyTo: data.email, ...notification(data, result, crmError, existing) }));
  // Nothing was saved anywhere, so the website must not say it was.
  if (crmError && noticeError) return reply(502, { error: "Not sent" });

  const replyError = await attempt("Reply", () => graph.sendMail(env, { to: data.email, ...(result ? assessmentSummary(data, result) : contactReply(data)) }));
  // A contact message has arrived even if the thank-you failed; a summary that wasn't sent has not.
  if (replyError && result) return reply(502, { error: "Not sent" });
  return reply(200, { ok: true });
}
