import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await requireUser();

  const projects =
    user.systemRole === "SYSTEM_ADMIN"
      ? await prisma.project.findMany({
          orderBy: { createdAt: "desc" },
        })
      : await prisma.project.findMany({
          where: {
            memberships: {
              some: {
                userId: user.id,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        });

  return NextResponse.json({ projects });
}
