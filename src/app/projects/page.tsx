import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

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
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 rounded-[2rem] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">پروژه‌ها</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">سلام {user.name}</h1>
          <p className="mt-2 text-sm text-slate-600">فهرست پروژه‌هایی که به آن‌ها دسترسی داری از اینجا نمایش داده می‌شود.</p>
        </div>
        <div className="flex items-center gap-3">
          {user.systemRole === "SYSTEM_ADMIN" ? (
            <Link href="/admin" className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              پنل ادمین
            </Link>
          ) : null}
          <LogoutButton className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800" />
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white p-6 text-sm text-slate-500">
            هنوز پروژه‌ای برای این کاربر ثبت نشده است.
          </div>
        ) : (
          projects.map((project) => {
            const role = user.systemRole === "SYSTEM_ADMIN" ? "PROJECT_MANAGER" : project.memberships[0]?.role;

            return (
              <Link key={project.id} href={`/projects/${project.id}`} className="rounded-[2rem] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-xs font-medium text-slate-500">{role}</p>
                <h2 className="mt-3 text-lg font-semibold text-slate-950">{project.name}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{project.description || "بدون توضیح"}</p>
              </Link>
            );
          })
        )}
      </section>
    </main>
  );
}
