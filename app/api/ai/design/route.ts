import { auth as triggerAuth, tasks } from "@trigger.dev/sdk";
import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/project-access";
import type { designAgent } from "@/trigger/design-agent";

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

  console.error("Unable to start design agent", { message });

  return Response.json(
    {
      error:
        process.env.NODE_ENV === "development"
          ? `Ghost AI could not start the design task: ${message}`
          : "Ghost AI could not start the design task.",
    },
    { status: 500 },
  );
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

  if (!isRecord(body)) {
    return invalidBodyResponse();
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const roomId = typeof body.roomId === "string" ? body.roomId.trim() : "";
  const projectId =
    typeof body.projectId === "string" ? body.projectId.trim() : roomId;

  if (!prompt || !roomId) {
    return invalidBodyResponse();
  }

  const identity = await getCurrentClerkIdentity();

  if (!identity || identity.userId !== userId) {
    return unauthorizedResponse();
  }

  const access = await getProjectAccess(projectId, identity);

  if (!access) {
    return forbiddenResponse();
  }

  if (!access.canEdit) {
    return forbiddenResponse();
  }

  if (roomId !== projectId) {
    return invalidBodyResponse();
  }

  const triggerConfigurationError = triggerConfigurationResponse();

  if (triggerConfigurationError) {
    return triggerConfigurationError;
  }

  try {
    const handle = await tasks.trigger<typeof designAgent>("design-agent", {
      prompt,
      roomId,
    });

    await prisma.taskRun.create({
      data: {
        projectId,
        runId: handle.id,
        userId,
      },
    });

    const publicToken = await triggerAuth.createPublicToken({
      scopes: {
        read: {
          runs: [handle.id],
        },
      },
    });

    return Response.json({ publicToken, runId: handle.id }, { status: 202 });
  } catch (error) {
    return startFailureResponse(error);
  }
}
