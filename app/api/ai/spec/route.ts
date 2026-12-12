import { tasks } from "@trigger.dev/sdk";
import { auth } from "@clerk/nextjs/server";

import { specGenerationRequestSchema } from "@/lib/ai/spec-generation";
import { prisma } from "@/lib/prisma";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";
import { getTriggerConfigurationError } from "@/lib/config/trigger";
import type { generateSpec } from "@/trigger/generate-spec";

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

function invalidBodyResponse() {
  return Response.json({ error: "Invalid request body" }, { status: 400 });
}

function startFailureResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown error";

  console.error("Unable to start spec generation", { message });

  return Response.json(
    {
      error:
        process.env.NODE_ENV === "development"
          ? `Ghost AI could not start spec generation: ${message}`
          : "Ghost AI could not start spec generation.",
    },
    { status: 500 },
  );
}

export async function POST(request: Request) {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const parsedBody = specGenerationRequestSchema.safeParse(body);

  if (!parsedBody.success) {
    return invalidBodyResponse();
  }

  const identity = await getCurrentClerkIdentity();

  if (!identity || identity.userId !== userId) {
    return unauthorizedResponse();
  }

  const access = await getProjectAccess(parsedBody.data.roomId, identity);

  if (!access) {
    return forbiddenResponse();
  }

  if (!access.canEdit) {
    return forbiddenResponse();
  }

  const triggerConfigurationError = getTriggerConfigurationError();

  if (triggerConfigurationError) {
    return Response.json({ error: triggerConfigurationError }, { status: 500 });
  }

  try {
    const handle = await tasks.trigger<typeof generateSpec>("generate-spec", {
      ...parsedBody.data,
      projectId: access.project.id,
    });

    await prisma.taskRun.create({
      data: {
        projectId: access.project.id,
        runId: handle.id,
        userId,
      },
    });

    return Response.json({ runId: handle.id }, { status: 202 });
  } catch (error) {
    return startFailureResponse(error);
  }
}
