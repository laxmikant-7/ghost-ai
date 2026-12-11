"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MockProject, ProjectDialog } from "@/hooks/use-project-dialogs";

interface ProjectDialogsProps {
  activeDialog: ProjectDialog;
  activeProject?: MockProject;
  closeDialog: () => void;
  createProject: () => void;
  deleteProject: () => void;
  isLoading: boolean;
  projectName: string;
  renameProject: () => void;
  setProjectName: (value: string) => void;
  slugPreview: string;
}

export function ProjectDialogs({
  activeDialog,
  activeProject,
  closeDialog,
  createProject,
  deleteProject,
  isLoading,
  projectName,
  renameProject,
  setProjectName,
  slugPreview,
}: ProjectDialogsProps) {
  return (
    <>
      <Dialog open={activeDialog === "create"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="rounded-3xl border-surface-border bg-elevated">
          <form onSubmit={(event) => { event.preventDefault(); createProject(); }}>
            <DialogHeader>
              <DialogTitle>Create Project</DialogTitle>
              <DialogDescription>Start a new architecture workspace.</DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-2">
              <label className="text-sm font-medium text-copy-secondary" htmlFor="create-project-name">
                Project name
              </label>
              <Input
                autoFocus
                id="create-project-name"
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="e.g. Payments Platform"
                value={projectName}
              />
              <p className="text-xs text-copy-muted">Slug: {slugPreview || "your-project-name"}</p>
              {projectName.trim() && !slugPreview && (
                <p aria-live="polite" className="text-xs text-error">
                  Use at least one English letter or digit in the project name.
                </p>
              )}
            </div>
            <DialogFooter className="mt-5">
              <Button onClick={closeDialog} type="button" variant="ghost">Cancel</Button>
              <Button disabled={!projectName.trim() || !slugPreview || isLoading} type="submit">Create Project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={activeDialog === "rename"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="rounded-3xl border-surface-border bg-elevated">
          <form onSubmit={(event) => { event.preventDefault(); renameProject(); }}>
            <DialogHeader>
              <DialogTitle>Rename Project</DialogTitle>
              <DialogDescription>Rename “{activeProject?.name}”.</DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-2">
              <label className="text-sm font-medium text-copy-secondary" htmlFor="rename-project-name">
                Project name
              </label>
              <Input
                autoFocus
                id="rename-project-name"
                onChange={(event) => setProjectName(event.target.value)}
                value={projectName}
              />
              {projectName.trim() && !slugPreview && (
                <p aria-live="polite" className="text-xs text-error">
                  Use at least one English letter or digit in the project name.
                </p>
              )}
            </div>
            <DialogFooter className="mt-5">
              <Button onClick={closeDialog} type="button" variant="ghost">Cancel</Button>
              <Button disabled={!projectName.trim() || !slugPreview || isLoading} type="submit">Rename Project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={activeDialog === "delete"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="rounded-3xl border-surface-border bg-elevated">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>Delete “{activeProject?.name}”? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-5">
            <Button onClick={closeDialog} type="button" variant="ghost">Cancel</Button>
            <Button disabled={isLoading} onClick={deleteProject} type="button" variant="destructive">Delete Project</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
