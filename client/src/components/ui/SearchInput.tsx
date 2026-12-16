import { Search, X } from "lucide-react";
import { cn } from "@/utils/cn";

interface SearchInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchInput({
  id = "patient-search",
  value,
  onChange,
  onClear,
  placeholder = "Search patients by name...",
  ariaLabel = "Search patients by name",
  className,
}: SearchInputProps) {
  return (
    <div className={cn("relative w-full", className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        className="h-10 w-full rounded-[10px] border border-line-strong bg-surface pl-10 pr-9 text-[14px] text-ink placeholder:text-ink-muted transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          aria-label="Clear search"
          title="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
