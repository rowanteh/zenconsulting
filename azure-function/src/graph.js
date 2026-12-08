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

async function call(env, method, path, body) {
  const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method,
    headers: { Authorization: `Bearer ${await token(env)}`, "Content-Type": "application/json" },
    ...(body && { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const code = await response.json().then((e) => e?.error?.code, () => "");
    throw new Error(`Graph ${path.split("/")[1]} failed (${response.status} ${code})`);
  }
  return response;
}

const post = (env, path, body) => call(env, "POST", path, body);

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

// Every item in the list, as { id, fields }.
export async function listItems(env) {
  const items = [];
  let path = `/sites/${env.CRM_SITE_ID}/lists/${env.CRM_LIST_ID}/items?$expand=fields&$top=200`;
  while (path) {
    const page = await (await call(env, "GET", path)).json();
    items.push(...page.value);
    path = page["@odata.nextLink"]?.replace("https://graph.microsoft.com/v1.0", "");
  }
  return items;
}

export const updateListItem = (env, id, fields) => call(env, "PATCH", `/sites/${env.CRM_SITE_ID}/lists/${env.CRM_LIST_ID}/items/${id}/fields`, fields);
