"use client";

import Link from "next/link";
import { ReactNode, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { AuthUser } from "@/lib/auth";
import { getSystemRoleLabel } from "@/lib/ui-labels";

type DashboardShellProps = {
  user: AuthUser;
  children: ReactNode;
};

type NavItem = {
  href: string;
  label: string;
  hint: string;
  adminOnly?: boolean;
};

const navItems: NavItem[] = [
  {
    href: "/projects",
    label: "پروژه‌ها",
    hint: "فهرست پروژه‌های قابل دسترس",
  },
  {
    href: "/admin",
    label: "مدیریت",
    hint: "کاربران، پروژه‌ها و دسترسی‌ها",
    adminOnly: true,
  },
];

function getSectionLabel(pathname: string) {
  if (pathname === "/admin") return "پیشخوان مدیریت";
  if (pathname.startsWith("/projects/")) return "جزئیات پروژه";
  if (pathname === "/projects") return "پروژه‌ها";
  return "داشبورد";
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const visibleNavItems = useMemo(
    () => navItems.filter((item) => !item.adminOnly || user.systemRole === "SYSTEM_ADMIN"),
    [user.systemRole],
  );

  return (
    <div className="dashboard-shell min-h-screen">
      {isSidebarOpen ? (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/35 lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "dashboard-sidebar fixed right-0 top-0 z-40 flex h-screen w-72 flex-col text-white shadow-2xl transition-transform duration-300 lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0",
        )}
      >
        <div className="border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-lg font-semibold text-white">
              T
            </div>
            <div>
              <p className="text-lg font-bold">Tester</p>
              <p className="text-xs text-slate-400">داشبورد عملیات</p>
            </div>
          </div>
        </div>

        <div className="border-b border-white/10 px-6 py-5">
          <p className="text-base font-semibold">{user.name}</p>
          <p className="mt-1 text-sm text-slate-400" dir="ltr">{user.username}</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm text-emerald-300">آنلاین</span>
            <span className="ms-auto rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">
              {getSystemRoleLabel(user.systemRole)}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {visibleNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === "/projects" && pathname.startsWith("/projects/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={cn("dashboard-nav-item", isActive && "dashboard-nav-item-active")}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-current/70" />
                <span className="flex-1">
                  <span className="block">{item.label}</span>
                  <span className="mt-1 block text-xs text-slate-400">{item.hint}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <LogoutButton variant="secondary" className="w-full border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white" />
        </div>
      </aside>

      <div className="min-h-screen lg:mr-72">
        <header className="dashboard-topbar">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <span className="sr-only">باز کردن منو</span>
                <span className="text-lg">≡</span>
              </button>
              <div>
                <p className="text-sm text-slate-500">داشبورد</p>
                <h1 className="text-lg font-semibold text-slate-900">{getSectionLabel(pathname)}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="accent" size="md">{getSystemRoleLabel(user.systemRole)}</Badge>
              {user.systemRole === "SYSTEM_ADMIN" && pathname !== "/admin" ? (
                <Link href="/admin" className={buttonStyles({ variant: "ghost" })}>
                  مدیریت
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        <div className="app-container">{children}</div>
      </div>
    </div>
  );
}
