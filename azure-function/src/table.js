// The `formlimits` table in Azure Table storage (LIMITS_TABLE_URL, e.g. https://<account>.table.core.windows.net),
// through its REST API with the function's managed identity. A failed request is an error with its HTTP `status`; a
// conflict (someone else changed the row first) also has `conflict: true`.
import { token } from "./graph.js";

const TABLE = "formlimits";
// A value inside a quoted OData string (filters and keys): single quotes doubled.
export const lit = (value) => `'${String(value).replaceAll("'", "''")}'`;

export function table(env) {
  if (!env.LIMITS_TABLE_URL) return null;
  const base = env.LIMITS_TABLE_URL.replace(/\/$/, "");
  const key = (pk, rk) => `${base}/${TABLE}(PartitionKey=${encodeURIComponent(lit(pk))},RowKey=${encodeURIComponent(lit(rk))})`;
  async function request(method, url, { body, etag, accept = "application/json;odata=nometadata" } = {}) {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${await token(env, "https://storage.azure.com/")}`,
        "x-ms-version": "2020-12-06",
        "x-ms-date": new Date().toUTCString(),
        Accept: accept,
        "Content-Type": "application/json",
        ...(etag && { "If-Match": etag }),
        ...(method === "POST" && { Prefer: "return-no-content" }),
      },
      ...(body && { body: JSON.stringify(body) }),
    });
    if (response.ok || response.status === 404) return response;
    const error = new Error(`Table ${method} failed (${response.status})`);
    error.status = response.status;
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
    // Every row matching an OData filter, with its ETag, following the continuation headers page by page.
    async query(filter) {
      const rows = [];
      let next = "";
      do {
        const url = `${base}/${TABLE}()?$filter=${encodeURIComponent(filter)}${next}`;
        const response = await request("GET", url, { accept: "application/json;odata=minimalmetadata" });
        if (response.status === 404) throw Object.assign(new Error("Table GET failed (404)"), { status: 404 });
        for (const { "odata.etag": etag, ...entity } of (await response.json()).value ?? []) {
          for (const k of Object.keys(entity)) if (k.startsWith("odata.") || k.endsWith("@odata.type")) delete entity[k];
          rows.push({ entity, etag });
        }
        const pk = response.headers.get("x-ms-continuation-NextPartitionKey");
        const rk = response.headers.get("x-ms-continuation-NextRowKey");
        next = pk ? `&NextPartitionKey=${encodeURIComponent(pk)}${rk ? `&NextRowKey=${encodeURIComponent(rk)}` : ""}` : "";
      } while (next);
      return rows;
    },
    // Delete a row only if it hasn't changed since it was read (its ETag). "deleted", "changed" (someone changed it
    // meanwhile, so it stays) or "gone" (already deleted).
    async remove(pk, rk, etag) {
      if (!etag) throw new Error("Table DELETE needs an ETag");
      try {
        return (await request("DELETE", key(pk, rk), { etag })).status === 404 ? "gone" : "deleted";
      } catch (e) {
        if (e.status === 412) return "changed";
        throw e;
      }
    },
  };
}
