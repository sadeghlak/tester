"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SurfaceCard } from "@/components/ui/surface-card";

const inputClassName =
  "h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-slate-100";

type LoginFormProps = {
  callbackUrl?: string;
};

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
      callbackUrl: callbackUrl ?? "/",
    });

    setIsPending(false);

    if (!result || result.error) {
      setError("نام کاربری یا رمز عبور نادرست است.");
      return;
    }

    router.push(result.url ?? callbackUrl ?? "/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      <SurfaceCard className="p-6 sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-medium text-slate-500">ورود به حساب</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">خوش برگشتی</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            با حساب کاربری تعریف‌شده وارد شو تا به پروژه‌ها و فضای کاری خودت دسترسی داشته باشی.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="username" className="text-sm font-medium text-slate-700">
              نام کاربری
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              autoComplete="username"
              dir="ltr"
              className={inputClassName}
              placeholder="admin"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              رمز عبور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              dir="ltr"
              className={inputClassName}
              placeholder="••••••••"
            />
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <Button type="submit" size="field" fullWidth disabled={isPending} className="mt-6">
          {isPending ? "در حال ورود..." : "ورود به پنل"}
        </Button>
      </SurfaceCard>
    </form>
  );
}
