// The `formlimits` table in Azure Table storage (LIMITS_TABLE_URL, e.g. https://<account>.table.core.windows.net),
// through its REST API with the function's managed identity. A conflict (someone else changed the row first) is an
// error with `conflict: true`.
import { token } from "./graph.js";

const TABLE = "formlimits";

export function table(env) {
  if (!env.LIMITS_TABLE_URL) return null;
  const base = env.LIMITS_TABLE_URL.replace(/\/$/, "");
  const key = (pk, rk) => `${base}/${TABLE}(PartitionKey='${pk}',RowKey='${rk}')`;
  async function request(method, url, { body, etag } = {}) {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${await token(env, "https://storage.azure.com/")}`,
        "x-ms-version": "2020-12-06",
        "x-ms-date": new Date().toUTCString(),
        Accept: "application/json;odata=nometadata",
        "Content-Type": "application/json",
        ...(etag && { "If-Match": etag }),
        ...(method === "POST" && { Prefer: "return-no-content" }),
      },
      ...(body && { body: JSON.stringify(body) }),
    });
    if (response.ok || response.status === 404) return response;
    const error = new Error(`Table ${method} failed (${response.status})`);
    error.conflict = response.status === 409 || response.status === 412;
    throw error;
  }
  return {
    async get(pk, rk) {
      const response = await request("GET", key(pk, rk));
      if (response.status === 404) return null;
      return { entity: await response.json(), etag: response.headers.get("ETag") };
    },
    insert: (entity) => request("POST", `${base}/${TABLE}`, { body: entity }),
    replace: (entity, etag) => request("PUT", key(entity.PartitionKey, entity.RowKey), { body: entity, etag }),
  };
}
