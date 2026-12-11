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
    <header className="grid h-[4.25rem] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-surface-border bg-surface px-4">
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
      <div className="flex items-center justify-self-end">
        {projectName && (
          <>
            <Button
              aria-label={`Canvas ${saveStatusLabel.toLowerCase()}`}
              className={saveStatus === "error" ? "gap-2 px-3 text-error" : "gap-2 px-3"}
              size="default"
              variant="outline"
            >
              <Save className="h-5 w-5" />
              <span>{saveStatusLabel}</span>
            </Button>
            <Button aria-label="Share project" className="gap-2 px-3" onClick={onShare} size="default" variant="outline">
              <Share2 className="h-5 w-5" />
              <span>Share</span>
            </Button>
            <Button
              aria-label="Open starter templates"
              className="gap-2 px-3"
              onClick={onStarterTemplates}
              size="default"
              variant="outline"
            >
              <LayoutTemplate className="h-5 w-5" />
              <span>Templates</span>
            </Button>
            <UserGuideDialog />
            <Button
              aria-label={isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"}
              className="gap-2 bg-brand px-3 text-base hover:bg-brand/80"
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
