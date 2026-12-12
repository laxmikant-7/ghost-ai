import { auth } from "@trigger.dev/sdk";
import { auth as clerkAuth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

function invalidBodyResponse() {
  return Response.json({ error: "Invalid request body" }, { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const { isAuthenticated, userId } = await clerkAuth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const runId = isRecord(body) && typeof body.runId === "string"
    ? body.runId.trim()
    : "";

  if (!runId) {
    return invalidBodyResponse();
  }

  const taskRun = await prisma.taskRun.findUnique({
    select: { userId: true },
    where: { runId },
  });

  if (!taskRun) {
    return forbiddenResponse();
  }

  if (taskRun.userId !== userId) {
    return forbiddenResponse();
  }

  const token = await auth.createPublicToken({
    scopes: {
      read: {
        runs: [runId],
      },
    },
  });

  return Response.json({ token });
}
