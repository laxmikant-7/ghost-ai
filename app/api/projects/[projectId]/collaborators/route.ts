import { auth } from "@clerk/nextjs/server";

import { getProjectCollaborators } from "@/lib/projects/collaborators";
import {
  getCurrentClerkIdentity,
  getProjectAccess,
  normalizeEmail,
} from "@/lib/projects/access";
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
  return Response.json(
    { error: "A valid email and access level are required" },
    { status: 400 },
  );
}

function parseAccess(body: unknown, defaultToEdit = false) {
  if (typeof body !== "object" || body === null || !("access" in body)) {
    return defaultToEdit ? ("EDIT" as const) : null;
  }

  if (body.access === "edit") {
    return "EDIT" as const;
  }

  if (body.access === "view") {
    return "VIEW" as const;
  }

  return null;
}

async function getProject(projectId: string) {
  return prisma.project.findUnique({
    select: { id: true, ownerId: true },
    where: { id: projectId },
  });
}

export async function GET(_request: Request, context: ProjectRouteContext) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { projectId } = await context.params;
  const project = await getProject(projectId);

  if (!project) {
    return notFoundResponse();
  }

  const isOwner = project.ownerId === userId;

  if (!isOwner) {
    const identity = await getCurrentClerkIdentity();
    if (!identity || !(await getProjectAccess(projectId, identity))) {
      return forbiddenResponse();
    }
  }

  const collaborators = await getProjectCollaborators(projectId);

  return Response.json({ collaborators, canManage: isOwner });
}

export async function POST(request: Request, context: ProjectRouteContext) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { projectId } = await context.params;
  const project = await getProject(projectId);

  if (!project) {
    return notFoundResponse();
  }

  if (project.ownerId !== userId) {
    return forbiddenResponse();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const email = normalizeEmail(
    typeof body === "object" && body !== null && "email" in body && typeof body.email === "string"
      ? body.email
      : null,
  );

  if (!email || !email.includes("@")) {
    return invalidBodyResponse();
  }

  const access = parseAccess(body, true);

  if (!access) {
    return invalidBodyResponse();
  }

  const existing = await prisma.projectCollaborator.findFirst({
    select: { id: true },
    where: { email: { equals: email, mode: "insensitive" }, projectId },
  });
  const collaborator = existing
    ? await prisma.projectCollaborator.update({
        data: { access, email },
        where: { id: existing.id },
      })
    : await prisma.projectCollaborator.create({
        data: { access, email, projectId },
      });

  return Response.json({ collaborator }, { status: 201 });
}

export async function PATCH(request: Request, context: ProjectRouteContext) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { projectId } = await context.params;
  const project = await getProject(projectId);

  if (!project) {
    return notFoundResponse();
  }

  if (project.ownerId !== userId) {
    return forbiddenResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const access = parseAccess(body);

  if (!access || typeof body !== "object" || body === null || !("collaboratorId" in body) || typeof body.collaboratorId !== "string") {
    return invalidBodyResponse();
  }

  const updated = await prisma.projectCollaborator.updateMany({
    data: { access },
    where: { id: body.collaboratorId, projectId },
  });

  if (updated.count === 0) {
    return Response.json({ error: "Collaborator not found" }, { status: 404 });
  }

  const collaborator = await prisma.projectCollaborator.findUnique({
    where: { id: body.collaboratorId },
  });

  return Response.json({ collaborator });
}
