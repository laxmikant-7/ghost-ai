"use client";

import { useMemo } from "react";

import { useAuth, UserButton } from "@clerk/nextjs";
import { useOthers } from "@liveblocks/react/suspense";
import { Bot, LoaderCircle, MousePointer2 } from "lucide-react";
import { ViewportPortal } from "@xyflow/react";

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "?";
}

function getDisplayName(name: string, userId: string) {
  return name.trim() || userId;
}

export function CanvasPresence() {
  const { userId } = useAuth();
  const others = useOthers();
  const collaborators = useMemo(
    () => others.filter((participant) => participant.id !== userId),
    [others, userId],
  );
  const visibleCollaborators = collaborators.slice(0, 5);
  const overflowCount = Math.max(collaborators.length - visibleCollaborators.length, 0);

  return (
    <>
      <div
        aria-label="Active collaborators"
        className="pointer-events-none absolute right-4 top-4 z-20 flex items-center gap-3"
      >
        {collaborators.length > 0 && (
          <div className="flex items-center gap-2" role="list" aria-label="Collaborators">
            <div className="flex -space-x-2.5" role="presentation">
              {visibleCollaborators.map((participant) => {
                const name = getDisplayName(participant.info.name, participant.id);

                const isThinking = participant.presence.thinking;

                return (
                  <div
                    aria-label={isThinking ? `${name} is thinking` : name}
                    className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-elevated text-[0.65rem] font-semibold text-copy-primary ring-2 ring-base"
                    key={participant.connectionId}
                    role="listitem"
                    title={name}
                  >
                    {isThinking ? (
                      <Bot aria-hidden="true" className="h-4 w-4 text-ai-text" />
                    ) : participant.info.avatar ? (
                      <img
                        alt={`${name} avatar`}
                        className="h-full w-full object-cover"
                        src={participant.info.avatar}
                      />
                    ) : (
                      getInitials(name)
                    )}
                  </div>
                );
              })}
              {overflowCount > 0 && (
                <div
                  aria-label={`${overflowCount} more collaborators`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-medium text-copy-secondary ring-2 ring-base"
                  role="listitem"
                  title={`${overflowCount} more collaborators`}
                >
                  +{overflowCount}
                </div>
              )}
            </div>
            <div aria-hidden="true" className="h-6 w-px bg-subtle-border" />
          </div>
        )}
        <div className="pointer-events-auto flex h-8 w-8 items-center justify-center">
          <UserButton appearance={{ elements: { avatarBox: "h-8 w-8" } }} />
        </div>
      </div>

      <ViewportPortal>
        {collaborators.map((participant) => {
          const cursor = participant.presence.cursor;

          if (!cursor) {
            return null;
          }

          const name = getDisplayName(participant.info.name, participant.id);
          const color = participant.info.color || "var(--accent-primary)";
          const isThinking = Boolean(participant.presence.thinking);

          return (
            <div
              className="pointer-events-none absolute flex items-start"
              key={participant.connectionId}
              style={{ left: cursor.x, top: cursor.y }}
            >
              <MousePointer2
                aria-hidden="true"
                className="h-5 w-5 shrink-0 drop-shadow-[0_1px_2px_var(--bg-base)]"
                style={{ color }}
                strokeWidth={2.5}
              />
              <span
                className="ml-1 mt-3 max-w-36 truncate rounded-md px-1.5 py-0.5 text-[0.65rem] font-medium leading-4 shadow-lg"
                style={{ backgroundColor: color, color: "var(--bg-base)" }}
              >
                <span className="inline-flex items-center gap-1">
                  {isThinking ? (
                    <LoaderCircle
                      aria-label="Thinking"
                      className="h-2.5 w-2.5 animate-spin"
                    />
                  ) : null}
                  {isThinking ? `${name} · Thinking` : name}
                </span>
              </span>
            </div>
          );
        })}
      </ViewportPortal>
    </>
  );
}
