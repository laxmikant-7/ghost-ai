"use client";

import { FolderOpen, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectSummary } from "@/lib/projects/data";

interface ProjectSidebarProps {
  activeProjectId?: string;
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: () => void;
  onDeleteProject: (project: ProjectSummary) => void;
  onRenameProject: (project: ProjectSummary) => void;
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  workspaceMode?: boolean;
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
  activeProjectId?: string;
  metadataLabel: string;
  projects: ProjectSummary[];
  onDeleteProject: (project: ProjectSummary) => void;
  onRenameProject: (project: ProjectSummary) => void;
  showActions: boolean;
}

function ProjectList({
  activeProjectId,
  metadataLabel,
  onDeleteProject,
  onRenameProject,
  projects,
  showActions,
}: ProjectListProps) {
  const router = useRouter();

  if (projects.length === 0) {
    return <EmptyProjectsState description="Create a project to start designing." />;
  }

  return (
    <div className="space-y-1 px-3 py-3">
      {projects.map((project) => (
        <div
          className={`group flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-subtle ${
            activeProjectId === project.id ? "bg-subtle" : ""
          }`}
          key={project.id}
        >
          <button
            className="min-w-0 flex-1 text-left"
            onClick={() => router.push(`/editor/${project.id}`)}
            type="button"
            aria-current={activeProjectId === project.id ? "page" : undefined}
          >
            <span className="block truncate text-sm font-medium text-copy-primary">{project.name}</span>
            <span className="block truncate text-xs text-copy-muted">{metadataLabel}</span>
          </button>
          {showActions && (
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
  activeProjectId,
  isOpen,
  onClose,
  onCreateProject,
  onDeleteProject,
  onRenameProject,
  ownedProjects,
  sharedProjects,
  workspaceMode = false,
}: ProjectSidebarProps) {
  const layoutClasses = workspaceMode
    ? "fixed bottom-3 left-3 top-[4.25rem] z-40 flex w-[calc(100%-1.5rem)] max-w-[23.5rem] shadow-2xl md:relative md:inset-auto md:z-0 md:h-full md:w-[23.5rem] md:max-w-none md:shrink-0 md:rounded-2xl md:shadow-none"
    : "fixed top-16 bottom-4 left-4 z-20 flex w-[calc(100%-2rem)] max-w-80 shadow-2xl";
  const visibilityClasses = isOpen
    ? workspaceMode
      ? "flex w-[23.5rem] translate-x-0 opacity-100"
      : "translate-x-0 opacity-100"
    : workspaceMode
      ? "hidden w-0"
      : "pointer-events-none -translate-x-[calc(100%+1rem)] opacity-0";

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
        className={`${layoutClasses} flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/95 backdrop-blur transition-all duration-200 ease-out ${visibilityClasses}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-surface-border px-5">
          <h2 className="text-base font-semibold text-copy-primary">Projects</h2>
          <Button aria-label="Close projects sidebar" onClick={onClose} size="icon-sm" variant="ghost">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <Tabs className="min-h-0 flex-1 gap-0" defaultValue="my-projects">
          <TabsList className="mx-4 mt-4 grid w-auto grid-cols-2 rounded-xl bg-subtle p-1" variant="default">
            <TabsTrigger value="my-projects">My Projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
          <TabsContent className="min-h-0 flex-1 overflow-y-auto" value="my-projects">
            <ProjectList
              activeProjectId={activeProjectId}
              metadataLabel="Personal workspace"
              onDeleteProject={onDeleteProject}
              onRenameProject={onRenameProject}
              projects={ownedProjects}
              showActions
            />
          </TabsContent>
          <TabsContent className="min-h-0 flex-1 overflow-y-auto" value="shared">
            <ProjectList
              activeProjectId={activeProjectId}
              metadataLabel="Shared workspace"
              onDeleteProject={onDeleteProject}
              onRenameProject={onRenameProject}
              projects={sharedProjects}
              showActions={false}
            />
          </TabsContent>
        </Tabs>

        <div className="border-t border-surface-border p-4">
          <Button className="h-10 w-full bg-brand text-bg-base hover:bg-brand/80" onClick={onCreateProject} type="button">
            <Plus className="h-5 w-5" />
            New Project
          </Button>
        </div>
      </aside>
    </>
  );
}
