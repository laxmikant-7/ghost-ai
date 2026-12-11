"use client";

import { useEffect, useRef, useState } from "react";

import type { CanvasEdge, CanvasNode } from "@/types/canvas";

export type CanvasSaveStatus = "saving" | "saved" | "error";

interface UseCanvasAutosaveOptions {
  enabled: boolean;
  edges: CanvasEdge[];
  nodes: CanvasNode[];
  projectId: string;
}

const AUTOSAVE_DEBOUNCE_MS = 750;

export function useCanvasAutosave({
  enabled,
  edges,
  nodes,
  projectId,
}: UseCanvasAutosaveOptions): CanvasSaveStatus {
  const [status, setStatus] = useState<CanvasSaveStatus>("saved");
  const isMountedRef = useRef(true);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const versionRef = useRef(0);
  const baselineRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      versionRef.current += 1;
      baselineRef.current = null;
      return;
    }

    const snapshot = JSON.stringify({ edges, nodes });

    if (baselineRef.current === null) {
      baselineRef.current = snapshot;
      setStatus("saved");
      return;
    }

    if (baselineRef.current === snapshot) {
      return;
    }

    const version = versionRef.current + 1;
    versionRef.current = version;
    const timeoutId = window.setTimeout(() => {
      if (isMountedRef.current) {
        setStatus("saving");
      }

      const saveSnapshot = async () => {
        const response = await fetch(`/api/projects/${projectId}/canvas`, {
          body: snapshot,
          headers: { "Content-Type": "application/json" },
          method: "PUT",
        });

        if (!response.ok) {
          throw new Error("Canvas save failed");
        }

        if (version === versionRef.current && isMountedRef.current) {
          baselineRef.current = snapshot;
          setStatus("saved");
        }
      };

      saveQueueRef.current = saveQueueRef.current
        .catch(() => undefined)
        .then(saveSnapshot)
        .catch((error: unknown) => {
          if (version === versionRef.current && isMountedRef.current) {
            setStatus("error");
            console.error("Canvas autosave failed", error);
          }
        });
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [edges, enabled, nodes, projectId]);

  return status;
}
