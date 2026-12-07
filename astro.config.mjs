// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { redirects } from "./src/data/redirects.mjs";

export default defineConfig({
  site: "https://zenconsulting.co.nz",
  // Images, the domain name file and anything else served as it is.
  publicDir: "./static",
  trailingSlash: "always",
  redirects,
  // Leave punctuation exactly as written: the case study wording is client-approved.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  build: { format: "directory" },
});
