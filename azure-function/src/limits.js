// Limits shared by every running copy of the function, kept in the `formlimits` table (lead-intake plan, "Storing the
// limits"): 5 forms an hour per address, and a daily cap on forms that add contacts or companies to Zen CRM.
// No IP address is stored: only an HMAC of it, made with the secret RATE_KEY.
import { createHmac } from "node:crypto";

export const LIMIT = 5; // forms per address, per hour
export const HOUR = 3600000;
const TRIES = 3;

export const nzDate = (now) => new Date(now).toLocaleDateString("en-CA", { timeZone: "Pacific/Auckland" });
export const dailyCap = (env) => (Number.isInteger(Number(env.CRM_DAILY_CAP)) && env.CRM_DAILY_CAP !== "" ? Number(env.CRM_DAILY_CAP) : 20);

// Read a row, change it, and write it back only if nobody else changed it meanwhile (ETag); try again if they did.
async function change(table, pk, rk, update) {
  for (let i = 1; ; i++) {
    const row = await table.get(pk, rk);
    const next = update(row?.entity);
    if (!next) return row?.entity;
    try {
      await (row ? table.replace({ ...next, PartitionKey: pk, RowKey: rk }, row.etag) : table.insert({ ...next, PartitionKey: pk, RowKey: rk }));
      return next;
    } catch (e) {
      if (!e.conflict || i >= TRIES) throw e;
    }
  }
}

// True when this address has already sent LIMIT forms in the last hour (and this one isn't counted).
export async function tooMany(table, env, ip, now) {
  if (!env.RATE_KEY) throw new Error("RATE_KEY is not set");
  const rk = createHmac("sha256", env.RATE_KEY).update(ip).digest("hex");
  let over = false;
  await change(table, "ip", rk, (entity) => {
    const times = JSON.parse(entity?.Times ?? "[]").filter((t) => now - t < HOUR);
    over = times.length >= LIMIT;
    return over ? null : { Times: JSON.stringify([...times, now]) };
  });
  return over;
}

// Forms today (NZ date) that added a contact or company.
export const capReached = async (table, env, now) => Number((await table.get("crm", nzDate(now)))?.entity.Count ?? 0) >= dailyCap(env);
export const countWrite = (table, now) => change(table, "crm", nzDate(now), (entity) => ({ Count: Number(entity?.Count ?? 0) + 1 }));
