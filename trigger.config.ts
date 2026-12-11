import { defineConfig } from "@trigger.dev/sdk";

const projectRef = process.env.TRIGGER_PROJECT_REF;

if (!projectRef) {
  throw new Error(
    "TRIGGER_PROJECT_REF is required to run Trigger.dev. Add the project ref from your Trigger.dev dashboard.",
  );
}

export default defineConfig({
  dirs: ["./trigger"],
  maxDuration: 3600,
  project: projectRef,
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
