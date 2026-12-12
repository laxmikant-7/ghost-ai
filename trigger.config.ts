import { config as loadDotenv } from "dotenv";
import { syncEnvVars } from "@trigger.dev/build/extensions/core";
import { defineConfig } from "@trigger.dev/sdk";

loadDotenv({ path: ".env.local" });

const taskRuntimeEnvNames = [
  "BLOB_READ_WRITE_TOKEN",
  "DATABASE_URL",
  "GOOGLE_AI_API_KEY",
  "LIVEBLOCKS_SECRET_KEY",
] as const;

function getTaskRuntimeEnvVars() {
  return taskRuntimeEnvNames.flatMap((name) => {
    const value = process.env[name]?.trim();

    return value ? [{ isSecret: true, name, value }] : [];
  });
}

export default defineConfig({
  build: {
    extensions: [syncEnvVars(() => getTaskRuntimeEnvVars())],
  },
  dirs: ["./trigger"],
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
