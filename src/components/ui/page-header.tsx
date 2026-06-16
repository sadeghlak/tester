import { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { surfaceCardStyles } from "@/components/ui/surface-card";

type PageHeaderProps = {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function PageHeader({
  kicker,
  title,
  description,
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        surfaceCardStyles(),
        "flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-start lg:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {kicker ? <p className="section-accent">{kicker}</p> : null}
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[2rem]">{title}</h1>
        {description ? <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{description}</p> : null}
        {children ? <div className="mt-4 flex flex-wrap items-center gap-2.5">{children}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  );
}
