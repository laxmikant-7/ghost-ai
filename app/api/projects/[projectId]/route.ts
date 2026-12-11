import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

interface ProjectRouteContext {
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
  return Response.json({ error: "Invalid request body" }, { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function getOwnedProjectId(
  projectId: string,
  userId: string,
) {
  const project = await prisma.project.findUnique({
    select: { id: true, ownerId: true },
    where: { id: projectId },
  });

  if (!project) {
    return { response: notFoundResponse() };
  }

  if (project.ownerId !== userId) {
    return { response: forbiddenResponse() };
  }

  return { projectId: project.id };
}

export async function PATCH(request: Request, context: ProjectRouteContext) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { projectId } = await context.params;
  const ownership = await getOwnedProjectId(projectId, userId);

  if (ownership.response) {
    return ownership.response;
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const rawName = isRecord(body) ? body.name : undefined;

  if (typeof rawName !== "string" || !rawName.trim()) {
    return invalidBodyResponse();
  }

  const project = await prisma.project.update({
    data: { name: rawName.trim() },
    where: { id: ownership.projectId },
  });

  return Response.json({ project });
}

export async function DELETE(
  _request: Request,
  context: ProjectRouteContext,
) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { projectId } = await context.params;
  const ownership = await getOwnedProjectId(projectId, userId);

  if (ownership.response) {
    return ownership.response;
  }

  await prisma.project.delete({ where: { id: ownership.projectId } });

  return Response.json({ success: true });
}
