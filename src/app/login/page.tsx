import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { Badge } from "@/components/ui/badge";
import { SurfaceCard } from "@/components/ui/surface-card";
import { getCurrentUser } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.systemRole === "SYSTEM_ADMIN" ? "/admin" : "/projects");
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const callbackUrlValue = resolvedSearchParams?.callbackUrl;
  const callbackUrl = Array.isArray(callbackUrlValue)
    ? callbackUrlValue[0]
    : callbackUrlValue;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.96))] p-8 sm:p-10">
          <div className="flex h-full flex-col justify-between gap-8">
            <div>
              <Badge variant="strong" size="md">
                Tester
              </Badge>
              <p className="mt-6 text-sm font-medium text-slate-500">مدیریت سبک و سریع پروژه‌ها</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight text-slate-950 sm:text-4xl sm:leading-tight">
                یک فضای کاری تمیز برای مدیریت A/B تست، دسترسی‌ها و جریان اجرای تیم
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                در این فاز، ورود، فهرست پروژه‌ها و دسترسی‌های اصلی با یک رابط نرم، حرفه‌ای و سبک بازطراحی می‌شوند تا هسته محصول سریع‌تر قابل تست باشد.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
                <h2 className="text-sm font-semibold text-slate-900">دسترسی‌ها شفاف‌تر</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  نقش‌ها، پروژه‌ها و مسیر ورود با تمرکز روی خوانایی فارسی و RTL منظم نمایش داده می‌شوند.
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
                <h2 className="text-sm font-semibold text-slate-900">ظاهر سبک‌تر</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  بدون کتابخانه‌های سنگین و فقط با همان stack فعلی، تجربه‌ای تمیزتر و حرفه‌ای‌تر ساخته می‌شود.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-950 p-5 text-white shadow-sm">
              <p className="text-sm text-slate-300">ورود اولیه</p>
              <div className="mt-3 space-y-1 text-sm sm:text-base">
                <p>
                  <span className="text-slate-300">username:</span> admin
                </p>
                <p>
                  <span className="text-slate-300">password:</span> admin12345
                </p>
              </div>
            </div>
          </div>
        </SurfaceCard>

        <section className="flex items-center">
          <div className="w-full">
            <LoginForm callbackUrl={callbackUrl} />
          </div>
        </section>
      </div>
    </main>
  );
}
