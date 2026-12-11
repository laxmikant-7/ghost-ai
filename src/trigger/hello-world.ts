import { task } from "@trigger.dev/sdk";

/**
 * Smoke task used to verify the local Trigger.dev worker and project setup.
 * Product workflows should be added beside this task as they are implemented.
 */
export const helloWorld = task({
  id: "hello-world",
  run: async (payload: { name: string }) => {
    return { message: `Hello, ${payload.name}!` };
  },
});
