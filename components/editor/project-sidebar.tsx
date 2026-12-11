"use client";

import { FolderOpen, Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MockProject } from "@/hooks/use-project-dialogs";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: () => void;
  onDeleteProject: (project: MockProject) => void;
  onRenameProject: (project: MockProject) => void;
  projects: MockProject[];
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

interface ProjectListProps {
  projects: MockProject[];
  onDeleteProject: (project: MockProject) => void;
  onRenameProject: (project: MockProject) => void;
}

function ProjectList({ projects, onDeleteProject, onRenameProject }: ProjectListProps) {
  if (projects.length === 0) {
    return <EmptyProjectsState description="Create a project to start designing." />;
  }

  return (
    <div className="space-y-1 px-3 py-3">
      {projects.map((project) => (
        <div className="group flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-subtle" key={project.id}>
          <button className="min-w-0 flex-1 text-left" type="button">
            <span className="block truncate text-sm font-medium text-copy-primary">{project.name}</span>
            <span className="block truncate font-mono text-xs text-copy-muted">{project.slug}</span>
          </button>
          {project.owned && (
            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
              <Button aria-label={`Rename ${project.name}`} onClick={() => onRenameProject(project)} size="icon-xs" variant="ghost">
                <Pencil />
              </Button>
              <Button aria-label={`Delete ${project.name}`} onClick={() => onDeleteProject(project)} size="icon-xs" variant="ghost">
                <Trash2 />
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function ProjectSidebar({
  isOpen,
  onClose,
  onCreateProject,
  onDeleteProject,
  onRenameProject,
  projects,
}: ProjectSidebarProps) {
  const ownedProjects = projects.filter((project) => project.owned);
  const sharedProjects = projects.filter((project) => !project.owned);

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close projects sidebar"
          className="fixed inset-0 z-10 bg-base/60 md:hidden"
          onClick={onClose}
          type="button"
        />
      )}
      <aside
        aria-hidden={!isOpen}
        className={`fixed top-16 bottom-4 left-4 z-20 flex w-[calc(100%-2rem)] max-w-80 flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/95 shadow-2xl backdrop-blur transition-all duration-200 ease-out ${
        isOpen
          ? "translate-x-0 opacity-100"
          : "pointer-events-none -translate-x-[calc(100%+1rem)] opacity-0"
      }`}
      >
        <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
          <h2 className="text-base font-semibold text-copy-primary">Projects</h2>
          <Button aria-label="Close projects sidebar" onClick={onClose} size="icon-sm" variant="ghost">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <Tabs className="min-h-0 flex-1 gap-0" defaultValue="my-projects">
          <TabsList className="mx-4 mt-4 grid w-auto grid-cols-2" variant="default">
            <TabsTrigger value="my-projects">My Projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
          <TabsContent className="min-h-0 flex-1 overflow-y-auto" value="my-projects">
            <ProjectList onDeleteProject={onDeleteProject} onRenameProject={onRenameProject} projects={ownedProjects} />
          </TabsContent>
          <TabsContent className="min-h-0 flex-1 overflow-y-auto" value="shared">
            <ProjectList onDeleteProject={onDeleteProject} onRenameProject={onRenameProject} projects={sharedProjects} />
          </TabsContent>
        </Tabs>

        <div className="border-t border-surface-border p-4">
          <Button className="w-full" onClick={onCreateProject} type="button">
            <Plus className="h-5 w-5" />
            New Project
          </Button>
        </div>
      </aside>
    </>
  );
}
