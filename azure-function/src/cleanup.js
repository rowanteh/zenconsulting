// The hourly clean-up of the `formlimits` table (lead-intake plan, "Storing the limits"). It deletes:
// - `ip` rows whose times (`Times`) are all over an hour old, or unreadable: so no coded address is kept for more
//   than about two hours;
// - `crm` rows (RowKey = NZ date) more than 30 days before today's NZ date.
// It decides from the rows' own values, never the table's Timestamp. Each delete carries the row's ETag, so a row a
// form changed after it was read is left (skipped). One failure doesn't stop the rest. Logs hold counts only.
import { HOUR, nzDate } from "./limits.js";
import { lit } from "./table.js";

export const KEEP_DAYS = 30;

// True when none of the row's times is within the last hour (as `tooMany` counts them).
export function ipExpired(entity, now) {
  let times;
  try {
    times = JSON.parse(entity?.Times ?? "[]");
  } catch {
    return true;
  }
  return !Array.isArray(times) || !times.some((t) => typeof t === "number" && now - t < HOUR);
}

// The NZ date KEEP_DAYS before today's NZ date: `crm` rows with an earlier RowKey are deleted.
export function crmCutoff(now) {
  const [y, m, d] = nzDate(now).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - KEEP_DAYS)).toISOString().slice(0, 10);
}

// Deletes what's due and returns the counts, plus the HTTP status of each failure (no row details).
export async function cleanUp(table, now) {
  const counts = { ip: 0, crm: 0, skipped: 0, failed: 0 };
  const failures = [];
  const fail = (what, e) => {
    counts.failed++;
    failures.push(`${what} failed (${e?.status ?? "no response"})`);
  };
  const due = [
    ["ip", `PartitionKey eq ${lit("ip")}`, (row) => ipExpired(row.entity, now)],
    ["crm", `PartitionKey eq ${lit("crm")} and RowKey lt ${lit(crmCutoff(now))}`, () => true],
  ];
  for (const [pk, filter, expired] of due) {
    let rows;
    try {
      rows = await table.query(filter);
    } catch (e) {
      fail(`${pk} query`, e);
      continue;
    }
    for (const row of rows.filter(expired)) {
      try {
        const result = await table.remove(pk, row.entity.RowKey, row.etag);
        if (result === "deleted") counts[pk]++;
        else counts.skipped++; // changed since it was read, or already gone
      } catch (e) {
        fail(`${pk} delete`, e);
      }
    }
  }
  return { counts, failures };
}

// The timer's run: one line of counts, and the status code of each failure. Never throws.
export async function runCleanUp(table, now, { log, error }) {
  if (!table) return error("Clean-up: LIMITS_TABLE_URL is not set");
  try {
    const { counts: c, failures } = await cleanUp(table, now);
    for (const f of failures) error(`Clean-up: ${f}`);
    log(`Clean-up: deleted ${c.ip} ip, ${c.crm} crm; skipped ${c.skipped}; failed ${c.failed}`);
  } catch (e) {
    error(`Clean-up: failed (${e?.status ?? "no response"})`);
  }
}
