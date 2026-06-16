import { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "strong" | "accent";
type BadgeSize = "sm" | "md";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  size?: BadgeSize;
};

export function badgeStyles({
  variant = "neutral",
  size = "sm",
  className,
}: {
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center rounded-full font-medium",
    variant === "neutral" && "bg-slate-100 text-slate-600",
    variant === "strong" && "bg-blue-100 text-blue-700",
    variant === "accent" && "bg-purple-100 text-purple-700",
    size === "sm" && "px-3 py-1 text-xs",
    size === "md" && "px-4 py-2 text-sm",
    className,
  );
}

export function Badge({ variant, size, className, ...props }: BadgeProps) {
  return <span className={badgeStyles({ variant, size, className })} {...props} />;
}
