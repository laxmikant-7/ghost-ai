"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";

import { useCreateFeed, useCreateFeedMessage, useFeedMessages, useOthersMapped } from "@liveblocks/react";
import { useUser } from "@clerk/nextjs";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { Bot, LoaderCircle, LockKeyhole, SendHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SpecsTab } from "@/components/editor/specs-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AI_COLLABORATOR_ID,
  AI_CHAT_FEED_ID,
  AI_STATUS_FEED_ID,
  parseAiChatMessage,
  parseAiStatusFeedMessage,
} from "@/types/tasks";
import type { designAgent } from "@/trigger/design-agent";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

interface AiSidebarProps {
  canEdit: boolean;
  edges: CanvasEdge[];
  isOpen: boolean;
  nodes: CanvasNode[];
  onClose: () => void;
  roomId: string;
}

const starterPrompts = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

const terminalRunStatuses = new Set([
  "COMPLETED",
  "FAILED",
  "CANCELED",
  "CRASHED",
  "INTERRUPTED",
  "SYSTEM_FAILURE",
  "TIMED_OUT",
  "EXPIRED",
  "PENDING_VERSION",
]);

function resizeTextarea(textarea: HTMLTextAreaElement) {
  textarea.style.height = "auto";
  const height = Math.min(Math.max(textarea.scrollHeight, 72), 160);
  textarea.style.height = `${height}px`;
  textarea.style.overflowY = textarea.scrollHeight > 160 ? "auto" : "hidden";
}

function formatMessageTime(timestamp: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

interface ArchitectTabProps {
  canEdit: boolean;
  roomId: string;
}

function ArchitectTab({ canEdit, roomId }: ArchitectTabProps) {
  const [prompt, setPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [publicToken, setPublicToken] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const finalizedRunIdRef = useRef<string | null>(null);
  const { user } = useUser();
  const createFeed = useCreateFeed();
  const createFeedMessage = useCreateFeedMessage();
  const { messages: feedMessages } = useFeedMessages(AI_STATUS_FEED_ID, {
    limit: 20,
  });
  const { messages: chatFeedMessages } = useFeedMessages(AI_CHAT_FEED_ID, {
    limit: 100,
  });
  const aiPresence = useOthersMapped(
    (participant) =>
      participant.id === AI_COLLABORATOR_ID && participant.presence.thinking,
  );
  const isAiThinking = aiPresence.some(([, thinking]) => thinking);
  const { run, error: runError } = useRealtimeRun<typeof designAgent>(
    runId ?? undefined,
    {
      accessToken: publicToken ?? undefined,
      enabled: Boolean(runId && publicToken),
      skipColumns: ["payload", "output"],
    },
  );
  const isRunActive = Boolean(
    runId &&
      publicToken &&
      !runError &&
      (!run || !terminalRunStatuses.has(run.status)),
  );
  const isGenerating = isSubmitting || isAiThinking || isRunActive;
  const latestStatus = useMemo(() => {
    const latestMessage = [...(feedMessages ?? [])].sort(
      (left, right) => right.createdAt - left.createdAt,
    )[0];

    return parseAiStatusFeedMessage(latestMessage?.data)?.text ?? null;
  }, [feedMessages]);
  const chatMessages = useMemo(
    () =>
      [...(chatFeedMessages ?? [])]
        .sort((left, right) => left.createdAt - right.createdAt)
        .map((message) => ({
          createdAt: message.createdAt,
          messageId: message.id,
          message: parseAiChatMessage(message.data),
        }))
        .filter(
          (entry): entry is {
            createdAt: number;
            message: NonNullable<ReturnType<typeof parseAiChatMessage>>;
            messageId: string;
          } =>
            entry.message !== null,
        ),
    [chatFeedMessages],
  );
  const chatMessagesRef = useRef(chatMessages);

  useEffect(() => {
    chatMessagesRef.current = chatMessages;
  }, [chatMessages]);

  useEffect(() => {
    void Promise.all(
      [AI_STATUS_FEED_ID, AI_CHAT_FEED_ID].map((feedId) =>
        createFeed(feedId, { metadata: { name: feedId } }).catch(() => undefined),
      ),
    );
  }, [createFeed]);

  useEffect(() => {
    if (!runId || (!runError && (!run || isRunActive))) {
      return;
    }

    if (finalizedRunIdRef.current === runId) {
      return;
    }

    finalizedRunIdRef.current = runId;
    const completedRunId = runId;
    const content =
      !runError && run?.status === "COMPLETED"
        ? "Ghost AI completed the design update."
        : run?.status === "PENDING_VERSION"
          ? "Ghost AI is not deployed to the active Trigger.dev environment yet. Deploy the design-agent task, then retry."
          : "Ghost AI could not complete the design update.";

    if (runError) {
      queueMicrotask(() => {
        setSendError(runError.message || "Ghost AI run status could not be loaded.");
      });
    }

    window.setTimeout(() => {
      const hasRunMessage = chatMessagesRef.current.some(
        ({ message }) => message.runId === completedRunId,
      );

      if (hasRunMessage) {
        return;
      }

      void createFeedMessage(AI_CHAT_FEED_ID, {
        content,
        role: "assistant",
        runId: completedRunId,
        sender: "Ghost AI",
        timestamp: new Date().toISOString(),
      }).catch((error: unknown) => {
        setSendError(
          error instanceof Error ? error.message : "Run result could not be shared.",
        );
      });
    }, 750);

    setIsSubmitting(false);
    setRunId(null);
    setPublicToken(null);
  }, [createFeedMessage, isRunActive, run, runError, runId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = prompt.trim();

    if (!canEdit || !content || isGenerating) {
      return;
    }

    setIsSubmitting(true);
    setSendError(null);

    try {
      await createFeedMessage(AI_CHAT_FEED_ID, {
        content,
        role: "user",
        sender:
          user?.fullName?.trim() ||
          user?.username?.trim() ||
          user?.primaryEmailAddress?.emailAddress ||
          "Room member",
        timestamp: new Date().toISOString(),
      });
      setPrompt("");

      const response = await fetch("/api/ai/design", {
        body: JSON.stringify({ prompt: content, roomId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const responseBody: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
            ? responseBody.error
            : "Ghost AI could not start the design task.";
        throw new Error(errorMessage);
      }

      if (
        typeof responseBody !== "object" ||
        responseBody === null ||
        !("runId" in responseBody) ||
        typeof responseBody.runId !== "string" ||
        !("publicToken" in responseBody) ||
        typeof responseBody.publicToken !== "string"
      ) {
        throw new Error("Ghost AI returned an invalid run response.");
      }

      finalizedRunIdRef.current = null;
      setRunId(responseBody.runId);
      setPublicToken(responseBody.publicToken);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ghost AI could not start the design task.";
      setSendError(message);
      void createFeedMessage(AI_CHAT_FEED_ID, {
        content: message,
        role: "assistant",
        sender: "Ghost AI",
        timestamp: new Date().toISOString(),
      }).catch(() => undefined);
    } finally {
      setIsSubmitting(false);
    }

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        resizeTextarea(textareaRef.current);
      }
    });
  };

  const handlePromptChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(event.target.value);
    resizeTextarea(event.currentTarget);
  };

  const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const handleStarterPrompt = (starterPrompt: string) => {
    setPrompt(starterPrompt);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        resizeTextarea(textareaRef.current);
        textareaRef.current.focus();
      }
    });
  };

  return (
    <TabsContent className="flex min-h-0 flex-1 flex-col overflow-hidden" value="architect">
      <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {chatMessages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ai/20 text-ai-text">
              <Bot aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-medium text-copy-primary">Start a room conversation</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-copy-muted">
              Share architecture notes and questions with everyone in this room.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {starterPrompts.map((starterPrompt) => (
                <Button
                  className="h-auto rounded-full bg-subtle px-3 py-1.5 text-xs text-ai-text hover:bg-accent-dim hover:text-brand"
                  key={starterPrompt}
                  disabled={!canEdit || isGenerating}
                  onClick={() => handleStarterPrompt(starterPrompt)}
                  type="button"
                  variant="ghost"
                >
                  {starterPrompt}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {chatMessages.map(({ message, messageId }) => (
              <div
                className={
                  message.role === "user"
                    ? "ml-auto max-w-[88%] rounded-2xl rounded-br-md border border-success/60 bg-success px-3 py-2 text-sm text-bg-base"
                    : "mr-auto max-w-[88%] rounded-2xl rounded-bl-md border border-surface-border bg-elevated px-3 py-2 text-sm text-ai-text"
                }
                key={messageId}
              >
                <div className="mb-1 flex items-center justify-between gap-3 text-[0.65rem] text-copy-muted">
                  <span className="truncate font-medium">{message.sender}</span>
                  <time dateTime={message.timestamp}>{formatMessageTime(message.timestamp)}</time>
                </div>
                {message.content}
              </div>
            ))}
          </div>
        )}
      </div>
      {isRunActive ? (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-success/40 bg-surface px-3 py-2 text-xs text-success">
          <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0 animate-spin" />
          <span className="truncate">{latestStatus ?? "Ghost AI is working..."}</span>
        </div>
      ) : null}
      {!canEdit ? (
        <div className="mx-4 mb-3 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-xs leading-5 text-warning">
          <LockKeyhole aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>You have view-only access. Ask the project owner for edit access to change the canvas or use AI actions.</span>
        </div>
      ) : null}
      <form className="shrink-0 border-t border-surface-border p-3 sm:p-4" onSubmit={handleSubmit}>
        <div className="flex items-end gap-2">
          <Textarea
            aria-label="Message Ghost AI"
            className="min-h-16 max-h-40 resize-none overflow-y-hidden border-subtle-border bg-elevated text-copy-primary placeholder:text-copy-muted sm:min-h-[72px]"
            disabled={!canEdit || isGenerating}
            onChange={handlePromptChange}
            onKeyDown={handlePromptKeyDown}
            placeholder="Describe your architecture..."
            ref={textareaRef}
            rows={3}
            value={prompt}
          />
          <Button
            aria-label="Send message"
            className="mb-0.5 bg-success text-bg-base hover:bg-success/80 disabled:opacity-50"
            disabled={!canEdit || isGenerating || !prompt.trim()}
            size="icon"
            type="submit"
          >
            {isGenerating ? (
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <SendHorizontal aria-hidden="true" className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="mt-2 text-[0.65rem] text-copy-faint">Enter to send · Shift+Enter for a new line</p>
        {sendError ? (
          <p aria-live="polite" className="mt-2 text-xs text-state-error" role="alert">
            {sendError}
          </p>
        ) : null}
      </form>
    </TabsContent>
  );
}

export function AiSidebar({ canEdit, edges, isOpen, nodes, onClose, roomId }: AiSidebarProps) {
  return (
    <aside
      aria-hidden={!isOpen}
      aria-label="AI Workspace"
      className={`absolute inset-y-2 left-2 right-2 z-30 flex w-auto flex-col overflow-hidden rounded-2xl border border-surface-border/80 bg-surface/95 shadow-2xl shadow-base/40 backdrop-blur-xl transition-all duration-300 ease-out sm:inset-y-4 sm:left-auto sm:right-4 sm:w-[23rem] sm:rounded-3xl ${
        isOpen ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-[calc(100%+1rem)] opacity-0"
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-surface-border px-4 sm:h-20 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai/20 text-ai-text">
            <Bot aria-hidden="true" className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-medium text-copy-primary">AI Workspace</h2>
            <p className="mt-0.5 text-xs text-copy-muted">Collaborate with Ghost AI</p>
          </div>
        </div>
        <Button aria-label="Close AI Workspace" onClick={onClose} size="icon-sm" variant="ghost">
          <X aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
      <Tabs className="min-h-0 flex-1 gap-0" defaultValue="architect">
        <TabsList className="mx-3 mt-3 grid w-auto grid-cols-2 rounded-xl bg-subtle p-1 sm:mx-4 sm:mt-4">
          <TabsTrigger
            className="text-copy-muted data-active:bg-accent data-active:text-brand"
            value="architect"
          >
            AI Architect
          </TabsTrigger>
          <TabsTrigger
            className="text-copy-muted data-active:bg-accent data-active:text-brand"
            value="specs"
          >
            Specs
          </TabsTrigger>
        </TabsList>
          <ArchitectTab canEdit={canEdit} roomId={roomId} />
        <TabsContent className="flex min-h-0 flex-1 flex-col overflow-hidden" value="specs">
          <SpecsTab canEdit={canEdit} edges={edges} nodes={nodes} projectId={roomId} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
