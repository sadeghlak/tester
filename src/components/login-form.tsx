"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col gap-2">
        <label htmlFor="username" className="text-sm font-medium text-slate-700">
          نام کاربری
        </label>
        <input
          id="username"
          name="username"
          type="text"
          required
          className="h-11 rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-slate-400"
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
          className="h-11 rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-slate-400"
          placeholder="••••••••"
        />
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="h-11 rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isPending ? "در حال ورود..." : "ورود"}
      </button>
    </form>
  );
}
