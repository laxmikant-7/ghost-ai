"use client";

import { Maximize2, Redo2, Undo2, ZoomIn, ZoomOut } from "lucide-react";

interface CanvasControlsProps {
  canRedo: boolean;
  canUndo: boolean;
  onFitView: () => void;
  onRedo: () => void;
  onUndo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

const buttonClassName =
  "flex h-8 w-8 items-center justify-center rounded-xl text-copy-secondary transition-colors hover:bg-accent-dim hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-35";

export function CanvasControls({
  canRedo,
  canUndo,
  onFitView,
  onRedo,
  onUndo,
  onZoomIn,
  onZoomOut,
}: CanvasControlsProps) {
  return (
    <div
      aria-label="Canvas controls"
      className="pointer-events-auto absolute bottom-16 left-3 z-20 flex items-center gap-1 rounded-full border border-surface-border bg-surface/95 p-2 shadow-2xl backdrop-blur sm:bottom-5 sm:left-5"
      role="toolbar"
    >
      <div className="flex items-center gap-1" role="group" aria-label="Zoom controls">
        <button
          aria-label="Zoom out"
          className={buttonClassName}
          onClick={onZoomOut}
          title="Zoom out"
          type="button"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          aria-label="Fit view"
          className={buttonClassName}
          onClick={onFitView}
          title="Fit view"
          type="button"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          aria-label="Zoom in"
          className={buttonClassName}
          onClick={onZoomIn}
          title="Zoom in"
          type="button"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>
      <div aria-hidden="true" className="mx-1 h-5 w-px bg-surface-border" />
      <div className="flex items-center gap-1" role="group" aria-label="History controls">
        <button
          aria-label="Undo"
          className={buttonClassName}
          disabled={!canUndo}
          onClick={onUndo}
          title="Undo"
          type="button"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          aria-label="Redo"
          className={buttonClassName}
          disabled={!canRedo}
          onClick={onRedo}
          title="Redo"
          type="button"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
