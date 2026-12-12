import { z } from "zod";

export const AI_COLLABORATOR_ID = "ghost-ai" as const;
export const AI_STATUS_FEED_ID = "ai-status-feed" as const;
export const AI_CHAT_FEED_ID = "ai-chat" as const;

export const aiStatusFeedMessageSchema = z
  .object({
    text: z.string().trim().min(1).max(500).optional(),
  })
  .strict();

export type AiStatusFeedMessage = z.infer<typeof aiStatusFeedMessageSchema>;

export const aiChatMessageSchema = z
  .object({
    content: z.string().trim().min(1).max(2000),
    role: z.enum(["assistant", "user"]),
    runId: z.string().trim().min(1).max(120).optional(),
    sender: z.string().trim().min(1).max(120),
    timestamp: z.string().datetime(),
  })
  .strict();

export type AiChatMessage = z.infer<typeof aiChatMessageSchema>;

export function parseAiStatusFeedMessage(
  value: unknown,
): AiStatusFeedMessage | null {
  const result = aiStatusFeedMessageSchema.safeParse(value);

  return result.success ? result.data : null;
}

export function parseAiChatMessage(value: unknown): AiChatMessage | null {
  const result = aiChatMessageSchema.safeParse(value);

  return result.success ? result.data : null;
}
