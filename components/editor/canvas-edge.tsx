"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";

import type { CanvasEdge } from "@/types/canvas";

interface CanvasEdgeContextValue {
  editingEdgeId: string | null;
  hoveredEdgeId: string | null;
  onLabelChange: (edgeId: string, label: string) => void;
  onStartEditing: (edgeId: string) => void;
  onStopEditing: (edgeId: string) => void;
}

export const CanvasEdgeContext = createContext<CanvasEdgeContextValue>({
  editingEdgeId: null,
  hoveredEdgeId: null,
  onLabelChange: () => undefined,
  onStartEditing: () => undefined,
  onStopEditing: () => undefined,
});

export function CanvasEdgeView({
  id,
  interactionWidth,
  label,
  markerEnd,
  selected,
  sourcePosition,
  sourceX,
  sourceY,
  targetPosition,
  targetX,
  targetY,
  style,
}: EdgeProps<CanvasEdge>) {
  const {
    editingEdgeId,
    hoveredEdgeId,
    onLabelChange,
    onStartEditing,
    onStopEditing,
  } = useContext(CanvasEdgeContext);
  const isEditing = editingEdgeId === id;
  const [draftLabel, setDraftLabel] = useState(
    typeof label === "string" ? label : "",
  );
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wasEditingRef = useRef(false);
  const savedLabel = typeof label === "string" ? label : "";
  const isActive = selected || hoveredEdgeId === id;
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    borderRadius: 8,
    offset: 20,
    sourcePosition,
    sourceX,
    sourceY,
    targetPosition,
    targetX,
    targetY,
  });

  useEffect(() => {
    if (!isEditing) {
      wasEditingRef.current = false;
      return;
    }

    if (isEditing && !wasEditingRef.current) {
      setDraftLabel(savedLabel);
      inputRef.current?.focus();
      inputRef.current?.select();
    }

    wasEditingRef.current = isEditing;
  }, [isEditing, savedLabel]);

  const startEditing = (event: React.SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onStartEditing(id);
  };

  const saveLabel = () => {
    onLabelChange(id, draftLabel);
    onStopEditing(id);
  };

  const handleLabelKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();

    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      saveLabel();
    }
  };

  return (
    <>
      <BaseEdge
        className="canvas-edge-path"
        id={id}
        interactionWidth={interactionWidth ?? 24}
        markerEnd={markerEnd}
        onDoubleClick={startEditing}
        path={edgePath}
        style={{
          ...style,
          strokeLinecap: "round",
        }}
      />
      {isActive || isEditing || savedLabel ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-auto absolute"
            onDoubleClick={startEditing}
            onMouseDown={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
          >
            {isEditing ? (
              <input
                aria-label="Edge label"
                className="nodrag nopan rounded-full border border-surface-border bg-elevated px-2 py-1 text-center text-xs text-copy-primary outline-none focus-visible:border-brand"
                onBlur={saveLabel}
                onChange={(event) => setDraftLabel(event.target.value)}
                onKeyDown={handleLabelKeyDown}
                ref={inputRef}
                style={{ width: `${Math.max(draftLabel.length + 1, 6)}ch` }}
                type="text"
                value={draftLabel}
              />
            ) : savedLabel ? (
              <span className="block rounded-full border border-surface-border bg-surface/95 px-2 py-1 text-xs text-copy-secondary shadow-sm">
                {savedLabel}
              </span>
            ) : (
              <span
                className="block rounded-full border border-subtle-border bg-surface/75 px-2 py-1 text-xs text-copy-faint"
                aria-label="Double-click to add an edge label"
              >
                Double-click to add label
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
