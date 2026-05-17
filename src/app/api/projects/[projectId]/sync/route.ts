import { NextResponse } from "next/server";
import { canManageProject, requireProjectMembership } from "@/lib/permissions";
import { createPendingSyncRun } from "@/lib/basalam/sync";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  const { projectId } = await params;
  const access = await requireProjectMembership(projectId);

  if (!canManageProject(access.projectRole)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const syncRun = await createPendingSyncRun(projectId, access.user.id);

  return NextResponse.json({ syncRun }, { status: 201 });
}
