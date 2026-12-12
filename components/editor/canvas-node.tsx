import { useEffect, useRef, useState } from "react";

import { Check } from "lucide-react";
import {
  Handle,
  NodeResizer,
  NodeToolbar,
  Position,
  type NodeProps,
} from "@xyflow/react";

import {
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas";

interface ShapeLayerProps {
  color: (typeof NODE_COLORS)[keyof typeof NODE_COLORS];
  shape: NodeShape;
  selected?: boolean;
}

export function ShapeSurface({
  color,
  shape,
  selected = false,
}: ShapeLayerProps) {
  const borderColor = selected
    ? color.text
    : `color-mix(in srgb, ${color.text} 38%, transparent)`;

  const svgProps = {
    className: "pointer-events-none absolute inset-0 h-full w-full",
    fill: color.background,
    stroke: borderColor,
    strokeWidth: selected ? "2" : "1.5",
    vectorEffect: "non-scaling-stroke" as const,
  };

  switch (shape) {
    case "circle":
      return (
        <div
          className="pointer-events-none absolute inset-0 rounded-full border"
          style={{
            backgroundColor: color.background,
            borderColor,
          }}
        />
      );
    case "pill":
      return (
        <div
          className="pointer-events-none absolute inset-0 rounded-full border"
          style={{
            backgroundColor: color.background,
            borderColor,
          }}
        />
      );
    case "diamond":
      return (
        <svg
          aria-hidden="true"
          {...svgProps}
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <polygon points="50,2 98,50 50,98 2,50" />
        </svg>
      );
    case "cylinder":
      return (
        <svg
          aria-hidden="true"
          {...svgProps}
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <path d="M10 14 C10 7 90 7 90 14 V86 C90 93 10 93 10 86 Z" />
          <ellipse cx="50" cy="14" rx="40" ry="7" />
        </svg>
      );
    case "hexagon":
      return (
        <svg
          aria-hidden="true"
          {...svgProps}
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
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
            borderColor,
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

interface CanvasNodeViewProps extends NodeProps<CanvasNode> {
  canEdit: boolean;
  onColorChange: (nodeId: string, color: NodeColor) => void;
  onLabelChange: (nodeId: string, label: string) => void;
}

const MIN_NODE_WIDTH = 80;
const MIN_NODE_HEIGHT = 48;
const EMPTY_LABEL_PLACEHOLDER = "Double-click to edit";
const NODE_HANDLE_CLASS =
  "!z-20 !h-2 !w-2 !rounded-full !border-2 !border-base !bg-copy-primary opacity-0 transition-opacity duration-150 group-hover:opacity-100";
const NODE_COLOR_OPTIONS = Object.keys(NODE_COLORS) as NodeColor[];

interface ColorSwatchProps {
  color: NodeColor;
  isActive: boolean;
  onSelect: (color: NodeColor) => void;
}

function formatColorName(color: NodeColor) {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

function ColorSwatch({ color, isActive, onSelect }: ColorSwatchProps) {
  const [isHovered, setIsHovered] = useState(false);
  const palette = NODE_COLORS[color];

  return (
    <button
      aria-label={`Use ${formatColorName(color)} node color`}
      aria-pressed={isActive}
      className="nodrag nopan relative flex h-5 w-5 items-center justify-center rounded-full border transition-shadow focus-visible:outline-2 focus-visible:outline-brand"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(color);
      }}
      onMouseDown={(event) => event.stopPropagation()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={(event) => event.stopPropagation()}
      style={{
        backgroundColor: palette.background,
        borderColor: isActive ? palette.text : "var(--border-subtle)",
        borderWidth: isActive ? 2 : 1,
        boxShadow: isHovered
          ? `0 0 7px color-mix(in srgb, ${palette.text} 52%, transparent)`
          : isActive
            ? `0 0 0 1px var(--bg-base), 0 0 0 2px ${palette.text}`
            : undefined,
      }}
      title={`${formatColorName(color)} node color`}
      type="button"
    >
      {isActive ? (
        <Check aria-hidden="true" className="h-3 w-3" style={{ color: palette.text }} />
      ) : null}
    </button>
  );
}

export function CanvasNodeView({
  canEdit,
  data,
  id,
  onColorChange,
  onLabelChange,
  selected,
}: CanvasNodeViewProps) {
  const color = NODE_COLORS[data.color] ?? NODE_COLORS.neutral;
  const shape = resolveShape(data.shape);
  const [isEditing, setIsEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    textareaRef.current?.focus();
    textareaRef.current?.select();
  }, [isEditing]);

  const handleStartEditing = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    setDraftLabel(data.label);
    setIsEditing(true);
  };

  const handleLabelChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const label = event.target.value;
    setDraftLabel(label);
    onLabelChange(id, label);
  };

  const stopTextInteraction = (
    event: React.SyntheticEvent<HTMLTextAreaElement>,
  ) => {
    event.stopPropagation();
  };

  const handleLabelKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    event.stopPropagation();

    if (event.key === "Escape") {
      event.preventDefault();
      setIsEditing(false);
    }
  };

  return (
    <>
      <NodeToolbar
        className="nodrag nopan rounded-xl border border-surface-border bg-surface/95 p-1.5 shadow-xl backdrop-blur"
        isVisible={canEdit && selected}
        offset={10}
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        position={Position.Top}
      >
        <div
          aria-label="Node colors"
          className="flex items-center gap-1"
          role="toolbar"
        >
          {NODE_COLOR_OPTIONS.map((nodeColor) => (
            <ColorSwatch
              color={nodeColor}
              isActive={data.color === nodeColor}
              key={nodeColor}
              onSelect={(color) => onColorChange(id, color)}
            />
          ))}
        </div>
      </NodeToolbar>
      <NodeResizer
        handleClassName="nodrag nopan"
        handleStyle={{
          backgroundColor: "var(--text-secondary)",
          border: "1px solid var(--bg-base)",
          borderRadius: "9999px",
          height: 7,
          width: 7,
        }}
        isVisible={canEdit && selected}
        lineClassName="nodrag nopan"
        lineStyle={{
          borderColor:
            "color-mix(in srgb, var(--accent-primary) 45%, transparent)",
          borderWidth: 1,
          opacity: 0.7,
        }}
        minHeight={MIN_NODE_HEIGHT}
        minWidth={MIN_NODE_WIDTH}
      />
      <div className="group relative flex h-full w-full items-center justify-center px-4 py-3 text-center text-sm shadow-lg">
        <ShapeSurface color={color} selected={selected} shape={shape} />
        <div
          className="nodrag nopan relative z-10 flex min-w-0 w-[82%] justify-center"
          onDoubleClick={canEdit ? handleStartEditing : undefined}
        >
          {isEditing ? (
            <textarea
              aria-label="Node label"
              className="nodrag nopan m-0 min-h-6 w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-center font-medium outline-none"
              onBlur={() => setIsEditing(false)}
              onChange={handleLabelChange}
              onClick={stopTextInteraction}
              onDoubleClick={stopTextInteraction}
              onKeyDown={handleLabelKeyDown}
              onMouseDown={stopTextInteraction}
              onPointerDown={stopTextInteraction}
              ref={textareaRef}
              rows={1}
              value={draftLabel}
              style={{ color: color.text }}
            />
          ) : (
            <span
              className="break-words font-medium"
              style={{
                color: data.label
                  ? color.text
                  : `color-mix(in srgb, ${color.text} 62%, transparent)`,
              }}
            >
              {data.label || EMPTY_LABEL_PLACEHOLDER}
            </span>
          )}
        </div>
        <Handle
          className={NODE_HANDLE_CLASS}
          id="top"
          position={Position.Top}
          type="source"
        />
        <Handle
          className={NODE_HANDLE_CLASS}
          id="right"
          position={Position.Right}
          type="source"
        />
        <Handle
          className={NODE_HANDLE_CLASS}
          id="bottom"
          position={Position.Bottom}
          type="source"
        />
        <Handle
          className={NODE_HANDLE_CLASS}
          id="left"
          position={Position.Left}
          type="source"
        />
      </div>
    </>
  );
}
