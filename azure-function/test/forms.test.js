import test from "node:test";
import assert from "node:assert/strict";
import { handle, crmFields, findDeal, validate } from "../src/handler.js";
import { areas, band, score } from "../src/assessment.js";
import { greeting, notification } from "../src/emails.js";
import * as site from "../../src/data/assessment.ts";
import { services } from "../../src/data/site.ts";

const env = { MAILBOX: "hello@example.com", NOTIFY: "owner@example.com", CRM_FIELDS: '{"title":"Title","organisation":"Company","notes":"DealNotes"}', CRM_DEFAULTS: '{"Stage":"Lead","ReferralSource":"Website"}' };
const contact = { type: "contact", name: "Ana Smith", email: "ana@example.org", organisation: "Acme", topic: "AI Build", message: "Hello <b>there</b>", consent: "on", website: "" };
const assessment = { type: "assessment", role: "board", name: "Ana", email: "ana@example.org", consent: "on", website: "", answers: [2, 2, 1, 0, 2, 1, 1, 2, 3, 2] };
let n = 0;

async function send(body, { fail = [], origin = "https://zenconsulting.co.nz", ip = `10.0.0.${++n}`, method = "POST", deals = [] } = {}) {
  const mail = [], items = [], logs = [], updates = [];
  const graph = {
    listItems: async () => { if (fail.includes("lookup")) throw new Error("lookup down"); return deals; },
    updateListItem: async (_, id, f) => { if (fail.includes("update")) throw new Error("update down"); updates.push({ id, f }); },
    addListItem: async (_, f) => { if (fail.includes("crm")) throw new Error("crm down"); items.push(f); },
    sendMail: async (_, m) => { if (fail.includes(m.to === "owner@example.com" ? "notice" : "reply")) throw new Error("mail down"); mail.push(m); },
  };
  const res = await handle({ method, origin, ip, text: typeof body === "string" ? body : JSON.stringify(body) }, { env, graph, log: (m) => logs.push(m) });
  return { ...res, mail, items, logs, updates };
}

test("contact form: adds a lead, tells Zen, thanks the visitor", async () => {
  const r = await send(contact);
  assert.equal(r.status, 200);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].Stage, "Lead");
  assert.equal(r.items[0].ReferralSource, "Website");
  assert.deepEqual(r.mail.map((m) => m.to), ["owner@example.com", "ana@example.org"]);
  assert.equal(r.mail[0].replyTo, "ana@example.org");
  assert.ok(r.mail[0].html.includes("Hello &lt;b&gt;there"));
  assert.match(r.items[0].DealNotes, /Contact: Ana Smith, ana@example.org\nOrganisation: Acme$/);
  assert.match(r.mail[1].html, /Kind regards,<br>Rowan Teh</);
  assert.ok(!r.mail[1].html.includes("there"), "the visitor's message is never sent back out");
});

test("self-assessment: emails the summary", async () => {
  const r = await send(assessment);
  assert.equal(r.status, 200);
  assert.match(r.mail[1].subject, /Building/);
  assert.match(r.mail[1].html, /Where to focus first: Governance/);
  assert.match(r.items[0].DealNotes, /Readiness band: Building/);
  assert.match(r.items[0].DealNotes, /Organisation: Not given$/);
  assert.match(r.mail[1].html, /Kind regards,<br>Rowan Teh</);
});

test("scoring matches the website", () => {
  assert.deepEqual(areas.map((a) => [a.name, a.service]), site.areas.map((a) => [a.name, a.service]));
  for (let p = 0; p <= 100; p++) assert.equal(band(p), site.band(p));
  site.questions.forEach((q, i) => assert.equal(q.area, site.areas[Math.floor(i / 2)].id));
  assert.equal(site.questions.length, 10);
  assert.deepEqual(score(assessment.answers).areas.map((a) => a.percent), [67, 17, 50, 50, 83]);
});

test("extra suggestions match the website, for every mix of scores", () => {
  assert.deepEqual(areas.map((a) => a.focus), site.areas.map((a) => a.focus));
  for (let n = 0; n < 7 ** 5; n++) {
    const sums = [0, 1, 2, 3, 4].map((i) => Math.floor(n / 7 ** i) % 7);
    const here = score(sums.flatMap((t) => [Math.min(t, 3), Math.max(0, t - 3)]));
    const there = site.suggest(here.areas);
    assert.deepEqual([here.focus, here.also, here.several], [there.focus, there.also, there.several]);
    assert.ok(here.also.length <= 2 && here.also.every((a) => a.percent <= 40 && a !== here.focus));
  }
});
test("summary suggests up to two more services, only for low scores", async () => {
  const html = async (answers) => (await send({ ...assessment, answers })).mail[1].html;
  const one = await html(assessment.answers); // only Governance is low
  assert.ok(!one.includes("Also worth a look") && one.includes("If you'd like to talk it through"));
  const two = await html([3, 3, 0, 1, 0, 2, 3, 3, 3, 3]); // Governance, then People
  assert.match(two, /Where to focus first: Governance.*Also worth a look.*People &amp; adoption:.*AI Adoption.*talk it through/s);
  assert.ok(!two.includes("all at once"));
  const all = await html(Array(10).fill(0));
  assert.match(all, /Where to focus first: Process.*Also worth a look.*Governance:.*People &amp; adoption:.*all at once/s);
  assert.ok(!all.includes("/services/ai-build/"));
});

test("service links in the summary match the website's pages", () => {
  assert.deepEqual(areas.map((a) => [a.service, a.href]), services.map((s) => [s.name, `https://zenconsulting.co.nz${s.href}`]));
});

test("CRM down: the lead still reaches Zen, with a warning", async () => {
  const r = await send(contact, { fail: ["crm"] });
  assert.equal(r.status, 200);
  assert.match(r.mail[0].html, /not added to Zen CRM/);
});
test("notification down: fine if the CRM has it", async () => assert.equal((await send(contact, { fail: ["notice"] })).status, 200));
test("everything down: the website is told it failed", async () => assert.equal((await send(contact, { fail: ["crm", "notice"] })).status, 502));
test("summary not sent: the website is told it failed", async () => assert.equal((await send(assessment, { fail: ["reply"] })).status, 502));
test("thank-you not sent: the message still counts", async () => assert.equal((await send(contact, { fail: ["reply"] })).status, 200));
test("a bad CRM setting doesn't lose the lead", async () => {
  const r = await handle({ method: "POST", origin: "https://zenconsulting.co.nz", ip: "z", text: JSON.stringify(contact) }, { env: { ...env, CRM_FIELDS: undefined }, graph: { sendMail: async () => {}, addListItem: async () => {} }, log: () => {} });
  assert.equal(r.status, 200);
});
test("logs hold no personal details", async () => {
  const { logs } = await send(contact, { fail: ["crm", "notice"] });
  assert.ok(logs.length && !/ana|smith|acme/i.test(logs.join()));
});

test("spam trap: pretends to work, does nothing", async () => {
  const r = await send({ ...contact, website: "http://spam" });
  assert.equal(r.status, 200);
  assert.equal(r.mail.length + r.items.length, 0);
});
test("other websites are refused", async () => assert.equal((await send(contact, { origin: "https://evil.example" })).status, 403));
test("preflight is answered", async () => assert.equal((await send("", { method: "OPTIONS" })).status, 204));
test("rate limit: five an hour", async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await send(contact, { ip: "same" })).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
});
test("bad forms are refused", async () => {
  for (const bad of ["nope", "null", { ...contact, email: "x" }, { ...contact, email: "a@b.com,c@d.com" }, { ...contact, consent: undefined }, { ...contact, name: " " }, { ...contact, message: "" }, { ...contact, type: "x" }, { ...assessment, answers: [1] }, { ...assessment, answers: Array(10).fill(9) }])
    assert.equal((await send(bad)).status, 400, JSON.stringify(bad));
  assert.equal((await send("x".repeat(20001))).status, 413);
});

test("names can't carry messages or break email headers", () => {
  assert.equal(greeting("Ana Smith"), "Hi Ana,");
  assert.equal(greeting("http://spam.example click"), "Hello,");
  const { data } = validate({ ...contact, organisation: "Acme\r\nBcc: x@y.z" });
  assert.ok(!/[\r\n]/.test(notification(data).subject));
});
test("CRM columns come from settings", () => {
  const f = crmFields(validate(contact).data, undefined, env);
  assert.deepEqual(Object.keys(f).sort(), ["Company", "DealNotes", "ReferralSource", "Stage", "Title"]);
});

const deal = (id, notes, Outcome = "Open") => ({ id: String(id), fields: { Outcome, DealNotes: notes } });
test("repeat visitor: adds to the top of the newest open deal, with no second lead", async () => {
  const deals = [deal(9, "Contact: Ana, ANA@example.org"), { id: "82", fields: { Title: "Acme <1>", Outcome: "Open", DealNotes: "Contact: Ana, ana@example.org\nOrganisation: Acme" } }, deal(90, "Contact: Ana, ana@example.org", "Lost")];
  for (const form of [contact, assessment]) {
    const r = await send(form, { deals });
    assert.equal(r.status, 200);
    assert.equal(r.items.length, 0);
    assert.equal(r.updates.length, 1);
    assert.equal(r.updates[0].id, "82");
    assert.deepEqual(Object.keys(r.updates[0].f), ["DealNotes"]);
    assert.match(r.updates[0].f.DealNotes, /^(Website enquiry|AI Self-Assessment): .+ \(\d+ \w+ \d{4}\)\n[\s\S]+\n\nContact: Ana, ana@example.org\nOrganisation: Acme$/);
    assert.equal(r.mail.length, 2);
    assert.match(r.mail[0].html, /existing deal in Zen CRM: <strong>Acme &lt;1&gt;</);
  }
});
test("closed deals and similar addresses don't count as the same person", async () => {
  const deals = [deal(1, "ana@example.org", "Won"), deal(2, "joana@example.org"), deal(3, "ana@example.org.nz"), deal(4, undefined), deal(5, "x.ana@example.org")];
  assert.equal(findDeal(deals, "ana@example.org", "DealNotes"), undefined);
  assert.equal((await send(contact, { deals })).items.length, 1);
  assert.equal(findDeal([deal(6, "Email ana@example.org.")], "ana@example.org", "DealNotes").id, "6");
  assert.equal(findDeal([deal(7, "a+b@example.org")], "a+b@example.org", "DealNotes").id, "7");
});
test("if the lookup or update fails, the lead is still added", async () => {
  for (const what of ["lookup", "update"]) {
    const r = await send(contact, { deals: [deal(1, "ana@example.org")], fail: [what] });
    assert.equal(r.status, 200);
    assert.equal(r.items.length, 1);
    assert.ok(!r.logs.join().includes("ana@"));
  }
});
