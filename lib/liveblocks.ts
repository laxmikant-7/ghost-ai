import { Liveblocks } from "@liveblocks/node";

const CURSOR_COLORS = [
  "#00c8d4",
  "#6457f9",
  "#52a8ff",
  "#ff990a",
  "#ff6166",
  "#f75f8f",
  "#62c073",
  "#0ac7b4",
] as const;

const globalForLiveblocks = globalThis as unknown as {
  liveblocksClient?: Liveblocks;
};

export function getCursorColor(userId: string): string {
  let hash = 0;

  for (const character of userId) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0;
  }

  return CURSOR_COLORS[(hash >>> 0) % CURSOR_COLORS.length];
}

export function getLiveblocksClient(): Liveblocks {
  if (globalForLiveblocks.liveblocksClient) {
    return globalForLiveblocks.liveblocksClient;
  }

  const secret = process.env.LIVEBLOCKS_SECRET_KEY;

  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not configured.");
  }

  globalForLiveblocks.liveblocksClient = new Liveblocks({ secret });

  return globalForLiveblocks.liveblocksClient;
}
