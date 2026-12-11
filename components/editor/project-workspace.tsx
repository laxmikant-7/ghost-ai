"use client";

import { useState } from "react";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { CollaborativeCanvas } from "@/components/editor/collaborative-canvas";
import { CANVAS_TEMPLATES, type CanvasTemplate } from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { useProjectActions } from "@/hooks/use-project-actions";
import type { ProjectSummary } from "@/lib/project-data";
import type { CanvasSaveStatus } from "@/hooks/use-canvas-autosave";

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
  const [saveStatus, setSaveStatus] = useState<CanvasSaveStatus>("saved");
  const projectActions = useProjectActions();

  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isAiSidebarOpen={isAiSidebarOpen}
        isSidebarOpen={isSidebarOpen}
        onAiSidebarToggle={() => setIsAiSidebarOpen((isOpen) => !isOpen)}
        onShare={() => setIsShareDialogOpen(true)}
        saveStatus={saveStatus}
        onStarterTemplates={() => setIsStarterTemplatesOpen(true)}
        onSidebarToggle={() => setIsSidebarOpen((isOpen) => !isOpen)}
        projectName={projectName}
        workspaceMode
      />
      <div className="relative flex min-h-0 flex-1 gap-4 bg-base p-4">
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
            onSaveStatus={setSaveStatus}
            projectId={roomId}
            roomId={roomId}
            templateToImport={templateToImport}
          />
        </main>
        <AiSidebar
          isOpen={isAiSidebarOpen}
          onClose={() => setIsAiSidebarOpen(false)}
        />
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
