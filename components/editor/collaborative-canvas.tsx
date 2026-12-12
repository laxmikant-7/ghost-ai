"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ClientSideSuspense,
  useCanRedo,
  useCanUndo,
  useErrorListener,
  useRedo,
  useUndo,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ConnectionLineType,
  MarkerType,
  ReactFlowProvider,
  ReactFlow,
  SelectionMode,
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
import { CanvasPresence } from "@/components/editor/canvas-presence";
import { ShapePanel } from "@/components/editor/shape-panel";
import type { CanvasTemplate } from "@/components/editor/starter-templates";
import { useCanvasAutosave, type CanvasSaveStatus } from "@/hooks/use-canvas-autosave";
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
  isCanvasSnapshot,
} from "@/types/canvas";

interface CollaborativeCanvasProps {
  canEdit: boolean;
  onGraphChange?: (graph: { edges: CanvasEdge[]; nodes: CanvasNode[] }) => void;
  onTemplateImported?: () => void;
  onSaveStatus?: (status: CanvasSaveStatus) => void;
  projectId: string;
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
  canEdit: boolean;
  onGraphChange?: (graph: { edges: CanvasEdge[]; nodes: CanvasNode[] }) => void;
  onTemplateImported?: () => void;
  onSaveStatus?: (status: CanvasSaveStatus) => void;
  projectId: string;
  templateToImport?: CanvasTemplate | null;
}

function SyncedCanvas({
  canEdit,
  onGraphChange,
  onSaveStatus,
  onTemplateImported,
  projectId,
  templateToImport,
}: FlowSurfaceProps) {
  return (
    <ReactFlowProvider>
      <FlowSurface
        canEdit={canEdit}
        onGraphChange={onGraphChange}
        onSaveStatus={onSaveStatus}
        onTemplateImported={onTemplateImported}
        projectId={projectId}
        templateToImport={templateToImport}
      />
    </ReactFlowProvider>
  );
}

function FlowSurface({
  canEdit,
  onGraphChange,
  onSaveStatus,
  onTemplateImported,
  projectId,
  templateToImport,
}: FlowSurfaceProps) {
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
  const flowContainerRef = useRef<HTMLDivElement>(null);
  const undo = useUndo();
  const redo = useRedo();
  const updateMyPresence = useUpdateMyPresence();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const importedTemplateIdRef = useRef<string | null>(null);
  const savedCanvasLoadAttemptedRef = useRef(false);
  const [isCanvasLoadComplete, setIsCanvasLoadComplete] = useState(false);
  const saveStatus = useCanvasAutosave({
    edges,
    enabled: canEdit && isCanvasLoadComplete,
    nodes,
    projectId,
  });

  useKeyboardShortcuts(reactFlow, undo, redo, canEdit);

  const handleNodesChange = useCallback(
    (changes: Parameters<typeof onNodesChange>[0]) => {
      onNodesChange(
        canEdit ? changes : changes.filter((change) => change.type === "select"),
      );
    },
    [canEdit, onNodesChange],
  );

  const handleEdgesChange = useCallback(
    (changes: Parameters<typeof onEdgesChange>[0]) => {
      onEdgesChange(
        canEdit ? changes : changes.filter((change) => change.type === "select"),
      );
    },
    [canEdit, onEdgesChange],
  );

  const handleZoomIn = useCallback(() => {
    void reactFlow.zoomIn({ duration: 150 });
  }, [reactFlow]);

  const handleZoomOut = useCallback(() => {
    void reactFlow.zoomOut({ duration: 150 });
  }, [reactFlow]);

  const handleFitView = useCallback(() => {
    void reactFlow.fitView({ duration: 150 });
  }, [reactFlow]);

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<Element>) => {
      if (!canEdit) {
        return;
      }

      updateMyPresence({
        cursor: reactFlow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        }),
      });
    },
    [canEdit, reactFlow, updateMyPresence],
  );

  const handleMouseLeave = useCallback(() => {
    updateMyPresence({ cursor: null });
  }, [updateMyPresence]);

  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [edges, nodes]);

  useEffect(() => {
    onGraphChange?.({ edges, nodes });
  }, [edges, nodes, onGraphChange]);

  useEffect(() => {
    onSaveStatus?.(saveStatus);
  }, [onSaveStatus, saveStatus]);

  useEffect(() => {
    if (savedCanvasLoadAttemptedRef.current) {
      return;
    }

    if (nodes.length > 0 || edges.length > 0) {
      savedCanvasLoadAttemptedRef.current = true;
      queueMicrotask(() => setIsCanvasLoadComplete(true));
      return;
    }

    savedCanvasLoadAttemptedRef.current = true;
    const controller = new AbortController();

    void fetch(`/api/projects/${projectId}/canvas`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404) {
          return null;
        }

        if (!response.ok) {
          throw new Error("Saved canvas could not be loaded");
        }

        return (await response.json()) as unknown;
      })
      .then((value) => {
        if (
          value === null ||
          nodesRef.current.length > 0 ||
          edgesRef.current.length > 0
        ) {
          return;
        }

        if (!isCanvasSnapshot(value)) {
          throw new Error("Saved canvas has an invalid shape");
        }

        onNodesChange(
          value.nodes.map((node) => ({
            item: {
              ...node,
              data: { ...node.data },
              position: { ...node.position },
              style: node.style ? { ...node.style } : undefined,
            },
            type: "add" as const,
          })),
        );
        onEdgesChange(
          value.edges.map((edge) => ({
            item: { ...edge },
            type: "add" as const,
          })),
        );
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Saved canvas could not be loaded", error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsCanvasLoadComplete(true);
        }
      });

    return () => controller.abort();
  }, [edges.length, nodes.length, onEdgesChange, onNodesChange, projectId]);

  useEffect(() => {
    if (!canEdit) {
      return;
    }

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
  }, [canEdit, onNodesChange, onEdgesChange, onTemplateImported, reactFlow, templateToImport]);

  const replaceNodeData = useCallback(
    (nodeId: string, dataUpdate: Partial<CanvasNodeData>) => {
      if (!canEdit) {
        return;
      }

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
    [canEdit, onNodesChange],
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
      if (!canEdit) {
        return;
      }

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
    [canEdit, onEdgesChange],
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
      if (!canEdit) {
        return;
      }

      setEditingEdgeId(edge.id);
    },
    [canEdit],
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
      onStartEditing: canEdit ? setEditingEdgeId : () => undefined,
      onStopEditing: handleStopEdgeEditing,
    }),
    [canEdit, editingEdgeId, handleEdgeLabelChange, handleStopEdgeEditing, hoveredEdgeId],
  );

  const nodeTypes = useMemo(
    () => ({
      canvasNode: (props: NodeProps<CanvasNode>) => (
        <CanvasNodeView
          {...props}
          canEdit={canEdit}
          onColorChange={handleColorChange}
          onLabelChange={handleLabelChange}
        />
      ),
    }),
    [canEdit, handleColorChange, handleLabelChange],
  );

  const clearDragPreview = () => {
    setDragPreview(null);

    transparentDragImageRef.current?.remove();
    transparentDragImageRef.current = null;
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    if (!canEdit) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragPreview((current) =>
      current
        ? { ...current, x: event.clientX, y: event.clientY }
        : current,
    );
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    if (!canEdit) {
      return;
    }

    event.preventDefault();
    clearDragPreview();

    const rawPayload = event.dataTransfer.getData(SHAPE_DRAG_MIME);
    const payload = parseShapePayload(rawPayload);

    if (!payload) {
      return;
    }

    addShapeAtScreenPosition(payload, { x: event.clientX, y: event.clientY });
  };

  const addShapeAtScreenPosition = useCallback(
    (payload: ShapeDragPayload, screenPosition: { x: number; y: number }) => {
      const position = screenToFlowPosition(screenPosition);
      const node: CanvasNode = {
        id: createNodeId(payload.shape),
        data: {
          color: "neutral",
          label: "",
          shape: payload.shape,
        },
        position: {
          x: position.x - payload.size.width / 2,
          y: position.y - payload.size.height / 2,
        },
        style: payload.size,
        type: "canvasNode",
      };
      const change: NodeAddChange<CanvasNode> = {
        item: node,
        type: "add",
      };

      onNodesChange([change]);
    },
    [onNodesChange, screenToFlowPosition],
  );

  const handleSelectShape = useCallback(
    (payload: ShapeDragPayload) => {
      const bounds = flowContainerRef.current?.getBoundingClientRect();

      if (!bounds) {
        return;
      }

      addShapeAtScreenPosition(payload, {
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      });
    },
    [addShapeAtScreenPosition],
  );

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
      <div className="h-full w-full" ref={flowContainerRef}>
      <ReactFlow<CanvasNode, CanvasEdge>
       className="workspace-grid"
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
      multiSelectionKeyCode="Shift"
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      deleteKeyCode={canEdit ? ["Backspace", "Delete"] : null}
      nodesConnectable={canEdit}
      nodesDraggable={canEdit}
      onConnect={canEdit ? onConnect : undefined}
      onDelete={canEdit ? onDelete : undefined}
      onDragOver={handleDragOver}
      onEdgeDoubleClick={handleEdgeDoubleClick}
      onEdgeMouseEnter={handleEdgeMouseEnter}
      onEdgeMouseLeave={handleEdgeMouseLeave}
      onDrop={handleDrop}
      onEdgesChange={handleEdgesChange}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onNodesChange={handleNodesChange}
      selectionKeyCode="Shift"
      selectionMode={SelectionMode.Partial}
    >
      <Background
        color="var(--border-default)"
        gap={18}
        size={1.5}
        variant={BackgroundVariant.Dots}
      />
      <CanvasPresence />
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
        canRedo={canEdit && canRedo}
        canUndo={canEdit && canUndo}
        onFitView={handleFitView}
        onRedo={canEdit ? redo : () => undefined}
        onUndo={canEdit ? undo : () => undefined}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
      />
      {canEdit ? (
        <ShapePanel
          onDragEnd={clearDragPreview}
          onDragStart={handleShapeDragStart}
          onSelectShape={handleSelectShape}
        />
      ) : null}
      </ReactFlow>
      </div>
    </CanvasEdgeContext.Provider>
  );
}

function CollaborativeRoom({
  canEdit,
  onGraphChange,
  onSaveStatus,
  onTemplateImported,
  projectId,
  templateToImport,
}: FlowSurfaceProps) {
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
        canEdit={canEdit}
        onGraphChange={onGraphChange}
        onSaveStatus={onSaveStatus}
        onTemplateImported={onTemplateImported}
        projectId={projectId}
        templateToImport={templateToImport}
      />
    </ClientSideSuspense>
  );
}

export function CollaborativeCanvas({
  canEdit,
  onGraphChange,
  onSaveStatus,
  onTemplateImported,
  projectId,
  templateToImport,
}: CollaborativeCanvasProps) {
  return (
    <div className="h-full w-full">
      <CollaborativeRoom
        canEdit={canEdit}
        onGraphChange={onGraphChange}
        onSaveStatus={onSaveStatus}
        onTemplateImported={onTemplateImported}
        projectId={projectId}
        templateToImport={templateToImport}
      />
    </div>
  );
}
