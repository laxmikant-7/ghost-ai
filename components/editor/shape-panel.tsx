"use client";

import { useRef } from "react";
import { Circle, Cylinder, Diamond, Hexagon, Pill, Square } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  NODE_DEFAULT_SIZES,
  NODE_SHAPES,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas";

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: Square,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

function formatShapeName(shape: NodeShape) {
  return shape.charAt(0).toUpperCase() + shape.slice(1);
}

interface ShapePanelProps {
  onDragStart: (
    event: React.DragEvent<HTMLButtonElement>,
    payload: ShapeDragPayload,
  ) => void;
  onDragEnd: () => void;
  onSelectShape: (payload: ShapeDragPayload) => void;
}

export function ShapePanel({ onDragEnd, onDragStart, onSelectShape }: ShapePanelProps) {
  const draggedShapeRef = useRef(false);

  return (
    <div className="pointer-events-auto absolute bottom-3 left-1/2 z-10 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-surface-border bg-surface/95 p-2 shadow-2xl backdrop-blur sm:bottom-5">
      {NODE_SHAPES.map((shape) => {
        const Icon = SHAPE_ICONS[shape];
        const label = formatShapeName(shape);

        return (
          <button
            aria-label={`Add ${label} shape to the canvas. Drag on desktop or tap to add.`}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-copy-muted transition-colors hover:bg-accent-dim hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            draggable
            key={shape}
            onClick={() => {
              if (!draggedShapeRef.current) {
                onSelectShape({ shape, size: NODE_DEFAULT_SIZES[shape] });
              }
              draggedShapeRef.current = false;
            }}
            onDragStart={(event) => {
              draggedShapeRef.current = true;
              onDragStart(event, {
                shape,
                size: NODE_DEFAULT_SIZES[shape],
              });
            }}
            onDragEnd={() => {
              onDragEnd();
              window.setTimeout(() => {
                draggedShapeRef.current = false;
              }, 0);
            }}
            title={label}
            type="button"
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
