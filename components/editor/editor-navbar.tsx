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
    <header className="grid min-h-[3.75rem] min-w-0 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 overflow-hidden border-b border-surface-border/80 bg-surface/85 px-2 py-2 shadow-lg shadow-base/20 backdrop-blur-xl sm:h-[4.25rem] sm:grid-cols-[1fr_auto_1fr] sm:gap-0 sm:px-4 sm:py-0">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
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
            <p className="truncate text-sm font-medium text-copy-primary sm:text-base">{projectName}</p>
            <p className="hidden text-xs text-copy-muted sm:block">Workspace</p>
          </div>
        )}
      </div>
      <div aria-label="Editor navigation" className="hidden min-w-0 justify-self-center sm:block">
        {projectName && !workspaceMode && (
          <span className="block max-w-64 truncate text-sm font-medium text-copy-primary">
            {projectName}
          </span>
        )}
      </div>
      <div className="flex min-w-0 items-center justify-self-end gap-1 overflow-hidden sm:gap-2">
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
                className={saveStatus === "error" ? "h-8 w-8 gap-2 px-0 text-error sm:h-8 sm:w-auto sm:px-3" : "h-8 w-8 gap-2 px-0 sm:h-8 sm:w-auto sm:px-3"}
                size="default"
                variant="outline"
              >
                <Save className="h-5 w-5" />
                <span className="hidden sm:inline">{saveStatusLabel}</span>
              </Button>
            )}
            <Button aria-label="Share project" className="h-8 w-8 gap-2 px-0 sm:h-8 sm:w-auto sm:px-3" onClick={onShare} size="default" variant="outline">
              <Share2 className="h-5 w-5" />
              <span className="hidden sm:inline">Share</span>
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
              className="h-8 w-8 gap-2 bg-brand px-0 text-bg-base hover:bg-brand/80 sm:h-8 sm:w-auto sm:px-3"
              onClick={onAiSidebarToggle}
              size="default"
            >
              <Sparkles className="h-5 w-5" />
              <span className="hidden sm:inline">AI</span>
            </Button>
          </>
        )}
        <UserButton showName={!workspaceMode} />
      </div>
    </header>
  );
}
