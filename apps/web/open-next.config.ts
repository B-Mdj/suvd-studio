import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: every page is static. Add the R2 cache if ISR is introduced.
export default defineCloudflareConfig();
