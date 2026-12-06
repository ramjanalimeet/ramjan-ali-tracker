import launch from "../content/blog-queue/launch.json";

import retired from "../content/blog-queue/retired.json";

export const EDITORIAL_QUEUE = launch;

/**
 * Slugs from earlier queue batches that were taken off the schedule (the first 156-post
 * series, mostly 60-word stubs). The worker deletes them from the dashboard unless they were
 * edited there after import. See retireEditorialEntries in worker/store.ts.
 */
export const RETIRED_QUEUE_SLUGS: readonly string[] = retired;
