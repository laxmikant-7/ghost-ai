import { createGoogle } from "@ai-sdk/google";
import { generateText } from "ai";
import { logger, metadata, schemaTask } from "@trigger.dev/sdk";
import { put } from "@vercel/blob";

import {
  specGenerationTaskSchema,
  type SpecGenerationTaskPayload,
} from "@/lib/ai/spec-generation";

const googleProvider = createGoogle({
  apiKey:
    process.env.GEMINI_API_KEY ??
    process.env.GOOGLE_AI_API_KEY ??
    process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

function buildSpecPrompt(payload: SpecGenerationTaskPayload) {
  return `Generate a complete technical specification in Markdown for the architecture represented by the provided canvas graph and conversation context.

Project context:
- Project ID: ${payload.projectId}
- Room ID: ${payload.roomId}

Conversation context:
${JSON.stringify(payload.chatHistory, null, 2)}

Canvas nodes:
${JSON.stringify(payload.nodes, null, 2)}

Canvas edges:
${JSON.stringify(payload.edges, null, 2)}

The Markdown must be self-contained and practical. Include an overview, goals and assumptions, component responsibilities, data flows, data storage, APIs or events represented by the graph, deployment and operational considerations, security considerations, and open questions where the available context is incomplete. Ground every section in the supplied graph or conversation; clearly label reasonable assumptions. Return only the Markdown document with no preamble and no surrounding code fence.`;
}

async function persistSpec(projectId: string, specId: string, spec: string) {
  const { prisma } = await import("@/lib/prisma");
  const blob = await put(`specs/${projectId}/${specId}.md`, spec, {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "text/markdown; charset=utf-8",
  });

  await prisma.projectSpec.upsert({
    create: {
      filePath: blob.url,
      id: specId,
      projectId,
    },
    update: {
      filePath: blob.url,
    },
    where: { id: specId },
  });
}

export const generateSpec = schemaTask({
  id: "generate-spec",
  retry: {
    factor: 2,
    maxAttempts: 3,
    maxTimeoutInMs: 10000,
    minTimeoutInMs: 1000,
    randomize: true,
  },
  schema: specGenerationTaskSchema,
  run: async (payload, { ctx }) => {
    const runId = ctx.run.id;

    metadata
      .set("status", "generating")
      .set("stage", "preparing-context")
      .set("nodeCount", payload.nodes.length)
      .set("edgeCount", payload.edges.length);
    logger.info("Spec generation started", {
      edgeCount: payload.edges.length,
      nodeCount: payload.nodes.length,
      projectId: payload.projectId,
      runId,
    });

    try {
      metadata.set("stage", "generating-markdown");

      const result = await generateText({
        model: googleProvider("gemini-3.5-flash-lite"),
        prompt: buildSpecPrompt(payload),
        system:
          "You are Ghost AI, a senior systems architect. Produce accurate, useful technical specifications from architecture diagrams and collaborative notes. Never invent details without labeling them as assumptions. Output Markdown only.",
      });
      const spec = result.text.trim();

      if (!spec) {
        throw new Error("Gemini returned an empty technical specification.");
      }

      metadata.set("stage", "persisting");
      await persistSpec(payload.projectId, runId, spec);

      metadata
        .set("status", "completed")
        .set("stage", "complete")
        .set("specLength", spec.length);
      logger.info("Spec generation completed and persisted", { runId, specLength: spec.length });

      return spec;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown spec generation error";

      metadata.set("status", "failed").set("stage", "error").set("error", message);
      logger.error("Spec generation failed", { error: message, runId });
      throw error;
    }
  },
});
