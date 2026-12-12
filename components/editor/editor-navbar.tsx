"use client";

import {
  LayoutTemplate,
  PanelLeftClose,
  PanelLeftOpen,
  Save,
  Share2,
  Sparkles,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { UserGuideDialog } from "@/components/editor/user-guide-dialog";
import type { CanvasSaveStatus } from "@/hooks/use-canvas-autosave";

interface EditorNavbarProps {
  canEdit?: boolean;
  isAiSidebarOpen?: boolean;
  isSidebarOpen: boolean;
  onAiSidebarToggle?: () => void;
  onStarterTemplates?: () => void;
  onShare?: () => void;
  onSidebarToggle: () => void;
  projectName?: string;
  saveStatus?: CanvasSaveStatus;
  workspaceMode?: boolean;
}

export function EditorNavbar({
  canEdit = true,
  isAiSidebarOpen = false,
  isSidebarOpen,
  onAiSidebarToggle,
  onStarterTemplates,
  onShare,
  onSidebarToggle,
  projectName,
  saveStatus = "saved",
  workspaceMode = false,
}: EditorNavbarProps) {
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;
  const toggleLabel = isSidebarOpen ? "Close projects sidebar" : "Open projects sidebar";
  const saveStatusLabel =
    saveStatus === "saving" ? "Saving" : saveStatus === "error" ? "Save error" : "Saved";

  return (
    <header className="grid h-[4.25rem] min-w-0 shrink-0 grid-cols-[1fr_auto_1fr] items-center overflow-hidden border-b border-surface-border/80 bg-surface/85 px-4 shadow-lg shadow-base/20 backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          aria-label={toggleLabel}
          onClick={onSidebarToggle}
          size="icon"
          variant="ghost"
        >
          <SidebarIcon className="h-5 w-5" />
        </Button>
        {workspaceMode && projectName && (
          <div className="min-w-0">
            <p className="truncate text-base font-medium text-copy-primary">{projectName}</p>
            <p className="text-xs text-copy-muted">Workspace</p>
          </div>
        )}
      </div>
      <div aria-label="Editor navigation" className="min-w-0 justify-self-center">
        {projectName && !workspaceMode && (
          <span className="block max-w-64 truncate text-sm font-medium text-copy-primary">
            {projectName}
          </span>
        )}
      </div>
      <div className="flex min-w-0 items-center justify-self-end overflow-hidden">
        {projectName && (
          <>
            {workspaceMode && !canEdit ? (
              <span className="hidden items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-xs font-medium text-warning sm:flex">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-warning" />
                View only
              </span>
            ) : (
              <Button
                aria-label={`Canvas ${saveStatusLabel.toLowerCase()}`}
                className={saveStatus === "error" ? "gap-2 px-3 text-error" : "gap-2 px-3"}
                size="default"
                variant="outline"
              >
                <Save className="h-5 w-5" />
                <span>{saveStatusLabel}</span>
              </Button>
            )}
            <Button aria-label="Share project" className="gap-2 px-3" onClick={onShare} size="default" variant="outline">
              <Share2 className="h-5 w-5" />
              <span>Share</span>
            </Button>
            {canEdit ? (
              <Button
                aria-label="Open starter templates"
                className="hidden gap-2 px-3 md:inline-flex"
                onClick={onStarterTemplates}
                size="default"
                variant="outline"
              >
                <LayoutTemplate className="h-5 w-5" />
                <span>Templates</span>
              </Button>
            ) : null}
            <UserGuideDialog />
            <Button
              aria-label={isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"}
              className="gap-2 bg-brand px-3 text-bg-base hover:bg-brand/80"
              onClick={onAiSidebarToggle}
              size="default"
            >
              <Sparkles className="h-5 w-5" />
              <span>AI</span>
            </Button>
          </>
        )}
        <UserButton showName={!workspaceMode} />
      </div>
    </header>
  );
}
