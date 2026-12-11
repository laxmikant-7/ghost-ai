"use client";

import { useMemo, useState } from "react";

export interface MockProject {
  id: string;
  name: string;
  slug: string;
  owned: boolean;
}

export type ProjectDialog = "create" | "rename" | "delete" | null;

export const initialMockProjects: MockProject[] = [
  {
    id: "project-1",
    name: "Payments Platform",
    slug: "payments-platform",
    owned: true,
  },
  {
    id: "project-2",
    name: "Realtime Collaboration",
    slug: "realtime-collaboration",
    owned: true,
  },
  {
    id: "project-3",
    name: "Commerce Architecture",
    slug: "commerce-architecture",
    owned: false,
  },
];

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function useProjectDialogs() {
  const [projects, setProjects] = useState(initialMockProjects);
  const [activeDialog, setActiveDialog] = useState<ProjectDialog>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId),
    [activeProjectId, projects],
  );

  const slugPreview = toSlug(projectName);

  function openCreateDialog() {
    setProjectName("");
    setActiveProjectId(null);
    setActiveDialog("create");
  }

  function openRenameDialog(project: MockProject) {
    setActiveProjectId(project.id);
    setProjectName(project.name);
    setActiveDialog("rename");
  }

  function openDeleteDialog(project: MockProject) {
    setActiveProjectId(project.id);
    setActiveDialog("delete");
  }

  function closeDialog() {
    setActiveDialog(null);
    setActiveProjectId(null);
  }

  function createProject() {
    if (!projectName.trim() || !slugPreview) return;

    setIsLoading(true);
    setProjects((current) => [
      ...current,
      {
        id: `project-${Date.now()}`,
        name: projectName.trim(),
        slug: slugPreview,
        owned: true,
      },
    ]);
    setIsLoading(false);
    closeDialog();
  }

  function renameProject() {
    if (!activeProjectId || !projectName.trim()) return;

    setIsLoading(true);
    setProjects((current) =>
      current.map((project) =>
        project.id === activeProjectId
          ? { ...project, name: projectName.trim(), slug: slugPreview }
          : project,
      ),
    );
    setIsLoading(false);
    closeDialog();
  }

  function deleteProject() {
    if (!activeProjectId) return;

    setIsLoading(true);
    setProjects((current) => current.filter((project) => project.id !== activeProjectId));
    setIsLoading(false);
    closeDialog();
  }

  return {
    activeDialog,
    activeProject,
    closeDialog,
    createProject,
    deleteProject,
    isLoading,
    openCreateDialog,
    openDeleteDialog,
    openRenameDialog,
    projectName,
    projects,
    renameProject,
    setProjectName,
    slugPreview,
  };
}
