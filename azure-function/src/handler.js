// Checks each form, adds the lead to Zen CRM, and sends the emails.
import { score } from "./assessment.js";
import { assessmentSummary, contactReply, notification } from "./emails.js";
import { saveLead } from "./crm.js";
import { capReached, countWrite, tooMany } from "./limits.js";

const ORIGINS = ["https://zenconsulting.co.nz", "https://www.zenconsulting.co.nz"];
const TOPICS = ["Not sure yet", "AI Process Readiness", "AI Governance", "AI Adoption", "AI Independent View", "AI Build", "Transformation & ERP"];
// Old topic names still sent by pages cached before a rename, and the name each one has now.
const OLD_TOPICS = { "AI Independent Review": "AI Independent View" };

const line = (value, max) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");

export function validate(raw) {
  if (!raw || typeof raw !== "object") return { error: "Invalid form" };
  const d = { type: raw.type, name: line(raw.name, 100), email: line(raw.email, 200), organisation: line(raw.organisation, 150) };
  if (!["contact", "assessment"].includes(d.type)) return { error: "Unknown form" };
  if (!d.name) return { error: "Name is missing" };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(d.email)) return { error: "Email is not valid" };
  if (!raw.consent) return { error: "Consent is missing" };
  if (d.type === "contact") {
    const topic = Object.hasOwn(OLD_TOPICS, raw.topic) ? OLD_TOPICS[raw.topic] : raw.topic;
    d.topic = TOPICS.includes(topic) ? topic : TOPICS[0];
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

export async function handle({ method, origin, ip, text }, { env, graph, table, log, now = Date.now() }) {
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

  // Limits live in Table storage. If it can't be reached, let the form through (a real enquiry is never refused) but
  // save the deal only, as when the daily cap is reached.
  let people = true;
  let limitNote = "";
  try {
    if (!table) throw new Error("LIMITS_TABLE_URL is not set");
    if (await tooMany(table, env, ip, now)) return reply(429, { error: "Too many messages" });
    if (await capReached(table, env, now)) {
      people = false;
      limitNote = "Today's limit on new Zen CRM contacts and companies from the website was reached, so this was saved as a deal only. Link its contact and company in Zen CRM.";
    }
  } catch (e) {
    log(`Limits: ${e.message}`);
    people = false;
    limitNote = "The form limits couldn't be checked, so this was saved as a deal only. Link its contact and company in Zen CRM.";
  }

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

  let saved = {};
  const crmError = await attempt("CRM", async () => { saved = await saveLead(data, result, { env, graph, log, now, people }); });
  if (saved.added) await attempt("Limits", () => countWrite(table, now));
  const warning = [limitNote, saved.warning].filter(Boolean).join(" ");
  const noticeError = await attempt("Notification", () => graph.sendMail(env, { to: env.NOTIFY || env.MAILBOX, replyTo: data.email, ...notification(data, result, crmError, saved.existing, warning) }));
  // Nothing was saved anywhere, so the website must not say it was.
  if (crmError && noticeError) return reply(502, { error: "Not sent" });

  const replyError = await attempt("Reply", () => graph.sendMail(env, { to: data.email, ...(result ? assessmentSummary(data, result) : contactReply(data)) }));
  // A contact message has arrived even if the thank-you failed; a summary that wasn't sent has not.
  if (replyError && result) return reply(502, { error: "Not sent" });
  return reply(200, { ok: true });
}
