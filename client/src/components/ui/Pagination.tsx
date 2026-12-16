import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  limit,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  const pageNumbers: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-secondary">
        <span>
          Showing <strong className="font-medium text-ink">{startItem}</strong>–
          <strong className="font-medium text-ink">{endItem}</strong> of{" "}
          <strong className="font-medium text-ink">{totalItems}</strong> patients
        </span>
        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-muted">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-md border border-line-strong bg-surface px-2 py-1 text-[12.5px] text-ink focus:border-teal focus:outline-none"
            >
              {[10, 20, 50].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? "page" : undefined}
            className={
              num === page
                ? "inline-flex h-9 min-w-[36px] items-center justify-center rounded-[10px] bg-teal px-2.5 text-[13px] font-semibold text-white"
                : "inline-flex h-9 min-w-[36px] items-center justify-center rounded-[10px] border border-line bg-surface px-2.5 text-[13px] font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
            }
          >
            {num}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </nav>
    </div>
  );
}
