"use client";

import { useEffect, useState } from "react";
import { Copy, Eye, LoaderCircle, Pencil, Trash2, UserPlus } from "lucide-react";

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
import type { CollaboratorSummary } from "@/lib/projects/collaborators";
import type { ProjectMemberAccess } from "@/lib/projects/access";

interface ShareDialogProps {
  canEdit: boolean;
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
  canEdit,
  canManage,
  onOpenChange,
  open,
  projectId,
  projectName,
}: ShareDialogProps) {
  const [email, setEmail] = useState("");
  const [inviteAccess, setInviteAccess] = useState<ProjectMemberAccess>("edit");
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
        body: JSON.stringify({ access: inviteAccess, email: email.trim() }),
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

  async function updateCollaboratorAccess(
    collaboratorId: string,
    access: ProjectMemberAccess,
  ) {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/collaborators`, {
        body: JSON.stringify({ access, collaboratorId }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Unable to update collaborator access.");
      }

      await refreshCollaborators();
    } catch {
      setErrorMessage("Unable to update collaborator access.");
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
      <DialogContent className="overflow-hidden rounded-3xl border-surface-border/80 bg-elevated p-0 shadow-2xl sm:max-w-2xl">
        <DialogHeader className="border-b border-surface-border/80 bg-surface/80 px-6 py-5 pr-14">
          <div className="flex items-start justify-between gap-4 pr-8">
            <div>
              <DialogTitle className="text-lg tracking-tight">Share workspace</DialogTitle>
              <DialogDescription className="mt-1 truncate text-copy-muted">{projectName}</DialogDescription>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/20 bg-accent-dim px-2.5 py-1 text-xs font-medium text-brand">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
              {canManage ? "Owner" : canEdit ? "Can edit" : "View only"}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-5 px-6 py-5">
          {canManage && (
            <form className="rounded-2xl border border-brand/20 bg-accent-dim/40 p-4" onSubmit={inviteCollaborator}>
              <div className="mb-4">
                <p className="text-sm font-semibold text-copy-primary">Invite a collaborator</p>
                <p className="mt-1 text-xs leading-5 text-copy-muted">Choose whether they can make changes or only review the workspace.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  aria-label="Collaborator email"
                  className="h-9 flex-1"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={email}
                />
                <Button className="h-9 bg-brand text-bg-base hover:bg-brand/85" disabled={!email.trim() || isLoading} type="submit">
                  <UserPlus className="h-4 w-4" />
                  Invite
                </Button>
              </div>
              <div aria-label="Invite access" className="mt-3 flex w-fit rounded-xl border border-surface-border bg-surface p-1" role="group">
                <Button
                  aria-pressed={inviteAccess === "edit"}
                  className="gap-1.5 px-3 text-xs"
                  onClick={() => setInviteAccess("edit")}
                  type="button"
                  variant={inviteAccess === "edit" ? "secondary" : "ghost"}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Can edit
                </Button>
                <Button
                  aria-pressed={inviteAccess === "view"}
                  className="gap-1.5 px-3 text-xs"
                  onClick={() => setInviteAccess("view")}
                  type="button"
                  variant={inviteAccess === "view" ? "secondary" : "ghost"}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View only
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-copy-primary">People with access</p>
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
              <div className="flex flex-col gap-3 rounded-2xl border border-surface-border/80 bg-surface/75 px-3 py-3 transition-colors hover:border-subtle-border sm:flex-row sm:items-center" key={collaborator.id}>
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
                  <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end">
                    {canManage ? (
                      <div aria-label={`Access for ${collaborator.email}`} className="flex rounded-xl border border-surface-border bg-elevated p-1" role="group">
                        <Button
                          aria-label={`Allow ${collaborator.email} to edit`}
                          aria-pressed={collaborator.access === "edit"}
                          className="h-7 gap-1 px-2 text-[0.7rem]"
                          disabled={isLoading}
                          onClick={() => void updateCollaboratorAccess(collaborator.id, "edit")}
                          type="button"
                          variant={collaborator.access === "edit" ? "secondary" : "ghost"}
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </Button>
                        <Button
                          aria-label={`Make ${collaborator.email} view only`}
                          aria-pressed={collaborator.access === "view"}
                          className="h-7 gap-1 px-2 text-[0.7rem]"
                          disabled={isLoading}
                          onClick={() => void updateCollaboratorAccess(collaborator.id, "view")}
                          type="button"
                          variant={collaborator.access === "view" ? "secondary" : "ghost"}
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-elevated px-2.5 py-1 text-[0.7rem] font-medium text-copy-secondary">
                        {collaborator.access === "edit" ? <Pencil className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {collaborator.access === "edit" ? "Can edit" : "View only"}
                      </span>
                    )}
                    {canManage && (
                      <Button
                        aria-label={`Remove ${collaborator.email}`}
                        className="text-error hover:bg-error/10 hover:text-error"
                        disabled={isLoading}
                        onClick={() => void removeCollaborator(collaborator.id)}
                        size="icon-sm"
                        variant="ghost"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {errorMessage && <p className="text-sm text-error">{errorMessage}</p>}
        </div>

        <DialogFooter className="mt-0 border-t border-surface-border/80 bg-surface/60 px-6 py-4">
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
