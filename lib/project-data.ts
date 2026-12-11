import { prisma } from "@/lib/prisma";

export interface ProjectSummary {
  id: string;
  name: string;
}

export async function getProjectLists(userId: string, email?: string) {
  const [ownedProjects, sharedProjects] = await Promise.all([
    prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
      where: { ownerId: userId },
    }),
    email
      ? prisma.project.findMany({
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true },
          where: { collaborators: { some: { email } } },
        })
      : Promise.resolve([]),
  ]);

  return { ownedProjects, sharedProjects };
}
