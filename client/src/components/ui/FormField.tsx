import React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-[13px] font-medium text-ink flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#DC2626]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="text-[12px] text-ink-muted">
          {hint}
        </span>
      )}
      {children}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export const controlBaseClassName =
  "w-full rounded-[10px] border border-line-strong bg-surface px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-muted transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted";

export const controlErrorClassName =
  "border-[#DC2626] bg-[#FEF2F2]/40 focus:border-[#DC2626] focus:ring-[#DC2626]/20";
