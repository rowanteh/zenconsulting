import test from "node:test";
import assert from "node:assert/strict";
import { handle, validate } from "../src/handler.js";
import { dealText, forgetRefs, nameKey } from "../src/crm.js";
import { areas, band, score } from "../src/assessment.js";
import { greeting, notification } from "../src/emails.js";
import { nzDate } from "../src/limits.js";
import * as site from "../../src/data/assessment.ts";
import { services } from "../../src/data/site.ts";

// Made-up data only.
const env = { MAILBOX: "hello@example.com", NOTIFY: "owner@example.com", RATE_KEY: "test-key", CRM_DAILY_CAP: "20" };
const contact = { type: "contact", name: "Ana Smith", email: "ana@example.org", organisation: "Acme", topic: "AI Build", message: "Hello <b>there</b>", consent: "on", website: "" };
const assessment = { type: "assessment", role: "board", name: "Ana", email: "ana@example.org", consent: "on", website: "", answers: [2, 2, 1, 0, 2, 1, 1, 2, 3, 2] };
let n = 0;

// Zen CRM's lists in memory, answering the filters crm.js sends.
function fakeCrm(seed = {}, fail = []) {
  const lists = { stages: [{ id: 1, fields: { Title: "Lead" } }, { id: 5, fields: { Title: "Won" } }], sources: [{ id: 7, fields: { Value: "Website" } }], companies: [], contacts: [], deals: [], dealContacts: [], ...structuredClone(seed) };
  const writes = [];
  const next = (name) => Math.max(0, ...lists[name].map((i) => i.id)) + 1;
  const match = (filter, f) => {
    if (!filter) return true;
    let m = filter.match(/^startswith\(fields\/(\w+),'(.*)'\)$/);
    if (m) return String(f[m[1]] ?? "").toLowerCase().startsWith(m[2].replace(/''/g, "'").toLowerCase());
    m = filter.match(/^fields\/(\w+) eq (?:'(.*)'|(\d+))$/);
    if (m) return m[3] ? Number(f[m[1]]) === Number(m[3]) : String(f[m[1]] ?? "").toLowerCase() === m[2].replace(/''/g, "'");
    throw new Error(`unexpected filter ${filter}`);
  };
  const check = (what) => { if (fail.includes(what)) throw new Error(`Graph ${what} failed (500 )`); };
  return {
    lists, writes,
    items: async (_, name, { filter }) => { check(`read ${name}`); return structuredClone(lists[name].filter((i) => match(filter, i.fields))); },
    getItem: async (_, name, id) => { check(`read ${name}`); return structuredClone(lists[name].find((i) => i.id === id)); },
    addItem: async (_, name, fields) => { check(`add ${name}`); const i = { id: next(name), fields: { ...fields } }; lists[name].push(i); writes.push(`add ${name} ${i.id}`); return structuredClone(i); },
    updateItem: async (_, name, id, fields) => { check(`update ${name}`); Object.assign(lists[name].find((i) => i.id === id).fields, fields); writes.push(`update ${name} ${id} ${Object.keys(fields)}`); },
  };
}

// The formlimits table in memory, with ETags. `before` runs just before a write, to simulate another copy of the function.
function fakeTable({ down = false, before } = {}) {
  const rows = new Map();
  let tag = 0;
  const conflict = () => Object.assign(new Error("Table PUT failed (412)"), { conflict: true });
  const t = {
    rows,
    async get(pk, rk) { if (down) throw new Error("Table GET failed (503)"); const r = rows.get(`${pk}|${rk}`); return r ? structuredClone(r) : null; },
    async insert(e) { await before?.(t, e); if (rows.has(`${e.PartitionKey}|${e.RowKey}`)) throw conflict(); rows.set(`${e.PartitionKey}|${e.RowKey}`, { entity: e, etag: `${++tag}` }); },
    async replace(e, etag) { await before?.(t, e); const r = rows.get(`${e.PartitionKey}|${e.RowKey}`); if (!r || r.etag !== etag) throw conflict(); rows.set(`${e.PartitionKey}|${e.RowKey}`, { entity: e, etag: `${++tag}` }); },
  };
  return t;
}

async function send(body, { fail = [], origin = "https://zenconsulting.co.nz", ip = `10.0.0.${++n}`, method = "POST", seed, crm = fakeCrm(seed, fail), table = fakeTable(), now, envPlus = {} } = {}) {
  const mail = [], logs = [];
  const graph = {
    ...crm,
    sendMail: async (_, m) => { if (fail.includes(m.to === "owner@example.com" ? "notice" : "reply")) throw new Error("mail down"); mail.push(m); },
  };
  const res = await handle({ method, origin, ip, text: typeof body === "string" ? body : JSON.stringify(body) }, { env: { ...env, ...envPlus }, graph, table, log: (m) => logs.push(m), now });
  return { ...res, mail, logs, crm, lists: crm.lists, table };
}
const deals = (r) => r.lists.deals;

test("contact form: adds a lead, tells Zen, thanks the visitor", async () => {
  const r = await send(contact);
  assert.equal(r.status, 200);
  assert.equal(deals(r).length, 1);
  assert.equal(deals(r)[0].fields.StageLookupId, 1);
  assert.equal(deals(r)[0].fields.SourceLookupId, 7);
  assert.deepEqual(r.mail.map((m) => m.to), ["owner@example.com", "ana@example.org"]);
  assert.equal(r.mail[0].replyTo, "ana@example.org");
  assert.ok(r.mail[0].html.includes("Hello &lt;b&gt;there"));
  assert.match(deals(r)[0].fields.Notes, /Contact: Ana Smith, ana@example.org\nOrganisation: Acme$/);
  assert.match(r.mail[1].html, /Kind regards,<br>Rowan Teh</);
  assert.ok(!r.mail[1].html.includes("there"), "the visitor's message is never sent back out");
});

test("self-assessment: emails the summary", async () => {
  const r = await send(assessment);
  assert.equal(r.status, 200);
  assert.match(r.mail[1].subject, /Building/);
  assert.match(r.mail[1].html, /Where to focus first: Governance/);
  assert.match(deals(r)[0].fields.Notes, /Readiness band: Building/);
  assert.match(deals(r)[0].fields.Notes, /Organisation: Not given$/);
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
  const r = await send(contact, { fail: ["add deals"] });
  assert.equal(r.status, 200);
  assert.match(r.mail[0].html, /not added to Zen CRM/);
});
test("notification down: fine if the CRM has it", async () => assert.equal((await send(contact, { fail: ["notice"] })).status, 200));
test("everything down: the website is told it failed", async () => assert.equal((await send(contact, { fail: ["add deals", "notice"] })).status, 502));
test("summary not sent: the website is told it failed", async () => assert.equal((await send(assessment, { fail: ["reply"] })).status, 502));
test("thank-you not sent: the message still counts", async () => assert.equal((await send(contact, { fail: ["reply"] })).status, 200));
test("a missing Lead stage or Website source: not saved, and the notification says so", async () => {
  forgetRefs();
  const r = await send(contact, { seed: { sources: [] } });
  forgetRefs();
  assert.equal(r.status, 200);
  assert.equal(deals(r).length, 0);
  assert.match(r.mail[0].html, /not added to Zen CRM.*no Website source/);
});
test("logs hold no personal details", async () => {
  const { logs } = await send(contact, { fail: ["read contacts", "add deals", "notice"] });
  assert.ok(logs.length && !/ana|smith|acme/i.test(logs.join()));
});

test("spam trap: pretends to work, does nothing", async () => {
  const r = await send({ ...contact, website: "http://spam" });
  assert.equal(r.status, 200);
  assert.equal(r.mail.length + deals(r).length, 0);
});
test("other websites are refused", async () => assert.equal((await send(contact, { origin: "https://evil.example" })).status, 403));
test("preflight is answered", async () => assert.equal((await send("", { method: "OPTIONS" })).status, 204));
test("rate limit: five an hour per address, shared through the table, with no address stored", async () => {
  const table = fakeTable();
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await send(contact, { ip: "203.0.113.9", table, now: 1e12 + i })).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
  assert.equal((await send(contact, { ip: "203.0.113.9", table, now: 1e12 + 3600001 })).status, 200, "an hour later it's allowed again");
  const keys = [...table.rows.keys()].join();
  assert.ok(!keys.includes("203.0.113.9") && /ip\|[0-9a-f]{64}/.test(keys));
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
test("deal title and notes", () => {
  const t = dealText(validate(contact).data);
  assert.equal(t.title, "Website enquiry: Acme");
  assert.match(t.notes, /^Help with: AI Build\n\nHello <b>there<\/b>\n\nContact: Ana Smith, ana@example.org\nOrganisation: Acme$/);
});

test("company names compare as the app does", () => {
  assert.equal(nameKey("Café Ltd."), nameKey("cafe ltd"));
  assert.notEqual(nameKey("Acme Ltd"), nameKey("Acme"));
});

test("new person: adds the company, the contact, the deal and the link", async () => {
  const r = await send({ ...contact, name: "Ana  Te Ao Smith", email: "Ana@Example.org" }, { now: Date.UTC(2026, 11, 10, 20) });
  const { companies, contacts, dealContacts } = r.lists;
  assert.deepEqual(companies.map((c) => c.fields), [{ Title: "Acme", Name: "Acme" }]);
  assert.deepEqual(contacts.map((c) => c.fields), [{ Title: "Ana  Te Ao Smith", FullName: "Ana  Te Ao Smith", LastName: "Smith", Email: "ana@example.org", CompanyLookupId: 1 }]);
  assert.deepEqual(deals(r)[0].fields, {
    Title: "Website enquiry: Acme", Notes: deals(r)[0].fields.Notes, StageLookupId: 1, SourceLookupId: 7, Outcome: "Open", Amount: 0,
    FollowUpDate: "2026-12-11", CompanyLookupId: 1,
  });
  assert.deepEqual(dealContacts.map((l) => l.fields), [{ Title: "Contact", DealLookupId: 1, ContactLookupId: 1 }]);
  assert.match(r.mail[0].html, /Added to Zen CRM as a new lead/);
  assert.equal(r.table.rows.get(`crm|${nzDate(Date.UTC(2026, 11, 10, 20))}`).entity.Count, 1);
});

test("one-word name and no organisation: contact without LastName or company, deal without company", async () => {
  const r = await send({ ...assessment, name: "Ana" });
  assert.equal(r.lists.companies.length, 0);
  assert.deepEqual(r.lists.contacts[0].fields, { Title: "Ana", FullName: "Ana", Email: "ana@example.org" });
  assert.equal(deals(r)[0].fields.CompanyLookupId, undefined);
  assert.equal(deals(r)[0].fields.Title, "AI Self-Assessment: Ana");
});

test("an existing company is reused when its name matches after lower-casing and removing accents and punctuation", async () => {
  const seed = { companies: [{ id: 4, fields: { Name: "Acme Holdings" } }, { id: 9, fields: { Name: "ACME." } }, { id: 6, fields: { Name: "acme" } }] };
  const r = await send(contact, { seed });
  assert.equal(r.lists.companies.length, 3, "no company added");
  assert.equal(deals(r)[0].fields.CompanyLookupId, 6, "the lowest matching ID");
});

const ana = { id: 3, fields: { FullName: "Ana Smith", Email: "ana@example.org" } };
test("existing contact at no company: reused, and gets the company; nothing else changes", async () => {
  const r = await send(contact, { seed: { contacts: [ana] } });
  assert.equal(r.lists.contacts.length, 1);
  assert.deepEqual(r.crm.writes, ["add companies 1", "update contacts 3 CompanyLookupId", "add deals 1", "add dealContacts 1"]);
  assert.equal(r.lists.contacts[0].fields.CompanyLookupId, 1);
  assert.deepEqual(r.lists.dealContacts[0].fields, { Title: "Contact", DealLookupId: 1, ContactLookupId: 3 });
});

test("existing contact at another company: left as it is; the deal gets the form's company and a note", async () => {
  const r = await send(contact, { seed: { contacts: [{ ...ana, fields: { ...ana.fields, CompanyLookupId: "8" } }], companies: [{ id: 8, fields: { Name: "Other Co" } }] } });
  assert.ok(!r.crm.writes.some((w) => w.startsWith("update contacts")));
  assert.equal(deals(r)[0].fields.CompanyLookupId, 9);
  assert.match(deals(r)[0].fields.Notes, /linked to a different company in Zen CRM\.$/);
});

test("existing contact, no organisation given: the deal gets the contact's company", async () => {
  const r = await send({ ...contact, organisation: "" }, { seed: { contacts: [{ ...ana, fields: { ...ana.fields, CompanyLookupId: "8" } }] } });
  assert.equal(deals(r)[0].fields.CompanyLookupId, 8);
  assert.equal(r.table.rows.size, 1, "nothing added, so the daily count isn't used (only the rate-limit row)");
});

test("returning person: a note at the top of their newest open deal, no second deal", async () => {
  const seed = {
    contacts: [ana],
    companies: [{ id: 2, fields: { Name: "Acme" } }],
    deals: [
      { id: 10, fields: { Title: "Old", Outcome: "Open", Notes: "first" } },
      { id: 82, fields: { Title: "Acme <1>", Outcome: "Open", Notes: "Contact: Ana, ana@example.org" } },
      { id: 90, fields: { Title: "Lost one", Outcome: "Lost", Notes: "" } },
      { id: 95, fields: { Title: "Someone else's", Outcome: "Open", Notes: "" } },
    ],
    dealContacts: [{ id: 1, fields: { DealLookupId: "10", ContactLookupId: "3" } }, { id: 2, fields: { DealLookupId: "82", ContactLookupId: "3" } }, { id: 3, fields: { DealLookupId: "90", ContactLookupId: "3" } }, { id: 4, fields: { DealLookupId: "95", ContactLookupId: "7" } }],
  };
  for (const form of [contact, assessment]) {
    const r = await send(form, { seed });
    assert.equal(r.status, 200);
    assert.equal(deals(r).length, 4);
    // The contact form names an organisation (so the contact with no company gets it); the assessment doesn't.
    assert.deepEqual(r.crm.writes, [...(form.organisation ? ["update contacts 3 CompanyLookupId"] : []), "update deals 82 Notes"]);
    assert.match(deals(r)[1].fields.Notes, /^(Website enquiry|AI Self-Assessment): .+ \(\d+ \w+ \d{4}\)\n[\s\S]+\n\nContact: Ana, ana@example.org$/);
    assert.match(r.mail[0].html, /existing deal in Zen CRM: <strong>Acme &lt;1&gt;</);
  }
});

test("lookup failure: the deal is still saved, and the notification says what to check", async () => {
  for (const what of ["read contacts", "read dealContacts", "add companies", "update deals"]) {
    const seed = { contacts: [ana], deals: [{ id: 5, fields: { Title: "T", Outcome: "Open", Notes: "" } }], dealContacts: [{ id: 1, fields: { DealLookupId: "5", ContactLookupId: "3" } }] };
    const r = await send(contact, { seed, fail: [what] });
    assert.equal(r.status, 200, what);
    assert.equal(deals(r).filter((d) => d.fields.Title === "Website enquiry: Acme").length, 1, what);
    assert.match(r.mail[0].html, /Added to Zen CRM as a new lead.*matching stopped at/s, what);
    assert.ok(!r.logs.join().includes("ana"), what);
  }
});

test("link failure: the deal stays, and the notification asks for the link", async () => {
  const r = await send(contact, { fail: ["add dealContacts"] });
  assert.equal(deals(r).length, 1);
  assert.match(r.mail[0].html, /not linked to its contact/);
});

test("Graph failure on the deal itself: the notification carries the lead", async () => {
  const r = await send(contact, { fail: ["add deals"] });
  assert.equal(r.status, 200);
  assert.match(r.mail[0].html, /not added to Zen CRM/);
});

test("daily cap reached: the deal only, and the notification says so", async () => {
  const table = fakeTable();
  const now = Date.UTC(2026, 11, 10);
  table.rows.set(`crm|${nzDate(now)}`, { entity: { PartitionKey: "crm", RowKey: nzDate(now), Count: 2 }, etag: "x" });
  const r = await send(contact, { table, now, envPlus: { CRM_DAILY_CAP: "2" } });
  assert.equal(r.status, 200);
  assert.equal(r.lists.contacts.length + r.lists.companies.length + r.lists.dealContacts.length, 0);
  assert.equal(deals(r).length, 1);
  assert.match(r.mail[0].html, /limit on new Zen CRM contacts and companies.*deal only/);
  assert.equal(table.rows.get(`crm|${nzDate(now)}`).entity.Count, 2);
});

test("two writes at once: the ETag makes the second count again from the new number", async () => {
  let raced = false;
  const table = fakeTable({
    before: async (t, e) => {
      if (raced || e.PartitionKey !== "crm") return;
      raced = true; // another copy of the function counts first
      t.rows.set(`crm|${e.RowKey}`, { entity: { PartitionKey: "crm", RowKey: e.RowKey, Count: 5 }, etag: "other" });
    },
  });
  const r = await send(contact, { table, now: Date.UTC(2026, 11, 10) });
  assert.equal(r.status, 200);
  assert.equal(table.rows.get(`crm|${nzDate(Date.UTC(2026, 11, 10))}`).entity.Count, 6);
});

test("table storage down or not set up: the form still gets through, as a deal only", async () => {
  for (const table of [fakeTable({ down: true }), null]) {
    const r = await send(contact, { table });
    assert.equal(r.status, 200);
    assert.equal(deals(r).length, 1);
    assert.equal(r.lists.contacts.length, 0);
    assert.match(r.mail[0].html, /limits couldn.*deal only/);
    assert.match(r.logs.join(), /^Limits: /);
  }
});
