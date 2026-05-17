import Link from "next/link";
import { ProjectRole, SystemRole } from "@prisma/client";
import { LogoutButton } from "@/components/logout-button";
import {
  assignProjectMembershipAction,
  createProjectAction,
  createUserAction,
} from "@/lib/actions/admin";
import { requireSystemAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const user = await requireSystemAdmin();
  const [users, projects] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        memberships: {
          include: {
            project: true,
          },
        },
      },
    }),
    prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        memberships: {
          include: {
            user: true,
          },
        },
      },
    }),
  ]);

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const messageValue = resolvedSearchParams?.message;
  const errorValue = resolvedSearchParams?.error;
  const message = Array.isArray(messageValue) ? messageValue[0] : messageValue;
  const error = Array.isArray(errorValue) ? errorValue[0] : errorValue;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 rounded-[2rem] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">ادمین اصلی</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">سلام {user.name}</h1>
          <p className="mt-2 text-sm text-slate-600">
            از اینجا می‌توانی کاربر بسازی، پروژه تعریف کنی و سطح دسترسی هر پروژه را مشخص کنی.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/projects"
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            مشاهده پروژه‌ها
          </Link>
          <LogoutButton className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800" />
        </div>
      </header>

      {message ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-3">
        <form action={createUserAction} className="rounded-[2rem] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">ساخت کاربر</h2>
          <div className="mt-5 flex flex-col gap-4">
            <input name="name" required placeholder="نام" className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400" />
            <input name="username" required placeholder="نام کاربری" className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400" />
            <input name="password" required type="password" placeholder="رمز عبور" className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400" />
            <select name="systemRole" defaultValue={SystemRole.USER} className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400">
              <option value={SystemRole.USER}>کاربر عادی</option>
              <option value={SystemRole.SYSTEM_ADMIN}>ادمین اصلی</option>
            </select>
            <button type="submit" className="h-11 rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800">
              ساخت کاربر
            </button>
          </div>
        </form>

        <form action={createProjectAction} className="rounded-[2rem] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">ساخت پروژه</h2>
          <div className="mt-5 flex flex-col gap-4">
            <input name="name" required placeholder="نام پروژه" className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400" />
            <textarea name="description" rows={5} placeholder="توضیح کوتاه" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" />
            <button type="submit" className="h-11 rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800">
              ساخت پروژه
            </button>
          </div>
        </form>

        <form action={assignProjectMembershipAction} className="rounded-[2rem] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">تخصیص دسترسی پروژه</h2>
          <div className="mt-5 flex flex-col gap-4">
            <select name="projectId" required className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400">
              <option value="">انتخاب پروژه</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <select name="userId" required className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400">
              <option value="">انتخاب کاربر</option>
              {users.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.username})
                </option>
              ))}
            </select>
            <select name="role" defaultValue={ProjectRole.VIEWER} className="h-11 rounded-2xl border border-slate-200 px-4 outline-none focus:border-slate-400">
              <option value={ProjectRole.PROJECT_MANAGER}>مدیر پروژه</option>
              <option value={ProjectRole.EDITOR}>ویرایش‌گر</option>
              <option value={ProjectRole.VIEWER}>بیننده</option>
            </select>
            <button type="submit" className="h-11 rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800">
              ثبت دسترسی
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">کاربران</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{users.length} کاربر</span>
          </div>
          <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-right text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">نام</th>
                  <th className="px-4 py-3 font-medium">نام کاربری</th>
                  <th className="px-4 py-3 font-medium">نقش</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {users.map((member) => (
                  <tr key={member.id}>
                    <td className="px-4 py-3 text-slate-800">{member.name}</td>
                    <td className="px-4 py-3 text-slate-600">{member.username}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {member.systemRole === SystemRole.SYSTEM_ADMIN ? "ادمین اصلی" : "کاربر"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">پروژه‌ها</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{projects.length} پروژه</span>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            {projects.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                هنوز پروژه‌ای ساخته نشده است.
              </div>
            ) : (
              projects.map((project) => (
                <div key={project.id} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium text-slate-900">{project.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{project.description || "بدون توضیح"}</p>
                    </div>
                    <Link href={`/projects/${project.id}`} className="text-sm font-medium text-slate-900 underline-offset-4 hover:underline">
                      ورود به پروژه
                    </Link>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.memberships.length === 0 ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">بدون عضو</span>
                    ) : (
                      project.memberships.map((membership) => (
                        <span key={membership.id} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                          {membership.user.username} · {membership.role}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
