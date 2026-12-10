// Microsoft Graph and Azure Table storage, signed in as the function's own managed identity, so there are no passwords
// or keys to store.
const tokens = new Map();

export async function token(env, resource) {
  const cached = tokens.get(resource);
  if (cached && Date.now() < cached.expires) return cached.token;
  const url = `${env.IDENTITY_ENDPOINT}?resource=${encodeURIComponent(resource)}&api-version=2019-08-01`;
  const response = await fetch(url, { headers: { "X-IDENTITY-HEADER": env.IDENTITY_HEADER } });
  if (!response.ok) throw new Error(`Sign-in failed (${response.status})`);
  const data = await response.json();
  tokens.set(resource, { token: data.access_token, expires: Number(data.expires_on) * 1000 - 300000 });
  return data.access_token;
}

async function call(env, method, path, body) {
  const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${await token(env, "https://graph.microsoft.com")}`,
      "Content-Type": "application/json",
      // Every filter is on an indexed column; without this header Graph refuses filters on list columns.
      Prefer: "HonorNonIndexedQueriesWarningMayFailRandomly",
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const code = await response.json().then((e) => e?.error?.code, () => "");
    throw new Error(`Graph ${path.split("/")[1]} failed (${response.status} ${code})`);
  }
  return response;
}

export const sendMail = (env, { to, subject, html, replyTo }) =>
  call(env, "POST", `/users/${encodeURIComponent(env.MAILBOX)}/sendMail`, {
    message: {
      subject,
      body: { contentType: "HTML", content: html },
      toRecipients: [{ emailAddress: { address: to } }],
      ...(replyTo && { replyTo: [{ emailAddress: { address: replyTo } }] }),
    },
    saveToSentItems: true,
  });

// Zen CRM lists, by the names in CRM_LISTS: {"deals":"<list id>","companies":…,"contacts":…,"dealContacts":…,"stages":…,"sources":…}.
function list(env, name) {
  const id = JSON.parse(env.CRM_LISTS)[name];
  if (!id) throw new Error(`CRM_LISTS has no ${name}`);
  return `/sites/${env.CRM_SITE_ID}/lists/${id}`;
}
const fieldsOf = (select) => `$expand=fields($select=${select.join(",")})`;
const item = (i) => ({ id: Number(i.id), fields: i.fields });

// Items matching an OData filter on an indexed column (or every item, for the small Stages and Sources lists).
export async function items(env, name, { filter, select }) {
  const found = [];
  let path = `${list(env, name)}/items?${fieldsOf(select)}&$top=200${filter ? `&$filter=${encodeURIComponent(filter)}` : ""}`;
  while (path) {
    const page = await (await call(env, "GET", path)).json();
    found.push(...page.value.map(item));
    path = page["@odata.nextLink"]?.replace("https://graph.microsoft.com/v1.0", "");
  }
  return found;
}
export const getItem = async (env, name, id, select) => item(await (await call(env, "GET", `${list(env, name)}/items/${id}?${fieldsOf(select)}`)).json());
export const addItem = async (env, name, fields) => item(await (await call(env, "POST", `${list(env, name)}/items`, { fields })).json());
export const updateItem = (env, name, id, fields) => call(env, "PATCH", `${list(env, name)}/items/${id}/fields`, fields);
