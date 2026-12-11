"use client";

import { useState } from "react";
import { Bot, Sparkles } from "lucide-react";

import { CollaborativeCanvas } from "@/components/editor/collaborative-canvas";
import { CANVAS_TEMPLATES, type CanvasTemplate } from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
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
  const [isStarterTemplatesOpen, setIsStarterTemplatesOpen] = useState(false);
  const [templateToImport, setTemplateToImport] = useState<CanvasTemplate | null>(null);
  const projectActions = useProjectActions();

  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isAiSidebarOpen={isAiSidebarOpen}
        isSidebarOpen={isSidebarOpen}
        onAiSidebarToggle={() => setIsAiSidebarOpen((isOpen) => !isOpen)}
        onShare={() => setIsShareDialogOpen(true)}
        onStarterTemplates={() => setIsStarterTemplatesOpen(true)}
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
          aria-label="Architecture canvas"
          className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-surface-border"
        >
          <CollaborativeCanvas
            onTemplateImported={() => setTemplateToImport(null)}
            roomId={roomId}
            templateToImport={templateToImport}
          />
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
      <StarterTemplatesModal
        onImport={setTemplateToImport}
        onOpenChange={setIsStarterTemplatesOpen}
        open={isStarterTemplatesOpen}
        templates={CANVAS_TEMPLATES}
      />
    </div>
  );
}
