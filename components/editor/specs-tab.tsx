"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import { useFeedMessages } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { Download, FileText, LoaderCircle, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { generateSpec } from "@/trigger/generate-spec";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";
import { AI_CHAT_FEED_ID, parseAiChatMessage } from "@/types/tasks";

interface SpecsTabProps {
  canEdit: boolean;
  edges: CanvasEdge[];
  nodes: CanvasNode[];
  projectId: string;
}

interface ProjectSpecSummary {
  createdAt: string;
  filename: string;
  id: string;
}

interface RecordValue {
  [key: string]: unknown;
}

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function parseSpecSummaries(value: unknown): ProjectSpecSummary[] {
  const rawSpecs = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.specs)
      ? value.specs
      : [];

  return rawSpecs.flatMap((rawSpec) => {
    if (!isRecord(rawSpec)) {
      return [];
    }

    const id = getString(rawSpec.id);
    const createdAt = getString(rawSpec.createdAt);

    if (!id || !createdAt) {
      return [];
    }

    return [
      {
        createdAt,
        filename:
          getString(rawSpec.filename) ??
          getString(rawSpec.fileName) ??
          "architecture-spec.md",
        id,
      },
    ];
  });
}

function formatCreatedAt(createdAt: string) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getErrorMessage(value: unknown, fallback: string) {
  return value instanceof Error ? value.message : fallback;
}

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

export function SpecsTab({ canEdit, edges, nodes, projectId }: SpecsTabProps) {
  const [specs, setSpecs] = useState<ProjectSpecSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedSpec, setSelectedSpec] = useState<ProjectSpecSummary | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [isContentLoading, setIsContentLoading] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [isStartingGeneration, setIsStartingGeneration] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [publicToken, setPublicToken] = useState<string | null>(null);
  const [listVersion, setListVersion] = useState(0);
  const finalizedRunIdRef = useRef<string | null>(null);
  const { messages: chatFeedMessages } = useFeedMessages(AI_CHAT_FEED_ID, {
    limit: 200,
  });
  const { run, error: runError } = useRealtimeRun<typeof generateSpec>(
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
      (!run || !terminalRunStatuses.has(run.status)),
  );
  const isGenerating = isStartingGeneration || isRunActive;
  const chatHistory = useMemo(
    () =>
      [...(chatFeedMessages ?? [])]
        .sort((left, right) => left.createdAt - right.createdAt)
        .map((message) => parseAiChatMessage(message.data))
        .filter((message): message is NonNullable<ReturnType<typeof parseAiChatMessage>> => message !== null),
    [chatFeedMessages],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpecs() {
      setIsLoading(true);
      setListError(null);

      try {
        const response = await fetch(`/api/projects/${projectId}/specs`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Specs could not be loaded.");
        }

        const body: unknown = await response.json();
        setSpecs(parseSpecSummaries(body));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setListError(getErrorMessage(error, "Specs could not be loaded."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadSpecs();

    return () => controller.abort();
  }, [listVersion, projectId]);

  useEffect(() => {
    if (!runId || (!runError && (!run || !terminalRunStatuses.has(run.status)))) {
      return;
    }

    if (finalizedRunIdRef.current === runId) {
      return;
    }

    finalizedRunIdRef.current = runId;
    const completed = !runError && run?.status === "COMPLETED";
    const completionError =
      runError?.message ?? "Ghost AI could not generate the specification.";

    queueMicrotask(() => {
      if (completed) {
        setGenerationError(null);
        setListVersion((version) => version + 1);
      } else {
        setGenerationError(completionError);
      }

      setIsStartingGeneration(false);
      setRunId(null);
      setPublicToken(null);
    });
  }, [run, runError, runId]);

  const handleGenerate = async () => {
    if (isGenerating) {
      return;
    }

    setGenerationError(null);
    setIsStartingGeneration(true);

    try {
      const response = await fetch("/api/ai/spec", {
        body: JSON.stringify({
          chatHistory,
          edges,
          nodes,
          roomId: projectId,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const responseBody: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          isRecord(responseBody) && typeof responseBody.error === "string"
            ? responseBody.error
            : "Ghost AI could not start spec generation.",
        );
      }

      if (!isRecord(responseBody) || typeof responseBody.runId !== "string") {
        throw new Error("Ghost AI returned an invalid spec run response.");
      }

      const tokenResponse = await fetch("/api/ai/spec/token", {
        body: JSON.stringify({ runId: responseBody.runId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const tokenBody: unknown = await tokenResponse.json().catch(() => null);

      if (!tokenResponse.ok) {
        throw new Error(
          isRecord(tokenBody) && typeof tokenBody.error === "string"
            ? tokenBody.error
            : "Ghost AI could not subscribe to spec generation.",
        );
      }

      if (!isRecord(tokenBody) || typeof tokenBody.token !== "string") {
        throw new Error("Ghost AI returned an invalid realtime token.");
      }

      finalizedRunIdRef.current = null;
      setRunId(responseBody.runId);
      setPublicToken(tokenBody.token);
    } catch (error) {
      setIsStartingGeneration(false);
      setGenerationError(
        getErrorMessage(error, "Ghost AI could not start spec generation."),
      );
    }
  };

  useEffect(() => {
    if (!selectedSpec) {
      return;
    }

    const spec = selectedSpec;
    const controller = new AbortController();

    async function loadSpecContent() {
      setContent(null);
      setContentError(null);
      setIsContentLoading(true);

      try {
        const response = await fetch(
          `/api/projects/${projectId}/specs/${spec.id}/download`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("This spec could not be opened.");
        }

        setContent(await response.text());
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setContentError(getErrorMessage(error, "This spec could not be opened."));
      } finally {
        if (!controller.signal.aborted) {
          setIsContentLoading(false);
        }
      }
    }

    void loadSpecContent();

    return () => controller.abort();
  }, [projectId, selectedSpec]);

  const renderedContent = useMemo(
    () => (content === null ? null : marked.parse(content)),
    [content],
  );

  const closePreview = (open: boolean) => {
    if (open) {
      return;
    }

    setSelectedSpec(null);
    setContent(null);
    setContentError(null);
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4">
          <div className="mb-3 flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-sm font-medium text-copy-primary">Project specs</h3>
            <p className="mt-1 text-xs text-copy-muted">Saved technical specifications</p>
          </div>
            <Button
              className="w-full shrink-0 gap-1.5 text-xs sm:w-auto"
              disabled={!canEdit || isGenerating}
              onClick={() => void handleGenerate()}
              size="sm"
              type="button"
              variant="outline"
            >
              {isGenerating ? (
                <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {!canEdit ? "View only" : isGenerating ? "Generating" : "Generate spec"}
            </Button>
        </div>
          {generationError ? (
            <p aria-live="polite" className="mb-3 text-xs leading-5 text-state-error" role="alert">
              {generationError}
            </p>
          ) : null}

        <ScrollArea className="min-h-0 flex-1">
          {isLoading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-copy-muted">
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              Loading specs...
            </div>
          ) : listError ? (
            <p className="py-6 text-sm leading-6 text-state-error" role="alert">
              {listError}
            </p>
          ) : specs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-subtle-border bg-surface p-4 text-center">
              <FileText aria-hidden="true" className="mx-auto h-5 w-5 text-copy-faint" />
              <p className="mt-2 text-sm text-copy-muted">No saved specs yet.</p>
            </div>
          ) : (
            <div className="space-y-2 pr-2">
              {specs.map((spec) => (
                <div
                  className="flex items-center gap-2 rounded-xl border border-surface-border bg-elevated p-2"
                  key={spec.id}
                >
                  <Button
                    className="min-w-0 flex-1 justify-start gap-3 px-2 text-left hover:bg-subtle"
                    onClick={() => setSelectedSpec(spec)}
                    type="button"
                    variant="ghost"
                  >
                    <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-copy-primary">{spec.filename}</span>
                      <time
                        className="mt-0.5 block truncate text-xs text-copy-muted"
                        dateTime={spec.createdAt}
                      >
                        {formatCreatedAt(spec.createdAt)}
                      </time>
                    </span>
                  </Button>
                  <Button
                    aria-label={`Download ${spec.filename}`}
                    nativeButton={false}
                    render={
                      <a
                        download
                        href={`/api/projects/${projectId}/specs/${spec.id}/download`}
                      />
                    }
                    size="icon-sm"
                    variant="ghost"
                  >
                    <Download aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      <Dialog onOpenChange={closePreview} open={Boolean(selectedSpec)}>
        <DialogContent className="flex max-h-[min(80vh,48rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-3xl border border-surface-border bg-surface p-0">
          <DialogHeader className="border-b border-surface-border p-5 pr-14">
            <DialogTitle className="truncate text-copy-primary">
              {selectedSpec?.filename ?? "Architecture specification"}
            </DialogTitle>
            <DialogDescription className="text-copy-muted">
              {selectedSpec ? formatCreatedAt(selectedSpec.createdAt) : ""}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="min-h-0 flex-1">
            <div className="p-5">
              {isContentLoading ? (
                <div className="flex items-center gap-2 py-12 text-sm text-copy-muted">
                  <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                  Loading spec...
                </div>
              ) : contentError ? (
                <p className="py-12 text-sm text-state-error" role="alert">
                  {contentError}
                </p>
              ) : renderedContent ? (
                <article
                  className="prose prose-invert max-w-none text-sm text-copy-secondary [&_a]:text-brand [&_code]:rounded [&_code]:bg-subtle [&_code]:px-1 [&_code]:text-ai-text [&_h1]:mb-4 [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-copy-primary [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-copy-primary [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:text-copy-primary [&_li]:my-1 [&_p]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-base [&_pre]:p-3 [&_pre]:text-xs [&_strong]:text-copy-primary"
                  dangerouslySetInnerHTML={{ __html: renderedContent }}
                />
              ) : null}
            </div>
          </ScrollArea>

          <DialogFooter className="border-surface-border bg-surface p-4">
            {selectedSpec ? (
              <Button
                className="bg-brand text-bg-base hover:bg-brand/80"
                nativeButton={false}
                render={
                  <a
                    download
                    href={`/api/projects/${projectId}/specs/${selectedSpec.id}/download`}
                  />
                }
              >
                <Download aria-hidden="true" />
                Download spec
              </Button>
            ) : null}
            <DialogClose render={<Button type="button" variant="outline" />}>Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
