import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/editor/access-denied";
import { ProjectWorkspace } from "@/components/editor/project-workspace";
import { getProjectLists } from "@/lib/projects/data";
import { getCurrentClerkIdentity, getProjectAccess } from "@/lib/projects/access";

interface ProjectWorkspacePageProps {
  params: Promise<{ roomId: string }>;
}

interface ProjectWorkspacePageProps {
  params: Promise<{ roomId: string }>;
}

function WorkspaceLoading() {
  return <main className="min-h-dvh bg-base" />;
}

export default function ProjectWorkspacePage(props: ProjectWorkspacePageProps) {
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <ProjectWorkspaceContent {...props} />
    </Suspense>
  );
}

async function ProjectWorkspaceContent({
  params,
}: ProjectWorkspacePageProps) {
  const identity = await getCurrentClerkIdentity();

  if (!identity) {
    redirect("/sign-in");
  }

  const { roomId } = await params;
  const access = await getProjectAccess(roomId, identity);

  if (!access) {
    return <AccessDenied />;
  }

  const { ownedProjects, sharedProjects } = await getProjectLists(
    identity.userId,
    identity.primaryEmail ?? undefined,
  );

  return (
    <ProjectWorkspace
      canEdit={access.canEdit}
      canManage={access.isOwner}
      ownedProjects={ownedProjects}
      projectName={access.project.name}
      roomId={roomId}
      sharedProjects={sharedProjects}
    />
  );
}
