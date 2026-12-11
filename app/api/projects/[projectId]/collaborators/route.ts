import { auth } from "@clerk/nextjs/server";

import { getProjectCollaborators } from "@/lib/project-collaborators";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/project-access";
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
  return Response.json({ error: "A valid email is required" }, { status: 400 });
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

  const email =
    typeof body === "object" && body !== null && "email" in body && typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";

  if (!email || !email.includes("@")) {
    return invalidBodyResponse();
  }

  const collaborator = await prisma.projectCollaborator.upsert({
    create: { email, projectId },
    update: {},
    where: { projectId_email: { email, projectId } },
  });

  return Response.json({ collaborator }, { status: 201 });
}
