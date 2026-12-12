import { get, put } from "@vercel/blob";

import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";
import { prisma } from "@/lib/prisma";
import { isCanvasSnapshot, type CanvasSnapshot } from "@/types/canvas";

interface CanvasRouteContext {
  params: Promise<{ projectId: string }>;
}

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

function notFoundResponse() {
  return Response.json({ error: "Project not found" }, { status: 404 });
}

function invalidBodyResponse() {
  return Response.json({ error: "Invalid canvas state" }, { status: 400 });
}

async function authorizeProject(projectId: string) {
  const identity = await getCurrentClerkIdentity();

  if (!identity) {
    return { response: unauthorizedResponse() };
  }

  const access = await getProjectAccess(projectId, identity);

  if (!access) {
    const project = await prisma.project.findUnique({
      select: { id: true },
      where: { id: projectId },
    });

    return { response: project ? forbiddenResponse() : notFoundResponse() };
  }

  return { canEdit: access.canEdit, identity, project: access.project };
}

export async function PUT(request: Request, context: CanvasRouteContext) {
  const { projectId } = await context.params;
  const authorization = await authorizeProject(projectId);

  if (authorization.response) {
    return authorization.response;
  }

  if (!authorization.canEdit) {
    return forbiddenResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  if (!isCanvasSnapshot(body)) {
    return invalidBodyResponse();
  }

  const snapshot: CanvasSnapshot = {
    edges: body.edges,
    nodes: body.nodes,
  };
  const blob = await put(
    `canvas/${projectId}.json`,
    JSON.stringify(snapshot),
    {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    },
  );

  await prisma.project.update({
    data: { canvasJsonPath: blob.url },
    where: { id: projectId },
  });

  return Response.json({ canvasJsonPath: blob.url });
}

export async function GET(_request: Request, context: CanvasRouteContext) {
  const { projectId } = await context.params;
  const authorization = await authorizeProject(projectId);

  if (authorization.response) {
    return authorization.response;
  }

  const project = await prisma.project.findUnique({
    select: { canvasJsonPath: true },
    where: { id: projectId },
  });

  if (!project?.canvasJsonPath) {
    return Response.json({ error: "Canvas not found" }, { status: 404 });
  }

  const blob = await get(project.canvasJsonPath, {
    access: "private",
    useCache: false,
  });

  if (!blob) {
    return Response.json({ error: "Canvas not found" }, { status: 404 });
  }

  let body: unknown;

  try {
    body = JSON.parse(await new Response(blob.stream).text()) as unknown;
  } catch {
    return Response.json({ error: "Saved canvas is invalid" }, { status: 500 });
  }

  if (!isCanvasSnapshot(body)) {
    return Response.json({ error: "Saved canvas is invalid" }, { status: 500 });
  }

  return Response.json(body);
}
