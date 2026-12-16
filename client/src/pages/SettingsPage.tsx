import {
  CheckCircle2,
  Database,
  Monitor,
  Moon,
  RefreshCw,
  Sliders,
  Sun,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  usePreferences,
  type TableDensity,
  type ThemePreference,
} from "@/context/PreferencesContext";
import { useToast } from "@/context/ToastContext";
import { useSystemHealth } from "@/hooks/usePatients";
import { cn } from "@/utils/cn";

export function SettingsPage() {
  const {
    defaultPageSize,
    tableDensity,
    sidebarCollapsed,
    themePreference,
    resolvedTheme,
    setDefaultPageSize,
    setTableDensity,
    setSidebarCollapsed,
    setThemePreference,
  } = usePreferences();
  const { showToast } = useToast();
  const { data: health, isLoading, isError, refetch, isFetching } = useSystemHealth();

  const handleThemeChange = (theme: ThemePreference) => {
    setThemePreference(theme);
    showToast({
      variant: "success",
      title: "Theme updated",
      description: `Appearance set to ${theme === "system" ? "System default" : `${theme} mode`}.`,
    });
  };

  const handlePageSizeChange = (size: number) => {
    setDefaultPageSize(size);
    showToast({
      variant: "success",
      title: "Display preference updated",
      description: `Default patient table size set to ${size} rows.`,
    });
  };

  const handleDensityChange = (density: TableDensity) => {
    setTableDensity(density);
    showToast({
      variant: "success",
      title: "Table density updated",
      description: `Switched to ${density} row spacing.`,
    });
  };

  const isHealthy = health?.status === "healthy" && health?.database === "connected";

  return (
    <div className="mx-auto max-w-[900px] space-y-6">
      <div>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-ink">
          Settings &amp; System Status
        </h1>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Configure clinical table preferences and verify live API &amp; MongoDB
          connectivity.
        </p>
      </div>

      {/* Workspace UI Preferences */}
      <Card>
        <CardHeader className="border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-teal-soft text-teal border border-teal-border">
              <Sliders className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-[16px]">Workspace Preferences</CardTitle>
              <p className="text-[12.5px] text-ink-muted">
                Persisted in MongoDB (patient_admission_db.settings)
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="divide-y divide-line pt-2">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-medium text-ink">Color Theme</p>
              <p className="text-[12.5px] text-ink-muted">
                Choose Light, Dark, or follow your OS preference (currently {resolvedTheme})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Color theme">
              {[
                { value: "light" as const, label: "Light", icon: Sun },
                { value: "dark" as const, label: "Dark", icon: Moon },
                { value: "system" as const, label: "System", icon: Monitor },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = themePreference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleThemeChange(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-teal text-white"
                        : "border border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-medium text-ink">
                Default Rows Per Page
              </p>
              <p className="text-[12.5px] text-ink-muted">
                Number of patient records shown per page in Patient Management
              </p>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label="Default rows per page">
              {[10, 20, 50].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handlePageSizeChange(size)}
                  aria-pressed={defaultPageSize === size}
                  className={cn(
                    "h-9 rounded-[10px] px-3.5 text-[13px] font-medium transition-colors",
                    defaultPageSize === size
                      ? "bg-teal text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  )}
                >
                  {size} rows
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-medium text-ink">Table Row Density</p>
              <p className="text-[12.5px] text-ink-muted">
                Choose between spacious comfortable rows or compact high-density view
              </p>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label="Table row density">
              {(["comfortable", "compact"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleDensityChange(mode)}
                  aria-pressed={tableDensity === mode}
                  className={cn(
                    "h-9 rounded-[10px] px-3.5 text-[13px] font-medium capitalize transition-colors",
                    tableDensity === mode
                      ? "bg-teal text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-medium text-ink">
                Sidebar Navigation Mode
              </p>
              <p className="text-[12.5px] text-ink-muted">
                Default desktop sidebar width
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                aria-pressed={!sidebarCollapsed}
                className={cn(
                  "h-9 rounded-[10px] px-3.5 text-[13px] font-medium transition-colors",
                  !sidebarCollapsed
                    ? "bg-teal text-white"
                    : "border border-line bg-canvas text-ink-secondary hover:bg-subtle"
                )}
              >
                Expanded
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                aria-pressed={sidebarCollapsed}
                className={cn(
                  "h-9 rounded-[10px] px-3.5 text-[13px] font-medium transition-colors",
                  sidebarCollapsed
                    ? "bg-teal text-white"
                    : "border border-line bg-canvas text-ink-secondary hover:bg-subtle"
                )}
              >
                Collapsed
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backend & MongoDB Diagnostics */}
      <Card>
        <CardHeader className="border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-subtle text-ink border border-line">
              <Database className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-[16px]">
                Backend &amp; Database Diagnostics
              </CardTitle>
              <p className="text-[12.5px] text-ink-muted">
                Live check against FastAPI &amp; MongoDB
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isFetching && "animate-spin")}
              aria-hidden="true"
            />
            Check Status
          </Button>
        </CardHeader>

        <CardContent className="pt-5">
          {isLoading ? (
            <p className="text-[13.5px] text-ink-secondary">
              Checking backend health...
            </p>
          ) : isError ? (
            <div className="flex items-center gap-3 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-[13.5px] text-[#B91C1C]">
              <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Unable to reach FastAPI backend at{" "}
                <code className="font-mono">
                  {import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}
                </code>
                .
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <p className="text-[12px] text-ink-muted">API Service</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[14.5px] font-semibold text-ink">
                  {isHealthy ? (
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                  )}
                  <span className="capitalize">{health?.status ?? "unknown"}</span>
                </p>
              </div>
              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <p className="text-[12px] text-ink-muted">MongoDB Connection</p>
                <p className="mt-1.5 text-[14.5px] font-semibold capitalize text-ink">
                  {health?.database ?? "unknown"}
                </p>
              </div>
              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <p className="text-[12px] text-ink-muted">Database Name</p>
                <p className="mt-1.5 font-mono text-[13.5px] font-semibold text-ink">
                  {health?.database_name ?? "patient_admission_db"}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
