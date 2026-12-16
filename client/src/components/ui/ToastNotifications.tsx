import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useToast, type ToastItem } from "@/context/ToastContext";
import { cn } from "@/utils/cn";

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, paused, onDismiss]);

  const isError = toast.variant === "error";
  const isSuccess = toast.variant === "success";

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn(
        "pointer-events-auto flex w-full max-w-[380px] items-start gap-3 rounded-card border bg-surface p-3.5 shadow-elevated",
        isError
          ? "border-[#FECACA]"
          : isSuccess
            ? "border-teal-border"
            : "border-line-strong"
      )}
    >
      <div
        className={cn(
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
          isError
            ? "bg-[#FEF2F2] text-[#DC2626]"
            : isSuccess
              ? "bg-teal-soft text-teal"
              : "bg-subtle text-ink-secondary"
        )}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        ) : isSuccess ? (
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Info className="h-4 w-4" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold text-ink">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-[12.5px] text-ink-secondary leading-snug">
            {toast.description}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Close notification"
        className="rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastNotifications() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-[380px] flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
