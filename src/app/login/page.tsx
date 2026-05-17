import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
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
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex flex-col justify-center rounded-[2rem] bg-slate-950 px-8 py-10 text-white shadow-sm sm:px-10">
          <p className="text-sm text-slate-300">Tester</p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
            بستر لوکال مدیریت پروژه‌های A/B تست و کنترل گروپ
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            در این فاز، پنل ورود، مدیریت کاربران، پروژه‌ها و تخصیص دسترسی‌ها آماده می‌شود تا بتوانی هسته محصول را تست کنی.
          </p>
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-slate-200">
            <p>ورود اولیه:</p>
            <p className="mt-2">username: admin</p>
            <p>password: admin12345</p>
          </div>
        </section>
        <section className="flex items-center">
          <div className="w-full">
            <LoginForm callbackUrl={callbackUrl} />
          </div>
        </section>
      </div>
    </main>
  );
}
