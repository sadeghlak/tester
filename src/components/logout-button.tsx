"use client";

import { signOut } from "next-auth/react";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type LogoutButtonProps = {
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg" | "field";
};

export function LogoutButton({
  className,
  variant = "secondary",
  size = "md",
}: LogoutButtonProps) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={cn(buttonStyles({ variant, size }), className)}
    >
      خروج
    </button>
  );
}
