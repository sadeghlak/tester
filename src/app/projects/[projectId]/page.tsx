import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { requireProjectMembership } from "@/lib/permissions";
import { prisma } from "@/lib/db";

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const access = await requireProjectMembership(projectId);

  const [columnCount, rowCount, memberCount, latestSyncRun] = await Promise.all([
    prisma.projectColumn.count({ where: { projectId } }),
    prisma.projectRow.count({ where: { projectId } }),
    prisma.projectMembership.count({ where: { projectId } }),
    prisma.syncRun.findFirst({
      where: { projectId },
      orderBy: { startedAt: "desc" },
    }),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 rounded-[2rem] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/projects" className="hover:text-slate-800">
              پروژه‌ها
            </Link>
            <span>/</span>
            <span>{access.project.name}</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950">{access.project.name}</h1>
          <p className="mt-2 text-sm text-slate-600">{access.project.description || "برای این پروژه هنوز توضیحی ثبت نشده است."}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">{access.projectRole}</span>
          <LogoutButton className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800" />
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-[2rem] bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">ستون‌ها</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{columnCount}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">ردیف‌ها</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{rowCount}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">اعضا</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{memberCount}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">آخرین سینک</p>
          <p className="mt-2 text-sm font-medium text-slate-950">
            {latestSyncRun ? latestSyncRun.status : "هنوز اجرا نشده"}
          </p>
        </div>
      </section>

      <section className="rounded-[2rem] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-950">وضعیت فاز فعلی</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          در این فاز، پوسته پروژه و لایه‌های احراز هویت، نقش‌ها، مدیریت کاربران و پروژه‌ها آماده شده‌اند. جدول اکسل‌مانند و سینک واقعی باسلام در فاز بعدی روی همین پایه اضافه می‌شود.
        </p>
      </section>
    </main>
  );
}
