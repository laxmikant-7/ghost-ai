"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";

import type { ProjectSummary } from "@/lib/projects/data";

export type ProjectDialog = "create" | "rename" | "delete" | null;

interface ProjectResponse {
  project: ProjectSummary;
}

function isProjectResponse(value: unknown): value is ProjectResponse {
  if (typeof value !== "object" || value === null || !("project" in value)) {
    return false;
  }

  const project = value.project;
  return (
    typeof project === "object" &&
    project !== null &&
    "id" in project &&
    "name" in project &&
    typeof project.id === "string" &&
    typeof project.name === "string"
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createRoomSuffix() {
  return crypto.randomUUID().slice(0, 8);
}

export function useProjectActions() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeDialog, setActiveDialog] = useState<ProjectDialog>(null);
  const [activeProject, setActiveProject] = useState<ProjectSummary | undefined>();
  const [projectName, setProjectName] = useState("");
  const [roomSuffix, setRoomSuffix] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const roomIdPreview = `${slugify(projectName) || "your-project"}-${roomSuffix}`;

  function openCreateDialog() {
    setActiveProject(undefined);
    setProjectName("");
    setRoomSuffix(createRoomSuffix());
    setErrorMessage(null);
    setActiveDialog("create");
  }

  function openRenameDialog(project: ProjectSummary) {
    setActiveProject(project);
    setProjectName(project.name);
    setErrorMessage(null);
    setActiveDialog("rename");
  }

  function openDeleteDialog(project: ProjectSummary) {
    setActiveProject(project);
    setErrorMessage(null);
    setActiveDialog("delete");
  }

  function closeDialog() {
    setActiveDialog(null);
    setActiveProject(undefined);
    setErrorMessage(null);
  }

  async function createProject() {
    if (!projectName.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/projects", {
        body: JSON.stringify({ name: projectName.trim() }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      const data: unknown = await response.json();
      if (!response.ok || !isProjectResponse(data)) {
        throw new Error("Unable to create project.");
      }

      closeDialog();
      router.push(`/editor/${data.project.id}`);
    } catch {
      setErrorMessage("Unable to create project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function renameProject() {
    if (!activeProject || !projectName.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/projects/${activeProject.id}`, {
        body: JSON.stringify({ name: projectName.trim() }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Unable to rename project.");
      }

      closeDialog();
      router.refresh();
    } catch {
      setErrorMessage("Unable to rename project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteProject() {
    if (!activeProject) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/projects/${activeProject.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete project.");
      }

      const isActiveWorkspace = pathname === `/editor/${activeProject.id}`;
      closeDialog();

      if (isActiveWorkspace) {
        router.push("/editor");
      } else {
        router.refresh();
      }
    } catch {
      setErrorMessage("Unable to delete project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    activeDialog,
    activeProject,
    closeDialog,
    createProject,
    deleteProject,
    errorMessage,
    isLoading,
    openCreateDialog,
    openDeleteDialog,
    openRenameDialog,
    projectName,
    renameProject,
    roomIdPreview,
    setProjectName,
  };
}
