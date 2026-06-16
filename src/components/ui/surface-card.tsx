import { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type SurfaceCardVariant = "default" | "interactive" | "subtle";

type SurfaceCardProps = ComponentPropsWithoutRef<"div"> & {
  variant?: SurfaceCardVariant;
};

export function surfaceCardStyles({
  variant = "default",
  className,
}: {
  variant?: SurfaceCardVariant;
  className?: string;
} = {}) {
  return cn(
    "rounded-2xl border border-slate-200 bg-white shadow-lg",
    variant === "interactive" && "transition hover:-translate-y-0.5 hover:shadow-xl",
    variant === "subtle" && "bg-slate-50",
    className,
  );
}

export function SurfaceCard({ variant, className, ...props }: SurfaceCardProps) {
  return <div className={surfaceCardStyles({ variant, className })} {...props} />;
}
