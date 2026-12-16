import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message = "We encountered an issue connecting to the server. Please try again.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-[#FECACA] bg-[#FEF2F2]/60 px-6 py-10 text-center dark:border-[#7F1D1D] dark:bg-[#450A0A]/30",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-[#7F1D1D]/60 dark:text-[#FCA5A5]">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-[16px] font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-[13.5px] text-ink-secondary">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
    </div>
  );
}
