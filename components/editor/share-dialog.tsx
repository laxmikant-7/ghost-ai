"use client";

import { useEffect, useState } from "react";
import { Copy, LoaderCircle, Trash2, UserPlus } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CollaboratorSummary } from "@/lib/project-collaborators";

interface ShareDialogProps {
  canManage: boolean;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  projectId: string;
  projectName: string;
}

interface CollaboratorResponse {
  collaborators: CollaboratorSummary[];
}

function isCollaboratorResponse(value: unknown): value is CollaboratorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "collaborators" in value &&
    Array.isArray(value.collaborators)
  );
}

export function ShareDialog({
  canManage,
  onOpenChange,
  open,
  projectId,
  projectName,
}: ShareDialogProps) {
  const [email, setEmail] = useState("");
  const [collaborators, setCollaborators] = useState<CollaboratorSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadCollaborators() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch(`/api/projects/${projectId}/collaborators`);
        const data: unknown = await response.json();
        if (!response.ok || !isCollaboratorResponse(data)) {
          throw new Error("Unable to load collaborators.");
        }
        if (!cancelled) setCollaborators(data.collaborators);
      } catch {
        if (!cancelled) setErrorMessage("Unable to load collaborators.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadCollaborators();

    return () => {
      cancelled = true;
    };
  }, [open, projectId]);

  async function inviteCollaborator(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/collaborators`, {
        body: JSON.stringify({ email: email.trim() }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (!response.ok) throw new Error("Unable to invite collaborator.");
      setEmail("");
      await refreshCollaborators();
    } catch {
      setErrorMessage("Unable to invite collaborator.");
      setIsLoading(false);
    }
  }

  async function refreshCollaborators() {
    const response = await fetch(`/api/projects/${projectId}/collaborators`);
    const data: unknown = await response.json();
    if (!response.ok || !isCollaboratorResponse(data)) {
      throw new Error("Unable to load collaborators.");
    }
    setCollaborators(data.collaborators);
    setIsLoading(false);
  }

  async function removeCollaborator(collaboratorId: string) {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(
        `/api/projects/${projectId}/collaborators/${collaboratorId}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("Unable to remove collaborator.");
      await refreshCollaborators();
    } catch {
      setErrorMessage("Unable to remove collaborator.");
      setIsLoading(false);
    }
  }

  async function copyProjectLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-surface-border bg-elevated sm:max-w-xl">
        <DialogHeader className="border-b border-surface-border pb-4">
          <div className="flex items-start justify-between gap-4 pr-8">
            <div>
              <DialogTitle>Share project</DialogTitle>
              <DialogDescription className="mt-1 truncate">{projectName}</DialogDescription>
            </div>
            <span className="rounded-full bg-accent-dim px-2.5 py-1 text-xs font-medium text-brand">
              {canManage ? "Owner" : "View only"}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {canManage && (
            <form className="rounded-2xl border border-surface-border bg-surface p-4" onSubmit={inviteCollaborator}>
              <div className="mb-3">
                <p className="text-sm font-medium text-copy-primary">Invite someone</p>
                <p className="mt-1 text-xs text-copy-muted">They can access this workspace with their email address.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  aria-label="Collaborator email"
                  className="h-9 flex-1"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={email}
                />
                <Button className="h-9" disabled={!email.trim() || isLoading} type="submit">
                  <UserPlus className="h-4 w-4" />
                  Add collaborator
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-copy-primary">People with access</p>
                <p className="mt-1 text-xs text-copy-muted">
                  {collaborators.length === 1 ? "1 collaborator" : `${collaborators.length} collaborators`}
                </p>
              </div>
              {isLoading && collaborators.length > 0 && <LoaderCircle className="h-4 w-4 animate-spin text-copy-muted" />}
            </div>
            {isLoading && collaborators.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-surface-border px-4 py-5 text-sm text-copy-muted">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Loading collaborators…
              </div>
            ) : collaborators.length === 0 ? (
              <div className="rounded-xl border border-dashed border-surface-border px-4 py-5 text-center text-sm text-copy-muted">
                No collaborators yet. Invite someone above to get started.
              </div>
            ) : (
              collaborators.map((collaborator) => (
                <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface px-3 py-3" key={collaborator.id}>
                  {collaborator.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" className="h-8 w-8 rounded-full" src={collaborator.imageUrl} />
                  ) : (
                    <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-dim text-xs font-medium text-brand">
                      {collaborator.displayName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-copy-primary">{collaborator.displayName}</p>
                    {collaborator.displayName !== collaborator.email && (
                      <p className="truncate text-xs text-copy-muted">{collaborator.email}</p>
                    )}
                  </div>
                  {canManage && (
                    <Button
                      aria-label={`Remove ${collaborator.email}`}
                      className="text-error hover:bg-error/10 hover:text-error"
                      disabled={isLoading}
                      onClick={() => removeCollaborator(collaborator.id)}
                      size="sm"
                      variant="ghost"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Remove</span>
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>

          {errorMessage && <p className="text-sm text-error">{errorMessage}</p>}
        </div>

        <DialogFooter className="mt-0 border-t border-surface-border pt-4">
          <DialogClose render={<Button type="button" variant="ghost" />}>Close</DialogClose>
          <Button onClick={copyProjectLink} type="button" variant="outline">
            <Copy className="h-4 w-4" />
            {copied ? "Copied!" : "Copy project link"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
