import { get } from "@vercel/blob";

import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";
import { prisma } from "@/lib/prisma";

interface DownloadRouteContext {
  params: Promise<{ projectId: string; specId: string }>;
}

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

function notFoundResponse() {
  return Response.json({ error: "Spec not found" }, { status: 404 });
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

  return { project: access.project };
}

export async function GET(_request: Request, context: DownloadRouteContext) {
  const { projectId, specId } = await context.params;
  const authorization = await authorizeProject(projectId);

  if (authorization.response) {
    return authorization.response;
  }

  const spec = await prisma.projectSpec.findUnique({
    select: {
      filePath: true,
      id: true,
      projectId: true,
    },
    where: { id: specId },
  });

  if (!spec) {
    return notFoundResponse();
  }

  if (spec.projectId !== projectId) {
    return forbiddenResponse();
  }

  const blob = await get(spec.filePath, {
    access: "private",
    useCache: false,
  });

  if (!blob || blob.statusCode !== 200) {
    return notFoundResponse();
  }

  return new Response(blob.stream, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="architecture-spec.md"',
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
