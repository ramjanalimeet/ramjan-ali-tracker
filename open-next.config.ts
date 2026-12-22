import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Prerendered pages come straight from the build's static files instead of being rendered
// on every visit, which used to run out of CPU time (error 1102). Nothing here uses
// revalidation; articles from the dashboard render on demand and are cached in worker.ts.
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

// `npm run build` runs the OpenNext build, so OpenNext must call plain
// `next build` through a different script, or it would call itself forever.
config.buildCommand = "npm run build:next";

export default config;
