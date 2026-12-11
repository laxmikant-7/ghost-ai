import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function invalidBodyResponse() {
  return Response.json({ error: "Invalid request body" }, { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || !userId) {
    return unauthorizedResponse();
  }

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    where: { ownerId: userId },
  });

  return Response.json({ projects });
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

  if (body !== undefined && body !== null && !isRecord(body)) {
    return invalidBodyResponse();
  }

  const rawName = isRecord(body) ? body.name : undefined;
  const rawDescription = isRecord(body) ? body.description : undefined;

  if (rawName !== undefined && typeof rawName !== "string") {
    return invalidBodyResponse();
  }

  if (
    rawDescription !== undefined &&
    rawDescription !== null &&
    typeof rawDescription !== "string"
  ) {
    return invalidBodyResponse();
  }

  const name = typeof rawName === "string" && rawName.trim()
    ? rawName.trim()
    : "Untitled Project";
  const description =
    typeof rawDescription === "string" ? rawDescription.trim() : rawDescription;

  const project = await prisma.project.create({
    data: {
      description,
      name,
      ownerId: userId,
    },
  });

  return Response.json({ project }, { status: 201 });
}
