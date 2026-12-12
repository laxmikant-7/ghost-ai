import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";
import { prisma } from "@/lib/prisma";

interface SpecsRouteContext {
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

export async function GET(_request: Request, context: SpecsRouteContext) {
  const { projectId } = await context.params;
  const identity = await getCurrentClerkIdentity();

  if (!identity) {
    return unauthorizedResponse();
  }

  const access = await getProjectAccess(projectId, identity);

  if (!access) {
    const project = await prisma.project.findUnique({
      select: { id: true },
      where: { id: projectId },
    });

    return project ? forbiddenResponse() : notFoundResponse();
  }

  const specs = await prisma.projectSpec.findMany({
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, id: true },
    where: { projectId },
  });

  return Response.json(
    {
      specs: specs.map((spec) => ({
        createdAt: spec.createdAt.toISOString(),
        filename: "architecture-spec.md",
        id: spec.id,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
