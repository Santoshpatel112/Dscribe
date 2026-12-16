import { CheckCircle2, Clock } from "lucide-react";
import type { AdmissionStatus } from "@/types/patient";
import { cn } from "@/utils/cn";

interface StatusBadgeProps {
  status: AdmissionStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const isAdmitted = status === "Admitted";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap",
        isAdmitted
          ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/45 dark:text-[#6EE7B7]"
          : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]",
        className
      )}
    >
      {isAdmitted ? (
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {status}
    </span>
  );
}
