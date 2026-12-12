import { createGoogle } from "@ai-sdk/google";
import { generateText } from "ai";
import { mutateFlow } from "@liveblocks/react-flow/node";
import { task } from "@trigger.dev/sdk";
import { z } from "zod";

import { getLiveblocksClient } from "@/lib/liveblocks";
import {
  NODE_COLORS,
  NODE_DEFAULT_SIZES,
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
} from "@/types/canvas";
import type { CanvasCursor } from "@/types/liveblocks";
import {
  AI_COLLABORATOR_ID,
  AI_CHAT_FEED_ID,
  AI_STATUS_FEED_ID,
  type AiStatusFeedMessage,
} from "@/types/tasks";

export interface DesignAgentPayload {
  prompt: string;
  roomId: string;
}

const AI_USER_INFO = {
  avatar: "",
  color: "#6457f9",
  name: "Ghost AI",
} as const;
const PRESENCE_TTL_SECONDS = 120;

const nodeColors = [
  "neutral",
  "blue",
  "purple",
  "orange",
  "red",
  "pink",
  "green",
  "teal",
] as const;

const shapeAliases: Record<string, (typeof NODE_SHAPES)[number]> = {
  box: "rectangle",
  circle: "circle",
  database: "cylinder",
  datastore: "cylinder",
  decision: "diamond",
  external: "hexagon",
  externalsystem: "hexagon",
  gateway: "diamond",
  hexagon: "hexagon",
  pill: "pill",
  rectangle: "rectangle",
  rounded: "pill",
  roundedrect: "pill",
  roundedrectangle: "pill",
  service: "pill",
  square: "rectangle",
  storage: "cylinder",
  system: "hexagon",
};

const colorAliases: Record<string, (typeof nodeColors)[number]> = {
  amber: "orange",
  black: "neutral",
  cyan: "teal",
  dark: "neutral",
  fuchsia: "pink",
  gray: "neutral",
  grey: "neutral",
  indigo: "purple",
  lime: "green",
  magenta: "pink",
  navy: "blue",
  neutral: "neutral",
  orange: "orange",
  pink: "pink",
  purple: "purple",
  red: "red",
  teal: "teal",
  violet: "purple",
  white: "neutral",
  yellow: "orange",
};

function normalizeModelEnum(value: unknown) {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/[\s_-]+/g, "")
    : value;
}

function normalizeNodeShape(value: unknown) {
  const normalized = normalizeModelEnum(value);

  if (typeof normalized !== "string") {
    return normalized;
  }

  if (shapeAliases[normalized]) {
    return shapeAliases[normalized];
  }

  if ((NODE_SHAPES as readonly string[]).includes(normalized)) {
    return normalized;
  }

  console.warn("Gemini returned an unsupported node shape; using rectangle", {
    value: normalized,
  });
  return "rectangle";
}

function normalizeNodeColor(value: unknown) {
  const normalized = normalizeModelEnum(value);

  if (typeof normalized !== "string") {
    return normalized;
  }

  if (colorAliases[normalized]) {
    return colorAliases[normalized];
  }

  if ((nodeColors as readonly string[]).includes(normalized)) {
    return normalized;
  }

  console.warn("Gemini returned an unsupported node color; using neutral", {
    value: normalized,
  });
  return "neutral";
}

const nodeShapeSchema = z.preprocess(
  normalizeNodeShape,
  z.enum(NODE_SHAPES),
);

const nodeColorSchema = z.preprocess(
  normalizeNodeColor,
  z.enum(nodeColors),
);

const handleSchema = z.enum(["top", "right", "bottom", "left"]);
const positionSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("addNode"),
    id: z.string().min(1).max(80),
    label: z.string().min(1).max(120),
    shape: nodeShapeSchema,
    color: nodeColorSchema,
    position: positionSchema,
    width: z.number().finite().positive().optional(),
    height: z.number().finite().positive().optional(),
  }),
  z.object({
    type: z.literal("moveNode"),
    nodeId: z.string().min(1).max(80),
    position: positionSchema,
  }),
  z.object({
    type: z.literal("resizeNode"),
    nodeId: z.string().min(1).max(80),
    width: z.number().finite().positive(),
    height: z.number().finite().positive(),
  }),
  z.object({
    type: z.literal("updateNode"),
    nodeId: z.string().min(1).max(80),
    label: z.string().min(1).max(120).optional(),
    color: nodeColorSchema.optional(),
    shape: nodeShapeSchema.optional(),
  }),
  z.object({
    type: z.literal("deleteNode"),
    nodeId: z.string().min(1).max(80),
  }),
  z.object({
    type: z.literal("addEdge"),
    id: z.string().min(1).max(100),
    source: z.string().min(1).max(80),
    target: z.string().min(1).max(80),
    sourceHandle: handleSchema.optional(),
    targetHandle: handleSchema.optional(),
    label: z.string().max(120).optional(),
  }),
  z.object({
    type: z.literal("deleteEdge"),
    edgeId: z.string().min(1).max(100),
  }),
]);

const designPlanSchema = z.object({
  actions: z.array(actionSchema).max(100),
});

type DesignAction = z.infer<typeof actionSchema>;
type DesignPlan = z.infer<typeof designPlanSchema>;

type JsonRecord = Record<string, unknown>;

const actionTypeAliases: Record<string, string> = {
  addedge: "addEdge",
  addedgeaction: "addEdge",
  addnode: "addNode",
  addconnection: "addEdge",
  change: "updateNode",
  changenode: "updateNode",
  changenodeposition: "moveNode",
  changenodesize: "resizeNode",
  connect: "addEdge",
  connectnodes: "addEdge",
  createconnection: "addEdge",
  createedge: "addEdge",
  createnode: "addNode",
  deleteedge: "deleteEdge",
  deletenode: "deleteNode",
  edgeadd: "addEdge",
  edgecreate: "addEdge",
  edgedelete: "deleteEdge",
  editnode: "updateNode",
  insertedge: "addEdge",
  insertnode: "addNode",
  modify: "updateNode",
  modifynode: "updateNode",
  move: "moveNode",
  movenode: "moveNode",
  newedge: "addEdge",
  newnode: "addNode",
  nodeadd: "addNode",
  nodecreate: "addNode",
  nodedelete: "deleteNode",
  nodemove: "moveNode",
  nodeposition: "moveNode",
  nodesize: "resizeNode",
  nodeupdate: "updateNode",
  removeedge: "deleteEdge",
  removenode: "deleteNode",
  reposition: "moveNode",
  repositionnode: "moveNode",
  resize: "resizeNode",
  resizenode: "resizeNode",
  sizenode: "resizeNode",
  update: "updateNode",
  updatenode: "updateNode",
};

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstDefined(record: JsonRecord, ...keys: string[]) {
  return keys.map((key) => record[key]).find((value) => value !== undefined);
}

function normalizeNumber(value: unknown) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : value;
  }

  return value;
}

function normalizePositionOutput(value: unknown): unknown {
  if (Array.isArray(value) && value.length >= 2) {
    return { x: normalizeNumber(value[0]), y: normalizeNumber(value[1]) };
  }

  if (!isJsonRecord(value)) {
    return value;
  }

  return {
    ...value,
    x: normalizeNumber(value.x),
    y: normalizeNumber(value.y),
  };
}

function normalizeActionType(value: unknown) {
  const normalized = normalizeModelEnum(value);

  if (typeof normalized !== "string") {
    return value;
  }

  return actionTypeAliases[normalized] ?? value;
}

function inferActionType(value: unknown, action: JsonRecord) {
  const normalized = normalizeModelEnum(value);

  if (typeof normalized !== "string") {
    return value;
  }

  const hasEdgeEndpoints =
    firstDefined(action, "source", "sourceNode", "sourceId", "from") !==
      undefined ||
    firstDefined(action, "target", "targetNode", "targetId", "to") !==
      undefined;
  const hasEdgeId =
    firstDefined(action, "edgeId", "edge_id") !== undefined ||
    (firstDefined(action, "id") !== undefined && hasEdgeEndpoints);
  const hasNodeId =
    firstDefined(action, "nodeId", "node_id") !== undefined ||
    (firstDefined(action, "id") !== undefined && !hasEdgeEndpoints);

  if (["add", "create", "insert", "new"].includes(normalized)) {
    return hasEdgeEndpoints ? "addEdge" : "addNode";
  }

  if (["delete", "remove"].includes(normalized)) {
    return hasEdgeId ? "deleteEdge" : "deleteNode";
  }

  if (["node"].includes(normalized)) {
    return hasNodeId && firstDefined(action, "position", "pos")
      ? "moveNode"
      : "addNode";
  }

  if (["edge", "link", "connection"].includes(normalized)) {
    return "addEdge";
  }

  return value;
}

function normalizeActionOutput(value: unknown): unknown {
  if (!isJsonRecord(value)) {
    return value;
  }

  const rawType = firstDefined(value, "type", "action", "operation", "op");
  const type = normalizeActionType(rawType);
  const inferredType = inferActionType(type, value);
  const nestedDetails =
    inferredType === "addNode" && isJsonRecord(value.node)
      ? value.node
      : inferredType === "addEdge" && isJsonRecord(value.edge)
        ? value.edge
        : {};
  const action: JsonRecord = { ...nestedDetails, ...value, type: inferredType };

  switch (inferredType) {
    case "addNode": {
      const rawPosition = firstDefined(
        action,
        "position",
        "pos",
        "coordinates",
      );
      const position =
        rawPosition ??
        (action.x !== undefined && action.y !== undefined
          ? { x: action.x, y: action.y }
          : rawPosition);
      const rawSize = isJsonRecord(action.size) ? action.size : {};

      return {
        ...action,
        color: firstDefined(action, "color", "nodeColor"),
        id: firstDefined(action, "id", "nodeId", "node_id"),
        label: firstDefined(action, "label", "name", "title"),
        position: normalizePositionOutput(position),
        shape: firstDefined(action, "shape", "nodeShape"),
        width: normalizeNumber(firstDefined(action, "width") ?? rawSize.width),
        height: normalizeNumber(
          firstDefined(action, "height") ?? rawSize.height,
        ),
      };
    }
    case "moveNode":
      return {
        ...action,
        nodeId: firstDefined(action, "nodeId", "node_id", "id"),
        position: normalizePositionOutput(
          firstDefined(action, "position", "pos", "coordinates") ??
            (action.x !== undefined && action.y !== undefined
              ? { x: action.x, y: action.y }
              : undefined),
        ),
      };
    case "resizeNode": {
      const rawSize = isJsonRecord(action.size) ? action.size : {};

      return {
        ...action,
        height: normalizeNumber(
          firstDefined(action, "height") ?? rawSize.height,
        ),
        nodeId: firstDefined(action, "nodeId", "node_id", "id"),
        width: normalizeNumber(firstDefined(action, "width") ?? rawSize.width),
      };
    }
    case "updateNode":
      return {
        ...action,
        color: firstDefined(action, "color", "nodeColor"),
        label: firstDefined(action, "label", "name", "title"),
        nodeId: firstDefined(action, "nodeId", "node_id", "id"),
        shape: firstDefined(action, "shape", "nodeShape"),
      };
    case "deleteNode":
      return {
        ...action,
        nodeId: firstDefined(action, "nodeId", "node_id", "id"),
      };
    case "addEdge":
      return {
        ...action,
        id: firstDefined(action, "id", "edgeId", "edge_id"),
        label: firstDefined(action, "label", "name", "title"),
        source: firstDefined(
          action,
          "source",
          "sourceNode",
          "sourceId",
          "from",
        ),
        sourceHandle: firstDefined(action, "sourceHandle", "source_handle"),
        target: firstDefined(
          action,
          "target",
          "targetNode",
          "targetId",
          "to",
        ),
        targetHandle: firstDefined(action, "targetHandle", "target_handle"),
      };
    case "deleteEdge":
      return {
        ...action,
        edgeId: firstDefined(action, "edgeId", "edge_id", "id"),
      };
    default:
      return action;
  }
}

function normalizeDesignPlanOutput(value: unknown): unknown {
  let parsedValue = value;

  if (typeof parsedValue === "string") {
    try {
      parsedValue = JSON.parse(parsedValue) as unknown;
    } catch {
      return value;
    }
  }

  if (!isJsonRecord(parsedValue)) {
    return parsedValue;
  }

  const rawActions = Array.isArray(parsedValue.actions)
    ? parsedValue.actions
    : Array.isArray(parsedValue.plan)
      ? parsedValue.plan
      : undefined;

  if (!rawActions) {
    return parsedValue;
  }

  return {
    ...parsedValue,
    actions: rawActions.map(normalizeActionOutput),
  };
}

function extractJsonObject(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  return start >= 0 && end > start ? text.slice(start, end + 1) : null;
}

function repairCommonJsonErrors(json: string) {
  return json
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/(:\s*-?\d+(?:\.\d+)?)[ \t]*"(?=\s*[,}])/g, "$1")
    .replace(/,\s*([}\]])/g, "$1");
}

function parseDesignPlanText(text: string) {
  const json = extractJsonObject(text);

  if (!json) {
    throw new Error("Gemini did not return a JSON design plan.");
  }

  const candidates = [json, repairCommonJsonErrors(json)];
  let lastError: unknown;

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as unknown;
    } catch (error) {
      lastError = error;
    }
  }

  const message = lastError instanceof Error ? lastError.message : "unknown JSON error";
  throw new Error(`Gemini returned malformed design JSON: ${message}`);
}

const googleProvider = createGoogle({
  apiKey:
    process.env.GEMINI_API_KEY ??
    process.env.GOOGLE_AI_API_KEY ??
    process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

function normalizePosition(position: CanvasCursor) {
  return {
    x: clamp(Math.round(position.x), -5000, 5000),
    y: clamp(Math.round(position.y), -5000, 5000),
  };
}

function normalizeSize(width: number, height: number) {
  return {
    height: clamp(Math.round(height), 48, 640),
    width: clamp(Math.round(width), 80, 640),
  };
}

function getCanvasCursor(nodes: readonly CanvasNode[]): CanvasCursor {
  const firstNode = nodes[0];

  return firstNode ? normalizePosition(firstNode.position) : { x: 0, y: 0 };
}

function createUniqueNodeId(rawId: string, usedIds: Set<string>, index: number) {
  const baseId = rawId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 60) || "node";
  let id = baseId;
  let suffix = 1;

  while (usedIds.has(id)) {
    id = `${baseId}-${index + suffix}`;
    suffix += 1;
  }

  usedIds.add(id);
  return id;
}

function getNodeColor(color: NodeColor) {
  return NODE_COLORS[color] ? color : "neutral";
}

async function publishStatus(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
  message: string,
) {
  try {
    await liveblocks.getFeed({ roomId, feedId: AI_STATUS_FEED_ID });
  } catch {
    try {
      await liveblocks.createFeed({
        feedId: AI_STATUS_FEED_ID,
        metadata: { name: "AI status" },
        roomId,
      });
    } catch {
      await liveblocks.getFeed({ roomId, feedId: AI_STATUS_FEED_ID });
    }
  }

  const data: AiStatusFeedMessage = { text: message };

  await liveblocks.createFeedMessage({
    data,
    feedId: AI_STATUS_FEED_ID,
    roomId,
  });
}

async function publishChatMessage(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
  runId: string,
  content: string,
) {
  try {
    await liveblocks.getFeed({ roomId, feedId: AI_CHAT_FEED_ID });
  } catch {
    try {
      await liveblocks.createFeed({
        feedId: AI_CHAT_FEED_ID,
        metadata: { name: "AI chat" },
        roomId,
      });
    } catch {
      await liveblocks.getFeed({ roomId, feedId: AI_CHAT_FEED_ID });
    }
  }

  await liveblocks.createFeedMessage({
    data: {
      content,
      role: "assistant",
      runId,
      sender: "Ghost AI",
      timestamp: new Date().toISOString(),
    },
    feedId: AI_CHAT_FEED_ID,
    roomId,
  });
}

async function setAiPresence(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
  cursor: CanvasCursor,
  thinking: boolean,
) {
  await liveblocks.setPresence(roomId, {
    data: { cursor, thinking },
    ttl: PRESENCE_TTL_SECONDS,
    userId: AI_COLLABORATOR_ID,
    userInfo: AI_USER_INFO,
  });
}

async function clearAiPresence(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
) {
  await liveblocks.setPresence(roomId, {
    data: { cursor: null, thinking: false },
    ttl: 2,
    userId: AI_COLLABORATOR_ID,
    userInfo: AI_USER_INFO,
  });
}

async function readCanvas(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
) {
  let snapshot: { nodes: CanvasNode[]; edges: CanvasEdge[] } = {
    edges: [],
    nodes: [],
  };

  await mutateFlow<CanvasNode, CanvasEdge>(
    { client: liveblocks, roomId },
    (flow) => {
      const canvas = flow.toJSON();
      snapshot = {
        edges: [...canvas.edges],
        nodes: [...canvas.nodes],
      };
    },
  );

  return snapshot;
}

function buildPlanningPrompt(
  prompt: string,
  snapshot: { nodes: CanvasNode[]; edges: CanvasEdge[] },
) {
  return `User request:
${prompt}

Current canvas JSON:
${JSON.stringify(snapshot)}

Return only valid JSON in this shape: {"actions":[...]}.
Each action must use exactly one of these canonical type values: addNode {id,label,shape,color,position,width?,height?}, moveNode {nodeId,position}, resizeNode {nodeId,width,height}, updateNode {nodeId,label?,color?,shape?}, deleteNode {nodeId}, addEdge {id,source,target,sourceHandle?,targetHandle?,label?}, or deleteEdge {edgeId}. The type field is the action discriminator; never call it action, operation, or op, and never use snake_case or aliases. Positions are objects with numeric x and y. Handles are top, right, bottom, or left. Include only the fields needed for that action and no markdown.

Preserve existing node and edge IDs when moving, resizing, updating, or deleting them. New node IDs must be short and unique. Shape and color values must be copied exactly from the supported lists; do not use aliases such as rounded, roundedRectangle, gray, or cyan. Prefer a readable left-to-right layout with at least 80px between node bounds and keep positions within a 5000x5000 canvas. Add edges only between nodes that exist or are added earlier in the action list.`;
}

async function planDesign(
  prompt: string,
  snapshot: { nodes: CanvasNode[]; edges: CanvasEdge[] },
) {
  const model = googleProvider("gemini-3.5-flash-lite");
  const system =
    "You are Ghost AI, a system architecture canvas agent. Translate a user request into safe, deterministic React Flow mutations. Return one complete JSON object only. Never use markdown fences, commentary, trailing commas, or unquoted numeric values. Never invent unsupported node shapes or colors, never add commentary outside the structured action plan, and do not remove existing content unless the user asks.";
  const { text } = await generateText({
    model,
    maxOutputTokens: 8192,
    temperature: 0.2,
    system,
    prompt: buildPlanningPrompt(prompt, snapshot),
  });

  let parsedJson: unknown;

  try {
    parsedJson = parseDesignPlanText(text);
  } catch (parseError) {
    const parseMessage =
      parseError instanceof Error ? parseError.message : "unknown JSON error";

    console.warn("Gemini returned malformed design JSON; requesting one repair pass", {
      error: parseMessage,
    });

    const repaired = await generateText({
      model,
      maxOutputTokens: 8192,
      temperature: 0,
      system:
        "You repair malformed Ghost AI design plans. Return only one complete valid JSON object in the requested action-plan format. Do not explain the repair, use markdown, add trailing commas, or change the user's requested design.",
      prompt: `The previous model response could not be parsed as JSON. Return a corrected complete design plan using the exact contract below.

${buildPlanningPrompt(prompt, snapshot)}

Previous response to repair:
${text.slice(0, 30000)}`,
    });

    parsedJson = parseDesignPlanText(repaired.text);
  }

  const normalizedOutput = normalizeDesignPlanOutput(parsedJson);
  const parsedPlan = designPlanSchema.safeParse(normalizedOutput);

  if (!parsedPlan.success) {
    const firstIssue = parsedPlan.error.issues[0];
    const issuePath = firstIssue?.path.join(".") || "actions";
    const issueMessage = firstIssue?.message || "unknown validation error";

    console.error("Gemini returned an invalid design action plan", {
      issue: `${issuePath}: ${issueMessage}`,
      issueCount: parsedPlan.error.issues.length,
    });

    throw new Error(
      `Gemini returned an invalid design action plan (${issuePath}: ${issueMessage}).`,
    );
  }

  return parsedPlan.data as DesignPlan;
}

async function applyDesignPlan(
  liveblocks: ReturnType<typeof getLiveblocksClient>,
  roomId: string,
  actions: DesignAction[],
) {
  await mutateFlow<CanvasNode, CanvasEdge>(
    { client: liveblocks, roomId },
    (flow) => {
      const usedNodeIds = new Set(flow.nodes.map((node) => node.id));
      const nodeIdMap = new Map<string, string>();

      actions.forEach((action, index) => {
        if (action.type === "addNode") {
          nodeIdMap.set(
            action.id,
            createUniqueNodeId(action.id, usedNodeIds, index),
          );
        }
      });

      const resolveNodeId = (nodeId: string) => nodeIdMap.get(nodeId) ?? nodeId;

      actions.forEach((action) => {
        switch (action.type) {
          case "addNode": {
            const size = normalizeSize(
              action.width ?? NODE_DEFAULT_SIZES[action.shape].width,
              action.height ?? NODE_DEFAULT_SIZES[action.shape].height,
            );
            const node: CanvasNode = {
              id: resolveNodeId(action.id),
              data: {
                color: getNodeColor(action.color),
                label: action.label.trim(),
                shape: action.shape,
              },
              position: normalizePosition(action.position),
              style: size,
              type: "canvasNode",
            };

            flow.addNode(node);
            break;
          }
          case "moveNode":
            flow.updateNode(resolveNodeId(action.nodeId), {
              position: normalizePosition(action.position),
            });
            break;
          case "resizeNode":
            flow.updateNode(resolveNodeId(action.nodeId), (node) => ({
              ...node,
              style: {
                ...(node.style ?? {}),
                ...normalizeSize(action.width, action.height),
              },
            }));
            break;
          case "updateNode":
            flow.updateNodeData(resolveNodeId(action.nodeId), {
              ...(action.label === undefined ? {} : { label: action.label.trim() }),
              ...(action.color === undefined
                ? {}
                : { color: getNodeColor(action.color) }),
              ...(action.shape === undefined ? {} : { shape: action.shape }),
            });
            break;
          case "deleteNode": {
            const nodeId = resolveNodeId(action.nodeId);
            flow.removeNode(nodeId);
            flow.removeEdges(
              flow.edges
                .filter((edge) => edge.source === nodeId || edge.target === nodeId)
                .map((edge) => edge.id),
            );
            break;
          }
          case "addEdge": {
            const source = resolveNodeId(action.source);
            const target = resolveNodeId(action.target);

            if (!flow.getNode(source) || !flow.getNode(target)) {
              break;
            }

            flow.addEdge({
              id: action.id,
              label: action.label?.trim() || undefined,
              source,
              sourceHandle: action.sourceHandle,
              target,
              targetHandle: action.targetHandle,
              type: "canvasEdge",
            });
            break;
          }
          case "deleteEdge":
            flow.removeEdge(action.edgeId);
            break;
        }
      });
    },
  );
}

export const designAgent = task({
  id: "design-agent",
  run: async (payload: DesignAgentPayload, { ctx }) => {
    const runId = ctx.run.id;
    const liveblocks = getLiveblocksClient();
    let snapshot: { nodes: CanvasNode[]; edges: CanvasEdge[] } = {
      edges: [],
      nodes: [],
    };
    let initialCursor: CanvasCursor = { x: 0, y: 0 };

    try {
      snapshot = await readCanvas(liveblocks, payload.roomId);
      initialCursor = getCanvasCursor(snapshot.nodes);
      await setAiPresence(liveblocks, payload.roomId, initialCursor, true);
      await publishStatus(
        liveblocks,
        payload.roomId,
        "Ghost AI is reviewing your architecture request.",
      );

      await publishStatus(
        liveblocks,
        payload.roomId,
        "Ghost AI is translating the request into canvas changes.",
      );

      const plan = await planDesign(payload.prompt, snapshot);
      await publishStatus(
        liveblocks,
        payload.roomId,
        `Ghost AI is applying ${plan.actions.length} canvas change${plan.actions.length === 1 ? "" : "s"}.`,
      );
      await applyDesignPlan(liveblocks, payload.roomId, plan.actions);

      await publishStatus(
        liveblocks,
        payload.roomId,
        "Ghost AI completed the design update.",
      );

      try {
        await publishChatMessage(
          liveblocks,
          payload.roomId,
          runId,
          "Ghost AI completed the design update.",
        );
      } catch (chatError) {
        console.error("Could not publish design agent completion message", {
          error: chatError instanceof Error ? chatError.message : "Unknown error",
          runId,
        });
      }

      return { actionCount: plan.actions.length, runId };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown design agent error";

      try {
        await publishStatus(
          liveblocks,
          payload.roomId,
          "Ghost AI could not complete the design update.",
        );
      } catch (statusError) {
        console.error("Could not publish design agent error status", statusError);
      }

      try {
        await publishChatMessage(
          liveblocks,
          payload.roomId,
          runId,
          "Ghost AI could not complete the design update.",
        );
      } catch (chatError) {
        console.error("Could not publish design agent error message", {
          error: chatError instanceof Error ? chatError.message : "Unknown error",
          runId,
        });
      }

      console.error("Design agent failed", { error: message, runId });
      throw error;
    } finally {
      try {
        await clearAiPresence(liveblocks, payload.roomId);
      } catch (presenceError) {
        console.error("Could not clear design agent presence", presenceError);
      }
    }
  },
});
