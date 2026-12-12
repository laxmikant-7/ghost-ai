"use client";

import { useEffect, useState } from "react";

import { LiveblocksProvider, RoomProvider } from "@liveblocks/react/suspense";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { CollaborativeCanvas } from "@/components/editor/collaborative-canvas";
import { CANVAS_TEMPLATES, type CanvasTemplate } from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { useProjectActions } from "@/hooks/use-project-actions";
import type { ProjectSummary } from "@/lib/projects/data";
import type { CanvasSaveStatus } from "@/hooks/use-canvas-autosave";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

interface ProjectWorkspaceProps {
  canEdit: boolean;
  canManage: boolean;
  ownedProjects: ProjectSummary[];
  projectName: string;
  roomId: string;
  sharedProjects: ProjectSummary[];
}

export function ProjectWorkspace({
  canEdit,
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
  const [canvasGraph, setCanvasGraph] = useState<{ edges: CanvasEdge[]; nodes: CanvasNode[] }>({
    edges: [],
    nodes: [],
  });
  const projectActions = useProjectActions();

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const closePanelsOnMobile = () => {
      if (mobileQuery.matches) {
        setIsSidebarOpen(false);
        setIsAiSidebarOpen(false);
      }
    };

    closePanelsOnMobile();
    mobileQuery.addEventListener("change", closePanelsOnMobile);

    return () => mobileQuery.removeEventListener("change", closePanelsOnMobile);
  }, []);

  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, thinking: false }}
      >
        <div className="flex h-dvh max-h-dvh min-h-0 w-full max-w-full flex-col overflow-hidden bg-base">
      <EditorNavbar
        canEdit={canEdit}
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
      <div className="relative flex min-h-0 flex-1 gap-2 overflow-hidden bg-base p-2 sm:gap-4 sm:p-4">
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
            canEdit={canEdit}
            onGraphChange={setCanvasGraph}
            onTemplateImported={() => setTemplateToImport(null)}
            onSaveStatus={setSaveStatus}
            projectId={roomId}
            templateToImport={templateToImport}
          />
        </main>
        <AiSidebar
          canEdit={canEdit}
          edges={canvasGraph.edges}
          isOpen={isAiSidebarOpen}
          nodes={canvasGraph.nodes}
          onClose={() => setIsAiSidebarOpen(false)}
          roomId={roomId}
        />
      </div>
      <ProjectDialogs {...projectActions} />
      <ShareDialog
        canEdit={canEdit}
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
      </RoomProvider>
    </LiveblocksProvider>
  );
}
