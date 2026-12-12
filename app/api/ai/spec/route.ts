import { tasks } from "@trigger.dev/sdk";
import { auth } from "@clerk/nextjs/server";

import { specGenerationRequestSchema } from "@/lib/spec-generation";
import { prisma } from "@/lib/prisma";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/project-access";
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

function triggerConfigurationResponse() {
  const secretKey = process.env.TRIGGER_SECRET_KEY?.trim();

  if (!secretKey) {
    return Response.json(
      { error: "TRIGGER_SECRET_KEY is missing. Add a Trigger.dev Development API key to .env.local." },
      { status: 500 },
    );
  }

  if (!/^[\x00-\x7F]+$/.test(secretKey)) {
    return Response.json(
      {
        error:
          "TRIGGER_SECRET_KEY contains a non-ASCII placeholder character. Replace it with the complete Trigger.dev Development API key.",
      },
      { status: 500 },
    );
  }

  return null;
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

  const triggerConfigurationError = triggerConfigurationResponse();

  if (triggerConfigurationError) {
    return triggerConfigurationError;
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
