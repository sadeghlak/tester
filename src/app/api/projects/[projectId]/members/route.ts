import { NextResponse } from "next/server";
import { requireProjectMembership } from "@/lib/permissions";
import { prisma } from "@/lib/db";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { projectId } = await params;
  await requireProjectMembership(projectId);

  const memberships = await prisma.projectMembership.findMany({
    where: { projectId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          systemRole: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ memberships });
}
