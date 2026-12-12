"use client";

import { Download } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  NODE_COLORS,
  NODE_DEFAULT_SIZES,
  type CanvasNode,
} from "@/types/canvas";
import type { CanvasTemplate } from "@/components/editor/starter-templates";

interface StarterTemplatesModalProps {
  open: boolean;
  onImport: (template: CanvasTemplate) => void;
  onOpenChange: (open: boolean) => void;
  templates: CanvasTemplate[];
}

const PREVIEW_WIDTH = 360;
const PREVIEW_HEIGHT = 180;
const PREVIEW_PADDING = 18;

interface PreviewNode {
  node: CanvasNode;
  width: number;
  height: number;
  x: number;
  y: number;
}

function getNodeSize(node: CanvasNode) {
  const defaultSize = NODE_DEFAULT_SIZES[node.data.shape];
  const width = typeof node.style?.width === "number" ? node.style.width : defaultSize.width;
  const height = typeof node.style?.height === "number" ? node.style.height : defaultSize.height;

  return { width, height };
}

function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const bounds = template.nodes.reduce(
    (currentBounds, node) => {
      const { width, height } = getNodeSize(node);

      return {
        minX: Math.min(currentBounds.minX, node.position.x),
        minY: Math.min(currentBounds.minY, node.position.y),
        maxX: Math.max(currentBounds.maxX, node.position.x + width),
        maxY: Math.max(currentBounds.maxY, node.position.y + height),
      };
    },
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
  const scale = Math.min(
    1,
    (PREVIEW_WIDTH - PREVIEW_PADDING * 2) / (bounds.maxX - bounds.minX),
    (PREVIEW_HEIGHT - PREVIEW_PADDING * 2) / (bounds.maxY - bounds.minY),
  );
  const contentWidth = (bounds.maxX - bounds.minX) * scale;
  const contentHeight = (bounds.maxY - bounds.minY) * scale;
  const offsetX = (PREVIEW_WIDTH - contentWidth) / 2;
  const offsetY = (PREVIEW_HEIGHT - contentHeight) / 2;
  const previewNodes: PreviewNode[] = template.nodes.map((node) => {
    const { width, height } = getNodeSize(node);

    return {
      node,
      width: width * scale,
      height: height * scale,
      x: offsetX + (node.position.x - bounds.minX) * scale,
      y: offsetY + (node.position.y - bounds.minY) * scale,
    };
  });
  const previewNodesById = new Map(previewNodes.map((item) => [item.node.id, item]));

  return (
    <svg
      aria-label={`${template.name} diagram preview`}
      className="h-full w-full"
      role="img"
      viewBox={`0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}`}
    >
      <rect fill="var(--bg-base)" height={PREVIEW_HEIGHT} rx="16" width={PREVIEW_WIDTH} />
      {template.edges.map((edge) => {
        const source = previewNodesById.get(edge.source);
        const target = previewNodesById.get(edge.target);

        if (!source || !target) {
          return null;
        }

        return (
          <line
            key={edge.id}
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            x1={source.x + source.width / 2}
            x2={target.x + target.width / 2}
            y1={source.y + source.height / 2}
            y2={target.y + target.height / 2}
          />
        );
      })}
      {previewNodes.map(({ node, width, height, x, y }) => {
        const color = NODE_COLORS[node.data.color] ?? NODE_COLORS.neutral;
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        const shape = node.data.shape;
        const shapeElement =
          shape === "circle" ? (
            <ellipse cx={centerX} cy={centerY} fill={color.background} rx={width / 2} ry={height / 2} stroke={color.text} />
          ) : shape === "diamond" ? (
            <polygon
              fill={color.background}
              points={`${centerX},${y} ${x + width},${centerY} ${centerX},${y + height} ${x},${centerY}`}
              stroke={color.text}
            />
          ) : shape === "hexagon" ? (
            <polygon
              fill={color.background}
              points={`${x + width * 0.12},${y} ${x + width * 0.88},${y} ${x + width},${centerY} ${x + width * 0.88},${y + height} ${x + width * 0.12},${y + height} ${x},${centerY}`}
              stroke={color.text}
            />
          ) : shape === "cylinder" ? (
            <path
              d={`M ${x + width * 0.1} ${y + height * 0.16} C ${x + width * 0.1} ${y} ${x + width * 0.9} ${y} ${x + width * 0.9} ${y + height * 0.16} V ${y + height * 0.84} C ${x + width * 0.9} ${y + height} ${x + width * 0.1} ${y + height} ${x + width * 0.1} ${y + height * 0.84} Z`}
              fill={color.background}
              stroke={color.text}
            />
          ) : (
            <rect
              fill={color.background}
              height={height}
              rx={shape === "pill" ? height / 2 : 8}
              width={width}
              x={x}
              y={y}
              stroke={color.text}
            />
          );

        return (
          <g key={node.id}>
            {shapeElement}
            <text
              fill={color.text}
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
              x={centerX}
              y={centerY + 3}
            >
              {node.data.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function StarterTemplatesModal({
  open,
  onImport,
  onOpenChange,
  templates,
}: StarterTemplatesModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(80vh,48rem)] overflow-hidden rounded-3xl border-surface-border bg-elevated sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Starter templates</DialogTitle>
          <DialogDescription>
            Replace the current canvas with a pre-built system design.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[calc(80vh-9rem)] overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            {templates.map((template) => (
              <article
                className="overflow-hidden rounded-2xl border border-surface-border bg-surface"
                key={template.id}
              >
                <div className="h-44 border-b border-surface-border p-2">
                  <TemplatePreview template={template} />
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-copy-primary">{template.name}</h3>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-copy-muted">
                    {template.description}
                  </p>
                  <Button
                    className="mt-4 w-full gap-2 bg-brand text-bg-base hover:bg-brand/80"
                    onClick={() => {
                      onImport(template);
                      onOpenChange(false);
                    }}
                    type="button"
                  >
                    <Download className="h-4 w-4" />
                    Import template
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
