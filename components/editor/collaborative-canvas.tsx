"use client";

import { useState } from "react";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useErrorListener,
} from "@liveblocks/react/suspense";
import { Cursors, useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ConnectionLineType,
  MarkerType,
  MiniMap,
  ReactFlowProvider,
  ReactFlow,
  SmoothStepEdge,
  type NodeAddChange,
  useReactFlow,
} from "@xyflow/react";
import "@liveblocks/react-flow/styles.css";
import "@liveblocks/react-ui/styles.css";
import "@xyflow/react/dist/style.css";

import { CanvasNodeView } from "@/components/editor/canvas-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas";

interface CollaborativeCanvasProps {
  roomId: string;
}

const SHAPE_DRAG_MIME = "application/x-ghost-ai-shape";
let nodeCounter = 0;

const nodeTypes = {
  canvasNode: CanvasNodeView,
};

const edgeTypes = {
  canvasEdge: SmoothStepEdge,
};

const defaultEdgeOptions = {
  interactionWidth: 24,
  markerEnd: {
    color: "var(--text-secondary)",
    type: MarkerType.ArrowClosed,
  },
  style: {
    stroke: "var(--text-secondary)",
    strokeWidth: 1.5,
  },
  type: "canvasEdge" as const,
};

function CanvasLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-base text-sm text-copy-muted">
      Loading canvas...
    </div>
  );
}

function CanvasError() {
  return (
    <div
      aria-live="polite"
      className="flex h-full items-center justify-center bg-base px-6 text-center"
      role="alert"
    >
      <div>
        <p className="text-sm font-medium text-copy-primary">
          Unable to connect to the shared canvas.
        </p>
        <p className="mt-2 text-sm text-copy-muted">
          Check your connection and try again.
        </p>
      </div>
    </div>
  );
}

function isNodeShape(value: unknown): value is NodeShape {
  return typeof value === "string" && NODE_SHAPES.includes(value as NodeShape);
}

function parseShapePayload(value: string): ShapeDragPayload | null {
  try {
    const parsed: unknown = JSON.parse(value);

    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    const payload = parsed as Partial<ShapeDragPayload>;
    const size = payload.size;

    if (
      !isNodeShape(payload.shape) ||
      typeof size !== "object" ||
      size === null ||
      typeof size.width !== "number" ||
      typeof size.height !== "number" ||
      size.width <= 0 ||
      size.height <= 0
    ) {
      return null;
    }

    return {
      shape: payload.shape,
      size: { width: size.width, height: size.height },
    };
  } catch {
    return null;
  }
}

function createNodeId(shape: NodeShape) {
  nodeCounter += 1;
  return `${shape}-${Date.now()}-${nodeCounter}`;
}

function SyncedCanvas() {
  return (
    <ReactFlowProvider>
      <FlowSurface />
    </ReactFlowProvider>
  );
}

function FlowSurface() {
  const { edges, nodes, onConnect, onDelete, onEdgesChange, onNodesChange } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      edges: { initial: [] },
      nodes: { initial: [] },
      suspense: true,
    });
  const { screenToFlowPosition } = useReactFlow<CanvasNode, CanvasEdge>();

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const rawPayload = event.dataTransfer.getData(SHAPE_DRAG_MIME);
    const payload = parseShapePayload(rawPayload);

    if (!payload) {
      return;
    }

    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });
    const node: CanvasNode = {
      id: createNodeId(payload.shape),
      data: {
        color: "neutral",
        label: "",
        shape: payload.shape,
      },
      position,
      style: payload.size,
      type: "canvasNode",
    };
    const change: NodeAddChange<CanvasNode> = {
      item: node,
      type: "add",
    };

    onNodesChange([change]);
  };

  const handleShapeDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    payload: ShapeDragPayload,
  ) => {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload));
  };

  return (
    <ReactFlow<CanvasNode, CanvasEdge>
      className="bg-base"
      connectionMode={ConnectionMode.Loose}
      connectionLineStyle={{
        opacity: 0.7,
        stroke: "var(--accent-primary)",
        strokeWidth: 2,
      }}
      connectionLineType={ConnectionLineType.SmoothStep}
      defaultEdgeOptions={defaultEdgeOptions}
      defaultMarkerColor="var(--text-secondary)"
      edgeTypes={edgeTypes}
      fitView
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onConnect={onConnect}
      onDelete={onDelete}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onEdgesChange={onEdgesChange}
      onNodesChange={onNodesChange}
    >
      <Background
        color="var(--border-default)"
        gap={18}
        size={1.5}
        variant={BackgroundVariant.Dots}
      />
      <MiniMap
        nodeColor="var(--accent-primary)"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
        }}
      />
      <Cursors />
      <ShapePanel onDragStart={handleShapeDragStart} />
    </ReactFlow>
  );
}

function CollaborativeRoom() {
  const [hasConnectionError, setHasConnectionError] = useState(false);

  useErrorListener((error) => {
    if (error.context.type === "ROOM_CONNECTION_ERROR") {
      setHasConnectionError(true);
    }
  });

  if (hasConnectionError) {
    return <CanvasError />;
  }

  return (
    <ClientSideSuspense fallback={<CanvasLoading />}>
      <SyncedCanvas />
    </ClientSideSuspense>
  );
}

export function CollaborativeCanvas({ roomId }: CollaborativeCanvasProps) {
  return (
    <div className="h-full w-full">
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider
          id={roomId}
          initialPresence={{ cursor: null, isThinking: false }}
        >
          <CollaborativeRoom />
        </RoomProvider>
      </LiveblocksProvider>
    </div>
  );
}
