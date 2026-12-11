"use client";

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
}

export function ShapePanel({ onDragEnd, onDragStart }: ShapePanelProps) {
  return (
    <div className="pointer-events-auto absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-surface-border bg-surface/95 p-2 shadow-2xl backdrop-blur">
      {NODE_SHAPES.map((shape) => {
        const Icon = SHAPE_ICONS[shape];
        const label = formatShapeName(shape);

        return (
          <button
            aria-label={`Drag ${label} shape onto the canvas`}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-copy-muted transition-colors hover:bg-accent-dim hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            draggable
            key={shape}
            onDragStart={(event) =>
              onDragStart(event, {
                shape,
                size: NODE_DEFAULT_SIZES[shape],
              })
            }
            onDragEnd={onDragEnd}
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
