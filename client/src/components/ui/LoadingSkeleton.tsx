import { cn } from "@/utils/cn";

interface LoadingSkeletonProps {
  variant?: "cards" | "table" | "detail";
  rows?: number;
  className?: string;
}

export function LoadingSkeleton({
  variant = "table",
  rows = 6,
  className,
}: LoadingSkeletonProps) {
  if (variant === "cards") {
    return (
      <div
        className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}
        aria-busy="true"
        aria-label="Loading summary statistics"
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[116px] animate-pulse rounded-card border border-line bg-surface p-5"
          >
            <div className="h-3.5 w-24 rounded bg-subtle" />
            <div className="mt-4 h-7 w-16 rounded bg-subtle" />
            <div className="mt-2.5 h-3 w-32 rounded bg-subtle" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div
        className={cn("space-y-4 rounded-card border border-line bg-surface p-6", className)}
        aria-busy="true"
        aria-label="Loading patient details"
      >
        <div className="h-6 w-48 animate-pulse rounded bg-subtle" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-14 animate-pulse rounded-control bg-subtle" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("overflow-hidden rounded-card border border-line bg-surface", className)}
      aria-busy="true"
      aria-label="Loading patient records"
    >
      <div className="border-b border-line bg-subtle/60 px-5 py-3.5">
        <div className="h-4 w-48 animate-pulse rounded bg-line" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-subtle" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-36 animate-pulse rounded bg-subtle" />
                <div className="h-3 w-20 animate-pulse rounded bg-subtle" />
              </div>
            </div>
            <div className="hidden h-3.5 w-24 animate-pulse rounded bg-subtle sm:block" />
            <div className="hidden h-3.5 w-28 animate-pulse rounded bg-subtle md:block" />
            <div className="h-6 w-20 animate-pulse rounded-pill bg-subtle" />
          </div>
        ))}
      </div>
    </div>
  );
}
