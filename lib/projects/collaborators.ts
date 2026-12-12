import { clerkClient } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export interface CollaboratorSummary {
  access: "view" | "edit";
  displayName: string;
  email: string;
  id: string;
  imageUrl: string | null;
}

export async function getProjectCollaborators(projectId: string) {
  const collaborators = await prisma.projectCollaborator.findMany({
    orderBy: { createdAt: "asc" },
    select: { access: true, email: true, id: true },
    where: { projectId },
  });

  if (collaborators.length === 0) {
    return [];
  }

  const emailAddresses = collaborators.map((collaborator) => collaborator.email);
  let users: Awaited<ReturnType<NonNullable<Awaited<ReturnType<typeof clerkClient>>>["users"]["getUserList"]>>["data"] = [];

  try {
    const client = await clerkClient();
    users = (await client.users.getUserList({ emailAddress: emailAddresses })).data;
  } catch {
    users = [];
  }

  const usersByEmail = new Map(
    users.flatMap((user) =>
      user.emailAddresses.map((address) => [address.emailAddress.toLowerCase(), user] as const),
    ),
  );

  return collaborators.map((collaborator) => {
    const email = collaborator.email.toLowerCase();
    const user = usersByEmail.get(email);
    const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

    return {
      access: collaborator.access === "VIEW" ? "view" : "edit",
      displayName: displayName || collaborator.email,
      email: collaborator.email,
      id: collaborator.id,
      imageUrl: user?.imageUrl ?? null,
    };
  });
}
