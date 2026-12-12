import { auth, currentUser } from "@clerk/nextjs/server";

import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { getProjectLists } from "@/lib/projects/data";

export default async function EditorPage() {
  const { userId } = await auth();

  if (!userId) {
    await auth.protect();
    return null;
  }

  const user = await currentUser();
  const email =
    user?.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;
  const { ownedProjects, sharedProjects } = await getProjectLists(userId, email);

  return (
    <EditorWorkspace
      ownedProjects={ownedProjects}
      sharedProjects={sharedProjects}
    />
  );
}
