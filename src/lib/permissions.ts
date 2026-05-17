import { ProjectRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export function canManageProject(role: ProjectRole | null) {
  return role === ProjectRole.PROJECT_MANAGER;
}

export function canEditProject(role: ProjectRole | null) {
  return role === ProjectRole.PROJECT_MANAGER || role === ProjectRole.EDITOR;
}

export async function getProjectAccess(projectId: string, userId: string) {
  const membership = await prisma.projectMembership.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
  });

  return membership;
}

export async function requireProjectMembership(projectId: string) {
  const user = await requireUser();
  const project = await prisma.project.findUnique({
    where: {
      id: projectId,
    },
    include: {
      memberships: true,
    },
  });

  if (!project) {
    redirect("/projects");
  }

  if (user.systemRole === "SYSTEM_ADMIN") {
    return {
      user,
      project,
      membership: null,
      projectRole: ProjectRole.PROJECT_MANAGER,
    };
  }

  const membership = project.memberships.find((item) => item.userId === user.id) ?? null;

  if (!membership) {
    redirect("/projects");
  }

  return {
    user,
    project,
    membership,
    projectRole: membership.role,
  };
}
