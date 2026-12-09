// Azure function entry point: receives the website's contact and self-assessment forms.
import { app } from "@azure/functions";
import { handle } from "./handler.js";
import * as graph from "./graph.js";
import { table } from "./table.js";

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
