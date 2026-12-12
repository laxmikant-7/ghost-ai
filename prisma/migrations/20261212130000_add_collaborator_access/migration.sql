CREATE TYPE "CollaboratorAccess" AS ENUM ('VIEW', 'EDIT');

ALTER TABLE "ProjectCollaborator"
ADD COLUMN "access" "CollaboratorAccess" NOT NULL DEFAULT 'EDIT';
