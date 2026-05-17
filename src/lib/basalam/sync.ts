import { SyncRunStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function createPendingSyncRun(projectId: string, triggeredById: string) {
  return prisma.syncRun.create({
    data: {
      projectId,
      triggeredById,
      status: SyncRunStatus.PENDING,
    },
  });
}
