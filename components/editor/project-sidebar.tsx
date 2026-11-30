"use client";

import { FolderOpen, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EmptyProjectsStateProps {
  description: string;
}

function EmptyProjectsState({ description }: EmptyProjectsStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <FolderOpen aria-hidden="true" className="mb-3 h-8 w-8 text-copy-faint" />
      <p className="text-sm font-medium text-copy-secondary">No projects yet</p>
      <p className="mt-1 text-sm text-copy-muted">{description}</p>
    </div>
  );
}

export function ProjectSidebar({ isOpen, onClose }: ProjectSidebarProps) {
  return (
    <aside
      aria-hidden={!isOpen}
      className={`fixed top-16 bottom-4 left-4 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/95 shadow-2xl backdrop-blur transition-all duration-200 ease-out ${
        isOpen
          ? "translate-x-0 opacity-100"
          : "pointer-events-none -translate-x-[calc(100%+1rem)] opacity-0"
      }`}
    >
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
        <h2 className="text-base font-semibold text-copy-primary">Projects</h2>
        <Button
          aria-label="Close projects sidebar"
          onClick={onClose}
          size="icon-sm"
          variant="ghost"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <Tabs className="min-h-0 flex-1 gap-0" defaultValue="my-projects">
        <TabsList className="mx-4 mt-4 grid w-auto grid-cols-2" variant="default">
          <TabsTrigger value="my-projects">My Projects</TabsTrigger>
          <TabsTrigger value="shared">Shared</TabsTrigger>
        </TabsList>
        <TabsContent className="min-h-0" value="my-projects">
          <EmptyProjectsState description="Create a project to start designing." />
        </TabsContent>
        <TabsContent className="min-h-0" value="shared">
          <EmptyProjectsState description="Projects shared with you will appear here." />
        </TabsContent>
      </Tabs>

      <div className="border-t border-surface-border p-4">
        <Button className="w-full" type="button">
          <Plus className="h-5 w-5" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
