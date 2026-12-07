// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://zenconsulting.co.nz",
  // Reuse the existing Hugo static folder (images, favicon, CNAME) as Astro's public folder.
  publicDir: "./static",
  trailingSlash: "always",
  build: { format: "directory" },
});
