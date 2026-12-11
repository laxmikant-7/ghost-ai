import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  dirs: ["./src/trigger"],
  maxDuration: 3600,
  project: "proj_ecmkvzvydrarvxewwujj",
  runtime: "node",
  retries: {
    default: {
      factor: 2,
      maxAttempts: 3,
      maxTimeoutInMs: 10000,
      minTimeoutInMs: 1000,
      randomize: true,
    },
    enabledInDev: false,
  },
});
