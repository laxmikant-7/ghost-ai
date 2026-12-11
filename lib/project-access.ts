import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export interface ClerkIdentity {
  userId: string;
  primaryEmail: string | null;
}

export async function getCurrentClerkIdentity(): Promise<ClerkIdentity | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const user = await currentUser();
  const primaryEmail =
    user?.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? null;

  return { primaryEmail, userId };
}

export async function getProjectAccess(
  projectId: string,
  identity: ClerkIdentity,
) {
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
    return { project, isOwner: true };
  }

  if (!identity.primaryEmail) {
    return null;
  }

  const collaborator = await prisma.projectCollaborator.findUnique({
    select: { id: true },
    where: {
      projectId_email: {
        email: identity.primaryEmail,
        projectId,
      },
    },
  });

  return collaborator ? { project, isOwner: false } : null;
}
