import type { Edge, Node } from "@xyflow/react";

export const NODE_COLORS = {
  neutral: { background: "#1f1f1f", text: "#ededed" },
  blue: { background: "#10233d", text: "#52a8ff" },
  purple: { background: "#2e1938", text: "#bf7af0" },
  orange: { background: "#331b00", text: "#ff990a" },
  red: { background: "#3c1618", text: "#ff6166" },
  pink: { background: "#3a1726", text: "#f75f8f" },
  green: { background: "#0f2e18", text: "#62c073" },
  teal: { background: "#062822", text: "#0ac7b4" },
} as const;

export type NodeColor = keyof typeof NODE_COLORS;

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const;

export type NodeShape = (typeof NODE_SHAPES)[number];

export interface CanvasNodeSize {
  width: number;
  height: number;
}

export const NODE_DEFAULT_SIZES: Record<NodeShape, CanvasNodeSize> = {
  rectangle: { width: 180, height: 96 },
  diamond: { width: 220, height: 140 },
  circle: { width: 112, height: 112 },
  pill: { width: 180, height: 80 },
  cylinder: { width: 180, height: 108 },
  hexagon: { width: 200, height: 120 },
};

export interface ShapeDragPayload {
  shape: NodeShape;
  size: CanvasNodeSize;
}

export interface CanvasNodeData extends Record<string, unknown> {
  label: string;
  color: NodeColor;
  shape: NodeShape;
}

export type CanvasNode = Node<CanvasNodeData, "canvasNode">;
export type CanvasEdge = Edge<Record<string, never>, "canvasEdge"> & {
  label?: string;
};
