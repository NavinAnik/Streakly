import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-lg font-medium transition-colors disabled:opacity-50",
        {
          "bg-violet-600 text-white hover:bg-violet-500": variant === "primary",
          "bg-slate-700 text-white hover:bg-slate-600": variant === "secondary",
          "bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white":
            variant === "ghost",
          "bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30":
            variant === "danger",
        },
        {
          "px-3 py-1.5 text-sm": size === "sm",
          "px-4 py-2.5 text-sm": size === "md",
          "px-6 py-3 text-base": size === "lg",
        },
        className
      )}
      {...props}
    />
  );
}
