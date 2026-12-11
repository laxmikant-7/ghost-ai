"use client";

import { useState } from "react";
import { Bot, Compass, Sparkles } from "lucide-react";

import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { useProjectActions } from "@/hooks/use-project-actions";
import type { ProjectSummary } from "@/lib/project-data";

interface ProjectWorkspaceProps {
  canManage: boolean;
  ownedProjects: ProjectSummary[];
  projectName: string;
  roomId: string;
  sharedProjects: ProjectSummary[];
}

export function ProjectWorkspace({
  canManage,
  ownedProjects,
  projectName,
  roomId,
  sharedProjects,
}: ProjectWorkspaceProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const projectActions = useProjectActions();

  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isAiSidebarOpen={isAiSidebarOpen}
        isSidebarOpen={isSidebarOpen}
        onAiSidebarToggle={() => setIsAiSidebarOpen((isOpen) => !isOpen)}
        onShare={() => setIsShareDialogOpen(true)}
        onSidebarToggle={() => setIsSidebarOpen((isOpen) => !isOpen)}
        projectName={projectName}
        workspaceMode
      />
      <div className="flex min-h-0 flex-1 gap-4 bg-base p-4">
        <ProjectSidebar
          activeProjectId={roomId}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onCreateProject={projectActions.openCreateDialog}
          onDeleteProject={projectActions.openDeleteDialog}
          onRenameProject={projectActions.openRenameDialog}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          workspaceMode
        />
        <main
          aria-label="Architecture canvas placeholder"
          className="workspace-grid relative flex min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-surface-border px-6"
        >
          <div className="max-w-3xl text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-subtle-border bg-surface/80 shadow-2xl">
              <Compass className="h-10 w-10 text-brand" />
            </div>
            <p className="mt-7 text-xs font-medium uppercase tracking-[0.3em] text-copy-muted">Workspace shell</p>
            <h1 className="mt-5 text-3xl font-medium tracking-tight text-copy-primary md:text-4xl">
              Canvas and collaboration tooling land here next.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-copy-muted">
              This room is ready for the shared architecture canvas, durable AI workflows, and real-time presence. For now, the shell is wired with project context and navigation only.
            </p>
            <p className="mt-6 font-mono text-xs text-copy-faint">Room: {roomId}</p>
          </div>
        </main>
        {isAiSidebarOpen && (
          <aside
            aria-label="AI assistant sidebar placeholder"
            className="w-[23rem] shrink-0 overflow-hidden rounded-2xl border border-surface-border bg-surface"
          >
            <div className="flex h-24 items-start justify-between border-b border-surface-border px-6 py-5">
              <div>
                <h2 className="text-lg font-medium text-copy-primary">AI Copilot</h2>
                <p className="mt-1 text-sm text-copy-muted">Placeholder panel</p>
              </div>
              <Sparkles className="h-5 w-5 text-ai-text" />
            </div>
            <div className="flex h-[calc(100%-6rem)] flex-col justify-between p-6">
              <div className="rounded-2xl border border-subtle-border bg-elevated p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ai/20 text-ai-text">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-copy-primary">Chat surface pending</p>
                    <p className="mt-1 text-sm leading-5 text-copy-muted">The toggle is wired. Messaging and generation are intentionally out of scope here.</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-dashed border-subtle-border p-5">
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-copy-muted">Future hooks</p>
                <p className="mt-4 text-sm leading-7 text-copy-muted">Prompt composer, run status, and architecture guidance will attach to this sidebar.</p>
              </div>
            </div>
          </aside>
        )}
      </div>
      <ProjectDialogs {...projectActions} />
      <ShareDialog
        canManage={canManage}
        onOpenChange={setIsShareDialogOpen}
        open={isShareDialogOpen}
        projectId={roomId}
        projectName={projectName}
      />
    </div>
  );
}
