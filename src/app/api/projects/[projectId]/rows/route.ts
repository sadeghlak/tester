import { NextResponse } from "next/server";
import { requireProjectMembership } from "@/lib/permissions";
import { prisma } from "@/lib/db";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { projectId } = await params;
  await requireProjectMembership(projectId);

  const rows = await prisma.projectRow.findMany({
    where: { projectId },
    include: {
      basalamRecord: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ rows });
}
