// Microsoft Graph, signed in as the function's own managed identity, so there are no passwords or keys to store.
let cached = { token: "", expires: 0 };

async function token(env) {
  if (Date.now() < cached.expires) return cached.token;
  const url = `${env.IDENTITY_ENDPOINT}?resource=${encodeURIComponent("https://graph.microsoft.com")}&api-version=2019-08-01`;
  const response = await fetch(url, { headers: { "X-IDENTITY-HEADER": env.IDENTITY_HEADER } });
  if (!response.ok) throw new Error(`Sign-in failed (${response.status})`);
  const data = await response.json();
  cached = { token: data.access_token, expires: Number(data.expires_on) * 1000 - 300000 };
  return cached.token;
}

async function post(env, path, body) {
  const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token(env)}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const code = await response.json().then((e) => e?.error?.code, () => "");
    throw new Error(`Graph ${path.split("/")[1]} failed (${response.status} ${code})`);
  }
}

export const sendMail = (env, { to, subject, html, replyTo }) =>
  post(env, `/users/${encodeURIComponent(env.MAILBOX)}/sendMail`, {
    message: {
      subject,
      body: { contentType: "HTML", content: html },
      toRecipients: [{ emailAddress: { address: to } }],
      ...(replyTo && { replyTo: [{ emailAddress: { address: replyTo } }] }),
    },
    saveToSentItems: true,
  });

export const addListItem = (env, fields) => post(env, `/sites/${env.CRM_SITE_ID}/lists/${env.CRM_LIST_ID}/items`, { fields });
