import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

interface CollaboratorRouteContext {
  params: Promise<{ collaboratorId: string; projectId: string }>;
}

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

function notFoundResponse() {
  return Response.json({ error: "Collaborator not found" }, { status: 404 });
}

export async function DELETE(
  _request: Request,
  context: CollaboratorRouteContext,
) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const { collaboratorId, projectId } = await context.params;
  const project = await prisma.project.findUnique({
    select: { ownerId: true },
    where: { id: projectId },
  });

  if (!project) {
    return notFoundResponse();
  }

  if (project.ownerId !== userId) {
    return forbiddenResponse();
  }

  const deleted = await prisma.projectCollaborator.deleteMany({
    where: { id: collaboratorId, projectId },
  });

  if (deleted.count === 0) {
    return notFoundResponse();
  }

  return Response.json({ success: true });
}
