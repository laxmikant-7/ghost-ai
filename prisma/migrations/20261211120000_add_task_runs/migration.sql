-- CreateTable
CREATE TABLE "TaskRun" (
    "id" TEXT NOT NULL,
    "run_id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TaskRun_run_id_key" ON "TaskRun"("run_id");

-- CreateIndex
CREATE INDEX "TaskRun_run_id_idx" ON "TaskRun"("run_id");

-- CreateIndex
CREATE INDEX "TaskRun_user_id_project_id_idx" ON "TaskRun"("user_id", "project_id");

-- AddForeignKey
ALTER TABLE "TaskRun" ADD CONSTRAINT "TaskRun_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
