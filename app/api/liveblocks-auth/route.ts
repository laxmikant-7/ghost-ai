import { currentUser } from "@clerk/nextjs/server";

import { getCursorColor, getLiveblocksClient } from "@/lib/liveblocks";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";

function invalidBodyResponse() {
  return Response.json({ error: "Invalid request body" }, { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const identity = await getCurrentClerkIdentity();

  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidBodyResponse();
  }

  const requestedRoom = isRecord(body)
    ? body.room ?? body.roomId
    : undefined;
  const roomId = typeof requestedRoom === "string" ? requestedRoom.trim() : "";

  if (!roomId) {
    return invalidBodyResponse();
  }

  const access = await getProjectAccess(roomId, identity);

  if (!access) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await currentUser();
  const displayName =
    user?.fullName?.trim() ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
    user?.username ||
    identity.primaryEmail ||
    identity.userId;
  const avatar = user?.imageUrl ?? "";

  const liveblocks = getLiveblocksClient();

  await liveblocks.getOrCreateRoom(roomId, {
    defaultAccesses: [],
  });

  const session = liveblocks.prepareSession(identity.userId, {
    userInfo: {
      name: displayName,
      avatar,
      color: getCursorColor(identity.userId),
    },
  });

  session.allow(roomId, [access.canEdit ? "*:write" : "*:read"]);

  const { status, body: responseBody } = await session.authorize();

  return new Response(responseBody, { status });
}
