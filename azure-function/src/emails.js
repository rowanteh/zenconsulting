// Email wording. Anything a visitor typed is escaped before it goes into an email.
export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const bookings = "https://bookings.cloud.microsoft/book/ZenConsultingBookings@zenconsulting.co.nz/"; // same as bookingsUrl in src/data/site.ts
const page = (html) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#393A3A;max-width:600px">${html}</div>`;
const rows = (list) => `<table style="border-collapse:collapse;font-size:15px">${list.map(([k, v]) => `<tr><td style="padding:6px 18px 6px 0;color:#5B6070;vertical-align:top">${escape(k)}</td><td style="padding:6px 0;color:#172231"><strong>${escape(v)}</strong></td></tr>`).join("")}</table>`;
const signOff = `<p>Kind regards,<br>Zen Consulting<br><a href="https://zenconsulting.co.nz" style="color:#2E3092">zenconsulting.co.nz</a></p>`;

// Only the first name is used, and only if it looks like one, so nobody can use the form to send messages to strangers.
export const greeting = (name) => {
  const first = name.split(/\s+/)[0];
  return /^[\p{L}'’-]{1,30}$/u.test(first) ? `Hi ${escape(first)},` : "Hello,";
};

export const contactReply = (d) => ({
  subject: "Thanks for getting in touch with Zen Consulting",
  html: page(`<p>${greeting(d.name)}</p><p>Thank you for your message. We'll reply within one working day.</p><p>If you didn't send us a message, please ignore this email.</p>${signOff}`),
});

export const assessmentSummary = (d, result) => ({
  subject: `Your AI Self-Assessment summary: ${result.band}`,
  html: page(
    `<p>${greeting(d.name)}</p><p>Thank you for completing the AI Self-Assessment. Your readiness band is <strong>${result.band}</strong>.</p>` +
      `<p><strong>Your results by area</strong></p>${rows(result.areas.map((a) => [a.name, `${a.level} (${a.percent}%)`]))}` +
      `<p><strong>Where to focus first: ${escape(result.focus.name)}</strong></p><ol>${result.focus.steps.map((s) => `<li>${escape(s)}</li>`).join("")}</ol>` +
      `<p>We help with this through <a href="${result.focus.href}" style="color:#2E3092">${escape(result.focus.service)}</a>. If you'd like to talk it through, <a href="${bookings}" style="color:#2E3092">book a 30-minute call</a> or reply to this email.</p>` +
      `<p>If you didn't ask for this summary, please ignore this email.</p>${signOff}`
  ),
});

// Sent to Zen Consulting for every form, so a lead is never lost even if the CRM is unavailable.
export const notification = (d, result, crmError) => ({
  subject: `Website ${d.type === "contact" ? "enquiry" : "self-assessment"}: ${d.organisation || d.name}`,
  html: page(
    (crmError ? `<p style="background:#FBE9E9;padding:12px">This was <strong>not added to Zen CRM</strong> (${escape(crmError)}). Please add it yourself.</p>` : "<p>Added to Zen CRM as a new lead.</p>") +
      rows([
        ["Name", d.name], ["Email", d.email], ["Organisation", d.organisation || "Not given"],
        ...(result
          ? [["Answering as", d.role === "board" ? "Board director" : "Executive or manager"], ["Readiness band", result.band], ...result.areas.map((a) => [a.name, `${a.level} (${a.percent}%)`])]
          : [["Help with", d.topic]]),
      ]) +
      (d.message ? `<p style="white-space:pre-wrap">${escape(d.message)}</p>` : "")
  ),
});
