"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useCanRedo,
  useCanUndo,
  useErrorListener,
  useRedo,
  useUndo,
} from "@liveblocks/react/suspense";
import { Cursors, useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ConnectionLineType,
  MarkerType,
  ReactFlowProvider,
  ReactFlow,
  type EdgeReplaceChange,
  type NodeAddChange,
  type NodeProps,
  type NodeReplaceChange,
  useReactFlow,
} from "@xyflow/react";
import "@liveblocks/react-flow/styles.css";
import "@liveblocks/react-ui/styles.css";
import "@xyflow/react/dist/style.css";

import { CanvasEdgeContext, CanvasEdgeView } from "@/components/editor/canvas-edge";
import { CanvasControls } from "@/components/editor/canvas-controls";
import { CanvasNodeView, ShapeSurface } from "@/components/editor/canvas-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import type { CanvasTemplate } from "@/components/editor/starter-templates";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import {
  NODE_SHAPES,
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeData,
  type NodeShape,
  type NodeColor,
  type ShapeDragPayload,
} from "@/types/canvas";

interface CollaborativeCanvasProps {
  onTemplateImported?: () => void;
  roomId: string;
  templateToImport?: CanvasTemplate | null;
}

interface DragPreviewState {
  payload: ShapeDragPayload;
  x: number;
  y: number;
}

const SHAPE_DRAG_MIME = "application/x-ghost-ai-shape";
let nodeCounter = 0;

const edgeTypes = {
  canvasEdge: CanvasEdgeView,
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
    strokeLinecap: "round" as const,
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

interface FlowSurfaceProps {
  onTemplateImported?: () => void;
  templateToImport?: CanvasTemplate | null;
}

function SyncedCanvas({ onTemplateImported, templateToImport }: FlowSurfaceProps) {
  return (
    <ReactFlowProvider>
      <FlowSurface
        onTemplateImported={onTemplateImported}
        templateToImport={templateToImport}
      />
    </ReactFlowProvider>
  );
}

function FlowSurface({ onTemplateImported, templateToImport }: FlowSurfaceProps) {
  const [dragPreview, setDragPreview] = useState<DragPreviewState | null>(
    null,
  );
  const [editingEdgeId, setEditingEdgeId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const transparentDragImageRef = useRef<HTMLDivElement | null>(null);
  const { edges, nodes, onConnect, onDelete, onEdgesChange, onNodesChange } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      edges: { initial: [] },
      nodes: { initial: [] },
      suspense: true,
    });
  const reactFlow = useReactFlow<CanvasNode, CanvasEdge>();
  const { screenToFlowPosition } = reactFlow;
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const importedTemplateIdRef = useRef<string | null>(null);

  useKeyboardShortcuts(reactFlow, undo, redo);

  const handleZoomIn = useCallback(() => {
    void reactFlow.zoomIn({ duration: 150 });
  }, [reactFlow]);

  const handleZoomOut = useCallback(() => {
    void reactFlow.zoomOut({ duration: 150 });
  }, [reactFlow]);

  const handleFitView = useCallback(() => {
    void reactFlow.fitView({ duration: 150 });
  }, [reactFlow]);

  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [edges, nodes]);

  useEffect(() => {
    if (!templateToImport) {
      importedTemplateIdRef.current = null;
      return;
    }

    if (importedTemplateIdRef.current === templateToImport.id) {
      return;
    }

    importedTemplateIdRef.current = templateToImport.id;
    onNodesChange([
      ...nodesRef.current.map((node) => ({ id: node.id, type: "remove" as const })),
      ...templateToImport.nodes.map((node) => ({
        item: {
          ...node,
          data: { ...node.data },
          position: { ...node.position },
          style: node.style ? { ...node.style } : undefined,
        },
        type: "add" as const,
      })),
    ]);
    onEdgesChange([
      ...edgesRef.current.map((edge) => ({ id: edge.id, type: "remove" as const })),
      ...templateToImport.edges.map((edge) => ({
        item: { ...edge },
        type: "add" as const,
      })),
    ]);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        void reactFlow.fitView({ duration: 200, padding: 0.2 });
      });
    });
    onTemplateImported?.();
  }, [onNodesChange, onEdgesChange, onTemplateImported, reactFlow, templateToImport]);

  const replaceNodeData = useCallback(
    (nodeId: string, dataUpdate: Partial<CanvasNodeData>) => {
      const node = nodesRef.current.find((currentNode) => currentNode.id === nodeId);

      if (!node) {
        return;
      }

      const change: NodeReplaceChange<CanvasNode> = {
        id: nodeId,
        item: {
          ...node,
          data: {
            ...node.data,
            ...dataUpdate,
          },
        },
        type: "replace",
      };

      onNodesChange([change]);
    },
    [onNodesChange],
  );

  const handleColorChange = useCallback(
    (nodeId: string, color: NodeColor) => {
      replaceNodeData(nodeId, { color });
    },
    [replaceNodeData],
  );

  const handleLabelChange = useCallback(
    (nodeId: string, label: string) => {
      replaceNodeData(nodeId, { label });
    },
    [replaceNodeData],
  );

  const handleEdgeLabelChange = useCallback(
    (edgeId: string, label: string) => {
      const edge = edgesRef.current.find((currentEdge) => currentEdge.id === edgeId);

      if (!edge) {
        return;
      }

      const change: EdgeReplaceChange<CanvasEdge> = {
        id: edgeId,
        item: {
          ...edge,
          label,
        },
        type: "replace",
      };

      onEdgesChange([change]);
    },
    [onEdgesChange],
  );

  const handleEdgeMouseEnter = useCallback(
    (_event: React.MouseEvent, edge: CanvasEdge) => {
      setHoveredEdgeId(edge.id);
    },
    [],
  );

  const handleEdgeMouseLeave = useCallback(
    (_event: React.MouseEvent, edge: CanvasEdge) => {
      setHoveredEdgeId((currentEdgeId) =>
        currentEdgeId === edge.id ? null : currentEdgeId,
      );
    },
    [],
  );

  const handleEdgeDoubleClick = useCallback(
    (_event: React.MouseEvent, edge: CanvasEdge) => {
      setEditingEdgeId(edge.id);
    },
    [],
  );

  const handleStopEdgeEditing = useCallback((edgeId: string) => {
    setEditingEdgeId((currentEdgeId) =>
      currentEdgeId === edgeId ? null : currentEdgeId,
    );
  }, []);

  const edgeContextValue = useMemo(
    () => ({
      editingEdgeId,
      hoveredEdgeId,
      onLabelChange: handleEdgeLabelChange,
      onStartEditing: setEditingEdgeId,
      onStopEditing: handleStopEdgeEditing,
    }),
    [editingEdgeId, handleEdgeLabelChange, handleStopEdgeEditing, hoveredEdgeId],
  );

  const nodeTypes = useMemo(
    () => ({
      canvasNode: (props: NodeProps<CanvasNode>) => (
        <CanvasNodeView
          {...props}
          onColorChange={handleColorChange}
          onLabelChange={handleLabelChange}
        />
      ),
    }),
    [handleColorChange, handleLabelChange],
  );

  const clearDragPreview = () => {
    setDragPreview(null);

    transparentDragImageRef.current?.remove();
    transparentDragImageRef.current = null;
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragPreview((current) =>
      current
        ? { ...current, x: event.clientX, y: event.clientY }
        : current,
    );
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    clearDragPreview();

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
    const transparentDragImage = document.createElement("div");
    transparentDragImage.style.height = "1px";
    transparentDragImage.style.opacity = "0";
    transparentDragImage.style.position = "fixed";
    transparentDragImage.style.width = "1px";
    document.body.appendChild(transparentDragImage);
    transparentDragImageRef.current = transparentDragImage;
    event.dataTransfer.setDragImage(transparentDragImage, 0, 0);
    setDragPreview({ payload, x: event.clientX, y: event.clientY });
  };

  return (
    <CanvasEdgeContext.Provider value={edgeContextValue}>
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
      onEdgeDoubleClick={handleEdgeDoubleClick}
      onEdgeMouseEnter={handleEdgeMouseEnter}
      onEdgeMouseLeave={handleEdgeMouseLeave}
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
      <Cursors />
      {dragPreview ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-20 opacity-60"
          style={{
            height: dragPreview.payload.size.height,
            left: dragPreview.x + 12,
            top: dragPreview.y + 12,
            width: dragPreview.payload.size.width,
          }}
        >
          <ShapeSurface
            color={NODE_COLORS.neutral}
            shape={dragPreview.payload.shape}
          />
        </div>
      ) : null}
      <CanvasControls
        canRedo={canRedo}
        canUndo={canUndo}
        onFitView={handleFitView}
        onRedo={redo}
        onUndo={undo}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
      />
      <ShapePanel
        onDragEnd={clearDragPreview}
        onDragStart={handleShapeDragStart}
      />
      </ReactFlow>
    </CanvasEdgeContext.Provider>
  );
}

function CollaborativeRoom({ onTemplateImported, templateToImport }: FlowSurfaceProps) {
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
      <SyncedCanvas
        onTemplateImported={onTemplateImported}
        templateToImport={templateToImport}
      />
    </ClientSideSuspense>
  );
}

export function CollaborativeCanvas({
  onTemplateImported,
  roomId,
  templateToImport,
}: CollaborativeCanvasProps) {
  return (
    <div className="h-full w-full">
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider
          id={roomId}
          initialPresence={{ cursor: null, isThinking: false }}
        >
          <CollaborativeRoom
            onTemplateImported={onTemplateImported}
            templateToImport={templateToImport}
          />
        </RoomProvider>
      </LiveblocksProvider>
    </div>
  );
}
