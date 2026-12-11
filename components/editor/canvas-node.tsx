import { Handle, Position, type NodeProps } from "@xyflow/react";

import {
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

interface ShapeLayerProps {
  color: (typeof NODE_COLORS)[keyof typeof NODE_COLORS];
  shape: NodeShape;
}

function ShapeLayer({ color, shape }: ShapeLayerProps) {
  const svgProps = {
    className: "pointer-events-none absolute inset-0 h-full w-full",
    fill: color.background,
    stroke: color.text,
    strokeWidth: "1.5",
    vectorEffect: "non-scaling-stroke" as const,
  };

  switch (shape) {
    case "circle":
      return (
        <div
          className="pointer-events-none absolute inset-0 rounded-full border"
          style={{
            backgroundColor: color.background,
            borderColor: color.text,
          }}
        />
      );
    case "pill":
      return (
        <div
          className="pointer-events-none absolute inset-0 rounded-full border"
          style={{
            backgroundColor: color.background,
            borderColor: color.text,
          }}
        />
      );
    case "diamond":
      return (
        <svg aria-hidden="true" {...svgProps} viewBox="0 0 100 100">
          <polygon points="50,2 98,50 50,98 2,50" />
        </svg>
      );
    case "cylinder":
      return (
        <svg aria-hidden="true" {...svgProps} viewBox="0 0 100 100">
          <path d="M10 14 C10 7 90 7 90 14 V86 C90 93 10 93 10 86 Z" />
          <ellipse cx="50" cy="14" rx="40" ry="7" />
        </svg>
      );
    case "hexagon":
      return (
        <svg aria-hidden="true" {...svgProps} viewBox="0 0 100 100">
          <polygon points="12,2 88,2 98,50 88,98 12,98 2,50" />
        </svg>
      );
    case "rectangle":
    default:
      return (
        <div
          className="pointer-events-none absolute inset-0 rounded-xl border"
          style={{
            backgroundColor: color.background,
            borderColor: color.text,
          }}
        />
      );
  }
}

function resolveShape(value: unknown): NodeShape {
  return typeof value === "string" && NODE_SHAPES.includes(value as NodeShape)
    ? (value as NodeShape)
    : "rectangle";
}

export function CanvasNodeView({ data }: NodeProps<CanvasNode>) {
  const color = NODE_COLORS[data.color] ?? NODE_COLORS.neutral;
  const shape = resolveShape(data.shape);

  return (
    <div className="group relative flex h-full w-full items-center justify-center px-4 py-3 text-center text-sm shadow-lg">
      <ShapeLayer color={color} shape={shape} />
      <span
        className="relative z-10 max-w-[82%] break-words font-medium"
        style={{ color: color.text }}
      >
        {data.label}
      </span>
      <Handle
        className="!h-2 !w-2 !border-0 !bg-copy-primary opacity-0 transition-opacity group-hover:opacity-100"
        position={Position.Top}
        type="target"
      />
      <Handle
        className="!h-2 !w-2 !border-0 !bg-copy-primary opacity-0 transition-opacity group-hover:opacity-100"
        position={Position.Right}
        type="source"
      />
      <Handle
        className="!h-2 !w-2 !border-0 !bg-copy-primary opacity-0 transition-opacity group-hover:opacity-100"
        position={Position.Bottom}
        type="source"
      />
      <Handle
        className="!h-2 !w-2 !border-0 !bg-copy-primary opacity-0 transition-opacity group-hover:opacity-100"
        position={Position.Left}
        type="target"
      />
      {data.label}
    </div>
  );
}
