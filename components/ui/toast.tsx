import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type ToastVariant = "success" | "error" | "info" | "warn";

interface ToastProps {
  variant?: ToastVariant;
  children: ReactNode;
  className?: string;
}

function Toast({ variant = "info", children, className }: ToastProps) {
  return (
    <div className={cn("toast", `toast-${variant}`, className)}>
      {children}
    </div>
  );
}

export { Toast, type ToastProps, type ToastVariant };
