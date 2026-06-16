import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SurfaceCard } from "@/components/ui/surface-card";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProjectRoleLabel } from "@/lib/ui-labels";

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function ProjectsPage() {
  const user = await requireUser();

  const projects =
    user.systemRole === "SYSTEM_ADMIN"
      ? await prisma.project.findMany({
          orderBy: { createdAt: "desc" },
          include: {
            memberships: true,
          },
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
          include: {
            memberships: {
              where: {
                userId: user.id,
              },
            },
          },
        });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        kicker="فضای کاری شما"
        title={`سلام ${user.name}`}
        description="پروژه‌هایی که به آن‌ها دسترسی داری از اینجا قابل مشاهده‌اند. هر کارت خلاصه‌ای روشن از وضعیت و نقش تو در همان پروژه را نشان می‌دهد."
        actions={
          <>
            {user.systemRole === "SYSTEM_ADMIN" ? (
              <Link href="/admin" className={buttonStyles({ variant: "primary" })}>
                پنل ادمین
              </Link>
            ) : null}
            <LogoutButton variant="secondary" />
          </>
        }
      >
        <Badge variant="strong" size="md">
          {projects.length} پروژه
        </Badge>
        <Badge size="md">{user.systemRole === "SYSTEM_ADMIN" ? "دسترسی کامل" : "فهرست پروژه‌های فعال شما"}</Badge>
      </PageHeader>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.length === 0 ? (
          <SurfaceCard className="border-dashed p-6">
            <p className="text-base font-medium text-slate-900">هنوز پروژه‌ای برای این حساب ثبت نشده است.</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              بعد از تخصیص دسترسی یا ساخت پروژه، کارت‌های این بخش به‌صورت خودکار نمایش داده می‌شوند.
            </p>
          </SurfaceCard>
        ) : (
          projects.map((project) => {
            const role = user.systemRole === "SYSTEM_ADMIN" ? "PROJECT_MANAGER" : project.memberships[0]?.role;
            const roleLabel = role ? getProjectRoleLabel(role as "PROJECT_MANAGER" | "EDITOR" | "VIEWER") : "بدون نقش";

            return (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <SurfaceCard variant="interactive" className="h-full p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <Badge>{roleLabel}</Badge>
                    <span className="text-sm text-slate-400">مشاهده</span>
                  </div>

                  <h2 className="mt-5 text-lg font-semibold tracking-tight text-slate-950">{project.name}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{project.description || "برای این پروژه هنوز توضیحی ثبت نشده است."}</p>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-500">
                    <span>آخرین بروزرسانی</span>
                    <span className="font-medium text-slate-700">{dateFormatter.format(project.updatedAt)}</span>
                  </div>
                </SurfaceCard>
              </Link>
            );
          })
        )}
      </section>
    </main>
  );
}
