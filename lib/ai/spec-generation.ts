import { z } from "zod";

import { aiChatMessageSchema } from "@/types/tasks";

const canvasPositionSchema = z
  .object({
    x: z.number().finite(),
    y: z.number().finite(),
  })
  .strict();

const canvasNodeSchema = z
  .object({
    data: z
      .object({
        color: z.enum(["neutral", "blue", "purple", "orange", "red", "pink", "green", "teal"]),
        label: z.string().max(500),
        shape: z.enum(["rectangle", "diamond", "circle", "pill", "cylinder", "hexagon"]),
      })
      .passthrough(),
    id: z.string().min(1).max(120),
    position: canvasPositionSchema,
    style: z
      .object({
        height: z.number().finite().positive().optional(),
        width: z.number().finite().positive().optional(),
      })
      .passthrough()
      .optional(),
    type: z.literal("canvasNode"),
  })
  .passthrough();

const canvasEdgeSchema = z
  .object({
    id: z.string().min(1).max(120),
    label: z.string().max(500).nullable().optional(),
    source: z.string().min(1).max(120),
    sourceHandle: z.string().max(80).nullable().optional(),
    target: z.string().min(1).max(120),
    targetHandle: z.string().max(80).nullable().optional(),
    type: z.string().max(80).optional(),
  })
  .passthrough();

export const specGenerationRequestSchema = z
  .object({
    chatHistory: z.array(aiChatMessageSchema).max(200),
    edges: z.array(canvasEdgeSchema).max(1000),
    nodes: z.array(canvasNodeSchema).max(500),
    roomId: z.string().trim().min(1).max(120),
  })
  .strict();

export const specGenerationTaskSchema = specGenerationRequestSchema.extend({
  projectId: z.string().trim().min(1).max(120),
});

export type SpecGenerationRequest = z.infer<typeof specGenerationRequestSchema>;
export type SpecGenerationTaskPayload = z.infer<typeof specGenerationTaskSchema>;
