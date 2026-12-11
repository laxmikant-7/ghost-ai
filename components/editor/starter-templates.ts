import {
  NODE_DEFAULT_SIZES,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas";

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

function createTemplateNode(
  id: string,
  label: string,
  shape: NodeShape,
  color: NodeColor,
  x: number,
  y: number,
): CanvasNode {
  return {
    id,
    data: { color, label, shape },
    position: { x, y },
    style: NODE_DEFAULT_SIZES[shape],
    type: "canvasNode",
  };
}

function createTemplateEdge(
  id: string,
  source: string,
  target: string,
  sourceHandle: string,
  targetHandle: string,
): CanvasEdge {
  return {
    id,
    source,
    sourceHandle,
    target,
    targetHandle,
    type: "canvasEdge",
  };
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description: "An API gateway routes requests to independently deployable services and their data stores.",
    nodes: [
      createTemplateNode("gateway", "API Gateway", "hexagon", "orange", 0, 170),
      createTemplateNode("users", "User Service", "pill", "blue", 300, 40),
      createTemplateNode("orders", "Order Service", "pill", "purple", 300, 220),
      createTemplateNode("user-db", "User DB", "cylinder", "green", 620, 10),
      createTemplateNode("order-db", "Order DB", "cylinder", "teal", 620, 250),
    ],
    edges: [
      createTemplateEdge("gateway-users", "gateway", "users", "right", "left"),
      createTemplateEdge("gateway-orders", "gateway", "orders", "right", "left"),
      createTemplateEdge("users-db", "users", "user-db", "right", "left"),
      createTemplateEdge("orders-db", "orders", "order-db", "right", "left"),
    ],
  },
  {
    id: "ci-cd-pipeline",
    name: "CI/CD Pipeline",
    description: "A continuous delivery path from source control through validation and deployment to production.",
    nodes: [
      createTemplateNode("source", "Source", "circle", "purple", 0, 110),
      createTemplateNode("build", "Build", "pill", "blue", 220, 110),
      createTemplateNode("tests", "Tests", "diamond", "orange", 440, 80),
      createTemplateNode("deploy", "Deploy", "pill", "teal", 720, 110),
      createTemplateNode("production", "Production", "hexagon", "green", 940, 90),
    ],
    edges: [
      createTemplateEdge("source-build", "source", "build", "right", "left"),
      createTemplateEdge("build-tests", "build", "tests", "right", "left"),
      createTemplateEdge("tests-deploy", "tests", "deploy", "right", "left"),
      createTemplateEdge("deploy-production", "deploy", "production", "right", "left"),
    ],
  },
  {
    id: "event-driven-system",
    name: "Event-Driven System",
    description: "Producers publish to a shared event bus while consumers process events independently.",
    nodes: [
      createTemplateNode("web-app", "Web App", "pill", "blue", 0, 80),
      createTemplateNode("worker", "Worker", "pill", "purple", 0, 260),
      createTemplateNode("event-bus", "Event Bus", "cylinder", "orange", 330, 170),
      createTemplateNode("notifications", "Notifications", "circle", "pink", 650, 40),
      createTemplateNode("analytics", "Analytics", "pill", "teal", 650, 230),
      createTemplateNode("event-store", "Event Store", "cylinder", "green", 950, 170),
    ],
    edges: [
      createTemplateEdge("web-events", "web-app", "event-bus", "right", "left"),
      createTemplateEdge("worker-events", "worker", "event-bus", "right", "left"),
      createTemplateEdge("bus-notifications", "event-bus", "notifications", "right", "left"),
      createTemplateEdge("bus-analytics", "event-bus", "analytics", "right", "left"),
      createTemplateEdge("analytics-store", "analytics", "event-store", "right", "left"),
    ],
  },
];
