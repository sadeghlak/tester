"use server";

import { hash } from "bcryptjs";
import { ProjectRole, SystemRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSystemAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const createUserSchema = z.object({
  name: z.string().trim().min(2),
  username: z.string().trim().min(3),
  password: z.string().min(8),
  systemRole: z.nativeEnum(SystemRole),
});

const createProjectSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().optional(),
});

const assignMembershipSchema = z.object({
  projectId: z.string().trim().min(1),
  userId: z.string().trim().min(1),
  role: z.nativeEnum(ProjectRole),
});

function goToAdmin(params: Record<string, string>): never {
  const searchParams = new URLSearchParams(params);
  return redirect(`/admin?${searchParams.toString()}`);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export async function createUserAction(formData: FormData) {
  const admin = await requireSystemAdmin();
  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    systemRole: formData.get("systemRole"),
  });

  if (!parsed.success) {
    goToAdmin({ error: "اطلاعات کاربر معتبر نیست." });
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        username: parsed.data.username,
        passwordHash,
        systemRole: parsed.data.systemRole,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "create_user",
        entityType: "user",
        entityId: user.id,
        payload: {
          username: user.username,
          systemRole: user.systemRole,
        },
      },
    });
  } catch {
    goToAdmin({ error: "ساخت کاربر انجام نشد. شاید نام کاربری تکراری باشد." });
  }

  revalidatePath("/admin");
  goToAdmin({ message: "کاربر جدید ساخته شد." });
}

export async function createProjectAction(formData: FormData) {
  const admin = await requireSystemAdmin();
  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    goToAdmin({ error: "اطلاعات پروژه معتبر نیست." });
  }

  const baseSlug = slugify(parsed.data.name) || `project-${Date.now()}`;
  const existingCount = await prisma.project.count({
    where: {
      slug: {
        startsWith: baseSlug,
      },
    },
  });

  const slug = existingCount === 0 ? baseSlug : `${baseSlug}-${existingCount + 1}`;

  try {
    const project = await prisma.project.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description || null,
        createdById: admin.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        projectId: project.id,
        action: "create_project",
        entityType: "project",
        entityId: project.id,
        payload: {
          slug: project.slug,
        },
      },
    });
  } catch {
    goToAdmin({ error: "ساخت پروژه انجام نشد." });
  }

  revalidatePath("/admin");
  revalidatePath("/projects");
  goToAdmin({ message: "پروژه جدید ساخته شد." });
}

export async function assignProjectMembershipAction(formData: FormData) {
  const admin = await requireSystemAdmin();
  const parsed = assignMembershipSchema.safeParse({
    projectId: formData.get("projectId"),
    userId: formData.get("userId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    goToAdmin({ error: "اطلاعات دسترسی معتبر نیست." });
  }

  try {
    const membership = await prisma.projectMembership.upsert({
      where: {
        projectId_userId: {
          projectId: parsed.data.projectId,
          userId: parsed.data.userId,
        },
      },
      update: {
        role: parsed.data.role,
      },
      create: {
        projectId: parsed.data.projectId,
        userId: parsed.data.userId,
        role: parsed.data.role,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        projectId: membership.projectId,
        action: "assign_membership",
        entityType: "project_membership",
        entityId: membership.id,
        payload: {
          role: membership.role,
          userId: membership.userId,
        },
      },
    });
  } catch {
    goToAdmin({ error: "ثبت دسترسی پروژه انجام نشد." });
  }

  revalidatePath("/admin");
  revalidatePath("/projects");
  goToAdmin({ message: "دسترسی پروژه ثبت شد." });
}
