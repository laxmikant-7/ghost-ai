import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export interface ClerkIdentity {
  userId: string;
  primaryEmail: string | null;
}

export type ProjectMemberAccess = "view" | "edit";

export interface ProjectAccess {
  access: ProjectMemberAccess;
  canEdit: boolean;
  isOwner: boolean;
  project: {
    id: string;
    name: string;
    ownerId: string;
  };
}

export function normalizeEmail(email: string | null | undefined) {
  const normalized = email?.trim().toLowerCase();

  return normalized || null;
}

export async function getCurrentClerkIdentity(): Promise<ClerkIdentity | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const user = await currentUser();
  const primaryEmail = normalizeEmail(
    user?.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress,
  );

  return { primaryEmail, userId };
}

export async function getProjectAccess(
  projectId: string,
  identity: ClerkIdentity,
): Promise<ProjectAccess | null> {
  const project = await prisma.project.findUnique({
    select: {
      id: true,
      name: true,
      ownerId: true,
    },
    where: { id: projectId },
  });

  if (!project) {
    return null;
  }

  if (project.ownerId === identity.userId) {
    return { access: "edit", canEdit: true, isOwner: true, project };
  }

  if (!identity.primaryEmail) {
    return null;
  }

  const collaborator = await prisma.projectCollaborator.findFirst({
    select: { access: true },
    where: { email: { equals: identity.primaryEmail, mode: "insensitive" }, projectId },
  });

  if (!collaborator) {
    return null;
  }

  const access = collaborator.access === "VIEW" ? "view" : "edit";

  return {
    access,
    canEdit: access === "edit",
    isOwner: false,
    project,
  };
}
