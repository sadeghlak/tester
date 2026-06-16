import Link from "next/link";
import { ProjectRole, SystemRole } from "@prisma/client";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SurfaceCard } from "@/components/ui/surface-card";
import {
  assignProjectMembershipAction,
  createProjectAction,
  createUserAction,
} from "@/lib/actions/admin";
import { requireSystemAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProjectRoleLabel, getSystemRoleLabel } from "@/lib/ui-labels";

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const fieldClassName = "field-control placeholder-dir";
const textAreaClassName = "field-area placeholder-dir";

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

  const adminCount = users.filter((member) => member.systemRole === SystemRole.SYSTEM_ADMIN).length;
  const membershipCount = projects.reduce((total, project) => total + project.memberships.length, 0);

  return (
    <main className="app-container max-w-[1400px]">
      <div className="grid gap-6 xl:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4 xl:sticky xl:top-6 xl:self-start">
          <SurfaceCard className="overflow-hidden p-0">
            <div className="bg-primary-grad px-6 py-7 text-white">
              <p className="text-sm text-white/75">Tester Admin</p>
              <h2 className="mt-3 text-2xl font-semibold leading-tight">مرکز مدیریت و دسترسی‌ها</h2>
              <p className="mt-3 text-sm leading-6 text-white/80">
                ساخت کاربر، تعریف پروژه و تخصیص نقش‌ها را از یک نقطه و با چیدمانی سبک‌تر مدیریت کن.
              </p>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <p className="section-accent">ناوبری سریع</p>
                <div className="mt-4 flex flex-col gap-2">
                  <a href="#admin-forms" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-orange-200 hover:bg-orange-50/60">
                    فرم‌های مدیریتی
                  </a>
                  <a href="#admin-users" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-orange-200 hover:bg-orange-50/60">
                    کاربران
                  </a>
                  <a href="#admin-projects" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-orange-200 hover:bg-orange-50/60">
                    پروژه‌ها و دسترسی‌ها
                  </a>
                </div>
              </div>

              <div className="rounded-3xl border border-orange-100 bg-orange-50/70 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">راهنمای سریع</p>
                <p className="mt-2 leading-6">
                  اول کاربر را بساز، بعد پروژه را تعریف کن و در نهایت نقش او را روی همان پروژه ثبت کن.
                </p>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard variant="subtle" className="p-5">
            <p className="section-accent">نمای کلی</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <div className="rounded-3xl border border-slate-200/80 bg-white/85 p-4">
                <p className="text-sm text-slate-500">کاربران</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{users.length}</p>
              </div>
              <div className="rounded-3xl border border-slate-200/80 bg-white/85 p-4">
                <p className="text-sm text-slate-500">پروژه‌ها</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{projects.length}</p>
              </div>
              <div className="rounded-3xl border border-slate-200/80 bg-white/85 p-4">
                <p className="text-sm text-slate-500">دسترسی‌های ثبت‌شده</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{membershipCount}</p>
              </div>
            </div>
          </SurfaceCard>
        </aside>

        <div className="flex flex-col gap-6">
          <PageHeader
            kicker="ادمین اصلی"
            title={`سلام ${user.name}`}
            description="از اینجا می‌توانی اعضای تیم را تعریف کنی، پروژه‌های جدید بسازی و نقش هر نفر را در هر پروژه مشخص نگه داری. ساختار این صفحه از نظر بصری سبک‌تر شده تا اسکن‌پذیری بهتر شود."
            actions={
              <>
                <Link href="/projects" className={buttonStyles({ variant: "secondary" })}>
                  مشاهده پروژه‌ها
                </Link>
                <LogoutButton variant="primary" />
              </>
            }
          >
            <Badge variant="strong" size="md">
              {adminCount} ادمین اصلی
            </Badge>
            <Badge variant="accent" size="md">
              {membershipCount} تخصیص دسترسی
            </Badge>
          </PageHeader>

          {message ? (
            <SurfaceCard className="border-emerald-200 bg-emerald-50/90 px-5 py-4 text-sm text-emerald-700">
              {message}
            </SurfaceCard>
          ) : null}
          {error ? (
            <SurfaceCard className="border-rose-200 bg-rose-50/90 px-5 py-4 text-sm text-rose-700">
              {error}
            </SurfaceCard>
          ) : null}

          <section id="admin-forms" className="grid gap-4 2xl:grid-cols-3">
            <SurfaceCard className="p-6">
              <p className="section-accent">ایجاد حساب</p>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">ساخت کاربر جدید</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">برای عضو جدید تیم، حساب و نقش سراسری تعریف کن.</p>

              <form action={createUserAction} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="user-name" className="field-label">نام</label>
                  <input id="user-name" name="name" required placeholder="مثلاً الهام محمدی" className={fieldClassName} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="user-username" className="field-label">نام کاربری</label>
                  <input id="user-username" name="username" required dir="ltr" placeholder="elham" className={fieldClassName} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="user-password" className="field-label">رمز عبور</label>
                  <input id="user-password" name="password" required type="password" dir="ltr" placeholder="••••••••" className={fieldClassName} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="user-role" className="field-label">نقش سراسری</label>
                  <select id="user-role" name="systemRole" defaultValue={SystemRole.USER} className={fieldClassName}>
                    <option value={SystemRole.USER}>کاربر</option>
                    <option value={SystemRole.SYSTEM_ADMIN}>ادمین اصلی</option>
                  </select>
                </div>
                <button type="submit" className={buttonStyles({ variant: "primary", size: "field", fullWidth: true })}>
                  ساخت کاربر
                </button>
              </form>
            </SurfaceCard>

            <SurfaceCard className="p-6">
              <p className="section-accent">راه‌اندازی پروژه</p>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">ساخت پروژه</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">پروژه جدید را با نام و توضیح کوتاه ثبت کن تا در فهرست اعضا قابل تخصیص باشد.</p>

              <form action={createProjectAction} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="project-name" className="field-label">نام پروژه</label>
                  <input id="project-name" name="name" required placeholder="مثلاً تست صفحه محصول" className={fieldClassName} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="project-description" className="field-label">توضیح کوتاه</label>
                  <textarea id="project-description" name="description" rows={5} placeholder="هدف این پروژه و محدوده تست را خیلی کوتاه بنویس." className={textAreaClassName} />
                </div>
                <button type="submit" className={buttonStyles({ variant: "primary", size: "field", fullWidth: true })}>
                  ساخت پروژه
                </button>
              </form>
            </SurfaceCard>

            <SurfaceCard className="p-6">
              <p className="section-accent">کنترل دسترسی</p>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">تخصیص نقش روی پروژه</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">پروژه، کاربر و سطح دسترسی را در یک فرم ثبت کن تا همکاری تیمی سریع‌تر شکل بگیرد.</p>

              <form action={assignProjectMembershipAction} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="membership-project" className="field-label">پروژه</label>
                  <select id="membership-project" name="projectId" required className={fieldClassName}>
                    <option value="">انتخاب پروژه</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="membership-user" className="field-label">کاربر</label>
                  <select id="membership-user" name="userId" required className={fieldClassName}>
                    <option value="">انتخاب کاربر</option>
                    {users.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.username})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="membership-role" className="field-label">نقش پروژه</label>
                  <select id="membership-role" name="role" defaultValue={ProjectRole.VIEWER} className={fieldClassName}>
                    <option value={ProjectRole.PROJECT_MANAGER}>مدیر پروژه</option>
                    <option value={ProjectRole.EDITOR}>ویرایش‌گر</option>
                    <option value={ProjectRole.VIEWER}>بیننده</option>
                  </select>
                </div>
                <button type="submit" className={buttonStyles({ variant: "primary", size: "field", fullWidth: true })}>
                  ثبت دسترسی
                </button>
              </form>
            </SurfaceCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <SurfaceCard id="admin-users" className="p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="section-accent">اعضای سیستم</p>
                  <h2 className="mt-3 text-xl font-semibold text-slate-950">کاربران</h2>
                </div>
                <Badge variant="accent" size="md">{users.length} کاربر</Badge>
              </div>

              <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-right text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">نام</th>
                      <th className="px-4 py-3 font-medium">نام کاربری</th>
                      <th className="px-4 py-3 font-medium">نقش</th>
                      <th className="px-4 py-3 font-medium">پروژه‌ها</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {users.map((member) => (
                      <tr key={member.id}>
                        <td className="px-4 py-3 text-slate-800">{member.name}</td>
                        <td className="px-4 py-3 text-slate-600" dir="ltr">{member.username}</td>
                        <td className="px-4 py-3">
                          <Badge size="sm" variant={member.systemRole === SystemRole.SYSTEM_ADMIN ? "strong" : "neutral"}>
                            {getSystemRoleLabel(member.systemRole)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{member.memberships.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SurfaceCard>

            <SurfaceCard id="admin-projects" className="p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="section-accent">پروژه‌ها و اعضا</p>
                  <h2 className="mt-3 text-xl font-semibold text-slate-950">پروژه‌ها</h2>
                </div>
                <Badge variant="accent" size="md">{projects.length} پروژه</Badge>
              </div>

              <div className="mt-6 flex flex-col gap-4">
                {projects.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-sm text-slate-500">
                    هنوز پروژه‌ای ساخته نشده است.
                  </div>
                ) : (
                  projects.map((project) => (
                    <div key={project.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4 sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="text-base font-semibold text-slate-900">{project.name}</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {project.description || "برای این پروژه هنوز توضیحی ثبت نشده است."}
                          </p>
                        </div>
                        <Link href={`/projects/${project.id}`} className={buttonStyles({ variant: "ghost" })}>
                          ورود به پروژه
                        </Link>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.memberships.length === 0 ? (
                          <Badge size="sm">بدون عضو</Badge>
                        ) : (
                          project.memberships.map((membership) => (
                            <Badge key={membership.id} size="sm" variant="neutral">
                              {membership.user.username} · {getProjectRoleLabel(membership.role)}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </SurfaceCard>
          </section>
        </div>
      </div>
    </main>
  );
}
