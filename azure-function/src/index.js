// Azure function entry points: the website's contact and self-assessment forms, and the hourly clean-up of the
// formlimits table.
import { app } from "@azure/functions";
import { handle } from "./handler.js";
import * as graph from "./graph.js";
import { table } from "./table.js";
import { runCleanUp } from "./cleanup.js";

const limits = table(process.env);

app.http("forms", {
  route: "forms",
  methods: ["POST", "OPTIONS"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    const result = await handle(
      {
        method: request.method,
        origin: request.headers.get("origin") ?? "",
        // Azure adds the caller's address at the end of this list.
        ip: (request.headers.get("x-forwarded-for") ?? "").split(",").pop().trim().replace(/:\d+$/, ""),
        text: request.method === "POST" ? await request.text() : "",
      },
      { env: process.env, graph, table: limits, log: (m) => context.error(m) }
    );
    return { status: result.status, headers: result.headers, jsonBody: result.body };
  },
});

// Every hour at minute 7 (NCRONTAB, UTC): delete expired formlimits rows (src/cleanup.js).
app.timer("cleanup", {
  schedule: "0 7 * * * *",
  runOnStartup: false,
  handler: (_timer, context) => runCleanUp(limits, Date.now(), { log: (m) => context.log(m), error: (m) => context.error(m) }),
});
