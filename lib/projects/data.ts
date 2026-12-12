import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/projects/access";

export interface ProjectSummary {
  id: string;
  name: string;
}

export async function getProjectLists(userId: string, email?: string) {
  const normalizedEmail = normalizeEmail(email);
  const [ownedProjects, sharedProjects] = await Promise.all([
    prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
      where: { ownerId: userId },
    }),
    normalizedEmail
      ? prisma.project.findMany({
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true },
          where: {
            collaborators: {
              some: {
                email: { equals: normalizedEmail, mode: "insensitive" },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  return { ownedProjects, sharedProjects };
}
